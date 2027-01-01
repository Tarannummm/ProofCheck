
const express = require("express");
const router = express.Router();

const { analyzeHybrid } = require("../analysis/hybridAnalyzer");
const Analysis = require("../models/Analysis");

// POST /api/analyze
router.post("/analyze", async (req, res) => {
  try {
    const { type, content } = req.body || {};

    if (type !== "text" && type !== "url") {
      return res.status(400).json({
        error: "Invalid type. Use 'text' or 'url'.",
      });
    }

    if (typeof content !== "string" || content.trim() === "") {
      return res.status(400).json({
        error: "Content must be a non-empty string.",
      });
    }

    const result = await analyzeHybrid(type, content.trim());

    if (result.error) {
      return res.status(400).json(result);
    }

    try {
      await Analysis.create({
        type,
        content: content.trim(),
        score: result.score,
        riskLevel: result.riskLevel,
        warnings: result.warnings,
        recommendation: result.recommendation,
        category: result.category,
        aiRiskLevel: result.aiRiskLevel,
        aiExplanation: result.aiExplanation,
        aiAvailable: result.aiAvailable,
      });

      return res.status(200).json({
        ...result,
        saved: true,
      });

    } catch (dbError) {
      console.error("Failed to save analysis:", dbError.message);

      return res.status(200).json({
        ...result,
        saved: false,
        saveWarning: "Analysis completed, but could not be saved to history.",
      });
    }

  } catch (error) {
    console.error("Error in POST /api/analyze:", error);

    return res.status(500).json({
      error: "Internal server error while analyzing content.",
    });
  }
});

module.exports = router;
