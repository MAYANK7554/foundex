const { OAuth2Client } = require("google-auth-library");

// Public, not a secret. Must match the one in frontend GoogleSignIn.jsx.
const CLIENT_ID =
  process.env.GOOGLE_CLIENT_ID || "509043359037-h65g3i28aocvuipevgghnvlu68ig2fec.apps.googleusercontent.com";
const client = new OAuth2Client();

// Checks the ID token Google gave the browser. Returns who it belongs to, or
// null if the token is invalid, expired, or meant for another site.
async function verifyGoogleToken(credential) {
  let payload;
  try {
    const ticket = await client.verifyIdToken({ idToken: String(credential), audience: CLIENT_ID });
    payload = ticket.getPayload();
  } catch (err) {
    console.error("[google] token rejected:", err.message.slice(0, 200));
    return null;
  }
  if (!payload.email || !payload.email_verified) return null;
  const email = payload.email.toLowerCase();
  return { googleId: payload.sub, email, name: payload.name || email.split("@")[0] };
}

module.exports = { verifyGoogleToken };
