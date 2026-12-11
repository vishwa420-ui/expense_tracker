from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.database import get_db
from app.models import Category, Transaction, Budget, User
from app.schemas.category import CategoryCreate, CategoryUpdate, CategoryResponse
from app.utils.security import get_current_user

router = APIRouter(prefix="/categories", tags=["Categories"])


@router.post("/", response_model=CategoryResponse, status_code=201)
def create_category(data: CategoryCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    category = Category(user_id=user.id, name=data.name.strip(), type=data.type)
    try:
        db.add(category)
        db.commit()
        db.refresh(category)
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Category already exists")
    return category


@router.get("/", response_model=list[CategoryResponse])
def list_categories(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return db.query(Category).filter(Category.user_id == user.id).order_by(Category.name).all()


@router.put("/{category_id}", response_model=CategoryResponse)
def update_category(category_id: int, data: CategoryUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    category = db.query(Category).filter(Category.id == category_id, Category.user_id == user.id).first()
    if category is None:
        raise HTTPException(status_code=404, detail="Category not found")
    category.name = data.name.strip()
    try:
        db.commit()
        db.refresh(category)
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Category name already exists for this type")
    return category


@router.delete("/{category_id}")
def delete_category(category_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    category = db.query(Category).filter(Category.id == category_id, Category.user_id == user.id).first()
    if category is None:
        raise HTTPException(status_code=404, detail="Category not found")
    used_in_transactions = db.query(Transaction.id).filter(Transaction.category_id == category.id).first()
    used_in_budgets = db.query(Budget.id).filter(Budget.category_id == category.id).first()
    if used_in_transactions or used_in_budgets:
        raise HTTPException(status_code=400, detail="Category is in use and cannot be deleted")
    db.delete(category)
    db.commit()
    return {"message": "Category deleted successfully"}
