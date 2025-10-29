-- Users Table (für Admin-Zugang)
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Torten/Produkte Table
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT,
  price REAL NOT NULL,
  image_url TEXT,
  category TEXT,
  available INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Bestellungen Table
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT,
  customer_address TEXT,
  total_price REAL NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Bestellpositionen Table
CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL,
  product_id INTEGER NOT NULL,
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  price REAL NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Index für bessere Performance
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_products_available ON products(available);

-- Beispiel Admin User (Passwort: admin123)
-- Hash generiert mit: bcrypt.hash('admin123', 10)
INSERT INTO users (email, password_hash, name, role) 
VALUES ('admin@pensn.at', '$2a$10$84PIUtB3/CxQ8WMamJXDDO83jp7XXO5cKA4yoqHzNxgVGfzx2dPwi', 'Admin', 'admin');

-- Beispiel Torten
INSERT INTO products (name, description, price, category, image_url) VALUES
  ('Sachertorte', 'Klassische Wiener Sachertorte mit Marillenmarmelade', 45.00, 'Schokolade', 'https://images.unsplash.com/photo-1578985545062-69928b1d9587'),
  ('Schwarzwälder Kirschtorte', 'Schokoladenbiskuit mit Kirschen und Sahne', 42.00, 'Schokolade', 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c'),
  ('Erdbeer-Sahne-Torte', 'Luftiger Biskuit mit frischen Erdbeeren', 38.00, 'Frucht', 'https://images.unsplash.com/photo-1565958011703-44f9829ba187'),
  ('Apfelstrudel-Torte', 'Zimtiger Apfelgenuss als Torte', 35.00, 'Frucht', 'https://images.unsplash.com/photo-1621303837174-89787a7d4729'),
  ('Nuss-Nougat-Torte', 'Haselnuss-Biskuit mit Nougatcreme', 40.00, 'Nuss', 'https://images.unsplash.com/photo-1586985289688-ca3cf47d3e6e'),
  ('Zitronentorte', 'Fruchtig-frische Zitronencreme', 36.00, 'Frucht', 'https://images.unsplash.com/photo-1519915212116-7cfef71f1d3e');

