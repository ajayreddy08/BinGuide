# BinGuide – run on localhost

Requires Node 18+ (https://nodejs.org). No npm install needed.

## Start
macOS / Linux:
    cd binguide-local
    export ANTHROPIC_API_KEY="your-key"
    node server.js

Windows PowerShell:
    cd binguide-local
    $env:ANTHROPIC_API_KEY="your-key"
    node server.js

Then open http://localhost:3000 in Chrome or Edge.

## Notes
- Without a key, the "Quick guide" tab (tiles, voice, QR, languages) works fully. The "Ask assistant" tab shows it is unavailable.
- Camera and microphone work on http://localhost. They are blocked on a plain http://<your-ip> address, so to test on a phone use an HTTPS tunnel (e.g. `npx localtunnel --port 3000` or cloudflared).
- Voice recognition in Chrome needs an internet connection.
- Never put the API key in the HTML/JS files; it stays in the server environment.
- Optional env vars: PORT, MODEL, MODEL_QUICK, MODEL_COMPLEX.
