from datetime import date
from decimal import Decimal
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import extract, func

from app.database import get_db
from app.models import Transaction, Category, User
from app.utils.security import get_current_user

router = APIRouter(prefix="/analytics", tags=["Analytics"])


def month_range(year: int, month: int):
    start = date(year, month, 1)
    end = date(year + 1, 1, 1) if month == 12 else date(year, month + 1, 1)
    return start, end


@router.get("/category-breakdown")
def category_breakdown(
    month: int = Query(ge=1, le=12),
    year: int = Query(ge=2000, le=2100),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    start, end = month_range(year, month)
    rows = db.query(
        Category.name, func.sum(Transaction.amount).label("total")
    ).join(
        Transaction, Transaction.category_id == Category.id
    ).filter(
        Transaction.user_id == user.id,
        Category.user_id == user.id,
        Transaction.type == "expense",
        Transaction.date >= start,
        Transaction.date < end,
    ).group_by(Category.id, Category.name).order_by(func.sum(Transaction.amount).desc()).all()

    return {
        "month": month,
        "year": year,
        "categories": [
            {"category": name, "total_expense": Decimal(str(total))}
            for name, total in rows
        ],
    }


@router.get("/monthly-trend")
def monthly_trend(
    year: int = Query(ge=2000, le=2100),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    month_column = extract("month", Transaction.date)
    rows = db.query(
        month_column.label("month"),
        Transaction.type,
        func.sum(Transaction.amount).label("total"),
    ).filter(
        Transaction.user_id == user.id,
        Transaction.date >= date(year, 1, 1),
        Transaction.date < date(year + 1, 1, 1),
    ).group_by(month_column, Transaction.type).all()

    data = {
        f"{month:02d}": {"income": Decimal("0.00"), "expense": Decimal("0.00")}
        for month in range(1, 13)
    }
    for month, transaction_type, total in rows:
        data[f"{int(month):02d}"][transaction_type] = Decimal(str(total))

    return {"year": year, "monthly_data": data}


@router.get("/summary")
def yearly_summary(
    year: int = Query(ge=2000, le=2100),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    rows = db.query(
        Transaction.type, func.sum(Transaction.amount)
    ).filter(
        Transaction.user_id == user.id,
        Transaction.date >= date(year, 1, 1),
        Transaction.date < date(year + 1, 1, 1),
    ).group_by(Transaction.type).all()

    totals = {"income": Decimal("0.00"), "expense": Decimal("0.00")}
    for transaction_type, total in rows:
        totals[transaction_type] = Decimal(str(total))

    return {
        "year": year,
        "total_income": totals["income"],
        "total_expenses": totals["expense"],
        "net_balance": totals["income"] - totals["expense"],
    }
