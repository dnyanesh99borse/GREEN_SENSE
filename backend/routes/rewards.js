/* ═══════════════════════════════════════════
   GreenSense — Rewards Routes
   routes/rewards.js
═══════════════════════════════════════════ */
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { VOUCHERS } = require('../config/data');
const User = require('../models/User');

// Generate a random voucher code
const generateCode = () =>
  'GS-' + Math.random().toString(36).slice(2, 7).toUpperCase();

// ── GET /api/rewards ── List all vouchers
router.get('/', (req, res) => {
  res.json({ success: true, vouchers: VOUCHERS });
});

// ── POST /api/rewards/redeem ── Redeem a voucher
router.post('/redeem', protect, async (req, res) => {
  try {
    const { voucherId } = req.body;
    if (!voucherId) {
      return res.status(400).json({ success: false, message: 'Voucher ID is required' });
    }

    const voucher = VOUCHERS.find(v => v.id === voucherId);
    if (!voucher) {
      return res.status(404).json({ success: false, message: 'Voucher not found' });
    }

    const user = req.user;
    user.checkDailyReset();

    // Check daily goal
    if (user.dailyPoints < 10) {
      return res.status(403).json({
        success: false,
        message: `Earn 10 pts/day to unlock rewards. You have ${user.dailyPoints} today.`
      });
    }

    // Check total points
    if (user.totalPoints < voucher.pointsCost) {
      return res.status(400).json({
        success: false,
        message: `Not enough points. Need ${voucher.pointsCost}, you have ${user.totalPoints}.`
      });
    }

    // Deduct and record
    const code = generateCode();
    user.totalPoints -= voucher.pointsCost;
    user.rewardsRedeemed.push({
      voucherId: voucher.id,
      voucherCode: code,
      pointsSpent: voucher.pointsCost
    });
    await user.save();

    res.json({
      success: true,
      message: `${voucher.name} redeemed successfully!`,
      voucher: {
        name: voucher.name,
        icon: voucher.icon,
        code,
        validDays: voucher.validDays,
        pointsSpent: voucher.pointsCost
      },
      userStats: {
        totalPoints: user.totalPoints,
        dailyPoints: user.dailyPoints
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/rewards/history ── Redemption history
router.get('/history', protect, async (req, res) => {
  try {
    const user = req.user;
    res.json({
      success: true,
      history: user.rewardsRedeemed.slice(-20).reverse()
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
