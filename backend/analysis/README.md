# ProofCheck Analysis Engine (Member 2)

Rule-based and educational only. It does NOT guarantee that a message is safe or fake, and it does not scan for malware or fact-check.

## How to use (for Member 3)

In `backend/server.js` or a route file:

```javascript
const { analyzeContent } = require("./analysis/analyzer");

const result = analyzeContent(req.body.type, req.body.content);

if (result.error) {
  return res.status(400).json(result);
}
res.json(result);
```

## Input

| Name | Type | Allowed values |
|---|---|---|
| `type` | string | `"text"` or `"url"` |
| `content` | string | The submitted message or URL (must not be empty) |

URLs must start with `http://` or `https://`.

## Output (success)

```json
{
  "score": 60,
  "riskLevel": "High",
  "warnings": [
    "Urgent language detected",
    "Sensitive information requested",
    "The message contains a website link"
  ],
  "recommendation": "Be very careful. Do not click suspicious links or share personal information."
}
```

- `score`: number from 0 to 100
- `riskLevel`: `"Low"` (0-29), `"Medium"` (30-59) or `"High"` (60-100)
- `warnings`: array of strings (empty array if nothing was detected)
- `recommendation`: string

## Output (error)

```json
{ "error": "Content must be a non-empty string." }
```

The backend should return HTTP status 400 when the result contains `error`.

Possible error messages:
- `Invalid type. Use 'text' or 'url'.`
- `Content must be a non-empty string.`
- `Please enter a valid http or https URL.`

## Scoring rules

Text:
- Urgent language: +20
- Sensitive information (password, OTP, PIN): +25
- Unrealistic prize or reward: +20
- Money or payment request: +20
- Website link: +15

URL:
- HTTP instead of HTTPS: +20
- IP address as hostname: +25
- Suspicious keywords in URL: +20
- URL longer than 100 characters: +10

Maximum score is 100. Each rule is counted once.

## Risk level naming

The analyzer returns `Low`, `Medium` and `High`.
The Results page currently shows `Low Risk`, `Medium Risk` and `High Risk`.
Proposal: the frontend adds the word " Risk" when displaying `riskLevel`.

## How to test

From the ProofCheck folder:

```
node backend\analysis\test-analyzer.js
```

Expected last line: `20 passed, 0 failed, 20 total`