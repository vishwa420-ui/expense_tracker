from datetime import date
from decimal import Decimal
from typing import Literal
from pydantic import BaseModel, Field, ConfigDict


class TransactionCreate(BaseModel):
    category_id: int = Field(gt=0)
    amount: Decimal = Field(gt=0, max_digits=12, decimal_places=2)
    type: Literal["income", "expense"]
    description: str | None = Field(default=None, max_length=500)
    date: date


class TransactionUpdate(TransactionCreate):
    pass


class TransactionResponse(BaseModel):
    id: int
    category_id: int
    amount: Decimal
    type: str
    description: str | None
    date: date
    model_config = ConfigDict(from_attributes=True)
