import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { getRequiredEnv } from "../config/env.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireRole } from "../middleware/requireRole.js";
import { PanditProfile } from "../models/PanditProfile.js";
import { User } from "../models/User.js";
import { serializeUser } from "../utils/serializers.js";

export const authRouter = Router();

function createToken(user) {
  return jwt.sign({}, getRequiredEnv("JWT_SECRET"), {
    subject: user.id,
    expiresIn: "1h",
  });
}

authRouter.post("/register", async (req, res) => {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  const email =
    typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const phone =
    typeof req.body?.phone === "string" ? req.body.phone.trim() : "";
  const password =
    typeof req.body?.password === "string" ? req.body.password : "";
  const role = req.body?.role ?? "user";
  const city = typeof req.body?.city === "string" ? req.body.city.trim() : "";

  if (!name || name.length > 100) {
    return res.status(400).json({ message: "Name is required (max 100 characters)" });
  }

  if (role !== "user" && role !== "pandit") {
    return res.status(400).json({ message: "Role must be user or pandit" });
  }

  if (!phone || phone.length > 30 || (role === "pandit" && !city)) {
    return res.status(400).json({ message: "A valid phone and pandit city are required" });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return res.status(400).json({ message: "A valid email is required" });
  }

  if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
    return res
      .status(400)
      .json({ message: "Password must be 8–72 bytes long" });
  }

  const existingUser = await User.exists({ email });
  if (existingUser) {
    return res.status(409).json({ message: "An account with this email already exists" });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, phone, role, passwordHash });
  if (role === "pandit") {
    await PanditProfile.create({
      userId: user.id,
      name,
      city,
      languages: ["Hindi"],
    });
  }

  return res.status(201).json({
    token: createToken(user),
    user: serializeUser(user),
  });
});

authRouter.post("/login", async (req, res) => {
  const email =
    typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password =
    typeof req.body?.password === "string" ? req.body.password : "";

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = await User.findOne({ email }).select("+passwordHash");
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  return res.json({
    token: createToken(user),
    user: serializeUser(user),
  });
});

authRouter.get("/me", requireAuth, (req, res) => {
  return res.json({
    user: {
      id: req.auth.userId,
      name: req.auth.name,
      email: req.auth.email,
      role: req.auth.role,
    },
  });
});

authRouter.post("/change-password", requireAuth, async (req, res) => {
  const currentPassword =
    typeof req.body?.currentPassword === "string" ? req.body.currentPassword : "";
  const newPassword =
    typeof req.body?.newPassword === "string" ? req.body.newPassword : "";

  if (!currentPassword || newPassword.length < 8 || Buffer.byteLength(newPassword, "utf8") > 72) {
    return res.status(400).json({ message: "New password must be 8–72 bytes long" });
  }

  const user = await User.findById(req.auth.userId).select("+passwordHash");
  if (!user || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
    return res.status(401).json({ message: "Current password is incorrect" });
  }

  user.passwordHash = await bcrypt.hash(newPassword, 12);
  await user.save();
  return res.json({ message: "Password changed successfully" });
});

authRouter.post("/forgot-password", (_req, res) => {
  return res.status(503).json({
    message: "Password reset email delivery is not configured",
  });
});
