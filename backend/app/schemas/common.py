from enum import Enum


class Mood(str, Enum):
    stressed = "stressed"
    bored = "bored"
    happy = "happy"
    hungry = "hungry"
    needed = "needed"
