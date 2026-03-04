/* ═══════════════════════════════════════════
   GreenSense — Authentication Routes
   routes/auth.js
═══════════════════════════════════════════ */

const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const router = express.Router();
const User = require("../models/User");
require("dotenv").config();

/* ═══ JWT VERIFY MIDDLEWARE ═══ */
function verifyToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  if (!authHeader) {
    return res.status(401).json({ success: false, message: "No token provided" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: "Invalid token" });
  }
}

/* ═══════════════════════════════
   REGISTER
═══════════════════════════════ */
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    const existingUser = await User.findUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const userId = await User.createUser(name, email, hashedPassword);

    const token = jwt.sign(
      { id: userId },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      success: true,
      token,
      user: {
        id: userId,
        name,
        totalPoints: 0,
        dailyPoints: 0
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Registration failed"
    });
  }
});

/* ═══════════════════════════════
   LOGIN
═══════════════════════════════ */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findUserByEmail(email);

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "User not found"
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Incorrect password"
      });
    }

    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.full_name,
        totalPoints: user.total_points || 0,
        dailyPoints: user.daily_points || 0
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Login failed"
    });
  }
});

/* ═══════════════════════════════
   GET CURRENT USER (Session Restore)
═══════════════════════════════ */
router.get("/me", verifyToken, async (req, res) => {
  try {
    const user = await User.findUserById(req.user.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found"
      });
    }

    res.json({
      success: true,
      user: {
        id: user.id,
        name: user.full_name,
        totalPoints: user.total_points || 0,
        dailyPoints: user.daily_points || 0
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false
    });
  }
});

module.exports = router;