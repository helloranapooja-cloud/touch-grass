import json
import os
import re
import secrets
import time
import warnings
from collections import defaultdict, deque
from pathlib import Path

warnings.filterwarnings("ignore", message="urllib3 v2 only supports OpenSSL")

import requests
from dotenv import load_dotenv
from flask import Flask, jsonify, request, send_from_directory

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
DATA_DIR.mkdir(exist_ok=True)
CHALLENGES_FILE = DATA_DIR / "challenges.json"
load_dotenv(BASE_DIR / ".env")

SYNC_ID_RE = re.compile(r"^[A-Za-z0-9_-]{8,32}$")
CHALLENGE_ID_RE = re.compile(r"^[A-Za-z0-9_-]{4,24}$")

app = Flask(__name__, static_folder="public", static_url_path="")
app.config["MAX_CONTENT_LENGTH"] = 256 * 1024  # 256 KB max request body

GEMINI_INTERACTIONS_URL = "https://generativelanguage.googleapis.com/v1beta/interactions"
DEFAULT_MODEL = "gemini-4-hydrogen"

VALID_REGIONS = {"North", "South", "East", "West", "Central", "Anywhere"}
VALID_INTERESTS = {
    "Food",
    "Art",
    "Nature",
    "Fitness",
    "Learning",
    "Social",
    "Photography",
    "Mindfulness",
}

# Lightweight in-memory sliding-window rate limiter per IP + bucket
_RATE_BUCKETS = defaultdict(deque)


def is_rate_limited(bucket: str, limit: int, window_seconds: int = 60) -> bool:
    ip = (request.headers.get("X-Forwarded-For", "").split(",")[0].strip() or request.remote_addr or "local")
    key = f"{bucket}:{ip}"
    now = time.monotonic()
    q = _RATE_BUCKETS[key]
    while q and now - q[0] > window_seconds:
        q.popleft()
    if len(q) >= limit:
        return True
    q.append(now)
    return False


@app.after_request
def add_security_headers(response):
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
    response.headers["Content-Security-Policy"] = (
        "default-src 'self'; "
        "script-src 'self'; "
        "style-src 'self' https://fonts.googleapis.com; "
        "font-src 'self' https://fonts.gstatic.com; "
        "img-src 'self' data: blob:; "
        "connect-src 'self'; "
        "manifest-src 'self'; "
        "worker-src 'self'; "
        "base-uri 'self'; "
        "frame-ancestors 'none';"
    )
    return response


ACTIVITIES_SCHEMA = {
    "type": "object",
    "properties": {
        "activities": {
            "type": "array",
            "description": "Exactly 3 offline activity suggestions in Singapore.",
            "items": {
                "type": "object",
                "properties": {
                    "title": {
                        "type": "string",
                        "description": "Short, inviting title naming a real spot or activity in Singapore.",
                    },
                    "description": {
                        "type": "string",
                        "description": "2-3 warm, practical sentences describing what to do, approximate cost in SGD, and neighbourhood context.",
                    },
                    "why_it_suits_you": {
                        "type": "string",
                        "description": "Exactly one warm, personal sentence explaining why this fits their free time, budget, region, and interests.",
                    },
                },
                "required": ["title", "description", "why_it_suits_you"],
            },
        }
    },
    "required": ["activities"],
}

SYSTEM_INSTRUCTION = (
    "You are Touch Grass, a calm, warm local wellness companion in Singapore that helps people "
    "step away from phone scrolling and enjoy restorative, real-world offline activities. "
    "Always suggest 3 distinct, genuinely offline activities located in or very convenient to the "
    "user's chosen part of Singapore (North, South, East, West, or Central), realistic for their "
    "available free time and strictly within their total budget in SGD. "
    "Reference authentic Singapore places (e.g. park connectors, reservoirs, heartland hawker centres, "
    "independent bookstores, community clubs, museums, coastal trails, heritage streets, nature parks) "
    "without inventing fictional venues. Keep the tone gentle, grounded, encouraging, and concise."
)


def extract_output_text(interaction_payload: dict) -> str:
    """Extract final text from a Gemini Interactions API response."""
    if isinstance(interaction_payload.get("output_text"), str) and interaction_payload["output_text"].strip():
        return interaction_payload["output_text"]

    chunks = []
    for step in interaction_payload.get("steps", []):
        if step.get("type") == "model_output":
            for part in step.get("content", []):
                if part.get("type") == "text" and isinstance(part.get("text"), str):
                    chunks.append(part["text"])
    return "".join(chunks).strip()


@app.route("/")
def index():
    return send_from_directory(app.static_folder, "index.html")


@app.route("/c/<challenge_id>")
def challenge_landing(challenge_id):
    return send_from_directory(app.static_folder, "index.html")


def _load_challenges() -> dict:
    if not CHALLENGES_FILE.exists():
        return {}
    try:
        return json.loads(CHALLENGES_FILE.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}


@app.route("/api/challenges", methods=["POST"])
def create_challenge():
    if is_rate_limited("challenges", limit=20, window_seconds=60):
        return jsonify({"error": "Too many challenge requests. Please wait a minute and try again."}), 429

    payload = request.get_json(silent=True) or {}
    sender = str(payload.get("from", "A friend")).strip()[:32] or "A friend"
    friend = str(payload.get("friend", "You")).strip()[:32] or "You"
    activity = str(payload.get("activity", "")).strip()[:90]
    window = str(payload.get("window", "Today")).strip()[:24] or "Today"

    if not activity:
        return jsonify({"error": "Activity is required."}), 400

    challenges = _load_challenges()
    cid = secrets.token_urlsafe(6).replace("-", "").replace("_", "")[:8]
    challenges[cid] = {
        "id": cid,
        "from": sender,
        "friend": friend,
        "activity": activity,
        "window": window,
    }
    try:
        CHALLENGES_FILE.write_text(json.dumps(challenges), encoding="utf-8")
    except OSError:
        return jsonify({"error": "Could not save challenge."}), 500

    return jsonify({"id": cid, "path": f"/c/{cid}", "challenge": challenges[cid]})


@app.route("/api/challenges/<challenge_id>", methods=["GET"])
def get_challenge(challenge_id):
    if not CHALLENGE_ID_RE.match(challenge_id):
        return jsonify({"error": "Invalid challenge ID."}), 400
    challenges = _load_challenges()
    item = challenges.get(challenge_id)
    if not item:
        return jsonify({"found": False, "challenge": None}), 404
    return jsonify({"found": True, "challenge": item})


@app.route("/api/health")
def health():
    load_dotenv(BASE_DIR / ".env", override=True)
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    has_key = bool(api_key and api_key != "your_gemini_api_key_here")
    return jsonify({"status": "ok", "api_key_configured": has_key})


@app.route("/api/sync/<sync_id>", methods=["GET", "POST"])
def sync_state(sync_id):
    if is_rate_limited("sync", limit=60, window_seconds=60):
        return jsonify({"error": "Too many sync requests. Please wait a moment."}), 429

    if not SYNC_ID_RE.match(sync_id):
        return jsonify({"error": "Invalid sync code format."}), 400

    store_path = (DATA_DIR / f"{sync_id}.json").resolve()
    if store_path.parent != DATA_DIR.resolve():
        return jsonify({"error": "Invalid sync path."}), 400

    if request.method == "GET":
        if not store_path.exists():
            return jsonify({"found": False, "state": None})
        try:
            saved = json.loads(store_path.read_text(encoding="utf-8"))
            return jsonify({"found": True, "state": saved})
        except (OSError, ValueError):
            return jsonify({"error": "Could not read synced data."}), 500

    payload = request.get_json(silent=True)
    if not isinstance(payload, dict) or not isinstance(payload.get("state"), dict):
        return jsonify({"error": "Missing state object."}), 400

    state_obj = payload["state"]
    try:
        serialized = json.dumps(state_obj)
        if len(serialized) > 150_000:
            return jsonify({"error": "Sync payload too large."}), 413
        store_path.write_text(serialized, encoding="utf-8")
        return jsonify({"status": "synced", "syncId": sync_id, "updatedAt": state_obj.get("updatedAt")})
    except OSError:
        return jsonify({"error": "Could not persist synced state."}), 500


@app.route("/api/activities", methods=["POST"])
def suggest_activities():
    if is_rate_limited("activities", limit=15, window_seconds=60):
        return jsonify({"error": "Slow down a little — please wait a minute before generating more ideas."}), 429

    # Reload .env so adding GEMINI_API_KEY works immediately without restarting
    load_dotenv(BASE_DIR / ".env", override=True)
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    model = os.getenv("GEMINI_MODEL", DEFAULT_MODEL).strip() or DEFAULT_MODEL

    if not api_key or api_key == "your_gemini_api_key_here":
        return (
            jsonify(
                {
                    "error": (
                        "GEMINI_API_KEY is not configured on the server yet. "
                        "Add your key to .env and try again."
                    )
                }
            ),
            503,
        )

    data = request.get_json(silent=True) or {}
    free_time = str(data.get("freeTime", "")).strip()[:40]
    region = str(data.get("region", "")).strip()
    raw_budget = data.get("budget", "")
    raw_interests = data.get("interests", [])
    vibe = str(data.get("vibe", "")).strip()[:60]
    company = str(data.get("company", "")).strip()[:40]
    setting = str(data.get("setting", "")).strip()[:50]

    if not free_time:
        return jsonify({"error": "Please choose how much free time you have."}), 400

    if region not in VALID_REGIONS:
        return jsonify({"error": "Please pick a valid part of Singapore."}), 400

    try:
        budget = float(raw_budget)
        if budget < 0 or budget > 10000:
            raise ValueError
    except (TypeError, ValueError):
        return jsonify({"error": "Please enter a valid budget in SGD (0 or higher)."}), 400

    if not isinstance(raw_interests, list):
        return jsonify({"error": "Interests must be a list."}), 400

    interests = [str(item).strip().title() for item in raw_interests if str(item).strip().title() in VALID_INTERESTS]
    if not interests:
        return jsonify({"error": "Please pick at least one interest."}), 400

    budget_display = "Free ($0 SGD)" if budget == 0 else f"Up to ${budget:g} SGD"
    area_text = "anywhere in Singapore" if region == "Anywhere" else f"{region} Singapore"
    extra_lines = []
    if vibe:
        extra_lines.append(f"- Desired vibe/pace: {vibe}")
    if company:
        extra_lines.append(f"- Doing it with: {company}")
    if setting:
        extra_lines.append(f"- Setting preference: {setting}")
    extra_block = ("\n" + "\n".join(extra_lines)) if extra_lines else ""

    user_prompt = (
        f"Suggest 3 offline, screen-free activities in Singapore for someone with:\n"
        f"- Free time: {free_time}\n"
        f"- Budget: {budget_display}\n"
        f"- Area of Singapore: {area_text}\n"
        f"- Interests: {', '.join(interests)}"
        f"{extra_block}\n\n"
        f"Make sure all 3 activities fit comfortably within {free_time} and {budget_display}, "
        f"match {area_text}, and feel refreshing and doable right away."
    )

    payload = {
        "model": model,
        "system_instruction": SYSTEM_INSTRUCTION,
        "input": user_prompt,
        "store": False,
        "generation_config": {
            "thinking_level": "low",
        },
        "response_format": {
            "type": "text",
            "mime_type": "application/json",
            "schema": ACTIVITIES_SCHEMA,
        },
    }

    try:
        resp = requests.post(
            GEMINI_INTERACTIONS_URL,
            headers={
                "x-goog-api-key": api_key,
                "Content-Type": "application/json",
                "Api-Revision": "2026-05-20",
            },
            json=payload,
            timeout=30,
        )
    except requests.RequestException:
        return (
            jsonify({"error": "Couldn't reach Gemini right now. Showing offline Singapore picks instead."}),
            502,
        )

    if resp.status_code == 429:
        return jsonify({"error": "Gemini API quota is busy right now. Please try again shortly."}), 429

    if resp.status_code != 200:
        # Sanitize upstream API errors so internal payloads are never leaked to clients
        return (
            jsonify({"error": "Gemini couldn't generate suggestions right now. Please retry in a moment."}),
            502,
        )

    try:
        interaction_data = resp.json()
        raw_text = extract_output_text(interaction_data)
        parsed = json.loads(raw_text)
        activities = parsed.get("activities", [])
        if not isinstance(activities, list) or len(activities) == 0:
            raise ValueError("Empty activities list")
        cleaned = []
        for item in activities[:3]:
            cleaned.append(
                {
                    "title": str(item.get("title", "")).strip(),
                    "description": str(item.get("description", "")).strip(),
                    "whyItSuitsYou": str(item.get("why_it_suits_you", "")).strip(),
                }
            )
        return jsonify({"activities": cleaned, "model": model})
    except (ValueError, KeyError, TypeError):
        return (
            jsonify({"error": "Received an unexpected response format. Please retry."}),
            502,
        )


if __name__ == "__main__":
    is_cloud_run = bool(os.getenv("K_SERVICE"))
    host = os.getenv("HOST", "0.0.0.0" if is_cloud_run else "127.0.0.1")
    port = int(os.getenv("PORT", "8080" if is_cloud_run else "3000"))
    app.run(host=host, port=port, debug=False)
