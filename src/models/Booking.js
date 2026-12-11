import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    panditId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PanditProfile",
      required: true,
    },
    poojaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Pooja",
      required: true,
    },
    poojaName: { type: String, required: true },
    panditName: { type: String, required: true },
    contactName: { type: String, required: true, maxlength: 100 },
    contactPhone: { type: String, required: true, maxlength: 30 },
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    time: { type: String, required: true, match: /^\d{2}:\d{2}$/ },
    address: { type: String, required: true, maxlength: 1000 },
    notes: { type: String, default: "", maxlength: 2000 },
    amount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["pending", "confirmed", "completed", "cancelled"],
      default: "pending",
    },
  },
  { timestamps: true }
);

bookingSchema.index({ userId: 1, createdAt: -1 });
bookingSchema.index({ panditId: 1, createdAt: -1 });

export const Booking = mongoose.model("Booking", bookingSchema);
