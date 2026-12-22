/* KADI service on Cloudflare Workers (free, no card). It does two jobs:
   1) POST /            : realistic dress picture (FLUX.2 klein 4B, Workers AI)
   2) /gallery/...      : the gallery the seamstress manages (photos, names, categories, hide/show), stored in KV
   Setup steps: worker-README.md.
   Binding: Workers AI           variable name  AI
   Binding: KV namespace         variable name  GALLERY
   Variable: ALLOWED_ORIGIN = your site address, e.g. https://username.github.io (no path, no trailing slash)
   Secret:   ADMIN_PASSWORD = the seamstress's password (never write it in the site files) */
const MODEL = "@cf/black-forest-labs/flux-2-klein-4b";
const CATS = ["summer", "winter", "party", "kids", "abaya"];

export default {
  async fetch(req, env) {
    const cors = {
      "Access-Control-Allow-Origin": env.ALLOWED_ORIGIN || "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization"
    };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    const url = new URL(req.url);
    const path = url.pathname.replace(/\/+$/, "");
    if (path === "/gallery" || path.startsWith("/gallery/")) return gallery(req, env, path, cors);
    return picture(req, env, cors);
  }
};

/* ---------------- realistic picture ---------------- */
async function picture(req, env, cors) {
  const fail = (status, text) => new Response(text, { status, headers: cors });
  if (req.method !== "POST") return fail(405, "Method not allowed");
  if (env.ALLOWED_ORIGIN && req.headers.get("Origin") !== env.ALLOWED_ORIGIN) return fail(403, "Forbidden");

  let body;
  try { body = await req.json(); } catch { return fail(400, "Bad request"); }
  const prompt = String(body.prompt || "").slice(0, 1600);
  const sketch = String(body.sketch || "");
  if (!prompt || !sketch.startsWith("data:image/png;base64,") || sketch.length > 600000) return fail(400, "Bad request");

  try {
    // The model takes a multipart form: the prompt, the reference picture (image 0) and the output size
    const bytes = fromBase64(sketch.split(",")[1]);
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

/* ---------------- gallery ----------------
   index (one KV key) = { seq, models: [{id, ar, cats, added, no, hidden}], overrides: { builtInId: {ar, cats, hidden} } }
   img:<id> and thumb:<id> = the two pictures of each added model                                                  */
async function gallery(req, env, path, cors) {
  const json = (data, status = 200, extra = {}) =>
    new Response(JSON.stringify(data), { status, headers: { ...cors, "Content-Type": "application/json", ...extra } });
  const fail = (status, text) => new Response(text, { status, headers: cors });
  if (!env.GALLERY) return fail(503, "KV binding GALLERY is missing");

  const readIndex = async () => (await env.GALLERY.get("index", { type: "json" })) || { seq: 100, models: [], overrides: {} };
  const parts = path.split("/").filter(Boolean); // ["gallery", ...]

  /* public reads */
  if (req.method === "GET") {
    if (parts.length === 1) return json(await readIndex(), 200, { "Cache-Control": "public, max-age=20" });
    if ((parts[1] === "img" || parts[1] === "thumb") && /^[\w-]{1,40}$/.test(parts[2] || "")) {
      const r = await env.GALLERY.getWithMetadata(parts[1] + ":" + parts[2], { type: "arrayBuffer" });
      if (!r.value) return fail(404, "Not found");
      return new Response(r.value, { headers: { ...cors, "Content-Type": (r.metadata && r.metadata.type) || "image/webp", "Cache-Control": "public, max-age=31536000, immutable" } });
    }
    return fail(404, "Not found");
  }
  if (req.method !== "POST") return fail(405, "Method not allowed");

  /* everything below needs the password */
  if (env.ALLOWED_ORIGIN && req.headers.get("Origin") !== env.ALLOWED_ORIGIN) return fail(403, "Forbidden");
  const given = req.headers.get("Authorization") || "";
  if (!env.ADMIN_PASSWORD || !same(given, "Bearer " + env.ADMIN_PASSWORD)) {
    await new Promise(r => setTimeout(r, 700)); // slows down guessing
    return fail(401, "Unauthorized");
  }
  let b;
  try { b = await req.json(); } catch { b = {}; }
  const name = v => String(v || "").trim().slice(0, 80);
  const cats = v => Array.isArray(v) ? [...new Set(v.filter(c => CATS.includes(c)))].slice(0, 5) : [];
  const action = parts[1];

  if (action === "login") return json({ ok: true });

  if (action === "add") {
    const ar = name(b.ar), cs = cats(b.cats), image = String(b.image || ""), thumb = String(b.thumb || "");
    const okImg = s => /^data:image\/(webp|jpeg);base64,/.test(s);
    if (!ar || !cs.length || !okImg(image) || !okImg(thumb) || image.length > 1200000 || thumb.length > 400000) return fail(400, "Bad request");
    const idx = await readIndex();
    const id = "r" + Date.now().toString(36);
    const put = (key, s) => env.GALLERY.put(key, fromBase64(s.split(",")[1]), { metadata: { type: s.slice(5, s.indexOf(";")) } });
    await put("img:" + id, image);
    await put("thumb:" + id, thumb);
    const model = { id, ar, cats: cs, added: Date.now(), no: idx.seq++, hidden: false };
    idx.models.push(model);
    await env.GALLERY.put("index", JSON.stringify(idx));
    return json({ model });
  }

  if (action === "update") {
    const id = String(b.id || "");
    if (!/^[\w-]{1,40}$/.test(id)) return fail(400, "Bad request");
    const idx = await readIndex();
    const target = idx.models.find(m => m.id === id) || (idx.overrides[id] = idx.overrides[id] || {});
    if (b.ar !== undefined) { const n = name(b.ar); if (n) target.ar = n; }
    if (b.cats !== undefined) { const c = cats(b.cats); if (c.length) target.cats = c; }
    if (b.hidden !== undefined) target.hidden = !!b.hidden;
    await env.GALLERY.put("index", JSON.stringify(idx));
    return json({ ok: true });
  }

  if (action === "delete") {
    const id = String(b.id || "");
    const idx = await readIndex();
    if (!idx.models.some(m => m.id === id)) return fail(404, "Only added models can be deleted");
    idx.models = idx.models.filter(m => m.id !== id);
    await env.GALLERY.put("index", JSON.stringify(idx));
    await env.GALLERY.delete("img:" + id);
    await env.GALLERY.delete("thumb:" + id);
    return json({ ok: true });
  }
  return fail(404, "Not found");
}

function same(a, b) { // compares without stopping at the first difference
  let d = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return d === 0;
}
function fromBase64(s) {
  const bin = atob(s), bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}
