from collections.abc import Iterator
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient

from app import create_app

ALICE = {"Authorization": "Bearer demo-alice"}
BOB = {"Authorization": "Bearer demo-bob"}


@pytest.fixture
def client() -> Iterator[TestClient]:
    with TestClient(create_app()) as test_client:
        yield test_client


def test_lifespan() -> None:
    app = create_app()
    assert not hasattr(app.state, "bookings")
    with TestClient(app) as client:
        assert client.get("/live").json() == {"status": "ok"}
        assert app.state.bookings == {}
    assert not hasattr(app.state, "bookings")


def test_create_and_read_booking(client: TestClient) -> None:
    created = client.post("/bookings", json={"seats": 2}, headers=ALICE)
    assert created.status_code == 201
    assert created.json() == {"id": created.json()["id"], "seats": 2}
    assert created.headers["Location"] == f"/bookings/{created.json()['id']}"

    retrieved = client.get(created.headers["Location"], headers=ALICE)
    assert retrieved.status_code == 200
    assert retrieved.json() == created.json()


@pytest.mark.parametrize("payload", [{}, {"seats": 0}, {"seats": "2"}, {"seats": 2, "owner": "bob"}])
def test_invalid_booking(client: TestClient, payload: dict[str, object]) -> None:
    assert client.post("/bookings", json=payload, headers=ALICE).status_code == 422


@pytest.mark.parametrize("headers", [{}, {"Authorization": "Bearer unknown"}])
def test_requires_authentication(client: TestClient, headers: dict[str, str]) -> None:
    response = client.post("/bookings", json={"seats": 2}, headers=headers)
    assert response.status_code == 401
    assert response.headers["WWW-Authenticate"] == "Bearer"


def test_owner_isolation(client: TestClient) -> None:
    created = client.post("/bookings", json={"seats": 2}, headers=ALICE)
    forbidden = client.get(created.headers["Location"], headers=BOB)
    missing = client.get(f"/bookings/{uuid4()}", headers=BOB)
    assert forbidden.status_code == missing.status_code == 404
    assert forbidden.json() == missing.json()


def test_openapi_contract(client: TestClient) -> None:
    response = client.get("/openapi.json")
    assert response.status_code == 200
    schema = response.json()
    operation = schema["paths"]["/bookings"]["post"]
    assert schema["openapi"] == "3.1.0"
    assert operation["operationId"] == "createBooking"
    assert operation["security"] == [{"HTTPBearer": []}]
    assert {"201", "401", "422"} <= operation["responses"].keys()
    assert set(schema["components"]["schemas"]["BookingPublic"]["properties"]) == {
        "id", "seats"
    }
