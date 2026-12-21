import {montarCabecera} from '../navegacion/cabecera.js';
import {familias, cromos, rarezas, progreso} from './temporada.js';

const porId = id => document.getElementById(id);
function elemento(tag, clase, texto) {
  const nodo = document.createElement(tag);
  if (clase) nodo.className = clase;
  if (texto) nodo.textContent = texto;
  return nodo;
}

// Un único cromo en movimiento, incluso al pasar del álbum al diálogo.
function expositor() {
  const reducir = matchMedia('(prefers-reduced-motion: reduce)');
  const visibles = new Set();
  let elegido, activo, suspendido = false;
  function actualizar() {
    const siguiente = !suspendido && !document.hidden && !reducir.matches &&
      visibles.has(elegido) ? elegido : null;
    if (siguiente === activo) return;
    activo?.classList.remove('activo');
    activo = siguiente;
    activo?.classList.add('activo');
  }
  function elegir(tarjeta) {
    elegido = tarjeta;
    actualizar();
  }
  async function dibujar(tarjeta) {
    const marco = tarjeta.querySelector('.arte');
    if (!marco || marco.hasChildNodes()) return;
    try {
      const {ilustrar, catalogo} = await import('./catalogo.js');
      if (!tarjeta.isConnected || marco.hasChildNodes()) return;
      const id = tarjeta.dataset.cromo;
      marco.append(ilustrar(id));
      if (tarjeta.matches('button')) {
        const {nombre} = catalogo[id];
        tarjeta.querySelector('.firma').textContent = nombre;
        tarjeta.setAttribute('aria-label', [id, nombre, rarezas[catalogo[id].rareza]].join(' · '));
      }
    } catch {
      marco.textContent = 'Sin dibujo';
    }
  }
  const visor = new IntersectionObserver(entradas => {
    for (const {target, isIntersecting} of entradas) {
      const tarjeta = target.parentElement;
      if (isIntersecting && target.isConnected) {
        visibles.add(tarjeta);
        dibujar(tarjeta);
      } else visibles.delete(tarjeta);
    }
    actualizar();
  });
  reducir.addEventListener('change', actualizar);
  document.addEventListener('visibilitychange', actualizar);
  window.addEventListener('pagehide', () => { suspendido = true; actualizar(); });
  window.addEventListener('pageshow', () => { suspendido = false; actualizar(); });
  return {
    observar(tarjeta) {
      visor.observe(tarjeta.querySelector('.arte, .sello'));
      if (tarjeta.matches('button')) {
        const activar = () => { if (!porId('detalle').open) elegir(tarjeta); };
        const soltar = () => { if (elegido === tarjeta) elegir(null); };
        tarjeta.addEventListener('pointerenter', activar);
        tarjeta.addEventListener('focus', activar);
        tarjeta.addEventListener('pointerleave', soltar);
        tarjeta.addEventListener('blur', soltar);
      } else elegir(tarjeta);
    },
    retirar(tarjeta) {
      visor.unobserve(tarjeta.querySelector('.arte, .sello'));
      visibles.delete(tarjeta);
      if (elegido === tarjeta) elegir(null);
    }
  };
}

function tarjeta(cromo, propio, grande = false) {
  const {id, rareza} = cromo;
  const nodo = elemento(grande ? 'div' : 'button', propio ? 'cromo' : 'cromo hueco');
  nodo.dataset.cromo = id;
  nodo.dataset.rareza = rareza;
  const marco = elemento('span', propio ? 'arte' : 'sello', propio ? '' : '?');
  marco.setAttribute('aria-hidden', 'true');
  nodo.append(elemento('span', 'numero', id), marco);
  if (propio && !grande) nodo.append(elemento('span', 'firma'));
  nodo.append(elemento('span', 'rareza', rarezas[rareza]));
  if (!grande) {
    nodo.type = 'button';
    nodo.setAttribute('aria-haspopup', 'dialog');
    nodo.setAttribute('aria-label', [id, rarezas[rareza], propio ? 'Ver cromo' : 'Ver pista'].join(' · '));
  }
  return nodo;
}

export function montarAlbum(ids) {
  montarCabecera(porId('cabecera'), 'juegos');
  const {album, porFamilia} = progreso(ids);
  const visor = expositor();
  const entradas = new Map();
  const detalle = porId('detalle');
  const lamina = porId('lamina');
  const barra = document.querySelector('.total progress');
  let seleccion, pasaporte, llaves;
  barra.max = cromos.length;
  barra.value = album.size;
  porId('cuenta').textContent = album.size + '/' + barra.max;
  if (album.size) porId('ayuda').textContent = album.size === barra.max
    ? '¡Álbum completo! Elige un cromo para conocer su historia.'
    : 'Abre un cromo o busca una pista en los huecos.';

  for (const familia of familias) {
    const seccion = elemento('section');
    seccion.id = familia.id;
    const titulo = elemento('h2', '', familia.nombre);
    titulo.id = 'titulo-' + familia.id;
    seccion.setAttribute('aria-labelledby', titulo.id);
    const icono = elemento('img');
    icono.alt = '';
    icono.src = './insignias.svg#' + familia.id;
    titulo.prepend(icono);
    titulo.append(elemento('span', 'contador', porFamilia.get(familia.id) + '/' + familia.cromos.length));
    const fila = elemento('div', 'fila');
    for (const cromo of familia.cromos) {
      const propio = album.has(cromo.id);
      const boton = tarjeta(cromo, propio);
      entradas.set(cromo.id, {boton, cromo, propio, familia});
      boton.addEventListener('click', () => {
        history.pushState({cromo:cromo.id}, '');
        abrir(cromo.id);
      });
      fila.append(boton);
      visor.observar(boton);
    }
    seccion.append(titulo, fila);
    porId('familias').append(seccion);
  }

  function enlazar(ficha, destino) {
    const accion = porId('accion');
    const href = destino(ficha.id, llaves);
    porId('origen').textContent = 'Origen · ' + (href ? ficha.origen : 'Un rincón del Forno');
    if (!href) {
      accion.textContent = 'Necesitas la llave de este rincón para visitarlo.';
      return;
    }
    if (accion.firstElementChild?.getAttribute('href') === href) return;
    const enlace = elemento('a', 'destino', ficha.llave ? 'Visitar el rincón ↗' :
      ficha.juego ? 'Jugar a la demo →' : 'Ir a La Fattoria →');
    enlace.href = href;
    if (ficha.llave) {
      enlace.target = '_blank';
      enlace.rel = 'noopener noreferrer';
    }
    accion.replaceChildren(enlace);
  }

  // Solo la ficha secreta obtenida necesita consultar el pasaporte. No concede llaves.
  async function consultarLlaves(destino) {
    const [{connect}, {doors}] = await Promise.all([
      import('../pasaporte.js'), import('../viaje.js'), import('../auth-client.js?v=2')
    ]);
    function actualizar(perfil) {
      llaves = doors(perfil.current);
      if (seleccion?.ficha?.llave) enlazar(seleccion.ficha, destino);
    }
    await connect(actualizar, actualizar);
  }

  async function abrir(id) {
    const entrada = entradas.get(id);
    if (!entrada || detalle.open) return;
    const {cromo, propio, familia} = entrada;
    seleccion = entrada;
    const dibujo = tarjeta(cromo, propio, true);
    lamina.replaceChildren(dibujo);
    porId('grupo').textContent = familia.nombre;
    porId('nombre').textContent = propio ? id : 'Hueco libre';
    porId('pista').textContent = cromo.pista;
    for (const campo of ['rol', 'frase', 'origen', 'accion']) porId(campo).replaceChildren();
    detalle.showModal();
    detalle.querySelector('.contenido').scrollTop = 0;
    visor.observar(dibujo);
    if (!propio) return;

    try {
      const {catalogo, destino} = await import('./catalogo.js');
      if (lamina.firstChild !== dibujo) return;
      const ficha = catalogo[id];
      entrada.ficha = ficha;
      porId('nombre').textContent = ficha.nombre;
      porId('rol').textContent = ficha.rol;
      porId('frase').textContent = '«' + ficha.frase + '»';
      enlazar(ficha, destino);
      if (ficha.llave) {
        pasaporte ??= consultarLlaves(destino);
        await pasaporte;
      }
    } catch {
      if (lamina.firstChild === dibujo) porId('accion').textContent = 'No se pudo cargar la ficha completa.';
    }
  }

  // Dejar que Atrás restaure el fragmento antes de devolver el foco al botón.
  detalle.querySelector('.cerrar').onclick = () => history.back();
  detalle.addEventListener('cancel', evento => {
    evento.preventDefault();
    history.back();
  });
  function restaurar() {
    if (entradas.has(history.state?.cromo)) return abrir(history.state.cromo);
    if (!detalle.open) return;
    // El evento close es asíncrono y podría llegar después de abrir la próxima ficha.
    const {boton} = seleccion;
    detalle.close();
    visor.retirar(lamina.firstChild);
    lamina.replaceChildren();
    porId('accion').replaceChildren();
    porId('origen').replaceChildren();
    seleccion = null;
    boton.focus();
    requestAnimationFrame(() => {
      // Un salto a #contenido puede mover el foco, pero el usuario ya podría haber seguido con Tab.
      if (document.activeElement === document.body || document.activeElement === porId('contenido')) boton.focus();
    });
  }
  window.addEventListener('popstate', restaurar);
  restaurar();
}
