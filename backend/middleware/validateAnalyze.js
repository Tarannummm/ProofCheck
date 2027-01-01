// Checks the size of the content before it reaches the analysis route.
// 2000 characters is the same limit the frontend already uses.
const MAX_CONTENT_LENGTH = 2000;

function validateAnalyzeRequest(req, res, next) {
  const { content } = req.body || {};

  if (typeof content === "string" && content.length > MAX_CONTENT_LENGTH) {
    return res.status(400).json({
      error: `Content is too long. Maximum ${MAX_CONTENT_LENGTH} characters allowed.`,
    });
  }

  next();
}

module.exports = validateAnalyzeRequest;