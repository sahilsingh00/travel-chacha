import { Response } from "express";
import { AuthedRequest } from "../middleware/auth.js";
import TravelerLive from "../models/TravelerLive.js";

// 🟢 Go Live
export const goLive = async (req: AuthedRequest, res: Response) => {
  if (!req.userId) {
    return res.status(401).json({ error: "Not authenticated" });
  }

  const { locationName, lat, lng, budget, travelType, interests } = req.body;

  const expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000); // 2 hrs

  const traveler = await TravelerLive.findOneAndUpdate(
    { userId: req.userId },
    {
      userId: req.userId,
      locationName,
      lat,
      lng,
      budget,
      travelType,
      interests,
      isActive: true,
      expiresAt,
    },
    { upsert: true, new: true }
  );

  res.json(traveler);
};

// 🔴 Go Offline
export const goOffline = async (req: AuthedRequest, res: Response) => {
  if (!req.userId) {
    return res.status(401).json({ error: "Not authenticated" });
  }

  await TravelerLive.findOneAndUpdate(
    { userId: req.userId },
    { isActive: false }
  );

  res.json({ message: "Offline" });
};

// 🔍 Get Live Travelers
export const getLiveTravelers = async (
  req: AuthedRequest,
  res: Response
) => {
  const travelers = await TravelerLive.find({
    isActive: true,
    expiresAt: { $gt: new Date() },
  }).populate("userId", "name");

  res.json(travelers);
};
