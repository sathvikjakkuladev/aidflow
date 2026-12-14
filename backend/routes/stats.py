"""Routes for the Operations screen, plus basic info about the server."""

from flask import Blueprint, jsonify

import config
import damage_model
from db import USING_SAMPLE_DATA, count_by, db
from helpers import log_to_json, request_to_json, team_names
from routes.requests import NEEDS, OPEN_STAGES, STAGES

bp = Blueprint("stats", __name__)


@bp.get("/api/stats")
def stats():
    still_open = {"stage": {"$in": OPEN_STAGES}}
    stages = count_by(db.requests, "stage", {})
    severities = count_by(db.requests, "severity", still_open)
    needs = count_by(db.requests, "need", still_open)

    oldest = db.requests.find(still_open).sort("submitted_at", 1).limit(5)
    # "created" lines are skipped because the log is for coordinator decisions.
    decisions = db.log.find({"action": {"$ne": "created"}}).sort([("at", -1), ("_id", -1)]).limit(25)
    names = team_names()

    return jsonify(
        by_stage={stage: stages.get(stage, 0) for stage in STAGES},
        by_severity={
            "1": severities.get(1, 0),
            "2": severities.get(2, 0),
            "3": severities.get(3, 0),
            "4": severities.get(4, 0),
            "unrated": severities.get(None, 0),
        },
        by_need={need: needs.get(need, 0) for need in NEEDS},
        longest_waiting=[request_to_json(doc, names) for doc in oldest],
        log=[log_to_json(entry) for entry in decisions],
    )


@bp.get("/api/info")
def info():
    """Things the top of the page shows: the event name and what the server is using."""
    return jsonify(
        event=config.EVENT_NAME,
        sample_data=USING_SAMPLE_DATA,
        model_ready=damage_model.load_model(),
    )
