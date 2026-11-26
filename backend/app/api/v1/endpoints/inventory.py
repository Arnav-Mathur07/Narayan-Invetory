from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, Body
from sqlalchemy.orm import Session
from pydantic import BaseModel

from backend.app.core.database import get_db
from backend.app.models.entities import (
    InventoryRecommendation, Store, Product, Category, InventorySnapshot, DailyDemand
)
from backend.app.schemas.common import (
    InventoryStatusItem, InventoryRecommendationResponse
)
from backend.app.optimization.inventory import InventoryOptimizer

router = APIRouter()

class StatusUpdateRequest(BaseModel):
    status: str  # Approved, Rejected, Fulfilled, Pending Approval

@router.get("", response_model=List[InventoryStatusItem])
def get_inventory_status(
    store_id: Optional[int] = None,
    category_id: Optional[int] = None,
    risk_level: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(InventoryRecommendation)
    if store_id:
        query = query.filter(InventoryRecommendation.store_id == store_id)
    if risk_level:
        query = query.filter(InventoryRecommendation.risk_level == risk_level)

    recs = query.all()
    products_map = {p.product_id: p for p in db.query(Product).all()}
    stores_map = {s.store_id: s for s in db.query(Store).all()}

    output = []
    for r in recs:
        p = products_map.get(r.product_id)
        s = stores_map.get(r.store_id)
        if not p or not s:
            continue
        if category_id and p.category_id != category_id:
            continue

        # Calculate days of supply
        daily_rate = max(0.1, r.forecasted_lead_demand / max(1, p.lead_time_days))
        dos = round(r.on_hand_stock / daily_rate, 1)

        # Get on_order from snapshot
        snap = db.query(InventorySnapshot).filter(
            InventorySnapshot.store_id == s.store_id,
            InventorySnapshot.product_id == p.product_id
        ).order_by(InventorySnapshot.snapshot_date.desc()).first()
        on_order = snap.on_order_stock if snap else 0
        allocated = snap.allocated_stock if snap else 0

        output.append(InventoryStatusItem(
            product_id=p.product_id,
            sku=p.sku,
            product_name=p.name,
            category_name=p.category.name if p.category else "General",
            store_id=s.store_id,
            store_name=s.name,
            on_hand_stock=r.on_hand_stock,
            on_order_stock=on_order,
            allocated_stock=allocated,
            inventory_position=r.inventory_position,
            forecasted_lead_demand=r.forecasted_lead_demand,
            safety_stock=r.safety_stock,
            reorder_point=r.reorder_point,
            days_of_supply=dos,
            risk_level=r.risk_level,
            pack_size=p.pack_size,
            min_order_qty=p.min_order_qty,
            lead_time_days=p.lead_time_days
        ))

    return output

@router.get("/recommendations", response_model=List[InventoryRecommendationResponse])
def get_recommendations(
    store_id: Optional[int] = None,
    risk_level: Optional[str] = None,
    status: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(InventoryRecommendation)
    if store_id:
        query = query.filter(InventoryRecommendation.store_id == store_id)
    if risk_level:
        query = query.filter(InventoryRecommendation.risk_level == risk_level)
    if status:
        query = query.filter(InventoryRecommendation.status == status)

    recs = query.order_by(
        InventoryRecommendation.suggested_order_qty.desc()
    ).all()

    products_map = {p.product_id: p for p in db.query(Product).all()}
    stores_map = {s.store_id: s for s in db.query(Store).all()}

    output = []
    for r in recs:
        p = products_map.get(r.product_id)
        s = stores_map.get(r.store_id)
        output.append(InventoryRecommendationResponse(
            rec_id=r.rec_id,
            store_id=r.store_id,
            store_name=s.name if s else f"Store {r.store_id}",
            product_id=r.product_id,
            product_name=p.name if p else f"Product {r.product_id}",
            sku=p.sku if p else "",
            run_date=r.run_date,
            on_hand_stock=r.on_hand_stock,
            inventory_position=r.inventory_position,
            forecasted_lead_demand=r.forecasted_lead_demand,
            safety_stock=r.safety_stock,
            reorder_point=r.reorder_point,
            suggested_order_qty=r.suggested_order_qty,
            risk_level=r.risk_level,
            explanation_text=r.explanation_text,
            calculation_details_json=r.calculation_details_json,
            status=r.status,
            created_at=r.created_at
        ))
    return output

@router.patch("/recommendations/{rec_id}")
def update_recommendation_status(
    rec_id: int,
    body: StatusUpdateRequest,
    db: Session = Depends(get_db)
):
    rec = db.query(InventoryRecommendation).filter(InventoryRecommendation.rec_id == rec_id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Recommendation not found")

    rec.status = body.status
    db.commit()
    return {"message": "Status updated successfully", "rec_id": rec_id, "status": rec.status}

@router.post("/optimize")
def trigger_optimization(
    service_level: float = Query(0.95, ge=0.80, le=0.99),
    db: Session = Depends(get_db)
):
    recs = InventoryOptimizer.optimize_all_inventory(db, service_level=service_level)
    return {
        "message": "Optimization completed successfully",
        "service_level": service_level,
        "recommendations_count": len(recs)
    }
