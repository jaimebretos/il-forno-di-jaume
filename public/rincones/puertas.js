// Las pistas son públicas. Los motores solo se descargan al elegir una actividad.
(() => {
  const scene = document.getElementById('obrador-escena');
  // La ilustración entra antes que el horno. Si la red tarda, siguen visibles
  // la pizza y la masa de dibujos.js. El primer toque también carga la vista.
  const ilustrar = () => import('./amasado.js?v=1').catch(() => {});
  if ('IntersectionObserver' in window) {
    // Un salto de foco a otro enlace puede cruzar el obrador en un fotograma.
    let espera;
    const cerca = new IntersectionObserver(entries => {
      clearTimeout(espera);
      if (entries.at(-1).isIntersecting) {
        espera = setTimeout(() => {
          cerca.disconnect();
          ilustrar();
        }, 120);
      }
    }, {rootMargin:'240px 0px'});
    cerca.observe(scene);
    const scenes = new IntersectionObserver(entries => {
      for (const entry of entries) entry.target.classList.toggle('fuera-de-vista', !entry.isIntersecting);
    });
    for (const id of ['la-bottega','la-fattoria']) scenes.observe(document.getElementById(id));
  } else ilustrar();

  let loading = false;
  async function preparar(origen) {
    if (loading || document.querySelector('dialog[open]')) return;
    loading = true;
    scene.setAttribute('aria-busy','true');
    try {
      const motor = await import('./obrador.js?v=5');
      if (document.querySelector('dialog[open]')) return;
      if (origen?.matches('.obrador-toque')) motor.tocar(origen);
      else await motor.abrirBrigada(origen);
    } catch {
      if (origen?.matches('.obrador-toque')) {
        scene.querySelector('.obrador-aviso').textContent = 'No se pudo abrir el horno. Vuelve a cargar la página.';
      } else showToast('No se pudo abrir la brigada. Vuelve a cargar la página.');
    } finally {
      loading = false;
      scene.removeAttribute('aria-busy');
    }
  }
  window.addEventListener('forno:brigade', ({detail}) => {
    preparar(detail);
  });
  if (location.hostname.endsWith('.pages.dev') && location.hash.split('/')[0] === '#caso-112') {
    preparar();
  }
  for (const control of scene.querySelectorAll('.obrador-toque')) {
    control.hidden = false;
    control.addEventListener('click', () => preparar(control));
  }

  for (const secret of document.querySelectorAll('.place-secret')) {
    secret.addEventListener('click', () => {
      const reveal = secret.getAttribute('aria-pressed') !== 'true';
      secret.setAttribute('aria-pressed', String(reveal));
      if (reveal) secret.setAttribute('aria-label', secret.querySelector('.place-bubble').textContent + ' Ocultar');
      else secret.setAttribute('aria-label', secret.dataset.label);
    });
    secret.dataset.label = secret.getAttribute('aria-label');
  }

  for (const play of document.querySelectorAll('.place-play')) {
    play.hidden = false;
    play.addEventListener('click', async () => {
      const origen = document.activeElement;
      try {
        const {jugar} = await import('./juegos.js?v=5');
        if (document.querySelector('dialog[open]')) return;
        jugar(play, origen?.matches('[data-corner]') ? origen : play);
        window.dispatchEvent(new CustomEvent('forno:partida', {detail:play.dataset.game}));
      } catch {
        showToast('No se pudo abrir la partida. Vuelve a intentarlo.');
      }
    });
  }
})();
