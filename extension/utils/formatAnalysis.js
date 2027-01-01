/**
 * ProofCheck Extension — Analysis Response Formatter
 *
 * Normalizes backend responses from POST /api/analyze and GET /api/history.
 * - Preserves rule-based findings (score, riskLevel, warnings, recommendation).
 * - Integrates real AI fields from Member 2's hybrid engine when present:
 *     category / categories, aiRiskLevel, aiExplanation, aiAvailable.
 * - Never fabricates fake AI explanations when AI fields are absent or unavailable.
 */
(function (global) {
  "use strict";

  var VALID_RISK_LEVELS = ["Low", "Medium", "High"];

  /**
   * Safely normalizes a numeric risk score into [0, 100].
   */
  function normalizeScore(rawScore) {
    var numeric = Number(rawScore);
    if (!Number.isFinite(numeric)) {
      return 0;
    }
    return Math.max(0, Math.min(100, Math.round(numeric)));
  }

  /**
   * Normalizes risk level to "Low", "Medium", or "High".
   */
  function normalizeRiskLevel(rawLevel, score) {
    if (typeof rawLevel === "string") {
      var trimmed = rawLevel.trim();
      var lower = trimmed.toLowerCase();
      if (lower === "high" || lower === "high risk") return "High";
      if (lower === "medium" || lower === "medium risk") return "Medium";
      if (lower === "low" || lower === "low risk") return "Low";
    }

    if (score >= 60) return "High";
    if (score >= 30) return "Medium";
    return "Low";
  }

  /**
   * Extracts clean category labels from either `categories` (array) or `category` (string).
   * Returns an empty array if only "Unknown" or missing.
   */
  function extractCategories(raw) {
    var list = [];

    if (Array.isArray(raw.categories)) {
      raw.categories.forEach(function (item) {
        if (typeof item === "string" && item.trim() && item.trim().toLowerCase() !== "unknown") {
          list.push(item.trim());
        }
      });
    } else if (typeof raw.category === "string") {
      var single = raw.category.trim();
      if (single && single.toLowerCase() !== "unknown") {
        list.push(single);
      }
    }

    return list;
  }

  /**
   * Normalizes a backend analysis payload into a consistent view model for the UI.
   */
  function formatAnalysisResult(raw) {
    if (!raw || typeof raw !== "object") {
      throw new Error("Invalid analysis payload returned by the backend.");
    }

    var score = normalizeScore(raw.score);
    var riskLevel = normalizeRiskLevel(raw.riskLevel, score);

    var warnings = Array.isArray(raw.warnings)
      ? raw.warnings.filter(function (w) {
          return typeof w === "string" && w.trim() !== "";
        })
      : [];

    var recommendation =
      typeof raw.recommendation === "string" && raw.recommendation.trim() !== ""
        ? raw.recommendation.trim()
        : "Verify the sender independently before clicking links or sharing sensitive information.";

    // Detect whether the backend returned real AI analysis fields
    var hasAiFields =
      typeof raw.aiAvailable === "boolean" ||
      typeof raw.aiExplanation === "string" ||
      typeof raw.category === "string" ||
      Array.isArray(raw.categories);

    var aiExplanationText =
      typeof raw.aiExplanation === "string" ? raw.aiExplanation.trim() : "";

    // AI is considered active only when the backend explicitly marks aiAvailable === true
    // (or provides an explanation when aiAvailable is omitted as a boolean)
    var aiAvailable =
      raw.aiAvailable === true ||
      (typeof raw.aiAvailable !== "boolean" && aiExplanationText.length > 0);

    var categories = extractCategories(raw);

    var aiRiskLevel =
      typeof raw.aiRiskLevel === "string" && VALID_RISK_LEVELS.indexOf(raw.aiRiskLevel.trim()) !== -1
        ? raw.aiRiskLevel.trim()
        : null;

    var aiStatusNote = "";
    if (!aiAvailable) {
      if (hasAiFields && aiExplanationText) {
        // Backend explicitly reported AI unavailable (e.g., "AI analysis is temporarily unavailable.")
        aiStatusNote = aiExplanationText;
      } else {
        aiStatusNote =
          "AI contextual explanation is not yet enabled on the connected backend. Showing rule-based analysis results only.";
      }
    }

    return {
      score: score,
      riskLevel: riskLevel,
      riskTone: riskLevel.toLowerCase(), // "low" | "medium" | "high"
      warnings: warnings,
      recommendation: recommendation,
      categories: categories,
      aiAvailable: aiAvailable,
      aiRiskLevel: aiRiskLevel,
      aiExplanation: aiAvailable ? aiExplanationText : "",
      aiStatusNote: aiStatusNote,
    };
  }

  /**
   * Formats an ISO date string into a readable local date/time.
   */
  function formatDate(isoString) {
    if (!isoString) return "Unknown date";
    var date = new Date(isoString);
    if (isNaN(date.getTime())) return "Unknown date";

    return date.toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  /**
   * Creates a short single-line preview snippet for long messages.
   */
  function truncateText(text, maxLength) {
    var limit = maxLength || 110;
    if (typeof text !== "string") return "";
    var cleaned = text.replace(/\s+/g, " ").trim();
    if (cleaned.length <= limit) return cleaned;
    return cleaned.slice(0, limit - 1) + "…";
  }

  global.ProofCheckFormatter = {
    formatAnalysisResult: formatAnalysisResult,
    formatDate: formatDate,
    truncateText: truncateText,
  };
})(window);
