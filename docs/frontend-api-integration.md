# ProofCheck — Frontend & Extension API Integration Guide (Member 1)

This document describes the frontend and browser extension popup interfaces created on `feature/member-1-ai-integration` and their exact integration contracts with **Member 2 (AI Detection)**, **Member 3 (Backend/MongoDB)**, and **Member 4 (Browser Extension MV3)**.

---

## 1. Files Owned by Member 1

### Browser Extension Popup (`extension/`)
- `extension/popup.html` — MV3-safe popup UI (no external CDN scripts, no inline scripts).
- `extension/styles/popup.css` — Local stylesheet matching ProofCheck's dark slate/blue theme.
- `extension/services/apiService.js` — Centralized backend client (`POST /api/analyze`, `GET /api/history`, `GET /api/health`).
- `extension/utils/formatAnalysis.js` — Normalizes rule-based and AI response fields; never invents fake AI explanations when AI is unavailable.
- `extension/js/popup.js` — Popup controller, input validation, loading/empty/error states, and Member 4 selected-text integration boundary.

### Web Frontend (`frontend/`)
- `frontend/history.html` & `frontend/js/history.js` — Saved analysis history page connected to `GET /api/history` with risk filters and individual detail modal.
- `frontend/js/apiService.js` — Shared web API service with configurable backend base URL.
- `frontend/js/formatAnalysis.js` — Shared response formatter for `results.html` and `history.html`.
- `frontend/analyze.html` & `frontend/js/analyze.js` — Refactored to call `ProofCheckApi.analyzeContent(...)` instead of hardcoding the backend URL.
- `frontend/results.html` & `frontend/js/results.js` — Displays detected category and AI contextual explanation when returned by the backend, while clearly separating rule-based warning signs.

---

## 2. Backend URL Configuration

Both `extension/services/apiService.js` and `frontend/js/apiService.js` default to:

```text
http://localhost:5000
```

You can override this without editing code by setting either:
- `window.PROOFCHECK_API_BASE_URL = "https://your-api-url"`
- `localStorage.setItem("proofcheckApiBaseUrl", "https://your-api-url")`

If authentication is added later by Member 3, storing a token under `localStorage.setItem("proofcheckAuthToken", "<token>")` automatically attaches `Authorization: Bearer <token>` to web API calls.

---

## 3. Expected Backend API Contract (Members 2 & 3)

### `POST /api/analyze`

**Request Body:**
```json
{
  "type": "text",
  "content": "Congratulations! You won a prize. Send your password to claim it."
}
```

**Response (Rule-Based Only — current `main`):**
```json
{
  "score": 45,
  "riskLevel": "Medium",
  "warnings": [
    "Sensitive information requested",
    "Unrealistic prize or reward language detected"
  ],
  "recommendation": "Check the source carefully before taking any action."
}
```

**Response (Hybrid AI — Member 2's `feature/member-2-ai-detection`):**
```json
{
  "score": 60,
  "riskLevel": "High",
  "warnings": [
    "Sensitive information requested",
    "Unrealistic prize or reward language detected"
  ],
  "recommendation": "Do not share your password or personal information.",
  "category": "Phishing",
  "aiRiskLevel": "High",
  "aiExplanation": "The message uses prize-related language to encourage the user to share their password.",
  "aiAvailable": true
}
```

**Behavior when AI fields are missing or `aiAvailable === false`:**
- The UI displays an honest **AI Unavailable** status badge and message rather than fabricating an AI explanation.
- Rule-based score, risk level, warnings, and safety recommendation still render normally.

### `GET /api/history`

Returns a JSON array sorted newest first:
```json
[
  {
    "_id": "...",
    "type": "text",
    "content": "...",
    "score": 60,
    "riskLevel": "High",
    "warnings": ["..."],
    "recommendation": "...",
    "category": "Phishing",
    "aiRiskLevel": "High",
    "aiExplanation": "...",
    "aiAvailable": true,
    "createdAt": "2026-12-31T14:00:00.000Z"
  }
]
```
*(Older records without AI fields are handled gracefully.)*

---

## 4. Integration Boundary With Member 4 (Browser Extension MV3)

Member 4 owns `extension/manifest.json` and `extension/content.js`. To connect seamlessly with Member 1's popup:

1. **`manifest.json` (Manifest V3):**
   - Point `"action.default_popup"` to `"popup.html"`.
   - Include `"host_permissions": ["http://localhost:5000/*"]` so the popup can reach the local Express backend.
   - Include `"permissions": ["activeTab", "storage"]` (plus `"scripting"` / `"notifications"` if needed).

2. **Passing Selected Webpage Text to `extension/js/popup.js`:**
   `popup.js` automatically checks two channels when opened (or when the user clicks **↻ Get Selected**):
   - **Channel A (Preferred — Live Active Tab Message):**
     `popup.js` sends `{ type: "GET_SELECTED_TEXT" }` to the active tab via `chrome.tabs.sendMessage`.
     Member 4's `content.js` should respond with:
     ```javascript
     sendResponse({ text: window.getSelection().toString().trim() });
     ```
   - **Channel B (Fallback — Extension Storage):**
     If Member 4 saves highlighted text into `chrome.storage.local` under key `proofcheckSelectedText`, `popup.js` reads it automatically.
   - **Standalone Testing Fallback:**
     Opening `extension/popup.html?text=Your+sample+message` preloads the textarea in any normal browser tab without loading the extension.
