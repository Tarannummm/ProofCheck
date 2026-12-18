// Load environment variables from the .env file
require("dotenv").config();

const express = require("express");
const cors = require("cors");

// Import database connection and routes
const connectDatabase = require("./config/database");
const analysisRoutes = require("./routes/analysisRoutes");
const historyRoutes = require("./routes/historyRoutes");

// Create the Express application
const app = express();

// Use the PORT from .env, or default to 5000 if not set
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());         // Allows the frontend to communicate with this backend
app.use(express.json()); // Allows the server to read JSON data sent in requests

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

// API routes
app.use("/api", analysisRoutes);
app.use("/api", historyRoutes);

// Connect to MongoDB first, then start the server
async function startServer() {
  await connectDatabase();

  app.listen(PORT, () => {
    console.log(`ProofCheck server is running on http://localhost:${PORT}`);
  });
}

startServer();