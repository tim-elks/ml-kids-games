import os
import json
import re
import boto3
from botocore.exceptions import ClientError

USE_MOCK = os.getenv("USE_MOCK_LLM", "true").lower() == "true"

BEDROCK_MODEL_ID = os.getenv("BEDROCK_MODEL_ID", "anthropic.claude-haiku-4-5-v1:0")
AWS_REGION = os.getenv("AWS_REGION", "us-east-1")

# Each mock story step: (sentence_template, [choice1, choice2, choice3])
# The template uses ___ as the gap placeholder.
_MOCK_STORY_STEPS = [
    ("Once upon a time, a small dragon lived in a ___ cave on top of a hill.", ["cosy", "dark", "sparkling"]),
    ("Every morning the dragon would ___ outside and look at the valley below.", ["stretch", "dash", "wander"]),
    ("One day a little fox came up the path carrying a ___ basket.", ["picnic", "golden", "heavy"]),
    ("The dragon and the fox decided to ___ together across the meadow.", ["race", "skip", "float"]),
    ("They found a ___ pond where frogs were singing in the reeds.", ["shimmering", "hidden", "enormous"]),
    ("The fox pulled out some ___ sandwiches and they sat down to eat.", ["cheese", "honey", "strawberry"]),
    ("Suddenly a rainbow ___ across the whole sky above them.", ["burst", "drifted", "danced"]),
    ("They both laughed and ___ as the colours washed over them.", ["cheered", "spun", "giggled"]),
    ("When evening came, they walked home feeling very ___.", ["happy", "sleepy", "adventurous"]),
    ("The dragon curled up in the cave and ___ of new adventures to come.", ["dreamed", "thought", "sang"]),
]


def _mock_story_step(history: list[str]) -> dict:
    """Return a pre-written story step based on how many sentences have been completed."""
    step_index = min(len(history), len(_MOCK_STORY_STEPS) - 1)
    sentence, choices = _MOCK_STORY_STEPS[step_index]
    return {
        "sentence_with_gap": sentence,
        "choices": choices,
        "word_type": "adjective" if step_index % 2 == 0 else "verb",
    }


def _build_story_prompt(history: list[str]) -> str:
    story_so_far = " ".join(history)
    context_block = f'The story so far:\n"""\n{story_so_far}\n"""' if history else ""
    return f"""You are helping a young child (age 5-8) experience an interactive story one sentence at a time.

{context_block}

Write the next sentence of a fun, positive, child-friendly adventure story. The sentence must have exactly ONE word replaced with ___ (three underscores). The missing word should be a noun, verb, or adjective — an interesting, story-shaping word.

Then provide exactly 3 different words that all fit perfectly in the gap and are all equally valid and correct. These are not right/wrong answers — they are story choices that take the adventure in different directions.

Respond with ONLY valid JSON in this exact format, with no extra text:
{{
  "sentence_with_gap": "The sentence with ___ in place of the missing word.",
  "choices": ["word1", "word2", "word3"],
  "word_type": "noun|verb|adjective"
}}"""


def generate_story_step(history: list[str]) -> dict:
    """Generate the next story sentence with a gap and 3 valid word choices.

    Returns a dict with sentence_with_gap, choices (list of 3), and word_type.
    """
    if USE_MOCK:
        return _mock_story_step(history)

    client = boto3.client("bedrock-runtime", region_name=AWS_REGION)
    body = {
        "anthropic_version": "bedrock-2023-05-31",
        "max_tokens": 256,
        "messages": [{"role": "user", "content": _build_story_prompt(history)}],
    }
    try:
        response = client.invoke_model(
            modelId=BEDROCK_MODEL_ID,
            body=json.dumps(body),
            contentType="application/json",
            accept="application/json",
        )
        raw_text = json.loads(response["body"].read())["content"][0]["text"]
        # Strip markdown code fences if the model wraps in ```json ... ```
        cleaned = re.sub(r"^```(?:json)?\s*|\s*```$", "", raw_text.strip())
        data = json.loads(cleaned)
        if (
            "sentence_with_gap" not in data
            or "choices" not in data
            or len(data["choices"]) != 3
            or "___" not in data["sentence_with_gap"]
        ):
            raise ValueError("Unexpected LLM response structure")
        return {
            "sentence_with_gap": data["sentence_with_gap"],
            "choices": data["choices"],
            "word_type": data.get("word_type", "word"),
        }
    except ClientError as e:
        raise RuntimeError(f"Bedrock call failed: {e}") from e
