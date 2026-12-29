/**
 * Folio Craft — Shared SKU Product Data Structure & Catalog
 * Used by: index.html, shop.html, showcase.html, admin.html
 */

class Product {
  constructor({
    id,
    sku,
    name,
    description = "",
    price = 0,
    voucherPrice = null,
    makingCost = 0,
    sheetsNeeded = 0,
    stockQty = 0,
    isActive = true,
    category = "Utility",
    folderPath = "",
    images = []
  }) {
    this.id = id;
    this.sku = sku || `FC-${String(id).padStart(3, "0")}`;
    this.name = name;
    this.description = description;
    this.price = Number(price);
    this.voucherPrice = voucherPrice !== null ? Number(voucherPrice) : Math.round(this.price * 0.8);
    this.makingCost = Number(makingCost);
    this.sheetsNeeded = Number(sheetsNeeded);
    this._stockQty = Math.max(0, Number(stockQty));
    this.isActive = Boolean(isActive);
    this.category = category;
    this.folderPath = folderPath ? (folderPath.endsWith("/") ? folderPath : folderPath + "/") : "";
    this.images = Array.isArray(images) ? images : [];
  }

  // --- Getters & Computed Properties ---
  get stockQty() {
    return this._stockQty;
  }

  set stockQty(val) {
    this._stockQty = Math.max(0, Number(val) || 0);
  }

  get marginAmount() {
    return Math.max(0, this.price - this.makingCost);
  }

  get marginPercent() {
    if (this.price <= 0) return 0;
    return Number((((this.price - this.makingCost) / this.price) * 100).toFixed(1));
  }

  get stockStatus() {
    if (this._stockQty <= 0) return "out-of-stock";
    if (this._stockQty <= 5) return "low-stock";
    return "in-stock";
  }

  get stockLabel() {
    if (this._stockQty <= 0) return "Made to Order";
    if (this._stockQty <= 5) return `Only ${this._stockQty} left`;
    return `${this._stockQty} in stock`;
  }

  get imagePaths() {
    if (!this.folderPath || this.images.length === 0) return [];
    return this.images.map(file => this.folderPath + file);
  }

  get primaryImage() {
    return this.imagePaths[0] || "assets/web_logo.svg";
  }

  get url() {
    return `shop.html?item=${this.id}`;
  }

  // --- Helpers for Shop & Checkout ---
  getEffectivePrice(useVoucher = false) {
    return useVoucher ? this.voucherPrice : this.price;
  }

  isAvailable(requestedQty = 1) {
    return this.isActive && this._stockQty >= requestedQty;
  }

  toOrderItem(qty, useVoucher = false) {
    return {
      product_id: this.id,
      product_name: this.name,
      qty: Number(qty),
      unit_price: this.getEffectivePrice(useVoucher),
      unit_cost: this.makingCost,
      sheets_per_unit: this.sheetsNeeded
    };
  }

  // --- Stock Management ---
  adjustStock(delta) {
    this._stockQty = Math.max(0, this._stockQty + Number(delta));
    return this._stockQty;
  }

  async syncStockToSupabase(sbClient) {
    const { data, error } = await sbClient
      .from("products")
      .update({ stock_qty: this._stockQty })
      .eq("id", this.id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  // Merge a raw Supabase row into this SKU
  mergeRemoteRow(row) {
    if (!row) return this;
    if (row.name !== undefined) this.name = row.name;
    if (row.description !== undefined) this.description = row.description;
    if (row.price !== undefined) this.price = Number(row.price);
    if (row.voucher_price !== undefined) this.voucherPrice = Number(row.voucher_price);
    if (row.making_cost !== undefined) this.makingCost = Number(row.making_cost);
    if (row.sheets_needed !== undefined) this.sheetsNeeded = Number(row.sheets_needed);
    if (row.stock_qty !== undefined) this._stockQty = Math.max(0, Number(row.stock_qty));
    if (row.is_active !== undefined) this.isActive = Boolean(row.is_active);
    return this;
  }
}

// Local SKU registry (maps Supabase IDs to local asset folders & image lists)
const DEFAULT_SKU_SEED = [
  new Product({
    id: 1,
    sku: "FC-BM-01",
    name: "Seed-Embedded Bookmark",
    description: "Embedded with live basil & marigold seeds; zero-chemical.",
    price: 20,
    voucherPrice: 16,
    makingCost: 4.0,
    sheetsNeeded: 3,
    stockQty: 25,
    category: "Stationery",
    folderPath: "assets/products/seed-bookmark/",
    images: [] // e.g. ["main.jpg", "back.jpg"]
  }),
  new Product({
    id: 2,
    sku: "FC-SP-02",
    name: "Direct-Soil Seed Pots (Pair)",
    description: "Biodegradable pots planted directly in soil; prevents root shock.",
    price: 30,
    voucherPrice: 24,
    makingCost: 6.5,
    sheetsNeeded: 8,
    stockQty: 15,
    category: "Garden",
    folderPath: "assets/products/seed-pots/",
    images: []
  }),
  new Product({
    id: 3,
    sku: "FC-CS-03",
    name: "Pressed Coaster Set (4-Pack)",
    description: "Thick cold-pressed discs with stamped Folio Craft logo.",
    price: 50,
    voucherPrice: 40,
    makingCost: 9.5,
    sheetsNeeded: 12,
    stockQty: 10,
    category: "Desk",
    folderPath: "assets/products/coasters/",
    images: []
  }),
  new Product({
    id: 4,
    sku: "FC-DO-04",
    name: "Modular Desk Organizer",
    description: "4 mm rigid walls for pens & clips; lightweight & drop-proof.",
    price: 75,
    voucherPrice: 60,
    makingCost: 14.0,
    sheetsNeeded: 18,
    stockQty: 6,
    category: "Desk",
    folderPath: "assets/products/desk-organizer/",
    images: []
  }),
  new Product({
    id: 5,
    sku: "FC-MC-05",
    name: "Mini Dish / Catch-All (7 cm)",
    description: "Hand-shaped smooth finish dish for rings, coins & keys.",
    price: 35,
    voucherPrice: 28,
    makingCost: 7.0,
    sheetsNeeded: 6,
    stockQty: 12,
    category: "Home",
    folderPath: "assets/products/mini-catch-all/",
    images: []
  })
];

class ProductCatalog {
  constructor(initialProducts = []) {
    this.items = initialProducts;
    this._listeners = [];
  }

  onChange(fn) {
    if (typeof fn === "function") this._listeners.push(fn);
  }

  _emit() {
    this._listeners.forEach(fn => fn(this.items));
  }

  getAll() {
    return this.items;
  }

  getActive() {
    return this.items.filter(p => p.isActive);
  }

  getById(id) {
    return this.items.find(p => Number(p.id) === Number(id)) || null;
  }

  getBySku(sku) {
    return this.items.find(p => p.sku.toLowerCase() === String(sku).toLowerCase()) || null;
  }

  getTotalSheetsInStock() {
    return this.items.reduce((sum, p) => sum + p.sheetsNeeded * p.stockQty, 0);
  }

  async loadFromSupabase(sbClient) {
    if (!sbClient) return this.items;
    const { data, error } = await sbClient
      .from("products")
      .select("*")
      .order("id", { ascending: true });

    if (error || !data) return this.items;

    data.forEach(row => {
      const existing = this.getById(row.id);
      if (existing) {
        existing.mergeRemoteRow(row);
      } else {
        this.items.push(
          new Product({
            id: row.id,
            name: row.name,
            description: row.description,
            price: row.price,
            voucherPrice: row.voucher_price,
            makingCost: row.making_cost,
            sheetsNeeded: row.sheets_needed,
            stockQty: row.stock_qty,
            isActive: row.is_active
          })
        );
      }
    });

    this._emit();
    return this.items;
  }
}

window.Product = Product;
window.ProductCatalog = ProductCatalog;
window.folioCatalog = new ProductCatalog(DEFAULT_SKU_SEED);
