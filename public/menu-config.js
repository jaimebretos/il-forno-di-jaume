// ============================================================================
// CONFIGURACIÓN CENTRAL DE CARTA, PRECIOS Y ALÉRGENOS — IL FORNO DI JAUME
// Edita cualquier precio, ingrediente o alérgeno desde este único archivo.
// ============================================================================

window.IFJ_MENU = {
  // Precios base editables
  PRICES: {
    customBasePizza: 10.50,      // Masa + base estándar + 1ª dosis de mozzarella
    glutenFreeExtra: 0.00,       // Suplemento masa sin gluten (editable)
    extraCheeseDose: 1.50,       // 2ª dosis de mozzarella fior di latte
    maxDosesPerIngredient: 2,
    maxTotalExtraDoses: 5
  },

  // 14 Alérgenos oficiales de la normativa europea (Reglamento UE 1169/2011)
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

  // Aviso obligatorio de alérgenos (pendiente de revisión definitiva)
  ALLERGEN_DISCLAIMER: "Información orientativa de los 14 alérgenos UE — pendiente de verificar por Jaume.",
  GLUTEN_FREE_NOTE: "Masa elaborada sin gluten. Se prepara en un obrador donde se manipula harina de trigo, por lo que puede haber trazas.",

  // BASES (no consumen cupo de las 5 dosis)
  BASES: [
    {
      id: "tomato",
      name: "Tomate San Marzano",
      price: 0.00,
      color: "#D92B21",
      momento: "pre-horno",
      tags: ["Vegetariano", "Vegano"],
      allergens: []
    },
    {
      id: "white",
      name: "Base Blanca (Crema)",
      price: 0.00,
      color: "#F7F1E3",
      momento: "pre-horno",
      tags: ["Vegetariano"],
      allergens: ["lacteos"]
    },
    {
      id: "tomato_spicy",
      name: "Salsa de tomate picante",
      price: 0.50,
      color: "#B91C1C",
      momento: "pre-horno",
      tags: ["Vegetariano", "Vegano", "Picante"],
      allergens: []
    },
    {
      id: "pesto",
      name: "Pesto",
      price: 1.00,
      color: "#2E7D32",
      momento: "pre-horno",
      tags: ["Vegetariano"],
      allergens: ["lacteos", "frutos_cascara"]
    },
    {
      id: "ricotta_cream",
      name: "Crema de ricotta",
      price: 1.00,
      color: "#FFFBEB",
      momento: "pre-horno",
      tags: ["Vegetariano"],
      allergens: ["lacteos"]
    },
    {
      id: "aglio_olio",
      name: "Aglio e olio",
      price: 0.50,
      color: "#FDE68A",
      momento: "pre-horno",
      tags: ["Vegetariano", "Vegano"],
      allergens: []
    },
    {
      id: "pistachio_cream",
      name: "Crema de pistacho",
      price: 1.50,
      color: "#84A955",
      momento: "pre-horno",
      tags: ["Vegetariano"],
      allergens: ["frutos_cascara", "lacteos"]
    }
  ],

  // INGREDIENTES POR CATEGORÍA (precios editables: básicos +0,50-1 €, premium +1,50-3 €)
  // momento: "pre-horno" | "post-horno"
  INGREDIENTS: [
    // --- QUESOS ---
    { id: "provola", name: "Provola ahumada", category: "Quesos", tier: "premium", price: 1.80, piecesPerDose: 7, momento: "pre-horno", tags: ["Vegetariano"], allergens: ["lacteos"], icon: "/assets/cartoon/ing-provola.svg", color: "#F6E2B3" },
    { id: "burrata", name: "Burrata", category: "Quesos", tier: "premium", price: 3.00, piecesPerDose: 1, momento: "post-horno", tags: ["Vegetariano"], allergens: ["lacteos"], icon: "/assets/cartoon/ing-burrata.svg", color: "#FFFDF7" },
    { id: "stracciatella", name: "Stracciatella", category: "Quesos", tier: "premium", price: 2.50, piecesPerDose: 7, momento: "post-horno", tags: ["Vegetariano"], allergens: ["lacteos"], icon: "/assets/cartoon/ing-stracciatella.svg", color: "#FFFDF7" },
    { id: "gorgonzola", name: "Gorgonzola", category: "Quesos", tier: "premium", price: 2.00, piecesPerDose: 7, momento: "pre-horno", tags: ["Vegetariano"], allergens: ["lacteos"], icon: "/assets/cartoon/ing-gorgonzola.svg", color: "#FFF8E1" },
    { id: "ricotta", name: "Ricotta", category: "Quesos", tier: "premium", price: 1.50, piecesPerDose: 7, momento: "pre-horno", tags: ["Vegetariano"], allergens: ["lacteos"], icon: "/assets/cartoon/ing-ricotta.svg", color: "#FFFDF5" },
    { id: "parmigiano", name: "Parmigiano Reggiano", category: "Quesos", tier: "premium", price: 1.80, piecesPerDose: 7, momento: "post-horno", tags: ["Vegetariano"], allergens: ["lacteos"], icon: "/assets/cartoon/ing-parmigiano.svg", color: "#F7E5B7" },
    { id: "goat_cheese", name: "Queso de cabra", category: "Quesos", tier: "premium", price: 1.80, piecesPerDose: 7, momento: "pre-horno", tags: ["Vegetariano"], allergens: ["lacteos"], icon: "/assets/cartoon/ing-goat-cheese.svg", color: "#FEFCE8" },

    // --- CÁRNICOS Y MAR ---
    { id: "pepperoni", name: "Pepperoni", category: "Cárnicos y mar", tier: "premium", price: 1.80, piecesPerDose: 7, momento: "pre-horno", tags: ["Picante"], allergens: [], icon: "/assets/cartoon/ing-pepperoni.svg", color: "#C92A2A" },
    { id: "nduja", name: "Nduja", category: "Cárnicos y mar", tier: "premium", price: 2.20, piecesPerDose: 7, momento: "pre-horno", tags: ["Picante"], allergens: [], icon: "/assets/cartoon/ing-nduja.svg", color: "#B91C1C" },
    { id: "salame_picante", name: "Salame picante", category: "Cárnicos y mar", tier: "premium", price: 2.00, piecesPerDose: 7, momento: "pre-horno", tags: ["Picante"], allergens: [], icon: "/assets/cartoon/ing-salame-picante.svg", color: "#A61E1E" },
    { id: "guanciale", name: "Guanciale", category: "Cárnicos y mar", tier: "premium", price: 2.40, piecesPerDose: 11, momento: "pre-horno", tags: [], allergens: [], icon: "/assets/cartoon/ing-guanciale.svg", color: "#D97777" },
    { id: "mortadela", name: "Mortadela con pistacho", category: "Cárnicos y mar", tier: "premium", price: 2.40, piecesPerDose: 7, momento: "post-horno", tags: [], allergens: ["frutos_cascara"], icon: "/assets/cartoon/ing-mortadela.svg", color: "#F4A4A4" },
    { id: "prosciutto", name: "Jamón crudo", category: "Cárnicos y mar", tier: "premium", price: 2.50, piecesPerDose: 7, momento: "post-horno", tags: [], allergens: [], icon: "/assets/cartoon/ing-prosciutto.svg", color: "#E57373" },
    { id: "anchoas", name: "Anchoas", category: "Cárnicos y mar", tier: "premium", price: 2.00, piecesPerDose: 7, momento: "pre-horno", tags: [], allergens: ["pescado"], icon: "/assets/cartoon/ing-anchoas.svg", color: "#64748B" },
    { id: "ventresca", name: "Ventresca", category: "Cárnicos y mar", tier: "premium", price: 2.80, piecesPerDose: 7, momento: "post-horno", tags: [], allergens: ["pescado"], icon: "/assets/cartoon/ing-ventresca.svg", color: "#E2A68D" },

    // --- VERDURAS ---
    { id: "berenjena", name: "Berenjena a la parrilla", category: "Verduras", tier: "basico", price: 1.00, piecesPerDose: 7, momento: "pre-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-berenjena.svg", color: "#6B21A8" },
    { id: "cebolla_caramelizada", name: "Cebolla caramelizada", category: "Verduras", tier: "basico", price: 1.00, piecesPerDose: 7, momento: "pre-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-cebolla-caramelizada.svg", color: "#92400E" },
    { id: "onion", name: "Cebolla roja", category: "Verduras", tier: "basico", price: 0.80, piecesPerDose: 7, momento: "pre-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-onion.svg", color: "#8E24AA" },
    { id: "mushroom", name: "Champiñones", category: "Verduras", tier: "basico", price: 0.90, piecesPerDose: 7, momento: "pre-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-mushroom.svg", color: "#D7CCC8" },
    { id: "setas", name: "Setas de temporada", category: "Verduras", tier: "premium", price: 1.80, piecesPerDose: 7, momento: "pre-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-setas.svg", color: "#A1887F" },
    { id: "alcachofas", name: "Alcachofas", category: "Verduras", tier: "premium", price: 1.50, piecesPerDose: 7, momento: "pre-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-alcachofas.svg", color: "#65A30D" },
    { id: "cherry_confitado", name: "Tomate cherry confitado", category: "Verduras", tier: "basico", price: 1.00, piecesPerDose: 7, momento: "pre-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-cherry-confitado.svg", color: "#DC2626" },
    { id: "pimiento_asado", name: "Pimiento asado", category: "Verduras", tier: "basico", price: 0.90, piecesPerDose: 7, momento: "pre-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-pimiento-asado.svg", color: "#EA580C" },
    { id: "calabaza", name: "Calabaza asada", category: "Verduras", tier: "basico", price: 1.00, piecesPerDose: 7, momento: "pre-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-calabaza.svg", color: "#F59E0B" },
    { id: "olive", name: "Aceitunas negras", category: "Verduras", tier: "basico", price: 0.80, piecesPerDose: 11, momento: "pre-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-olive.svg", color: "#212529" },
    { id: "alcaparras", name: "Alcaparras", category: "Verduras", tier: "basico", price: 0.70, piecesPerDose: 11, momento: "pre-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-alcaparras.svg", color: "#4D7C0F" },
    { id: "arugula", name: "Rúcula", category: "Verduras", tier: "basico", price: 0.80, piecesPerDose: 7, momento: "post-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-arugula.svg", color: "#43A047" },

    // --- TOQUES FINALES ---
    { id: "miel_picante", name: "Miel picante", category: "Toques finales", tier: "basico", price: 0.90, piecesPerDose: 7, momento: "post-horno", tags: ["Vegetariano", "Picante"], allergens: [], icon: "/assets/cartoon/ing-miel-picante.svg", color: "#D97706" },
    { id: "pistacho_picado", name: "Pistacho picado", category: "Toques finales", tier: "premium", price: 1.50, piecesPerDose: 11, momento: "post-horno", tags: ["Vegetariano", "Vegano"], allergens: ["frutos_cascara"], icon: "/assets/cartoon/ing-pistacho-picado.svg", color: "#84CC16" },
    { id: "basil", name: "Albahaca fresca", category: "Toques finales", tier: "basico", price: 0.50, piecesPerDose: 7, momento: "post-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-basil.svg", color: "#2E7D32" },
    { id: "aove", name: "Aceite de oliva virgen extra", category: "Toques finales", tier: "basico", price: 0.50, piecesPerDose: 7, momento: "post-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-aove.svg", color: "#CA8A04" },
    { id: "balsamico", name: "Reducción de balsámico", category: "Toques finales", tier: "basico", price: 0.70, piecesPerDose: 7, momento: "post-horno", tags: ["Vegetariano", "Vegano"], allergens: ["sulfitos"], icon: "/assets/cartoon/ing-balsamico.svg", color: "#3B0764" },
    { id: "ralladura_limon", name: "Ralladura de limón", category: "Toques finales", tier: "basico", price: 0.50, piecesPerDose: 11, momento: "post-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-ralladura-limon.svg", color: "#FACC15" },

    // --- OPCIONES VEGANAS ---
    { id: "queso_vegetal", name: "Queso vegetal", category: "Opciones veganas", tier: "premium", price: 1.80, piecesPerDose: 7, momento: "pre-horno", tags: ["Vegetariano", "Vegano"], allergens: ["soja", "frutos_cascara"], icon: "/assets/cartoon/ing-queso-vegetal.svg", color: "#FEF9C3" },
    { id: "crema_anacardo", name: "Crema de anacardo", category: "Opciones veganas", tier: "premium", price: 1.80, piecesPerDose: 7, momento: "pre-horno", tags: ["Vegetariano", "Vegano"], allergens: ["frutos_cascara"], icon: "/assets/cartoon/ing-crema-anacardo.svg", color: "#FFFBEB" },

    // --- EDICIÓN ESPECIAL ---
    { id: "pineapple_vip", name: "Piña Imperial Oro 24k", category: "Edición especial", tier: "premium", price: 500.00, piecesPerDose: 7, vip: true, momento: "pre-horno", tags: ["Vegetariano", "Vegano"], allergens: [], icon: "/assets/cartoon/ing-pineapple-vip.svg", color: "#FFD54F" }
  ],

  // 5 CLÁSICAS + 1 PIZZA DULCE
  CLASSICS: [
    {
      id: "margherita",
      name: "Margherita Verace",
      img: "/assets/cartoon/pizza-margherita.svg",
      desc: "Tomate San Marzano, Fior di Latte, albahaca fresca y AOVE.",
      price: 12.50,
      base: "tomato",
      cheese: 1,
      toppings: { basil: 1, aove: 1 },
      tags: ["Vegetariano"]
    },
    {
      id: "diavola",
      name: "Diavola Picante",
      img: "/assets/cartoon/pizza-diavola.svg",
      desc: "Tomate, Fior di Latte, doble pepperoni y cebolla roja.",
      price: 14.90,
      base: "tomato",
      cheese: 1,
      toppings: { pepperoni: 2, onion: 1 },
      tags: ["Picante"]
    },
    {
      id: "tartufata",
      name: "Tartufata & Funghi",
      img: "/assets/cartoon/pizza-tartufata.svg",
      desc: "Base blanca, Fior di Latte, doble champiñón y rúcula al salir del horno.",
      price: 16.50,
      base: "white",
      cheese: 1,
      toppings: { mushroom: 2, arugula: 1 },
      tags: ["Vegetariano"]
    },
    {
      id: "quattro",
      name: "Quattro Formaggi",
      img: "/assets/cartoon/pizza-quattro.svg",
      desc: "Base blanca, doble Fior di Latte, gorgonzola y cebolla caramelizada.",
      price: 15.90,
      base: "white",
      cheese: 2,
      toppings: { gorgonzola: 1, cebolla_caramelizada: 1 },
      tags: ["Vegetariano"]
    },
    {
      id: "prosciutto",
      name: "Prosciutto & Rúcula",
      img: "/assets/cartoon/pizza-prosciutto.svg",
      desc: "Tomate, Fior di Latte, jamón crudo y rúcula al salir del horno con aceitunas.",
      price: 16.90,
      base: "tomato",
      cheese: 1,
      toppings: { prosciutto: 1, arugula: 1, olive: 1 },
      tags: []
    },
    {
      id: "dolce_pistacchio",
      name: "Dolce al Pistacchio & Fresas",
      badge: "Pizza Dulce",
      img: "/assets/cartoon/pizza-quattro.svg",
      desc: "Masa madre horneada con crema de pistacho, fresas frescas y pistacho picado al salir del horno.",
      price: 13.50,
      base: "pistachio_cream",
      cheese: 0,
      toppings: { pistacho_picado: 1 },
      extraAllergens: ["frutos_cascara", "lacteos"],
      tags: ["Vegetariano"]
    }
  ],

  // 3 Pizzas sugeridas por Jaume para cargar y editar en "Crea la tuya"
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
      desc: "Tomate · Queso vegetal, berenjena, setas y albahaca",
      base: "tomato", cheese: 0,
      toppings: { queso_vegetal: 1, berenjena: 1, setas: 1, basil: 1 }
    }
  ]
};
