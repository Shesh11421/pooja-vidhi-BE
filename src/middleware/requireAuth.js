import jwt from "jsonwebtoken";
import { getRequiredEnv } from "../config/env.js";
import { User } from "../models/User.js";

export async function requireAuth(req, res, next) {
  const authorization = req.get("authorization");
  const match = authorization?.match(/^Bearer\s+(.+)$/i);

  if (!match) {
    return res.status(401).json({ message: "Authentication required" });
  }

  let payload;
  try {
    payload = jwt.verify(match[1], getRequiredEnv("JWT_SECRET"));
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  if (typeof payload === "string" || typeof payload.sub !== "string") {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  const user = await User.findById(payload.sub).select("name email role");
  if (!user) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  req.auth = {
    userId: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
  return next();
}
