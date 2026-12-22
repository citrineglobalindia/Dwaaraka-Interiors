// Calls a database function in Supabase. The tables are locked; these functions are the only way in.
const URL_ = process.env.SUPABASE_URL, KEY = process.env.SUPABASE_ANON_KEY;
const ready = () => !!(URL_ && KEY);
async function rpc(fn, args) {
  const r = await fetch(`${URL_}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" }, body: JSON.stringify(args || {}) });
  const text = await r.text(); let data = null; try { data = text ? JSON.parse(text) : null; } catch (e) {}
  if (!r.ok) { const err = new Error((data && data.message) || "database error"); err.status = r.status; throw err; }
  return data;
}
const admin = (action, p) => rpc("admin_call", { p_secret: process.env.CMS_DB_SECRET || "", p_action: action, p: p || {} });
module.exports = { ready, rpc, admin };
