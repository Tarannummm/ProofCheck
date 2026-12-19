
// Select checklist items
const checklistItems = document.querySelectorAll(".check-item");

// Select progress elements
const progressText = document.getElementById("progressText");
const progressBar = document.getElementById("progressBar");
const progressMessage = document.getElementById("progressMessage");

// Select reset button
const resetButton = document.getElementById("resetButton");

// Update checklist progress
function updateProgress() {
    const totalItems = checklistItems.length;

    const completedItems = Array.from(checklistItems)
        .filter(function(item) {
            return item.checked;
        }).length;

    const percentage = totalItems > 0
        ? Math.round((completedItems / totalItems) * 100)
        : 0;

    progressText.textContent =
        `${completedItems} / ${totalItems} Completed (${percentage}%)`;

    progressBar.style.width = `${percentage}%`;

    progressBar.setAttribute("role", "progressbar");
    progressBar.setAttribute("aria-valuemin", "0");
    progressBar.setAttribute("aria-valuemax", "100");
    progressBar.setAttribute("aria-valuenow", percentage);
    progressBar.setAttribute(
        "aria-label",
        "Checklist completion progress"
    );

    if (completedItems === totalItems && totalItems > 0) {
        progressMessage.textContent =
            "Great! You have completed the entire checklist.";
    } else if (completedItems > 0) {
        progressMessage.textContent =
            "Good progress! Continue checking the remaining items.";
    } else {
        progressMessage.textContent =
            "Start checking the items below.";
    }
}

// Listen for checkbox changes
checklistItems.forEach(function(item) {

    item.addEventListener("change", updateProgress);

});

// Reset all checklist items
resetButton.addEventListener("click", function() {

    checklistItems.forEach(function(item) {

        item.checked = false;

    });

    updateProgress();
});

// Initial progress
updateProgress();
