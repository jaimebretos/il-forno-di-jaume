import {montarCabecera} from '../navegacion/cabecera.js';
import {activa} from '../coleccion/activacion.js';

if (activa) {
  const entrada = document.getElementById('coleccion');
  entrada.href = '/coleccion/';
  entrada.hidden = false;
}

montarCabecera(document.getElementById('cabecera'), 'juegos');
const opciones = [...document.querySelectorAll('.opciones a')];
const demos = document.getElementById('demos');
const aviso = document.getElementById('aviso');
let cartelera, pasaporte, activar;

// Atrás también debe devolver el foco si el navegador reconstruye la página.
const contenido = document.getElementById('contenido');
const controles = 'section a:not(.ifj-pelicula),button[data-corner]';
function referencia(el) {
  return el.dataset.corner || el.id || el.getAttribute('href');
}
contenido.addEventListener('click', event => {
  const el = event.target.closest(controles);
  if (!el || el.target === '_blank' || event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  history.replaceState({...history.state, volver:referencia(el), pelicula:null}, '');
}, true);

function devolverFoco() {
  const volver = history.state?.volver;
  // La navegación al fragmento puede retirar el foco antes de pageshow.
  if (!volver || document.readyState !== 'complete') return;
  const origen = [...contenido.querySelectorAll(controles)].find(el => el.offsetHeight && referencia(el) === volver);
  if (origen) {
    origen.focus({preventScroll:true});
    history.replaceState({...history.state, volver:null}, '');
  }
}

function abrir() {
  const opcion = opciones.find(a => a.hash === location.hash) || opciones[0];
  for (const enlace of opciones) {
    document.getElementById(enlace.hash.slice(1)).hidden = enlace !== opcion;
    if (enlace === opcion) enlace.setAttribute('aria-current','location');
    else enlace.removeAttribute('aria-current');
  }
  aviso.hidden = true;
  activar?.(opcion === opciones[0]);
  if (opcion.hash === '#rapida') {
    cartelera ??= import('../juegos/cartelera.js').then(({galeria}) => {
      demos.replaceChildren();
      activar = galeria(demos, {count:document.querySelector('#cartelera small')});
      activar(!demos.closest('section').hidden);
    }).catch(() => {
      cartelera = null;
      demos.textContent = 'No se pudo cargar la cartelera. Prueba a entrar en la sala.';
    });
  }
  if (['#mis-rincones','#colecciones'].includes(opcion.hash)) {
    pasaporte ??= Promise.all([import('../rincones/secretos.js?v=3'), import('../auth-client.js?v=2')])
      .then(([{montarRincones}]) => montarRincones(devolverFoco))
      .catch(() => {
        pasaporte = null;
        aviso.textContent = 'No se pudo consultar el pasaporte. Vuelve a cargar la página.';
        aviso.hidden = false;
      });
  }
  devolverFoco();
}

// Conservar los enlaces nativos y el foco en el menú, sin saltar al pie al cambiar de sección.
for (const enlace of opciones) {
  enlace.addEventListener('click', event => {
    if (event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    if (location.hash !== enlace.hash) history.pushState(null, '', '/universo/' + enlace.hash);
    abrir();
  });
}
window.addEventListener('popstate', abrir);
window.addEventListener('pageshow', devolverFoco);
abrir();
