"""Starts the AidFlow API.  Run it with:  python app.py

The React app sends its requests to /api/... and Vite passes them on to this
server (see frontend/vite.config.js).
"""

from flask import Flask

import config
import seed
from db import USING_SAMPLE_DATA
from helpers import error
from routes import requests, stats, teams

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 8 * 1024 * 1024  # biggest photo we accept (8 MB)

# Each file in routes/ has its own blueprint, so two people can add routes
# without editing the same file.
app.register_blueprint(requests.bp)
app.register_blueprint(teams.bp)
app.register_blueprint(stats.bp)


@app.errorhandler(404)
def not_found(problem):
    return error("Not found.", 404)


@app.errorhandler(500)
def server_error(problem):
    return error("Something went wrong on the server.", 500)


# The in-memory database is empty every time the server starts.
if USING_SAMPLE_DATA:
    seed.add_sample_data()

if __name__ == "__main__":
    app.run(port=config.PORT, debug=True)
