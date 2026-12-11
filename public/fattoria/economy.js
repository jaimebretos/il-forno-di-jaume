export const ECONOMY = {
  schemaVersion: 3,
  initial: { coins: 60, wood: 4, plots: 6 },
  levelsXp: [0, 90, 240, 480, 840, 1360, 2060, 2980, 4150, 5600],
  titles: ['Aprendiz de Masa', 'Cultivador', 'Ayudante de Horno', 'Maestro del Trigo',
    'Pizzaiolo 48h', 'Guardián del Fuego', 'Artesano Italiano', 'Gran Pizzaiolo',
    'Rey de la Cosecha', 'Emperador del Forno'],
  plotLevels: [2, 3, 5, 6, 8, 9],
  buildingLevels: [4, 8],
  storage: { level: 2, initial: 50, step: 25, max: 150, price: 80 },
  plot: { speed: [1, 0.85, 0.70], upgrades: [45, 110], unlockPrice: 35, maxUpgradeLevel: 8 },
  wood: { seconds: 15, pack: 5, price: 10 },
  harvestAllLevel: 5,
  mill: { seconds: [28, 22, 16], fees: [2, 1, 0], wheat: 2, xp: 3,
    bonus: 0.20, purchases: [120, 320], upgrades: [80, 220], upgradeLevels: [2, 8] },
  oven: { seconds: [32, 25, 18], bonus: 0.15,
    purchases: [150, 380], upgrades: [90, 250], upgradeLevels: [4, 8] },
  crops: {
    tomato: { name: 'Tomate', level: 1, cost: 2, seconds: 40, output: 3, sell: 2, xp: 2 },
    wheat: { name: 'Trigo', level: 1, cost: 3, seconds: 50, output: 4, sell: 2, xp: 3 },
    mushroom: { name: 'Champiñón', level: 5, cost: 5, seconds: 65, output: 3, sell: 4, xp: 4 },
    pistachio: { name: 'Pistacho', level: 7, cost: 8, seconds: 80, output: 3, sell: 6, xp: 6 },
    gold_pineapple: { name: 'Piña dorada', level: 9, cost: 12, seconds: 100, output: 3, sell: 9, xp: 9 }
  },
  supplies: {
    flour: { name: 'Harina', sell: 6 },
    wood: { name: 'Leña', sell: 2 },
    pepperoni: { name: 'Pepperoni', level: 3, cost: 10 },
    cheese: { name: 'Quesos', level: 6, cost: 16 }
  },
  recipes: {
    margherita: { name: 'Margherita', level: 1, input: { flour: 2, tomato: 2, wood: 1 }, sell: 30, xp: 14 },
    diavola: { name: 'Diavola', level: 3, input: { flour: 2, tomato: 2, pepperoni: 1, wood: 1 }, sell: 52, xp: 22 },
    funghi: { name: 'Funghi', level: 5, input: { flour: 2, mushroom: 2, wood: 1 }, sell: 68, xp: 32 },
    quattro: { name: 'Quattro Formaggi', level: 6, input: { flour: 2, cheese: 1, wood: 1 }, sell: 86, xp: 42 },
    pistacchio: { name: 'Dolce al Pistacchio', level: 7, input: { flour: 2, pistachio: 2, wood: 1 }, sell: 105, xp: 54 },
    imperial_oro: { name: 'Imperial Oro 24k', level: 9, input: { flour: 2, tomato: 2, gold_pineapple: 2, wood: 2 }, sell: 170, xp: 85 }
  },
  pizzeriaTiers: [
    { name: 'Puesto de Mercadillo', level: 1, cost: 0, multiplier: 1 },
    { name: 'Obrador Rústico', level: 3, cost: 250, multiplier: 1.10 },
    { name: 'Trattoria con Terraza', level: 6, cost: 900, multiplier: 1.20 },
    { name: 'Piazza Nocturna de Verano', level: 10, cost: 2500, multiplier: 1.35 }
  ],
  ticketCostCoins: 1000,
  ticketCooldownSeconds: 3,
  dailyTicketCap: 30,
  prizeLabel: 'Premio La Cosecha Dorada (por definir)',
  prizeSpacingDays: 7,
  prizeExpiryDays: 14,
  consolation: { threshold: 10, chestCoins: 150, chance: 0.12, miniCoins: 120, miniWood: 5 },
  welcome: { level: 2, coins: 120 },
  onboarding: [
    { id: 'welcome-tomato', event: 'tomato', title: 'Cosecha tomates', goal: 3, coins: 15, xp: 10 },
    { id: 'welcome-mill', event: 'mill', title: 'Muele harina', goal: 1, coins: 20, xp: 15 },
    { id: 'welcome-bake', event: 'margherita', title: 'Hornea una Margherita', goal: 1, coins: 25, xp: 20 },
    { id: 'welcome-sell', event: 'sell', title: 'Vende una pizza', goal: 1, coins: 30, xp: 25 },
    { id: 'welcome-ticket', event: 'ticket', title: 'Compra un boleto', goal: 1, coins: 100, xp: 40 }
  ],
  dailyMissionsLevel: 3,
  dailyMissions: [
    { id: 'daily-harvest', event: 'harvest', title: 'Cosecha parcelas', goal: 5, level: 1, coins: 32, xp: 24 },
    { id: 'daily-flour', event: 'mill', title: 'Muele harina', goal: 4, level: 1, coins: 40, xp: 30 },
    { id: 'daily-bake', event: 'bake', title: 'Hornea pizzas', goal: 3, level: 1, coins: 48, xp: 36 },
    { id: 'daily-sell', event: 'sell', title: 'Vende pizzas', goal: 3, level: 1, coins: 45, xp: 32 },
    { id: 'daily-wood', event: 'wood', title: 'Recoge leña', goal: 5, level: 1, coins: 25, xp: 20 },
    { id: 'daily-mushroom', event: 'mushroom', title: 'Cosecha champiñones', goal: 6, level: 5, coins: 46, xp: 34 }
  ],
  speedMultiplier: 1,
  superChance: [0.02, 0.05, 0.10],
  prizeChance: 0.001,
  realPrizes: false
};

export function resolveConfig(saved = {}) {
  const config = { ...ECONOMY };
  if (Object.hasOwn(saved, 'superChance')) config.superChance = saved.superChance;
  if (saved.schemaVersion >= 2) {
    for (const key of ['speedMultiplier', 'millSeconds', 'ovenSeconds']) {
      if (Object.hasOwn(saved, key)) config[key] = saved[key];
    }
  }
  if (saved.schemaVersion >= 3) {
    for (const key of ['prizeChance', 'realPrizes', 'ticketCostCoins', 'ticketCooldownSeconds', 'dailyTicketCap', 'prizeLabel']) {
      if (Object.hasOwn(saved, key)) config[key] = saved[key];
    }
  }
  return config;
}

export function pizzaSellPrice(farm, recipeId, config = ECONOMY) {
  return Math.round(config.recipes[recipeId].sell * config.pizzeriaTiers[farm.pizzeriaTier - 1].multiplier);
}

export function duration(config, kind, level, crop) {
  if (kind === 'wood') return config.wood.seconds * config.speedMultiplier;
  const override = config[kind + 'Seconds']?.[level - 1];
  const base = kind === 'plot'
    ? config.crops[crop].seconds * config.plot.speed[level - 1]
    : override ?? config[kind].seconds[level - 1];
  return base * config.speedMultiplier;
}
