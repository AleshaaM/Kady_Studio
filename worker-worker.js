/* KADI image service: a tiny Cloudflare Worker that keeps the API key secret.
   Setup steps are in worker/README.md.
   Secrets / variables (Cloudflare dashboard, never in the site files):
     GEMINI_API_KEY   your key from Google AI Studio
     ALLOWED_ORIGIN   your site address, e.g. https://username.github.io
     MODEL            (optional) image model name, default below
*/
const DEFAULT_MODEL = "gemini-2.5-flash-image";

export default {
  async fetch(req, env) {
    const cors = {
      "Access-Control-Allow-Origin": env.ALLOWED_ORIGIN || "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: cors });
    if (env.ALLOWED_ORIGIN && req.headers.get("Origin") !== env.ALLOWED_ORIGIN)
      return new Response("Forbidden", { status: 403, headers: cors });

    let body;
    try { body = await req.json(); } catch { return new Response("Bad request", { status: 400, headers: cors }); }
    const prompt = String(body.prompt || "").slice(0, 1500);
    const sketch = String(body.sketch || "");
    if (!prompt || !sketch.startsWith("data:image/png;base64,") || sketch.length > 1_500_000)
      return new Response("Bad request", { status: 400, headers: cors });

    const model = env.MODEL || DEFAULT_MODEL;
    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
        body: JSON.stringify({
          contents: [{ parts: [
            { text: prompt },
            { inline_data: { mime_type: "image/png", data: sketch.split(",")[1] } }
          ] }]
        })
      }
    );
    if (!r.ok) return new Response("Upstream error", { status: 502, headers: cors });
    const data = await r.json();
    const parts = (data.candidates && data.candidates[0] && data.candidates[0].content.parts) || [];
    const img = parts.find(p => p.inlineData || p.inline_data);
    const d = img && (img.inlineData || img.inline_data);
    if (!d) return new Response("No image", { status: 502, headers: cors });
    return new Response(
      JSON.stringify({ image: `data:${d.mimeType || d.mime_type || "image/png"};base64,${d.data}` }),
      { headers: { ...cors, "Content-Type": "application/json" } }
    );
  }
};
