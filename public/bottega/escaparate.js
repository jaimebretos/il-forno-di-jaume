// La animación es opcional. Los enlaces funcionan incluso sin JavaScript.
(() => {
  const panel = document.getElementById('la-bottega');
  if (!panel) return;
  const scene = panel.querySelector('.bt-scene');
  let timer;
  function reset() {
    if (!timer) return;
    clearTimeout(timer);
    timer = null;
    panel.classList.remove('bt-opening', 'bt-found');
  }
  panel.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || link.closest('.bt-fast') || !link.matches('.bt-front,.bt-cat,.bt-enter,.abrir') || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.altKey || event.shiftKey ||
        matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = scene.getBoundingClientRect();
    if (rect.bottom < 100 || rect.top >= innerHeight) return;
    const cat = link.classList.contains('bt-cat');
    event.preventDefault();
    panel.classList.add(cat ? 'bt-found' : 'bt-opening');
    timer = setTimeout(() => location.assign(link.href), cat ? 320 : 445);
  });
  // Otro gesto (p. ej. abrir la piña) cancela la salida que seguía animándose.
  document.addEventListener('click', reset, true);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') reset();
  });
  window.addEventListener('pagehide', reset);
})();
