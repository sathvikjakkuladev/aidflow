"""Settings for the server. Values come from the .env file if there is one."""

import os
from pathlib import Path

from dotenv import load_dotenv

BACKEND_FOLDER = Path(__file__).parent
load_dotenv(BACKEND_FOLDER / ".env")

# Leave MONGO_URI empty to run without a MongoDB account (see db.py).
MONGO_URI = os.environ.get("MONGO_URI", "")
EVENT_NAME = os.environ.get("EVENT_NAME", "Flood Response, Johnson County, IN")
PORT = int(os.environ.get("PORT", 5001))

# Flask uses this to sign the login cookie so nobody can fake one.
# The default is only for running on your own computer. Set a real one in .env.
SECRET_KEY = os.environ.get("SECRET_KEY") or "only-for-development"

UPLOAD_FOLDER = BACKEND_FOLDER / "uploads"
MODEL_PATH = BACKEND_FOLDER.parent / "ml" / "resnet50_medic.pth"
