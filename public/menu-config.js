// ============================================================================
// CONFIGURACIÓN CENTRAL DE CARTA, PRECIOS Y ALÉRGENOS — IL FORNO DI JAUME
// Edita cualquier precio o ingrediente base desde este único archivo.
// Desde /patata puedes activar/desactivar ingredientes y gestionar hasta 10 pizzas destacadas.
// ============================================================================

globalThis.IFJ_MENU = {
  PRICES: {
    customBasePizza: 8.40,
    glutenFreeExtra: 0.00,
    extraCheeseDose: 1.20,
    maxDosesPerIngredient: 2,
    maxTotalExtraDoses: 5
  },

  EU_ALLERGENS: [
    { id: "gluten", name: "Gluten", short: "Gluten" },
    { id: "crustaceos", name: "Crustáceos", short: "Crustáceos" },
    { id: "huevos", name: "Huevos", short: "Huevos" },
    { id: "pescado", name: "Pescado", short: "Pescado" },
    { id: "cacahuetes", name: "Cacahuetes", short: "Cacahuetes" },
    { id: "soja", name: "Soja", short: "Soja" },
    { id: "lacteos", name: "Lácteos", short: "Lácteos" },
    { id: "frutos_cascara", name: "Frutos de cáscara", short: "Frutos secos" },
    { id: "apio", name: "Apio", short: "Apio" },
    { id: "mostaza", name: "Mostaza", short: "Mostaza" },
    { id: "sesamo", name: "Granos de sésamo", short: "Sésamo" },
    { id: "sulfitos", name: "Dióxido de azufre y sulfitos", short: "Sulfitos" },
    { id: "altramuces", name: "Altramuces", short: "Altramuces" },
    { id: "moluscos", name: "Moluscos", short: "Moluscos" }
  ],

  ALLERGEN_DISCLAIMER: "Información orientativa de los 14 alérgenos UE.",
  GLUTEN_FREE_NOTE: "Las dos masas, incluida la masa sin gluten, se elaboran con harina de trigo. En el obrador puede haber trazas de gluten. Consulta las alergias con Jaume antes de reservar.",

  // BASES (paso 1 en Crea la tuya; no consumen cupo de las 5 dosis)
  BASES: [
    { id: "tomato", name: "Tomate San Marzano", price: 0.00, color: "#C8321E", momento: "pre-horno", tags: ["Vegetariano", "Vegano"], allergens: [] },
    { id: "white", name: "Base Blanca (Crema)", price: 0.00, color: "#F7F1E3", momento: "pre-horno", tags: ["Vegetariano"], allergens: ["lacteos"] },
    { id: "tomato_spicy", name: "Tomate picante", price: 0.40, color: "#991B1B", momento: "pre-horno", tags: ["Vegetariano", "Vegano", "Picante"], allergens: [] },
    { id: "pesto", name: "Pesto", price: 0.80, color: "#2F6B3A", momento: "pre-horno", tags: ["Vegetariano"], allergens: ["lacteos", "frutos_cascara"] },
    { id: "ricotta_cream", name: "Crema de ricotta", price: 0.80, color: "#FFFBEB", momento: "pre-horno", tags: ["Vegetariano"], allergens: ["lacteos"] },
    { id: "aglio_olio", name: "Aglio e olio", price: 0.40, color: "#FDE68A", momento: "pre-horno", tags: ["Vegetariano", "Vegano"], allergens: [] },
    { id: "pistachio_cream", name: "Crema de pistacho", price: 1.20, color: "#84A955", momento: "pre-horno", tags: ["Vegetariano"], allergens: ["frutos_cascara", "lacteos"] }
  ],

  // TOPPINGS SEPARADOS EN 2 CATEGORÍAS: "Proteínas" y "Otros"
  INGREDIENTS: [
    // ================= PROTEÍNAS =================
    { id: "carne_mix", name: "Carne de cerdo y vacuno", category: "Proteínas", tier: "premium", price: 1.44, piecesPerDose: 7, momento: "pre-horno", tags: [], allergens: [], icon: "/assets/cartoon/ing-carne-mix.svg", color: "#7C2D12" },
    { id: "pollo", name: "Pollo", category: "Proteínas", tier: "premium", price: 1.44, piecesPerDose: 7, momento: "pre-horno", tags: [], allergens: [], icon: "/assets/cartoon/ing-pollo.svg", color: "#F6D5A0" },
    { id: "atun", name: "Atún", category: "Proteínas", tier: "premium", price: 1.44, piecesPerDose: 7, momento: "pre-horno", tags: [], allergens: ["pescado"], icon: "/assets/cartoon/ing-atun.svg", color: "#E89E8E" },
    { id: "salchicha", name: "Salchicha", category: "Proteínas", tier: "premium", price: 1.44, piecesPerDose: 7, momento: "pre-horno", tags: [], allergens: [], icon: "/assets/cartoon/ing-salchicha.svg", color: "#C96A5B" },
    { id: "bacon_crispy", name: "Bacon Crispy", category: "Proteínas", tier: "premium", price: 1.52, piecesPerDose: 11, momento: "post-horno", tags: [], allergens: [], icon: "/assets/cartoon/ing-bacon-crispy.svg", color: "#991B1B" },
    { id: "pollo_buffalo", name: "Pollo Buffalo", category: "Proteínas", tier: "premium", price: 1.60, piecesPerDose: 7, momento: "pre-horno", tags: ["Picante"], allergens: [], icon: "/assets/cartoon/ing-pollo-buffalo.svg", color: "#EA580C" },
    { id: "pepperoni", name: "Pepperoni", category: "Proteínas", tier: "premium", price: 1.44, piecesPerDose: 7, momento: "pre-horno", tags: ["Picante"], allergens: [], icon: "/assets/cartoon/ing-pepperoni.svg", color: "#C92A2A" },
    { id: "bacon", name: "Bacon", category: "Proteínas", tier: "premium", price: 1.44, piecesPerDose: 7, momento: "pre-horno", tags: [], allergens: [], icon: "/assets/cartoon/ing-bacon.svg", color: "#D9534F" },
    { id: "york", name: "York", category: "Proteínas", tier: "basico", price: 0.96, piecesPerDose: 7, momento: "pre-horno", tags: [], allergens: [], icon: "/assets/cartoon/ing-york.svg", color: "#F7A8B8" },
    { id: "veggichicken", name: "VeggiChicken", category: "Proteínas", tier: "premium", price: 1.60, piecesPerDose: 7, momento: "pre-horno", tags: ["Vegetariano", "Vegano"], allergens: ["soja"], icon: "/assets/cartoon/ing-veggichicken.svg", color: "#F2D096" },
    { id: "nduja", name: "Nduja", category: "Proteínas", tier: "premium", price: 1.76, piecesPerDose: 7, momento: "pre-horno", tags: ["Picante"], allergens: [], icon: "/assets/cartoon/ing-nduja.svg", color: "#B91C1C" },
    { id: "salame_picante", name: "Salame picante", category: "Proteínas", tier: "premium", price: 1.60, piecesPerDose: 7, momento: "pre-horno", tags: ["Picante"], allergens: [], icon: "/assets/cartoon/ing-salame-picante.svg", color: "#A61E1E" },
    { id: "guanciale", name: "Guanciale", category: "Proteínas", tier: "premium", price: 1.92, piecesPerDose: 11, momento: "pre-horno", tags: [], allergens: [], icon: "/assets/cartoon/ing-guanciale.svg", color: "#D97777" },
    { id: "mortadela", name: "Mortadela con pistacho", category: "Proteínas", tier: "premium", price: 1.92, piecesPerDose: 7, momento: "post-horno", tags: [], allergens: ["frutos_cascara"], icon: "/assets/cartoon/ing-mortadela.svg", color: "#F4A4A4" },
    { id: "prosciutto", name: "Jamón crudo", category: "Proteínas", tier: "premium", price: 2.00, piecesPerDose: 7, momento: "post-horno", tags: [], allergens: [], icon: "/assets/cartoon/ing-prosciutto.svg", color: "#E57373" },
    { id: "anchoas", name: "Anchoas", category: "Proteínas", tier: "premium", price: 1.60, piecesPerDose: 7, momento: "pre-horno", tags: [], allergens: ["pescado"], icon: "/assets/cartoon/ing-anchoas.svg", color: "#64748B" },
    { id: "ventresca", name: "Ventresca", category: "Proteínas", tier: "premium", price: 2.24, piecesPerDose: 7, momento: "post-horno", tags: [], allergens: ["pescado"], icon: "/assets/cartoon/ing-ventresca.svg", color: "#E2A68D" },

    // ================= OTROS =================
    { id: "cebolla", name: "Cebolla", category: "Otros", tier: "basico", price: 0.56, piecesPerDose: 7, momento: "pre-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-cebolla.svg", color: "#FFFDF7" },
    { id: "maiz", name: "Maíz", category: "Otros", tier: "basico", price: 0.56, piecesPerDose: 11, momento: "pre-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-maiz.svg", color: "#FFC93C" },
    { id: "mushroom", name: "Champiñón", category: "Otros", tier: "basico", price: 0.72, piecesPerDose: 7, momento: "pre-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-mushroom.svg", color: "#D7CCC8" },
    { id: "pimiento_verde", name: "Pimiento verde", category: "Otros", tier: "basico", price: 0.64, piecesPerDose: 7, momento: "pre-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-pimiento-verde.svg", color: "#2F6B3A" },
    { id: "olive", name: "Aceitunas negras", category: "Otros", tier: "basico", price: 0.64, piecesPerDose: 11, momento: "pre-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-olive.svg", color: "#212529" },
    { id: "fresas", name: "Fresas", category: "Fruta", tier: "basico", price: 0.80, piecesPerDose: 7, momento: "post-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-fresas.svg", color: "#E63946" },
    { id: "pera", name: "Pera", category: "Fruta", tier: "basico", price: 0.80, piecesPerDose: 7, momento: "pre-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-pera.svg", color: "#B5C952" },
    { id: "pina", name: "Piña", category: "Fruta", tier: "basico", price: 0.80, piecesPerDose: 7, momento: "pre-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-pina.svg", color: "#FFC93C" },
    { id: "tomate_natural", name: "Tomate natural", category: "Otros", tier: "basico", price: 0.64, piecesPerDose: 7, momento: "pre-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-tomate-natural.svg", color: "#C8321E" },
    { id: "cebolla_caramelizada", name: "Cebolla caramelizada", category: "Otros", tier: "basico", price: 0.80, piecesPerDose: 7, momento: "pre-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-cebolla-caramelizada.svg", color: "#92400E" },
    { id: "onion", name: "Cebolla roja", category: "Otros", tier: "basico", price: 0.64, piecesPerDose: 7, momento: "pre-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-onion.svg", color: "#8E24AA" },
    { id: "burrata", name: "Burrata", category: "Otros", tier: "premium", price: 2.40, piecesPerDose: 1, momento: "post-horno", tags: ["Vegetariano"], allergens: ["lacteos"], icon: "/assets/cartoon/ing-burrata.svg", color: "#FFFDF7" },
    { id: "stracciatella", name: "Stracciatella", category: "Otros", tier: "premium", price: 2.00, piecesPerDose: 7, momento: "post-horno", tags: ["Vegetariano"], allergens: ["lacteos"], icon: "/assets/cartoon/ing-stracciatella.svg", color: "#FFFDF7" },
    { id: "provola", name: "Provola ahumada", category: "Otros", tier: "premium", price: 1.44, piecesPerDose: 7, momento: "pre-horno", tags: ["Vegetariano"], allergens: ["lacteos"], icon: "/assets/cartoon/ing-provola.svg", color: "#F6E2B3" },
    { id: "gorgonzola", name: "Gorgonzola", category: "Otros", tier: "premium", price: 1.60, piecesPerDose: 7, momento: "pre-horno", tags: ["Vegetariano"], allergens: ["lacteos"], icon: "/assets/cartoon/ing-gorgonzola.svg", color: "#FFF8E1" },
    { id: "ricotta", name: "Ricotta", category: "Otros", tier: "premium", price: 1.20, piecesPerDose: 7, momento: "pre-horno", tags: ["Vegetariano"], allergens: ["lacteos"], icon: "/assets/cartoon/ing-ricotta.svg", color: "#FFFDF5" },
    { id: "parmigiano", name: "Parmigiano Reggiano", category: "Otros", tier: "premium", price: 1.44, piecesPerDose: 7, momento: "post-horno", tags: ["Vegetariano"], allergens: ["lacteos"], icon: "/assets/cartoon/ing-parmigiano.svg", color: "#F7E5B7" },
    { id: "goat_cheese", name: "Queso de cabra", category: "Otros", tier: "premium", price: 1.44, piecesPerDose: 7, momento: "pre-horno", tags: ["Vegetariano"], allergens: ["lacteos"], icon: "/assets/cartoon/ing-goat-cheese.svg", color: "#FEFCE8" },
    { id: "berenjena", name: "Berenjena a la parrilla", category: "Otros", tier: "basico", price: 0.80, piecesPerDose: 7, momento: "pre-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-berenjena.svg", color: "#6B21A8" },
    { id: "setas", name: "Setas de temporada", category: "Otros", tier: "premium", price: 1.44, piecesPerDose: 7, momento: "pre-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-setas.svg", color: "#A1887F" },
    { id: "alcachofas", name: "Alcachofas", category: "Otros", tier: "premium", price: 1.20, piecesPerDose: 7, momento: "pre-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-alcachofas.svg", color: "#65A30D" },
    { id: "cherry_confitado", name: "Tomate cherry confitado", category: "Otros", tier: "basico", price: 0.80, piecesPerDose: 7, momento: "pre-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-cherry-confitado.svg", color: "#DC2626" },
    { id: "pimiento_asado", name: "Pimiento asado", category: "Otros", tier: "basico", price: 0.72, piecesPerDose: 7, momento: "pre-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-pimiento-asado.svg", color: "#EA580C" },
    { id: "calabaza", name: "Calabaza asada", category: "Otros", tier: "basico", price: 0.80, piecesPerDose: 7, momento: "pre-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-calabaza.svg", color: "#F59E0B" },
    { id: "alcaparras", name: "Alcaparras", category: "Otros", tier: "basico", price: 0.56, piecesPerDose: 11, momento: "pre-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-alcaparras.svg", color: "#4D7C0F" },
    { id: "arugula", name: "Rúcula", category: "Otros", tier: "basico", price: 0.64, piecesPerDose: 7, momento: "post-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-arugula.svg", color: "#43A047" },
    { id: "miel_picante", name: "Miel picante", category: "Otros", tier: "basico", price: 0.72, piecesPerDose: 7, momento: "post-horno", tags: ["Vegetariano", "Picante"], allergens: [], icon: "/assets/cartoon/ing-miel-picante.svg", color: "#D97706" },
    { id: "pistacho_picado", name: "Pistacho picado", category: "Otros", tier: "premium", price: 1.20, piecesPerDose: 11, momento: "post-horno", tags: ["Vegetariano", "Vegano"], allergens: ["frutos_cascara"], icon: "/assets/cartoon/ing-pistacho-picado.svg", color: "#84CC16" },
    { id: "basil", name: "Albahaca fresca", category: "Otros", tier: "basico", price: 0.40, piecesPerDose: 7, momento: "post-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-basil.svg", color: "#2E7D32" },
    { id: "aove", name: "Aceite de oliva virgen extra", category: "Otros", tier: "basico", price: 0.40, piecesPerDose: 7, momento: "post-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-aove.svg", color: "#CA8A04" },
    { id: "balsamico", name: "Reducción de balsámico", category: "Otros", tier: "basico", price: 0.56, piecesPerDose: 7, momento: "post-horno", tags: ["Vegetariano", "Vegano"], allergens: ["sulfitos"], icon: "/assets/cartoon/ing-balsamico.svg", color: "#3B0764" },
    { id: "ralladura_limon", name: "Ralladura de limón", category: "Otros", tier: "basico", price: 0.40, piecesPerDose: 11, momento: "post-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-ralladura-limon.svg", color: "#FACC15" },
    { id: "queso_vegetal", name: "Queso vegetal", category: "Otros", tier: "premium", price: 1.44, piecesPerDose: 7, momento: "pre-horno", tags: ["Vegetariano", "Vegano"], allergens: ["soja", "frutos_cascara"], icon: "/assets/cartoon/ing-queso-vegetal.svg", color: "#FEF9C3" },
    { id: "crema_anacardo", name: "Crema de anacardo", category: "Otros", tier: "premium", price: 1.44, piecesPerDose: 7, momento: "pre-horno", tags: ["Vegetariano", "Vegano"], allergens: ["frutos_cascara"], icon: "/assets/cartoon/ing-crema-anacardo.svg", color: "#FFFBEB" },
    { id: "pineapple_vip", name: "Piña Imperial Oro 24k", category: "Fruta", tier: "premium", price: 400.00, piecesPerDose: 7, vip: true, momento: "pre-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-pineapple-vip.svg", color: "#FFD54F" }
  ],

  // Pizzas destacadas por defecto (desde /patata puedes editar y tener hasta 10)
  CLASSICS: [
    {
      id: "margherita",
      name: "Margherita Verace",
      img: "/assets/cartoon/pizza-margherita.svg",
      desc: "Tomate San Marzano, Fior di Latte, albahaca fresca y AOVE.",
      price: 10.00,
      base: "tomato",
      cheese: 1,
      toppings: { basil: 1, aove: 1 },
      tags: ["Vegetariano"],
      active: true
    },
    {
      id: "diavola",
      name: "Diavola Picante",
      img: "/assets/cartoon/pizza-diavola.svg",
      desc: "Tomate, Fior di Latte, doble pepperoni y cebolla roja.",
      price: 11.92,
      base: "tomato",
      cheese: 1,
      toppings: { pepperoni: 2, onion: 1 },
      tags: ["Picante"],
      active: true
    },
    {
      id: "tartufata",
      name: "Tartufata & Funghi",
      img: "/assets/cartoon/pizza-tartufata.svg",
      desc: "Base blanca, Fior di Latte, doble champiñón y rúcula al salir del horno.",
      price: 13.20,
      base: "white",
      cheese: 1,
      toppings: { mushroom: 2, arugula: 1 },
      tags: ["Vegetariano"],
      active: true
    },
    {
      id: "quattro",
      name: "Quattro Formaggi",
      img: "/assets/cartoon/pizza-quattro.svg",
      desc: "Base blanca, doble Fior di Latte, gorgonzola y cebolla caramelizada.",
      price: 12.72,
      base: "white",
      cheese: 2,
      toppings: { gorgonzola: 1, cebolla_caramelizada: 1 },
      tags: ["Vegetariano"],
      active: true
    },
    {
      id: "prosciutto",
      name: "Prosciutto & Rúcula",
      img: "/assets/cartoon/pizza-prosciutto.svg",
      desc: "Tomate, Fior di Latte, jamón crudo y rúcula al salir del horno con aceitunas.",
      price: 13.52,
      base: "tomato",
      cheese: 1,
      toppings: { prosciutto: 1, arugula: 1, olive: 1 },
      tags: [],
      active: true
    },
    {
      id: "dolce_pistacchio",
      name: "Dolce al Pistacchio & Fresas",
      badge: "Pizza Dulce",
      img: "/assets/cartoon/pizza-quattro.svg",
      desc: "Masa madre horneada con crema de pistacho, fresas frescas y pistacho picado al salir del horno.",
      price: 10.80,
      base: "pistachio_cream",
      cheese: 0,
      toppings: { fresas: 1, pistacho_picado: 1 },
      extraAllergens: ["frutos_cascara", "lacteos"],
      tags: ["Vegetariano"],
      active: true
    }
  ],

  JAUME_PRESETS: [
    {
      id: "jaume-fav",
      name: "La de Jaume",
      desc: "Tomate · Nduja, stracciatella y miel picante",
      base: "tomato", cheese: 1,
      toppings: { nduja: 1, stracciatella: 1, miel_picante: 1 }
    },
    {
      id: "jaume-mortadela",
      name: "Pistacchio & Mortadela",
      desc: "Crema de pistacho · Mortadela, burrata y pistacho picado",
      base: "pistachio_cream", cheese: 0,
      toppings: { mortadela: 1, burrata: 1, pistacho_picado: 1 }
    },
    {
      id: "jaume-vegana",
      name: "Huerta Vegana",
      desc: "Tomate · Queso vegetal, VeggiChicken, champiñón y albahaca",
      base: "tomato", cheese: 0,
      toppings: { queso_vegetal: 1, veggichicken: 1, mushroom: 1, basil: 1 }
    }
  ]
};

