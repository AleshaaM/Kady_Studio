/* KADI image service, free version: Cloudflare Workers AI (no API key, no billing).
   Setup is in worker/README.md. This model draws from the written description only,
   so the picture is approximate; the sketch and the written spec remain the reference for the tailor.
   Variables (Cloudflare dashboard):
     ALLOWED_ORIGIN   your site address, e.g. https://username.github.io   (no path, no trailing slash)
   Binding: Workers AI, variable name AI */
const MODEL = "@cf/black-forest-labs/flux-1-schnell";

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
    if (!prompt) return new Response("Bad request", { status: 400, headers: cors });

    try {
      // The model returns the picture already as base64 text, so the Worker does almost no work.
      const out = await env.AI.run(MODEL, { prompt, steps: 4 });
      if (!out || !out.image) return new Response("No image", { status: 502, headers: cors });
      return new Response(JSON.stringify({ image: "data:image/jpeg;base64," + out.image }),
        { headers: { ...cors, "Content-Type": "application/json" } });
    } catch (e) {
      // Daily free allowance used up, or a temporary failure
      return new Response("Unavailable", { status: 503, headers: cors });
    }
  }
};
