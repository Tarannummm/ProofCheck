/**
 * ProofCheck Web Frontend — Shared API Service (Member 1)
 *
 * Centralizes backend communication for analyze.html and history.html
 * so API URLs are configurable in one place rather than hardcoded across pages.
 *
 * Configuration:
 * - Default base URL: http://localhost:5000
 * - Override via window.PROOFCHECK_API_BASE_URL or localStorage key "proofcheckApiBaseUrl"
 * - If authentication is added later by Member 3, an optional token stored in
 *   localStorage ("proofcheckAuthToken") is automatically attached as a Bearer header.
 */
(function (global) {
  "use strict";

  var DEFAULT_API_BASE_URL = "http://localhost:5000";
  var REQUEST_TIMEOUT_MS = 15000;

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

  function buildHeaders(includeJsonContentType) {
    var headers = {};
    if (includeJsonContentType) {
      headers["Content-Type"] = "application/json";
    }

    try {
      var token = (global.localStorage.getItem("proofcheckAuthToken") || "").trim();
      if (token) {
        headers["Authorization"] = "Bearer " + token;
      }
    } catch (_err) {
      // Ignore storage restrictions
    }

    return headers;
  }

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
        throw new Error("Request timed out. Please check whether the backend server is responding.");
      }
      throw new Error(
        "Unable to connect to the backend (" +
          getApiBaseUrl() +
          "). Please make sure the Express server is running."
      );
    } finally {
      clearTimeout(timerId);
    }
  }

  async function analyzeContent(type, content) {
    var response = await fetchWithTimeout(getApiBaseUrl() + "/api/analyze", {
      method: "POST",
      headers: buildHeaders(true),
      body: JSON.stringify({
        type: type,
        content: content,
      }),
    });

    var data = await parseJsonSafely(response);

    if (!response.ok) {
      throw new Error(
        (data && typeof data.error === "string" && data.error) ||
          "Analysis failed. Please try again."
      );
    }

    if (!data || typeof data !== "object") {
      throw new Error("Unexpected response format from /api/analyze.");
    }

    return data;
  }

  async function fetchHistory() {
    var response = await fetchWithTimeout(getApiBaseUrl() + "/api/history", {
      method: "GET",
      headers: buildHeaders(false),
    });

    var data = await parseJsonSafely(response);

    if (!response.ok) {
      throw new Error(
        (data && typeof data.error === "string" && data.error) ||
          "Failed to retrieve analysis history."
      );
    }

    if (!Array.isArray(data)) {
      throw new Error("Unexpected response format from /api/history.");
    }

    return data;
  }

  global.ProofCheckApi = {
    DEFAULT_API_BASE_URL: DEFAULT_API_BASE_URL,
    getApiBaseUrl: getApiBaseUrl,
    analyzeContent: analyzeContent,
    fetchHistory: fetchHistory,
  };
})(window);
