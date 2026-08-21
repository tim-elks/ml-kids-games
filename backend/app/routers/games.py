from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from app.services.bedrock import generate_story_step

router = APIRouter()


class NextSentenceRequest(BaseModel):
    history: list[str] = Field(default_factory=list, description="Completed sentences so far")


class NextSentenceResponse(BaseModel):
    sentence_with_gap: str = Field(description="Story sentence with ___ marking the gap")
    choices: list[str] = Field(description="Three equally valid words to fill the gap")
    word_type: str = Field(description="Part of speech of the gapped word")


@router.post("/story/next-sentence", response_model=NextSentenceResponse)
def get_next_sentence(request: NextSentenceRequest):
    try:
        result = generate_story_step(request.history)
    except RuntimeError as e:
        raise HTTPException(status_code=502, detail=str(e))
    return NextSentenceResponse(**result)
