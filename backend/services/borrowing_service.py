from datetime import date

from fastapi import HTTPException, status

from data import store, store_lock
from models import BorrowingCreate, BorrowingUpdate


def _find_by_id(items: list[dict], item_id: int, label: str) -> dict:
    for item in items:
        if item["id"] == item_id:
            return item
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"{label} tidak ditemukan")


def list_borrowings() -> list[dict]:
    with store_lock:
        return [dict(item) for item in store.borrowings]


def get_borrowing(borrowing_id: int) -> dict:
    with store_lock:
        return dict(_find_by_id(store.borrowings, borrowing_id, "Transaksi peminjaman"))


def create_borrowing(payload: BorrowingCreate) -> dict:
    with store_lock:
        book = _find_by_id(store.books, payload.book_id, "Buku")
        _find_by_id(store.members, payload.member_id, "Anggota")
        if book["available_copies"] <= 0:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Stok buku habis dan tidak dapat dipinjam",
            )
        book["available_copies"] -= 1
        borrowing = {
            "id": store.next_id("borrowings"),
            "book_id": payload.book_id,
            "member_id": payload.member_id,
            "borrow_date": payload.borrow_date.isoformat(),
            "due_date": payload.due_date.isoformat(),
            "return_date": None,
            "status": "borrowed",
        }
        store.borrowings.append(borrowing)
        return dict(borrowing)


def update_borrowing(borrowing_id: int, payload: BorrowingUpdate) -> dict:
    with store_lock:
        borrowing = _find_by_id(store.borrowings, borrowing_id, "Transaksi peminjaman")
        if borrowing["status"] != "borrowed":
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Hanya transaksi aktif yang dapat diubah",
            )
        borrow_date = date.fromisoformat(borrowing["borrow_date"])
        if payload.due_date < borrow_date:
            raise HTTPException(
                status_code=422,
                detail="Tanggal jatuh tempo tidak boleh lebih awal dari tanggal pinjam",
            )
        borrowing["due_date"] = payload.due_date.isoformat()
        return dict(borrowing)


def return_borrowing(borrowing_id: int) -> dict:
    with store_lock:
        borrowing = _find_by_id(store.borrowings, borrowing_id, "Transaksi peminjaman")
        if borrowing["status"] == "returned":
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Buku pada transaksi ini sudah dikembalikan",
            )
        book = _find_by_id(store.books, borrowing["book_id"], "Buku")
        borrowing["status"] = "returned"
        borrowing["return_date"] = date.today().isoformat()
        book["available_copies"] += 1
        return dict(borrowing)


def delete_borrowing(borrowing_id: int) -> None:
    with store_lock:
        borrowing = _find_by_id(store.borrowings, borrowing_id, "Transaksi peminjaman")
        if borrowing["status"] == "borrowed":
            book = _find_by_id(store.books, borrowing["book_id"], "Buku")
            book["available_copies"] += 1
        store.borrowings.remove(borrowing)


def get_dashboard_summary() -> dict:
    with store_lock:
        return {
            "total_books": len(store.books),
            "total_members": len(store.members),
            "active_borrowings": sum(
                1 for item in store.borrowings if item["status"] == "borrowed"
            ),
            "available_copies": sum(book["available_copies"] for book in store.books),
        }
