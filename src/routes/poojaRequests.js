import { Router } from "express";
import mongoose from "mongoose";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireRole } from "../middleware/requireRole.js";
import { PanditProfile } from "../models/PanditProfile.js";
import { Pooja } from "../models/Pooja.js";
import { PoojaRequest } from "../models/PoojaRequest.js";
import { serializePoojaRequest } from "../utils/serializers.js";

export const poojaRequestsRouter = Router();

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
  let slug = base;
  let suffix = 2;
  while (slug && (await Pooja.exists({ slug }))) {
    slug = `${base}-${suffix++}`;
  }
  return slug;
}

poojaRequestsRouter.use(requireAuth);

poojaRequestsRouter.get("/", async (req, res) => {
  let query;
  if (req.auth.role === "admin") {
    query = {};
  } else if (req.auth.role === "pandit") {
    query = { requestedBy: req.auth.userId };
  } else {
    return res.status(403).json({ message: "You do not have permission" });
  }

  const requests = await PoojaRequest.find(query).sort({ createdAt: -1 }).lean();
  return res.json(requests.map(serializePoojaRequest));
});

poojaRequestsRouter.post("/", requireRole("pandit"), async (req, res) => {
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
    return res.status(400).json({ message: "Suggested price must be zero or more" });
  }

  const existingPooja = await Pooja.findOne({
    name: { $regex: `^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
    published: true,
  });
  if (existingPooja) {
    return res.status(409).json({ message: "This pooja is already in the catalog" });
  }

  const duplicate = await PoojaRequest.findOne({
    requestedBy: req.auth.userId,
    nameKey: name.toLowerCase(),
    status: "pending",
  });
  if (duplicate) {
    return res.status(409).json({ message: "You already have a pending request for this pooja" });
  }

  const profile = await PanditProfile.findOne({ userId: req.auth.userId });
  if (!profile) {
    return res.status(404).json({ message: "Pandit profile not found" });
  }

  const request = await PoojaRequest.create({
    requestedBy: req.auth.userId,
    requestedByName: profile.name,
    requestedByEmail: req.auth.email,
    name,
    nameKey: name.toLowerCase(),
    nameHi: typeof req.body.nameHi === "string" ? req.body.nameHi.trim() : name,
    duration: typeof req.body.duration === "string" ? req.body.duration.trim() : "1–2 hrs",
    basePrice,
    description,
    category: typeof req.body.category === "string" ? req.body.category.trim() : "Home",
    image: typeof req.body.image === "string" ? req.body.image.trim() : "",
  });

  return res.status(201).json(serializePoojaRequest(request));
});

poojaRequestsRouter.patch(
  "/:id/review",
  requireRole("admin"),
  async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "Request not found" });
    }

    const status = req.body?.status;
    if (status !== "approved" && status !== "rejected") {
      return res.status(400).json({ message: "Status must be approved or rejected" });
    }

    const current = await PoojaRequest.findOne({
      _id: req.params.id,
      status: "pending",
    });
    if (!current) return res.status(404).json({ message: "Pending request not found" });

    if (status === "approved") {
      const slug = await uniqueSlug(current.name);
      if (!slug) {
        return res.status(400).json({ message: "Pooja name must contain letters or numbers" });
      }

      await Pooja.create({
        slug,
        name: current.name,
        nameHi: current.nameHi,
        duration: current.duration,
        basePrice: current.basePrice,
        description: current.description,
        category: current.category,
        image: current.image,
        published: true,
      });
    }

    const request = await PoojaRequest.findOneAndUpdate(
      { _id: current.id, status: "pending" },
      {
        status,
        adminNote:
          status === "rejected" && typeof req.body.adminNote === "string"
            ? req.body.adminNote.trim().slice(0, 1000)
            : null,
        reviewedAt: new Date(),
      },
      { new: true, runValidators: true }
    );
    if (!request) {
      return res.status(409).json({ message: "Request has already been reviewed" });
    }

    return res.json(serializePoojaRequest(request));
  }
);
