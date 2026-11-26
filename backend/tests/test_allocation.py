import pytest
from backend.app.core.database import SessionLocal
from backend.app.allocation.rebalancer import MultiStoreAllocationEngine
from backend.app.models.entities import InventoryRecommendation, TransferRecommendation

def test_transfer_engine_respects_source_protection():
    db = SessionLocal()
    try:
        transfers = MultiStoreAllocationEngine.generate_transfer_recommendations(db)
        assert len(transfers) > 0

        # Check invariant on each transfer:
        # The source store MUST have had inventory position strictly greater than ROP
        for t in transfers:
            src_rec = db.query(InventoryRecommendation).filter(
                InventoryRecommendation.store_id == t.from_store_id,
                InventoryRecommendation.product_id == t.product_id
            ).first()
            assert src_rec is not None
            # Source must not be in critical shortage
            assert src_rec.risk_level in ["Excess Inventory", "Healthy Inventory"]
            assert t.suggested_transfer_qty > 0
    finally:
        db.close()
