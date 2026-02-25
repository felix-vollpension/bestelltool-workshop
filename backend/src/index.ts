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

// CORS — nur bekannte Origins erlauben
const ALLOWED_ORIGINS = [
  "https://pensn-frontend.pages.dev",
  "http://localhost:3000",
  "http://localhost:5173",
];

app.use(
  "/*",
  cors({
    origin: (origin) => {
      if (!origin) return ALLOWED_ORIGINS[0];
      if (ALLOWED_ORIGINS.includes(origin)) return origin;
      return ALLOWED_ORIGINS[0];
    },
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    credentials: true,
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  })
);

// Security Headers
app.use("/*", async (c, next) => {
  await next();
  c.header("X-Content-Type-Options", "nosniff");
  c.header("X-Frame-Options", "DENY");
  c.header("X-XSS-Protection", "1; mode=block");
  c.header("Referrer-Policy", "strict-origin-when-cross-origin");
  c.header("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
});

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
