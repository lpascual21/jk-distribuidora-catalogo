(function () {
  "use strict";

  // === CONFIGURACIÓN, CONSTANTES Y ESTADO: Inicio ===
  const STORAGE_KEY = "jk_admin_products_draft_v1";
  const CATEGORIES = ["Postres", "Dulces", "Pasapalos"];
  const STAGES = [
    {
      key: "coming_soon",
      title: "Borrador / Por revisar",
      publicLabel: "Próximamente",
      subtitle: "Próximamente · oculto para pedidos"
    },
    {
      key: "made_to_order",
      title: "Activo en catálogo",
      publicLabel: "Disponible bajo pedido",
      subtitle: "Bajo pedido · cliente puede reservar"
    },
    {
      key: "daily_batch",
      title: "Lote del día",
      publicLabel: "Cupos del día",
      subtitle: "Cupos del día · lote activo"
    },
    {
      key: "sold_out",
      title: "Agotado / Pausado",
      publicLabel: "Agotado",
      subtitle: "Agotado · pausado en tienda"
    }
  ];

  // Conserva la configuración global de User-page/js/products.js al exportar
  const baseConfig = Object.assign(
    {
      currency: "$",
      instagramUrl: "https://www.instagram.com/jkalimentos.ve/",
      whatsappUrl: "https://wa.me/584144051681",
      whatsappNote:
        "In this phase the link opens WhatsApp; the order is not sent automatically."
    },
    window.JK_CONFIG || {}
  );

  // Copia base de productos desde ../User-page/js/products.js (solo lectura)
  const initialProducts = Array.isArray(window.JK_PRODUCTS)
    ? window.JK_PRODUCTS.map(normalizeProduct)
    : [];

  let products = loadDraftOrInitial();
  let currentCategory = "Todos";
  let searchQuery = "";
  let currentView = "board";
  let editingId = null;
  let manualIdEdited = false;
  let draggedId = null;
  let previewObjectUrl = "";
  let confirmAction = null;

  const els = {
    draftStatus: document.getElementById("draft-status"),
    catalogSummary: document.getElementById("catalog-summary"),
    adminNotice: document.getElementById("admin-notice"),
    searchInput: document.getElementById("search-input"),
    categoryFilters: document.getElementById("category-filters"),
    viewButtons: document.querySelectorAll("[data-view]"),
    boardView: document.getElementById("board-view"),
    tableView: document.getElementById("table-view"),
    previewView: document.getElementById("preview-view"),
    pipelineBoard: document.getElementById("pipeline-board"),
    tableBody: document.getElementById("products-table-body"),
    previewCatalog: document.getElementById("preview-catalog"),
    previewConfigSummary: document.getElementById("preview-config-summary"),
    openCreateBtn: document.getElementById("open-create-btn"),
    copyExportBtn: document.getElementById("copy-export-btn"),
    downloadExportBtn: document.getElementById("download-export-btn"),
    resetDraftBtn: document.getElementById("reset-draft-btn"),
    modalOverlay: document.getElementById("modal-overlay"),
    productModal: document.getElementById("product-modal"),
    modalTitle: document.getElementById("modal-title"),
    closeModalBtn: document.getElementById("close-modal-btn"),
    cancelModalBtn: document.getElementById("cancel-modal-btn"),
    productForm: document.getElementById("product-form"),
    fieldName: document.getElementById("field-name"),
    fieldCategory: document.getElementById("field-category"),
    fieldStatus: document.getElementById("field-status"),
    fieldUnitPrice: document.getElementById("field-unit-price"),
    fieldWholesalePrice: document.getElementById("field-wholesale-price"),
    fieldMinWholesale: document.getElementById("field-min-wholesale"),
    fieldStock: document.getElementById("field-stock"),
    fieldDescription: document.getElementById("field-description"),
    fieldImage: document.getElementById("field-image"),
    fieldId: document.getElementById("field-id"),
    imageFileInput: document.getElementById("image-file-input"),
    imagePreview: document.getElementById("image-preview"),
    imagePreviewFallback: document.getElementById("image-preview-fallback"),
    imageHint: document.getElementById("image-hint"),
    formError: document.getElementById("form-error"),
    confirmOverlay: document.getElementById("confirm-overlay"),
    confirmModal: document.getElementById("confirm-modal"),
    confirmTitle: document.getElementById("confirm-title"),
    confirmMessage: document.getElementById("confirm-message"),
    closeConfirmBtn: document.getElementById("close-confirm-btn"),
    cancelConfirmBtn: document.getElementById("cancel-confirm-btn"),
    acceptConfirmBtn: document.getElementById("accept-confirm-btn")
  };
  // === CONFIGURACIÓN, CONSTANTES Y ESTADO: Fin ===

  // === NORMALIZACIÓN, SLUG Y UTILIDADES: Inicio ===
  // Asegura que todo producto mantenga exactamente los 10 campos esperados por User-page
  function normalizeProduct(raw) {
    const item = raw && typeof raw === "object" ? raw : {};
    const category = CATEGORIES.includes(item.category) ? item.category : "Postres";
    const validStatus = STAGES.some(function (s) {
      return s.key === item.status;
    })
      ? item.status
      : "coming_soon";

    const unitPrice = Math.max(0, Number(item.unitPrice) || 0);
    const wholesalePrice = Math.max(0, Number(item.wholesalePrice) || 0);
    const minWholesaleQty = Math.max(0, Math.floor(Number(item.minWholesaleQty) || 0));
    const stock = Math.max(0, Math.floor(Number(item.stock) || 0));

    return {
      id: String(item.id || "").trim() || "product",
      name: String(item.name || "Producto sin nombre").trim(),
      category: category,
      unitPrice: Number(unitPrice.toFixed(2)),
      wholesalePrice: Number(wholesalePrice.toFixed(2)),
      minWholesaleQty: minWholesaleQty,
      stock: stock,
      status: validStatus,
      description: String(item.description || "").trim(),
      image: String(item.image || "").trim()
    };
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatMoney(amount) {
    return (
      baseConfig.currency +
      " " +
      Number(amount).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })
    );
  }

  // Convierte un nombre en un slug seguro (ej. "Torta de Piña" -> "torta-de-pina")
  function slugify(text) {
    const clean = String(text || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    return clean || "producto";
  }

  // Genera un ID único evitando colisiones con productos existentes
  function generateUniqueId(name, excludeId) {
    const base = slugify(name);
    let candidate = base;
    let counter = 2;
    while (
      products.some(function (p) {
        return p.id === candidate && p.id !== excludeId;
      })
    ) {
      candidate = base + "-" + counter;
      counter += 1;
    }
    return candidate;
  }

  function productById(id) {
    return products.find(function (p) {
      return p.id === id;
    });
  }

  function stageInfo(statusKey) {
    return (
      STAGES.find(function (s) {
        return s.key === statusKey;
      }) || STAGES[0]
    );
  }

  // Resuelve rutas "assets/..." hacia "../User-page/assets/..." solo para previsualizar en Admin-page
  function resolveAdminImageSrc(imagePath) {
    const clean = String(imagePath || "").trim();
    if (!clean) return "";
    if (/^(data:|blob:|https?:\/\/|\.\.\/)/i.test(clean)) {
      return clean;
    }
    if (clean.startsWith("assets/")) {
      return "../User-page/" + clean;
    }
    return clean;
  }
  // === NORMALIZACIÓN, SLUG Y UTILIDADES: Fin ===

  // === PERSISTENCIA EN localStorage: Inicio ===
  function loadDraftOrInitial() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return initialProducts.map(normalizeProduct);
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return initialProducts.map(normalizeProduct);
      }
      return parsed.map(normalizeProduct);
    } catch (e) {
      return initialProducts.map(normalizeProduct);
    }
  }

  function saveDraft() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    } catch (e) {
      showNotice("No se pudo guardar el borrador en localStorage.", true);
    }
  }

  // Compara el borrador actual contra el archivo original para avisar si falta exportar
  function hasPendingChanges() {
    return JSON.stringify(products) !== JSON.stringify(initialProducts);
  }
  // === PERSISTENCIA EN localStorage: Fin ===

  // === NOTIFICACIONES Y VISTA PREVIA DE IMAGEN: Inicio ===
  function showNotice(message, isError) {
    els.adminNotice.textContent = message;
    els.adminNotice.classList.toggle("is-error", Boolean(isError));
    els.adminNotice.hidden = false;
    clearTimeout(showNotice._timer);
    showNotice._timer = setTimeout(function () {
      els.adminNotice.hidden = true;
    }, 4500);
  }

  function releasePreviewUrl() {
    if (previewObjectUrl) {
      URL.revokeObjectURL(previewObjectUrl);
      previewObjectUrl = "";
    }
  }

  // Actualiza la vista previa usando archivo local en memoria o ruta en User-page/assets/
  function updateModalImagePreview(overrideSrc, fallbackLabel) {
    const src = overrideSrc || resolveAdminImageSrc(els.fieldImage.value);
    if (!src) {
      els.imagePreview.hidden = true;
      els.imagePreview.removeAttribute("src");
      els.imagePreviewFallback.textContent = fallbackLabel || "Sin foto seleccionada";
      els.imagePreviewFallback.hidden = false;
      return;
    }

    els.imagePreviewFallback.hidden = true;
    els.imagePreview.hidden = false;
    els.imagePreview.src = src;
  }
  // === NOTIFICACIONES Y VISTA PREVIA DE IMAGEN: Fin ===

  // === RENDERIZADO (BARRA, FILTROS, TABLERO PIPELINE Y TABLA): Inicio ===
  function getFilteredProducts() {
    const query = searchQuery.trim().toLowerCase();
    return products.filter(function (p) {
      const matchesCat = currentCategory === "Todos" || p.category === currentCategory;
      const matchesText =
        !query ||
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query);
      return matchesCat && matchesText;
    });
  }

  function renderStatusBar() {
    const dirty = hasPendingChanges();
    els.draftStatus.textContent = dirty
      ? "Cambios guardados en navegador (falta exportar)"
      : "Sin cambios pendientes";
    els.draftStatus.classList.toggle("is-dirty", dirty);

    const activeCount = products.filter(function (p) {
      return p.status === "made_to_order" || p.status === "daily_batch";
    }).length;
    els.catalogSummary.textContent =
      products.length + " productos · " + activeCount + " activos para pedidos";
  }

  function renderFilters() {
    const list = ["Todos"].concat(CATEGORIES);
    els.categoryFilters.innerHTML = list
      .map(function (cat) {
        const active = cat === currentCategory ? " is-active" : "";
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

  function buildStageOptionsHtml(selectedStatus) {
    return STAGES.map(function (stage) {
      const selected = stage.key === selectedStatus ? " selected" : "";
      return (
        '<option value="' +
        escapeHtml(stage.key) +
        '"' +
        selected +
        ">" +
        escapeHtml(stage.title) +
        "</option>"
      );
    }).join("");
  }

  function renderThumbHtml(product) {
    const src = resolveAdminImageSrc(product.image);
    if (!src) {
      return '<div class="card-thumb-wrap"><span class="thumb-fallback">Sin foto</span></div>';
    }
    return (
      '<div class="card-thumb-wrap">' +
      '<img src="' +
      escapeHtml(src) +
      '" alt="' +
      escapeHtml(product.name) +
      '" loading="lazy" data-thumb-img />' +
      '<span class="thumb-fallback" hidden>Sin foto</span>' +
      "</div>"
    );
  }

  function renderBoard(filteredList) {
    els.pipelineBoard.innerHTML = STAGES.map(function (stage) {
      const items = filteredList.filter(function (p) {
        return p.status === stage.key;
      });

      const cardsHtml = items.length
        ? items
            .map(function (p) {
              const selectId = "stage-select-" + p.id;
              const wholesaleText =
                p.minWholesaleQty > 0
                  ? "Mayor (" + p.minWholesaleQty + "+): <strong>" + formatMoney(p.wholesalePrice) + "</strong>"
                  : "Mayor: <strong>" + formatMoney(p.wholesalePrice) + "</strong>";

              return (
                '<article class="admin-card" draggable="true" data-card-id="' +
                escapeHtml(p.id) +
                '">' +
                '<div class="admin-card-top">' +
                renderThumbHtml(p) +
                '<div class="admin-card-title-group">' +
                '<span class="card-category-tag">' +
                escapeHtml(p.category) +
                "</span>" +
                "<h3>" +
                escapeHtml(p.name) +
                "</h3>" +
                "</div>" +
                "</div>" +
                '<div class="card-prices">' +
                "<span>Unidad: <strong>" +
                formatMoney(p.unitPrice) +
                "</strong></span>" +
                "<span>" +
                wholesaleText +
                "</span>" +
                "</div>" +
                '<div class="card-stage-control">' +
                '<label for="' +
                escapeHtml(selectId) +
                '">Mover a etapa</label>' +
                '<select class="stage-select" id="' +
                escapeHtml(selectId) +
                '" data-stage-select="' +
                escapeHtml(p.id) +
                '">' +
                buildStageOptionsHtml(p.status) +
                "</select>" +
                "</div>" +
                '<div class="admin-card-actions">' +
                '<button type="button" class="btn btn-ghost btn-sm" data-edit="' +
                escapeHtml(p.id) +
                '">Editar</button>' +
                '<button type="button" class="btn btn-danger-ghost btn-sm" data-delete="' +
                escapeHtml(p.id) +
                '">Eliminar</button>' +
                "</div>" +
                "</article>"
              );
            })
            .join("")
        : '<p class="stage-empty">No hay productos en esta etapa.</p>';

      return (
        '<div class="stage-column" data-stage-col="' +
        escapeHtml(stage.key) +
        '">' +
        '<div class="stage-head">' +
        "<div>" +
        '<h2><span class="stage-dot stage-dot--' +
        escapeHtml(stage.key) +
        '" aria-hidden="true"></span>' +
        escapeHtml(stage.title) +
        "</h2>" +
        '<p class="stage-subtitle">' +
        escapeHtml(stage.subtitle) +
        "</p>" +
        "</div>" +
        '<span class="stage-count">' +
        items.length +
        "</span>" +
        "</div>" +
        '<div class="stage-cards">' +
        cardsHtml +
        "</div>" +
        "</div>"
      );
    }).join("");

    attachThumbFallbacks(els.pipelineBoard);
  }

  // Renderiza filas de tabla con data-label para formato tarjeta en pantallas móviles
  function renderTable(filteredList) {
    if (!filteredList.length) {
      els.tableBody.innerHTML =
        '<tr><td colspan="7" class="table-empty">No hay productos que coincidan con el filtro.</td></tr>';
      return;
    }

    els.tableBody.innerHTML = filteredList
      .map(function (p) {
        const wholesaleLabel =
          formatMoney(p.wholesalePrice) +
          (p.minWholesaleQty > 0 ? " (" + p.minWholesaleQty + "+ u.)" : "");

        return (
          "<tr>" +
          '<td data-label="Producto">' +
          '<div class="table-product-cell">' +
          renderThumbHtml(p) +
          '<div class="table-product-text">' +
          '<span class="table-product-name">' +
          escapeHtml(p.name) +
          "</span>" +
          '<span class="table-product-desc">' +
          escapeHtml(p.description || "Sin descripción") +
          "</span>" +
          "</div>" +
          "</div>" +
          "</td>" +
          '<td data-label="Categoría">' +
          escapeHtml(p.category) +
          "</td>" +
          '<td data-label="Etapa">' +
          '<select class="stage-select" aria-label="Etapa de ' +
          escapeHtml(p.name) +
          '" data-stage-select="' +
          escapeHtml(p.id) +
          '">' +
          buildStageOptionsHtml(p.status) +
          "</select>" +
          "</td>" +
          '<td data-label="Precio ($)">' +
          formatMoney(p.unitPrice) +
          "</td>" +
          '<td data-label="Mayoreo ($)">' +
          wholesaleLabel +
          "</td>" +
          '<td data-label="Stock ref.">' +
          p.stock +
          "</td>" +
          '<td data-label="Acciones">' +
          '<div class="table-actions">' +
          '<button type="button" class="btn btn-ghost btn-sm" data-edit="' +
          escapeHtml(p.id) +
          '">Editar</button>' +
          '<button type="button" class="btn btn-danger-ghost btn-sm" data-delete="' +
          escapeHtml(p.id) +
          '">Eliminar</button>' +
          "</div>" +
          "</td>" +
          "</tr>"
        );
      })
      .join("");

    attachThumbFallbacks(els.tableBody);
  }

  // Muestra un texto limpio si la imagen de assets/ aún no existe en disco
  function attachThumbFallbacks(container) {
    container.querySelectorAll("[data-thumb-img]").forEach(function (img) {
      img.addEventListener("error", function () {
        img.hidden = true;
        if (img.nextElementSibling) {
          img.nextElementSibling.hidden = false;
        }
      });
    });
  }

  // Renderiza la vista previa en vivo replicando las tarjetas y estados públicos de User-page
  function renderPreview(filteredList) {
    if (els.previewConfigSummary) {
      els.previewConfigSummary.textContent =
        "Configuración conservada al exportar (window.JK_CONFIG): Moneda " +
        baseConfig.currency +
        " · WhatsApp " +
        baseConfig.whatsappUrl +
        " · Instagram " +
        baseConfig.instagramUrl;
    }

    if (!filteredList.length) {
      els.previewCatalog.innerHTML =
        '<p class="preview-empty">No hay productos que coincidan con el filtro.</p>';
      return;
    }

    els.previewCatalog.innerHTML = filteredList
      .map(function (p) {
        const stage = stageInfo(p.status);
        const orderable = p.status === "made_to_order" || p.status === "daily_batch";
        const badge =
          p.status === "sold_out" || p.status === "coming_soon"
            ? stage.publicLabel
            : "";
        const actionText = orderable ? "Reservar / Consultar" : stage.publicLabel;
        const wholesaleHint =
          p.minWholesaleQty > 0
            ? '<p class="preview-wholesale-hint">Desde ' +
              p.minWholesaleQty +
              " u.: " +
              formatMoney(p.wholesalePrice) +
              " c/u</p>"
            : "";
        const imgSrc = resolveAdminImageSrc(p.image);
        const mediaHtml = imgSrc
          ? '<img class="preview-product-img" src="' +
            escapeHtml(imgSrc) +
            '" alt="' +
            escapeHtml(p.name) +
            '" loading="lazy" data-thumb-img />' +
            '<span class="preview-img-fallback" hidden>Foto pendiente en User-page/assets/</span>'
          : '<span class="preview-img-fallback">Sin foto asignada</span>';

        return (
          '<article class="preview-card' +
          (orderable ? "" : " is-sold-out") +
          '">' +
          '<div class="preview-card-media">' +
          mediaHtml +
          (badge
            ? '<em class="preview-sold-out-badge">' + escapeHtml(badge) + "</em>"
            : "") +
          "</div>" +
          '<div class="preview-card-body">' +
          '<p class="preview-category">' +
          escapeHtml(p.category) +
          "</p>" +
          "<h3>" +
          escapeHtml(p.name) +
          "</h3>" +
          '<p class="preview-desc">' +
          escapeHtml(p.description || "") +
          "</p>" +
          '<div class="preview-card-meta">' +
          '<span class="preview-price">' +
          formatMoney(p.unitPrice) +
          "</span>" +
          '<span class="preview-stock' +
          (p.status === "sold_out" ? " preview-stock-zero" : "") +
          '">' +
          escapeHtml(stage.publicLabel) +
          "</span>" +
          "</div>" +
          wholesaleHint +
          '<button type="button" class="btn btn-gold" disabled title="Botón informativo en vista previa">' +
          escapeHtml(actionText) +
          "</button>" +
          "</div></article>"
        );
      })
      .join("");

    attachThumbFallbacks(els.previewCatalog);
  }

  function renderAll() {
    const filtered = getFilteredProducts();
    renderStatusBar();
    renderFilters();
    renderBoard(filtered);
    renderTable(filtered);
    renderPreview(filtered);
  }

  function switchView(nextView) {
    if (nextView === "table" || nextView === "preview") {
      currentView = nextView;
    } else {
      currentView = "board";
    }
    els.boardView.hidden = currentView !== "board";
    els.tableView.hidden = currentView !== "table";
    els.previewView.hidden = currentView !== "preview";
    els.viewButtons.forEach(function (btn) {
      const active = btn.getAttribute("data-view") === currentView;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }
  // === RENDERIZADO (BARRA, FILTROS, TABLERO PIPELINE Y TABLA): Fin ===

  // === OPERACIONES CRUD Y MODALES: Inicio ===
  function openProductModal(product) {
    releasePreviewUrl();
    manualIdEdited = false;
    const advancedDetails = els.productForm.querySelector(".advanced-details");
    if (advancedDetails) {
      advancedDetails.open = false;
    }
    els.formError.hidden = true;
    els.formError.textContent = "";
    els.imageFileInput.value = "";

    if (product) {
      editingId = product.id;
      els.modalTitle.textContent = "Editar producto";
      els.fieldName.value = product.name;
      els.fieldCategory.value = product.category;
      els.fieldStatus.value = product.status;
      els.fieldUnitPrice.value = String(product.unitPrice);
      els.fieldWholesalePrice.value = String(product.wholesalePrice);
      els.fieldMinWholesale.value = String(product.minWholesaleQty);
      els.fieldStock.value = String(product.stock);
      els.fieldDescription.value = product.description;
      els.fieldImage.value = product.image;
      els.fieldId.value = product.id;
    } else {
      editingId = null;
      els.modalTitle.textContent = "Nuevo producto";
      els.productForm.reset();
      els.fieldCategory.value = "Postres";
      els.fieldStatus.value = "coming_soon";
      els.fieldMinWholesale.value = "3";
      els.fieldStock.value = "0";
      els.fieldImage.value = "";
      els.fieldId.value = "";
    }

    els.imageHint.textContent =
      "Si eliges una foto de tu equipo, se sugiere la ruta assets/...; recuerda copiar la foto en User-page/assets/.";
    updateModalImagePreview("", "Sin foto seleccionada");

    els.modalOverlay.hidden = false;
    els.productModal.hidden = false;
    document.body.classList.add("no-scroll");
    els.fieldName.focus();
  }

  function closeProductModal() {
    releasePreviewUrl();
    els.modalOverlay.hidden = true;
    els.productModal.hidden = true;
    document.body.classList.remove("no-scroll");
  }

  function showFormError(message) {
    els.formError.textContent = message;
    els.formError.hidden = false;
  }

  function saveProductFromForm(e) {
    e.preventDefault();
    const name = els.fieldName.value.trim();
    const category = els.fieldCategory.value;
    const status = els.fieldStatus.value;
    const unitPriceRaw = els.fieldUnitPrice.value.trim();
    const wholesaleRaw = els.fieldWholesalePrice.value.trim();
    const minWholesaleRaw = els.fieldMinWholesale.value.trim();
    const stockRaw = els.fieldStock.value.trim();
    const description = els.fieldDescription.value.trim();
    const image = els.fieldImage.value.trim();
    const rawId = els.fieldId.value.trim();

    if (!name) {
      showFormError("Escribe el nombre del producto.");
      els.fieldName.focus();
      return;
    }
    if (unitPriceRaw === "" || Number(unitPriceRaw) < 0 || !Number.isFinite(Number(unitPriceRaw))) {
      showFormError("Ingresa un precio unitario válido en $ (mayor o igual a 0).");
      els.fieldUnitPrice.focus();
      return;
    }
    if (wholesaleRaw === "" || Number(wholesaleRaw) < 0 || !Number.isFinite(Number(wholesaleRaw))) {
      showFormError("Ingresa un precio al mayor válido en $ (mayor o igual a 0).");
      els.fieldWholesalePrice.focus();
      return;
    }

    const nextId = rawId ? slugify(rawId) : generateUniqueId(name, editingId);
    const duplicate = products.some(function (p) {
      return p.id === nextId && p.id !== editingId;
    });
    if (duplicate) {
      showFormError("Ya existe otro producto con el identificador “" + nextId + "”. Cambia el ID en Opción avanzada.");
      return;
    }

    const savedProduct = normalizeProduct({
      id: nextId,
      name: name,
      category: category,
      unitPrice: Number(unitPriceRaw),
      wholesalePrice: Number(wholesaleRaw),
      minWholesaleQty: minWholesaleRaw === "" ? 0 : Math.floor(Number(minWholesaleRaw)),
      stock: stockRaw === "" ? 0 : Math.floor(Number(stockRaw)),
      status: status,
      description: description,
      image: image || "assets/" + nextId + ".jpg"
    });

    if (editingId) {
      products = products.map(function (p) {
        return p.id === editingId ? savedProduct : p;
      });
      showNotice("Producto “" + savedProduct.name + "” actualizado en el borrador.", false);
    } else {
      products.push(savedProduct);
      showNotice("Producto “" + savedProduct.name + "” agregado al borrador.", false);
    }

    saveDraft();
    closeProductModal();
    renderAll();
  }

  function moveProductStage(id, nextStatus) {
    const target = productById(id);
    if (!target || target.status === nextStatus) return;
    target.status = stageInfo(nextStatus).key;
    saveDraft();
    renderAll();
    showNotice(
      "“" + target.name + "” movido a " + stageInfo(target.status).title + ".",
      false
    );
  }

  function openConfirm(options) {
    confirmAction = options.onConfirm;
    els.confirmTitle.textContent = options.title || "Confirmar acción";
    els.confirmMessage.textContent = options.message || "";
    els.acceptConfirmBtn.textContent = options.confirmLabel || "Confirmar";
    els.confirmOverlay.hidden = false;
    els.confirmModal.hidden = false;
    document.body.classList.add("no-scroll");
  }

  function closeConfirm() {
    confirmAction = null;
    els.confirmOverlay.hidden = true;
    els.confirmModal.hidden = true;
    if (els.productModal.hidden) {
      document.body.classList.remove("no-scroll");
    }
  }

  function requestDeleteProduct(id) {
    const target = productById(id);
    if (!target) return;
    openConfirm({
      title: "Eliminar producto",
      message: "¿Seguro que quieres eliminar “" + target.name + "” de tu borrador?",
      confirmLabel: "Sí, eliminar",
      onConfirm: function () {
        products = products.filter(function (p) {
          return p.id !== id;
        });
        saveDraft();
        renderAll();
        showNotice("“" + target.name + "” eliminado del borrador.", false);
      }
    });
  }

  function requestResetDraft() {
    openConfirm({
      title: "Restaurar catálogo original",
      message:
        "Esto descartará los cambios guardados en este navegador y volverá a cargar los productos actuales de User-page/js/products.js.",
      confirmLabel: "Restaurar original",
      onConfirm: function () {
        products = initialProducts.map(normalizeProduct);
        saveDraft();
        renderAll();
        showNotice("Catálogo restaurado desde el archivo original.", false);
      }
    });
  }
  // === OPERACIONES CRUD Y MODALES: Fin ===

  // === EXPORTADOR DE products.js (COPIAR Y DESCARGAR): Inicio ===
  // Serializa un producto manteniendo formato legible y escape seguro de cadenas con JSON.stringify
  function serializeProductBlock(product) {
    const lines = [
      "  {",
      "    id: " + JSON.stringify(product.id) + ",",
      "    name: " + JSON.stringify(product.name) + ",",
      "    category: " + JSON.stringify(product.category) + ",",
      "    unitPrice: " + product.unitPrice + ",",
      "    wholesalePrice: " + product.wholesalePrice + ",",
      "    minWholesaleQty: " + product.minWholesaleQty + ",",
      "    stock: " + product.stock + ",",
      "    status: " + JSON.stringify(product.status) + ",",
      "    description: " + JSON.stringify(product.description) + ",",
      "    image: " + JSON.stringify(product.image),
      "  }"
    ];
    return lines.join("\n");
  }

  // Genera el archivo completo compatible con window.JK_PRODUCTS y window.JK_CONFIG
  function buildProductsFileContent() {
    const header = [
      "/**",
      " * Catalog — Distribuidora JK (static frontend)",
      " * ============================================",
      " * Generated from Admin-page/. Replace User-page/js/products.js with this file.",
      " */",
      "window.JK_PRODUCTS = ["
    ];

    const groupedBlocks = [];
    CATEGORIES.forEach(function (cat) {
      const catItems = products.filter(function (p) {
        return p.category === cat;
      });
      if (!catItems.length) return;
      groupedBlocks.push("  // --- Categoría: " + cat + " ---");
      catItems.forEach(function (item) {
        groupedBlocks.push(serializeProductBlock(item));
      });
    });

    const formattedBlocks = [];
    let itemCount = 0;
    const totalItems = products.length;
    groupedBlocks.forEach(function (entry) {
      if (entry.startsWith("  //")) {
        formattedBlocks.push(entry);
      } else {
        itemCount += 1;
        formattedBlocks.push(itemCount < totalItems ? entry + "," : entry);
      }
    });

    const configBlock = [
      "];",
      "",
      "// --- Configuración global ---",
      "window.JK_CONFIG = " + JSON.stringify(baseConfig, null, 2) + ";"
    ];

    return header.concat(formattedBlocks, configBlock).join("\n") + "\n";
  }

  function copyProductsFile() {
    const content = buildProductsFileContent();
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard
        .writeText(content)
        .then(function () {
          showNotice("Catálogo copiado al portapapeles (listo para pegar en products.js).", false);
        })
        .catch(function () {
          fallbackCopy(content);
        });
      return;
    }
    fallbackCopy(content);
  }

  function fallbackCopy(content) {
    const area = document.createElement("textarea");
    area.value = content;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand("copy");
      showNotice("Catálogo copiado al portapapeles (listo para pegar en products.js).", false);
    } catch (e) {
      showNotice("No se pudo copiar automáticamente; usa Descargar catálogo.", true);
    }
    document.body.removeChild(area);
  }

  function downloadProductsFile() {
    const content = buildProductsFileContent();
    const blob = new Blob([content], { type: "text/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "products.js";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
    showNotice("Archivo products.js descargado. Cópialo en User-page/js/products.js.", false);
  }
  // === EXPORTADOR DE products.js (COPIAR Y DESCARGAR): Fin ===

  // === EVENTOS GLOBALES: Inicio ===
  els.searchInput.addEventListener("input", function (e) {
    searchQuery = e.target.value;
    renderAll();
  });

  els.categoryFilters.addEventListener("click", function (e) {
    const btn = e.target.closest("[data-filter]");
    if (!btn) return;
    currentCategory = btn.getAttribute("data-filter");
    renderAll();
  });

  els.viewButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      switchView(btn.getAttribute("data-view"));
    });
  });

  // Delegación de eventos en tablero y tabla para editar, eliminar o cambiar etapa
  document.addEventListener("click", function (e) {
    const editBtn = e.target.closest("[data-edit]");
    if (editBtn) {
      const target = productById(editBtn.getAttribute("data-edit"));
      if (target) openProductModal(target);
      return;
    }
    const delBtn = e.target.closest("[data-delete]");
    if (delBtn) {
      requestDeleteProduct(delBtn.getAttribute("data-delete"));
    }
  });

  document.addEventListener("change", function (e) {
    const select = e.target.closest("[data-stage-select]");
    if (!select) return;
    moveProductStage(select.getAttribute("data-stage-select"), select.value);
  });

  // Drag & drop en escritorio sobre columnas del pipeline
  els.pipelineBoard.addEventListener("dragstart", function (e) {
    const card = e.target.closest("[data-card-id]");
    if (!card) return;
    draggedId = card.getAttribute("data-card-id");
    card.classList.add("is-dragging");
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", draggedId);
    }
  });

  els.pipelineBoard.addEventListener("dragend", function (e) {
    const card = e.target.closest("[data-card-id]");
    if (card) card.classList.remove("is-dragging");
    draggedId = null;
    els.pipelineBoard.querySelectorAll(".is-drag-over").forEach(function (col) {
      col.classList.remove("is-drag-over");
    });
  });

  els.pipelineBoard.addEventListener("dragover", function (e) {
    const col = e.target.closest("[data-stage-col]");
    if (!col || !draggedId) return;
    e.preventDefault();
    col.classList.add("is-drag-over");
  });

  els.pipelineBoard.addEventListener("dragleave", function (e) {
    const col = e.target.closest("[data-stage-col]");
    if (!col) return;
    if (!col.contains(e.relatedTarget)) {
      col.classList.remove("is-drag-over");
    }
  });

  els.pipelineBoard.addEventListener("drop", function (e) {
    const col = e.target.closest("[data-stage-col]");
    if (!col) return;
    e.preventDefault();
    col.classList.remove("is-drag-over");
    const dropId = draggedId || (e.dataTransfer ? e.dataTransfer.getData("text/plain") : "");
    if (dropId) {
      moveProductStage(dropId, col.getAttribute("data-stage-col"));
    }
    draggedId = null;
  });

  // Eventos del formulario CRUD y vista previa de imagen
  els.openCreateBtn.addEventListener("click", function () {
    openProductModal(null);
  });
  els.closeModalBtn.addEventListener("click", closeProductModal);
  els.cancelModalBtn.addEventListener("click", closeProductModal);
  els.modalOverlay.addEventListener("click", closeProductModal);
  els.productForm.addEventListener("submit", saveProductFromForm);

  // Sugiere ID automáticamente mientras crea un producto nuevo si no editó el ID manual
  els.fieldName.addEventListener("input", function () {
    if (!editingId && !manualIdEdited) {
      const suggested = slugify(els.fieldName.value);
      els.fieldId.value = els.fieldName.value.trim() ? suggested : "";
    }
  });

  els.fieldId.addEventListener("input", function () {
    manualIdEdited = Boolean(els.fieldId.value.trim());
  });

  els.fieldImage.addEventListener("input", function () {
    releasePreviewUrl();
    updateModalImagePreview("", "No se encontró esa imagen en User-page/assets/");
  });

  els.imagePreview.addEventListener("error", function () {
    els.imagePreview.hidden = true;
    els.imagePreviewFallback.textContent =
      "Aún no se encuentra en User-page/assets/ (se mostrará cuando copies la foto allí).";
    els.imagePreviewFallback.hidden = false;
  });

  els.imageFileInput.addEventListener("change", function (e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    releasePreviewUrl();
    previewObjectUrl = URL.createObjectURL(file);
    const cleanName = file.name.replace(/\s+/g, "-").toLowerCase();
    els.fieldImage.value = "assets/" + cleanName;
    els.imageHint.textContent =
      "Vista previa local lista. Recuerda copiar esta foto en User-page/assets/ como “" +
      cleanName +
      "”.";
    updateModalImagePreview(previewObjectUrl, "");
  });

  // Eventos de exportación y confirmación
  els.copyExportBtn.addEventListener("click", copyProductsFile);
  els.downloadExportBtn.addEventListener("click", downloadProductsFile);
  els.resetDraftBtn.addEventListener("click", requestResetDraft);

  els.closeConfirmBtn.addEventListener("click", closeConfirm);
  els.cancelConfirmBtn.addEventListener("click", closeConfirm);
  els.confirmOverlay.addEventListener("click", closeConfirm);
  els.acceptConfirmBtn.addEventListener("click", function () {
    const action = confirmAction;
    closeConfirm();
    if (typeof action === "function") action();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (!els.confirmModal.hidden) {
      closeConfirm();
      return;
    }
    if (!els.productModal.hidden) {
      closeProductModal();
    }
  });
  // === EVENTOS GLOBALES: Fin ===

  // === INICIALIZACIÓN: Inicio ===
  renderAll();
  // === INICIALIZACIÓN: Fin ===
})();
