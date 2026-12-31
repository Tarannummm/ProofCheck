/**
 * ProofCheck Web Frontend — Analysis Formatter Utility (Member 1)
 *
 * Normalizes backend responses from POST /api/analyze and GET /api/history
 * so results.html and history.html display both rule-based and AI fields consistently
 * without ever fabricating AI explanations when unavailable.
 */
(function (global) {
  "use strict";

  var VALID_RISK_LEVELS = ["Low", "Medium", "High"];

  function normalizeScore(rawScore) {
    var numeric = Number(rawScore);
    if (!Number.isFinite(numeric)) {
      return 0;
    }
    return Math.max(0, Math.min(100, Math.round(numeric)));
  }

  function normalizeRiskLevel(rawLevel, score) {
    if (typeof rawLevel === "string") {
      var lower = rawLevel.trim().toLowerCase();
      if (lower === "high" || lower === "high risk") return "High";
      if (lower === "medium" || lower === "medium risk") return "Medium";
      if (lower === "low" || lower === "low risk") return "Low";
    }

    if (score >= 60) return "High";
    if (score >= 30) return "Medium";
    return "Low";
  }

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

  function formatAnalysisResult(raw) {
    if (!raw || typeof raw !== "object") {
      throw new Error("Invalid analysis data received.");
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
        : "Check the source carefully before taking any action.";

    var hasAiFields =
      typeof raw.aiAvailable === "boolean" ||
      typeof raw.aiExplanation === "string" ||
      typeof raw.category === "string" ||
      Array.isArray(raw.categories);

    var aiExplanationText =
      typeof raw.aiExplanation === "string" ? raw.aiExplanation.trim() : "";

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
        aiStatusNote = aiExplanationText;
      } else {
        aiStatusNote =
          "AI contextual explanation is not yet available for this result. Showing rule-based findings only.";
      }
    }

    return {
      score: score,
      riskLevel: riskLevel,
      riskTone: riskLevel.toLowerCase(),
      warnings: warnings,
      recommendation: recommendation,
      categories: categories,
      aiAvailable: aiAvailable,
      aiRiskLevel: aiRiskLevel,
      aiExplanation: aiAvailable ? aiExplanationText : "",
      aiStatusNote: aiStatusNote,
    };
  }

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

  function truncateText(text, maxLength) {
    var limit = maxLength || 140;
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
