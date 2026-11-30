import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from models import DashboardOut
from routers import books, borrowings, members
from services import borrowing_service

app = FastAPI(title="LibraCloud API", version="1.0.0")

raw_origins = os.getenv("CORS_ORIGINS", "http://localhost:5173")
allowed_origins = [origin.strip() for origin in raw_origins.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(books.router)
app.include_router(members.router)
app.include_router(borrowings.router)


@app.get("/api/dashboard", response_model=DashboardOut, tags=["dashboard"])
def get_dashboard() -> dict:
    return borrowing_service.get_dashboard_summary()


@app.get("/health", tags=["health"])
def health_check() -> dict[str, str]:
    return {"status": "ok"}
