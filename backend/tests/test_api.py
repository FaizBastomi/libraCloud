import pytest
from fastapi.testclient import TestClient

from data import store
from main import app

client = TestClient(app)


@pytest.fixture(autouse=True)
def reset_memory_store() -> None:
    store.reset()


def test_health_and_dashboard_consistency() -> None:
    health = client.get("/health")
    assert health.status_code == 200
    assert health.json() == {"status": "ok"}

    dash = client.get("/api/dashboard")
    assert dash.status_code == 200
    assert dash.json() == {
        "total_books": 3,
        "total_members": 2,
        "active_borrowings": 1,
        "available_copies": 11,
    }


def test_book_crud_and_search() -> None:
    res = client.get("/api/books", params={"search": "martin"})
    assert res.status_code == 200
    assert len(res.json()) == 2

    created = client.post(
        "/api/books",
        json={
            "title": "Refactoring",
            "author": "Martin Fowler",
            "category": "Software Engineering",
            "isbn": "9780134757599",
            "total_copies": 2,
        },
    )
    assert created.status_code == 201
    book = created.json()
    assert book["available_copies"] == 2

    fetched = client.get(f"/api/books/{book['id']}")
    assert fetched.status_code == 200
    assert fetched.json()["title"] == "Refactoring"

    updated = client.put(
        f"/api/books/{book['id']}",
        json={
            "title": "Refactoring 2nd Edition",
            "author": "Martin Fowler",
            "category": "Architecture",
            "isbn": "9780134757599",
            "total_copies": 4,
        },
    )
    assert updated.status_code == 200
    assert updated.json()["available_copies"] == 4

    deleted = client.delete(f"/api/books/{book['id']}")
    assert deleted.status_code == 204
    assert client.get(f"/api/books/{book['id']}").status_code == 404


def test_member_crud_and_unique_email() -> None:
    created = client.post(
        "/api/members",
        json={
            "name": "Budi Santoso",
            "email": "budi@example.com",
            "phone": "081111222333",
            "membership_date": "2026-11-20",
        },
    )
    assert created.status_code == 201
    member_id = created.json()["id"]

    dup = client.post(
        "/api/members",
        json={
            "name": "Budi Lain",
            "email": "BUDI@example.com",
            "phone": "089999888777",
            "membership_date": "2026-11-21",
        },
    )
    assert dup.status_code == 409

    updated = client.put(
        f"/api/members/{member_id}",
        json={
            "name": "Budi Santoso Updated",
            "email": "budi@example.com",
            "phone": "081111222444",
            "membership_date": "2026-11-20",
        },
    )
    assert updated.status_code == 200
    assert updated.json()["name"] == "Budi Santoso Updated"

    deleted = client.delete(f"/api/members/{member_id}")
    assert deleted.status_code == 204


def test_borrow_and_return_flow() -> None:
    before_book = client.get("/api/books/2").json()
    created = client.post(
        "/api/borrowings",
        json={
            "book_id": 2,
            "member_id": 1,
            "borrow_date": "2026-11-20",
            "due_date": "2026-11-27",
        },
    )
    assert created.status_code == 201
    borrowing = created.json()
    assert borrowing["status"] == "borrowed"
    assert borrowing["return_date"] is None

    after_borrow = client.get("/api/books/2").json()
    assert after_borrow["available_copies"] == before_book["available_copies"] - 1

    updated = client.put(
        f"/api/borrowings/{borrowing['id']}",
        json={"due_date": "2026-11-30"},
    )
    assert updated.status_code == 200
    assert updated.json()["due_date"] == "2026-11-30"

    returned = client.patch(f"/api/borrowings/{borrowing['id']}/return")
    assert returned.status_code == 200
    assert returned.json()["status"] == "returned"
    assert returned.json()["return_date"] is not None

    after_return = client.get("/api/books/2").json()
    assert after_return["available_copies"] == before_book["available_copies"]

    second_return = client.patch(f"/api/borrowings/{borrowing['id']}/return")
    assert second_return.status_code == 409

    edit_returned = client.put(
        f"/api/borrowings/{borrowing['id']}",
        json={"due_date": "2026-12-01"},
    )
    assert edit_returned.status_code == 409


def test_borrow_out_of_stock_rejected_409() -> None:
    zero_book = client.post(
        "/api/books",
        json={
            "title": "Out Of Stock Book",
            "author": "Author",
            "category": "Tech",
            "isbn": "1234567890",
            "total_copies": 0,
        },
    ).json()

    res = client.post(
        "/api/borrowings",
        json={
            "book_id": zero_book["id"],
            "member_id": 1,
            "borrow_date": "2026-11-20",
            "due_date": "2026-11-25",
        },
    )
    assert res.status_code == 409


def test_borrow_missing_references_rejected_404() -> None:
    missing_book = client.post(
        "/api/borrowings",
        json={
            "book_id": 999,
            "member_id": 1,
            "borrow_date": "2026-11-20",
            "due_date": "2026-11-25",
        },
    )
    assert missing_book.status_code == 404

    missing_member = client.post(
        "/api/borrowings",
        json={
            "book_id": 1,
            "member_id": 999,
            "borrow_date": "2026-11-20",
            "due_date": "2026-11-25",
        },
    )
    assert missing_member.status_code == 404


def test_invalid_due_date_rejected_422() -> None:
    res = client.post(
        "/api/borrowings",
        json={
            "book_id": 1,
            "member_id": 1,
            "borrow_date": "2026-11-20",
            "due_date": "2026-11-19",
        },
    )
    assert res.status_code == 422

    bad_update = client.put(
        "/api/borrowings/1",
        json={"due_date": "2026-11-01"},
    )
    assert bad_update.status_code == 422


def test_delete_entities_with_history_rejected_409() -> None:
    assert client.delete("/api/books/1").status_code == 409
    assert client.delete("/api/books/2").status_code == 409
    assert client.delete("/api/members/1").status_code == 409
    assert client.delete("/api/members/2").status_code == 409


def test_delete_active_borrowing_restores_stock() -> None:
    before_book = client.get("/api/books/1").json()
    res = client.delete("/api/borrowings/1")
    assert res.status_code == 204
    after_book = client.get("/api/books/1").json()
    assert after_book["available_copies"] == before_book["available_copies"] + 1

    # Deleting already returned borrowing should not increment stock again.
    before_book2 = client.get("/api/books/2").json()
    assert client.delete("/api/borrowings/2").status_code == 204
    after_book2 = client.get("/api/books/2").json()
    assert after_book2["available_copies"] == before_book2["available_copies"]


def test_update_book_total_below_active_borrowings_rejected() -> None:
    res = client.put(
        "/api/books/1",
        json={
            "title": "Clean Code",
            "author": "Robert C. Martin",
            "category": "Programming",
            "isbn": "9780132350884",
            "total_copies": 0,
        },
    )
    assert res.status_code == 409


def test_dashboard_updates_after_mutations() -> None:
    client.post(
        "/api/borrowings",
        json={
            "book_id": 3,
            "member_id": 2,
            "borrow_date": "2026-11-20",
            "due_date": "2026-11-27",
        },
    )
    dash = client.get("/api/dashboard").json()
    assert dash == {
        "total_books": 3,
        "total_members": 2,
        "active_borrowings": 2,
        "available_copies": 10,
    }
