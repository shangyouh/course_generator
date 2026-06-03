// api/chat.js —— 服务端代理，密钥只在这里用，绝不进前端
// 前端 POST { system, content } 到 /api/chat，本函数带着 DEEPSEEK_API_KEY 调 DeepSeek
// DeepSeek 使用 OpenAI 兼容格式：system 作为 messages 第一条，返回在 choices[0].message.content
export default async function handler(req, res) {
  if (req.method !== "POST") { res.status(405).json({ error: "Method not allowed" }); return; }

  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) { res.status(500).json({ error: "服务器未配置 DEEPSEEK_API_KEY" }); return; }

  try {
    let body = req.body;
    if (!body || typeof body === "string") {
      const raw = await new Promise((resolve) => { let d=""; req.on("data",c=>d+=c); req.on("end",()=>resolve(d)); });
      body = raw ? JSON.parse(raw) : {};
    }
    const { system, content, model = "deepseek-chat", max_tokens = 8000 } = body;

    const r = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + apiKey,
      },
      body: JSON.stringify({
        model,
        max_tokens,
        messages: [
          { role: "system", content: system || "" },
          { role: "user", content: content || "" },
        ],
        stream: false,
      }),
    });

    const data = await r.json();
    if (r.ok) {
      const choice = (data.choices && data.choices[0]) || {};
      res.status(200).json({
        text: (choice.message && choice.message.content) || "",
        stop_reason: choice.finish_reason || "stop",
      });
    } else {
      res.status(r.status).json({ error: (data.error && data.error.message) || JSON.stringify(data).slice(0, 300) });
    }
  } catch (e) {
    res.status(500).json({ error: String(e && e.message || e) });
  }
}
