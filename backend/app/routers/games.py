import random
from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()

WORD_BANK = [
    {"word": "cat",   "prompt": "Which word means a furry animal that meows? 🐱"},
    {"word": "dog",   "prompt": "Which word means a friendly animal that barks? 🐶"},
    {"word": "sun",   "prompt": "Which word means the bright light in the sky? ☀️"},
    {"word": "ball",  "prompt": "Which word means a round toy you can kick or throw? ⚽"},
    {"word": "fish",  "prompt": "Which word means an animal that swims in the sea? 🐟"},
    {"word": "tree",  "prompt": "Which word means a tall plant with leaves and branches? 🌳"},
    {"word": "house", "prompt": "Which word means a place where a family lives? 🏠"},
    {"word": "book",  "prompt": "Which word means something you read with pages? 📖"},
]

DISTRACTORS = ["car", "bat", "map", "pig", "hat", "cup", "box", "fan", "log", "bed"]


class GuessWordChallenge(BaseModel):
    prompt: str
    choices: list[str]
    answer: str


@router.get("/guess-word", response_model=GuessWordChallenge)
def get_guess_word_challenge():
    item = random.choice(WORD_BANK)
    distractors = random.sample(
        [d for d in DISTRACTORS if d != item["word"]], k=2
    )
    choices = distractors + [item["word"]]
    random.shuffle(choices)
    return GuessWordChallenge(
        prompt=item["prompt"],
        choices=choices,
        answer=item["word"],
    )
