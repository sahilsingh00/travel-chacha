import express from "express";
import cors from "cors";

import authRoutes from "./routes/auth.routes.js";
import knowledgeRoutes from "./routes/knowledge.routes.js";
import destinationsRoutes from "./routes/destinations.routes.js";
import goaTestRoutes from "./routes/goa-test.routes.js";
import tripsRoutes from "./routes/trips.routes.js";
import expensesRoutes from "./routes/expenses.routes.js";
import postsRoutes from "./routes/posts.routes.js";
import buddiesRoutes from "./routes/buddies.routes.js";
import chatRoutes from "./routes/chat.routes.js";
import aiRoutes from "./routes/ai.routes.js";
import redditRoutes from "./routes/reddit.routes.js";
import communityRoutes from "./routes/community.routes.js";
import { errorHandler } from "./middleware/errorHandler.js";
import travelerRoutes from "./routes/traveler.routes.js";
import bookingRoutes from "./routes/booking.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import uploadRoutes from "./routes/upload.routes.js";
import usersRoutes from "./routes/users.routes.js";
import followRoutes from "./routes/follow.routes.js";
import followersRoutes from "./routes/followers.routes.js";

export function createApp() {
  const app = express();

  const isProduction = process.env.NODE_ENV === "production";
  const configuredOrigins = (process.env.CORS_ORIGIN || "")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);

  const devDefaultOrigins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
  ];

  const allowedOrigins = isProduction
    ? configuredOrigins
    : configuredOrigins.length > 0
      ? configuredOrigins
      : devDefaultOrigins;

  if (isProduction && allowedOrigins.length === 0) {
    console.warn("[CORS] CORS_ORIGIN is not configured in production; cross-origin requests will be rejected.");
  }

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) {
          return callback(null, true);
        }
        if (allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(null, false);
      },
      credentials: true,
    })
  );
  app.use(express.json());

  app.get("/api/health", (_req, res) => res.json({ ok: true }));

  app.use("/api/auth", authRoutes);
  app.use("/api/destinations", destinationsRoutes);
  app.use("/api/knowledge", knowledgeRoutes);
  if (!isProduction) {
    app.use("/api/goa-test", goaTestRoutes);
  }
  // /api/trips/generate and /api/chat/ask — must come BEFORE tripsRoutes
  app.use("/api", aiRoutes);
  app.use("/api/trips", tripsRoutes);
  app.use("/api/expenses", expensesRoutes);
  app.use("/api/posts", postsRoutes);
  app.use("/api/buddies", buddiesRoutes);
  app.use("/api/chats", chatRoutes);
  app.use("/api/reddit", redditRoutes);
  app.use("/api/travelers", travelerRoutes);
  app.use("/api/community", communityRoutes);
  app.use("/api/booking", bookingRoutes);
  app.use("/api/admin", adminRoutes);
  app.use("/api/upload", uploadRoutes);
  app.use("/api/users", usersRoutes);
  app.use("/api/follow", followRoutes);
  app.use("/api", followersRoutes);

  app.use(errorHandler);

  return app;
}
 
