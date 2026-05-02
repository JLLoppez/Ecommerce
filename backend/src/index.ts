import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { PrismaClient } from "@prisma/client";

import authRoutes from "./routes/auth.routes";
import productRoutes from "./routes/product.routes";
import cartRoutes from "./routes/cart.routes";
import orderRoutes from "./routes/order.routes";
import paymentRoutes from "./routes/payment.routes";
import adminRoutes from "./routes/admin.routes";

export const prisma = new PrismaClient();

const app = express();
const PORT = process.env.PORT || 5000;

/* =========================================================
   TRUST PROXY (IMPORTANT for Render / Nginx / VPS)
========================================================= */
app.set("trust proxy", 1);

/* =========================================================
   SECURITY HEADERS
========================================================= */
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

/* =========================================================
   CORS (HARDENED)
========================================================= */
const allowedOrigins = [
  process.env.CLIENT_URL,
  "http://localhost:5173",
].filter(Boolean) as string[];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow mobile apps / Postman (no origin)
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("CORS blocked for origin: " + origin));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  })
);

/* =========================================================
   LOGGING
========================================================= */
app.use(morgan("dev"));

/* =========================================================
   WEBHOOK (MUST BE BEFORE JSON BODY PARSER)
========================================================= */
app.use(
  "/api/payments/stripe-webhook",
  express.raw({ type: "application/json" })
);

/* =========================================================
   BODY PARSERS
========================================================= */
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

/* =========================================================
   ROUTES
========================================================= */
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/admin", adminRoutes);

/* =========================================================
   HEALTH CHECK
========================================================= */
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

/* =========================================================
   404 HANDLER
========================================================= */
app.use((_req, res) => {
  res.status(404).json({ message: "Route not found" });
});

/* =========================================================
   GLOBAL ERROR HANDLER
========================================================= */
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("🔥 Error:", err);

  res.status(err.status || 500).json({
    message: err.message || "Internal server error",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
});

/* =========================================================
   START SERVER
========================================================= */
async function bootstrap() {
  try {
    await prisma.$connect();
    console.log("✅ PostgreSQL connected via Prisma");

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("❌ DB connection failed:", error);
    process.exit(1);
  }
}

bootstrap();

/* =========================================================
   GRACEFUL SHUTDOWN (VERY IMPORTANT)
========================================================= */
process.on("SIGINT", async () => {
  console.log("🛑 Shutting down server...");

  await prisma.$disconnect();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  console.log("🛑 SIGTERM received");

  await prisma.$disconnect();
  process.exit(0);
});
