"""Routes for accounts: sign up, log in, log out, and "who is logged in?"

Logging in saves the user's id in Flask's `session`, which is a signed cookie
the browser sends back with every request.
"""

from flask import Blueprint, jsonify, request, session
from werkzeug.security import check_password_hash

from db import db
from helpers import current_user, error, hash_password, user_to_json

bp = Blueprint("auth", __name__)

SIGN_UP_FIELDS = ["email", "first_name", "last_name", "username", "password"]


def read_fields(names):
    """Reads the named fields from the request body as text with no spaces around it."""
    body = request.get_json() or {}
    fields = {name: str(body.get(name, "")).strip() for name in names}
    if "username" in fields:
        fields["username"] = fields["username"].lower()
    return fields


def check_sign_up(fields):
    """Returns a message about what is wrong with the form, or None if it's fine."""
    if "" in fields.values():
        return "Fill in every field."
    if "@" not in fields["email"]:
        return "That email doesn't look right."
    if len(fields["username"]) < 3:
        return "Username must be at least 3 characters."
    if len(fields["password"]) < 8:
        return "Password must be at least 8 characters."
    if db.users.find_one({"username": fields["username"]}):
        return "That username is taken."
    return None


@bp.post("/api/signup")
def sign_up():
    fields = read_fields(SIGN_UP_FIELDS)
    problem = check_sign_up(fields)
    if problem:
        return error(problem)
    fields["password_hash"] = hash_password(fields.pop("password"))
    db.users.insert_one(fields)
    session["user_id"] = str(fields["_id"])
    return jsonify(user_to_json(fields)), 201


@bp.post("/api/login")
def log_in():
    fields = read_fields(["username", "password"])
    user = db.users.find_one({"username": fields["username"]})
    # Same message for both mistakes, so it doesn't reveal which usernames exist.
    if user is None or not check_password_hash(user["password_hash"], fields["password"]):
        return error("Wrong username or password.", 401)
    session["user_id"] = str(user["_id"])
    return jsonify(user_to_json(user))


@bp.post("/api/logout")
def log_out():
    session.clear()
    return jsonify(logged_out=True)


@bp.get("/api/me")
def me():
    """The React app calls this when it opens. Answers null if nobody is logged in."""
    user = current_user()
    return jsonify(user_to_json(user) if user else None)
