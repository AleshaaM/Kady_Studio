/* KADI image service (free Cloudflare Workers AI, no key, no card).
   Model: FLUX.2 klein 4B. It receives the dress sketch as a reference picture and the written description,
   and returns a realistic picture. Setup steps: worker/README.md.
   Binding: Workers AI, variable name AI
   Variable: ALLOWED_ORIGIN = your site address, e.g. https://username.github.io (no path, no trailing slash) */
const MODEL = "@cf/black-forest-labs/flux-2-klein-4b";

export default {
  async fetch(req, env) {
    const cors = {
      "Access-Control-Allow-Origin": env.ALLOWED_ORIGIN || "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };
    const fail = (status, text) => new Response(text, { status, headers: cors });

    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (req.method !== "POST") return fail(405, "Method not allowed");
    if (env.ALLOWED_ORIGIN && req.headers.get("Origin") !== env.ALLOWED_ORIGIN) return fail(403, "Forbidden");

    let body;
    try { body = await req.json(); } catch { return fail(400, "Bad request"); }
    const prompt = String(body.prompt || "").slice(0, 1200);
    const sketch = String(body.sketch || "");
    if (!prompt || !sketch.startsWith("data:image/png;base64,") || sketch.length > 600000) return fail(400, "Bad request");

    try {
      // The model takes a multipart form: the prompt, the reference picture (image 0) and the output size
      const bin = atob(sketch.split(",")[1]);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);

      const form = new FormData();
      form.append("prompt", prompt);
      form.append("input_image_0", new Blob([bytes], { type: "image/png" }), "sketch.png");
      form.append("width", "512");
      form.append("height", "832");
      const formReq = new Request("http://form.local", { method: "POST", body: form });

      const out = await env.AI.run(MODEL, {
        multipart: { body: formReq.body, contentType: formReq.headers.get("content-type") }
      });
      if (!out || !out.image) return fail(502, "No image: " + JSON.stringify(out).slice(0, 200));

      const mime = out.image.startsWith("/9j/") ? "image/jpeg" : "image/png";
      return new Response(JSON.stringify({ image: "data:" + mime + ";base64," + out.image }),
        { headers: { ...cors, "Content-Type": "application/json" } });
    } catch (e) {
      // The reason goes back to the site owner (it holds no secrets)
      return fail(503, "Unavailable: " + String((e && e.message) || e).slice(0, 300));
    }
  }
};
