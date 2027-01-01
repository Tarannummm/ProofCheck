
const mongoose = require("mongoose");

// Define the structure of an analysis record stored in MongoDB
const analysisSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ["text", "url"],
    required: true,
  },
  content: {
    type: String,
    required: true,
    trim: true,
  },
  score: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
  },
  riskLevel: {
    type: String,
    enum: ["Low", "Medium", "High"],
    required: true,
  },
  warnings: {
    type: [String],
    default: [],
  },
  recommendation: {
    type: String,
    required: true,
  },

  // AI analysis fields
  category: {
    type: String,
    default: "Unknown",
  },
  aiRiskLevel: {
    type: String,
    enum: ["Low", "Medium", "High", "Unknown"],
    default: "Unknown",
  },
  aiExplanation: {
    type: String,
    default: "",
  },
  aiAvailable: {
    type: Boolean,
    default: false,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Create and export the Analysis model
const Analysis = mongoose.model("Analysis", analysisSchema);

module.exports = Analysis;
