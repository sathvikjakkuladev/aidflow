"""Connects to MongoDB. Every other file imports `db` from here."""

from bson import ObjectId
from bson.errors import InvalidId

import config

if config.MONGO_URI:
    from pymongo import MongoClient

    client = MongoClient(config.MONGO_URI)
    USING_SAMPLE_DATA = False
else:
    # No connection string yet, so use mongomock. It is a pretend MongoDB that
    # lives in memory and takes the same commands, so the rest of the code
    # doesn't need to know the difference.
    import mongomock

    client = mongomock.MongoClient()
    USING_SAMPLE_DATA = True

db = client["aidflow"]

# MongoDB itself refuses a second account with the same username.
db.users.create_index("username", unique=True)


def find_by_id(collection, id_text):
    """Finds one document by the id from a URL. Returns None if there isn't one."""
    try:
        return collection.find_one({"_id": ObjectId(id_text)})
    except (InvalidId, TypeError):
        return None


def count_by(collection, field, match):
    """Counts documents grouped by one field, like {"medical": 2, "shelter": 5}.
    MongoDB does the counting, so we only make one trip to the database."""
    groups = collection.aggregate([
        {"$match": match},
        {"$group": {"_id": "$" + field, "count": {"$sum": 1}}},
    ])
    return {group["_id"]: group["count"] for group in groups}
