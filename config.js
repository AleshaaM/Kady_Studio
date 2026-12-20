/* ==========================================================
   KADI settings: edit this file only
   ========================================================== */
window.KADI_CONFIG = {
  // WhatsApp number with country code, no "+" and no spaces. Example: "963912345678".
  // Leave it empty and WhatsApp will let the customer pick the chat herself.
  whatsapp: "963962033973",

  // Address of the AI image service (see worker/README.md). Leave empty to run the preview in demo mode.
  aiEndpoint: "https://orange-moon-783b.amall-sy015.workers.dev",
  // true: the service gets the sketch as a reference (Gemini). false: description only (free Cloudflare model).
  aiSketch: true,
  aiStrength: 0.75,
  // Tries each customer may use per day (protects the free quota)
  aiDailyLimit: 5
  aiDebug: true,
};
