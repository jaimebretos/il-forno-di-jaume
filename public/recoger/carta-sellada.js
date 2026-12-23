// Patata muestra la misma pieza sin crear un código ni navegar fuera del panel.
let sonidoActivo = true;

export function mostrarCarta({nombre, limite, entrar, volver}) {
  if (document.querySelector('.carta-sellada[open]')) return;
  const dialogo = document.createElement('dialog');
  dialogo.className = 'carta-sellada';
  dialogo.id = 'invitacion-sellada';
  dialogo.setAttribute('aria-label', 'Invitación de Il Forno di Jaume');
  dialogo.innerHTML = `
    <div class="escena-sobre"><div class="papeleria">
      <div class="cubierta">
        <div class="sobre">
          <div class="funda" aria-hidden="true"></div>
          <div class="pliegues" aria-hidden="true"><div></div></div>
          <div class="bisagra" aria-hidden="true">
            <div class="solapa">
              <div class="exterior">
                <div class="cartulina">
                  <svg viewBox="0 0 500 205" preserveAspectRatio="none">
                    <defs><linearGradient id="foil-sobre"><stop stop-color="#b68246"/>
                      <stop offset=".5" stop-color="#ffe4a8"/><stop offset="1" stop-color="#c88a50"/>
                    </linearGradient></defs>
                    <path d="M-5 4 232 179 Q250 192 268 179 L505 4" fill="none" stroke="url(#foil-sobre)" stroke-width="1.6"/>
                  </svg>
                  <span>Il Forno di Jaume</span>
                </div>
                <div class="lacre"><img src="/recoger/sello.svg" alt=""></div>
              </div>
              <div class="forro"></div>
            </div>
          </div>
          <button type="button" class="abrir" autofocus aria-label="Abrir invitación">
            <span>Toca el sello para abrir</span>
          </button>
        </div>
        <button type="button" class="saltar-carta">Ir a la carta</button>
      </div>
      <div class="hoja"><article class="tarjeta" hidden>
        <div class="lacre" aria-hidden="true"><img src="/recoger/sello.svg" alt=""></div>
        <h2 tabindex="-1"><strong><span>Una invitación de</span> Il Forno di Jaume</strong></h2>
        <p class="saludo"></p>
        <p class="mensaje">Me hace ilusión que pruebes una de mis pizzas. Te invito a elegir la tuya y reservar un <span>día :)</span></p>
        <p class="despedida">Nos vemos!<strong><svg viewBox="0 0 720 405" role="img" aria-label="Jaume"><defs><mask id="trazo-jaume" maskUnits="userSpaceOnUse" x="0" y="0" width="720" height="405"><path
          fill="none" stroke="white" stroke-width="23" stroke-linecap="round" stroke-linejoin="round" pathLength="1"
          d="M271 196 C232 227 144 236 144 179 S238 50 320 50 C379 50 324 107 299 117 C205 184 67 229 72 330 C73 389 116 377 156 314 C237 189 273 87 349 26"/><path fill="none" stroke="white" stroke-width="23" stroke-linecap="round" stroke-linejoin="round" pathLength="1"
          d="M314 216 C358 185 306 182 276 216 C223 272 280 254 306 224 Q248 295 380 203 Q297 300 418 203 Q336 307 465 202 L434 253 Q560 144 479 249 Q476 261 550 204 Q469 307 605 201 C650 161 636 218 582 238 C571 272 619 254 677 205"/></mask></defs><text x="360" y="255" text-anchor="middle" fill="currentColor" mask="url(#trazo-jaume)">Jaume</text></svg></strong></p>
        <div class="pie-carta">
          <button type="button" class="ver-carta">Ver la carta</button>
          <small></small>
        </div>
      </article></div>
    </div></div>
    <button type="button" class="sonido-sobre" aria-label="Sonido del sobre">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M3 9h4l5-4v14l-5-4H3z"/>
        <path class="ondas" d="M16 9a5 5 0 0 1 0 6m3-9a9 9 0 0 1 0 12"/>
        <path class="silencio" d="m16 10 5 5m0-5-5 5"/>
      </svg>
    </button>`;
  const tarjeta = dialogo.querySelector('.tarjeta');
  const cubierta = dialogo.querySelector('.cubierta');
  const destinatario = typeof nombre === 'string' ? nombre.trim() : '';
  tarjeta.querySelector('.saludo').textContent = destinatario ? 'Hola, ' + destinatario + '.' : 'Hola.';
  if (Number.isInteger(limite) && limite > 0) {
    tarjeta.querySelector('small').textContent = 'Hasta ' + limite + (limite === 1 ? ' pizza' : ' pizzas');
  }

  const reducir = matchMedia('(prefers-reduced-motion: reduce)');
  const control = dialogo.querySelector('.sonido-sobre');
  const roce = new Audio();
  roce.preload = 'auto';
  control.setAttribute('aria-pressed', String(sonidoActivo));
  if (!reducir.matches) roce.src = '/recoger/abrir-sobre.mp3';
  control.onclick = () => {
    sonidoActivo = !sonidoActivo;
    control.setAttribute('aria-pressed', String(sonidoActivo));
    if (!sonidoActivo) roce.pause();
  };
  cubierta.querySelector('.abrir').onclick = () => {
    if (cubierta.inert) return;
    cubierta.inert = true;
    tarjeta.hidden = false;
    dialogo.classList.add('abierta');
    tarjeta.querySelector('h2').focus({preventScroll:true});
    if (sonidoActivo && !reducir.matches && roce.src) roce.play().catch(()=>{});
  };
  for (const boton of dialogo.querySelectorAll('.saltar-carta, .ver-carta')) {
    boton.onclick = () => dialogo.close('carta');
  }
  // El teclado permite entrar en la carta sin esperar al final del gesto.
  tarjeta.querySelector('.ver-carta').onfocus = () => {
    for (const efecto of dialogo.getAnimations({subtree:true})) {
      if (efecto.playState === 'running') efecto.finish();
    }
  };
  dialogo.addEventListener('close', () => {
    roce.pause();
    dialogo.remove();
    if (dialogo.returnValue === 'carta') entrar?.();
    else volver?.();
  }, {once:true});
  document.body.append(dialogo);
  dialogo.showModal();
}
