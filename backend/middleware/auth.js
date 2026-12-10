const jwt = require("jsonwebtoken");
const User = require("../models/User");
const HttpError = require("../utils/HttpError");

const requireAuth = async (req, _res, next) => {
  const authorization = req.get("authorization") || "";
  const [scheme, token] = authorization.split(" ");

  if (scheme !== "Bearer" || !token) {
    return next(new HttpError(401, "Please sign in to continue."));
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return next(new HttpError(401, "Your session is invalid or has expired."));
  }

  const user = await User.findById(payload.sub);
  if (!user || !user.isActive) {
    return next(new HttpError(401, "This account is unavailable."));
  }
  req.user = user;
  return next();
};

const requireRole = (...roles) => (req, _res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new HttpError(403, "You do not have permission to perform this action."));
  }
  return next();
};

module.exports = { requireAuth, requireRole };
