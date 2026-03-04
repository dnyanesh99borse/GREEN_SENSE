/* ═══════════════════════════════════════════
   GreenSense — Main Server
   server.js
═══════════════════════════════════════════ */

const express = require("express");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/auth");

const app = express();

/* ═══ MIDDLEWARE ═══ */
app.use(cors());
app.use(express.json());

/* ═══ HEALTH CHECK ROUTE ═══ */
app.get("/", (req, res) => {
  res.json({ message: "GreenSense API running 🚀" });
});

/* ═══ ROUTES ═══ */
app.use("/api/auth", authRoutes);

/* ═══ GLOBAL ERROR HANDLER (Safety) ═══ */
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: "Something went wrong"
  });
});

/* ═══ START SERVER ═══ */
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});