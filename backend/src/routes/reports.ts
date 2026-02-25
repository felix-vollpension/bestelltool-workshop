import { Hono } from "hono";
import { Env } from "../types";
import { authMiddleware, requireRole } from "../middleware/auth";

const reports = new Hono<{ Bindings: Env }>();

interface ReportItem {
  product_id: number;
  product_name: string;
  category: string | null;
  product_type: string;
  location_id: number | null;
  location_name: string | null;
  quantity: number;
  unit_price: number;
  total_value: number;
}

interface ReportSummary {
  total_orders: number;
  total_items: number;
  total_value: number;
  by_location: Array<{
    location_id: number | null;
    location_name: string | null;
    order_count: number;
    item_count: number;
    total_value: number;
  }>;
  by_product: Array<{
    product_id: number;
    product_name: string;
    category: string | null;
    product_type: string;
    total_quantity: number;
    total_value: number;
  }>;
}

// GET Aggregierte Reportdaten (nur Admin)
reports.get("/", authMiddleware, requireRole("admin"), async (c) => {
  try {
    const from = c.req.query("from");
    const to = c.req.query("to");
    const locationId = c.req.query("location_id");
    const productType = c.req.query("product_type");
    const orderType = c.req.query("order_type");

    if (!from || !to) {
      return c.json({ error: "From and to date parameters are required" }, 400);
    }

    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(from) || !dateRegex.test(to)) {
      return c.json({ error: "Date parameters must be in YYYY-MM-DD format" }, 400);
    }

    // Basis-Query aufbauen
    let whereConditions = ["o.delivery_date >= ?", "o.delivery_date <= ?"];
    let params: (string | number)[] = [from, to];

    if (locationId) {
      whereConditions.push("o.location_id = ?");
      params.push(parseInt(locationId));
    }

    if (orderType) {
      whereConditions.push("o.order_type = ?");
      params.push(orderType);
    }

    if (productType) {
      whereConditions.push("p.product_type = ?");
      params.push(productType);
    }

    const whereClause = whereConditions.join(" AND ");

    // Detaillierte Daten pro Produkt und Standort
    const { results: items } = await c.env.DB.prepare(
      `SELECT
        oi.product_id,
        oi.product_name,
        p.category,
        COALESCE(p.product_type, 'backwerk') as product_type,
        o.location_id,
        l.name as location_name,
        SUM(oi.quantity) as quantity,
        oi.price as unit_price,
        SUM(oi.quantity * oi.price) as total_value
      FROM order_items oi
      JOIN orders o ON oi.order_id = o.id
      LEFT JOIN products p ON oi.product_id = p.id
      LEFT JOIN locations l ON o.location_id = l.id
      WHERE ${whereClause}
      GROUP BY oi.product_id, o.location_id
      ORDER BY l.name, p.category, oi.product_name`
    )
      .bind(...params)
      .all<ReportItem>();

    // Zusammenfassung nach Standort
    const { results: byLocation } = await c.env.DB.prepare(
      `SELECT
        o.location_id,
        l.name as location_name,
        COUNT(DISTINCT o.id) as order_count,
        SUM(oi.quantity) as item_count,
        SUM(oi.quantity * oi.price) as total_value
      FROM orders o
      JOIN order_items oi ON o.id = oi.order_id
      LEFT JOIN products p ON oi.product_id = p.id
      LEFT JOIN locations l ON o.location_id = l.id
      WHERE ${whereClause}
      GROUP BY o.location_id
      ORDER BY l.name`
    )
      .bind(...params)
      .all<{
        location_id: number | null;
        location_name: string | null;
        order_count: number;
        item_count: number;
        total_value: number;
      }>();

    // Zusammenfassung nach Produkt
    const { results: byProduct } = await c.env.DB.prepare(
      `SELECT
        oi.product_id,
        oi.product_name,
        p.category,
        COALESCE(p.product_type, 'backwerk') as product_type,
        SUM(oi.quantity) as total_quantity,
        SUM(oi.quantity * oi.price) as total_value
      FROM order_items oi
      JOIN orders o ON oi.order_id = o.id
      LEFT JOIN products p ON oi.product_id = p.id
      LEFT JOIN locations l ON o.location_id = l.id
      WHERE ${whereClause}
      GROUP BY oi.product_id
      ORDER BY p.category, oi.product_name`
    )
      .bind(...params)
      .all<{
        product_id: number;
        product_name: string;
        category: string | null;
        product_type: string;
        total_quantity: number;
        total_value: number;
      }>();

    // Gesamtzahlen
    const totals = {
      total_orders: byLocation.reduce((sum, loc) => sum + loc.order_count, 0),
      total_items: byLocation.reduce((sum, loc) => sum + loc.item_count, 0),
      total_value: byLocation.reduce((sum, loc) => sum + loc.total_value, 0),
    };

    const summary: ReportSummary = {
      ...totals,
      by_location: byLocation,
      by_product: byProduct,
    };

    return c.json({
      period: { from, to },
      filters: { location_id: locationId, product_type: productType, order_type: orderType },
      items,
      summary,
    });
  } catch (error) {
    console.error("Report error:", error);
    return c.json({ error: "Failed to generate report" }, 500);
  }
});

// GET CSV Export (nur Admin)
reports.get("/export/csv", authMiddleware, requireRole("admin"), async (c) => {
  try {
    const from = c.req.query("from");
    const to = c.req.query("to");
    const locationId = c.req.query("location_id");
    const productType = c.req.query("product_type");

    if (!from || !to) {
      return c.json({ error: "From and to date parameters are required" }, 400);
    }

    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(from) || !dateRegex.test(to)) {
      return c.json({ error: "Date parameters must be in YYYY-MM-DD format" }, 400);
    }

    // Query aufbauen
    let whereConditions = ["o.delivery_date >= ?", "o.delivery_date <= ?"];
    let params: (string | number)[] = [from, to];

    if (locationId) {
      whereConditions.push("o.location_id = ?");
      params.push(parseInt(locationId));
    }

    if (productType) {
      whereConditions.push("p.product_type = ?");
      params.push(productType);
    }

    const whereClause = whereConditions.join(" AND ");

    const { results: items } = await c.env.DB.prepare(
      `SELECT
        o.delivery_date,
        o.delivery_time,
        o.order_type,
        CASE WHEN o.order_type = 'internal' THEN o.orderer_name ELSE o.customer_name END as besteller,
        COALESCE(l.name, o.customer_address, 'Extern') as zielort,
        oi.product_name as produkt,
        p.category as kategorie,
        COALESCE(p.product_type, 'backwerk') as produkttyp,
        oi.quantity as menge,
        oi.price as einzelpreis,
        (oi.quantity * oi.price) as gesamt
      FROM order_items oi
      JOIN orders o ON oi.order_id = o.id
      LEFT JOIN products p ON oi.product_id = p.id
      LEFT JOIN locations l ON o.location_id = l.id
      WHERE ${whereClause}
      ORDER BY o.delivery_date, o.delivery_time, l.name, oi.product_name`
    )
      .bind(...params)
      .all<{
        delivery_date: string;
        delivery_time: string;
        order_type: string;
        besteller: string;
        zielort: string;
        produkt: string;
        kategorie: string | null;
        produkttyp: string;
        menge: number;
        einzelpreis: number;
        gesamt: number;
      }>();

    // CSV erstellen
    const headers = [
      "Lieferdatum",
      "Lieferzeit",
      "Bestelltyp",
      "Besteller",
      "Zielort",
      "Produkt",
      "Kategorie",
      "Produkttyp",
      "Menge",
      "Einzelpreis",
      "Gesamt",
    ];

    const csvRows = [headers.join(";")];

    for (const item of items) {
      const row = [
        item.delivery_date || "",
        item.delivery_time || "",
        item.order_type === "internal" ? "Intern" : "Extern",
        item.besteller || "",
        item.zielort || "",
        item.produkt || "",
        item.kategorie || "",
        item.produkttyp === "backwerk" ? "Backwerk" : "Merchandising",
        item.menge.toString(),
        item.einzelpreis.toFixed(2).replace(".", ","),
        item.gesamt.toFixed(2).replace(".", ","),
      ];
      csvRows.push(row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(";"));
    }

    const csv = csvRows.join("\n");

    // CSV-Datei zurueckgeben
    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="report_${from}_${to}.csv"`,
      },
    });
  } catch (error) {
    console.error("CSV export error:", error);
    return c.json({ error: "Failed to export CSV" }, 500);
  }
});

export default reports;
