import { FarmError, playerLevel } from '../../../public/fattoria/game-rules.js';

const madridDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit'
});

export function madridDayKey(nowMs) {
  const parts = Object.fromEntries(madridDate.formatToParts(nowMs).map(part => [part.type, part.value]));
  return parts.year + '-' + parts.month + '-' + parts.day;
}

let nextBoundary = 0;
let cachedDay;
export function nextMadridDayAt(nowMs) {
  const day = madridDayKey(nowMs);
  if (day === cachedDay) return nextBoundary;
  let low = Math.floor(nowMs / 1000);
  let high = low + 26 * 3600;
  while (high - low > 1) {
    const midpoint = Math.floor((high + low) / 2);
    if (madridDayKey(midpoint * 1000) === day) low = midpoint;
    else high = midpoint;
  }
  nextBoundary = high * 1000;
  cachedDay = day;
  return nextBoundary;
}

function hash(value) {
  let result = 2166136261;
  for (const char of value) result = Math.imul(result ^ char.charCodeAt(0), 16777619);
  return result >>> 0;
}

export function prepareMissions(farm, config, owner, dayKey) {
  if (farm.daily?.dayKey === dayKey) return;
  farm.daily = null;
  if (playerLevel(farm, config) < config.dailyMissionsLevel && farm.onboarding.index < config.onboarding.length) return;
  const pool = config.dailyMissions.filter(mission => mission.level <= playerLevel(farm, config));
  const missions = pool.map(mission => ({ mission, rank: hash(owner + '|' + dayKey + '|' + mission.id) }))
    .sort((a, b) => a.rank - b.rank)
    .slice(0, 3).map(({ mission }) => ({ id: mission.id, progress: 0, claimed: false }));
  farm.daily = { dayKey, missions };
}

export function missionServices(farm, config) {
  function resolveDaily(id) {
    return config.dailyMissions.find(mission => mission.id === id);
  }
  function emit(event, amount) {
    const active = config.onboarding[farm.onboarding.index];
    if (active?.event === event) farm.onboarding.progress = Math.min(active.goal, farm.onboarding.progress + amount);
    for (const entry of farm.daily?.missions ?? []) {
      const mission = resolveDaily(entry.id);
      if (!entry.claimed && mission?.event === event) entry.progress = Math.min(mission.goal, entry.progress + amount);
    }
  }
  function claimMission(id) {
    const active = config.onboarding[farm.onboarding.index];
    if (active && active.id === id && farm.onboarding.progress >= active.goal) {
      farm.coins += active.coins;
      farm.xp += active.xp;
      farm.onboarding = { index: farm.onboarding.index + 1, progress: 0 };
      return;
    }
    const entry = farm.daily?.missions.find(mission => mission.id === id);
    const mission = entry && resolveDaily(entry.id);
    if (!mission || entry.claimed || entry.progress < mission.goal) throw new FarmError('La misión aún no puede reclamarse.');
    entry.claimed = true;
    farm.coins += mission.coins;
    farm.xp += mission.xp;
  }
  return { emit, claimMission };
}
