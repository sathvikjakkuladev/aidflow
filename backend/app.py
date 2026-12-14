"""Starts the AidFlow API.  Run it with:  python app.py

The React app sends its requests to /api/... and Vite passes them on to this
server (see frontend/vite.config.js).
"""

from flask import Flask, g, request

import config
import seed
from db import USING_SAMPLE_DATA
from helpers import current_user, error
from routes import auth, requests, stats, teams

app = Flask(__name__)
app.config["SECRET_KEY"] = config.SECRET_KEY
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
app.config["MAX_CONTENT_LENGTH"] = 8 * 1024 * 1024  # biggest photo we accept (8 MB)

# Each file in routes/ has its own blueprint, so two people can add routes
# without editing the same file.
app.register_blueprint(auth.bp)
app.register_blueprint(requests.bp)
app.register_blueprint(teams.bp)
app.register_blueprint(stats.bp)

# The only routes that work without being logged in.
OPEN_ROUTES = ["/api/signup", "/api/login", "/api/logout", "/api/me", "/api/info"]


@app.before_request
def require_login():
    """Runs before every route. Stops the request if nobody is logged in,
    and saves the user in g.user so the route can use it."""
    if request.path in OPEN_ROUTES:
        return None
    g.user = current_user()
    if g.user is None:
        return error("Log in first.", 401)
    return None


@app.errorhandler(404)
def not_found(problem):
    return error("Not found.", 404)


@app.errorhandler(500)
def server_error(problem):
    return error("Something went wrong on the server.", 500)


# The in-memory database is empty every time the server starts.
if USING_SAMPLE_DATA:
    seed.add_sample_data()
    seed.add_demo_user()

if __name__ == "__main__":
    app.run(port=config.PORT, debug=True)
