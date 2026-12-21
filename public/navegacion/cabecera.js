// Cada acceso conserva su href nativo. Sustituir solo al entrar en servicio el destino nuevo.
const accesos = [
  ['cuaderno', 'Cuaderno de recetas', '/bottega/#quaderno'],
  ['taller', 'Taller', '/bottega/#officina'],
  ['juegos', 'Juegos y secretos', '/juegos/'],
  ['biografia', 'Sobre mí', '/bottega/#ingegnere']
];

function icono(id) {
  return `<svg width="36" height="36" aria-hidden="true" focusable="false"><use href="/navegacion/iconos.svg#${id}"/></svg>`;
}

// Una cabecera por documento. El anfitrión mantiene su main, su pie legal y la sesión.
export function montarCabecera(header, actual) {
  header.classList.add('ifj-cabecera');
  header.innerHTML = `
    <div class="ifj-barra">
      <a class="ifj-marca" href="/">
        <img src="/assets/cartoon/logo-forno.svg" alt="" width="50" height="50">
        <span>Il Forno <small>di Jaume</small></span>
      </a>
      <button class="ifj-menu" type="button" aria-expanded="false" aria-controls="ifj-destinos">
        ${icono('menu')} Menú
      </button>
      <div id="ifj-destinos">
        <nav aria-label="Principal">
          ${accesos.map(([id, texto, href]) =>
            `<a data-seccion="${id}" href="${href}">${icono(id)}<span>${texto}</span></a>`).join('')}
        </nav>
        <a class="ifj-invitacion" data-seccion="pizzas" href="/pizzas/" aria-label="Pizzas · Solo por invitación">
          ${icono('pizzas')}<span>Pizzas<small>Solo por invitación</small></span>
        </a>
      </div>
      <a class="ifj-cuenta" data-seccion="cuenta" href="/#cuenta" aria-label="Mi cuenta">
        ${icono('cuenta')}<span>Mi cuenta</span>
      </a>
    </div>`;
  for (const enlace of header.querySelectorAll('[data-seccion]')) {
    if (enlace.dataset.seccion === actual) enlace.setAttribute('aria-current', 'page');
  }
  const boton = header.querySelector('.ifj-menu');
  const barra = header.querySelector('.ifj-barra');
  const abierto = () => boton.getAttribute('aria-expanded') === 'true';
  const cerrar = () => boton.setAttribute('aria-expanded', 'false');
  boton.addEventListener('click', () => boton.setAttribute('aria-expanded', String(!abierto())));
  barra.addEventListener('keydown', e => {
    if (e.key === 'Escape' && abierto() && boton.offsetWidth) {
      cerrar();
      boton.focus();
    }
  });
  barra.addEventListener('focusout', e => {
    if (!barra.contains(e.relatedTarget)) cerrar();
  });
  barra.addEventListener('click', e => {
    if (e.target.closest('a') && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) cerrar();
  });
}
