const A = require("../../lib/admin-auth");
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") { res.status(405).json({ error: "method" }); return; }
  if (!A.configured()) { res.status(503).json({ error: "not_configured" }); return; }
  let body = req.body; if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = {}; } } body = body || {};
  const ok = A.checkUser(body.username) & A.checkPassword(body.password || "");
  if (!ok) { await new Promise(r => setTimeout(r, 700)); res.status(401).json({ error: "invalid" }); return; }   // slow down guessing
  res.setHeader("Set-Cookie", A.makeCookie(process.env.ADMIN_USER));
  res.status(200).json({ ok: true, user: process.env.ADMIN_USER });
};
