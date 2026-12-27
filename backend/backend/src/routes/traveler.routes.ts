import express from "express";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  goLive,
  goOffline,
  getLiveTravelers
} from "../controllers/traveler.controller.js";

const router = express.Router();

router.post("/live", requireAuth, asyncHandler(goLive));
router.post("/offline", requireAuth, asyncHandler(goOffline));
router.get("/live", asyncHandler(getLiveTravelers));

export default router;