import { Router } from "express";
import mongoose from "mongoose";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireRole } from "../middleware/requireRole.js";
import { Booking } from "../models/Booking.js";
import { PanditProfile } from "../models/PanditProfile.js";
import { Pooja } from "../models/Pooja.js";
import { serializeBooking } from "../utils/serializers.js";

export const bookingsRouter = Router();

bookingsRouter.use(requireAuth);

bookingsRouter.get("/", async (req, res) => {
  let query = {};
  if (req.auth.role === "user") {
    query = { userId: req.auth.userId };
  } else if (req.auth.role === "pandit") {
    const profile = await PanditProfile.findOne({ userId: req.auth.userId }).select("_id");
    if (!profile) return res.json([]);
    query = { panditId: profile.id };
  }

  let bookingQuery = Booking.find(query).sort({ createdAt: -1 });
  const requestedLimit = Number(req.query.limit);
  if (Number.isFinite(requestedLimit) && requestedLimit > 0) {
    bookingQuery = bookingQuery.limit(Math.min(requestedLimit, 200));
  }
  const bookings = await bookingQuery.lean();
  return res.json(bookings.map(serializeBooking));
});

bookingsRouter.post("/", requireRole("user"), async (req, res) => {
  const {
    panditId,
    poojaSlug,
    date,
    time,
    contactName,
    contactPhone,
    address,
    notes,
  } = req.body ?? {};

  if (
    !mongoose.isValidObjectId(panditId) ||
    typeof poojaSlug !== "string" ||
    typeof date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    typeof time !== "string" ||
    !/^\d{2}:\d{2}$/.test(time) ||
    typeof contactName !== "string" ||
    !contactName.trim() ||
    typeof contactPhone !== "string" ||
    !contactPhone.trim() ||
    typeof address !== "string" ||
    !address.trim()
  ) {
    return res.status(400).json({ message: "Complete all required booking details" });
  }

  const [pandit, pooja] = await Promise.all([
    PanditProfile.findOne({
      _id: panditId,
      approved: true,
      available: true,
    }),
    Pooja.findOne({ slug: poojaSlug, published: true }),
  ]);
  if (!pandit) return res.status(404).json({ message: "Available pandit not found" });
  if (!pooja) return res.status(404).json({ message: "Published pooja not found" });

  const booking = await Booking.create({
    userId: req.auth.userId,
    panditId: pandit.id,
    poojaId: pooja.id,
    poojaName: pooja.name,
    panditName: pandit.name,
    contactName: contactName.trim().slice(0, 100),
    contactPhone: contactPhone.trim().slice(0, 30),
    date,
    time,
    address: address.trim().slice(0, 1000),
    notes: typeof notes === "string" ? notes.trim().slice(0, 2000) : "",
    amount: pooja.basePrice || pandit.priceFrom,
  });

  return res.status(201).json(serializeBooking(booking));
});

bookingsRouter.patch("/:id/status", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: "Booking not found" });
  }
  const { status } = req.body ?? {};
  const allowedStatuses =
    req.auth.role === "admin"
      ? ["pending", "confirmed", "completed", "cancelled"]
      : ["confirmed", "cancelled"];
  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ message: "Invalid booking status" });
  }

  const query = { _id: req.params.id };
  if (req.auth.role === "pandit") {
    const profile = await PanditProfile.findOne({ userId: req.auth.userId }).select("_id");
    if (!profile) return res.status(403).json({ message: "You do not have permission" });
    query.panditId = profile.id;
    query.status = "pending";
  } else if (req.auth.role !== "admin") {
    return res.status(403).json({ message: "You do not have permission" });
  }

  const booking = await Booking.findOneAndUpdate(
    query,
    { status },
    { new: true, runValidators: true }
  );
  if (!booking) return res.status(404).json({ message: "Booking not found" });
  return res.json(serializeBooking(booking));
});
