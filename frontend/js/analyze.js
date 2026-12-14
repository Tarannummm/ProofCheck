
// Select HTML elements
const analysisType = document.getElementById("analysisType");
const userInput = document.getElementById("userInput");
const analyzeButton = document.getElementById("analyzeButton");
const clearButton = document.getElementById("clearButton");
const charCount = document.getElementById("charCount");

// Backend API address
const API_URL = "http://localhost:5000/api/analyze";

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

// Analyze content using the backend API
analyzeButton.addEventListener("click", async function () {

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
        userInput.focus();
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

    // Prevent repeated clicks while analyzing
    analyzeButton.disabled = true;
    analyzeButton.textContent = "Analyzing...";

    try {

        // Send input to backend
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                type: analysisType.value,
                content: value
            })
        });

        const result = await response.json();

        // Handle backend errors
        if (!response.ok) {
            throw new Error(result.error || "Analysis failed. Please try again.");
        }

        // Save submitted content and actual backend results
        sessionStorage.setItem("proofcheckInput", value);
        sessionStorage.setItem("proofcheckType", analysisType.value);
        sessionStorage.setItem("proofcheckResult", JSON.stringify(result));

        // Open Results page
        window.location.href = "results.html";

    } catch (error) {

        alert(error.message || "Unable to connect to the backend. Please check whether the server is running.");

    } finally {

        // Restore button
        analyzeButton.disabled = false;
        analyzeButton.textContent = "Analyze Content";

    }

});
