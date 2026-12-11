
// Select menu elements
const menuButton = document.getElementById("menuButton");
const navLinks = document.getElementById("navLinks");

// Mobile navigation menu
if (menuButton && navLinks) {
    menuButton.addEventListener("click", function () {
        navLinks.classList.toggle("hidden");
        navLinks.classList.toggle("flex");
    });
}
