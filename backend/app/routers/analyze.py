"""
Main analysis router – exposes all detection endpoints.
"""

from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel
from typing import Optional

from app.services.openrouter_client import (
    analyze_text_for_misinformation,
    detect_deepfake_indicators,
)
from app.services.url_scraper import scrape_url
from app.services.ocr_service import extract_text_from_image_bytes, extract_image_metadata

router = APIRouter()


# ── Request / Response models ─────────────────────────────────────────────────


class URLRequest(BaseModel):
    url: str


class TextRequest(BaseModel):
    text: str
    source_url: Optional[str] = None


class AnalysisResult(BaseModel):
    verdict: str
    confidence: int
    fake_news_score: int
    sentiment: str
    sentiment_score: int
    political_bias: str
    bias_score: int
    propaganda_techniques: list[str]
    red_flags: list[str]
    ai_generated_likelihood: int
    troll_farm_indicators: list[str]
    summary: str
    recommendation: str


# ── Endpoints ─────────────────────────────────────────────────────────────────


@router.post("/url")
async def analyze_url(request: URLRequest):
    """
    Scrape a social media or news URL, then run full misinformation analysis.
    Supports Facebook, TikTok, YouTube, and general web pages.
    """
    scraped = await scrape_url(request.url)

    # Build the best content we can regardless of scrape success.
    # For blocked social platforms we analyse the URL pattern + domain context.
    if scraped["content"]:
        content = scraped["content"]
    elif scraped["title"]:
        content = scraped["title"]
    else:
        # Fallback: give the AI the URL and platform context to work with
        platform_note = scraped.get("platform", "Social Media")
        content = (
            f"[Page content could not be retrieved — {platform_note} restricts automated access]\n"
            f"URL: {request.url}\n"
            f"Platform: {platform_note}\n"
            "Analyze this URL for signs of misinformation, propaganda, or suspicious patterns "
            "based on the URL structure, domain, path, and any identifiable post/share identifiers."
        )

    analysis = await analyze_text_for_misinformation(content)

    return {
        "url": request.url,
        "platform": scraped["platform"],
        "title": scraped["title"],
        "credibility": scraped["credibility"],
        "analysis": analysis,
        "scrape_error": scraped.get("error"),
    }


@router.post("/text")
async def analyze_text(request: TextRequest):
    """
    Analyze raw text directly for fake news, propaganda, and sentiment.
    """
    if not request.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty.")

    analysis = await analyze_text_for_misinformation(request.text)

    credibility = None
    if request.source_url:
        from app.services.url_scraper import get_source_credibility
        credibility = get_source_credibility(request.source_url)

    return {
        "analysis": analysis,
        "credibility": credibility,
    }


@router.post("/image")
async def analyze_image(file: UploadFile = File(...)):
    """
    Upload a screenshot – extract text via OCR and run misinformation analysis.
    Also checks image metadata for deepfake indicators.
    """
    allowed_types = {"image/jpeg", "image/png", "image/webp", "image/gif"}
    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type: {file.content_type}. Use JPEG, PNG, WebP, or GIF.",
        )

    # 10 MB limit
    image_bytes = await file.read()
    if len(image_bytes) > 10 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Image must be under 10 MB.")

    ocr_result = extract_text_from_image_bytes(image_bytes)
    metadata = extract_image_metadata(image_bytes)

    analysis = None
    deepfake = None

    if ocr_result["success"] and ocr_result["text"]:
        analysis = await analyze_text_for_misinformation(ocr_result["text"])

    # Build metadata description for deepfake check
    meta_desc = (
        f"Image dimensions: {metadata['width']}x{metadata['height']}. "
        f"Format: {metadata['format']}. Mode: {metadata['mode']}. "
        f"Has EXIF data: {metadata['has_exif']}. "
        f"EXIF fields: {list(metadata.get('exif', {}).keys())[:10]}."
    )
    deepfake = await detect_deepfake_indicators(meta_desc)

    return {
        "ocr": ocr_result,
        "metadata": metadata,
        "analysis": analysis,
        "deepfake": deepfake,
    }


@router.get("/credibility")
async def check_credibility(url: str):
    """Check the credibility score of a source domain."""
    from app.services.url_scraper import get_source_credibility
    return get_source_credibility(url)
