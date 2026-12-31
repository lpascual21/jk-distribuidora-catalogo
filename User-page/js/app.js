(function () {
  "use strict";

  // === CONFIGURACIÓN, ESTADO Y DOM: Inicio ===
  const products = (window.JK_PRODUCTS || []).map(function (p) {
    return Object.assign({}, p);
  });
  const config = window.JK_CONFIG || {
    currency: "$",
    instagramUrl: "https://www.instagram.com/jkalimentos.ve/",
    whatsappUrl: "#"
  };
  let currentFilter = "Todos";
  let cart = loadCart();

  const els = {
    header: document.querySelector(".site-header"),
    grid: document.getElementById("catalog"),
    filters: document.getElementById("filters"),
    drawer: document.getElementById("cart"),
    overlay: document.getElementById("overlay"),
    items: document.getElementById("cart-items"),
    total: document.getElementById("cart-total"),
    badge: document.getElementById("cart-badge"),
    open: document.getElementById("open-cart"),
    close: document.getElementById("close-cart"),
    clear: document.getElementById("clear-cart"),
    notice: document.getElementById("cart-notice"),
    year: document.getElementById("year"),
    walletBalance: document.querySelector("[data-wallet-balance]"),
    instagram: document.querySelectorAll("[data-link='instagram']"),
    whatsapp: document.querySelectorAll("[data-link='whatsapp']")
  };
  // === CONFIGURACIÓN, ESTADO Y DOM: Fin ===

  // === UTILIDADES DE PRECIO Y ESTADO: Inicio ===
  function formatPrice(n) {
    return (
      config.currency +
      " " +
      Number(n).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })
    );
  }

  function productById(id) {
    return products.find(function (p) {
      return p.id === id;
    });
  }

  function effectiveUnitPrice(product, qty) {
    const minQty = Number(product.minWholesaleQty) || 0;
    if (minQty > 0 && qty >= minQty) {
      return Number(product.wholesalePrice);
    }
    return Number(product.unitPrice);
  }

  function productStatus(product) {
    const status = product && product.status;
    if (
      status === "made_to_order" ||
      status === "daily_batch" ||
      status === "coming_soon" ||
      status === "sold_out"
    ) {
      return status;
    }
    if (!product || Number(product.stock) <= 0) return "sold_out";
    return "daily_batch";
  }

  function isOrderable(product) {
    const status = productStatus(product);
    return status === "made_to_order" || status === "daily_batch";
  }

  function statusLabel(status) {
    if (status === "made_to_order") return "Disponible bajo pedido";
    if (status === "daily_batch") return "Cupos del día";
    if (status === "coming_soon") return "Próximamente";
    return "Agotado";
  }

  function actionLabel(status) {
    if (status === "made_to_order" || status === "daily_batch") {
      return "Reservar / Consultar";
    }
    return statusLabel(status);
  }

  function totalUnits() {
    return cart.reduce(function (acc, i) {
      return acc + i.qty;
    }, 0);
  }

  function totalAmount() {
    return cart.reduce(function (acc, i) {
      const p = productById(i.id);
      if (!p) return acc;
      return acc + effectiveUnitPrice(p, i.qty) * i.qty;
    }, 0);
  }
  // === UTILIDADES DE PRECIO Y ESTADO: Fin ===

  // === PERSISTENCIA DEL CARRITO (localStorage): Inicio ===
  function saveCart() {
    try {
      localStorage.setItem("jk_cart", JSON.stringify(cart));
    } catch (e) {
      /* private mode or full storage */
    }
  }

  function loadCart() {
    try {
      const raw = localStorage.getItem("jk_cart");
      const data = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(data)) return [];
      return data.map(function (line) {
        return {
          id: line.id,
          qty: Number(line.qty != null ? line.qty : line.cantidad) || 1
        };
      });
    } catch (e) {
      return [];
    }
  }

  // Valida que los productos guardados sigan siendo ordenables, sin limitar la cantidad por stock
  function sanitizeCart() {
    cart = cart
      .map(function (line) {
        const p = productById(line.id);
        if (!p || !isOrderable(p)) return null;
        const qty = Math.max(1, Math.floor(Number(line.qty) || 1));
        return { id: p.id, qty: qty };
      })
      .filter(Boolean);
    saveCart();
  }
  // === PERSISTENCIA DEL CARRITO (localStorage): Fin ===

  // === RENDERIZADO (FILTROS, CATÁLOGO, CARRITO): Inicio ===
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderFilters() {
    const categories = ["Todos", "Postres", "Dulces", "Pasapalos"];

    els.filters.innerHTML = categories
      .map(function (cat) {
        const active = cat === currentFilter ? " is-active" : "";
        return (
          '<button type="button" class="filter-btn' +
          active +
          '" data-filter="' +
          escapeHtml(cat) +
          '">' +
          escapeHtml(cat) +
          "</button>"
        );
      })
      .join("");
  }

  function renderCatalog() {
    const list = products.filter(function (p) {
      return currentFilter === "Todos" || p.category === currentFilter;
    });

    if (!list.length) {
      els.grid.innerHTML = '<p class="empty">No hay productos en esta categoría.</p>';
      return;
    }

    els.grid.innerHTML = list
      .map(function (p) {
        const status = productStatus(p);
        const orderable = isOrderable(p);
        const label = statusLabel(status);
        const badge =
          status === "sold_out" || status === "coming_soon" ? label : "";

        const wholesaleHint =
          p.minWholesaleQty > 0
            ? '<p class="wholesale-hint">Desde ' +
              p.minWholesaleQty +
              " u.: " +
              formatPrice(p.wholesalePrice) +
              " c/u</p>"
            : "";

        return (
          '<article class="card' +
          (orderable ? "" : " is-sold-out") +
          '">' +
          '<div class="card-media">' +
          '<img class="product-img" src="' +
          escapeHtml(p.image) +
          '" alt="' +
          escapeHtml(p.name) +
          '" loading="lazy" />' +
          (badge
            ? '<em class="sold-out-badge">' + escapeHtml(badge) + "</em>"
            : "") +
          "</div>" +
          '<div class="card-body">' +
          '<p class="category">' +
          escapeHtml(p.category) +
          "</p>" +
          "<h3>" +
          escapeHtml(p.name) +
          "</h3>" +
          '<p class="desc">' +
          escapeHtml(p.description) +
          "</p>" +
          '<div class="card-meta">' +
          '<span class="price">' +
          formatPrice(p.unitPrice) +
          "</span>" +
          '<span class="stock' +
          (status === "sold_out" ? " stock-zero" : "") +
          '">' +
          escapeHtml(label) +
          "</span>" +
          "</div>" +
          wholesaleHint +
          '<button type="button" class="btn btn-gold" data-add="' +
          escapeHtml(p.id) +
          '"' +
          (orderable ? "" : " disabled") +
          ">" +
          escapeHtml(actionLabel(status)) +
          "</button>" +
          "</div></article>"
        );
      })
      .join("");
  }

  function renderCart() {
    const units = totalUnits();
    const formattedTotal = formatPrice(totalAmount());
    els.badge.textContent = String(units);
    els.badge.hidden = units === 0;
    els.total.textContent = formattedTotal;
    if (els.walletBalance) {
      els.walletBalance.textContent = formattedTotal;
    }

    if (!cart.length) {
      els.items.innerHTML =
        '<p class="empty">Tu pedido está vacío. Elige un sabor del catálogo.</p>';
      return;
    }

    els.items.innerHTML = cart
      .map(function (line) {
        const p = productById(line.id);
        if (!p) return "";
        const unit = effectiveUnitPrice(p, line.qty);
        const wholesaleNote =
          p.minWholesaleQty > 0 && line.qty >= p.minWholesaleQty
            ? " · precio mayoreo"
            : p.minWholesaleQty > 0
              ? " · mayoreo desde " + p.minWholesaleQty + " u."
              : "";

        return (
          '<div class="line">' +
          "<div>" +
          "<strong>" +
          escapeHtml(p.name) +
          "</strong>" +
          "<span>" +
          formatPrice(unit) +
          " c/u · " +
          escapeHtml(statusLabel(productStatus(p))) +
          wholesaleNote +
          "</span>" +
          "</div>" +
          '<div class="qty">' +
          '<button type="button" data-dec="' +
          escapeHtml(p.id) +
          '" aria-label="Quitar una unidad">−</button>' +
          '<input type="number" class="qty-input" min="1" step="1" inputmode="numeric" data-qty="' +
          escapeHtml(p.id) +
          '" value="' +
          line.qty +
          '" aria-label="Cantidad de ' +
          escapeHtml(p.name) +
          '" />' +
          '<button type="button" data-inc="' +
          escapeHtml(p.id) +
          '" aria-label="Agregar una unidad">+</button>' +
          '<button type="button" class="remove" data-rm="' +
          escapeHtml(p.id) +
          '">Quitar</button>' +
          "</div></div>"
        );
      })
      .join("");
  }
  // === RENDERIZADO (FILTROS, CATÁLOGO, CARRITO): Fin ===

  // === ACCIONES DEL CARRITO: Inicio ===
  // Agrega unidades al carrito solo si el estado permite pedidos (sin tope numérico de stock)
  function addToCart(id) {
    const p = productById(id);
    if (!p || !isOrderable(p)) return;
    const line = cart.find(function (i) {
      return i.id === id;
    });
    if (line) {
      line.qty += 1;
    } else {
      cart.push({ id: id, qty: 1 });
    }
    saveCart();
    paint();
  }

  // Ajusta la cantidad en el carrito manteniendo el bloqueo para coming_soon y sold_out
  function changeQty(id, delta) {
    const p = productById(id);
    const line = cart.find(function (i) {
      return i.id === id;
    });
    if (!p || !line) return;
    const next = line.qty + delta;
    if (delta > 0 && !isOrderable(p)) {
      notify("“" + p.name + "” no está disponible para pedidos.");
      return;
    }
    if (next <= 0) {
      cart = cart.filter(function (i) {
        return i.id !== id;
      });
    } else {
      line.qty = next;
    }
    saveCart();
    paint();
  }

  // Asigna una cantidad exacta desde el campo numérico, normalizando vacío, 0, negativos y decimales
  function setQty(id, rawValue) {
    const p = productById(id);
    const line = cart.find(function (i) {
      return i.id === id;
    });
    if (!p || !line) return;
    if (!isOrderable(p)) {
      notify("“" + p.name + "” no está disponible para pedidos.");
      paint();
      return;
    }
    const parsed = Math.floor(Number(rawValue));
    const nextQty = !Number.isFinite(parsed) || parsed < 1 ? 1 : parsed;
    line.qty = nextQty;
    saveCart();
    paint();
  }

  function removeFromCart(id) {
    cart = cart.filter(function (i) {
      return i.id !== id;
    });
    saveCart();
    paint();
  }

  function notify(msg) {
    els.notice.textContent = msg;
    els.notice.hidden = false;
    clearTimeout(notify._t);
    notify._t = setTimeout(function () {
      els.notice.hidden = true;
    }, 3200);
  }

  function openCart() {
    els.drawer.classList.add("is-open");
    els.overlay.classList.add("is-open");
    els.drawer.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
  }

  function closeCart() {
    els.drawer.classList.remove("is-open");
    els.overlay.classList.remove("is-open");
    els.drawer.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
  }

  function paint() {
    renderFilters();
    renderCatalog();
    renderCart();
  }

  function bindSocialLinks() {
    els.instagram.forEach(function (a) {
      a.href = config.instagramUrl;
    });
    els.whatsapp.forEach(function (a) {
      a.href = config.whatsappUrl;
    });
  }
  // === ACCIONES DEL CARRITO: Fin ===

  // === EVENTOS GLOBALES: Inicio ===
  document.addEventListener("click", function (e) {
    const filter = e.target.closest("[data-filter]");
    if (filter) {
      currentFilter = filter.getAttribute("data-filter");
      paint();
      return;
    }
    const add = e.target.closest("[data-add]");
    if (add) {
      addToCart(add.getAttribute("data-add"));
      return;
    }
    const inc = e.target.closest("[data-inc]");
    if (inc) {
      changeQty(inc.getAttribute("data-inc"), 1);
      return;
    }
    const dec = e.target.closest("[data-dec]");
    if (dec) {
      changeQty(dec.getAttribute("data-dec"), -1);
      return;
    }
    const rm = e.target.closest("[data-rm]");
    if (rm) {
      removeFromCart(rm.getAttribute("data-rm"));
    }
  });

  els.items.addEventListener("change", function (e) {
    const input = e.target.closest("[data-qty]");
    if (input) {
      setQty(input.getAttribute("data-qty"), input.value);
    }
  });
  els.items.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target.closest("[data-qty]")) {
      e.target.blur();
    }
  });

  els.open.addEventListener("click", openCart);
  els.close.addEventListener("click", closeCart);
  els.overlay.addEventListener("click", closeCart);
  els.clear.addEventListener("click", function () {
    cart = [];
    saveCart();
    paint();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeCart();
  });
  // === EVENTOS GLOBALES: Fin ===

  // === HEADER COMPACTO Y MÉTODOS DE PAGO: Inicio ===
  // Compacta el header al bajar usando rAF e histéresis para evitar tirones en móvil
  function setupCompactHeader() {
    if (!els.header) return;
    let isCompact = false;
    let ticking = false;
    const update = function () {
      ticking = false;
      const y = window.scrollY || window.pageYOffset || 0;
      if (!isCompact && y > 64) {
        isCompact = true;
        els.header.classList.add("is-compact");
      } else if (isCompact && y < 16) {
        isCompact = false;
        els.header.classList.remove("is-compact");
      }
    };
    const onScroll = function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    update();
  }

  // Controla la sección de métodos de pago por clic/tap (sin hover ni mouseenter)
  function setupWalletTest() {
    const wallet = document.getElementById("jk-wallet");
    const pocket = wallet ? wallet.querySelector(".jk-wallet-pocket") : null;
    const detailPanel = document.getElementById("jk-wallet-detail");
    const detailTitle = document.querySelector("[data-wallet-detail-title]");
    const detailList = document.querySelector("[data-wallet-detail-list]");
    if (!wallet || !detailTitle || !detailList) return;

    const methodData = {
      "pago-movil": {
        title: "Pago Móvil",
        rows: [
          ["Banco", "Banco de Venezuela"],
          ["Cédula", "V-12345678"],
          ["Teléfono", "0414-0000000"]
        ]
      },
      transfer: {
        title: "Transferencia",
        rows: [
          ["Banco", "Banco de Venezuela"],
          ["Cuenta", "0102-0000-00-0000000000"]
        ]
      },
      binance: {
        title: "Binance",
        rows: [
          ["Pay ID", "123456789"],
          ["Correo", "prueba@ejemplo.com"]
        ]
      }
    };

    const cards = wallet.querySelectorAll("[data-wallet-method]");
    let isOpen = false;
    let selectedKey = null;

    // Pinta los datos del método elegido o el estado neutro si no hay tarjeta seleccionada
    function renderDetail(key) {
      if (!key || !methodData[key]) {
        detailTitle.textContent = "Selecciona una tarjeta";
        detailList.innerHTML =
          "<div><dt>Opciones</dt><dd>Abre la cartera y toca una tarjeta para ver sus datos.</dd></div>";
        return;
      }
      const info = methodData[key];
      detailTitle.textContent = info.title;
      detailList.innerHTML = info.rows
        .map(function (row) {
          return (
            "<div><dt>" +
            escapeHtml(row[0]) +
            "</dt><dd>" +
            escapeHtml(row[1]) +
            "</dd></div>"
          );
        })
        .join("");
    }

    // Sincroniza clases visuales, atributos ARIA y el panel lateral de detalle
    function syncWalletState() {
      wallet.classList.toggle("is-open", isOpen);
      if (pocket) {
        pocket.setAttribute("aria-expanded", String(isOpen));
      }
      if (els.walletBalance) {
        els.walletBalance.setAttribute("aria-hidden", String(!isOpen));
      }
      cards.forEach(function (card) {
        const key = card.getAttribute("data-wallet-method");
        const isSelected = isOpen && key === selectedKey;
        card.classList.toggle("is-selected", isSelected);
        card.setAttribute("aria-pressed", String(isSelected));
      });
      renderDetail(isOpen ? selectedKey : null);
    }

    // Cierra la cartera y limpia la tarjeta seleccionada
    function closeWallet() {
      if (!isOpen && !selectedKey) return;
      isOpen = false;
      selectedKey = null;
      syncWalletState();
    }

    // Abre o alterna la selección de una tarjeta al hacer clic/tap o usar teclado
    function handleCardAction(key) {
      if (!isOpen) {
        isOpen = true;
        selectedKey = key;
      } else if (selectedKey === key) {
        selectedKey = null;
      } else {
        selectedKey = key;
      }
      syncWalletState();
    }

    wallet.addEventListener("click", function (e) {
      const card = e.target.closest("[data-wallet-method]");
      if (card) {
        e.stopPropagation();
        handleCardAction(card.getAttribute("data-wallet-method"));
        return;
      }
      if (isOpen) {
        closeWallet();
      } else {
        isOpen = true;
        syncWalletState();
      }
    });

    // Cierra solo si el clic ocurre fuera de la cartera y fuera del panel de detalle
    document.addEventListener("click", function (e) {
      const inWallet = wallet.contains(e.target);
      const inDetail = detailPanel ? detailPanel.contains(e.target) : false;
      if (!inWallet && !inDetail) {
        closeWallet();
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeWallet();
      }
    });

    wallet.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      const card = e.target.closest("[data-wallet-method]");
      if (card) {
        handleCardAction(card.getAttribute("data-wallet-method"));
        return;
      }
      if (isOpen) {
        closeWallet();
      } else {
        isOpen = true;
        syncWalletState();
      }
    });
  }
  // === HEADER COMPACTO Y MÉTODOS DE PAGO: Fin ===

  // === INICIALIZACIÓN: Inicio ===
  if (els.year) els.year.textContent = String(new Date().getFullYear());
  setupCompactHeader();
  setupWalletTest();
  sanitizeCart();
  bindSocialLinks();
  paint();
  // === INICIALIZACIÓN: Fin ===
})();
