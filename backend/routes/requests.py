"""Routes for aid requests: the queue, one request, and changes to it."""

import re
from uuid import uuid4

from flask import Blueprint, g, jsonify, request, send_from_directory

import config
import damage_model
from db import db, find_by_id
from helpers import add_log, error, log_to_json, now, request_to_json, team_names
from triage import suggest_severity

bp = Blueprint("requests", __name__)

NEEDS = ["medical", "water_rescue", "shelter", "food_and_water", "debris", "other"]
STAGES = ["received", "assigned", "help_on_the_way", "done"]
OPEN_STAGES = ["received", "assigned", "help_on_the_way"]
PHOTO_TYPES = {"image/jpeg": ".jpg", "image/png": ".png"}

# Requests with no severity yet sort below S4 in the queue.
NO_PRIORITY = 5


def check_new_request(body):
    """Returns a message about what is wrong with the form, or None if it's fine."""
    if body.get("need") not in NEEDS:
        return "Pick a type of need."
    if not str(body.get("town", "")).strip():
        return "Town is required."
    if not str(body.get("street", "")).strip():
        return "Street address is required."
    people = body.get("people")
    if not isinstance(people, int) or people < 1 or people > 500:
        return "People must be a number from 1 to 500."
    return None


def build_request(body, submitted_at=None):
    """Makes the document we save for a new request, with its suggested severity."""
    details = str(body.get("details", "")).strip()
    level, words, source = suggest_severity(body["need"], details, body["people"])
    return {
        "reference": f"AF-{db.requests.count_documents({}) + 1:04d}",
        "need": body["need"],
        "town": body["town"].strip(),
        "street": body["street"].strip(),
        "people": body["people"],
        "details": details,
        "requester_name": str(body.get("requester_name", "")).strip(),
        "contact_phone": str(body.get("contact_phone", "")).strip(),
        "stage": "received",
        "severity": None,
        "suggested_severity": level,
        "suggestion_words": words,
        "suggestion_source": source,
        "priority": level or NO_PRIORITY,
        "photo": None,
        "damage_label": None,
        "damage_confidence": None,
        "team_id": None,
        "submitted_at": submitted_at or now(),
    }


def full_request(doc):
    """A request as JSON together with its history, newest first."""
    data = request_to_json(doc, team_names())
    history = db.log.find({"request_id": doc["_id"]}).sort([("at", -1), ("_id", -1)])
    data["history"] = [log_to_json(entry) for entry in history]
    return data


@bp.get("/api/requests")
def list_requests():
    """The sorting queue. Can be filtered with ?view= &need= &town= &q="""
    view = request.args.get("view")
    if view == "resolved":
        query = {"stage": "done"}
    else:
        query = {"stage": {"$in": OPEN_STAGES}}
    if view == "unrated":
        query["severity"] = None
    if view == "unassigned":
        query["team_id"] = None
    if request.args.get("need"):
        query["need"] = request.args["need"]
    if request.args.get("town"):
        query["town"] = request.args["town"]
    search = request.args.get("q", "").strip()
    if search:
        pattern = {"$regex": re.escape(search), "$options": "i"}
        fields = ["reference", "details", "street", "requester_name"]
        query["$or"] = [{field: pattern} for field in fields]

    # Most urgent first. Inside one severity, whoever has waited longest.
    found = db.requests.find(query).sort([("priority", 1), ("submitted_at", 1)])
    names = team_names()
    return jsonify(
        items=[request_to_json(doc, names) for doc in found],
        total_open=db.requests.count_documents({"stage": {"$in": OPEN_STAGES}}),
        towns=sorted(db.requests.distinct("town")),
    )


@bp.post("/api/requests")
def create_request():
    body = request.get_json() or {}
    problem = check_new_request(body)
    if problem:
        return error(problem)
    doc = build_request(body)
    db.requests.insert_one(doc)
    add_log(doc, "created", g.user["username"])
    return jsonify(full_request(doc)), 201


@bp.get("/api/requests/<request_id>")
def get_request(request_id):
    doc = find_by_id(db.requests, request_id)
    if doc is None:
        return error("No such request.", 404)
    return jsonify(full_request(doc))


# The three functions below each change `doc` and add to `logs`.
# They return an error message, or None if everything was fine.


def set_severity(doc, level, reason, logs):
    if level == doc["severity"]:
        return None
    if level not in [1, 2, 3, 4]:
        return "Severity must be 1, 2, 3 or 4."
    suggested = doc["suggested_severity"]
    if suggested and level != suggested and not reason:
        return "Give a reason when you don't use the suggested severity."
    doc["severity"] = level
    doc["priority"] = level
    logs.append(("rated", str(level), reason))
    return None


def set_team(doc, team_id, logs):
    if not team_id:
        if doc["team_id"]:
            doc["team_id"] = None
            doc["stage"] = "received"
            logs.append(("unassigned", "", ""))
        return None

    team = find_by_id(db.teams, team_id)
    if team is None:
        return "No such team."
    if team["_id"] == doc["team_id"]:
        return None
    if doc["severity"] is None:
        return "Rate the request before you assign a team."
    if not team["is_active"]:
        return team["name"] + " is off duty."
    doc["team_id"] = team["_id"]
    if doc["stage"] == "received":
        doc["stage"] = "assigned"
    logs.append(("assigned", team["name"], ""))
    return None


def set_stage(doc, stage, logs):
    if stage == doc["stage"]:
        return None
    if stage not in STAGES or stage == "received":
        return "That stage can't be set here."
    if stage != "done" and doc["team_id"] is None:
        return "Assign a team first."
    doc["stage"] = stage
    logs.append(("stage", stage, ""))
    return None


@bp.patch("/api/requests/<request_id>")
def update_request(request_id):
    """Changes the severity, team and/or stage. Nothing is saved if one of them fails."""
    doc = find_by_id(db.requests, request_id)
    if doc is None:
        return error("No such request.", 404)
    if doc["stage"] == "done":
        return error("This request is resolved and can't be changed.")

    body = request.get_json() or {}
    logs = []
    problem = None
    if "severity" in body:
        problem = set_severity(doc, body["severity"], str(body.get("reason", "")).strip(), logs)
    if not problem and "team_id" in body:
        problem = set_team(doc, body["team_id"], logs)
    if not problem and "stage" in body:
        problem = set_stage(doc, body["stage"], logs)
    if problem:
        return error(problem)

    db.requests.replace_one({"_id": doc["_id"]}, doc)
    for action, detail, note in logs:
        add_log(doc, action, g.user["username"], detail, note)
    return jsonify(full_request(doc))


@bp.post("/api/requests/<request_id>/photo")
def upload_photo(request_id):
    """Saves a photo for the request and asks the CNN how bad the damage looks."""
    doc = find_by_id(db.requests, request_id)
    if doc is None:
        return error("No such request.", 404)
    if doc["stage"] == "done":
        return error("This request is resolved and can't be changed.")
    photo = request.files.get("photo")
    if photo is None or photo.mimetype not in PHOTO_TYPES:
        return error("Choose a JPEG or PNG photo.")

    image_bytes = photo.read()
    filename = doc["reference"] + "-" + uuid4().hex[:8] + PHOTO_TYPES[photo.mimetype]
    config.UPLOAD_FOLDER.mkdir(exist_ok=True)
    (config.UPLOAD_FOLDER / filename).write_bytes(image_bytes)
    doc["photo"] = filename

    prediction = damage_model.predict(image_bytes)
    if prediction:
        doc["damage_label"], doc["damage_confidence"] = prediction
        level, words, source = suggest_severity(doc["need"], doc["details"], doc["people"], doc["damage_label"])
        doc["suggested_severity"] = level
        doc["suggestion_source"] = source
        if doc["severity"] is None:
            doc["priority"] = level

    db.requests.replace_one({"_id": doc["_id"]}, doc)
    add_log(doc, "photo", g.user["username"], doc["damage_label"] or "")
    return jsonify(full_request(doc))


@bp.get("/api/photos/<filename>")
def get_photo(filename):
    return send_from_directory(config.UPLOAD_FOLDER, filename)
