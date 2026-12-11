import { Router } from "express";
import mongoose from "mongoose";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireRole } from "../middleware/requireRole.js";
import { Pooja } from "../models/Pooja.js";
import { serializePooja } from "../utils/serializers.js";

export const poojasRouter = Router();

function slugify(name) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\u0900-\u097f]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-+/g, "-");
}

async function uniqueSlug(name) {
  const base = slugify(name);
  if (!base) return "";

  let slug = base;
  let suffix = 2;
  while (await Pooja.exists({ slug })) {
    slug = `${base}-${suffix++}`;
  }
  return slug;
}

poojasRouter.get("/", async (_req, res) => {
  const poojas = await Pooja.find({ published: true })
    .sort({ createdAt: -1 })
    .lean();
  return res.json(poojas.map(serializePooja));
});

poojasRouter.get(
  "/admin",
  requireAuth,
  requireRole("admin"),
  async (_req, res) => {
    const poojas = await Pooja.find().sort({ createdAt: -1 }).lean();
    return res.json(poojas.map(serializePooja));
  }
);

poojasRouter.post("/", requireAuth, requireRole("admin"), async (req, res) => {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  const description =
    typeof req.body?.description === "string"
      ? req.body.description.trim()
      : "";
  const basePrice = Number(req.body?.basePrice);

  if (!name || name.length > 120 || !description || description.length > 3000) {
    return res.status(400).json({ message: "A valid name and description are required" });
  }
  if (!Number.isFinite(basePrice) || basePrice < 0) {
    return res.status(400).json({ message: "Base price must be zero or more" });
  }

  const slug = await uniqueSlug(name);
  if (!slug) {
    return res.status(400).json({ message: "Pooja name must contain letters or numbers" });
  }

  const pooja = await Pooja.create({
    slug,
    name,
    nameHi: typeof req.body.nameHi === "string" ? req.body.nameHi.trim() : name,
    duration: typeof req.body.duration === "string" ? req.body.duration.trim() : "1–2 hrs",
    basePrice,
    description,
    category: typeof req.body.category === "string" ? req.body.category.trim() : "Home",
    image: typeof req.body.image === "string" ? req.body.image.trim() : "",
    published: req.body.published !== false,
  });

  return res.status(201).json(serializePooja(pooja));
});

poojasRouter.patch("/:id", requireAuth, requireRole("admin"), async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: "Pooja not found" });
  }
  if (typeof req.body?.published !== "boolean") {
    return res.status(400).json({ message: "Published must be true or false" });
  }

  const pooja = await Pooja.findByIdAndUpdate(
    req.params.id,
    { published: req.body.published },
    { new: true, runValidators: true }
  );
  if (!pooja) return res.status(404).json({ message: "Pooja not found" });

  return res.json(serializePooja(pooja));
});
