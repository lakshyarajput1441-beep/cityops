const express = require("express");
const router = express.Router();
const { preview } = require("../controllers/aiController");

// POST /api/ai/preview – get AI analysis without saving (for report form live preview)
router.post("/preview", preview);

module.exports = router;
