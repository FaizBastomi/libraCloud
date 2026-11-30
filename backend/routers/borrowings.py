from fastapi import APIRouter, Response, status

from models import BorrowingCreate, BorrowingOut, BorrowingUpdate
from services import borrowing_service

router = APIRouter(prefix="/api/borrowings", tags=["borrowings"])


@router.get("", response_model=list[BorrowingOut])
def list_borrowings() -> list[dict]:
    return borrowing_service.list_borrowings()


@router.get("/{borrowing_id}", response_model=BorrowingOut)
def get_borrowing(borrowing_id: int) -> dict:
    return borrowing_service.get_borrowing(borrowing_id)


@router.post("", response_model=BorrowingOut, status_code=status.HTTP_201_CREATED)
def create_borrowing(payload: BorrowingCreate) -> dict:
    return borrowing_service.create_borrowing(payload)


@router.put("/{borrowing_id}", response_model=BorrowingOut)
def update_borrowing(borrowing_id: int, payload: BorrowingUpdate) -> dict:
    return borrowing_service.update_borrowing(borrowing_id, payload)


@router.patch("/{borrowing_id}/return", response_model=BorrowingOut)
def return_borrowing(borrowing_id: int) -> dict:
    return borrowing_service.return_borrowing(borrowing_id)


@router.delete("/{borrowing_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_borrowing(borrowing_id: int) -> Response:
    borrowing_service.delete_borrowing(borrowing_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
