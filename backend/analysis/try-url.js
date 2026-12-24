const { analyzeContent } = require("./analyzer");

// Change this URL to test any website.
// It must start with http:// or https://
const url = "http://192.168.1.1/login";

const result = analyzeContent("url", url);

console.log("URL     :", url);
console.log("Result  :", result);