// Claude API 프록시: 브라우저에는 키가 노출되지 않습니다.
// Vercel 환경 변수 ANTHROPIC_API_KEY 가 필요합니다.
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return res.status(501).json({ error: "no_key" });
  const allow = process.env.ALLOWED_ORIGIN; // 예: https://pistudy-theta.vercel.app
  const origin = req.headers.origin || "";
  if (allow && origin && origin !== allow) return res.status(403).end();
  const { messages, tier } = req.body || {};
  if (!Array.isArray(messages) || !messages.length || messages.length > 20) return res.status(400).end();
  const quick = tier === "quick";
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({
        model: quick ? "claude-sonnet-5-5" : "claude-haiku-5-5",
        max_tokens: quick ? 1200 : 8000,
        messages: messages.map(m => ({ role: m.role === "assistant" ? "assistant" : "user", content: String(m.content || "").slice(0, 20000) }))
      })
    });
    if (r.status === 429) return res.status(429).end();
    const j = await r.json();
    if (!r.ok) return res.status(502).json({ error: (j.error && j.error.message) || "upstream" });
    res.status(200).json({ text: (j.content || []).map(c => c.text || "").join("") });
  } catch (e) {
    res.status(502).json({ error: "fetch_failed" });
  }
}
