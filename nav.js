window.folioCart = (function () {
  const CART_KEY = "folio_craft_cart_v1";

  function load() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY) || "{}");
    } catch {
      return {};
    }
  }

  function save(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }

  return {
    getAll() {
      return load();
    },
    getQty(id) {
      const cart = load();
      return Number(cart[String(id)] || 0);
    },
    update(id, delta) {
      const cart = load();
      const key = String(id);
      const next = (Number(cart[key] || 0) + Number(delta));
      if (next <= 0) {
        delete cart[key];
      } else {
        cart[key] = next;
      }
      save(cart);
      return next;
    },
    clear() {
      localStorage.removeItem(CART_KEY);
    }
  };
})();

/* One-by-one scale-into-view observer */
(function () {
  function initScaleReveals() {
    const selectors = [
      ".full-band",
      ".gallery-card",
      ".info-card",
      ".kpi-card",
      ".member-col",
      ".admin-order-card",
      ".product-detail-layout"
    ];

    const items = document.querySelectorAll(selectors.join(","));
    if (!items.length) return;

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("fc-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -20px 0px" });

    items.forEach((el, idx) => {
      el.classList.add("fc-scale-item");
      el.style.transitionDelay = `${(idx % 4) * 55}ms`;
      observer.observe(el);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initScaleReveals);
  } else {
    initScaleReveals();
  }
})();
