import { Request, Response, NextFunction } from "express";

export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
  console.error(err);

  const status = typeof err?.status === "number" ? err.status : 500;
  const isProduction = process.env.NODE_ENV === "production";

  if (isProduction && status >= 500) {
    return res.status(status).json({ error: "Internal server error" });
  }

  res.status(status).json({ error: err?.message || "Something went wrong" });
}
