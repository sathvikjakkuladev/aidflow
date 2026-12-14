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

UPLOAD_FOLDER = BACKEND_FOLDER / "uploads"
MODEL_PATH = BACKEND_FOLDER.parent / "ml" / "resnet50_medic.pth"
