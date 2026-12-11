
const input = sessionStorage.getItem("proofcheckInput");
const type = sessionStorage.getItem("proofcheckType");

const scoreDisplay = document.getElementById("riskScore");
const levelDisplay = document.getElementById("riskLevel");
const warningList = document.getElementById("warningList");
const recommendation = document.getElementById("recommendation");
const submittedContent = document.getElementById("submittedContent");
const riskBar = document.getElementById("riskBar");
const analysisType = document.getElementById("analysisType");

// Show submitted content and analysis type
submittedContent.textContent = input || "No content submitted.";

analysisType.textContent = type === "url" ? "Website URL" : "Text Message";

let score = 0;
let warnings = [];

function addWarning(points, message) {
    score += points;
    warnings.push(message);
}

// Check suspicious content
if (input) {
    const text = input.toLowerCase();

    if (type === "text") {

        if (/urgent|immediately|act now|limited time/.test(text)) {
            addWarning(20, "Urgent or pressuring language detected.");
        }

        if (/password|otp|pin|verify your account/.test(text)) {
            addWarning(25, "The message mentions sensitive account information.");
        }

        if (/winner|prize|lottery|free gift/.test(text)) {
            addWarning(20, "Unrealistic prize or reward language detected.");
        }

        if (/send money|bank transfer|processing fee/.test(text)) {
            addWarning(20, "The message requests money or payment.");
        }

        if (/https?:\/\/|www\./.test(text)) {
            addWarning(15, "The message contains a website link.");
        }

    } else {

        const url = new URL(input);

        if (url.protocol === "http:") {
            addWarning(20, "The URL does not use HTTPS.");
        }

        if (/^\d{1,3}(\.\d{1,3}){3}$/.test(url.hostname)) {
            addWarning(25, "The URL uses an IP address instead of a domain name.");
        }

        if (/login|verify|account|reward|claim|free-gift/.test(url.href.toLowerCase())) {
            addWarning(20, "The URL contains words commonly used in suspicious links.");
        }

        if (url.href.length > 100) {
            addWarning(10, "The URL is unusually long.");
        }
    }

    score = Math.min(score, 100);

} else {
    scoreDisplay.textContent = "N/A";
    levelDisplay.textContent = "No input found";
    warningList.textContent = "Please return to the Analyze page and submit content.";
    recommendation.textContent = "Submit a message or URL to begin.";
}

// Display results
if (input) {
    scoreDisplay.textContent = score + "/100";

    // Update risk bar
    riskBar.style.width = score + "%";

    if (score >= 60) {
        levelDisplay.textContent = "High Risk";
        levelDisplay.className = "text-xl font-semibold mt-4 text-red-400";
        riskBar.className = "bg-red-500 h-3 rounded-full";

        recommendation.textContent =
            "Be very careful. Do not click suspicious links or share personal information.";

    } else if (score >= 30) {
        levelDisplay.textContent = "Medium Risk";
        levelDisplay.className = "text-xl font-semibold mt-4 text-yellow-400";
        riskBar.className = "bg-yellow-500 h-3 rounded-full";

        recommendation.textContent =
            "Check the source carefully before taking any action.";

    } else {
        levelDisplay.textContent = "Low Risk";
        levelDisplay.className = "text-xl font-semibold mt-4 text-green-400";
        riskBar.className = "bg-green-500 h-3 rounded-full";

        recommendation.textContent =
            "Few common warning signs were detected. Still verify the source independently.";
    }

    warningList.innerHTML = warnings.length
        ? warnings.map(warning => `<p class="mb-3">⚠️ ${warning}</p>`).join("")
        : "No common warning signs detected.";
}
