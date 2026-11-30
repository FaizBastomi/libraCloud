from fastapi import APIRouter, HTTPException, Query, Response, status

from data import store, store_lock
from models import BookOut, BookPayload

router = APIRouter(prefix="/api/books", tags=["books"])


def _get_book_or_404(book_id: int) -> dict:
    for book in store.books:
        if book["id"] == book_id:
            return book
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Buku tidak ditemukan")


@router.get("", response_model=list[BookOut])
def list_books(search: str | None = Query(default=None)) -> list[dict]:
    query = search.strip().lower() if search else ""
    with store_lock:
        if not query:
            return [dict(book) for book in store.books]
        return [
            dict(book)
            for book in store.books
            if query in book["title"].lower()
            or query in book["author"].lower()
            or query in book["category"].lower()
        ]


@router.get("/{book_id}", response_model=BookOut)
def get_book(book_id: int) -> dict:
    with store_lock:
        return dict(_get_book_or_404(book_id))


@router.post("", response_model=BookOut, status_code=status.HTTP_201_CREATED)
def create_book(payload: BookPayload) -> dict:
    with store_lock:
        book = {
            "id": store.next_id("books"),
            "title": payload.title,
            "author": payload.author,
            "category": payload.category,
            "isbn": payload.isbn,
            "total_copies": payload.total_copies,
            "available_copies": payload.total_copies,
        }
        store.books.append(book)
        return dict(book)


@router.put("/{book_id}", response_model=BookOut)
def update_book(book_id: int, payload: BookPayload) -> dict:
    with store_lock:
        book = _get_book_or_404(book_id)
        active_count = sum(
            1
            for item in store.borrowings
            if item["book_id"] == book_id and item["status"] == "borrowed"
        )
        if payload.total_copies < active_count:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"Total stok tidak boleh lebih kecil dari jumlah peminjaman aktif ({active_count})",
            )
        book["title"] = payload.title
        book["author"] = payload.author
        book["category"] = payload.category
        book["isbn"] = payload.isbn
        book["total_copies"] = payload.total_copies
        book["available_copies"] = payload.total_copies - active_count
        return dict(book)


@router.delete("/{book_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_book(book_id: int) -> Response:
    with store_lock:
        book = _get_book_or_404(book_id)
        has_history = any(item["book_id"] == book_id for item in store.borrowings)
        if has_history:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Buku tidak dapat dihapus karena memiliki riwayat transaksi peminjaman",
            )
        store.books.remove(book)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
