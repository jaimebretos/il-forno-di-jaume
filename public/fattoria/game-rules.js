export const crops = { tomato: 60000, wheat: 90000 };
export function newFarm() {
  return { plots: [{crop:'tomato',ready:0},{crop:'wheat',ready:0},null,null,null,null],
    tomato:0, wheat:0, flour:0, pizza:0, mill:null, oven:null };
}
export function act(farm, cmd, now) {
  const {kind, slot, crop} = cmd;
  if (kind === 'plant' || kind === 'harvest') {
    if (!Number.isInteger(slot) || slot < 0 || slot >= farm.plots.length) return false;
    const plot = farm.plots[slot];
    if (kind === 'plant') {
      if (plot || !Object.hasOwn(crops,crop)) return false;
      farm.plots[slot] = {crop, ready:now+crops[crop]};
    } else {
      if (!plot || plot.ready > now || farm[plot.crop] >= 50) return false;
      farm[plot.crop]++;
      farm.plots[slot] = null;
    }
    return true;
  }
  switch (kind) {
    case 'mill_start':
      if (farm.mill !== null || farm.wheat < 1) return false;
      farm.wheat--; farm.mill = now + (farm.pizza ? 45000 : 8000); break;
    case 'oven_start':
      if (farm.oven !== null || farm.flour < 1 || farm.tomato < 1) return false;
      farm.flour--; farm.tomato--; farm.oven = now + (farm.pizza ? 60000 : 12000); break;
    case 'mill_collect':
      if (farm.mill === null || farm.mill > now || farm.flour >= 50) return false;
      farm.mill = null; farm.flour++; break;
    case 'oven_collect':
      if (farm.oven === null || farm.oven > now) return false;
      farm.oven = null; farm.pizza++; break;
    default: return false;
  }
  return true;
}

