/**
 * ProofCheck Extension — API Service
 *
 * Centralizes all communication with the Express.js backend so UI files
 * never scatter hardcoded URLs or fetch logic.
 *
 * Configuration:
 * - Default base URL: http://localhost:5000
 * - Can be overridden at runtime via:
 *     1. window.PROOFCHECK_API_BASE_URL
 *     2. localStorage key "proofcheckApiBaseUrl"
 */
(function (global) {
  "use strict";

  var DEFAULT_API_BASE_URL = "http://localhost:5000";
  var REQUEST_TIMEOUT_MS = 15000;

  /**
   * Returns the configured backend base URL without a trailing slash.
   */
  function getApiBaseUrl() {
    var configured = "";

    if (typeof global.PROOFCHECK_API_BASE_URL === "string") {
      configured = global.PROOFCHECK_API_BASE_URL.trim();
    } else {
      try {
        configured = (global.localStorage.getItem("proofcheckApiBaseUrl") || "").trim();
      } catch (_err) {
        configured = "";
      }
    }

    var baseUrl = configured || DEFAULT_API_BASE_URL;
    return baseUrl.replace(/\/+$/, "");
  }

  /**
   * Safely parses JSON response text and throws a clean error if malformed.
   */
  async function parseJsonSafely(response) {
    var rawText = await response.text();
    if (!rawText) {
      throw new Error("The backend returned an empty response.");
    }

    try {
      return JSON.parse(rawText);
    } catch (_err) {
      throw new Error("Received a malformed response from the backend server.");
    }
  }

  /**
   * Wraps fetch with an AbortController timeout and friendly network error handling.
   */
  async function fetchWithTimeout(url, options) {
    var controller = new AbortController();
    var timerId = setTimeout(function () {
      controller.abort();
    }, REQUEST_TIMEOUT_MS);

    try {
      var fetchOptions = Object.assign({}, options, { signal: controller.signal });
      return await fetch(url, fetchOptions);
    } catch (error) {
      if (error && error.name === "AbortError") {
        throw new Error("Request timed out. Please check if the ProofCheck backend is responsive.");
      }
      throw new Error(
        "Cannot connect to the ProofCheck backend (" +
          getApiBaseUrl() +
          "). Make sure the Express server is running."
      );
    } finally {
      clearTimeout(timerId);
    }
  }

  /**
   * Sends a message or URL to POST /api/analyze.
   *
   * Request body: { type: "text" | "url", content: string }
   * Expected response (current rule-based + upcoming hybrid AI fields):
   *   {
   *     score, riskLevel, warnings, recommendation,
   *     category?, aiRiskLevel?, aiExplanation?, aiAvailable?
   *   }
   */
  async function analyzeContent(type, content) {
    var response = await fetchWithTimeout(getApiBaseUrl() + "/api/analyze", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        type: type,
        content: content,
      }),
    });

    var data = await parseJsonSafely(response);

    if (!response.ok) {
      var serverMessage =
        data && typeof data.error === "string"
          ? data.error
          : "Analysis failed with status " + response.status + ".";
      throw new Error(serverMessage);
    }

    if (!data || typeof data !== "object") {
      throw new Error("Unexpected response format from /api/analyze.");
    }

    return data;
  }

  /**
   * Retrieves previously saved analysis records from GET /api/history.
   */
  async function fetchHistory() {
    var response = await fetchWithTimeout(getApiBaseUrl() + "/api/history", {
      method: "GET",
    });

    var data = await parseJsonSafely(response);

    if (!response.ok) {
      var serverMessage =
        data && typeof data.error === "string"
          ? data.error
          : "Failed to load analysis history (status " + response.status + ").";
      throw new Error(serverMessage);
    }

    if (!Array.isArray(data)) {
      throw new Error("Unexpected response format from /api/history.");
    }

    return data;
  }

  /**
   * Checks GET /api/health to verify backend connectivity.
   */
  async function checkHealth() {
    var response = await fetchWithTimeout(getApiBaseUrl() + "/api/health", {
      method: "GET",
    });

    var data = await parseJsonSafely(response);
    return response.ok && data && data.status === "ok";
  }

  global.ProofCheckApi = {
    DEFAULT_API_BASE_URL: DEFAULT_API_BASE_URL,
    getApiBaseUrl: getApiBaseUrl,
    analyzeContent: analyzeContent,
    fetchHistory: fetchHistory,
    checkHealth: checkHealth,
  };
})(window);
