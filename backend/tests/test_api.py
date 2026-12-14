"""Tests for the API. Run them from the backend folder with:  python -m pytest"""

import io

from app import app
from tests.conftest import TEST_USER, add_request, add_team
from triage import suggest_severity


def test_suggestions_from_words():
    assert suggest_severity("debris", "Tree down across the driveway.", 2) == (4, [], "text")
    assert suggest_severity("shelter", "We are trapped upstairs.", 2) == (1, ["trapped"], "text")
    assert suggest_severity("food_and_water", "Need formula for the baby.", 2)[0] == 2
    assert suggest_severity("other", "Street sign is down.", 1)[0] is None


def test_photo_only_makes_a_suggestion_more_urgent():
    assert suggest_severity("debris", "Garage fell in.", 1, "severe") == (2, [], "photo")
    assert suggest_severity("medical", "He has chest pain.", 1, "little_or_none")[0] == 1


def test_sign_up_logs_you_in_and_hides_the_password(client):
    me = client.get("/api/me").json
    assert me["username"] == "tess" and me["first_name"] == "Tess"
    assert "password" not in me and "password_hash" not in me


def test_sign_up_checks_the_form(client):
    taken = client.post("/api/signup", json=TEST_USER)
    assert taken.json["error"] == "That username is taken."
    short = dict(TEST_USER, username="newperson", password="short")
    assert client.post("/api/signup", json=short).status_code == 400


def test_log_out_and_log_in(client):
    client.post("/api/logout")
    assert client.get("/api/me").json is None
    assert client.get("/api/requests").status_code == 401

    wrong = {"username": "tess", "password": "not-the-password"}
    assert client.post("/api/login", json=wrong).status_code == 401
    right = {"username": "Tess", "password": TEST_USER["password"]}
    assert client.post("/api/login", json=right).json["username"] == "tess"
    assert client.get("/api/requests").status_code == 200


def test_routes_need_a_login(client):
    stranger = app.test_client()
    assert stranger.get("/api/teams").status_code == 401
    assert stranger.post("/api/teams", json={"name": "X", "town": "Y", "members": 2}).status_code == 401
    assert stranger.get("/api/me").status_code == 200


def test_new_request_gets_a_reference_and_suggestion(client):
    first = add_request(client, need="medical", details="Grandfather has chest pain.")
    second = add_request(client)
    assert first["reference"] == "AF-0001" and second["reference"] == "AF-0002"
    assert first["suggested_severity"] == 1
    assert first["stage"] == "received" and first["severity"] is None


def test_bad_form_is_rejected(client):
    response = client.post("/api/requests", json={"need": "pizza", "town": "Franklin"})
    assert response.status_code == 400
    assert response.json["error"] == "Pick a type of need."


def test_queue_is_sorted_and_filtered(client):
    add_request(client, need="debris", details="Fence blew onto the road.")
    urgent = add_request(client, need="water_rescue", town="Edinburgh", details="We are on the roof.")
    queue = client.get("/api/requests").json
    assert queue["total_open"] == 2
    assert queue["items"][0]["id"] == urgent["id"]
    assert len(client.get("/api/requests?town=Edinburgh").json["items"]) == 1
    assert len(client.get("/api/requests?q=fence").json["items"]) == 1
    assert client.get("/api/requests?view=resolved").json["items"] == []


def test_changing_the_suggestion_needs_a_reason(client):
    url = "/api/requests/" + add_request(client)["id"]
    assert client.patch(url, json={"severity": 1}).status_code == 400
    saved = client.patch(url, json={"severity": 1, "reason": "Ceiling fell in."}).json
    assert saved["severity"] == 1
    assert saved["history"][0]["action"] == "rated" and saved["history"][0]["by"] == "tess"


def test_rate_assign_and_resolve(client):
    url = "/api/requests/" + add_request(client)["id"]
    team = add_team(client)
    assert client.patch(url, json={"team_id": team["id"]}).status_code == 400

    saved = client.patch(url, json={"severity": 3, "team_id": team["id"]}).json
    assert saved["stage"] == "assigned" and saved["team_name"] == "Franklin Cleanup"
    assert client.get("/api/teams").json[0]["open_calls"] == 1

    assert client.patch(url, json={"stage": "done"}).json["stage"] == "done"
    assert client.patch(url, json={"severity": 2, "reason": "x"}).status_code == 400
    assert client.get("/api/requests").json["total_open"] == 0
    assert len(client.get("/api/requests?view=resolved").json["items"]) == 1


def test_removing_the_team_sends_it_back_to_new(client):
    url = "/api/requests/" + add_request(client)["id"]
    team = add_team(client)
    client.patch(url, json={"severity": 3, "team_id": team["id"]})
    assert client.patch(url, json={"team_id": ""}).json["stage"] == "received"


def test_photo_upload(client):
    made = add_request(client)
    photo = {"photo": (io.BytesIO(b"fake jpeg"), "house.jpg", "image/jpeg")}
    saved = client.post("/api/requests/" + made["id"] + "/photo", data=photo).json
    assert saved["photo"].startswith("AF-0001-")
    assert client.get("/api/photos/" + saved["photo"]).status_code == 200


def test_team_add_edit_delete(client):
    team = add_team(client)
    assert client.post("/api/teams", json={"name": team["name"], "town": "X", "members": 2}).status_code == 400
    team["members"] = 9
    assert client.put("/api/teams/" + team["id"], json=team).json["members"] == 9
    assert client.delete("/api/teams/" + team["id"]).status_code == 200
    assert client.get("/api/teams").json == []


def test_busy_team_cannot_be_deleted(client):
    url = "/api/requests/" + add_request(client)["id"]
    team = add_team(client)
    client.patch(url, json={"severity": 3, "team_id": team["id"]})
    assert client.delete("/api/teams/" + team["id"]).status_code == 400


def test_stats(client):
    url = "/api/requests/" + add_request(client)["id"]
    add_request(client, need="other", details="Street light is out.")
    client.patch(url, json={"severity": 3, "team_id": add_team(client)["id"]})
    stats = client.get("/api/stats").json
    assert stats["by_stage"] == {"received": 1, "assigned": 1, "help_on_the_way": 0, "done": 0}
    assert stats["by_severity"]["3"] == 1 and stats["by_severity"]["unrated"] == 1
    assert [entry["action"] for entry in stats["log"]] == ["assigned", "rated"]
