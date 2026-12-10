
// Select the menu button and navigation links
const menuButton = document.getElementById("menuButton");
const navLinks = document.getElementById("navLinks");

// Show or hide the menu when clicked
menuButton.addEventListener("click", function () {
    navLinks.classList.toggle("hidden");
});
