<div align="center">

# 🛡️ PropagandaShield
### AI Fake News & Political Propaganda Detector — PH Edition

**An AI-powered web application that detects misinformation, political propaganda, troll farm activity, and coordinated manipulation on Philippine social media.**

[![Python](https://img.shields.io/badge/Python-3.12%2B-blue?logo=python)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115%2B-009688?logo=fastapi)](https://fastapi.tiangolo.com)
[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)](https://nextjs.org)
[![OpenRouter](https://img.shields.io/badge/AI-OpenRouter%20Free-purple)](https://openrouter.ai)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

*Developed by **Anabelle Velasquez** · anabelle.velasquez@sdca.edu.ph*

</div>

---

## 📌 Overview

PropagandaShield is a full-stack AI application designed to combat the spread of fake news, political disinformation, and propaganda — particularly on Philippine social media platforms like Facebook, TikTok, and YouTube. It uses large language models (LLMs) via OpenRouter's free tier to perform deep content analysis without any subscription cost.

The system is purpose-built for the Philippine context, with awareness of local political figures, media outlets, election integrity issues, and known disinformation patterns targeting Filipino voters.

---

## ✨ Features

### 🔗 URL / Social Media Scanner
- Analyzes Facebook, TikTok, YouTube, Twitter/X, Instagram, and news website URLs
- Multi-strategy scraping (desktop UA → mobile UA → mobile site fallback)
- Graceful degradation when platforms block automated access — AI still analyzes URL context
- Source credibility scoring against a Philippine media database

### 📝 Text Analyzer
- Paste any social media post, headline, caption, or article excerpt
- Detects 12 propaganda techniques: Fearmongering, Ad Hominem, Strawman, Loaded Language, Whataboutism, Cherry Picking, Emotional Manipulation, and more
- Sentiment analysis (Positive / Negative / Neutral / Inciting)
- Political bias detection across 8-point spectrum (Far Left → Far Right)
- Troll farm and coordinated inauthentic behavior indicators

### 🖼️ Image / OCR Scanner
- Upload screenshots, memes, or photos
- Tesseract OCR extracts text in Filipino and English
- EXIF metadata extraction for forensic context
- AI deepfake and image manipulation likelihood scoring

### 📊 Real-Time Session Dashboard
- Live counters update with every analysis:
  - Fake news items detected
  - Propaganda posts flagged
  - Troll indicators found
  - High-risk content identified

### 🏦 Source Credibility Database
- Pre-loaded Philippine media credibility scores:
  - rappler.com (80), inquirer.net (78), philstar.com (75), gmanetwork.com (74), abs-cbn.com (72)
  - pna.gov.ph (55 — State Media), pcoo.gov.ph (40 — Government PR)
  - Known fake news sites flagged (score < 20)
- Smart publisher detection on social media — correctly identifies GMA News content shared on Facebook

---

## 🧠 AI Analysis Output

Each analysis returns a structured verdict with:

| Field | Description |
|-------|-------------|
| `verdict` | FAKE / MISLEADING / SATIRE / UNVERIFIED / LIKELY_REAL |
| `confidence` | 0–100% confidence score |
| `fake_news_score` | Likelihood of being fake news (0–100) |
| `sentiment` | POSITIVE / NEGATIVE / NEUTRAL / INCITING |
| `political_bias` | 8-point bias spectrum |
| `propaganda_techniques` | List of detected manipulation methods |
| `red_flags` | Specific suspicious elements found |
| `troll_farm_indicators` | Coordinated behavior signals |
| `ai_generated_likelihood` | Probability content is AI-generated |
| `summary` | 2-sentence human-readable analysis |
| `recommendation` | Actionable advice for the reader |

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 15, TypeScript, Tailwind CSS v4 |
| **Backend** | FastAPI, Python 3.12+, Uvicorn |
| **AI** | OpenRouter (free tier) — `openai/gpt-oss-120b:free` |
| **OCR** | Tesseract 5.x + pytesseract (Filipino + English) |
| **Scraping** | httpx, BeautifulSoup4, lxml |
| **Styling** | Cybersecurity dark theme with custom CSS animations |

---

## 🚀 Getting Started

### Prerequisites

- **Python 3.12+**
- **Node.js 18+**
- **OpenRouter API key** (free) — [openrouter.ai/keys](https://openrouter.ai/keys)
- **Tesseract OCR** (optional, for image scanning) — [UB-Mannheim installer](https://github.com/UB-Mannheim/tesseract/wiki)

---

### 1. Clone the Repository

```bash
git clone https://github.com/supremovb/AI-Fake-News-Political-Propaganda-Detector.git
cd AI-Fake-News-Political-Propaganda-Detector
```

---

### 2. Backend Setup

```bash
cd backend

# Create and activate virtual environment
python -m venv venv

# Windows
venv\Scripts\activate

# macOS / Linux
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

**Configure environment:**

```bash
# Copy the example env file
copy .env.example .env       # Windows
cp .env.example .env         # macOS/Linux

# Edit .env and add your OpenRouter API key
```

```env
OPENROUTER_API_KEY=sk-or-v1-your-key-here
AI_MODEL=openai/gpt-oss-120b:free
AI_FALLBACK_MODEL=nvidia/nemotron-3-super-120b-a12b:free
ALLOWED_ORIGINS=http://localhost:3000

# Windows only — uncomment after installing Tesseract:
# TESSERACT_CMD=C:\Program Files\Tesseract-OCR\tesseract.exe
```

**Start the backend:**

```bash
python -m uvicorn main:app --port 8000
```

Backend runs at → `http://localhost:8000`  
API docs at → `http://localhost:8000/docs`

---

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Copy env file
copy .env.local.example .env.local    # Windows
cp .env.local.example .env.local      # macOS/Linux

# Start the development server
npm run dev
```

Frontend runs at → `http://localhost:3000`

---

### 4. Tesseract OCR (Optional — for Image Scanner)

**Windows:**
```powershell
winget install UB-Mannheim.TesseractOCR
```
Then uncomment `TESSERACT_CMD` in `backend/.env`.

**Ubuntu/Debian:**
```bash
sudo apt install tesseract-ocr tesseract-ocr-fil
```

**macOS:**
```bash
brew install tesseract tesseract-lang
```

---

## 📁 Project Structure

```
AI-Fake-News-Political-Propaganda-Detector/
├── backend/
│   ├── main.py                          # FastAPI app entry point
│   ├── requirements.txt                 # Python dependencies
│   ├── .env.example                     # Environment template
│   └── app/
│       ├── routers/
│       │   └── analyze.py               # All API endpoints
│       └── services/
│           ├── openrouter_client.py     # AI / LLM integration
│           ├── url_scraper.py           # URL fetching + credibility DB
│           └── ocr_service.py           # Tesseract OCR + image metadata
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx                 # Main dashboard
│   │   │   ├── layout.tsx               # App layout
│   │   │   └── globals.css              # Tailwind v4 + cybersecurity theme
│   │   ├── components/
│   │   │   ├── URLScanner.tsx           # URL scan form + results
│   │   │   ├── TextAnalyzer.tsx         # Text analysis form + results
│   │   │   ├── ImageScanner.tsx         # Image upload + OCR results
│   │   │   ├── ResultCard.tsx           # AI analysis result display
│   │   │   └── CredibilityBadge.tsx     # Source credibility indicator
│   │   └── lib/
│   │       └── api.ts                   # Typed API client
│   ├── .env.local.example               # Frontend environment template
│   └── package.json
└── README.md
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/analyze/url` | Analyze a social media or news URL |
| `POST` | `/api/analyze/text` | Analyze raw text content |
| `POST` | `/api/analyze/image` | Analyze an uploaded image (OCR + deepfake) |
| `GET` | `/api/analyze/credibility?url=` | Get source credibility score |

Full interactive API documentation: `http://localhost:8000/docs`

---

## 🔒 Security & Privacy

- **No data is stored** — all analysis is stateless and ephemeral
- **API key is server-side only** — never exposed to the browser
- `.env` files are excluded from version control via `.gitignore`
- CORS is restricted to configured origins only

---

## 🌐 Free AI Models Used

This project uses OpenRouter's **free tier** — no credit card required.

| Model | Role |
|-------|------|
| `openai/gpt-oss-120b:free` | Primary analysis model |
| `nvidia/nemotron-3-super-120b-a12b:free` | Fallback (auto-used on rate limit) |

Check current free models at [openrouter.ai/models](https://openrouter.ai/models?q=free).

---

## 📜 License

MIT License — free to use, modify, and distribute.

---

<div align="center">

**PropagandaShield** · Built for the Philippines 🇵🇭 · Fight Disinformation

*Developed by **Anabelle Velasquez** · anabelle.velasquez@sdca.edu.ph*

</div>


| Feature | Status |
|---|---|
| 🔗 URL Scanner (Facebook / TikTok / YouTube / News) | ✅ |
| 📝 Text / Post Analyzer | ✅ |
| 🖼️ Screenshot OCR Scanner | ✅ |
| 🤖 AI Fake News Classifier | ✅ |
| 💬 Sentiment Analysis | ✅ |
| 📊 Political Bias Detection | ✅ |
| 🤖 Troll Farm Activity Monitoring | ✅ |
| 🎭 Deepfake Indicator Detection | ✅ |
| 🏛️ Source Credibility Checker | ✅ |
| 🔴 Red Alert Indicators | ✅ |

## Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS v4 (dark cybersecurity theme)
- **Backend**: Python FastAPI, httpx, BeautifulSoup4
- **AI Model**: OpenRouter API — `meta-llama/llama-3.1-8b-instruct:free` (FREE)
- **OCR**: Tesseract (optional, for image scanning)

---

## Setup

### 1. Get a Free OpenRouter API Key

1. Sign up at [openrouter.ai](https://openrouter.ai) — completely free
2. Go to **API Keys** → create a new key
3. Copy the key — you'll use it in step 3

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy and configure environment
copy .env.example .env
```

Edit `backend/.env`:
```
OPENROUTER_API_KEY=sk-or-v1-your-key-here
```

Start the backend:
```bash
uvicorn main:app --reload --port 8000
```

API docs available at: http://localhost:8000/docs

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Open: http://localhost:3000

### 4. OCR Setup (Optional — for Image Scanner)

Install Tesseract OCR:
- **Windows**: Download from https://github.com/UB-Mannheim/tesseract/wiki
- Add to `backend/.env`: `TESSERACT_CMD=C:\Program Files\Tesseract-OCR\tesseract.exe`
- For Filipino language support, download `fil.traineddata` from [tessdata](https://github.com/tesseract-ocr/tessdata)

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/analyze/url` | Analyze a social media URL |
| POST | `/api/analyze/text` | Analyze raw text |
| POST | `/api/analyze/image` | Upload screenshot for OCR + analysis |
| GET | `/api/analyze/credibility?url=...` | Check source credibility |
| GET | `/api/health` | Health check |

---

## AI Analysis Output

Each analysis returns:

```json
{
  "verdict": "FAKE | MISLEADING | SATIRE | UNVERIFIED | LIKELY_REAL",
  "confidence": 87,
  "fake_news_score": 92,
  "sentiment": "INCITING",
  "sentiment_score": 88,
  "political_bias": "FAR_RIGHT",
  "bias_score": 75,
  "propaganda_techniques": ["Fearmongering", "Loaded Language"],
  "red_flags": ["Unverified claims", "Emotional manipulation"],
  "ai_generated_likelihood": 45,
  "troll_farm_indicators": ["Repetitive phrasing", "Coordinated narrative"],
  "summary": "This post contains fearmongering language...",
  "recommendation": "Do not share. Verify with official sources."
}
```

## Why This Matters (Philippines Context)

Social media manipulation is a massive issue in the Philippines:
- Coordinated troll farms operate during elections
- Fake news spreads rapidly on Facebook (primary news source for many Filipinos)
- AI-generated propaganda targets voters
- Corruption scandals are often buried or distorted
- State-sponsored disinformation campaigns are documented

This tool is built to help Filipino citizens identify and resist political manipulation.

---

## Free Tier Limits

OpenRouter free models have rate limits (~20 requests/minute). For production use, upgrade to a paid OpenRouter plan or use your own model.

Free models available:
- `meta-llama/llama-3.1-8b-instruct:free` (default)
- `mistralai/mistral-7b-instruct:free` (fallback)
- `google/gemma-2-9b-it:free`
