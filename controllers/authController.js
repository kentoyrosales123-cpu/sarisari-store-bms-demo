const jwt = require("jsonwebtoken");
const User = require("../models/User");

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

exports.register = async (req, res) => {
  try {
    const { name, storeName, email, password } = req.body;
    if (!name || !storeName || !email || !password)
      return res.status(400).json({ message: "All fields are required." });
    if (password.length < 6)
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters." });
    const exists = await User.findOne({ email });
    if (exists)
      return res.status(400).json({ message: "Email is already registered." });
    const user = await User.create({ name, storeName, email, password });
    res.status(201).json({
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        storeName: user.storeName,
        email: user.email,
        trialStartedAt: user.trialStartedAt,
        trialEndsAt: user.trialEndsAt,
        isTrialActive: user.isTrialActive,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Registration failed." });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res
        .status(400)
        .json({ message: "Email and password are required." });
    const user = await User.findOne({ email });
    if (user && user.trialEndsAt && new Date() > user.trialEndsAt) {
      user.isTrialActive = false;
      await user.save();

      return res.status(403).json({
        message:
          "Your 7-day free trial has expired. Please contact the system owner to activate your account.",
      });
    }
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ message: "Invalid email or password." });
    res.json({
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        storeName: user.storeName,
        email: user.email,
        trialStartedAt: user.trialStartedAt,
        trialEndsAt: user.trialEndsAt,
        isTrialActive: user.isTrialActive,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Login failed." });
  }
};

exports.me = async (req, res) => res.json({ user: req.user });
