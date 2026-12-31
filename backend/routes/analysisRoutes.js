
const express = require("express");
const router = express.Router();

// Import the hybrid AI analysis engine and MongoDB model
const { analyzeHybrid } = require("../analysis/hybridAnalyzer");
const Analysis = require("../models/Analysis");

// POST /api/analyze
router.post("/analyze", async (req, res) => {
  try {
    const { type, content } = req.body || {};

    // 1. Validate analysis type
    if (type !== "text" && type !== "url") {
      return res.status(400).json({
        error: "Invalid type. Use 'text' or 'url'.",
      });
    }

    // 2. Validate content
    if (typeof content !== "string" || content.trim() === "") {
      return res.status(400).json({
        error: "Content must be a non-empty string.",
      });
    }

    // 3. Run the hybrid AI analyzer
    const result = await analyzeHybrid(type, content.trim());

    if (result.error) {
      return res.status(400).json(result);
    }

    // 4. Save the complete analysis to MongoDB
    try {
      await Analysis.create({
        type,
        content: content.trim(),
        score: result.score,
        riskLevel: result.riskLevel,
        warnings: result.warnings,
        recommendation: result.recommendation,

        // AI analysis results
        category: result.category,
        aiRiskLevel: result.aiRiskLevel,
        aiExplanation: result.aiExplanation,
        aiAvailable: result.aiAvailable,
      });
    } catch (dbError) {
      console.error(
        "Failed to save analysis to MongoDB:",
        dbError.message
      );
    }

    // 5. Return analysis results to the frontend
    return res.status(200).json(result);

  } catch (error) {
    console.error("Error in POST /api/analyze:", error);

    return res.status(500).json({
      error: "Internal server error while analyzing content.",
    });
  }
});

module.exports = router;
