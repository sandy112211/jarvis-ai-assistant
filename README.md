# JARVIS AI Assistant

A beginner-friendly local AI assistant for Windows using Node.js, Express, and Ollama.

## Requirements

- Windows 10/11
- Node.js 18 or newer (Node.js 20 LTS recommended)
- Ollama
- A downloaded model: `ollama pull llama3.2:3b`

## Run locally

1. Open Command Prompt in this project folder.
2. Run `npm install`.
3. Make sure Ollama is running.
4. Run `ollama pull llama3.2:3b` once if the model is not installed.
5. Run `npm start`.
6. Open http://127.0.0.1:3000 in your browser.

The AI chat and app-launching backend are local to your computer. GitHub Pages can host only the static interface; it cannot run this Node.js/Ollama backend.

## Notes

- Voice output uses the voices installed in your browser/Windows. The selected voice may not be female on every computer.
- This starter version uses typed chat, not offline microphone recognition.
- App and website buttons use a small allowlist. Do not expose this local server directly to the public internet.
