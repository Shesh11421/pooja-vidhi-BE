import mongoose from "mongoose";

const poojaRequestSchema = new mongoose.Schema(
  {
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    requestedByName: { type: String, required: true },
    requestedByEmail: { type: String, required: true, lowercase: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    nameKey: { type: String, required: true, lowercase: true, index: true },
    nameHi: { type: String, default: "", trim: true, maxlength: 120 },
    duration: { type: String, default: "1–2 hrs", trim: true, maxlength: 80 },
    basePrice: { type: Number, default: 0, min: 0 },
    description: { type: String, required: true, maxlength: 3000 },
    category: { type: String, default: "Home", trim: true, maxlength: 80 },
    image: { type: String, default: "" },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    adminNote: { type: String, default: null, maxlength: 1000 },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const PoojaRequest = mongoose.model("PoojaRequest", poojaRequestSchema);
