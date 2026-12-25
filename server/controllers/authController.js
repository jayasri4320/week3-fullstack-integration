import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const makeToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
const safeUser = (user) => ({ id: user._id, name: user.name, email: user.email });

export async function register(req, res) {
  try {
    const { name, email, password } = req.body;
    if (!name?.trim() || !email?.trim() || !password) return res.status(400).json({ success: false, message: "Name, email and password are required." });
    if (password.length < 6) return res.status(400).json({ success: false, message: "Password must contain at least 6 characters." });
    const normalizedEmail = email.trim().toLowerCase();
    if (await User.findOne({ email: normalizedEmail })) return res.status(409).json({ success: false, message: "Email is already registered." });
    const user = await User.create({ name: name.trim(), email: normalizedEmail, password: await bcrypt.hash(password, 12) });
    res.status(201).json({ success: true, message: "Registration successful.", token: makeToken(user._id), user: safeUser(user) });
  } catch (error) { res.status(500).json({ success: false, message: "Registration failed.", error: error.message }); }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email?.trim().toLowerCase() });
    if (!user || !(await bcrypt.compare(password || "", user.password))) return res.status(401).json({ success: false, message: "Invalid email or password." });
    res.json({ success: true, message: "Login successful.", token: makeToken(user._id), user: safeUser(user) });
  } catch (error) { res.status(500).json({ success: false, message: "Login failed.", error: error.message }); }
}

export function me(req, res) { res.json({ success: true, user: safeUser(req.user) }); }