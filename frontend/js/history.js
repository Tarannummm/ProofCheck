/**
 * ProofCheck — History Page Controller (Member 1)
 *
 * Connects frontend/history.html to Member 3's GET /api/history endpoint,
 * renders saved verification cards with risk filters, and opens individual
 * analysis details cleanly in a modal or full Results page.
 */
(function () {
  "use strict";

  var loadingState = document.getElementById("loadingState");
  var errorState = document.getElementById("errorState");
  var errorMessage = document.getElementById("errorMessage");
  var emptyState = document.getElementById("emptyState");
  var emptyTitle = document.getElementById("emptyTitle");
  var emptySubtitle = document.getElementById("emptySubtitle");
  var historyList = document.getElementById("historyList");
  var historyCount = document.getElementById("historyCount");

  var refreshHistoryBtn = document.getElementById("refreshHistoryBtn");
  var retryBtn = document.getElementById("retryBtn");
  var filterButtons = document.querySelectorAll(".filter-btn");

  // Modal Elements
  var detailModal = document.getElementById("detailModal");
  var closeModalBtn = document.getElementById("closeModalBtn");
  var closeModalFooterBtn = document.getElementById("closeModalFooterBtn");
  var openFullReportBtn = document.getElementById("openFullReportBtn");

  var modalTypeBadge = document.getElementById("modalTypeBadge");
  var modalRiskBadge = document.getElementById("modalRiskBadge");
  var modalCategoryBadge = document.getElementById("modalCategoryBadge");
  var modalDate = document.getElementById("modalDate");
  var modalScore = document.getElementById("modalScore");
  var modalRiskBar = document.getElementById("modalRiskBar");
  var modalContent = document.getElementById("modalContent");
  var modalAiBadge = document.getElementById("modalAiBadge");
  var modalAiExplanation = document.getElementById("modalAiExplanation");
  var modalWarnings = document.getElementById("modalWarnings");
  var modalRecommendation = document.getElementById("modalRecommendation");

  var allRecords = [];
  var activeFilter = "All";
  var activeRecord = null;

  function getRiskBadgeClasses(tone) {
    if (tone === "high") {
      return "bg-red-500/15 border border-red-500/40 text-red-400";
    }
    if (tone === "medium") {
      return "bg-yellow-500/15 border border-yellow-500/40 text-yellow-300";
    }
    return "bg-green-500/15 border border-green-500/40 text-green-400";
  }

  function getRiskBarClass(tone) {
    if (tone === "high") return "bg-red-500";
    if (tone === "medium") return "bg-yellow-500";
    return "bg-green-500";
  }

  function showOnlySection(section) {
    loadingState.classList.toggle("hidden", section !== "loading");
    errorState.classList.toggle("hidden", section !== "error");
    emptyState.classList.toggle("hidden", section !== "empty");
    historyList.classList.toggle("hidden", section !== "list");
  }

  function updateFilterButtonStyles() {
    filterButtons.forEach(function (btn) {
      var isSelected = btn.getAttribute("data-filter") === activeFilter;
      if (isSelected) {
        btn.className = "filter-btn bg-blue-600 text-white px-3.5 py-1.5 rounded-lg text-sm font-semibold";
      } else {
        btn.className =
          "filter-btn bg-slate-900 border border-slate-700 text-slate-300 hover:border-blue-400 px-3.5 py-1.5 rounded-lg text-sm font-semibold";
      }
    });
  }

  function renderCards() {
    var filtered = allRecords.filter(function (record) {
      if (activeFilter === "All") return true;
      var formatted = window.ProofCheckFormatter.formatAnalysisResult(record);
      return formatted.riskLevel === activeFilter;
    });

    historyCount.textContent =
      filtered.length === 1
        ? "Showing 1 saved analysis"
        : "Showing " + filtered.length + " saved analyses";

    if (allRecords.length === 0) {
      emptyTitle.textContent = "No analysis history yet";
      emptySubtitle.textContent =
        "Once you analyze a suspicious message or website URL, it will be saved here automatically.";
      showOnlySection("empty");
      return;
    }

    if (filtered.length === 0) {
      emptyTitle.textContent = "No " + activeFilter + " Risk records found";
      emptySubtitle.textContent = "Try selecting another risk filter to view your saved analyses.";
      showOnlySection("empty");
      return;
    }

    historyList.innerHTML = "";

    filtered.forEach(function (record) {
      var formatted = window.ProofCheckFormatter.formatAnalysisResult(record);
      var card = document.createElement("article");
      card.className =
        "bg-slate-900 border border-slate-800 hover:border-blue-500/60 rounded-xl p-5 cursor-pointer transition flex flex-col justify-between gap-4";
      card.setAttribute("tabindex", "0");
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", "View analysis details");

      // Top Meta Row
      var topRow = document.createElement("div");
      topRow.className = "flex items-center justify-between gap-2 flex-wrap";

      var badgeGroup = document.createElement("div");
      badgeGroup.className = "flex items-center gap-2 flex-wrap";

      var typeBadge = document.createElement("span");
      typeBadge.className =
        "text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700";
      typeBadge.textContent = record.type === "url" ? "Website URL" : "Text Message";

      var riskBadge = document.createElement("span");
      riskBadge.className =
        "text-xs font-semibold px-2.5 py-1 rounded-full " + getRiskBadgeClasses(formatted.riskTone);
      riskBadge.textContent = formatted.riskLevel + " Risk (" + formatted.score + "/100)";

      badgeGroup.appendChild(typeBadge);
      badgeGroup.appendChild(riskBadge);

      if (formatted.categories.length > 0) {
        var categoryBadge = document.createElement("span");
        categoryBadge.className =
          "text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-500/15 border border-blue-500/35 text-blue-300";
        categoryBadge.textContent = formatted.categories[0];
        badgeGroup.appendChild(categoryBadge);
      }

      var dateLabel = document.createElement("span");
      dateLabel.className = "text-xs text-slate-500";
      dateLabel.textContent = window.ProofCheckFormatter.formatDate(record.createdAt);

      topRow.appendChild(badgeGroup);
      topRow.appendChild(dateLabel);

      // Content Snippet
      var snippet = document.createElement("p");
      snippet.className = "text-slate-200 text-sm break-words leading-relaxed";
      snippet.textContent = window.ProofCheckFormatter.truncateText(record.content, 150);

      // Bottom Footer Row
      var bottomRow = document.createElement("div");
      bottomRow.className = "flex items-center justify-between pt-3 border-t border-slate-800 text-xs";

      var warningSummary = document.createElement("span");
      warningSummary.className = "text-slate-400";
      var warningCount = formatted.warnings.length;
      warningSummary.textContent =
        warningCount === 1
          ? "1 warning sign detected"
          : warningCount + " warning signs detected";

      var openHint = document.createElement("span");
      openHint.className = "text-blue-400 font-semibold";
      openHint.textContent = "Inspect Details →";

      bottomRow.appendChild(warningSummary);
      bottomRow.appendChild(openHint);

      card.appendChild(topRow);
      card.appendChild(snippet);
      card.appendChild(bottomRow);

      card.addEventListener("click", function () {
        openDetailModal(record);
      });

      card.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openDetailModal(record);
        }
      });

      historyList.appendChild(card);
    });

    showOnlySection("list");
  }

  function openDetailModal(record) {
    activeRecord = record;
    var formatted = window.ProofCheckFormatter.formatAnalysisResult(record);

    modalTypeBadge.textContent = record.type === "url" ? "Website URL" : "Text Message";
    modalRiskBadge.textContent = formatted.riskLevel + " Risk";
    modalRiskBadge.className =
      "px-3 py-1 rounded-full font-semibold " + getRiskBadgeClasses(formatted.riskTone);

    if (formatted.categories.length > 0) {
      modalCategoryBadge.textContent = formatted.categories.join(", ");
      modalCategoryBadge.classList.remove("hidden");
    } else {
      modalCategoryBadge.classList.add("hidden");
    }

    modalDate.textContent = window.ProofCheckFormatter.formatDate(record.createdAt);
    modalScore.textContent = formatted.score + "/100";
    modalRiskBar.style.width = formatted.score + "%";
    modalRiskBar.className =
      "h-2.5 rounded-full transition-all duration-300 " + getRiskBarClass(formatted.riskTone);

    modalContent.textContent = record.content || "No content stored.";

    if (formatted.aiAvailable && formatted.aiExplanation) {
      modalAiBadge.textContent = "AI-Generated";
      modalAiBadge.className =
        "text-xs px-2.5 py-0.5 rounded-full bg-purple-500/20 border border-purple-400/40 text-purple-300 font-semibold";
      modalAiExplanation.textContent = formatted.aiExplanation;
      modalAiExplanation.className = "text-sm text-slate-200 leading-relaxed";
    } else {
      modalAiBadge.textContent = "AI Unavailable";
      modalAiBadge.className =
        "text-xs px-2.5 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-400 font-semibold";
      modalAiExplanation.textContent = formatted.aiStatusNote;
      modalAiExplanation.className = "text-sm text-slate-400 italic leading-relaxed";
    }

    modalWarnings.innerHTML = "";
    if (formatted.warnings.length > 0) {
      formatted.warnings.forEach(function (warning) {
        var li = document.createElement("li");
        li.textContent = "⚠️ " + warning;
        modalWarnings.appendChild(li);
      });
    } else {
      var noneLi = document.createElement("li");
      noneLi.className = "text-slate-400";
      noneLi.textContent = "No predefined rule-based warning signs detected.";
      modalWarnings.appendChild(noneLi);
    }

    modalRecommendation.textContent = formatted.recommendation;

    detailModal.classList.remove("hidden");
  }

  function closeDetailModal() {
    detailModal.classList.add("hidden");
    activeRecord = null;
  }

  function openInResultsPage() {
    if (!activeRecord) return;
    sessionStorage.setItem("proofcheckInput", activeRecord.content || "");
    sessionStorage.setItem("proofcheckType", activeRecord.type || "text");
    sessionStorage.setItem("proofcheckResult", JSON.stringify(activeRecord));
    window.location.href = "results.html";
  }

  async function loadHistory() {
    showOnlySection("loading");
    historyCount.textContent = "";

    try {
      allRecords = await window.ProofCheckApi.fetchHistory();
      renderCards();
    } catch (error) {
      errorMessage.textContent =
        error.message || "Could not fetch saved analyses from the backend.";
      showOnlySection("error");
    }
  }

  // Event Listeners
  refreshHistoryBtn.addEventListener("click", loadHistory);
  retryBtn.addEventListener("click", loadHistory);

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeFilter = btn.getAttribute("data-filter") || "All";
      updateFilterButtonStyles();
      renderCards();
    });
  });

  closeModalBtn.addEventListener("click", closeDetailModal);
  closeModalFooterBtn.addEventListener("click", closeDetailModal);
  openFullReportBtn.addEventListener("click", openInResultsPage);

  detailModal.addEventListener("click", function (event) {
    if (event.target === detailModal) {
      closeDetailModal();
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !detailModal.classList.contains("hidden")) {
      closeDetailModal();
    }
  });

  // Initial Load
  updateFilterButtonStyles();
  loadHistory();
})();
