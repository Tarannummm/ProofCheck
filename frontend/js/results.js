
// Get submitted content
const input = sessionStorage.getItem("proofcheckInput");
const type = sessionStorage.getItem("proofcheckType");

// Get HTML elements
const scoreDisplay = document.getElementById("riskScore");
const levelDisplay = document.getElementById("riskLevel");
const warningList = document.getElementById("warningList");
const safeList = document.getElementById("safeList");
const recommendation = document.getElementById("recommendation");
const submittedContent = document.getElementById("submittedContent");
const riskBar = document.getElementById("riskBar");
const analysisType = document.getElementById("analysisType");

// Show submitted content
submittedContent.textContent = input || "No content submitted.";

analysisType.textContent =
    type === "url" ? "Website URL" : "Text Message";

// Store score and results
let score = 0;
let warnings = [];
let safeIndicators = [];

// Add warning signs
function addWarning(points, message) {
    score += points;
    warnings.push(message);
}

// Add indicators that were not detected
function addSafeIndicator(message) {
    safeIndicators.push(message);
}

// Analyze submitted content
if (input && type === "text") {

    const text = input.toLowerCase();

    // Urgent language
    if (/urgent|immediately|act now|limited time/.test(text)) {
        addWarning(20, "Urgent or pressuring language detected.");
    } else {
        addSafeIndicator("No common urgent or pressuring phrases detected.");
    }

    // Sensitive information
    if (/password|otp|pin|verify your account/.test(text)) {
        addWarning(25, "The message mentions sensitive account information.");
    } else {
        addSafeIndicator("No common password, OTP, or PIN-related phrases detected.");
    }

    // Unrealistic prizes
    if (/winner|prize|lottery|free gift/.test(text)) {
        addWarning(20, "Unrealistic prize or reward language detected.");
    } else {
        addSafeIndicator("No common prize or reward-related phrases detected.");
    }

    // Money requests
    if (/send money|bank transfer|processing fee/.test(text)) {
        addWarning(20, "The message requests money or payment.");
    } else {
        addSafeIndicator("No common money-request phrases detected.");
    }

    // Website links
    if (/https?:\/\/|www\./.test(text)) {
        addWarning(15, "The message contains a website link.");
    } else {
        addSafeIndicator("No website link detected in the message.");
    }

} else if (input && type === "url") {

    const url = new URL(input);

    // HTTPS check
    if (url.protocol === "http:") {
        addWarning(20, "The URL does not use HTTPS.");
    } else {
        addSafeIndicator("The URL uses HTTPS.");
    }

    // IP address check
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(url.hostname)) {
        addWarning(25, "The URL uses an IP address instead of a domain name.");
    } else {
        addSafeIndicator("The URL does not use an IP address as its hostname.");
    }

    // Suspicious keywords
    if (/login|verify|account|reward|claim|free-gift/.test(url.href.toLowerCase())) {
        addWarning(20, "The URL contains words commonly used in suspicious links.");
    } else {
        addSafeIndicator("No selected suspicious keywords detected in the URL.");
    }

    // URL length
    if (url.href.length > 100) {
        addWarning(10, "The URL is unusually long.");
    } else {
        addSafeIndicator("The URL is not unusually long.");
    }

}

// Limit score to 100
score = Math.min(score, 100);

// Handle missing input
if (!input || (type !== "text" && type !== "url")) {

    scoreDisplay.textContent = "N/A";
    levelDisplay.textContent = "No input found";
    warningList.textContent =
        "Please return to the Analyze page and submit content.";
    safeList.textContent = "No checks were performed.";
    recommendation.textContent =
        "Submit a message or URL to begin.";

    riskBar.style.width = "0%";

} else {

    // Display score
    scoreDisplay.textContent = score + "/100";

    riskBar.style.width = score + "%";

    // Determine risk level
    if (score >= 60) {

        levelDisplay.textContent = "High Risk";
        levelDisplay.className =
            "text-xl font-semibold mt-4 text-red-400";

        riskBar.className =
            "bg-red-500 h-3 rounded-full transition-all duration-500";

        recommendation.textContent =
            "Several warning signs were detected. Avoid clicking suspicious links or sharing personal information. Verify the sender through an official source.";

    } else if (score >= 30) {

        levelDisplay.textContent = "Medium Risk";
        levelDisplay.className =
            "text-xl font-semibold mt-4 text-yellow-400";

        riskBar.className =
            "bg-yellow-500 h-3 rounded-full transition-all duration-500";

        recommendation.textContent =
            "Some warning signs were detected. Check the source carefully before clicking links, sharing information, or taking action.";

    } else {

        levelDisplay.textContent = "Low Risk";
        levelDisplay.className =
            "text-xl font-semibold mt-4 text-green-400";

        riskBar.className =
            "bg-green-500 h-3 rounded-full transition-all duration-500";

        recommendation.textContent =
            "Few selected warning signs were detected. This does not guarantee that the content is safe. Verify the source independently.";

    }

    // Display detected warning signs
    warningList.innerHTML = warnings.length
        ? warnings.map(warning =>
            `<p class="mb-3">⚠️ ${warning}</p>`
          ).join("")
        : "No selected warning signs detected.";

    // Display indicators not detected
    safeList.innerHTML = safeIndicators.length
        ? safeIndicators.map(indicator =>
            `<p class="mb-3">✓ ${indicator}</p>`
          ).join("")
        : "No checks were available.";

}
