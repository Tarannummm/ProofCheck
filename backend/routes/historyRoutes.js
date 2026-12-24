const express = require("express");
const router = express.Router();

// Import our MongoDB Analysis model
const Analysis = require("../models/Analysis");

// GET /api/history
// Retrieves previously saved analysis records (newest first)
router.get("/history", async (req, res) => {
  try {
    const records = await Analysis.find()
      .sort({ createdAt: -1 }) // Newest records first
      .limit(50)               // Return up to the latest 50 records
      .select("-__v");         // Hide MongoDB's internal version field

    return res.status(200).json(records);
  } catch (error) {
    console.error("Error in GET /api/history:", error.message);
    return res.status(500).json({
      error: "Failed to retrieve analysis history.",
    });
  }
});

module.exports = router;