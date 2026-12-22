// Public endpoints used by the website:  /api/public?a=content | img | lead | track
const db = require("../lib/db");
const BOT = /bot|crawl|spider|slurp|preview|lighthouse|headless|monitor|pingdom|facebookexternalhit|whatsapp/i;
const body = req => { let b = req.body; if (typeof b === "string") { try { b = JSON.parse(b); } catch (e) { b = {}; } } return b || {}; };
const str = (v, n) => (v == null ? "" : String(v).slice(0, n));
module.exports = async (req, res) => {
  const a = (req.query && req.query.a) || "";
  if (!db.ready()) { res.status(503).json({ error: "not_configured" }); return; }
  try {
    if (a === "content" && req.method === "GET") {
      const data = await db.rpc("cms_get");
      res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");            // browsers always ask again
      res.setHeader("Vercel-CDN-Cache-Control", "s-maxage=20, stale-while-revalidate=120"); // the CDN answers quickly and refreshes in the background
      res.status(200).json(data || {}); return;
    }
    if (a === "img" && req.method === "GET") {
      const id = str(req.query.id, 60); if (!/^m[a-f0-9]{8,40}$/.test(id)) { res.status(400).end(); return; }
      const m = await db.rpc("cms_media_get", { p_id: id }); if (!m || !m.b64) { res.status(404).end(); return; }
      res.setHeader("Content-Type", m.mime); res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      res.status(200).send(Buffer.from(m.b64, "base64")); return;
    }
    res.setHeader("Cache-Control", "no-store");
    if (req.method !== "POST") { res.status(405).json({ error: "method" }); return; }
    const b = body(req), city = decodeURIComponent(req.headers["x-vercel-ip-city"] || "");
    if (a === "lead") {
      const lead = { name: str(b.name, 80).trim(), phone: str(b.phone, 30).trim(), email: str(b.email, 120).trim(), need: str(b.need, 300), location: str(b.location, 80), budget: str(b.budget, 40),
        message: str(b.message, 1500), form: str(b.form, 30), page: str(b.page, 200), src: str(b.src, 60), med: str(b.med, 60), camp: str(b.camp, 80), ref: str(b.ref, 120), dev: str(b.dev, 20), city: str(city, 80) };
      if (!lead.name || lead.phone.replace(/\D/g, "").length < 10) { res.status(400).json({ error: "invalid" }); return; }
      const id = await db.rpc("lead_add", { p: lead });
      res.status(200).json({ ok: true, id }); return;
    }
    if (a === "track") {
      if (BOT.test(req.headers["user-agent"] || "")) { res.status(204).end(); return; }
      await db.rpc("event_add", { p: { type: str(b.type, 30), label: str(b.label, 120), path: str(b.path, 200), src: str(b.src, 60), med: str(b.med, 60), camp: str(b.camp, 80), ref: str(b.ref, 120), dev: str(b.dev, 20), vid: str(b.vid, 40), sid: str(b.sid, 40), city: str(city, 80) } });
      res.status(204).end(); return;
    }
    res.status(404).json({ error: "unknown" });
  } catch (e) { res.status(e.status === 400 ? 400 : 502).json({ error: "failed" }); }
};
