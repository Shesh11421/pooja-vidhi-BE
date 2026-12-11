import mongoose from "mongoose";

const poojaSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    nameHi: { type: String, default: "", trim: true, maxlength: 120 },
    duration: { type: String, default: "1–2 hrs", trim: true, maxlength: 80 },
    basePrice: { type: Number, default: 0, min: 0 },
    description: { type: String, default: "", maxlength: 3000 },
    category: { type: String, default: "Home", trim: true, maxlength: 80 },
    image: { type: String, default: "" },
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Pooja = mongoose.model("Pooja", poojaSchema);
