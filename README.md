# Touch Grass 🌿

A calm, mobile-friendly web app that helps people in Singapore swap scrolling for restorative offline activities — powered by the Gemini API (`gemini-4-hydrogen`).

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
