import { CreateMLCEngine } from "https://esm.run/@mlc-ai/web-llm";

const MODEL_ID = "Llama-3.2-1B-Instruct-q4f32_1-MLC";
const $ = (id) => document.getElementById(id);

const loadButton = $("loadModel");
const input = $("messageInput");
const sendButton = $("sendButton");
const statusText = $("statusText");
const modelStatus = $("modelStatus");
const progressWrap = $("progressWrap");
const progressBar = $("progressBar");
const progressText = $("progressText");
const chat = $("chat");
const chatForm = $("chatForm");
const voiceToggle = $("voiceToggle");

let engine = null;
let busy = false;
let messages = [
  { role: "system", content: "You are JARVIS, a friendly, capable personal assistant. Be helpful, clear, and concise. You run locally in the user's browser." }
];

function addBubble(text, role) {
  const bubble = document.createElement("div");
  bubble.className = `bubble ${role}`;
  const label = document.createElement("span");
  label.className = "speaker";
  label.textContent = role === "assistant" ? "JARVIS" : "YOU";
  bubble.append(label, document.createTextNode(text));
  chat.appendChild(bubble);
  chat.scrollTop = chat.scrollHeight;
  return bubble;
}

function setStatus(text, ready = false) {
  statusText.textContent = text;
  document.querySelector(".status-dot").style.background = ready ? "#47e5ad" : "#7d8e99";
}

function speak(text) {
  if (!voiceToggle.checked || !("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const voices = speechSynthesis.getVoices();
  const voice = voices.find(v => /zira|samantha|aria|jenny|female/i.test(v.name))
    || voices.find(v => /^en/i.test(v.lang)) || voices[0];
  const utterance = new SpeechSynthesisUtterance(text);
  if (voice) utterance.voice = voice;
  utterance.rate = 0.96;
  utterance.pitch = 1.12;
  speechSynthesis.speak(utterance);
}

loadButton.addEventListener("click", async () => {
  if (engine || busy) return;
  busy = true;
  loadButton.disabled = true;
  loadButton.textContent = "LOADING…";
  progressWrap.hidden = false;
  modelStatus.textContent = "Downloading and preparing the model. Keep this tab open.";
  setStatus("LOADING MODEL");

  try {
    engine = await CreateMLCEngine(MODEL_ID, {
      initProgressCallback: (report) => {
        const progress = Math.max(0, Math.min(1, report.progress || 0));
        progressBar.style.width = `${progress * 100}%`;
        progressText.textContent = report.text || `Loading model: ${Math.round(progress * 100)}%`;
      }
    });
    input.disabled = false;
    sendButton.disabled = false;
    input.placeholder = "Ask JARVIS anything…";
    loadButton.textContent = "JARVIS READY";
    modelStatus.textContent = "Model loaded on this device. You can now chat.";
    progressText.textContent = "Ready.";
    setStatus("SYSTEM ONLINE", true);
    addBubble("Systems online. I am ready to assist you.", "assistant");
  } catch (error) {
    console.error(error);
    loadButton.disabled = false;
    loadButton.textContent = "TRY LOADING AGAIN";
    modelStatus.textContent = "Could not load the model. Check WebGPU support and internet connection, then try again.";
    progressText.textContent = error?.message || "Model loading failed.";
    setStatus("MODEL ERROR");
  } finally {
    busy = false;
  }
});

chatForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const prompt = input.value.trim();
  if (!prompt || !engine || busy) return;
  input.value = "";
  addBubble(prompt, "user");
  messages.push({ role: "user", content: prompt });
  busy = true;
  sendButton.disabled = true;
  input.disabled = true;
  setStatus("THINKING");

  const thinkingBubble = addBubble("Thinking…", "assistant");
  try {
    const result = await engine.chat.completions.create({
      messages,
      temperature: 0.7,
      max_tokens: 500
    });
    const reply = result.choices?.[0]?.message?.content || "I couldn't generate a reply.";
    thinkingBubble.lastChild.textContent = reply;
    messages.push({ role: "assistant", content: reply });
    if (messages.length > 21) messages = [messages[0], ...messages.slice(-20)];
    speak(reply);
    setStatus("SYSTEM ONLINE", true);
  } catch (error) {
    console.error(error);
    thinkingBubble.lastChild.textContent = "Sorry, I couldn't answer that. Please try again.";
    setStatus("READY", true);
  } finally {
    busy = false;
    sendButton.disabled = false;
    input.disabled = false;
    input.focus();
  }
});

$("clearChat").addEventListener("click", () => {
  messages = [messages[0]];
  chat.replaceChildren();
  addBubble("Conversation cleared. What would you like to discuss?", "assistant");
  if ("speechSynthesis" in window) speechSynthesis.cancel();
});

// Browser speech recognition is optional and may require an internet connection.
// It is not guaranteed to work offline in every browser.
$("micButton").addEventListener("click", () => {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) {
    addBubble("Voice input is not available in this browser. Try a recent version of Chrome or Edge, or type your message.", "assistant");
    return;
  }
  const recognition = new Recognition();
  recognition.lang = "en-IN";
  recognition.interimResults = false;
  recognition.onresult = (event) => {
    input.value = event.results[0][0].transcript;
    input.focus();
  };
  recognition.onerror = () => addBubble("Microphone recognition failed. You can still type your message.", "assistant");
  recognition.start();
});
