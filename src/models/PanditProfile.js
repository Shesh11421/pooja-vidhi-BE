import mongoose from "mongoose";

const panditProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      unique: true,
      sparse: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    city: { type: String, default: "", trim: true, maxlength: 100 },
    languages: { type: [String], default: [] },
    experienceYears: { type: Number, default: 0, min: 0 },
    rating: { type: Number, default: 4.5, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    priceFrom: { type: Number, default: 2000, min: 0 },
    specialties: { type: [String], default: [] },
    bio: { type: String, default: "", maxlength: 2000 },
    image: { type: String, default: "" },
    available: { type: Boolean, default: true },
    approved: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const PanditProfile = mongoose.model("PanditProfile", panditProfileSchema);
