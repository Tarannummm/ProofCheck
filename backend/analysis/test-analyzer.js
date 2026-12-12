// backend/analysis/test-analyzer.js
// Run with:  node backend\analysis\test-analyzer.js
const { analyzeContent } = require("./analyzer");

let passed = 0;
let failed = 0;

// Each test: name, type, content, expected score, expected level
// (expectedScore = "error" means we expect an error object)
const tests = [
  ["Normal text message",              "text", "Hello, are we meeting at 5 pm today?", 0, "Low"],
  ["Urgent language",                  "text", "Your account will be blocked immediately", 20, "Low"],
  ["Asks for OTP / password",          "text", "Please send your OTP and password", 25, "Low"],
  ["Unrealistic prize",                "text", "You are the winner of a lottery prize", 20, "Low"],
  ["Asks for money",                   "text", "Pay the processing fee to receive it", 20, "Low"],
  ["Contains a website link",          "text", "Open www.example.com today", 15, "Low"],
  ["Scam message (many indicators)",   "text", "URGENT. Send your OTP and password to verify your account at http://bank-verify.com", 60, "High"],
  ["Prize + money (Medium)",           "text", "Congratulations winner. You won a free gift. Pay the processing fee to receive your prize.", 40, "Medium"],
  ["Uppercase text still detected",    "text", "URGENT!!!", 20, "Low"],
  ["Normal HTTPS URL",                 "url",  "https://www.google.com", 0, "Low"],
  ["HTTP URL",                         "url",  "http://example.com", 20, "Low"],
  ["URL with suspicious keywords",     "url",  "https://secure-login-verify.com/account", 20, "Low"],
  ["IP address URL (High)",            "url",  "http://192.168.1.1/login", 65, "High"],
  ["Very long URL (over 100 chars)",   "url",  "https://example.com/" + "a".repeat(100), 10, "Low"],
  ["Invalid URL (no http/https)",      "url",  "google.com", "error", null],
  ["Invalid URL (ftp)",                "url",  "ftp://files.example.com", "error", null],
  ["Empty text",                       "text", "", "error", null],
  ["Spaces only",                      "text", "     ", "error", null],
  ["Wrong type",                       "image", "hello", "error", null],
  ["Content is not a string",          "text", null, "error", null]
];

for (const [name, type, content, expectedScore, expectedLevel] of tests) {
  const result = analyzeContent(type, content);
  let ok;

  if (expectedScore === "error") {
    ok = typeof result.error === "string";
  } else {
    ok =
      result.score === expectedScore &&
      result.riskLevel === expectedLevel &&
      Array.isArray(result.warnings) &&
      typeof result.recommendation === "string";
  }

  if (ok) {
    passed++;
    console.log("PASS -", name);
  } else {
    failed++;
    console.log("FAIL -", name);
    console.log("   expected:", expectedScore, expectedLevel);
    console.log("   got     :", result);
  }
}

console.log("\n" + passed + " passed, " + failed + " failed, " + tests.length + " total");
if (failed > 0) process.exit(1);