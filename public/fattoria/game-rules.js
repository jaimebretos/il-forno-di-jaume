export const DEFAULTS = {
  seconds: 5, prizeChance: 0.01, guaranteePizzas: 10,
  superChance: [0.02, 0.05, 0.10], realPrizes: false
};
export function times(config, kind) {
  return config[kind+'Seconds'] || [config.seconds,config.seconds*0.85,config.seconds*0.7];
}
export const crops = {tomato: true, wheat: true};
export function normalize(farm) {
  farm.xp ??= 0; farm.coins ??= 0; farm.sent ??= 0;
  farm.misses ??= 0; farm.levels ??= Array(12).fill(1);
  farm.mills ??= [farm.mill]; farm.ovens ??= [farm.oven]; farm.prizes ??= [];
  farm.millLevels ??= [1,1,1]; farm.ovenLevels ??= [1,1,1];
  return farm;
}
export function newFarm() {
  return normalize({plots:[{crop:'tomato',ready:0},{crop:'wheat',ready:0},null,null,null,null],
    tomato:0,wheat:0,flour:0,pizza:0,mill:null,oven:null});
}
export const playerLevel = farm => 1 + Math.floor(farm.xp / 20);
export function random() {
  // Uniform cryptographic draw in [0,1).
  const values = new Uint32Array(1);
  crypto.getRandomValues(values);
  return values[0] / 4294967296;
}
export function act(farm, cmd, now, config=DEFAULTS, roll=random) {
  normalize(farm);
  const {kind,slot,crop} = cmd;
  if(kind==='upgrade_mill' || kind==='upgrade_oven') {
    const mill=kind==='upgrade_mill', list=mill?farm.mills:farm.ovens;
    const levels=mill?farm.millLevels:farm.ovenLevels,index=cmd.building;
    if(!Number.isInteger(index) || index<0 || index>=list.length)return false;
    const level=levels[index],cost=level*(mill?15:20);
    if(list[index]!==null || level>=3 || farm.coins<cost)return false;
    farm.coins-=cost;levels[index]++;return true;
  }
  if (kind === 'plant' || kind === 'harvest' || kind === 'upgrade_plot') {
    if (!Number.isInteger(slot) || slot<0 || slot>=farm.plots.length) return false;
    const plot=farm.plots[slot], level=farm.levels[slot];
    if (kind==='upgrade_plot') {
      const cost=level*10;
      if (plot || level>=3 || farm.coins<cost) return false;
      farm.coins-=cost; farm.levels[slot]++; return true;
    }
    if (kind==='plant') {
      if (plot || !Object.hasOwn(crops,crop)) return false;
      farm.plots[slot]={crop,ready:now+times(config,'plot')[level-1]*1000,super:roll()<config.superChance[level-1]};
    } else {
      const amount=plot?.super?2:1;
      if (!plot || plot.ready>now || farm[plot.crop]+amount>50) return false;
      farm[plot.crop]+=amount; farm.xp++; farm.coins++; farm.plots[slot]=null;
    }
    return true;
  }
  if (kind.startsWith('mill_')) {
    const index=cmd.building??0;
    if (!Number.isInteger(index) || index<0 || index>=farm.mills.length) return false;
    if (kind==='mill_start') {
      if (farm.mills[index]!==null || farm.wheat<1) return false;
      farm.wheat--; farm.mills[index]=now+times(config,'mill')[farm.millLevels[index]-1]*1000;
    } else if (kind==='mill_collect') {
      if (farm.mills[index]===null || farm.mills[index]>now || farm.flour>=50) return false;
      farm.mills[index]=null; farm.flour++; farm.xp++;
    } else return false;
    farm.mill=farm.mills[0]; return true;
  }
  switch(kind) {
    case 'oven_start':
    case 'oven_collect': {
      const index=cmd.building??0;
      if (!Number.isInteger(index) || index<0 || index>=farm.ovens.length) return false;
      if(kind==='oven_start') {
        if(farm.ovens[index]!==null || farm.flour<1 || farm.tomato<1)return false;
        farm.flour--;farm.tomato--;farm.ovens[index]=now+times(config,'oven')[farm.ovenLevels[index]-1]*1000;
      } else {
        if(farm.ovens[index]===null || farm.ovens[index]>now)return false;
        farm.ovens[index]=null;farm.pizza++;farm.xp+=3;farm.coins+=5;
      }
      farm.oven=farm.ovens[0];break;
    }
    case 'buy_oven':
      if(farm.ovens.length>=3 || farm.coins<farm.ovens.length*30 || playerLevel(farm)<2)return false;
      farm.coins-=farm.ovens.length*30;farm.ovens.push(null);break;
    case 'unlock_plot': {
      const cost=(farm.plots.length-5)*10;
      if (farm.plots.length>=12 || farm.coins<cost || playerLevel(farm)<2) return false;
      farm.coins-=cost;farm.plots.push(null);break;
    }
    case 'buy_mill':
      if(farm.mills.length>=3 || farm.coins<farm.mills.length*25 || playerLevel(farm)<2) return false;
      farm.coins-=farm.mills.length*25;farm.mills.push(null);break;
    case 'box': {
      if(farm.pizza<3) return false;
      farm.pizza-=3;farm.sent+=3;farm.misses+=3;
      const won=roll()<config.prizeChance || farm.misses>=config.guaranteePizzas;
      if(won)farm.misses=0;
      farm.lastBox={id:cmd.id,won,at:now};
      break;
    }
    default:return false;
  }
  return true;
}
