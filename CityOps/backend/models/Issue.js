const mongoose = require("mongoose");

const issueSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    location: { type: String, required: true },
    category: { type: String, required: true },
    image: { type: String },
    status: {
      type: String,
      enum: ["Pending", "In Progress", "Resolved"],
      default: "Pending"
    },
    // AI-generated insights (populated by AI service on report)
    aiCategory: { type: String },
    aiPriority: { type: String, enum: ["Low", "Medium", "High"] },
    aiSummary: { type: String },
    aiTags: [{ type: String }],
    aiEstimatedResponse: { type: String }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Issue", issueSchema);
