"""
URL scraper – extracts readable text content from Facebook, TikTok,
YouTube, and general web pages for downstream analysis.

Social media platforms (Facebook, TikTok, Instagram) block direct scraping.
We try multiple strategies and gracefully fall back to URL-pattern analysis.
"""

import re
import httpx
from bs4 import BeautifulSoup
from typing import Optional
import tldextract


# Realistic browser headers — mimics Chrome on Windows
HEADERS_DESKTOP = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/124.0.0.0 Safari/537.36"
    ),
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9,fil;q=0.8",
    "Accept-Encoding": "gzip, deflate, br",
    "Cache-Control": "no-cache",
    "Pragma": "no-cache",
    "Sec-Fetch-Dest": "document",
    "Sec-Fetch-Mode": "navigate",
    "Sec-Fetch-Site": "none",
    "Upgrade-Insecure-Requests": "1",
}

# Mobile UA — sometimes passes social-media bot checks
HEADERS_MOBILE = {
    "User-Agent": (
        "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) "
        "AppleWebKit/605.1.15 (KHTML, like Gecko) "
        "Version/17.0 Mobile/15E148 Safari/604.1"
    ),
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
}

# Platforms that almost always block scraping
SCRAPE_BLOCKED_PLATFORMS = {"Facebook", "TikTok", "Instagram", "Twitter/X"}

# Known credibility database (domain → score 0-100, label)
CREDIBILITY_DB: dict[str, dict] = {
    # Philippine mainstream media
    "rappler.com": {"score": 80, "label": "Mainstream News", "bias": "CENTER_LEFT"},
    "inquirer.net": {"score": 78, "label": "Mainstream News", "bias": "CENTER"},
    "philstar.com": {"score": 75, "label": "Mainstream News", "bias": "CENTER"},
    "abs-cbn.com": {"score": 72, "label": "Mainstream News", "bias": "CENTER"},
    "gmanetwork.com": {"score": 74, "label": "Mainstream News", "bias": "CENTER"},
    "mb.com.ph": {"score": 65, "label": "Mainstream News", "bias": "CENTER_RIGHT"},
    "pna.gov.ph": {"score": 55, "label": "State Media", "bias": "CENTER_RIGHT"},
    "pcoo.gov.ph": {"score": 40, "label": "Government PR", "bias": "RIGHT"},
    # International
    "reuters.com": {"score": 92, "label": "Wire Service", "bias": "CENTER"},
    "ap.org": {"score": 91, "label": "Wire Service", "bias": "CENTER"},
    "bbc.com": {"score": 88, "label": "Public Broadcaster", "bias": "CENTER_LEFT"},
    "nytimes.com": {"score": 85, "label": "Mainstream News", "bias": "CENTER_LEFT"},
    # Known low-credibility / satire / propaganda
    "theworldnews.net": {"score": 15, "label": "Clickbait/Aggregator", "bias": "NONE"},
    "pinoyviralinfo.com": {"score": 10, "label": "Viral Clickbait", "bias": "NONE"},
    "okd2.com": {"score": 5, "label": "Known Fake News Site", "bias": "NONE"},
    "politiko.com.ph": {"score": 30, "label": "Partisan Blog", "bias": "RIGHT"},
}

SOCIAL_PLATFORMS = {
    "facebook.com": "Facebook",
    "fb.com": "Facebook",
    "tiktok.com": "TikTok",
    "youtube.com": "YouTube",
    "youtu.be": "YouTube",
    "twitter.com": "Twitter/X",
    "x.com": "Twitter/X",
    "instagram.com": "Instagram",
}

# Maps publisher name keywords → domain in CREDIBILITY_DB
# Used to identify real publishers when content is shared on social media
PUBLISHER_KEYWORDS: dict[str, str] = {
    "gma news": "gmanetwork.com",
    "gma network": "gmanetwork.com",
    "gmanews": "gmanetwork.com",
    "abs-cbn": "abs-cbn.com",
    "abs cbn": "abs-cbn.com",
    "abscbn": "abs-cbn.com",
    "rappler": "rappler.com",
    "philippine daily inquirer": "inquirer.net",
    "inquirer.net": "inquirer.net",
    "philippine star": "philstar.com",
    "philstar": "philstar.com",
    "manila bulletin": "mb.com.ph",
    "philippine news agency": "pna.gov.ph",
    "reuters": "reuters.com",
    "associated press": "ap.org",
    "bbc news": "bbc.com",
    "new york times": "nytimes.com",
    "sunstar": "sunstar.com.ph",
    "cnn philippines": "cnnphilippines.com",
    "one news": "onenews.ph",
}


def detect_platform(url: str) -> Optional[str]:
    ext = tldextract.extract(url)
    domain = f"{ext.domain}.{ext.suffix}"
    return SOCIAL_PLATFORMS.get(domain)


def get_source_credibility(url: str, content_hint: str = "") -> dict:
    ext = tldextract.extract(url)
    domain = f"{ext.domain}.{ext.suffix}"

    # For social media URLs, try to identify the real publisher from scraped content
    if domain in SOCIAL_PLATFORMS or domain.replace("www.", "") in SOCIAL_PLATFORMS:
        hint_lower = content_hint.lower()
        for keyword, publisher_domain in PUBLISHER_KEYWORDS.items():
            if keyword in hint_lower and publisher_domain in CREDIBILITY_DB:
                entry = CREDIBILITY_DB[publisher_domain]
                return {
                    "domain": publisher_domain,
                    "credibility_score": entry["score"],
                    "label": entry["label"] + " (via social media)",
                    "political_bias": entry.get("bias", "NONE"),
                    "known_source": True,
                    "detected_publisher": publisher_domain,
                }

    if domain in CREDIBILITY_DB:
        entry = CREDIBILITY_DB[domain]
        return {
            "domain": domain,
            "credibility_score": entry["score"],
            "label": entry["label"],
            "political_bias": entry.get("bias", "NONE"),
            "known_source": True,
        }
    return {
        "domain": domain,
        "credibility_score": 50,
        "label": "Unknown Source",
        "political_bias": "NONE",
        "known_source": False,
    }


async def _try_fetch(client: httpx.AsyncClient, url: str, headers: dict) -> str | None:
    """Attempt a GET request; return HTML text or None on failure."""
    try:
        resp = await client.get(url, headers=headers)
        if resp.status_code < 400:
            return resp.text
        return None
    except Exception:
        return None


def _extract_meta(html: str) -> tuple[str, str]:
    """Return (title, og_description) from HTML using multiple parsers."""
    for parser in ("lxml", "html.parser"):
        try:
            soup = BeautifulSoup(html, parser)
            title = ""
            og_title = soup.find("meta", property="og:title")
            og_desc = soup.find("meta", property="og:description")
            tw_title = soup.find("meta", attrs={"name": "twitter:title"})
            tw_desc = soup.find("meta", attrs={"name": "twitter:description"})

            if og_title:
                title = og_title.get("content", "")
            elif tw_title:
                title = tw_title.get("content", "")
            elif soup.title:
                title = soup.title.get_text(strip=True)

            desc = ""
            if og_desc:
                desc = og_desc.get("content", "")
            elif tw_desc:
                desc = tw_desc.get("content", "")

            return title, desc
        except Exception:
            continue
    return "", ""


def _extract_body(html: str) -> str:
    """Extract cleaned body text from HTML."""
    for parser in ("lxml", "html.parser"):
        try:
            soup = BeautifulSoup(html, parser)
            for tag in soup(["script", "style", "nav", "footer", "header", "aside"]):
                tag.decompose()
            text = soup.get_text(separator="\n", strip=True)
            return re.sub(r"\n{3,}", "\n\n", text)
        except Exception:
            continue
    return ""


async def scrape_url(url: str) -> dict:
    """
    Fetch and extract text content from a URL.
    Tries desktop UA → mobile UA → meta-only HEAD.
    For blocked social platforms, always returns partial success
    so downstream analysis can still run on URL context.
    """
    platform = detect_platform(url)
    is_social = platform in SCRAPE_BLOCKED_PLATFORMS

    html: str | None = None
    error_msg: str | None = None

    async with httpx.AsyncClient(timeout=20.0, follow_redirects=True) as client:
        # Strategy 1: desktop UA
        html = await _try_fetch(client, url, HEADERS_DESKTOP)

        # Strategy 2: mobile UA (better for Facebook share links)
        if not html and is_social:
            html = await _try_fetch(client, url, HEADERS_MOBILE)

        # Strategy 3: Facebook — try mobile site directly
        if not html and platform == "Facebook":
            mobile_url = url.replace("www.facebook.com", "m.facebook.com")
            html = await _try_fetch(client, mobile_url, HEADERS_MOBILE)

        if html is None:
            error_msg = (
                f"{platform or 'This site'} blocks automated access. "
                "AI will analyze using URL pattern and domain context."
                if is_social
                else "Could not reach the URL."
            )

    title, description = ("", "")
    body_text = ""

    if html:
        title, description = _extract_meta(html)
        body_text = _extract_body(html)

    # Build credibility — pass title+description so publisher can be identified
    # even when content is hosted on social media (e.g. GMA News video on Facebook)
    content_hint = f"{title} {description} {body_text[:500]}"
    credibility = get_source_credibility(url, content_hint)

    content = ""
    if description:
        content += description + "\n\n"
    if body_text:
        content += body_text
    content = content[:5000]

    return {
        "success": bool(html),
        "url": url,
        "platform": platform or "Web",
        "title": title,
        "content": content,
        "credibility": credibility,
        "error": error_msg,
        "is_social": is_social,
    }
