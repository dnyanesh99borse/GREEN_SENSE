/* ═══════════════════════════════════════════
   GreenSense — Tasks Routes
   routes/tasks.js
═══════════════════════════════════════════ */
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { TASKS } = require('../config/data');
const User = require('../models/User');

// ── GET /api/tasks ── Get all tasks
router.get('/', (req, res) => {
  res.json({ success: true, tasks: Object.values(TASKS) });
});

// ── GET /api/tasks/roll ── Roll dice (authenticated)
router.get('/roll', protect, async (req, res) => {
  try {
    const user = req.user;
    user.checkDailyReset();
    user.totalRolls += 1;
    await user.save();

    const taskId = Math.floor(Math.random() * 6) + 1;
    const task = TASKS[taskId];

    // Check if already completed today
    const today = new Date().toDateString();
    const alreadyDone = user.tasksCompleted.some(t =>
      t.taskId === taskId && new Date(t.completedAt).toDateString() === today
    );

    res.json({
      success: true,
      task,
      alreadyCompleted: alreadyDone,
      userStats: {
        totalPoints: user.totalPoints,
        dailyPoints: user.dailyPoints,
        totalRolls: user.totalRolls
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── POST /api/tasks/:id/complete ── Mark task complete
router.post('/:id/complete', protect, async (req, res) => {
  try {
    const taskId = parseInt(req.params.id);
    if (!TASKS[taskId]) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const user = req.user;
    user.checkDailyReset();

    const task = TASKS[taskId];
    const today = new Date().toDateString();
    const alreadyDone = user.tasksCompleted.some(t =>
      t.taskId === taskId && new Date(t.completedAt).toDateString() === today
    );

    if (alreadyDone) {
      return res.status(400).json({ success: false, message: 'Task already completed today' });
    }

    // Award points
    user.totalPoints += task.points;
    user.dailyPoints += task.points;
    user.tasksCompleted.push({ taskId, pointsEarned: task.points });
    await user.save();

    res.json({
      success: true,
      message: `Task completed! +${task.points} Green Points earned.`,
      pointsEarned: task.points,
      userStats: {
        totalPoints: user.totalPoints,
        dailyPoints: user.dailyPoints,
        goalMet: user.dailyPoints >= 10
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/tasks/history ── User's completed tasks
router.get('/history', protect, async (req, res) => {
  try {
    const user = req.user;
    res.json({
      success: true,
      history: user.tasksCompleted.slice(-20).reverse()
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
