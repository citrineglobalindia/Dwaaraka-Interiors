const A = require("../../lib/admin-auth");
module.exports = (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "DELETE") { res.setHeader("Set-Cookie", A.clearCookie()); res.status(200).json({ ok: true }); return; }
  const s = A.session(req);
  if (!s) { res.status(401).json({ error: A.configured() ? "signed_out" : "not_configured" }); return; }
  res.status(200).json({ ok: true, user: s.u });
};
