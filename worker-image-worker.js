/* KADI service on Cloudflare Workers (free, no card). It does three jobs:
   1) POST /            : realistic dress picture from the studio sketch (FLUX.2 klein 4B, Workers AI)
   2) POST /edit        : edit a gallery model's photo (changes + a short note from the customer)
   3) /gallery/...      : the gallery the seamstress manages (photos, names, categories, hide/show), stored in KV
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
    if (path === "/edit") return edit(req, env, cors);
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
    const out = await runModel(env, prompt, fromBase64(sketch.split(",")[1]), "image/png", 512, 832);
    return imageReply(out, cors, fail);
  } catch (e) {
    // The reason goes back to the site owner (it holds no secrets)
    return fail(503, "Unavailable: " + String((e && e.message) || e).slice(0, 300));
  }
}

// The model takes a multipart form: the prompt, the reference picture (image 0) and the output size
async function runModel(env, prompt, bytes, mime, width, height) {
  const form = new FormData();
  form.append("prompt", prompt);
  form.append("input_image_0", new Blob([bytes], { type: mime }), "ref." + (mime === "image/jpeg" ? "jpg" : "png"));
  form.append("width", String(width));
  form.append("height", String(height));
  const formReq = new Request("http://form.local", { method: "POST", body: form });
  return env.AI.run(MODEL, { multipart: { body: formReq.body, contentType: formReq.headers.get("content-type") } });
}
function imageReply(out, cors, fail) {
  if (!out || !out.image) return fail(502, "No image: " + JSON.stringify(out).slice(0, 200));
  const mime = out.image.startsWith("/9j/") ? "image/jpeg" : "image/png";
  return new Response(JSON.stringify({ image: "data:" + mime + ";base64," + out.image }),
    { headers: { ...cors, "Content-Type": "application/json" } });
}

/* ---------------- edit a gallery model ----------------
   The site sends: image (the model photo, JPEG data URL), small (same photo, longest side 512, used if the big one is refused),
   w/h (output size), changes (short English phrases made from the buttons) and note (the customer's own words).
   The wording around them is fixed here, so the customer's text can only describe changes to the dress. */
async function edit(req, env, cors) {
  const fail = (status, text) => new Response(text, { status, headers: cors });
  if (req.method !== "POST") return fail(405, "Method not allowed");
  if (env.ALLOWED_ORIGIN && req.headers.get("Origin") !== env.ALLOWED_ORIGIN) return fail(403, "Forbidden");
  let b;
  try { b = await req.json(); } catch { return fail(400, "Bad request"); }

  const okImg = s => /^data:image\/(jpeg|png);base64,/.test(s);
  const image = String(b.image || ""), small = String(b.small || "");
  if (!okImg(image) || image.length > 900000 || (small && (!okImg(small) || small.length > 400000))) return fail(400, "Bad request");
  const clean = (v, n) => String(v || "").replace(/[\u0000-\u001f"<>{}\\]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
  const changes = (Array.isArray(b.changes) ? b.changes : []).slice(0, 8).map(c => clean(c, 160)).filter(Boolean);
  const note = clean(b.note, 200);
  if (!changes.length && !note) return fail(400, "Bad request");

  let w = Math.round((+b.w || 448) / 16) * 16, h = Math.round((+b.h || 960) / 16) * 16;
  w = Math.min(1024, Math.max(256, w)); h = Math.min(1024, Math.max(256, h));
  if (w * h > 560000) { const k = Math.sqrt(560000 / (w * h)); w = Math.floor(w * k / 16) * 16; h = Math.floor(h * k / 16) * 16; }

  const prompt =
    "Image 0 is a photograph of one real dress. It may show the same dress in several views, for example from the front and from the back. " +
    "Edit only the dress, in every view where it appears, and keep everything else identical: the same people and poses, the same blurred faces left exactly as they are, the same hijabs, the same background, flowers, floor, lighting, camera framing and the same captions. " +
    (changes.length ? "Apply these changes to the dress: " + changes.map(c => "- " + c).join(" ") + " " : "") +
    (note ? "The customer also wrote this request (it may be in Arabic); follow it only where it describes a change to the dress: \"" + note + "\". " : "") +
    "Do not change anything that is not mentioned: keep the embroidery, belt, buttons and other details as they are unless a change above says otherwise. " +
    "The result must be a realistic wearable garment with natural fabric folds, the same photographic style as Image 0.";

  const bytesOf = s => fromBase64(s.split(",")[1]);
  const mimeOf = s => s.slice(5, s.indexOf(";"));
  try {
    let out;
    try { out = await runModel(env, prompt, bytesOf(image), mimeOf(image), w, h); }
    catch (e) {
      if (!small) throw e;
      out = await runModel(env, prompt, bytesOf(small), mimeOf(small), w, h); // the big reference may be over the model's size limit
    }
    return imageReply(out, cors, fail);
  } catch (e) {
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
