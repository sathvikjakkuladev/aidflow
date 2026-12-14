"""Suggests how urgent a request is, from S1 (most urgent) to S4.

We look for certain words in what the person wrote, and if there is a photo we
also use the damage label from the CNN. It is only a suggestion. A coordinator
always picks the real severity.
"""

# Where each type of need starts. "other" has no starting level.
STARTING_LEVEL = {
    "water_rescue": 2,
    "medical": 2,
    "shelter": 3,
    "food_and_water": 3,
    "debris": 4,
    "other": None,
}

# Words that mean someone could die soon. Finding one makes the request S1.
URGENT_WORDS = [
    "chest pain", "not breathing", "can't breathe", "unconscious", "bleeding", "stroke",
    "seizure", "heart attack", "drowning", "trapped", "on the roof", "in the attic",
    "water is rising", "water is still rising", "insulin", "oxygen", "dialysis",
]

# People who need help sooner. Finding one raises the level by one step.
VULNERABLE_WORDS = [
    "elderly", "grandmother", "grandfather", "baby", "infant", "toddler", "kids",
    "child", "pregnant", "wheelchair", "can't walk",
]

# What each label from the photo model suggests.
PHOTO_LEVEL = {"severe": 2, "mild": 3, "little_or_none": 4}


def suggest_from_text(need, details, people):
    """Returns (level, words). `words` are the ones we found in the description."""
    text = details.lower()
    urgent = [word for word in URGENT_WORDS if word in text]
    if urgent:
        return 1, urgent

    level = STARTING_LEVEL[need]
    vulnerable = [word for word in VULNERABLE_WORDS if word in text]
    # Vulnerable people or a big group move it up one step, but only as far as S2.
    if level is not None and (vulnerable or people >= 5):
        level = max(2, level - 1)
    return level, vulnerable


def suggest_severity(need, details, people, damage_label=None):
    """Returns (level, words, source). Source is "text" or "photo", whichever
    was more urgent, so a calm photo never lowers an urgent description."""
    level, words = suggest_from_text(need, details, people)
    if damage_label is None:
        return level, words, "text"

    photo_level = PHOTO_LEVEL[damage_label]
    if level is None or photo_level < level:
        return photo_level, words, "photo"
    return level, words, "text"
