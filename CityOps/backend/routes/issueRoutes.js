const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const {
  reportIssue,
  getAllIssues,
  updateStatus
} = require("../controllers/issueController");
const { similarIssues, suggestedResponse } = require("../controllers/aiController");
const { protectAdmin } = require("../middleware/auth");

// Ensure uploads directory exists (multer will create file; we create dir in server.js)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../uploads"));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + (file.originalname || "image").replace(/\s/g, "-"));
  }
});

const upload = multer({ storage });

// Public: report new issue, get all issues
router.post("/report", upload.single("image"), reportIssue);
router.get("/", getAllIssues);

// Public: AI – similar issues, suggested response
router.get("/:id/similar", similarIssues);
router.get("/:id/ai-response", suggestedResponse);

// Admin only: update issue status
router.put("/:id", protectAdmin, updateStatus);

module.exports = router;
