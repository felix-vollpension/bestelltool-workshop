import { Hono } from "hono";
import { cors } from "hono/cors";
import { Env } from "./types";
import products from "./routes/products";
import orders from "./routes/orders";
import auth from "./routes/auth";

const app = new Hono<{ Bindings: Env }>();

// CORS für Frontend
app.use(
  "/*",
  cors({
    origin: "*", // In Production: spezifische Domain
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
  })
);

// Health Check
app.get("/", (c) => {
  return c.json({
    message: "Pensn Tortenbestellung API",
    version: "1.0.0",
    status: "healthy",
  });
});

// Routes
app.route("/api/products", products);
app.route("/api/orders", orders);
app.route("/api/auth", auth);

export default app;
