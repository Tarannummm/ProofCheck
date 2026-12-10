
const analysisType = document.getElementById("analysisType");
const userInput = document.getElementById("userInput");
const analyzeButton = document.getElementById("analyzeButton");

// Change placeholder
analysisType.addEventListener("change", function () {
    if (analysisType.value === "url") {
        userInput.placeholder = "Paste a website URL here...";
    } else {
        userInput.placeholder = "Paste your suspicious message here...";
    }
});

// Send input to the Results page
analyzeButton.addEventListener("click", function () {
    const value = userInput.value.trim();

    if (value === "") {
        alert("Please enter something first!");
        return;
    }

    if (analysisType.value === "url") {
        try {
            const url = new URL(value);

            if (url.protocol !== "http:" && url.protocol !== "https:") {
                throw new Error("Invalid URL");
            }
        } catch {
            alert("Please enter a valid website URL!");
            return;
        }
    }

    sessionStorage.setItem("proofcheckInput", value);
    sessionStorage.setItem("proofcheckType", analysisType.value);

    window.location.href = "results.html";
});
