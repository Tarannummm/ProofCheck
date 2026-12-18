// backend/analysis/check-frontend-format.js
// Checks that the analyzer output works as JSON and can be shown on the Results page.
// Run with:  node backend\analysis\check-frontend-format.js
const { analyzeContent } = require("./analyzer");

// This is what Member 1 will do on the Results page: add " Risk" to riskLevel.
function levelLabel(riskLevel) {
  return riskLevel + " Risk"; // "High" -> "High Risk"
}

const samples = [
  ["text", "Hello, are we meeting at 5 pm today?"],
  ["text", "Congratulations winner. You won a free gift. Pay the processing fee to receive your prize."],
  ["url", "http://192.168.1.1/login"]
];

let allOk = true;

for (const [type, content] of samples) {
  // The backend sends JSON, so simulate: object -> JSON text -> object
  const result = JSON.parse(JSON.stringify(analyzeContent(type, content)));

  const ok =
    typeof result.score === "number" &&
    result.score >= 0 && result.score <= 100 &&
    ["Low", "Medium", "High"].includes(result.riskLevel) &&
    Array.isArray(result.warnings) &&
    typeof result.recommendation === "string";

  console.log(ok ? "OK  " : "BAD ", type, "->", result.score + "/100,", levelLabel(result.riskLevel));
  if (!ok) allOk = false;
}

console.log(allOk ? "\nFormat is ready for the frontend." : "\nFormat problem found!");
if (!allOk) process.exit(1);