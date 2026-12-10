const jwt = require("jsonwebtoken");
const User = require("../models/User");
const HttpError = require("../utils/HttpError");
const { validateCredentials } = require("../utils/validation");

const createToken = (user) =>
  jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: "7d" });

const register = async (req, res) => {
  const { name, email, password } = req.body || {};
  validateCredentials({ name, email, password }, true);

  const normalizedEmail = email.trim().toLowerCase();
  if (await User.exists({ email: normalizedEmail })) {
    throw new HttpError(409, "An account with this email already exists.");
  }

  const user = await User.create({ name: name.trim(), email: normalizedEmail, password });
  res.status(201).json({
    success: true,
    data: { user, token: createToken(user) }
  });
};

const login = async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
    throw new HttpError(400, "Email and password are required.");
  }
  if (Buffer.byteLength(password, "utf8") > 72) {
    throw new HttpError(401, "Email or password is incorrect.");
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
  if (!user || !user.isActive || !(await user.comparePassword(password))) {
    throw new HttpError(401, "Email or password is incorrect.");
  }

  res.json({ success: true, data: { user, token: createToken(user) } });
};

const currentUser = (req, res) => {
  res.json({ success: true, data: { user: req.user } });
};

module.exports = { register, login, currentUser };
