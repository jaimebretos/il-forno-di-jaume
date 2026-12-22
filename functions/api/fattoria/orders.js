import { pricesEnabled } from '../_pricing.js';
import { account, privateReply, SessionError } from './_session.js';

export async function onRequestGet({ request, env }) {
  try {
    const user = await account(request, env);
    if (!user.email || !user.confirmed) return privateReply({ error: 'Verifica tu correo para ver los pedidos.' }, 403);
    const priced = await pricesEnabled(env.DB);
    const { results } = await env.DB.prepare(
      'SELECT service_date,pickup_slot,status,total_pizzas,total_price FROM orders ' +
      'WHERE LOWER(user_email)=? ORDER BY service_date DESC,pickup_slot DESC LIMIT 50'
    ).bind(user.email).all();
    return privateReply({ orders: results.map(row => ({
      date: row.service_date, slot: row.pickup_slot, status: row.status,
      pizzas: row.total_pizzas, total: priced ? row.total_price : undefined
    })) });
  } catch (error) {
    if (error instanceof SessionError) return privateReply({ error: error.message }, error.status);
    throw error;
  }
}
