// Cada resultado ocupa un intervalo exclusivo del mismo sorteo.
export const rewards = {
  invite: { label: 'Invitación para reservar', odds: 10 },
  wine: { label: 'Invitación + vino', odds: 250 },
  dessert: { label: 'Invitación + postre', odds: 250 },
  pizza: { label: 'Invitación + pizza gratis', odds: 1000 },
  order: { label: 'Invitación + pedido gratis', odds: 2000 }
};
export const activeLimit = 2;
export const maxPizzas = 4;
export const promoCode = /^FJ-(INVITE|WINE|DESSERT|PIZZA|ORDER)-[A-F0-9]{20}$/;
