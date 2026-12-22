// Admin data endpoint. Requires a signed-in admin session (cookie); talks to the database with the server secret.
const A = require("../../lib/admin-auth"), db = require("../../lib/db");
const ALLOWED = new Set(["content_get", "content_set", "media_put", "media_delete", "leads_list", "lead_add", "lead_update", "lead_delete", "events_list", "events_clear"]);
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") { res.status(405).json({ error: "method" }); return; }
  if (!A.session(req)) { res.status(401).json({ error: "signed_out" }); return; }
  if (!db.ready() || !process.env.CMS_DB_SECRET) { res.status(503).json({ error: "not_configured" }); return; }
  let b = req.body; if (typeof b === "string") { try { b = JSON.parse(b); } catch (e) { b = {}; } } b = b || {};
  if (!ALLOWED.has(b.action)) { res.status(400).json({ error: "unknown_action" }); return; }
  try { res.status(200).json({ ok: true, data: await db.admin(b.action, b.payload || {}) }); }
  catch (e) { res.status(502).json({ error: "failed" }); }
};
