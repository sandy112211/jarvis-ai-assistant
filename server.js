const express = require("express");
const { spawn } = require("child_process");
const path = require("path");

const app = express();
const PORT = 3000;
const HOST = "127.0.0.1";
const MODEL = "llama3.2:3b";

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

const systemPrompt = `You are JARVIS, a friendly, helpful personal AI assistant.
Be clear, polite, and concise. You run locally on the user's computer.
Never claim you performed an action unless the server confirms it.`;

let conversation = [{ role: "system", content: systemPrompt }];

app.post("/chat", async (req, res) => {
  const message = String(req.body.message || "").trim();
  if (!message || message.length > 4000) {
    return res.status(400).json({ error: "Enter a message up to 4000 characters." });
  }

  conversation.push({ role: "user", content: message });

  try {
    const response = await fetch("http://127.0.0.1:11434/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        messages: conversation,
        stream: false
      })
    });

    if (!response.ok) throw new Error("Ollama returned an error. Check that Ollama is running and the model is installed.");

    const data = await response.json();
    const reply = data.message?.content || "I couldn't create a response.";
    conversation.push({ role: "assistant", content: reply });

    if (conversation.length > 21) {
      conversation = [conversation[0], ...conversation.slice(-20)];
    }

    res.json({ reply });
  } catch (error) {
    conversation.pop(); // Remove the unanswered user message.
    res.status(503).json({ error: error.message || "Cannot connect to Ollama." });
  }
});

// Only launch these explicitly approved Windows applications.
const allowedApps = {
  notepad: "notepad.exe",
  calculator: "calc.exe",
  paint: "mspaint.exe",
  explorer: "explorer.exe"
};

app.post("/open-app", (req, res) => {
  const name = String(req.body.name || "").toLowerCase();
  const executable = allowedApps[name];
  if (!executable) return res.status(400).json({ error: "App is not on the approved list." });

  const child = spawn(executable, [], { detached: true, stdio: "ignore" });
  child.on("error", () => {
    if (!res.headersSent) res.status(500).json({ error: "Windows could not open that app." });
  });
  child.unref();
  res.json({ success: true, message: `${name} opened.` });
});

const allowedSites = {
  google: "https://www.google.com",
  youtube: "https://www.youtube.com",
  gmail: "https://mail.google.com",
  github: "https://github.com"
};

app.post("/open-site", (req, res) => {
  const name = String(req.body.name || "").toLowerCase();
  const url = allowedSites[name];
  if (!url) return res.status(400).json({ error: "Website is not on the approved list." });

  const child = spawn("cmd.exe", ["/c", "start", "", url], {
    detached: true, stdio: "ignore", windowsHide: true
  });
  child.on("error", () => {
    if (!res.headersSent) res.status(500).json({ error: "Windows could not open the website." });
  });
  child.unref();
  res.json({ success: true, message: `${name} opened.` });
});

app.listen(PORT, HOST, () => {
  console.log(`JARVIS is running at http://${HOST}:${PORT}`);
  console.log(`AI model: ${MODEL}`);
});
