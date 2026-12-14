"""Setup shared by the tests: an empty in-memory database and a test client."""

import os

# Must be set before app is imported, so the tests never touch a real database.
os.environ["MONGO_URI"] = ""

import pytest

import config
from app import app
from db import db

TEST_USER = {"email": "tess@example.com", "first_name": "Tess", "last_name": "Tester",
             "username": "tess", "password": "test-password"}


@pytest.fixture
def client(tmp_path):
    """A client with an empty database that is already logged in as TEST_USER."""
    for collection in [db.requests, db.teams, db.log, db.users]:
        collection.delete_many({})
    config.UPLOAD_FOLDER = tmp_path
    client = app.test_client()
    client.post("/api/signup", json=TEST_USER)
    return client


def add_request(client, **changes):
    """Logs a request through the API and returns its JSON."""
    body = {"need": "shelter", "town": "Franklin", "street": "12 Oak St", "people": 2,
            "details": "Roof is leaking into the bedroom."}
    body.update(changes)
    return client.post("/api/requests", json=body).json


def add_team(client, **changes):
    body = {"name": "Franklin Cleanup", "town": "Franklin", "members": 4}
    body.update(changes)
    return client.post("/api/teams", json=body).json
