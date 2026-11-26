from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from pydantic import BaseModel

from backend.app.core.database import get_db
from backend.app.models.entities import TransferRecommendation, Store, Product
from backend.app.schemas.common import TransferRecommendationResponse
from backend.app.allocation.rebalancer import MultiStoreAllocationEngine

router = APIRouter()

class TransferStatusUpdate(BaseModel):
    status: str  # Approved, Dispatched, Cancelled, Advisory

@router.get("/recommendations", response_model=List[TransferRecommendationResponse])
def get_transfer_recommendations(
    from_store_id: Optional[int] = None,
    to_store_id: Optional[int] = None,
    status: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(TransferRecommendation)
    if from_store_id:
        query = query.filter(TransferRecommendation.from_store_id == from_store_id)
    if to_store_id:
        query = query.filter(TransferRecommendation.to_store_id == to_store_id)
    if status:
        query = query.filter(TransferRecommendation.status == status)

    transfers = query.order_by(TransferRecommendation.priority_score.desc()).all()

    stores_map = {s.store_id: s.name for s in db.query(Store).all()}
    products_map = {p.product_id: p for p in db.query(Product).all()}

    output = []
    for t in transfers:
        p = products_map.get(t.product_id)
        output.append(TransferRecommendationResponse(
            transfer_id=t.transfer_id,
            product_id=t.product_id,
            sku=p.sku if p else "",
            product_name=p.name if p else f"Product {t.product_id}",
            from_store_id=t.from_store_id,
            from_store_name=stores_map.get(t.from_store_id, f"Store {t.from_store_id}"),
            to_store_id=t.to_store_id,
            to_store_name=stores_map.get(t.to_store_id, f"Store {t.to_store_id}"),
            suggested_transfer_qty=t.suggested_transfer_qty,
            priority_score=t.priority_score,
            transfer_rationale=t.transfer_rationale,
            estimated_transit_days=t.estimated_transit_days,
            feasibility_status=t.feasibility_status,
            status=t.status,
            created_at=t.created_at
        ))
    return output

@router.patch("/recommendations/{transfer_id}")
def update_transfer_status(
    transfer_id: int,
    body: TransferStatusUpdate,
    db: Session = Depends(get_db)
):
    t = db.query(TransferRecommendation).filter(
        TransferRecommendation.transfer_id == transfer_id
    ).first()
    if not t:
        raise HTTPException(status_code=404, detail="Transfer recommendation not found")

    t.status = body.status
    db.commit()
    return {"message": "Transfer status updated successfully", "transfer_id": transfer_id, "status": t.status}

@router.post("/generate")
def regenerate_transfers(db: Session = Depends(get_db)):
    transfers = MultiStoreAllocationEngine.generate_transfer_recommendations(db)
    return {
        "message": "Transfer recommendations rebalanced successfully",
        "transfers_generated": len(transfers)
    }
