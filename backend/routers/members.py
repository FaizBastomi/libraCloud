from fastapi import APIRouter, HTTPException, Response, status

from data import store, store_lock
from models import MemberOut, MemberPayload

router = APIRouter(prefix="/api/members", tags=["members"])


def _get_member_or_404(member_id: int) -> dict:
    for member in store.members:
        if member["id"] == member_id:
            return member
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Anggota tidak ditemukan")


def _ensure_unique_email(email: str, exclude_id: int | None = None) -> None:
    target = email.lower()
    for member in store.members:
        if member["id"] != exclude_id and member["email"].lower() == target:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Email anggota sudah terdaftar",
            )


@router.get("", response_model=list[MemberOut])
def list_members() -> list[dict]:
    with store_lock:
        return [dict(member) for member in store.members]


@router.get("/{member_id}", response_model=MemberOut)
def get_member(member_id: int) -> dict:
    with store_lock:
        return dict(_get_member_or_404(member_id))


@router.post("", response_model=MemberOut, status_code=status.HTTP_201_CREATED)
def create_member(payload: MemberPayload) -> dict:
    email = str(payload.email)
    with store_lock:
        _ensure_unique_email(email)
        member = {
            "id": store.next_id("members"),
            "name": payload.name,
            "email": email,
            "phone": payload.phone,
            "membership_date": payload.membership_date.isoformat(),
        }
        store.members.append(member)
        return dict(member)


@router.put("/{member_id}", response_model=MemberOut)
def update_member(member_id: int, payload: MemberPayload) -> dict:
    email = str(payload.email)
    with store_lock:
        member = _get_member_or_404(member_id)
        _ensure_unique_email(email, exclude_id=member_id)
        member["name"] = payload.name
        member["email"] = email
        member["phone"] = payload.phone
        member["membership_date"] = payload.membership_date.isoformat()
        return dict(member)


@router.delete("/{member_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_member(member_id: int) -> Response:
    with store_lock:
        member = _get_member_or_404(member_id)
        has_history = any(item["member_id"] == member_id for item in store.borrowings)
        if has_history:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Anggota tidak dapat dihapus karena memiliki riwayat transaksi peminjaman",
            )
        store.members.remove(member)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
