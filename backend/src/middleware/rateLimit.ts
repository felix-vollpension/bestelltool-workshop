import { Context, Next } from "hono";
import { Env } from "../types";

// In-Memory Rate Limiting Store (für Cloudflare Workers ohne KV)
// Hinweis: Bei mehreren Worker-Instanzen nicht 100% zuverlässig,
// für Production sollte Cloudflare KV oder Durable Objects verwendet werden
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

interface RateLimitConfig {
  windowMs: number; // Zeitfenster in Millisekunden
  maxRequests: number; // Max. Anfragen pro Zeitfenster
}

// Cleanup alte Einträge
function cleanup() {
  const now = Date.now();
  for (const [key, value] of rateLimitStore.entries()) {
    if (value.resetTime < now) {
      rateLimitStore.delete(key);
    }
  }
}

export function rateLimit(config: RateLimitConfig) {
  return async (c: Context<{ Bindings: Env }>, next: Next) => {
    // Cleanup alle 100 Requests
    if (rateLimitStore.size > 1000) {
      cleanup();
    }

    // IP-Adresse ermitteln (Cloudflare spezifisch)
    const ip =
      c.req.header("CF-Connecting-IP") ||
      c.req.header("X-Forwarded-For")?.split(",")[0] ||
      "unknown";

    const key = `${ip}:${c.req.path}`;
    const now = Date.now();

    const current = rateLimitStore.get(key);

    if (!current || current.resetTime < now) {
      // Neues Zeitfenster starten
      rateLimitStore.set(key, {
        count: 1,
        resetTime: now + config.windowMs,
      });
    } else {
      // Zähler erhöhen
      current.count++;

      if (current.count > config.maxRequests) {
        const retryAfter = Math.ceil((current.resetTime - now) / 1000);
        return c.json(
          {
            error: "Too many requests. Please try again later.",
            retryAfter,
          },
          429
        );
      }
    }

    await next();
  };
}

// Vordefinierte Rate Limits
export const rateLimitStrict = rateLimit({
  windowMs: 60 * 1000, // 1 Minute
  maxRequests: 10, // 10 Anfragen pro Minute (für Login)
});

export const rateLimitNormal = rateLimit({
  windowMs: 60 * 1000, // 1 Minute
  maxRequests: 60, // 60 Anfragen pro Minute
});

export const rateLimitRelaxed = rateLimit({
  windowMs: 60 * 1000, // 1 Minute
  maxRequests: 120, // 120 Anfragen pro Minute (für öffentliche Endpunkte)
});
