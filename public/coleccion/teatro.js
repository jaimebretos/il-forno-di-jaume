import {cromos, rarezas} from './temporada.js';

function nodo(tipo, clase, texto) {
  const el = document.createElement(tipo);
  el.className = clase;
  if (texto) el.textContent = texto;
  return el;
}

function cartel(titulo, volver) {
  document.querySelector('.teatro:not([open])')?.remove();
  const dialogo = document.getElementById('teatro').content.firstElementChild.cloneNode(true);
  dialogo.querySelector('h2').textContent = titulo;
  const boton = dialogo.querySelector('button');
  boton.onclick = () => dialogo.close();
  dialogo.addEventListener('close', () => {
    if (!dialogo.isConnected) return;
    dialogo.remove();
    if (!document.querySelector('dialog[open]')) volver.focus({preventScroll:true});
  });
  document.body.append(dialogo);
  dialogo.showModal();
  return {dialogo, boton, escena:dialogo.querySelector('.escenario'), pie:dialogo.querySelector('.pie')};
}

export async function revelar(estado, volver, animar) {
  const {dialogo, boton, escena, pie} = cartel('Sobre ' + estado.abiertos, volver);
  const ganada = estado.ultimo.reduce((suma, c) => suma + c.harina, 0);
  const nuevas = estado.ultimo.filter(c => !c.harina).length;
  const resumen = nuevas + (nuevas === 1 ? ' nueva' : ' nuevas') + ' · +' + ganada + ' de Harina Dorada';
  let arte;
  try { arte = await import('./catalogo.js'); } catch { /* El ID y la recompensa siguen disponibles. */ }
  if (!dialogo.open) return;
  for (const {id, harina} of estado.ultimo) {
    const carta = nodo('div', 'premio');
    const ficha = arte?.catalogo[id] ?? cromos.find(c => c.id === id);
    const frente = nodo('div', 'cromo');
    frente.dataset.rareza = ficha.rareza;
    const dibujo = nodo('span', 'arte');
    dibujo.setAttribute('aria-hidden', 'true');
    if (arte) dibujo.append(arte.ilustrar(id));
    frente.append(nodo('span', 'numero', id), dibujo, nodo('strong', 'firma', ficha.nombre),
      nodo('span', 'rareza', rarezas[ficha.rareza]));
    carta.append(frente, nodo('span', 'premio-texto', harina ? '+' + harina + ' de harina' : '¡Nueva!'));
    escena.append(carta);
  }
  const reducir = matchMedia('(prefers-reduced-motion: reduce)');
  function terminar() {
    escena.classList.remove('revelando');
    boton.textContent = 'Volver al álbum';
    boton.onclick = () => dialogo.close();
    pie.textContent = resumen;
  }
  if (!animar || reducir.matches || document.hidden) return terminar();
  boton.textContent = 'Saltar';
  boton.onclick = terminar;
  escena.classList.add('revelando');
  // La preferencia puede cambiar con una carta a medias. Una cancelación también termina el turno.
  const pasos = escena.getAnimations({subtree:true});
  await Promise.allSettled(pasos.map(paso => paso.finished));
  if (dialogo.open && escena.classList.contains('revelando')) terminar();
}

export async function celebrar(volver) {
  const {dialogo, escena, pie} = cartel('La mesa de los 24', volver);
  dialogo.classList.add('fiesta');
  pie.textContent = 'La Nonna ha puesto un plato más. Jaume saca la última pizza y todos te hacen sitio. ¡A la mesa!';
  const medalla = nodo('img', 'medalla');
  medalla.src = './emblema.svg';
  medalla.alt = 'Emblema de la temporada 1 completada';
  escena.append(medalla);
  try {
    const {ilustrar} = await import('./catalogo.js');
    if (!dialogo.open) return;
    for (const id of ['S1-17','S1-06','S1-12']) {
      const personaje = nodo('span', 'comensal');
      personaje.setAttribute('aria-hidden','true');
      personaje.append(ilustrar(id));
      escena.append(personaje);
    }
    const pizza = nodo('span', 'cena');
    pizza.setAttribute('aria-hidden','true');
    escena.append(pizza);
  } catch { /* Conservar emblema y relato si falla el reparto. */ }
}
