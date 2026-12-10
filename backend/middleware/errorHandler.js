const HttpError = require("../utils/HttpError");

const errorHandler = (error, _req, res, _next) => {
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ success: false, message: "Request body must contain valid JSON." });
  }
  if (error.type === "entity.too.large") {
    return res.status(413).json({ success: false, message: "Request body is too large." });
  }

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "A record with these details already exists."
    });
  }

  if (error.name === "ValidationError") {
    const details = {};
    for (const [field, issue] of Object.entries(error.errors)) {
      details[field] = issue.message;
    }
    return res.status(400).json({
      success: false,
      message: "Please correct the submitted data.",
      details
    });
  }

  if (error.name === "CastError") {
    return res.status(400).json({ success: false, message: "The requested ID is invalid." });
  }

  const status = error instanceof HttpError ? error.status : 500;
  if (status >= 500) console.error(error);
  return res.status(status).json({
    success: false,
    message: status >= 500 ? "An unexpected server error occurred." : error.message,
    ...(error.details ? { details: error.details } : {})
  });
};

module.exports = errorHandler;
