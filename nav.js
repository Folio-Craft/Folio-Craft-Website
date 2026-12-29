/**
 * Folio Craft — Shared Navigation & Cart Storage Helper
 * 1. Auto-hides .top-nav on scroll down, shows on load / scroll up (all devices).
 * 2. Persists cart in localStorage across shop.html and product.html.
 */

(function () {
  // Smart hide/show top bar
  let lastY = window.scrollY;
  let ticking = false;

  function onScroll() {
    const nav = document.querySelector(".top-nav");
    if (!nav) return;
    const y = window.scrollY;

    if (y <= 10) {
      nav.classList.remove("nav-hidden");
    } else if (y > lastY && y > 64) {
      nav.classList.add("nav-hidden");
    } else if (y < lastY) {
      nav.classList.remove("nav-hidden");
    }
    lastY = y;
    ticking = false;
  }

  window.addEventListener("scroll", () => {
    if (!ticking) {
      window.requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });

  // Shared Cart Store (localStorage)
  const CART_KEY = "folio_craft_cart_v1";

  window.folioCart = {
    getAll() {
      try {
        return JSON.parse(localStorage.getItem(CART_KEY) || "{}");
      } catch {
        return {};
      }
    },
    setAll(cartObj) {
      localStorage.setItem(CART_KEY, JSON.stringify(cartObj));
    },
    getQty(id) {
      const c = this.getAll();
      return c[id] || 0;
    },
    update(id, delta) {
      const c = this.getAll();
      const next = (c[id] || 0) + Number(delta);
      if (next <= 0) delete c[id];
      else c[id] = next;
      this.setAll(c);
      return c;
    },
    clear() {
      localStorage.removeItem(CART_KEY);
    }
  };
})();
