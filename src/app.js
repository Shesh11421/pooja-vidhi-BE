import cors from "cors";
import express from "express";
import mongoose from "mongoose";
import { authRouter } from "./routes/auth.js";
import { bookingsRouter } from "./routes/bookings.js";
import { panditsRouter } from "./routes/pandits.js";
import { poojaRequestsRouter } from "./routes/poojaRequests.js";
import { poojasRouter } from "./routes/poojas.js";

export const app = express();

app.use(
  cors({
    origin: [process.env.FRONTEND_URL, "http://localhost:3000"].filter(Boolean),
  })
);
app.use(express.json({ limit: "10kb" }));

app.get("/api/health", (_req, res) => {
  const connected = mongoose.connection.readyState === 1;

  return res.status(connected ? 200 : 503).json({
    status: connected ? "ok" : "unavailable",
    database: connected ? "connected" : "disconnected",
  });
});

app.use("/api/auth", authRouter);
app.use("/api/poojas", poojasRouter);
app.use("/api/pandits", panditsRouter);
app.use("/api/pooja-requests", poojaRequestsRouter);
app.use("/api/bookings", bookingsRouter);

app.use("/api", (_req, res) => {
  return res.status(404).json({ message: "API route not found" });
});

app.use((err, _req, res, next) => {
  console.error("API request failed:", err.name, err.message);

  if (res.headersSent) {
    return next(err);
  }

  if (err.code === 11000) {
    const message = err.keyPattern?.email
      ? "An account with this email already exists"
      : "A record with the provided unique value already exists";
    return res.status(409).json({ message });
  }
  if (err.name === "ValidationError" || err.name === "CastError") {
    return res.status(400).json({ message: "Invalid request data" });
  }

  return res.status(500).json({ message: "Internal server error" });
});
