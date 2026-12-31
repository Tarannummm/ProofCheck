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
const categoryList = document.getElementById("categoryList");
const aiBadge = document.getElementById("aiBadge");
const aiRiskMeta = document.getElementById("aiRiskMeta");
const aiExplanation = document.getElementById("aiExplanation");
const aiDisclaimer = document.getElementById("aiDisclaimer");

// Display submitted content
submittedContent.textContent = input || "No content submitted.";

analysisType.textContent =
    type === "url" ? "Website URL" : "Text Message";

function showEmptyReport(message) {
    scoreDisplay.textContent = "N/A";
    levelDisplay.textContent = "No analysis found";

    warningList.textContent =
        message || "Please return to the Analyze page and submit content.";

    recommendation.textContent = "Submit a message or URL to begin.";

    if (safeList) {
        safeList.textContent = "No analysis was performed.";
    }

    if (aiBadge) {
        aiBadge.textContent = "Not Available";
    }

    if (aiExplanation) {
        aiExplanation.textContent = "Submit a message or URL to run analysis.";
    }

    riskBar.style.width = "0%";
}

// Handle missing input or results
if (!input || !savedResult || (type !== "text" && type !== "url")) {
    showEmptyReport();
} else {
    let parsedResult = null;
    try {
        parsedResult = JSON.parse(savedResult);
    } catch {
        parsedResult = null;
    }

    if (!parsedResult || typeof parsedResult !== "object") {
        showEmptyReport("Saved analysis data was malformed. Please analyze the content again.");
    } else {
        const result = window.ProofCheckFormatter.formatAnalysisResult(parsedResult);

        // Display actual risk score
        scoreDisplay.textContent = result.score + "/100";
        riskBar.style.width = result.score + "%";

        // Display actual risk level
        levelDisplay.textContent = result.riskLevel + " Risk";

        // Set risk level colors
        if (result.riskLevel === "High") {
            levelDisplay.className = "text-xl font-semibold mt-4 text-red-400";
            riskBar.className = "bg-red-500 h-3 rounded-full transition-all duration-500";
        } else if (result.riskLevel === "Medium") {
            levelDisplay.className = "text-xl font-semibold mt-4 text-yellow-400";
            riskBar.className = "bg-yellow-500 h-3 rounded-full transition-all duration-500";
        } else {
            levelDisplay.className = "text-xl font-semibold mt-4 text-green-400";
            riskBar.className = "bg-green-500 h-3 rounded-full transition-all duration-500";
        }

        // Display detected categories
        if (categoryList) {
            categoryList.innerHTML = "";
            if (result.categories.length > 0) {
                result.categories.forEach(function (cat) {
                    const badge = document.createElement("span");
                    badge.className =
                        "px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/15 border border-blue-500/40 text-blue-300";
                    badge.textContent = cat;
                    categoryList.appendChild(badge);
                });
            } else {
                const muted = document.createElement("span");
                muted.className =
                    "px-3 py-1 rounded-full text-xs font-semibold bg-slate-800 border border-slate-700 text-slate-400";
                muted.textContent = result.aiAvailable
                    ? "No specific category"
                    : "Pending AI classification";
                categoryList.appendChild(muted);
            }
        }

        // Display AI-generated contextual explanation (distinct from rule-based warnings)
        if (aiExplanation && aiBadge) {
            if (result.aiAvailable && result.aiExplanation) {
                aiBadge.textContent = "AI-Generated";
                aiBadge.className =
                    "text-xs font-semibold px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/40 text-purple-300";
                aiExplanation.textContent = result.aiExplanation;
                aiExplanation.className = "text-slate-200 leading-relaxed";

                if (aiRiskMeta) {
                    if (result.aiRiskLevel) {
                        aiRiskMeta.textContent = "AI Risk Assessment: " + result.aiRiskLevel + " Risk";
                        aiRiskMeta.classList.remove("hidden");
                    } else {
                        aiRiskMeta.classList.add("hidden");
                    }
                }

                if (aiDisclaimer) {
                    aiDisclaimer.classList.remove("hidden");
                }
            } else {
                aiBadge.textContent = "AI Unavailable";
                aiBadge.className =
                    "text-xs font-semibold px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-400";
                aiExplanation.textContent = result.aiStatusNote;
                aiExplanation.className = "text-slate-400 italic leading-relaxed";

                if (aiRiskMeta) {
                    aiRiskMeta.classList.add("hidden");
                }
                if (aiDisclaimer) {
                    aiDisclaimer.classList.add("hidden");
                }
            }
        }

        // Display actual rule-based warnings from the backend
        warningList.innerHTML = "";

        if (result.warnings.length > 0) {
            result.warnings.forEach(function (warning) {
                const paragraph = document.createElement("p");
                paragraph.className = "mb-3";
                paragraph.textContent = "⚠️ " + warning;
                warningList.appendChild(paragraph);
            });
        } else {
            warningList.textContent = "No selected warning signs detected.";
        }

        // Display actual backend recommendation
        recommendation.textContent = result.recommendation;

        // Explain the limitation of the analysis
        if (safeList) {
            safeList.textContent =
                "Only selected warning signs and educational AI heuristics are checked. No detected warning signs does not guarantee that the content is safe.";
        }
    }
}
