# JARVIS — GitHub Pages Edition

A static, browser-based personal assistant. No Node.js server, Ollama installation, API key, or paid AI API is required.

## Publish on GitHub Pages

1. Upload `index.html`, `style.css`, `app.js`, and `.nojekyll` to the **repository root** (same level as README).
2. Open repository **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Choose branch `main` and folder `/ (root)`, then Save.
5. Wait for deployment. GitHub displays the public website URL in the Pages settings.

## Use JARVIS

1. Open the published website in a recent Chrome or Edge browser.
2. Click **LOAD JARVIS**.
3. Wait for the first model download and initialization. Keep the tab open.
4. Once ready, type a message and press Send.

## Important limitations

- GitHub Pages serves static files; it does not run Node.js or Ollama.
- AI runs locally in the browser with WebLLM/WebGPU. A supported browser and compatible graphics hardware are required.
- The model must be downloaded once while online. Afterward, it may work offline from browser cache, as long as the browser retains the model files and the site has been loaded before.
- The first model download can be large and may take time.
- Speech output uses voices installed in the browser/operating system. A female voice is selected when a matching voice is available.
- Microphone recognition depends on browser support and may use online services; it is not guaranteed to work offline.
- A normal website cannot launch arbitrary Windows applications such as Notepad or Calculator. Browser security prevents that.
- No chat history is saved permanently in this starter version. Clearing or refreshing the page may reset the conversation.

## Files

- `index.html` — page structure
- `style.css` — JARVIS interface
- `app.js` — local browser AI, chat, and voice output
- `.nojekyll` — tells GitHub Pages not to run Jekyll processing
