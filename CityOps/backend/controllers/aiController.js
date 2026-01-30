const Issue = require("../models/Issue");
const {
  analyzeIssuePreview,
  getSuggestedResponse,
  findSimilarIssues
} = require("../services/aiService");

/**
 * POST /api/ai/preview
 * Body: { title, description, category? }
 * Returns AI analysis without saving (for live preview on report form).
 */
exports.preview = (req, res) => {
  try {
    const { title, description, category } = req.body;
    const text = `${title || ""} ${description || ""}`.trim();
    if (!text) {
      return res.status(400).json({ message: "Title or description required for AI preview." });
    }
    const result = analyzeIssuePreview({ title: title || "", description: description || "", category: category || "Other" });
    res.json(result);
  } catch (err) {
    console.error("AI preview error:", err);
    res.status(500).json({ message: "AI preview failed." });
  }
};

/**
 * GET /api/issues/:id/similar
 * Returns list of similar issues (by keyword overlap).
 */
exports.similarIssues = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) {
      return res.status(404).json({ message: "Issue not found." });
    }
    const allIssues = await Issue.find({ _id: { $ne: issue._id } })
      .select("_id title description")
      .limit(100)
      .lean();
    const text = `${issue.title || ""} ${issue.description || ""}`;
    const similar = findSimilarIssues(text, allIssues, 5);
    res.json({ similar });
  } catch (err) {
    console.error("Similar issues error:", err);
    res.status(500).json({ message: "Failed to find similar issues." });
  }
};

/**
 * GET /api/issues/:id/ai-response
 * Returns a suggested response text for admin (e.g. to copy into reply).
 */
exports.suggestedResponse = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id).lean();
    if (!issue) {
      return res.status(404).json({ message: "Issue not found." });
    }
    const text = getSuggestedResponse(issue, issue._id);
    res.json({ suggestedResponse: text });
  } catch (err) {
    console.error("Suggested response error:", err);
    res.status(500).json({ message: "Failed to generate response." });
  }
};
