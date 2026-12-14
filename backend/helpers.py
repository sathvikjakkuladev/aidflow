"""Small helpers shared by the route files."""

from datetime import datetime, timezone

from flask import jsonify, session
from werkzeug.security import generate_password_hash

from db import db, find_by_id


def now():
    """The current time in UTC, which is how we store every date."""
    return datetime.now(timezone.utc).replace(tzinfo=None)


def to_iso(date):
    """Turns a stored date into text the browser can read. The Z means UTC."""
    return date.strftime("%Y-%m-%dT%H:%M:%SZ")


def error(message, status=400):
    """The JSON every route sends back when something is wrong."""
    return jsonify(error=message), status


def hash_password(password):
    """We never save the real password, only this scrambled version of it."""
    return generate_password_hash(password, method="pbkdf2:sha256")


def current_user():
    """The user who is logged in, or None. The login cookie holds their id."""
    if "user_id" not in session:
        return None
    return find_by_id(db.users, session["user_id"])


def user_to_json(user):
    """Leaves out the password hash on purpose."""
    return {
        "id": str(user["_id"]),
        "username": user["username"],
        "first_name": user["first_name"],
        "last_name": user["last_name"],
        "email": user["email"],
    }


def add_log(aid_request, action, by, detail="", note="", at=None):
    """Saves one line of history, like "rated" with detail "2"."""
    db.log.insert_one({
        "request_id": aid_request["_id"],
        "reference": aid_request["reference"],
        "at": at or now(),
        "by": by,
        "action": action,
        "detail": detail,
        "note": note,
    })


def log_to_json(entry):
    return {
        "request_id": str(entry["request_id"]),
        "reference": entry["reference"],
        "at": to_iso(entry["at"]),
        "by": entry["by"],
        "action": entry["action"],
        "detail": entry["detail"],
        "note": entry["note"],
    }


def team_names():
    """A dictionary of team id -> team name, so we look teams up only once."""
    return {team["_id"]: team["name"] for team in db.teams.find()}


def request_to_json(doc, names):
    """Turns a request from MongoDB into JSON. `names` comes from team_names()."""
    return {
        "id": str(doc["_id"]),
        "reference": doc["reference"],
        "need": doc["need"],
        "town": doc["town"],
        "street": doc["street"],
        "people": doc["people"],
        "details": doc["details"],
        "requester_name": doc["requester_name"],
        "contact_phone": doc["contact_phone"],
        "stage": doc["stage"],
        "severity": doc["severity"],
        "suggested_severity": doc["suggested_severity"],
        "suggestion_words": doc["suggestion_words"],
        "suggestion_source": doc["suggestion_source"],
        "photo": doc["photo"],
        "damage_label": doc["damage_label"],
        "damage_confidence": doc["damage_confidence"],
        "team_id": str(doc["team_id"]) if doc["team_id"] else "",
        "team_name": names.get(doc["team_id"], ""),
        "submitted_at": to_iso(doc["submitted_at"]),
    }


def team_to_json(team, open_calls=0):
    return {
        "id": str(team["_id"]),
        "name": team["name"],
        "lead_name": team["lead_name"],
        "lead_phone": team["lead_phone"],
        "town": team["town"],
        "members": team["members"],
        "is_active": team["is_active"],
        "open_calls": open_calls,
    }
