import mongoose from "mongoose";
import { getRequiredEnv } from "./env.js";
import { defaultPandits, defaultPoojas } from "../seed/defaults.js";
import { PanditProfile } from "../models/PanditProfile.js";
import { Pooja } from "../models/Pooja.js";

export async function connectToDatabase() {
  await mongoose.connect(getRequiredEnv("MONGO_URI"), {
    serverSelectionTimeoutMS: 10000,
  });

  if ((await Pooja.countDocuments()) === 0) {
    await Pooja.insertMany(defaultPoojas);
  }

  if ((await PanditProfile.countDocuments()) === 0) {
    await PanditProfile.insertMany(defaultPandits);
  }

  console.log("Connected to MongoDB");
}
