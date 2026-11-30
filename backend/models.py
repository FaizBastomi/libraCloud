from datetime import date
from typing import Literal

from pydantic import BaseModel, EmailStr, Field, field_validator, model_validator


def _require_non_blank(value: str) -> str:
    cleaned = value.strip()
    if not cleaned:
        raise ValueError("Field tidak boleh kosong")
    return cleaned


class BookPayload(BaseModel):
    title: str
    author: str
    category: str
    isbn: str
    total_copies: int = Field(ge=0)

    @field_validator("title", "author", "category", "isbn")
    @classmethod
    def validate_text_fields(cls, value: str) -> str:
        return _require_non_blank(value)


class BookOut(BookPayload):
    id: int
    available_copies: int


class MemberPayload(BaseModel):
    name: str
    email: EmailStr
    phone: str
    membership_date: date

    @field_validator("name", "phone")
    @classmethod
    def validate_text_fields(cls, value: str) -> str:
        return _require_non_blank(value)


class MemberOut(BaseModel):
    id: int
    name: str
    email: EmailStr
    phone: str
    membership_date: str


class BorrowingCreate(BaseModel):
    book_id: int = Field(gt=0)
    member_id: int = Field(gt=0)
    borrow_date: date
    due_date: date

    @model_validator(mode="after")
    def validate_dates(self) -> "BorrowingCreate":
        if self.due_date < self.borrow_date:
            raise ValueError("Tanggal jatuh tempo tidak boleh lebih awal dari tanggal pinjam")
        return self


class BorrowingUpdate(BaseModel):
    due_date: date


class BorrowingOut(BaseModel):
    id: int
    book_id: int
    member_id: int
    borrow_date: str
    due_date: str
    return_date: str | None
    status: Literal["borrowed", "returned"]


class DashboardOut(BaseModel):
    total_books: int
    total_members: int
    active_borrowings: int
    available_copies: int
