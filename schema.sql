-- 1. Products table
CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  price NUMERIC NOT NULL,
  voucher_price NUMERIC NOT NULL,
  making_cost NUMERIC NOT NULL,
  sheets_needed INT NOT NULL DEFAULT 0,
  stock_qty INT NOT NULL DEFAULT 10,
  is_active BOOLEAN DEFAULT true
);

-- 2. Orders table
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_code TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  contact TEXT NOT NULL,
  use_voucher BOOLEAN DEFAULT false,
  total_amount NUMERIC NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending', -- pending | completed | cancelled
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Order items table
CREATE TABLE order_items (
  id SERIAL PRIMARY KEY,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  product_id INT REFERENCES products(id),
  product_name TEXT NOT NULL,
  qty INT NOT NULL,
  unit_price NUMERIC NOT NULL,
  unit_cost NUMERIC NOT NULL,
  sheets_per_unit INT NOT NULL
);

-- Pre-load Folio Craft products from your portfolio
INSERT INTO products (name, description, price, voucher_price, making_cost, sheets_needed, stock_qty) VALUES
  ('Seed-Embedded Bookmark', 'Embedded with live basil & marigold seeds; zero-chemical.', 20, 16, 4.0, 3, 25),
  ('Direct-Soil Seed Pots (Pair)', 'Biodegradable pots planted directly in soil; prevents root shock.', 30, 24, 6.5, 8, 15),
  ('Pressed Coaster Set (4-Pack)', 'Thick cold-pressed discs with stamped Folio Craft logo.', 50, 40, 9.5, 12, 10),
  ('Modular Desk Organizer', '4 mm rigid walls for pens & clips; lightweight & drop-proof.', 75, 60, 14.0, 18, 6),
  ('Mini Dish / Catch-All (7 cm)', 'Hand-shaped smooth finish dish for rings, coins & keys.', 35, 28, 7.0, 6, 12);

-- Security (Row Level Security)
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Public can READ products
CREATE POLICY "Public read products" ON products FOR SELECT USING (true);

-- Public can INSERT pre-orders
CREATE POLICY "Public insert orders" ON orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Public insert order_items" ON order_items FOR INSERT WITH CHECK (true);

-- Only logged-in Admin can READ/UPDATE orders & products
CREATE POLICY "Admin read orders" ON orders FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin update orders" ON orders FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Admin read order_items" ON order_items FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin update products" ON products FOR UPDATE TO authenticated USING (true);
