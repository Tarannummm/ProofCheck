
const { analyzeContent } = require("./analyzer");
const { analyzeWithAI } = require("./aiAnalyzer");

function getRiskLevel(score) {
  if (score >= 60) return "High";
  if (score >= 30) return "Medium";
  return "Low";
}

async function analyzeHybrid(type, content) {
  // First, run the original rule-based analyzer
  const ruleResult = analyzeContent(type, content);

  if (ruleResult.error) {
    return ruleResult;
  }

  // Then, run Gemini AI
  const aiResult = await analyzeWithAI(type, content);

  // If AI is unavailable, use the original rule-based result
  if (!aiResult) {
    return {
      ...ruleResult,
      category: "Unknown",
      aiRiskLevel: "Unknown",
      aiExplanation: "AI analysis is temporarily unavailable.",
      aiAvailable: false,
    };
  }

  // Check whether Gemini returned a valid risk level
  const validLevels = ["Low", "Medium", "High"];
  const validRisk = validLevels.includes(aiResult.riskLevel);

  // Convert AI risk into a minimum score
  const aiMinimumScore = {
    Low: 0,
    Medium: 30,
    High: 60,
  };

  const score = validRisk
    ? Math.max(ruleResult.score, aiMinimumScore[aiResult.riskLevel])
    : ruleResult.score;

  const riskLevel = getRiskLevel(score);

  return {
    ...ruleResult,
    score,
    riskLevel,
    category: aiResult.category || "Unknown",
    aiRiskLevel: validRisk ? aiResult.riskLevel : "Unknown",
    aiExplanation: aiResult.explanation || "No explanation provided.",
    recommendation:
      score >= 60 && ruleResult.score < 60
        ? aiResult.recommendation || ruleResult.recommendation
        : ruleResult.score >= 60
          ? ruleResult.recommendation
          : aiResult.recommendation || ruleResult.recommendation,
    aiAvailable: true,
  };
}

module.exports = { analyzeHybrid };
