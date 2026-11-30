from copy import deepcopy
from threading import Lock

# Single-process in-memory store; lock prevents stock race conditions across threads.
store_lock = Lock()

INITIAL_BOOKS = [
    {
        "id": 1,
        "title": "Clean Code",
        "author": "Robert C. Martin",
        "category": "Programming",
        "isbn": "9780132350884",
        "total_copies": 5,
        "available_copies": 4,
    },
    {
        "id": 2,
        "title": "Designing Data-Intensive Applications",
        "author": "Martin Kleppmann",
        "category": "Distributed Systems",
        "isbn": "9781449373320",
        "total_copies": 3,
        "available_copies": 3,
    },
    {
        "id": 3,
        "title": "The Pragmatic Programmer",
        "author": "David Thomas & Andrew Hunt",
        "category": "Software Engineering",
        "isbn": "9780135957059",
        "total_copies": 4,
        "available_copies": 4,
    },
]

INITIAL_MEMBERS = [
    {
        "id": 1,
        "name": "Andi Saputra",
        "email": "andi@example.com",
        "phone": "081234567890",
        "membership_date": "2026-11-01",
    },
    {
        "id": 2,
        "name": "Siti Rahma",
        "email": "siti@example.com",
        "phone": "082198765432",
        "membership_date": "2026-11-05",
    },
]

INITIAL_BORROWINGS = [
    {
        "id": 1,
        "book_id": 1,
        "member_id": 1,
        "borrow_date": "2026-11-10",
        "due_date": "2026-11-17",
        "return_date": None,
        "status": "borrowed",
    },
    {
        "id": 2,
        "book_id": 2,
        "member_id": 2,
        "borrow_date": "2026-11-06",
        "due_date": "2026-11-13",
        "return_date": "2026-11-12",
        "status": "returned",
    },
]


class MemoryStore:
    def __init__(self) -> None:
        self.reset()

    def reset(self) -> None:
        self.books: list[dict] = deepcopy(INITIAL_BOOKS)
        self.members: list[dict] = deepcopy(INITIAL_MEMBERS)
        self.borrowings: list[dict] = deepcopy(INITIAL_BORROWINGS)
        self._counters = {
            "books": max((b["id"] for b in self.books), default=0),
            "members": max((m["id"] for m in self.members), default=0),
            "borrowings": max((br["id"] for br in self.borrowings), default=0),
        }

    def next_id(self, entity: str) -> int:
        self._counters[entity] += 1
        return self._counters[entity]


store = MemoryStore()
