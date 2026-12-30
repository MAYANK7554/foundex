const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { createLimiter, rateLimit } = require("../middleware/rateLimit");
const asyncHandler = require("../utils/asyncHandler");
const { verifyGoogleToken } = require("../utils/google");

const DUPLICATE_EMAIL = "An account with that email already exists.";

function publicUser(user) {
  return { id: user._id, name: user.name, email: user.email };
}

const router = express.Router();

function signToken(user) {
  return jwt.sign(
    { id: user._id, email: user.email, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

// Login: 10 tries per 15 min per IP+email, reset on success (slows password guessing).
const loginLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  keyFn: (req) => `${req.ip}|${String(req.body?.email || "").trim().toLowerCase()}`,
  message: "Too many login attempts. Please wait 15 minutes and try again.",
});
// Register: 20 accounts per hour per IP.
const registerLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  keyFn: (req) => req.ip,
  message: "Too many sign-ups from this network. Please try again later.",
});

router.post("/register", registerLimit, asyncHandler(async (req, res) => {
  const name = String(req.body.name || "").trim();
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  if (!name || !email || !password) {
    return res.status(400).json({ error: "Name, email and password are all required." });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters." });
  }

  const existing = await User.findOne({ email });
  if (existing) return res.status(409).json({ error: DUPLICATE_EMAIL });

  const passwordHash = await bcrypt.hash(password, 10);
  let user;
  try {
    user = await User.create({ name, email, passwordHash });
  } catch (err) {
    // Two sign-ups with the same email at the same moment: the unique index catches the second.
    if (err.code === 11000) return res.status(409).json({ error: DUPLICATE_EMAIL });
    throw err;
  }

  res.status(201).json({ token: signToken(user), user: publicUser(user) });
}));

router.post("/login", loginLimit, asyncHandler(async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }
  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ error: "Invalid email or password." });

  if (!user.passwordHash) {
    return res.status(401).json({ error: "This account uses Google. Choose Continue with Google instead." });
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: "Invalid email or password." });
  loginLimit.reset(req.rateLimitKey);

  res.json({ token: signToken(user), user: publicUser(user) });
}));

// Password tries when connecting Google to an existing account.
const linkLimit = createLimiter({ windowMs: 15 * 60 * 1000, max: 10 });

// Sign up or log in with Google. Emails aren't verified at sign-up, so someone
// else may have registered this address first: an account that has a password is
// only connected to Google once that password is given.
router.post("/google", asyncHandler(async (req, res) => {
  const google = await verifyGoogleToken(req.body.credential);
  if (!google) return res.status(401).json({ error: "Google sign-in didn't work. Please try again." });
  const { googleId, email, name } = google;

  let user = await User.findOne({ googleId });
  if (!user) {
    user = await User.findOne({ email });
    if (!user) {
      try {
        user = await User.create({ name, email, googleId });
      } catch (err) {
        // Two requests at the same moment: the unique index catches the second.
        if (err.code === 11000) return res.status(409).json({ error: DUPLICATE_EMAIL });
        throw err;
      }
    } else if (user.googleId) {
      return res.status(409).json({ error: DUPLICATE_EMAIL });
    } else {
      const password = String(req.body.password || "");
      if (!password) {
        return res.status(409).json({ code: "password_needed", email, error: "Enter your FoundEX password to connect Google." });
      }
      if (!linkLimit.hit(googleId).allowed) {
        return res.status(429).json({ error: "Too many attempts. Please wait 15 minutes and try again." });
      }
      if (!(await bcrypt.compare(password, user.passwordHash))) {
        return res.status(401).json({ error: "That password isn't right." });
      }
      linkLimit.reset(googleId);
      user.googleId = googleId;
      await user.save();
    }
  }

  res.json({ token: signToken(user), user: publicUser(user) });
}));

module.exports = router;
