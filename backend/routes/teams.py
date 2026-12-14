"""Routes for field teams: list, add, edit and remove."""

from flask import Blueprint, jsonify, request

from db import count_by, db, find_by_id
from helpers import error, team_to_json

bp = Blueprint("teams", __name__)

# A call is "open" for a team while the request is in one of these stages.
BUSY_STAGES = ["assigned", "help_on_the_way"]


def open_calls():
    """How many open calls each team has, as {team_id: count}."""
    return count_by(db.requests, "team_id", {"stage": {"$in": BUSY_STAGES}})


def read_team(body, team_id=None):
    """Checks the team form. Returns (fields, None) or (None, error message)."""
    name = str(body.get("name", "")).strip()
    town = str(body.get("town", "")).strip()
    members = body.get("members")
    if not name:
        return None, "Team name is required."
    if not town:
        return None, "Home town is required."
    if not isinstance(members, int) or members < 1 or members > 500:
        return None, "Volunteers must be a number from 1 to 500."
    same_name = db.teams.find_one({"name": name})
    if same_name and same_name["_id"] != team_id:
        return None, "There is already a team called " + name + "."
    fields = {
        "name": name,
        "town": town,
        "members": members,
        "lead_name": str(body.get("lead_name", "")).strip(),
        "lead_phone": str(body.get("lead_phone", "")).strip(),
        "is_active": bool(body.get("is_active", True)),
    }
    return fields, None


@bp.get("/api/teams")
def list_teams():
    calls = open_calls()
    teams = db.teams.find().sort("name", 1)
    return jsonify([team_to_json(team, calls.get(team["_id"], 0)) for team in teams])


@bp.post("/api/teams")
def create_team():
    fields, problem = read_team(request.get_json() or {})
    if problem:
        return error(problem)
    db.teams.insert_one(fields)
    return jsonify(team_to_json(fields)), 201


@bp.put("/api/teams/<team_id>")
def update_team(team_id):
    team = find_by_id(db.teams, team_id)
    if team is None:
        return error("No such team.", 404)
    fields, problem = read_team(request.get_json() or {}, team["_id"])
    if problem:
        return error(problem)
    calls = open_calls().get(team["_id"], 0)
    if calls and not fields["is_active"]:
        return error("This team still has open calls. Reassign them first.")
    db.teams.update_one({"_id": team["_id"]}, {"$set": fields})
    team.update(fields)
    return jsonify(team_to_json(team, calls))


@bp.delete("/api/teams/<team_id>")
def delete_team(team_id):
    team = find_by_id(db.teams, team_id)
    if team is None:
        return error("No such team.", 404)
    if open_calls().get(team["_id"]):
        return error("This team still has open calls. Reassign them first.")
    db.teams.delete_one({"_id": team["_id"]})
    return jsonify(deleted=True)
