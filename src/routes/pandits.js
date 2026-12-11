import { Router } from "express";
import mongoose from "mongoose";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireRole } from "../middleware/requireRole.js";
import { PanditProfile } from "../models/PanditProfile.js";
import { User } from "../models/User.js";
import { serializePandit } from "../utils/serializers.js";

export const panditsRouter = Router();

panditsRouter.get("/", async (_req, res) => {
  const pandits = await PanditProfile.find({ approved: true })
    .sort({ rating: -1 })
    .lean();
  return res.json(pandits.map(serializePandit));
});

panditsRouter.get(
  "/admin",
  requireAuth,
  requireRole("admin"),
  async (_req, res) => {
    const pandits = await PanditProfile.find().sort({ createdAt: -1 }).lean();
    return res.json(pandits.map(serializePandit));
  }
);

panditsRouter.get(
  "/me",
  requireAuth,
  requireRole("pandit"),
  async (req, res) => {
    const profile = await PanditProfile.findOne({ userId: req.auth.userId });
    if (!profile) return res.status(404).json({ message: "Pandit profile not found" });
    return res.json(serializePandit(profile));
  }
);

panditsRouter.patch(
  "/me",
  requireAuth,
  requireRole("pandit"),
  async (req, res) => {
    const { name, city, languages, bio, experienceYears, specialties } =
      req.body ?? {};

    if (
      typeof name !== "string" ||
      !name.trim() ||
      name.trim().length > 100 ||
      (city !== undefined && (typeof city !== "string" || city.length > 100)) ||
      (bio !== undefined && (typeof bio !== "string" || bio.length > 2000)) ||
      (experienceYears !== undefined &&
        (!Number.isInteger(experienceYears) || experienceYears < 0)) ||
      (languages !== undefined &&
        (!Array.isArray(languages) ||
          languages.length > 20 ||
          languages.some((value) => typeof value !== "string"))) ||
      (specialties !== undefined &&
        (!Array.isArray(specialties) ||
          specialties.length > 50 ||
          specialties.some((value) => typeof value !== "string")))
    ) {
      return res.status(400).json({ message: "Invalid pandit profile details" });
    }

    const profile = await PanditProfile.findOneAndUpdate(
      { userId: req.auth.userId },
      {
        $set: {
          name: name.trim(),
          ...(city !== undefined && { city: city.trim() }),
          ...(bio !== undefined && { bio: bio.trim() }),
          ...(experienceYears !== undefined && { experienceYears }),
          ...(languages !== undefined && {
            languages: languages.map((value) => value.trim()).filter(Boolean),
          }),
          ...(specialties !== undefined && {
            specialties: specialties.map((value) => value.trim()).filter(Boolean),
          }),
        },
      },
      { new: true, runValidators: true }
    );
    if (!profile) return res.status(404).json({ message: "Pandit profile not found" });

    await User.findByIdAndUpdate(req.auth.userId, { name: name.trim() });
    return res.json(serializePandit(profile));
  }
);

panditsRouter.patch(
  "/:id/approval",
  requireAuth,
  requireRole("admin"),
  async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "Pandit not found" });
    }
    if (typeof req.body?.approved !== "boolean") {
      return res.status(400).json({ message: "Approved must be true or false" });
    }

    const pandit = await PanditProfile.findByIdAndUpdate(
      req.params.id,
      { approved: req.body.approved, available: req.body.approved },
      { new: true, runValidators: true }
    );
    if (!pandit) return res.status(404).json({ message: "Pandit not found" });
    return res.json(serializePandit(pandit));
  }
);

panditsRouter.get("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: "Pandit not found" });
  }
  const pandit = await PanditProfile.findOne({
    _id: req.params.id,
    approved: true,
  }).lean();
  if (!pandit) return res.status(404).json({ message: "Pandit not found" });
  return res.json(serializePandit(pandit));
});
