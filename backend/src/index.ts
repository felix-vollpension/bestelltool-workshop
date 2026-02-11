import { Hono } from "hono";
import { cors } from "hono/cors";
import { Env } from "./types";
import { rateLimitNormal, rateLimitStrict } from "./middleware/rateLimit";
import products from "./routes/products";
import orders from "./routes/orders";
import auth from "./routes/auth";
import locations from "./routes/locations";
import reports from "./routes/reports";
import feedback from "./routes/feedback";

const app = new Hono<{ Bindings: Env }>();

// CORS für Frontend - erlaubt alle Origins für jetzt (kann später eingeschränkt werden)
app.use(
  "/*",
  cors({
    origin: (origin) => {
      // Allow all pages.dev subdomains, localhost, and the main frontend
      if (!origin) return "https://pensn-frontend.pages.dev";
      if (origin.endsWith(".pages.dev")) return origin;
      if (origin.includes("localhost")) return origin;
      return "https://pensn-frontend.pages.dev";
    },
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    credentials: true,
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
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
app.route("/api/feedback", feedback);

export default app;
