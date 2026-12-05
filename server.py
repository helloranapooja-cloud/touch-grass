import json
import os
import warnings
from pathlib import Path

warnings.filterwarnings("ignore", message="urllib3 v2 only supports OpenSSL")

import requests
from dotenv import load_dotenv
from flask import Flask, jsonify, request, send_from_directory

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

app = Flask(__name__, static_folder="public", static_url_path="")

GEMINI_INTERACTIONS_URL = "https://generativelanguage.googleapis.com/v1beta/interactions"
DEFAULT_MODEL = "gemini-4-hydrogen"

VALID_REGIONS = {"North", "South", "East", "West", "Central"}
VALID_INTERESTS = {"Food", "Art", "Nature", "Fitness", "Learning", "Social"}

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


@app.route("/api/health")
def health():
    load_dotenv(BASE_DIR / ".env", override=True)
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    has_key = bool(api_key and api_key != "your_gemini_api_key_here")
    return jsonify({"status": "ok", "api_key_configured": has_key})


@app.route("/api/activities", methods=["POST"])
def suggest_activities():
    # Reload .env so adding GEMINI_API_KEY works immediately without restarting
    load_dotenv(BASE_DIR / ".env", override=True)
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    model = os.getenv("GEMINI_MODEL", DEFAULT_MODEL).strip() or DEFAULT_MODEL

    if not api_key or api_key == "your_gemini_api_key_here":
        return (
            jsonify(
                {
                    "error": (
                        "GEMINI_API_KEY is not set yet. Add your key to the .env file "
                        "(GEMINI_API_KEY=...) and try again."
                    )
                }
            ),
            503,
        )

    data = request.get_json(silent=True) or {}
    free_time = str(data.get("freeTime", "")).strip()
    region = str(data.get("region", "")).strip()
    raw_budget = data.get("budget", "")
    raw_interests = data.get("interests", [])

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
    user_prompt = (
        f"Suggest 3 offline, screen-free activities in Singapore for someone with:\n"
        f"- Free time: {free_time}\n"
        f"- Budget: {budget_display}\n"
        f"- Area of Singapore: {region}\n"
        f"- Interests: {', '.join(interests)}\n\n"
        f"Make sure all 3 activities fit comfortably within {free_time} and {budget_display}, "
        f"are genuinely in {region} Singapore, and feel refreshing and doable right away."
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
            timeout=45,
        )
    except requests.RequestException:
        return (
            jsonify({"error": "Couldn't reach the Gemini API. Please check your internet connection and try again."}),
            502,
        )

    if resp.status_code != 200:
        try:
            err_body = resp.json()
            err_msg = err_body.get("error", {}).get("message") or resp.text
        except ValueError:
            err_msg = resp.text
        return (
            jsonify({"error": f"Gemini API error ({resp.status_code}): {err_msg}"}),
            502 if resp.status_code >= 500 else 400,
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
            jsonify({"error": "Received an unexpected response format from Gemini. Please try again."}),
            502,
        )


if __name__ == "__main__":
    port = int(os.getenv("PORT", "3000"))
    app.run(host="127.0.0.1", port=port, debug=False)
