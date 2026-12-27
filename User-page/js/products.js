/**
 * Catalog — Distribuidora JK (static frontend)
 * ============================================
 * Edit this file by hand. No server required.
 *
 * Product fields:
 * - name: visible product title (Spanish)
 * - category: "Postres" | "Dulces" | "Pasapalos"
 * - unitPrice: price per unit in USD (number, no $ symbol)
 * - wholesalePrice: price per unit when qty >= minWholesaleQty
 * - minWholesaleQty: minimum quantity to unlock wholesalePrice
 * - stock: units the cart may reserve; the public card does not show this number
 * - status: "made_to_order" | "daily_batch" | "coming_soon" | "sold_out"
 * - description: short card text (Spanish)
 * - image: path under assets/ for a manual photo (e.g. assets/chocolate-cake.jpg)
 *
 * Stock here is the initial value when the page loads.
 * Without a backend it is not shared across devices.
 */
window.JK_PRODUCTS = [
  // --- Categoría: Postres ---
  {
    id: "chocolate-cake",
    name: "Torta de chocolate",
    category: "Postres",
    unitPrice: 18.5,
    wholesalePrice: 15,
    minWholesaleQty: 3,
    stock: 6,
    status: "made_to_order",
    description: "Bizcocho húmedo, ganache y toppings de cacao.",
    image: "assets/chocolate-cake.jpg"
  },
  {
    id: "tres-leches",
    name: "Torta tres leches",
    category: "Postres",
    unitPrice: 16.5,
    wholesalePrice: 13.5,
    minWholesaleQty: 3,
    stock: 4,
    status: "made_to_order",
    description: "Clásica, bañada y decorada para compartir.",
    image: "assets/tres-leches.jpg"
  },
  {
    id: "strawberry-cheesecake",
    name: "Cheesecake de fresa",
    category: "Postres",
    unitPrice: 17.5,
    wholesalePrice: 14,
    minWholesaleQty: 3,
    stock: 3,
    status: "made_to_order",
    description: "Base crocante, crema suave y coulis de fresa.",
    image: "assets/strawberry-cheesecake.jpg"
  },
  {
    id: "red-velvet",
    name: "Red velvet",
    category: "Postres",
    unitPrice: 19.5,
    wholesalePrice: 16,
    minWholesaleQty: 3,
    stock: 0,
    status: "sold_out",
    description: "Capa roja y frosting de queso crema. (Ejemplo agotado)",
    image: "assets/red-velvet.jpg"
  },
  // --- Categoría: Dulces ---
  {
    id: "alfajores-box",
    name: "Caja de alfajores (6 u.)",
    category: "Dulces",
    unitPrice: 4.8,
    wholesalePrice: 4,
    minWholesaleQty: 5,
    stock: 12,
    status: "daily_batch",
    description: "Dulce de leche y coco. Ideales para merienda.",
    image: "assets/alfajores-box.jpg"
  },
  {
    id: "brownies-tray",
    name: "Bandeja de brownies",
    category: "Dulces",
    unitPrice: 7.2,
    wholesalePrice: 6,
    minWholesaleQty: 4,
    stock: 8,
    status: "daily_batch",
    description: "Chocolate intenso, porciones listas para servir.",
    image: "assets/brownies-tray.jpg"
  },
  {
    id: "coconut-truffles",
    name: "Trufas de coco",
    category: "Dulces",
    unitPrice: 5.5,
    wholesalePrice: 4.5,
    minWholesaleQty: 6,
    stock: 15,
    status: "daily_batch",
    description: "Bocaditos de chocolate y coco rallado.",
    image: "assets/coconut-truffles.jpg"
  },
  // --- Categoría: Pasapalos ---
  {
    id: "mini-empanadas",
    name: "Mini empanadas (12 u.)",
    category: "Pasapalos",
    unitPrice: 9.5,
    wholesalePrice: 8,
    minWholesaleQty: 4,
    stock: 10,
    status: "daily_batch",
    description: "Relleno de pollo o queso. Ideales para eventos.",
    image: "assets/mini-empanadas.jpg"
  },
  {
    id: "cheese-croquettes",
    name: "Croquetas de queso (10 u.)",
    category: "Pasapalos",
    unitPrice: 8,
    wholesalePrice: 6.5,
    minWholesaleQty: 4,
    stock: 9,
    status: "daily_batch",
    description: "Crujientes por fuera, cremosas por dentro.",
    image: "assets/cheese-croquettes.jpg"
  },
  {
    id: "savory-pinchos",
    name: "Pinchos surtidos (8 u.)",
    category: "Pasapalos",
    unitPrice: 11,
    wholesalePrice: 9,
    minWholesaleQty: 3,
    stock: 0,
    status: "coming_soon",
    description: "Selección de pinchos fríos listos para servir.",
    image: "assets/savory-pinchos.jpg"
  }
];

// --- Configuración global ---
window.JK_CONFIG = {
  currency: "$",
  instagramUrl: "https://www.instagram.com/jkalimentos.ve/",
  whatsappUrl: "https://wa.me/584144051681", // TODO: replace with country code + number (no + or spaces)
  whatsappNote: "In this phase the link opens WhatsApp; the order is not sent automatically."
};
