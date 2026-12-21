// Las pistas son públicas. Los motores solo se descargan al elegir una actividad.
(() => {
  // El obrador instala sus controles al tocar el horno, la masa o la llave.
  const scene = document.getElementById('obrador-escena');
  const studio = () => import('./obrador.js?v=4');
  const prepare = () => studio().catch(() => {
    scene.querySelector('.obrador-aviso').textContent = 'El horno no se ha podido abrir.';
  });
  window.addEventListener('forno:brigade', async ({detail}) => {
    const oven = await prepare();
    if (oven) oven.abrirBrigada(detail);
    else showToast('No se pudo abrir la brigada. Vuelve a cargar la página.');
  });
  if (location.hostname.endsWith('.pages.dev') && location.hash.split('/')[0] === '#caso-112') {
    prepare();
  } else if ('IntersectionObserver' in window) {
    const scenes = new IntersectionObserver(entries => {
      for (const entry of entries) entry.target.classList.toggle('fuera-de-vista', !entry.isIntersecting);
    });
    for (const id of ['la-bottega','la-fattoria']) scenes.observe(document.getElementById(id));
  }

  for (const control of scene.querySelectorAll('.obrador-toque')) {
    control.hidden = false;
    control.onclick = async () => {
      // obrador.js sustituye este primer manejador por la acción correspondiente.
      if (await prepare()) control.click();
    };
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
