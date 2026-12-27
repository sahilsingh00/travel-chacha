import { Router } from "express";
import { GoaDatasetService } from "../services/dataset/GoaDatasetService.js";

const router = Router();

router.get("/", (_req, res) => {
  if (process.env.NODE_ENV === "production") {
    return res.status(404).json({ error: "Not found" });
  }

  const knowledge = GoaDatasetService.getKnowledge();

  if (!knowledge) {
    return res.status(503).json({
      success: false,
      error: "Goa dataset is not loaded",
    });
  }

  res.json({
    success: true,
    destination: knowledge.destination,
    source_files: knowledge.sourceFiles.map(
      (file) => file.fileName
    ),
    counts: {
      source_files: knowledge.sourceFiles.length,
      destinations: knowledge.destinations.length,
      itineraries: knowledge.itineraries.length,
      expenses: knowledge.expenses.length,
      practical_information:
        knowledge.practicalInformation.length,
      claims: knowledge.claims.length,
      promotional_offers:
        knowledge.promotionalOffers.length,
    },
  });
});

export default router;