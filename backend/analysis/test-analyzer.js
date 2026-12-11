const { analyzeContent } = require("./analyzer");

const tests = [
  ["text", "Hello, are we meeting at 5 pm today?"],
  ["text", "URGENT! Send your OTP immediately to claim your lottery prize"],
  ["text", "Winner! Pay a processing fee at http://free-prize.com now"],
  ["url", "https://www.google.com"],
  ["url", "http://192.168.1.1/login/verify-account"],
  ["url", "not a url"],
  ["text", ""],
  ["image", "hello"]
];

for (const [type, content] of tests) {
  console.log("INPUT :", type, "|", content);
  console.log(analyzeContent(type, content));
  console.log("-----------------------");
}