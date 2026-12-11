from datetime import date
from decimal import Decimal
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import get_db
from app.models import Transaction, User, Category
from app.utils.security import get_current_user

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


def month_range(year: int, month: int):
    start = date(year, month, 1)
    end = date(year + 1, 1, 1) if month == 12 else date(year, month + 1, 1)
    return start, end


@router.get("/summary")
def dashboard_summary(
    month: int = Query(ge=1, le=12),
    year: int = Query(ge=2000, le=2100),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    start, end = month_range(year, month)

    def total_for(transaction_type: str) -> Decimal:
        value = db.query(func.coalesce(func.sum(Transaction.amount), 0)).filter(
            Transaction.user_id == user.id,
            Transaction.type == transaction_type,
            Transaction.date >= start,
            Transaction.date < end,
        ).scalar()
        return Decimal(str(value))

    income = total_for("income")
    expenses = total_for("expense")
    count = db.query(func.count(Transaction.id)).filter(
        Transaction.user_id == user.id,
        Transaction.date >= start,
        Transaction.date < end,
    ).scalar()

    return {
        "month": month,
        "year": year,
        "total_income": income,
        "total_expenses": expenses,
        "balance": income - expenses,
        "transaction_count": count,
    }


@router.get("/recent-transactions")
def recent_transactions(
    limit: int = Query(5, ge=1, le=50),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    rows = db.query(Transaction, Category.name).join(
        Category, Transaction.category_id == Category.id
    ).filter(
        Transaction.user_id == user.id
    ).order_by(
        Transaction.date.desc(), Transaction.id.desc()
    ).limit(limit).all()

    return [
        {
            "id": transaction.id,
            "amount": transaction.amount,
            "type": transaction.type,
            "description": transaction.description,
            "category_id": transaction.category_id,
            "category": category_name,
            "date": transaction.date,
        }
        for transaction, category_name in rows
    ]
