from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import games

app = FastAPI(title="ML Kids Games API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(games.router, prefix="/api/games")


@app.get("/health")
def health():
    return {"status": "ok"}
