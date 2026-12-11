from datetime import date
from decimal import Decimal
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import func
from sqlalchemy.exc import IntegrityError

from app.database import get_db
from app.models import Budget, Category, Transaction, User
from app.schemas.budget import BudgetCreate, BudgetUpdate
from app.utils.security import get_current_user

router = APIRouter(prefix="/budgets", tags=["Budgets"])


def month_range(year: int, month: int):
    start = date(year, month, 1)
    end = date(year + 1, 1, 1) if month == 12 else date(year, month + 1, 1)
    return start, end


def validate_expense_category(category_id: int, db: Session, user: User):
    category = db.query(Category).filter(
        Category.id == category_id, Category.user_id == user.id, Category.type == "expense"
    ).first()
    if category is None:
        raise HTTPException(status_code=400, detail="Select a valid expense category")


@router.post("/", status_code=201)
def create_budget(data: BudgetCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    validate_expense_category(data.category_id, db, user)
    budget = Budget(user_id=user.id, category_id=data.category_id, amount=data.amount, month=data.month, year=data.year)
    try:
        db.add(budget)
        db.commit()
        db.refresh(budget)
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Budget already exists for this category and month")
    return {"message": "Budget created successfully", "budget_id": budget.id}


@router.get("/")
def list_budgets(
    month: int = Query(ge=1, le=12),
    year: int = Query(ge=2000, le=2100),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    start, end = month_range(year, month)
    budgets = db.query(Budget).options(joinedload(Budget.category)).filter(
        Budget.user_id == user.id, Budget.month == month, Budget.year == year
    ).all()
    output = []
    for budget in budgets:
        spent_value = db.query(func.coalesce(func.sum(Transaction.amount), 0)).filter(
            Transaction.user_id == user.id,
            Transaction.category_id == budget.category_id,
            Transaction.type == "expense",
            Transaction.date >= start,
            Transaction.date < end,
        ).scalar()
        spent = Decimal(str(spent_value))
        amount = Decimal(str(budget.amount))
        output.append({
            "budget_id": budget.id,
            "category_id": budget.category_id,
            "category_name": budget.category.name,
            "budget_amount": amount,
            "spent": spent,
            "remaining": amount - spent,
            "percentage_used": round(float(spent / amount * 100), 2),
        })
    return output


@router.put("/{budget_id}")
def update_budget(budget_id: int, data: BudgetUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    budget = db.query(Budget).filter(Budget.id == budget_id, Budget.user_id == user.id).first()
    if budget is None:
        raise HTTPException(status_code=404, detail="Budget not found")
    budget.amount = data.amount
    db.commit()
    return {"message": "Budget updated successfully"}


@router.delete("/{budget_id}")
def delete_budget(budget_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    budget = db.query(Budget).filter(Budget.id == budget_id, Budget.user_id == user.id).first()
    if budget is None:
        raise HTTPException(status_code=404, detail="Budget not found")
    db.delete(budget)
    db.commit()
    return {"message": "Budget deleted successfully"}
