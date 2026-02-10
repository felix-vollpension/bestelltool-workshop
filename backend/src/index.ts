import { Hono } from "hono";
import { cors } from "hono/cors";
import { Env } from "./types";
import { rateLimitNormal, rateLimitStrict } from "./middleware/rateLimit";
import products from "./routes/products";
import orders from "./routes/orders";
import auth from "./routes/auth";
import locations from "./routes/locations";
import reports from "./routes/reports";

const app = new Hono<{ Bindings: Env }>();

// CORS für Frontend - eingeschränkt auf erlaubte Domains
app.use(
  "/*",
  cors({
    origin: ["https://pensn-frontend.pages.dev", "http://localhost:5173", "http://localhost:3000"],
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

// Rate Limiting für alle API-Endpunkte
app.use("/api/*", rateLimitNormal);

// Strengeres Rate Limiting für Auth-Endpunkte (Login)
app.use("/api/auth/login", rateLimitStrict);

// Health Check
app.get("/", (c) => {
  return c.json({
    message: "Pensn Tortenbestellung API",
    version: "1.1.0",
    status: "healthy",
  });
});

// Routes
app.route("/api/products", products);
app.route("/api/orders", orders);
app.route("/api/auth", auth);
app.route("/api/locations", locations);
app.route("/api/reports", reports);

export default app;
