const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");

process.env.GOOGLE_CLIENT_ID = "our-site";
const { privateKey, publicKey } = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 });
const pem = publicKey.export({ type: "spki", format: "pem" });
OAuth2Client.prototype.getFederatedSignonCertsAsync = async () => ({ certs: { k1: pem }, format: "PEM" });
const { verifyGoogleToken } = require("../utils/google");

const claims = { sub: "g1", email: "Riya@Gmail.com", email_verified: true, name: "Riya", aud: "our-site", iss: "https://accounts.google.com" };
const sign = (over = {}, key = privateKey, expiresIn = "1h") =>
  jwt.sign({ ...claims, ...over }, key, { algorithm: "RS256", keyid: "k1", expiresIn });

test("accepts a valid Google token", async () => {
  assert.deepEqual(await verifyGoogleToken(sign()), { googleId: "g1", email: "riya@gmail.com", name: "Riya" });
});

test("rejects tokens that are forged, expired, for another site or unverified", async () => {
  const other = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 }).privateKey;
  const bad = [sign({}, other), sign({}, privateKey, "-1h"), sign({ aud: "other-site" }), sign({ iss: "evil.com" }), sign({ email_verified: false }), "junk", undefined];
  for (const token of bad) assert.equal(await verifyGoogleToken(token), null);
});
