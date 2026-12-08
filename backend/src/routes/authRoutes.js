const bcrypt = require("bcrypt");
const express = require("express");
const jwt = require("jsonwebtoken");
const NodeCache = require("node-cache");
const User = require("../models/User");
const requireAuth = require("../middleware/requireAuth");
const authEvents = require("../events/authEvents");

const router = express.Router();
const profileCache = new NodeCache({ stdTTL: 60, checkperiod: 120 });
const saltRounds = 12;

function issueToken(userId) {
  return jwt.sign({}, process.env.JWT_SECRET, {
    subject: userId.toString(),
    expiresIn: "1h",
  });
}

function publicUser(user) {
  return { id: user._id.toString(), email: user.email };
}

router.post("/register", async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      typeof password !== "string" ||
      password.length < 8
    ) {
      return res.status(400).json({
        message: "Enter a valid email and a password of at least 8 characters",
      });
    }

    const passwordHash = await bcrypt.hash(password, saltRounds);
    const user = await User.create({ email: email.trim(), passwordHash });
    authEvents.emit("user:registered", user._id.toString());

    return res.status(201).json({
      token: issueToken(user._id),
      user: publicUser(user),
    });
  } catch (error) {
    return next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
      "+passwordHash",
    );
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    authEvents.emit("user:logged-in", user._id.toString());
    return res.json({ token: issueToken(user._id), user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
});

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const cacheKey = `profile:${req.userId}`;
    const cachedProfile = profileCache.get(cacheKey);
    if (cachedProfile) {
      return res.json({ user: cachedProfile, cached: true });
    }

    const user = await User.findById(req.userId).select("email");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const profile = publicUser(user);
    profileCache.set(cacheKey, profile);
    return res.json({ user: profile, cached: false });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
