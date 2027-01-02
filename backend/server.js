// Load environment variables from the .env file
require("dotenv").config();

const express = require("express");
const cors = require("cors");

// Import database connection, middleware and routes
const connectDatabase = require("./config/database");
const validateAnalyzeRequest = require("./middleware/validateAnalyze");
const analysisRoutes = require("./routes/analysisRoutes");
const historyRoutes = require("./routes/historyRoutes");

// Create the Express application
const app = express();

// Use the PORT from .env, or default to 5000 if not set
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());                          // Allows the frontend to communicate with this backend
app.use(express.json({ limit: "20kb" })); // Reads JSON data (rejects very large requests)

// Basic root route
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to the ProofCheck Backend API",
  });
});

// Health-check endpoint to verify the server is running
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "ProofCheck backend server is running",
  });
});

// Reject content that is too long before it reaches the analysis route
app.post("/api/analyze", validateAnalyzeRequest);

// API routes
app.use("/api", analysisRoutes);
app.use("/api", historyRoutes);

// Unknown routes
app.use((req, res) => {
  res.status(404).json({ error: "Route not found." });
});

// Error handler (invalid JSON, request too large, unexpected errors)
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON in request body." });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ error: "Request body is too large." });
  }
  console.error("Unexpected server error:", err.message);
  return res.status(500).json({ error: "Internal server error." });
});

// Connect to MongoDB first, then start the server
async function startServer() {
  await connectDatabase();

  app.listen(PORT, () => {
    console.log(`ProofCheck server is running on http://localhost:${PORT}`);
  });
}

startServer();