
// Get submitted content and backend results
const input = sessionStorage.getItem("proofcheckInput");
const type = sessionStorage.getItem("proofcheckType");
const savedResult = sessionStorage.getItem("proofcheckResult");

// Get HTML elements
const scoreDisplay = document.getElementById("riskScore");
const levelDisplay = document.getElementById("riskLevel");
const warningList = document.getElementById("warningList");
const safeList = document.getElementById("safeList");
const recommendation = document.getElementById("recommendation");
const submittedContent = document.getElementById("submittedContent");
const riskBar = document.getElementById("riskBar");
const analysisType = document.getElementById("analysisType");

// Display submitted content
submittedContent.textContent = input || "No content submitted.";

analysisType.textContent =
    type === "url" ? "Website URL" : "Text Message";

// Handle missing input or results
if (!input || !savedResult || (type !== "text" && type !== "url")) {

    scoreDisplay.textContent = "N/A";
    levelDisplay.textContent = "No analysis found";

    warningList.textContent =
        "Please return to the Analyze page and submit content.";

    recommendation.textContent =
        "Submit a message or URL to begin.";

    if (safeList) {
        safeList.textContent = "No analysis was performed.";
    }

    riskBar.style.width = "0%";

} else {

    // Read actual backend results
    const result = JSON.parse(savedResult);

    // Display actual risk score
    scoreDisplay.textContent = result.score + "/100";
    riskBar.style.width = result.score + "%";

    // Display actual risk level
    levelDisplay.textContent = result.riskLevel + " Risk";

    // Set risk level colors
    if (result.riskLevel === "High") {

        levelDisplay.className =
            "text-xl font-semibold mt-4 text-red-400";

        riskBar.className =
            "bg-red-500 h-3 rounded-full transition-all duration-500";

    } else if (result.riskLevel === "Medium") {

        levelDisplay.className =
            "text-xl font-semibold mt-4 text-yellow-400";

        riskBar.className =
            "bg-yellow-500 h-3 rounded-full transition-all duration-500";

    } else {

        levelDisplay.className =
            "text-xl font-semibold mt-4 text-green-400";

        riskBar.className =
            "bg-green-500 h-3 rounded-full transition-all duration-500";
    }

    // Display actual warnings from the backend
    warningList.innerHTML = "";

    if (result.warnings && result.warnings.length > 0) {

        result.warnings.forEach(function (warning) {

            const paragraph = document.createElement("p");
            paragraph.className = "mb-3";
            paragraph.textContent = "⚠️ " + warning;

            warningList.appendChild(paragraph);
        });

    } else {

        warningList.textContent =
            "No selected warning signs detected.";
    }

    // Display actual backend recommendation
    recommendation.textContent = result.recommendation;

    // Explain the limitation of the analysis
    if (safeList) {
        safeList.textContent =
            "Only selected warning signs are checked. No detected warning signs does not guarantee that the content is safe.";
    }
}
