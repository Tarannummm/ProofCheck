const express = require("express");
const router = express.Router();

// Import Member 2's analysis function
const { analyzeContent } = require("../analysis/analyzer");

// POST /api/analyze
// Receives { type, content }, validates it, runs the analysis engine, and returns JSON
router.post("/analyze", (req, res) => {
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

    // 3. Run Member 2's analysis engine
    const result = analyzeContent(type, content);

    // 4. Handle validation errors returned by the analyzer (for example, an invalid URL)
    if (result.error) {
      return res.status(400).json(result);
    }

    // 5. Return the agreed JSON response format
    return res.status(200).json(result);
  } catch (error) {
    console.error("Error in POST /api/analyze:", error);
    return res.status(500).json({
      error: "Internal server error while analyzing content.",
    });
  }
});

module.exports = router;