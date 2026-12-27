// Runs on Vercel's server, so visitors never see the key
const URL_API = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST" });

  const contents = req.body?.contents;
  if (!Array.isArray(contents) || JSON.stringify(contents).length > 20000) {
    return res.status(400).json({ error: "Chat too long. Refresh the page." });
  }

  const reply = await fetch(URL_API, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text:
        "You are Piko, a friendly bunny helper. Answer simply and briefly in plain text. Say when you are unsure." }] },
      contents,
    }),
  });
  res.status(reply.status).json(await reply.json());
}
