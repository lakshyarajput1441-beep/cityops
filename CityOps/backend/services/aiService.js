/**
 * AI Service for Civic Issue Analysis
 *
 * Rule-based + keyword approach (no external API key required):
 * - Category suggestion, priority, summary
 * - Suggested tags, estimated response time
 * - Suggested response template for admin
 * - Similar-issues detection by keyword overlap
 *
 * Can be extended with OpenAI by checking process.env.OPENAI_API_KEY.
 */

const CATEGORIES = ["Road", "Garbage", "Water", "Electricity", "Other"];

const CATEGORY_KEYWORDS = {
  Road: ["road", "pothole", "street", "sidewalk", "asphalt", "crack", "traffic", "lane", "sign", "light", "crosswalk", "speed bump"],
  Garbage: ["garbage", "trash", "waste", "bin", "dump", "litter", "rubbish", "cleanup", "collection", "overflow", "stink", "debris"],
  Water: ["water", "leak", "pipe", "drain", "flood", "sewage", "tap", "supply", "sewer", "blocked", "overflow", "puddle"],
  Electricity: ["electricity", "power", "outage", "pole", "wire", "streetlight", "light", "flicker", "transformer", "cable", "blackout"],
  Other: []
};

const HIGH_PRIORITY_KEYWORDS = ["urgent", "emergency", "danger", "critical", "immediate", "hazard", "unsafe", "flood", "fire", "injury", "accident", "blocking"];
const LOW_PRIORITY_KEYWORDS = ["minor", "small", "cosmetic", "slight", "when possible", "low priority"];

/**
 * Full analysis: category, priority, summary, tags, estimated response time.
 * Used on report (save to issue) and for live preview.
 */
function analyzeIssue(issue) {
  const text = `${(issue.title || "")} ${(issue.description || "")}`.toLowerCase();
  const userCategory = issue.category || "Other";

  let suggestedCategory = userCategory;
  if (userCategory === "Other" || !userCategory) {
    suggestedCategory = inferCategory(text);
  } else {
    const inferred = inferCategory(text);
    if (inferred !== "Other") suggestedCategory = inferred;
  }

  const priority = inferPriority(text);
  const summary = generateSummary(issue.title, issue.description, suggestedCategory, priority);
  const tags = suggestTags(text, suggestedCategory);
  const estimatedResponseTime = estimateResponseTime(priority);

  return {
    category: suggestedCategory,
    priority,
    summary,
    tags,
    estimatedResponseTime
  };
}

/**
 * Preview-only: same as analyzeIssue, for GET/POST preview without saving.
 */
function analyzeIssuePreview(issue) {
  return analyzeIssue(issue);
}

/**
 * Suggest tags/keywords from text and category.
 */
function suggestTags(text, category) {
  const tags = new Set();
  // Add category as tag
  if (category && category !== "Other") tags.add(category.toLowerCase());

  // Add matched keywords from all categories (max 5)
  for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (cat === "Other") continue;
    for (const kw of keywords) {
      if (text.includes(kw) && tags.size < 6) tags.add(kw);
    }
  }

  // Common civic terms
  const civic = ["repair", "broken", "damage", "fix", "report", "complaint", "safety"];
  for (const w of civic) {
    if (text.includes(w) && tags.size < 8) tags.add(w);
  }

  return Array.from(tags).slice(0, 8);
}

/**
 * Estimated response time based on priority (for display).
 */
function estimateResponseTime(priority) {
  switch (priority) {
    case "High": return "Within 24 hours";
    case "Low": return "Within a week";
    default: return "Within 2-3 days";
  }
}

/**
 * Generate a short suggested response for admin (e.g. for email/reply).
 */
function getSuggestedResponse(issue, issueId) {
  const ref = issueId ? ` Reference #${String(issueId).slice(-6)}.` : "";
  return `Thank you for reporting this ${(issue.category || "civic")} issue. We have logged it and assigned ${issue.aiPriority || "medium"} priority. Our team will look into it${ref}`;
}

/**
 * Find similar issues by keyword overlap (returns array of { id, title, score }).
 * issuesArray: list of { _id, title, description }.
 */
function findSimilarIssues(issueText, issuesArray, limit = 5) {
  const text = (issueText || "").toLowerCase();
  const words = text.split(/\s+/).filter(w => w.length > 2);
  const wordSet = new Set(words);

  const scored = issuesArray
    .filter(i => i.title || i.description)
    .map(i => {
      const other = `${(i.title || "")} ${(i.description || "")}`.toLowerCase();
      const otherWords = other.split(/\s+/).filter(w => w.length > 2);
      let matches = 0;
      for (const w of otherWords) {
        if (wordSet.has(w)) matches++;
      }
      const score = wordSet.size > 0 ? matches / Math.max(wordSet.size, otherWords.length) : 0;
      return { id: i._id, title: i.title, score };
    })
    .filter(s => s.score > 0.15)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return scored;
}

function inferCategory(text) {
  let bestCategory = "Other";
  let bestScore = 0;
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (category === "Other") continue;
    let score = 0;
    for (const kw of keywords) {
      if (text.includes(kw)) score++;
    }
    if (score > bestScore) {
      bestScore = score;
      bestCategory = category;
    }
  }
  return bestCategory;
}

function inferPriority(text) {
  for (const kw of HIGH_PRIORITY_KEYWORDS) {
    if (text.includes(kw)) return "High";
  }
  for (const kw of LOW_PRIORITY_KEYWORDS) {
    if (text.includes(kw)) return "Low";
  }
  return "Medium";
}

function generateSummary(title, description, category, priority) {
  const parts = [];
  if (title) parts.push(title.trim());
  const desc = (description || "").trim();
  if (desc) {
    const firstSentence = desc.split(/[.!?]/)[0]?.trim() || desc.slice(0, 80);
    if (firstSentence && firstSentence !== title) parts.push(firstSentence);
  }
  let summary = parts.join(": ").slice(0, 120);
  if (summary.length < (parts.join(": ").length)) summary += "...";
  return summary || `${category} issue - ${priority} priority`;
}

module.exports = {
  analyzeIssue,
  analyzeIssuePreview,
  suggestTags,
  estimateResponseTime,
  getSuggestedResponse,
  findSimilarIssues
};
