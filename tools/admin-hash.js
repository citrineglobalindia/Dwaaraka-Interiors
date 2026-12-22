// Prints the value for the ADMIN_PASS_HASH environment variable:  node tools/admin-hash.js "<password>"
const crypto = require("crypto"), pw = process.argv[2];
if (!pw) { console.error('usage: node tools/admin-hash.js "<password>"'); process.exit(1); }
const salt = crypto.randomBytes(16).toString("hex");
console.log(salt + ":" + crypto.scryptSync(pw, salt, 32).toString("hex"));
