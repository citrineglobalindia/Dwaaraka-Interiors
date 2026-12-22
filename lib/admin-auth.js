// Admin sign-in helpers. Credentials live in Vercel environment variables, never in this repository:
//   ADMIN_USER            the admin user name
//   ADMIN_PASS_HASH       "salt:hash" (scrypt) of the password — make one with: node tools/admin-hash.js "<password>"
//   ADMIN_SESSION_SECRET  a long random string used to sign the session cookie
const crypto = require("crypto");
const COOKIE = "dw_admin", HOURS = 8;
const b64 = b => Buffer.from(b).toString("base64url");
const sign = (data, secret) => crypto.createHmac("sha256", secret).update(data).digest("base64url");
const eq = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
function configured() { return !!(process.env.ADMIN_USER && process.env.ADMIN_PASS_HASH && process.env.ADMIN_SESSION_SECRET); }
function checkPassword(password) {
  const [salt, hash] = String(process.env.ADMIN_PASS_HASH || "").split(":");
  if (!salt || !hash) return false;
  return eq(crypto.scryptSync(String(password), salt, 32).toString("hex"), hash);
}
function checkUser(user) { return eq(String(user || "").trim().toLowerCase(), String(process.env.ADMIN_USER || "").toLowerCase()); }
function makeCookie(user) {
  const payload = b64(JSON.stringify({ u: user, exp: Date.now() + HOURS * 3600e3 }));
  return `${COOKIE}=${payload}.${sign(payload, process.env.ADMIN_SESSION_SECRET)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${HOURS * 3600}`;
}
const clearCookie = () => `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;
function session(req) {
  if (!configured()) return null;
  const m = /(?:^|;\s*)dw_admin=([^;]+)/.exec(req.headers.cookie || ""); if (!m) return null;
  const [payload, sig] = m[1].split("."); if (!payload || !sig || !eq(sig, sign(payload, process.env.ADMIN_SESSION_SECRET))) return null;
  try { const d = JSON.parse(Buffer.from(payload, "base64url").toString()); return d.exp > Date.now() ? d : null; } catch (e) { return null; }
}
module.exports = { configured, checkPassword, checkUser, makeCookie, clearCookie, session };
