import {temporada} from './temporada.js';
import {hitos} from './reglas.js';
import * as opciones from './activacion.js';

const clave = perfil => 'ifj_coleccion/' + temporada + '/' + perfil;

export function usaNube(perfil) {
  if (!opciones.nubeActiva || perfil === 'invitado') return false;
  try { return localStorage.getItem(clave(perfil)) === 'cuenta'; } catch { return false; }
}

export function elegirNube(perfil, activar) {
  try {
    if (activar) localStorage.setItem(clave(perfil), 'cuenta');
    else localStorage.removeItem(clave(perfil));
  } catch { /* La selección actual solo durará hasta la próxima recarga. */ }
}

// Los minijuegos no bloquean su salida esperando una petición autenticada.
// Solo se conserva el tipo de hito, acotado a las cuatro señales del perfil.
export function marcarHito(perfil, tipo) {
  if (!usaNube(perfil) || !Object.hasOwn(hitos,tipo)) return false;
  try {
    localStorage.setItem(clave(perfil) + '/' + tipo, '1');
    return true;
  } catch { return false; }
}

export async function confirmarHitos(perfil, cuenta) {
  for (const tipo of Object.keys(hitos)) {
    const k = clave(perfil) + '/' + tipo;
    let pendiente;
    try { pendiente = localStorage.getItem(k); } catch { return; }
    if (pendiente !== '1') continue;
    await cuenta.ejecutar('hito:' + tipo);
    try { localStorage.removeItem(k); } catch { /* Repetir el mismo hito es inocuo. */ }
  }
}
