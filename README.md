# Touch Grass 🌿

A modern, high-contrast mobile web app that helps people in Singapore swap scrolling for restorative offline activities — powered by **Gemini 4 (`gemini-4-hydrogen`)** and live on Google Cloud Run.

- **Live Demo:** https://touch-grass-798725621828.asia-southeast1.run.app

## Features

- **Gemini 4 Activity Finder:** Pick your free time, SGD budget, Singapore area, interests, vibe/pace, company, and indoor/outdoor preference for 3 tailored offline picks (plus a curated Singapore offline fallback deck).
- **Gamified Bento Dashboard:** Day streak, XP & levels, weekly goal bar, Mon–Sun check-in rings, and unlockable badges.
- **Social Duels & Highlights:** Challenge friends with shareable `/c/<code>` links and download/share activity highlight cards.
- **Evening Dark Mode, Push Notifications & Offline Sync:** Low-glare dark mode, daily goal browser notifications, Service Worker offline support, and cross-session Sync Codes.

## Setup & Run

1. **Create a `.env` file** from `.env.example` and add your Gemini API key (never committed to Git):
   ```bash
   cp .env.example .env
   # Edit .env and paste your key from https://aistudio.google.com/apikey
   ```

2. **Install dependencies & start the app**:
   ```bash
   python3 -m venv .venv
   ./.venv/bin/pip install -r requirements.txt
   ./.venv/bin/python server.py
   ```

3. Open **http://127.0.0.1:3000** on your browser or mobile simulator.

## License

Licensed under the [MIT License](LICENSE).
