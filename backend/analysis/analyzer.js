// backend/analysis/analyzer.js
// ProofCheck analysis engine (Member 2)
// Rule-based and educational only. It does NOT prove a message is safe or fake.

const TEXT_RULES = [
  { points: 20, pattern: /urgent|immediately|act now|limited time/i,
    warning: "Urgent language detected" },
  { points: 25, pattern: /password|otp|\bpin\b|verify your account/i,
    warning: "Sensitive information requested" },
  { points: 20, pattern: /winner|prize|lottery|free gift/i,
    warning: "Unrealistic prize or reward language detected" },
  { points: 20, pattern: /send money|bank transfer|processing fee/i,
    warning: "Money or payment request detected" },
  { points: 15, pattern: /https?:\/\/|www\./i,
    warning: "The message contains a website link" }
];

const SUSPICIOUS_URL_WORDS = /login|verify|account|reward|claim|free-gift/i;
const IP_ADDRESS = /^\d{1,3}(\.\d{1,3}){3}$/;

function getRiskLevel(score) {
  if (score >= 60) return "High";
  if (score >= 30) return "Medium";
  return "Low";
}

function getRecommendation(riskLevel) {
  if (riskLevel === "High") {
    return "Be very careful. Do not click suspicious links or share personal information.";
  }
  if (riskLevel === "Medium") {
    return "Check the source carefully before taking any action.";
  }
  return "Few common warning signs were detected. Still verify the source independently.";
}

function analyzeText(content) {
  let score = 0;
  const warnings = [];
  for (const rule of TEXT_RULES) {
    if (rule.pattern.test(content)) {
      score += rule.points;
      warnings.push(rule.warning);
    }
  }
  return { score, warnings };
}

function analyzeUrl(content) {
  let url;
  try {
    url = new URL(content);
  } catch (error) {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;

  let score = 0;
  const warnings = [];

  if (url.protocol === "http:") {
    score += 20;
    warnings.push("The URL does not use HTTPS");
  }
  if (IP_ADDRESS.test(url.hostname)) {
    score += 25;
    warnings.push("The URL uses an IP address instead of a domain name");
  }
  if (SUSPICIOUS_URL_WORDS.test(url.href)) {
    score += 20;
    warnings.push("The URL contains words commonly used in suspicious links");
  }
  if (url.href.length > 100) {
    score += 10;
    warnings.push("The URL is unusually long");
  }
  return { score, warnings };
}

function analyzeContent(type, content) {
  if (type !== "text" && type !== "url") {
    return { error: "Invalid type. Use 'text' or 'url'." };
  }
  if (typeof content !== "string" || content.trim() === "") {
    return { error: "Content must be a non-empty string." };
  }

  const cleaned = content.trim();
  const result = type === "url" ? analyzeUrl(cleaned) : analyzeText(cleaned);

  if (result === null) {
    return { error: "Please enter a valid http or https URL." };
  }

  const score = Math.min(result.score, 100);
  const riskLevel = getRiskLevel(score);

  return {
    score: score,
    riskLevel: riskLevel,
    warnings: result.warnings,
    recommendation: getRecommendation(riskLevel)
  };
}

module.exports = { analyzeContent };