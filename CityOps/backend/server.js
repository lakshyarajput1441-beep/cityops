const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

dotenv.config();
connectDB();

const app = express();

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

app.use(cors());
app.use(express.json());

// Serve uploaded images
app.use("/uploads", express.static(uploadsDir));

// Serve frontend static files (HTML, CSS, JS) from frontend folder
app.use(express.static(path.join(__dirname, "..", "frontend")));

// Health check – frontend can ping this to verify backend + MongoDB connection
app.get("/api/health", (req, res) => {
  const mongoose = require("mongoose");
  const dbConnected = mongoose.connection.readyState === 1;
  res.json({
    ok: true,
    message: "CityOps API is running",
    mongodb: dbConnected ? "connected" : "disconnected"
  });
});

// API routes
app.use("/api/issues", require("./routes/issueRoutes"));
app.use("/api/ai", require("./routes/aiRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
