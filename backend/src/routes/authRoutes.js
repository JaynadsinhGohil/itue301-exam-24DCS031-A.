const bcrypt = require("bcrypt");
const express = require("express");
const jwt = require("jsonwebtoken");
const NodeCache = require("node-cache");
const Customer = require("../models/Customer");
const authGuard = require("../middleware/authGuard");
const authEvents = require("../events/authEvents");

const router = express.Router();
const profileCache = new NodeCache({ stdTTL: 60, checkperiod: 120 });
const saltRounds = 12;

function issueToken(customer) {
  return jwt.sign(
    { id: customer._id.toString(), role: customer.role },
    process.env.JWT_SECRET,
    { expiresIn: "1h" },
  );
}

function publicCustomer(customer) {
  return {
    id: customer._id.toString(),
    name: customer.name,
    email: customer.email,
    phone: customer.phone || "",
    role: customer.role,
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

    const hashedPassword = await bcrypt.hash(password, saltRounds);
    const customer = await Customer.create({
      name: typeof name === "string" ? name.trim() : undefined,
      phone: typeof phone === "string" ? phone.trim() : "",
      email: email.trim().toLowerCase(),
      password: hashedPassword,
      role: "customer",
    });

    authEvents.emit("user:registered", customer._id.toString());

    return res.status(201).json({
      success: true,
      token: issueToken(customer),
      user: publicCustomer(customer),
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

    const customer = await Customer.findOne({ email: email.trim().toLowerCase() }).select(
      "+password",
    );
    if (!customer || !(await bcrypt.compare(password, customer.password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    authEvents.emit("user:logged-in", customer._id.toString());
    return res.status(200).json({
      success: true,
      token: issueToken(customer),
      user: publicCustomer(customer),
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

    const customer = await Customer.findById(req.user.id).select("name phone email role");
    if (!customer) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const profile = publicCustomer(customer);
    profileCache.set(cacheKey, profile);
    return res.status(200).json({ success: true, user: profile, cached: false });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
