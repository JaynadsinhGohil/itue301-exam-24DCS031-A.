const bcrypt = require("bcrypt");
const express = require("express");
const jwt = require("jsonwebtoken");
const NodeCache = require("node-cache");
const User = require("../models/User");
const authGuard = require("../middleware/authGuard");
const authEvents = require("../events/authEvents");

const router = express.Router();
const profileCache = new NodeCache({ stdTTL: 60, checkperiod: 120 });
const saltRounds = 12;

function issueToken(user) {
  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1h" },
  );
}

function publicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name || "",
    phone: user.phone || "",
    email: user.email,
    role: user.role,
  };
}

router.post("/register", async (req, res, next) => {
  try {
    const { name, phone, email, password } = req.body || {};

    if (
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      typeof password !== "string" ||
      password.length < 8
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid email and a password of at least 8 characters",
      });
    }

    const passwordHash = await bcrypt.hash(password, saltRounds);
    const user = await User.create({
      name: typeof name === "string" ? name.trim() : "",
      phone: typeof phone === "string" ? phone.trim() : "",
      email: email.trim().toLowerCase(),
      passwordHash,
      role: "customer",
    });

    authEvents.emit("user:registered", user._id.toString());

    return res.status(201).json({
      success: true,
      token: issueToken(user),
      user: publicUser(user),
    });
  } catch (error) {
    return next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
      "+passwordHash",
    );
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    authEvents.emit("user:logged-in", user._id.toString());
    return res.status(200).json({
      success: true,
      token: issueToken(user),
      user: publicUser(user),
    });
  } catch (error) {
    return next(error);
  }
});

router.get("/me", authGuard, async (req, res, next) => {
  try {
    const cacheKey = `profile:${req.user.id}`;
    const cachedProfile = profileCache.get(cacheKey);
    if (cachedProfile) {
      return res.status(200).json({ success: true, user: cachedProfile, cached: true });
    }

    const user = await User.findById(req.user.id).select("name phone email role");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const profile = publicUser(user);
    profileCache.set(cacheKey, profile);
    return res.status(200).json({ success: true, user: profile, cached: false });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
