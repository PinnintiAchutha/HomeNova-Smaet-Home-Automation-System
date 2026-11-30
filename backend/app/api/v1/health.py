from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.core.database import get_db

router = APIRouter(tags=["Health"])

@router.get("/health")
def health_check(db: Session = Depends(get_db)):
    # Check DB connectivity
    """Function `health_check` implementation."""
    db.execute(text("SELECT 1"))
    return {
        "status": "healthy",
        "service": "HomeNova Smart Home API",
        "database": "connected",
        "version": "1.0.0"
    }
