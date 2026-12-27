const $ = (id) => document.getElementById(id);
const history = []; // earlier messages, so follow-up questions make sense

function addMessage(text, who) {
  const bubble = document.createElement("div");
  bubble.className = `msg ${who}`;
  bubble.textContent = text;
  $("chat").appendChild(bubble);
  $("chat").scrollTop = $("chat").scrollHeight;
  return bubble;
}

async function askGemini() {
  // Call our own backend, not Google directly
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contents: history }),
  });
  if (!response.ok) throw new Error(`Error ${response.status}: ${(await response.text()).slice(0, 300)}`);
  const data = await response.json();
  const parts = data.candidates?.[0]?.content?.parts ?? [];
  const answer = parts.map((part) => part.text ?? "").join("");
  if (!answer) throw new Error("I got no answer. Try asking another way.");
  return answer;
}

$("form").onsubmit = async (event) => {
  event.preventDefault();
  const question = $("question").value.trim();
  if (!question) return;

  addMessage(question, "me");
  $("question").value = "";
  $("send").disabled = true;
  $("face").classList.add("thinking");
  const bubble = addMessage("Thinking...", "bot");
  history.push({ role: "user", parts: [{ text: question }] });

  try {
    const answer = await askGemini();
    history.push({ role: "model", parts: [{ text: answer }] });
    bubble.textContent = answer;
  } catch (error) {
    history.pop(); // forget the question that failed
    bubble.textContent = error.message;
  }
  $("send").disabled = false;
  $("face").classList.remove("thinking");
};

addMessage("Hi! I'm Piko. What would you like to know?", "bot");

// Floating stars and hearts
for (let i = 0; i < 18; i++) {
  const bit = document.createElement("span");
  bit.textContent = ["✦", "★", "✧", "●"][i % 4];
  bit.style.left = `${Math.random() * 100}%`;
  bit.style.animationDuration = `${8 + Math.random() * 10}s`;
  bit.style.animationDelay = `-${Math.random() * 18}s`;
  $("sky").appendChild(bit);
}
