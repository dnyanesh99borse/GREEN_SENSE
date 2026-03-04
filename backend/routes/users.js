/* ═══════════════════════════════════════════
   GreenSense — Users Routes
   routes/users.js
═══════════════════════════════════════════ */
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const User = require('../models/User');

// ── GET /api/users/profile ── Get full profile
router.get('/profile', protect, async (req, res) => {
  try {
    const user = req.user;
    user.checkDailyReset();
    await user.save();

    res.json({
      success: true,
      profile: {
        id: user._id,
        name: user.name,
        email: user.email,
        totalPoints: user.totalPoints,
        dailyPoints: user.dailyPoints,
        goalMet: user.dailyPoints >= 10,
        totalRolls: user.totalRolls,
        tasksCompletedTotal: user.tasksCompleted.length,
        rewardsRedeemedTotal: user.rewardsRedeemed.length,
        memberSince: user.createdAt
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── PUT /api/users/profile ── Update name
router.put('/profile', protect, async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || name.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Name cannot be empty' });
    }

    const user = req.user;
    user.name = name.trim();
    await user.save();

    res.json({ success: true, message: 'Profile updated', user: { name: user.name } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/users/stats ── Platform-wide stats (public)
router.get('/stats', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const allUsers = await User.find({}, 'tasksCompleted totalPoints rewardsRedeemed');
    const totalTasks = allUsers.reduce((sum, u) => sum + u.tasksCompleted.length, 0);
    const totalPts = allUsers.reduce((sum, u) => sum + u.totalPoints, 0);
    const totalRedemptions = allUsers.reduce((sum, u) => sum + u.rewardsRedeemed.length, 0);

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalTasksCompleted: totalTasks,
        totalPointsEarned: totalPts,
        totalRedemptions
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
