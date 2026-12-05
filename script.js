const chat = document.getElementById("chat");
const form = document.getElementById("chat-form");
const input = document.getElementById("message");
const send = document.getElementById("send");
const statusText = document.getElementById("status");

let femaleVoice = null;

function chooseVoice() {
  if (!("speechSynthesis" in window)) return;
  const voices = speechSynthesis.getVoices();
  // Voice names vary by Windows version and installed language packs.
  femaleVoice = voices.find(v => /zira|samantha|aria|jenny|female/i.test(v.name))
    || voices.find(v => /^en/i.test(v.lang))
    || voices[0]
    || null;
}
if ("speechSynthesis" in window) {
  chooseVoice();
  speechSynthesis.onvoiceschanged = chooseVoice;
}

function speak(text) {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  if (femaleVoice) utterance.voice = femaleVoice;
  utterance.rate = 0.96;
  utterance.pitch = 1.12;
  speechSynthesis.speak(utterance);
}

function addMessage(text, who) {
  const item = document.createElement("div");
  item.className = `message ${who}`;
  item.textContent = text;
  chat.appendChild(item);
  chat.scrollTop = chat.scrollHeight;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const message = input.value.trim();
  if (!message || send.disabled) return;
  addMessage(message, "user");
  input.value = "";
  send.disabled = true;
  statusText.textContent = "JARVIS IS THINKING...";

  try {
    const response = await fetch("/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Request failed.");
    addMessage(data.reply, "jarvis");
    speak(data.reply);
    statusText.textContent = "READY · LOCAL ASSISTANT";
  } catch (error) {
    addMessage(error.message, "jarvis");
    statusText.textContent = "CHECK OLLAMA";
  } finally {
    send.disabled = false;
    input.focus();
  }
});

async function postAction(endpoint, key, value) {
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [key]: value })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Action failed.");
    addMessage(data.message, "jarvis");
    speak(data.message);
  } catch (error) {
    addMessage(error.message, "jarvis");
  }
}

document.querySelectorAll("[data-app]").forEach(button => {
  button.addEventListener("click", () => postAction("/open-app", "name", button.dataset.app));
});
document.querySelectorAll("[data-site]").forEach(button => {
  button.addEventListener("click", () => postAction("/open-site", "name", button.dataset.site));
});
