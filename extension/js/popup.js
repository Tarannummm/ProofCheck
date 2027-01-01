/**
 * ProofCheck Extension — Popup Controller (Member 1)
 *
 * Responsibilities:
 * - Manage popup form state, validation, loading, empty, and error states.
 * - Call ProofCheckApi.analyzeContent() (POST /api/analyze).
 * - Render normalized rule-based and AI-generated results cleanly.
 * - Provide a documented integration boundary for Member 4's content script
 *   to supply webpage-selected text without duplicating content-script code.
 */
(function () {
  "use strict";

  var MAX_LENGTH = 2000;

  // DOM Elements
  var typeTextBtn = document.getElementById("typeTextBtn");
  var typeUrlBtn = document.getElementById("typeUrlBtn");
  var refreshSelectionBtn = document.getElementById("refreshSelectionBtn");
  var historyLinkButton = document.getElementById("historyLinkButton");
  var selectionHint = document.getElementById("selectionHint");
  var contentInput = document.getElementById("contentInput");
  var charCount = document.getElementById("charCount");
  var clearBtn = document.getElementById("clearBtn");
  var analyzeBtn = document.getElementById("analyzeBtn");

  var errorBanner = document.getElementById("errorBanner");
  var errorText = document.getElementById("errorText");
  var loadingSection = document.getElementById("loadingSection");
  var emptySection = document.getElementById("emptySection");
  var resultSection = document.getElementById("resultSection");

  var riskScoreValue = document.getElementById("riskScoreValue");
  var riskBadge = document.getElementById("riskBadge");
  var riskBarFill = document.getElementById("riskBarFill");
  var categoryList = document.getElementById("categoryList");

  var aiBadge = document.getElementById("aiBadge");
  var aiRiskMeta = document.getElementById("aiRiskMeta");
  var aiExplanationText = document.getElementById("aiExplanationText");
  var aiDisclaimer = document.getElementById("aiDisclaimer");

  var warningsList = document.getElementById("warningsList");
  var recommendationText = document.getElementById("recommendationText");

  var activeType = "text";

  /**
   * Switches between "text" and "url" analysis modes.
   */
  function setAnalysisType(nextType) {
    activeType = nextType === "url" ? "url" : "text";

    typeTextBtn.classList.toggle("is-active", activeType === "text");
    typeTextBtn.setAttribute("aria-selected", String(activeType === "text"));

    typeUrlBtn.classList.toggle("is-active", activeType === "url");
    typeUrlBtn.setAttribute("aria-selected", String(activeType === "url"));

    contentInput.placeholder =
      activeType === "url"
        ? "Paste a website URL starting with http:// or https://..."
        : "Select text on any webpage or paste a suspicious message here...";
  }

  function updateCharCount() {
    charCount.textContent = String(contentInput.value.length);
  }

  function showError(message) {
    errorText.textContent = message;
    errorBanner.classList.remove("hidden");
  }

  function clearError() {
    errorText.textContent = "";
    errorBanner.classList.add("hidden");
  }

  function showSelectionHint(message) {
    selectionHint.textContent = message;
    selectionHint.classList.remove("hidden");
  }

  function clearSelectionHint() {
    selectionHint.textContent = "";
    selectionHint.classList.add("hidden");
  }

  function setLoading(isLoading) {
    analyzeBtn.disabled = isLoading;
    analyzeBtn.textContent = isLoading ? "Analyzing..." : "Analyze";
    loadingSection.classList.toggle("hidden", !isLoading);

    if (isLoading) {
      emptySection.classList.add("hidden");
      resultSection.classList.add("hidden");
    }
  }

  /**
   * Validates user input before calling the backend.
   */
  function validateInput(type, value) {
    if (!value) {
      return "Please select text on a webpage or enter a message/URL first.";
    }

    if (value.length > MAX_LENGTH) {
      return "Input cannot exceed " + MAX_LENGTH + " characters.";
    }

    if (type === "url") {
      try {
        var parsed = new URL(value);
        if (
          (parsed.protocol !== "http:" && parsed.protocol !== "https:") ||
          !parsed.hostname.includes(".")
        ) {
          return "Please enter a valid website URL starting with http:// or https://.";
        }
      } catch (_err) {
        return "Please enter a valid website URL starting with http:// or https://.";
      }
    }

    return null;
  }

  /**
   * Renders the normalized analysis result into the popup UI.
   */
  function renderResult(rawData) {
    var formatted = window.ProofCheckFormatter.formatAnalysisResult(rawData);

    // 1. Risk Score, Level & Progress Bar
    riskScoreValue.textContent = String(formatted.score);
    riskBadge.textContent = formatted.riskLevel + " Risk";
    riskBadge.className = "risk-badge risk-" + formatted.riskTone;

    riskBarFill.style.width = formatted.score + "%";
    riskBarFill.className = "progress-fill risk-fill-" + formatted.riskTone;

    // 2. Detected Categories
    categoryList.innerHTML = "";
    if (formatted.categories.length > 0) {
      formatted.categories.forEach(function (cat) {
        var pill = document.createElement("span");
        pill.className = "category-pill";
        pill.textContent = cat;
        categoryList.appendChild(pill);
      });
    } else {
      var fallbackPill = document.createElement("span");
      fallbackPill.className = "category-pill category-pill-muted";
      fallbackPill.textContent = formatted.aiAvailable
        ? "No specific category"
        : "Pending AI classification";
      categoryList.appendChild(fallbackPill);
    }

    // 3. AI-Powered Contextual Explanation (never fabricated on frontend)
    if (formatted.aiAvailable && formatted.aiExplanation) {
      aiBadge.textContent = "AI-Generated";
      aiBadge.className = "source-badge badge-ai";
      aiExplanationText.textContent = formatted.aiExplanation;
      aiExplanationText.className = "body-text";
      aiDisclaimer.classList.remove("hidden");

      if (formatted.aiRiskLevel) {
        aiRiskMeta.textContent = "AI Risk Assessment: " + formatted.aiRiskLevel + " Risk";
        aiRiskMeta.classList.remove("hidden");
      } else {
        aiRiskMeta.classList.add("hidden");
      }
    } else {
      aiBadge.textContent = "AI Unavailable";
      aiBadge.className = "source-badge badge-ai-offline";
      aiRiskMeta.classList.add("hidden");
      aiExplanationText.textContent = formatted.aiStatusNote;
      aiExplanationText.className = "body-text body-text-muted";
      aiDisclaimer.classList.add("hidden");
    }

    // 4. Rule-Based Warning Signs
    warningsList.innerHTML = "";
    if (formatted.warnings.length > 0) {
      formatted.warnings.forEach(function (warning) {
        var li = document.createElement("li");
        li.textContent = "⚠️ " + warning;
        warningsList.appendChild(li);
      });
    } else {
      var emptyLi = document.createElement("li");
      emptyLi.className = "warning-empty";
      emptyLi.textContent = "No predefined rule-based warning signs were detected.";
      warningsList.appendChild(emptyLi);
    }

    // 5. Safety Recommendation
    recommendationText.textContent = formatted.recommendation;

    emptySection.classList.add("hidden");
    resultSection.classList.remove("hidden");
  }

  /**
   * Runs analysis against the Express backend.
   */
  async function handleAnalyze() {
    clearError();
    var value = contentInput.value.trim();
    var validationError = validateInput(activeType, value);

    if (validationError) {
      showError(validationError);
      contentInput.focus();
      return;
    }

    setLoading(true);

    try {
      var responseData = await window.ProofCheckApi.analyzeContent(activeType, value);
      renderResult(responseData);
    } catch (error) {
      showError(error.message || "Something went wrong while analyzing the content.");
      emptySection.classList.remove("hidden");
    } finally {
      setLoading(false);
    }
  }

  /**
   * Integration Boundary with Member 4 (Browser Extension):
   * Attempts to read webpage-selected text via:
   *   1. chrome.tabs.sendMessage(activeTab.id, { type: "GET_SELECTED_TEXT" })
   *   2. chrome.storage.local key "proofcheckSelectedText"
   *   3. URL query parameter (?text=...) for standalone testing
   */
  async function loadSelectedTextFromExtension(userTriggered) {
    clearSelectionHint();

    // Option 1: URL query parameter (useful during standalone browser testing)
    var params = new URLSearchParams(window.location.search);
    var queryText = (params.get("text") || "").trim();
    if (queryText && !userTriggered) {
      applyIncomingText(queryText, "Loaded text from page parameter.");
      return;
    }

    // Option 2: Active Chrome/Edge extension runtime (provided by Member 4's manifest & content script)
    var hasChromeRuntime = typeof chrome !== "undefined" && chrome.tabs && chrome.tabs.query;
    if (!hasChromeRuntime) {
      if (userTriggered) {
        showSelectionHint(
          "Webpage text selection requires loading ProofCheck as a Chrome/Edge extension (Member 4). You can still paste text above to test."
        );
      }
      return;
    }

    // 2a. Ask Member 4's content script on the active tab for highlighted text
    try {
      var tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      var activeTab = tabs && tabs[0];

      if (activeTab && typeof activeTab.id === "number") {
        var response = await chrome.tabs.sendMessage(activeTab.id, {
          type: "GET_SELECTED_TEXT",
        });

        var selectedFromTab =
          response && typeof response.text === "string" ? response.text.trim() : "";

        if (selectedFromTab) {
          applyIncomingText(selectedFromTab, "Loaded highlighted text from the current webpage.");
          return;
        }
      }
    } catch (_err) {
      // Content script may not be loaded on chrome:// pages or before Member 4's scripts are merged
    }

    // 2b. Fallback to chrome.storage.local if Member 4 stored the selection there
    try {
      if (chrome.storage && chrome.storage.local) {
        var stored = await chrome.storage.local.get(["proofcheckSelectedText"]);
        var storedText =
          stored && typeof stored.proofcheckSelectedText === "string"
            ? stored.proofcheckSelectedText.trim()
            : "";

        if (storedText) {
          applyIncomingText(storedText, "Loaded saved selection from the extension.");
          return;
        }
      }
    } catch (_err) {
      // Ignore storage read errors gracefully
    }

    if (userTriggered) {
      showSelectionHint("No highlighted text found on this page. Highlight text first or paste it below.");
    }
  }

  function applyIncomingText(text, hintMessage) {
    var trimmed = text.slice(0, MAX_LENGTH);
    // Automatically switch to URL mode if the selection is clearly an http(s) URL
    if (/^https?:\/\/\S+$/i.test(trimmed)) {
      setAnalysisType("url");
    } else {
      setAnalysisType("text");
    }

    contentInput.value = trimmed;
    updateCharCount();
    showSelectionHint(hintMessage);
  }

  /**
   * Opens the ProofCheck History page.
   */
  function openHistoryPage() {
    var configuredHistoryUrl = "";
    try {
      configuredHistoryUrl = (localStorage.getItem("proofcheckHistoryUrl") || "").trim();
    } catch (_err) {
      configuredHistoryUrl = "";
    }

    var targetUrl = configuredHistoryUrl || "../frontend/history.html";

    if (typeof chrome !== "undefined" && chrome.tabs && chrome.tabs.create && /^https?:\/\//i.test(targetUrl)) {
      chrome.tabs.create({ url: targetUrl });
    } else {
      window.open(targetUrl, "_blank", "noopener,noreferrer");
    }
  }

  // Event Listeners
  typeTextBtn.addEventListener("click", function () {
    setAnalysisType("text");
    clearError();
  });

  typeUrlBtn.addEventListener("click", function () {
    setAnalysisType("url");
    clearError();
  });

  contentInput.addEventListener("input", function () {
    updateCharCount();
    clearError();
  });

  clearBtn.addEventListener("click", function () {
    contentInput.value = "";
    updateCharCount();
    clearError();
    clearSelectionHint();
    resultSection.classList.add("hidden");
    emptySection.classList.remove("hidden");
    contentInput.focus();
  });

  analyzeBtn.addEventListener("click", handleAnalyze);

  refreshSelectionBtn.addEventListener("click", function () {
    loadSelectedTextFromExtension(true);
  });

  historyLinkButton.addEventListener("click", openHistoryPage);

  // Initialize popup
  updateCharCount();
  loadSelectedTextFromExtension(false);
})();
