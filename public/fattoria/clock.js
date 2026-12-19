// Los plazos ya vienen del servidor. Solo las cuentas atrás visibles necesitan
// pasos intermedios. El resto puede dormir hasta que cambie un aviso o el día.
export function nextTick(farm, zone, now, config, refreshAt) {
  let next = refreshAt;
  const interval = config.lab ? 120 : 500;
  function deadline(time, visible = false) {
    if (time > now) next = Math.min(next, time, visible ? now + interval : Infinity);
  }
  for (const plot of farm.plots) deadline(plot?.ready, zone === 'garden');
  for (const job of farm.mills) deadline(job?.ready, zone === 'workshop');
  for (const job of farm.ovens) deadline(job?.ready, zone === 'workshop');
  if (zone === 'workshop') deadline(farm.nextWoodAt, true);
  if (zone === 'tickets' && farm.lastTicketAt != null) {
    deadline(farm.lastTicketAt + config.ticketCooldownSeconds * 1000, true);
  }
  for (const prize of farm.prizes) {
    if (prize.demo) continue;
    if (!prize.redeemed) deadline(prize.expiresAt);
    deadline(prize.at + config.prizeSpacingDays * 86400000);
  }
  return next;
}
