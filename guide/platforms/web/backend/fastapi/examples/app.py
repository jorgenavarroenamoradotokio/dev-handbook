from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from typing import Annotated
from uuid import UUID, uuid4

from fastapi import APIRouter, Depends, FastAPI, HTTPException, Request, Response
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, ConfigDict, Field


class BookingCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    seats: Annotated[int, Field(strict=True, ge=1, le=8)]


class BookingPublic(BaseModel):
    id: UUID
    seats: int


class BookingRecord(BookingPublic):
    owner: str


BookingStore = dict[UUID, BookingRecord]
bearer = HTTPBearer(auto_error=False)
router = APIRouter(prefix="/bookings", tags=["bookings"])


def current_owner(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)],
) -> str:
    # Fictional credentials for the loopback lab.
    owners = {"demo-alice": "alice", "demo-bob": "bob"}
    if credentials is None or credentials.credentials not in owners:
        raise HTTPException(
            status_code=401,
            detail="Invalid credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return owners[credentials.credentials]


def booking_store(request: Request) -> BookingStore:
    return request.app.state.bookings


Owner = Annotated[str, Depends(current_owner)]
Store = Annotated[BookingStore, Depends(booking_store)]


@router.post(
    "",
    status_code=201,
    response_model=BookingPublic,
    operation_id="createBooking",
    responses={401: {"description": "Invalid credentials"}},
)
async def create_booking(
    payload: BookingCreate, request: Request, response: Response, owner: Owner, store: Store
) -> BookingRecord:
    booking = BookingRecord(id=uuid4(), seats=payload.seats, owner=owner)
    store[booking.id] = booking
    response.headers["Location"] = request.url_for(
        "get_booking", booking_id=booking.id
    ).path
    return booking


@router.get(
    "/{booking_id}",
    response_model=BookingPublic,
    operation_id="getBooking",
    responses={
        401: {"description": "Invalid credentials"},
        404: {"description": "Booking not found"},
    },
)
async def get_booking(booking_id: UUID, owner: Owner, store: Store) -> BookingRecord:
    booking = store.get(booking_id)
    if booking is None or booking.owner != owner:
        raise HTTPException(status_code=404, detail="Booking not found")
    return booking


@asynccontextmanager
async def lifespan(application: FastAPI) -> AsyncIterator[None]:
    application.state.bookings = {}
    try:
        yield
    finally:
        del application.state.bookings


def create_app() -> FastAPI:
    application = FastAPI(title="Booking Lab", lifespan=lifespan)

    @application.get("/live", operation_id="getLiveness")
    async def liveness() -> dict[str, str]:
        return {"status": "ok"}

    application.include_router(router)
    return application


app = create_app()
