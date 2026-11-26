from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from backend.app.core.database import get_db
from backend.app.models.entities import Product, Category, Supplier
from backend.app.schemas.common import ProductResponse, CategoryResponse, SupplierResponse

router = APIRouter()

@router.get("", response_model=List[ProductResponse])
def get_products(
    category_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Product)
    if category_id:
        query = query.filter(Product.category_id == category_id)

    products = query.order_by(Product.product_id.asc()).all()
    res = []
    for p in products:
        res.append(ProductResponse(
            product_id=p.product_id,
            sku=p.sku,
            name=p.name,
            category_id=p.category_id,
            category_name=p.category.name if p.category else None,
            supplier_id=p.supplier_id,
            supplier_name=p.supplier.name if p.supplier else None,
            unit_cost=p.unit_cost,
            unit_price=p.unit_price,
            pack_size=p.pack_size,
            min_order_qty=p.min_order_qty,
            lead_time_days=p.lead_time_days,
            created_at=p.created_at
        ))
    return res

@router.get("/categories", response_model=List[CategoryResponse])
def get_categories(db: Session = Depends(get_db)):
    return db.query(Category).order_by(Category.category_id.asc()).all()

@router.get("/suppliers", response_model=List[SupplierResponse])
def get_suppliers(db: Session = Depends(get_db)):
    return db.query(Supplier).order_by(Supplier.supplier_id.asc()).all()

@router.get("/{product_id}", response_model=ProductResponse)
def get_product(product_id: int, db: Session = Depends(get_db)):
    p = db.query(Product).filter(Product.product_id == product_id).first()
    if not p:
        raise HTTPException(status_code=404, detail=f"Product with id {product_id} not found")
    return ProductResponse(
        product_id=p.product_id,
        sku=p.sku,
        name=p.name,
        category_id=p.category_id,
        category_name=p.category.name if p.category else None,
        supplier_id=p.supplier_id,
        supplier_name=p.supplier.name if p.supplier else None,
        unit_cost=p.unit_cost,
        unit_price=p.unit_price,
        pack_size=p.pack_size,
        min_order_qty=p.min_order_qty,
        lead_time_days=p.lead_time_days,
        created_at=p.created_at
    )
