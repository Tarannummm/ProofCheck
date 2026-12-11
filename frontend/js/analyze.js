
// Select HTML elements
const analysisType = document.getElementById("analysisType");
const userInput = document.getElementById("userInput");
const analyzeButton = document.getElementById("analyzeButton");
const clearButton = document.getElementById("clearButton");
const charCount = document.getElementById("charCount");

// Change placeholder when analysis type changes
analysisType.addEventListener("change", function () {
    if (analysisType.value === "url") {
        userInput.placeholder = "Paste a website URL here...";
    } else {
        userInput.placeholder = "Paste your suspicious message here...";
    }
});

// Update character counter
userInput.addEventListener("input", function () {
    charCount.textContent = userInput.value.length;
});

// Clear input
clearButton.addEventListener("click", function () {
    userInput.value = "";
    charCount.textContent = "0";
    userInput.focus();
});

// Analyze content
analyzeButton.addEventListener("click", function () {

    const value = userInput.value.trim();

    // Check empty input
    if (value === "") {
        alert("Please enter a message or URL first!");
        userInput.focus();
        return;
    }

    // Check maximum length
    if (value.length > 2000) {
        alert("Your input cannot exceed 2000 characters.");
        return;
    }

    // Validate URL
    if (analysisType.value === "url") {
        try {
            const url = new URL(value);

            if (
                (url.protocol !== "http:" && url.protocol !== "https:") ||
                !url.hostname.includes(".")
            ) {
                throw new Error("Invalid website URL");
            }

        } catch {
            alert("Please enter a valid website URL starting with http:// or https://");
            userInput.focus();
            return;
        }
    }

    // Save input for the Results page
    try {
        sessionStorage.setItem("proofcheckInput", value);
        sessionStorage.setItem("proofcheckType", analysisType.value);

        window.location.href = "results.html";

    } catch {
        alert("Something went wrong while saving your input. Please try again.");
    }

});
