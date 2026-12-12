import { Router } from "express";
import bcrypt from "bcryptjs";
import { createHash, randomBytes } from "node:crypto";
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

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

async function sendVerificationEmail(user, token) {
  const verificationUrl = new URL("/api/auth/verify-email", getRequiredEnv("API_URL"));
  verificationUrl.searchParams.set("token", token);
  const emailFrom = getRequiredEnv("EMAIL_FROM").trim();
  const senderMatch = emailFrom.match(/^(.*?)\s*<([^<>]+)>$/);
  const sender = senderMatch
    ? { name: senderMatch[1].trim(), email: senderMatch[2].trim() }
    : { email: emailFrom };
  const safeName = escapeHtml(user.name);
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": getRequiredEnv("BREVO_API_KEY"),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      sender,
      to: [{ email: user.email, name: user.name }],
      subject: "Verify your email address",
      htmlContent: `<p>Hi ${safeName},</p><p>Please verify your email address to finish creating your account.</p><p><a href="${verificationUrl.toString()}">Verify email address</a></p><p>This link expires in 24 hours.</p>`,
      textContent: `Hi ${user.name},\n\nVerify your email address to finish creating your account:\n${verificationUrl.toString()}\n\nThis link expires in 24 hours.`,
    }),
  });

  if (!response.ok) {
    const details = (await response.text()).slice(0, 500);
    throw new Error(`Brevo rejected verification email with status ${response.status}: ${details}`);
  }
}

function verificationPage(res, { verified, frontendUrl }) {
  const title = verified ? "Email verified" : "Verification link invalid";
  const message = verified
    ? "Your email address has been verified. You can now sign in."
    : "This verification link is invalid or has expired. Please register again or contact support.";
  const safeFrontendUrl = escapeHtml(frontendUrl);

  return res
    .status(verified ? 200 : 400)
    .type("html")
    .send(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title></head><body><main><h1>${title}</h1><p>${message}</p><a href="${safeFrontendUrl}">Return to website</a></main></body></html>`);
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
  const token = randomBytes(32).toString("hex");
  const user = await User.create({
    name,
    email,
    phone,
    role,
    passwordHash,
    emailVerified: false,
    emailVerificationTokenHash: createHash("sha256").update(token).digest("hex"),
    emailVerificationExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
  });

  if (role === "pandit") {
    await PanditProfile.create({
      userId: user.id,
      name,
      city,
      languages: ["Hindi"],
    });
  }

  try {
    await sendVerificationEmail(user, token);
  } catch (error) {
    const cleanupResults = await Promise.allSettled([
      User.deleteOne({ _id: user._id }),
      role === "pandit"
        ? PanditProfile.deleteOne({ userId: user.id })
        : Promise.resolve(),
    ]);
    if (cleanupResults.some((result) => result.status === "rejected")) {
      console.error("Failed to clean up account after verification email delivery failed");
    }
    console.error("Verification email delivery failed:", error.message);
    return res.status(502).json({
      message: "Could not send verification email. Please try again.",
    });
  }

  return res.status(201).json({
    message: "Check Your Email",
    details: `We've sent a verification link to "${email}".`,
  });
});

authRouter.get("/verify-email", async (req, res) => {
  const token = typeof req.query.token === "string" ? req.query.token : "";
  const frontendUrl = getRequiredEnv("FRONTEND_URL").replace(/\/+$/, "");

  if (!/^[a-f0-9]{64}$/i.test(token)) {
    return verificationPage(res, { verified: false, frontendUrl });
  }

  const tokenHash = createHash("sha256").update(token).digest("hex");
  const user = await User.findOne({
    emailVerificationTokenHash: tokenHash,
    emailVerificationExpiresAt: { $gt: new Date() },
  }).select("+emailVerificationTokenHash +emailVerificationExpiresAt");

  if (!user) {
    return verificationPage(res, { verified: false, frontendUrl });
  }

  user.emailVerified = true;
  user.emailVerificationTokenHash = undefined;
  user.emailVerificationExpiresAt = undefined;
  await user.save();

  return verificationPage(res, { verified: true, frontendUrl });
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

  if (!user.emailVerified) {
    return res.status(403).json({ message: "Please verify your email before signing in" });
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
