"""Sample teams and requests so the app has something to show.

They are added automatically when the server uses the in-memory database.
To put them in a real MongoDB database, run:  python seed.py
"""

from datetime import timedelta

from db import db
from helpers import add_log, hash_password, now
from routes.requests import build_request

# A login for trying the app. It is only added to the in-memory database.
DEMO_USER = {
    "email": "demo@aidflow.test",
    "first_name": "Demo",
    "last_name": "Coordinator",
    "username": "demo",
    "password": "aidflow-demo",
}

# Who made the decisions in the sample history.
COORDINATOR = DEMO_USER["username"]

SAMPLE_TEAMS = [
    {"name": "Edinburgh Boat Crew", "lead_name": "Marcus Feld", "lead_phone": "(812) 555-0107",
     "town": "Edinburgh", "members": 6, "is_active": True},
    {"name": "Franklin Cleanup", "lead_name": "Priya Raman", "lead_phone": "(317) 555-0164",
     "town": "Franklin", "members": 8, "is_active": True},
    {"name": "Greenwood Medics", "lead_name": "Dana Whitcomb", "lead_phone": "(317) 555-0119",
     "town": "Greenwood", "members": 4, "is_active": True},
    {"name": "Whiteland Supply Run", "lead_name": "Joel Castano", "lead_phone": "(317) 555-0188",
     "town": "Whiteland", "members": 5, "is_active": True},
    {"name": "Trafalgar Chainsaw Team", "lead_name": "Ben Okafor", "lead_phone": "(317) 555-0131",
     "town": "Trafalgar", "members": 3, "is_active": False},
]

# "severity", "team" and "stage" are only on the samples a coordinator has already handled.
SAMPLE_REQUESTS = [
    {"minutes_ago": 300, "need": "food_and_water", "town": "Bargersville", "street": "55 Old Plank Rd",
     "people": 2, "details": "Out of bottled water since yesterday.",
     "requester_name": "Darnell Brooks", "contact_phone": "(317) 555-0113",
     "severity": 3, "team": "Whiteland Supply Run", "stage": "done"},
    {"minutes_ago": 260, "need": "medical", "town": "Greenwood", "street": "410 Madison Ave",
     "people": 1, "details": "Slipped on the wet stairs. My ankle is swollen and I can't walk on it.",
     "requester_name": "Joyce Abernathy", "contact_phone": "(317) 555-0158",
     "severity": 3, "reason": "Called back: a sprain, and her neighbor is with her.",
     "team": "Greenwood Medics", "stage": "done"},
    {"minutes_ago": 210, "need": "debris", "town": "Franklin", "street": "1200 Park Ave",
     "people": 4, "details": "Basement flooded. Need help carrying out wet carpet and drywall.",
     "requester_name": "Sofia Lindqvist", "contact_phone": "(317) 555-0185",
     "severity": 4, "team": "Franklin Cleanup", "stage": "assigned"},
    {"minutes_ago": 180, "need": "other", "town": "New Whiteland", "street": "318 Tracy Rd",
     "people": 1, "details": "Can someone check on my mother? Her phone goes straight to voicemail.",
     "requester_name": "Paul Estrada", "contact_phone": "(317) 555-0122"},
    {"minutes_ago": 150, "need": "food_and_water", "town": "Greenwood", "street": "22 Fry Rd Apt 4",
     "people": 5, "details": "The building has no power and our food spoiled. Five of us including my grandmother.",
     "requester_name": "Mei-Ling Zhao", "contact_phone": "(317) 555-0149"},
    {"minutes_ago": 130, "need": "shelter", "town": "Franklin", "street": "640 Hurricane St",
     "people": 3, "details": "Roof leaked through the bedroom ceiling. We need somewhere dry for two nights.",
     "requester_name": "Andre Whitfield", "contact_phone": "(317) 555-0104",
     "severity": 3, "team": "Franklin Cleanup", "stage": "help_on_the_way"},
    {"minutes_ago": 95, "need": "water_rescue", "town": "Edinburgh", "street": "9 Eisenhower Dr",
     "people": 2, "details": "Road is under water on both sides. My elderly neighbor and I can't drive out.",
     "requester_name": "Renee Kowalski", "contact_phone": "(812) 555-0168",
     "severity": 2, "team": "Edinburgh Boat Crew", "stage": "assigned"},
    {"minutes_ago": 75, "need": "medical", "town": "Trafalgar", "street": "19 W Pearl St",
     "people": 2, "details": "My wife is diabetic and her insulin got warm when the fridge died. Need a cooler.",
     "requester_name": "Walter Dunn", "contact_phone": "(317) 555-0137"},
    {"minutes_ago": 61, "need": "debris", "town": "Bargersville", "street": "74 N Baldwin St",
     "people": 2, "details": "Large tree down across the driveway and we can't get the truck out.",
     "requester_name": "Glen Pruitt", "contact_phone": "(317) 555-0191"},
    {"minutes_ago": 48, "need": "food_and_water", "town": "Whiteland", "street": "230 Main St",
     "people": 3, "details": "Our well is contaminated. Need drinking water, we have a baby on formula.",
     "requester_name": "Nadia Sorensen", "contact_phone": "(317) 555-0110"},
    {"minutes_ago": 34, "need": "shelter", "town": "Greenwood", "street": "1507 Averitt Rd",
     "people": 6, "details": "First floor flooded, family of six sleeping in the car.",
     "requester_name": "Hannah Brandt", "contact_phone": "(317) 555-0153"},
    {"minutes_ago": 25, "need": "medical", "town": "Franklin", "street": "88 E Jefferson St",
     "people": 1, "details": "My father uses oxygen and the power has been out since morning. The tank runs out tonight.",
     "requester_name": "Tomas Ibarra", "contact_phone": "(317) 555-0126"},
    {"minutes_ago": 20, "need": "other", "town": "Franklin", "street": "301 N Main St",
     "people": 2, "details": "The storm drain on our corner is blocked and the street sign is down.",
     "requester_name": "Curtis Hale", "contact_phone": "(317) 555-0175"},
    {"minutes_ago": 12, "need": "water_rescue", "town": "Edinburgh", "street": "412 S Walnut St",
     "people": 4, "details": "Water is still rising in the house and we are on the second floor. Two kids with us.",
     "requester_name": "Laila Odhiambo", "contact_phone": "(812) 555-0142"},
]


def add_sample_request(sample):
    """Saves one sample request and the history lines that go with it."""
    when = now() - timedelta(minutes=sample["minutes_ago"])
    doc = build_request(sample, when)
    if "severity" in sample:
        team = db.teams.find_one({"name": sample["team"]})
        doc["severity"] = sample["severity"]
        doc["priority"] = sample["severity"]
        doc["team_id"] = team["_id"]
        doc["stage"] = sample["stage"]
    db.requests.insert_one(doc)

    add_log(doc, "created", sample["requester_name"], at=when)
    if "severity" in sample:
        add_log(doc, "rated", COORDINATOR, str(sample["severity"]), sample.get("reason", ""),
                at=when + timedelta(minutes=6))
        add_log(doc, "assigned", COORDINATOR, sample["team"], at=when + timedelta(minutes=12))
        if sample["stage"] != "assigned":
            add_log(doc, "stage", COORDINATOR, sample["stage"], at=when + timedelta(minutes=18))


def add_demo_user():
    user = dict(DEMO_USER)
    user["password_hash"] = hash_password(user.pop("password"))
    db.users.insert_one(user)


def add_sample_data():
    """Fills the database with the samples, but only if it is empty."""
    if db.requests.count_documents({}) or db.teams.count_documents({}):
        return False
    db.teams.insert_many([dict(team) for team in SAMPLE_TEAMS])
    for sample in SAMPLE_REQUESTS:
        add_sample_request(sample)
    return True


if __name__ == "__main__":
    if add_sample_data():
        print("Sample data added.")
    else:
        print("The database already has data, so nothing was added.")
