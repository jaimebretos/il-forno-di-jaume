import {temporada} from './temporada.js';
import {destacados} from './reglas.js';
import {turno} from './archivo.js';

const el = id => document.getElementById(id);
const normalizar = valor => /^[a-zA-Z]{4}[0-9]{2}$/.test(valor) ? valor.toUpperCase() : '';

export function proponer(confirmar) {
  const entrada = el('clave-campana');
  const url = new URL(location.href);
  const valores = url.searchParams.getAll('c');
  if (valores.length) {
    url.searchParams.delete('c');
    history.replaceState(history.state, '', url);
    el('campana').open = true;
    entrada.value = valores.length === 1 ? normalizar(valores[0]) : '';
    if (!entrada.value) el('resultado-canje').textContent = 'Comprueba el código del enlace.';
  }
  entrada.oninput = () => { el('resultado-canje').textContent = ''; };
  entrada.form.onsubmit = e => {
    e.preventDefault();
    const codigo = normalizar(entrada.value.trim());
    if (!codigo) {
      el('resultado-canje').textContent = 'Escribe cuatro letras y dos cifras.';
      entrada.focus();
      return;
    }
    entrada.value = codigo;
    confirmar({codigo});
  };
}

export async function canjearLocal(perfil, semilla, codigo, signal) {
  const r = await fetch('/api/coleccion/canje', {
    method:'POST', headers:{'Content-Type':'application/json'}, credentials:'omit', referrerPolicy:'no-referrer',
    signal:AbortSignal.any([signal, AbortSignal.timeout(10000)]),
    body:JSON.stringify({temporada, modo:'local', codigo})
  });
  if (!r.ok) throw Object.assign(Error(), {status:r.status});
  const datos = await r.json();
  signal.throwIfAborted();
  if (datos?.temporada !== temporada || !destacados.includes(datos.destacado)) throw Error();
  // Dos pestañas pueden validar a la vez. Comprobar la operación dentro de IndexedDB.
  return turno(perfil, {id:'extra:' + datos.destacado, semilla});
}

export function indicarError(error) {
  el('resultado-canje').textContent = ({
    400:'Código no válido. Revisa las letras y las cifras.',
    401:'Tu sesión ha caducado. Vuelve a iniciar sesión.',
    410:'Esta campaña está en pausa o fuera de plazo.',
    429:'Demasiados intentos. Espera un minuto y vuelve a confirmar.',
    almacenamiento:'Activa el almacenamiento del navegador y recarga para canjear.'
  })[error.status] ?? 'No se pudo confirmar. Comprueba la conexión y vuelve a confirmar el mismo código.';
}
