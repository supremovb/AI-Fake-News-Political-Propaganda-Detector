"""
OpenRouter AI client — uses meta-llama/llama-4-maverick:free by default.
Fallback: meta-llama/llama-3.1-8b-instruct:free
"""

import os
import re
import json
import httpx
from typing import Any


def _extract_json(raw: str) -> dict:
    """Robustly extract the first JSON object from a model response.

    Handles: markdown fences, <think> reasoning blocks, leading/trailing text.
    """
    # 1. Strip <think>...</think> blocks (reasoning models like DeepSeek, Nemotron)
    raw = re.sub(r"<think>.*?</think>", "", raw, flags=re.DOTALL)
    # 2. Strip markdown code fences
    raw = re.sub(r"```(?:json)?", "", raw)
    raw = raw.strip().strip("`").strip()
    # 3. Try direct parse first
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        pass
    # 4. Find the first { ... } block that covers the whole object
    start = raw.find("{")
    if start == -1:
        raise ValueError("No JSON object found in response")
    depth, end = 0, -1
    for i, ch in enumerate(raw[start:], start):
        if ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth == 0:
                end = i
                break
    if end == -1:
        raise ValueError("Unmatched braces in JSON response")
    return json.loads(raw[start : end + 1])

BASE_URL = "https://openrouter.ai/api/v1"
MODEL = os.getenv("AI_MODEL", "openai/gpt-oss-120b:free")
FALLBACK_MODEL = os.getenv("AI_FALLBACK_MODEL", "nvidia/nemotron-3-super-120b-a12b:free")


def _headers() -> dict[str, str]:
    return {
        "Authorization": f"Bearer {os.getenv('OPENROUTER_API_KEY', '')}",
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "AI Fake News Detector",
    }


async def _chat(messages: list[dict], model: str = MODEL, retry: bool = True) -> str:
    """Send a chat completion request; auto-retries with fallback model on failure."""
    async with httpx.AsyncClient(timeout=60.0) as client:
        payload = {
            "model": model,
            "messages": messages,
            "temperature": 0.1,
            "max_tokens": 1024,
        }
        try:
            resp = await client.post(
                f"{BASE_URL}/chat/completions",
                headers=_headers(),
                json=payload,
            )
            resp.raise_for_status()
            data = resp.json()
            return data["choices"][0]["message"]["content"].strip()
        except (httpx.HTTPStatusError, httpx.HTTPError) as e:
            if retry and model != FALLBACK_MODEL:
                return await _chat(messages, model=FALLBACK_MODEL, retry=False)
            raise RuntimeError(
                f"AI request failed (openrouter/{model}): {e}. "
                "Check your OPENROUTER_API_KEY in backend/.env"
            ) from e


async def analyze_text_for_misinformation(text: str) -> dict[str, Any]:
    """
    Ask the LLM to evaluate a text snippet for fake news, propaganda,
    sentiment, and political bias. Returns structured JSON.
    """
    system_prompt = """You are an expert fact-checker and media analyst specializing in
detecting fake news, political propaganda, and misinformation — especially regarding
Philippine politics, elections, and social media manipulation.

Analyze the provided text and respond ONLY with a valid JSON object using this schema:
{
  "verdict": "FAKE" | "MISLEADING" | "SATIRE" | "UNVERIFIED" | "LIKELY_REAL",
  "confidence": 0-100,
  "fake_news_score": 0-100,
  "sentiment": "POSITIVE" | "NEGATIVE" | "NEUTRAL" | "INCITING",
  "sentiment_score": 0-100,
  "political_bias": "FAR_LEFT" | "LEFT" | "CENTER_LEFT" | "CENTER" | "CENTER_RIGHT" | "RIGHT" | "FAR_RIGHT" | "NONE",
  "bias_score": 0-100,
  "propaganda_techniques": ["list", "of", "detected", "techniques"],
  "red_flags": ["list", "of", "specific", "red", "flags"],
  "ai_generated_likelihood": 0-100,
  "troll_farm_indicators": ["list", "of", "indicators"],
  "summary": "brief 2-sentence analysis",
  "recommendation": "brief action recommendation for the reader"
}

Propaganda techniques to detect: Fearmongering, Ad Hominem, Strawman, False Dichotomy,
Bandwagon, Loaded Language, Whataboutism, Cherry Picking, Deepfake Reference,
Coordinated Narrative, Bot-like Repetition, Emotional Manipulation.

Be critical and objective. Do not include markdown or extra text outside the JSON."""

    messages = [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": f"Analyze this text:\n\n{text[:4000]}"},
    ]

    try:
        raw = await _chat(messages)
        return _extract_json(raw)
    except Exception as exc:
        # Return a safe fallback on parse or API failure
        return {
            "verdict": "UNVERIFIED",
            "confidence": 0,
            "fake_news_score": 50,
            "sentiment": "NEUTRAL",
            "sentiment_score": 50,
            "political_bias": "NONE",
            "bias_score": 0,
            "propaganda_techniques": [],
            "red_flags": [f"Analysis error: {exc}"],
            "ai_generated_likelihood": 0,
            "troll_farm_indicators": [],
            "summary": "Could not complete analysis.",
            "recommendation": "Try again or check your OpenRouter API key.",
        }


async def detect_deepfake_indicators(description: str) -> dict[str, Any]:
    """Analyze image/video metadata description for deepfake indicators."""
    messages = [
        {
            "role": "system",
            "content": """You are a digital forensics expert specializing in detecting
deepfakes and AI-generated media. Analyze the provided description/metadata and respond
ONLY with valid JSON:
{
  "deepfake_likelihood": 0-100,
  "manipulation_indicators": ["list"],
  "authenticity_score": 0-100,
  "recommended_actions": ["list"]
}""",
        },
        {"role": "user", "content": f"Analyze this media description:\n\n{description}"},
    ]
    try:
        raw = await _chat(messages)
        return _extract_json(raw)
    except Exception:
        return {
            "deepfake_likelihood": 0,
            "manipulation_indicators": [],
            "authenticity_score": 100,
            "recommended_actions": ["Manual review recommended"],
        }
