const express = require("express");
const router = express.Router();
const { login } = require("../controllers/adminController");

// POST /api/admin/login - admin authentication (returns JWT)
router.post("/login", login);

module.exports = router;
