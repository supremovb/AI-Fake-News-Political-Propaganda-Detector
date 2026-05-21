from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

load_dotenv(override=True)

from app.routers import analyze

app = FastAPI(
    title="AI Fake News & Political Propaganda Detector API",
    description="Detects misinformation and political manipulation on social media.",
    version="1.0.0",
)

allowed_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in allowed_origins],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(analyze.router, prefix="/api/analyze", tags=["Analysis"])


@app.get("/api/health")
async def health_check():
    return {"status": "online", "service": "Propaganda Detector API"}
