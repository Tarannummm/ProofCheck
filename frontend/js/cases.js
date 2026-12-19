
// Select all analysis buttons
const caseButtons = document.querySelectorAll(".case-button");

// Add click event to every button
caseButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        // Get the target analysis section
        const targetId = button.dataset.target;

        const analysisSection = document.getElementById(targetId);

        // Toggle visibility
        analysisSection.classList.toggle("hidden");

        // Update button text
        if (analysisSection.classList.contains("hidden")) {

            button.textContent = "View Analysis";

        } else {

            button.textContent = "Hide Analysis";

        }

    });

});
