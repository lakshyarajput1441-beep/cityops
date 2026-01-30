const Issue = require("../models/Issue");
const { analyzeIssue } = require("../services/aiService");

/**
 * Report a new civic issue.
 * AI service analyzes description to suggest category, priority, and summary.
 */
exports.reportIssue = async (req, res) => {
  try {
    const { title, description, category, location } = req.body;
    if (!title || !description || !category || !location) {
      return res.status(400).json({ message: "Title, description, category, and location are required." });
    }

    // Run AI analysis on the issue (category suggestion, priority, summary)
    const aiResult = analyzeIssue({ title, description, category });

    const issue = await Issue.create({
      title,
      description,
      category,
      location,
      image: req.file ? req.file.filename : null,
      aiCategory: aiResult.category,
      aiPriority: aiResult.priority,
      aiSummary: aiResult.summary,
      aiTags: aiResult.tags || [],
      aiEstimatedResponse: aiResult.estimatedResponseTime || null
    });

    res.status(201).json(issue);
  } catch (err) {
    console.error("Report issue error:", err);
    res.status(500).json({ message: "Failed to create issue." });
  }
};

/**
 * Get all reported issues (for My Issues page and Admin dashboard).
 */
exports.getAllIssues = async (req, res) => {
  try {
    const issues = await Issue.find().sort({ createdAt: -1 });
    res.json(issues);
  } catch (err) {
    console.error("Get issues error:", err);
    res.status(500).json({ message: "Failed to fetch issues." });
  }
};

/**
 * Update issue status (admin only, protected by auth middleware).
 */
exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ["Pending", "In Progress", "Resolved"];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status." });
    }

    const issue = await Issue.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!issue) {
      return res.status(404).json({ message: "Issue not found." });
    }

    res.json(issue);
  } catch (err) {
    console.error("Update status error:", err);
    res.status(500).json({ message: "Failed to update status." });
  }
};
