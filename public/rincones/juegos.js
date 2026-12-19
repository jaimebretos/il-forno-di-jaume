// Partidas locales independientes de la economía y las invitaciones de La Fattoria.
(() => {
  // La escena animada solo se necesita cerca del horno o al usar su llave.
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
    const nearby = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      nearby.disconnect();
      prepare();
    }, {rootMargin:'650px 0px'});
    nearby.observe(scene);
    const scenes = new IntersectionObserver(entries => {
      for (const entry of entries) entry.target.classList.toggle('fuera-de-vista', !entry.isIntersecting);
    });
    for (const id of ['la-bottega','la-fattoria']) scenes.observe(document.getElementById(id));
  }

  const dialog = document.querySelector('#place-game');
  const get = selector => dialog.querySelector(selector);
  const title = get('#game-title'), rule = get('#game-rule'), board = get('#game-board');
  const state = get('#game-state'), end = get('.game-end');
  const stock = [
    ['tomato', 'tomate'], ['wheat', 'trigo'], ['mushroom', 'champiñón'],
    ['gold_pineapple', 'piña dorada'], ['wood', 'leña'], ['flour', 'harina']
  ];
  let opener, dispose, bestPairs = Infinity, bestOven = 0;
  let turns = matchMedia('(prefers-reduced-motion: reduce)').matches;

  for (const secret of document.querySelectorAll('.place-secret')) {
    secret.addEventListener('click', () => {
      const reveal = secret.getAttribute('aria-pressed') !== 'true';
      secret.setAttribute('aria-pressed', String(reveal));
      if (reveal) secret.setAttribute('aria-label', secret.querySelector('.place-bubble').textContent + ' Ocultar');
      else secret.setAttribute('aria-label', secret.dataset.label);
    });
    secret.dataset.label = secret.getAttribute('aria-label');
  }

  function start() {
    dispose?.();
    end.hidden = true;
    board.replaceChildren();
    board.className = '';
    const field = opener.dataset.game === 'memory';
    get('#game-place').textContent = field ? 'La Fattoria' : 'El obrador';
    dispose = field ? memory() : oven();
    dialog.scrollTop = 0;
    board.querySelector('button:not([hidden])').focus({preventScroll:true});
  }
  function finish(message) {
    state.textContent = message;
    const link = opener.closest('.forno-place').querySelector('.bt-enter');
    const exit = end.querySelector('a');
    exit.href = link.href;
    exit.textContent = link.textContent.trim() + ' →';
    end.hidden = false;
    end.querySelector('button').focus();
  }
  for (const play of document.querySelectorAll('.place-play')) {
    play.hidden = false;
    play.addEventListener('click', () => {
      opener = play;
      dialog.showModal();
      start();
    });
  }
  end.querySelector('button').addEventListener('click', start);
  dialog.addEventListener('close', () => {
    dispose?.();
    dispose = null;
    board.replaceChildren();
    opener.focus({preventScroll:true});
  });

  function memory() {
    title.textContent = 'Las parejas del huerto';
    rule.textContent = 'Abre dos cajas cada vez. Encuentra las seis parejas en el menor número de intentos.';
    const deck = [...stock, ...stock];
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    let first, pending, hits = 0, tries = 0;
    const report = hint => {
      state.textContent = hint + ' · ' + hits + '/6 parejas · ' + tries + (tries === 1 ? ' intento' : ' intentos');
    };
    report('Elige una caja');
    board.className = 'pairs';
    deck.forEach(([icon, name], i) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'crate';
      const label = 'Caja ' + (i + 1);
      card.setAttribute('aria-label', label);
      card.innerHTML = '<img alt="" width="64" height="64" src="/fattoria/art/' + icon + '.svg">';
      board.append(card);
      card.onclick = () => {
        if (pending || card.classList.contains('face')) return;
        card.classList.add('face');
        card.setAttribute('aria-label', label + ', ' + name);
        if (!first) {
          first = {card, label, name};
          report('Has encontrado ' + name);
          return;
        }
        tries++;
        const previous = first;
        first = null;
        if (previous.name !== name) {
          report('Son distintas');
          pending = setTimeout(() => {
            previous.card.classList.remove('face');
            previous.card.setAttribute('aria-label', previous.label);
            card.classList.remove('face');
            card.setAttribute('aria-label', label);
            pending = null;
            report('Otra pareja');
          }, 950);
          return;
        }
        for (const match of [card, previous.card]) {
          match.classList.add('pair');
          match.setAttribute('aria-disabled', 'true');
          match.tabIndex = -1;
        }
        hits++;
        if (hits < stock.length) return report('¡Pareja!');
        bestPairs = Math.min(bestPairs, tries);
        finish('¡Cosecha completa en ' + tries + ' intentos! Mejor marca de la sesión: ' + bestPairs + '.');
      };
    });
    return () => clearTimeout(pending);
  }

  function oven() {
    title.textContent = 'Pizza al punto';
    board.innerHTML = `
      <svg class="oven-art" viewBox="0 0 320 158" fill="none" stroke="#321c15" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
        <path d="M12 142Q12 6 160 6t148 136Z" fill="#e06837"/>
        <path d="M46 141q0-104 114-104t114 104Z" fill="#54221a"/>
        <path d="M160 6v31m-60-22 14 29M49 42l27 25m-56 26 31 10m167-88-14 29m67-2-26 25m56 26-31 10"/>
        <path d="M63 127C44 100 85 98 80 72q25 22 17 42 17-11 20-54 31 17 23 47 30-22 23-61 36 23 27 60 14-13 18-38 28 16 26 39l7-21q20 13 14 42Z" fill="#f98322"/>
        <path d="M103 125q18-17 20-34l21 24q23-19 28-42 17 28 9 44l28-28 10 39Z" fill="#ffe259" stroke="none"/>
        <rect x="4" y="139" width="312" height="15" rx="6" fill="#b3663e"/>
        <g id="baking">
          <ellipse cx="160" cy="121" rx="103" ry="24" fill="#ffe8b9"/>
          <ellipse cx="160" cy="117" rx="87" ry="16" fill="#ed4424" stroke-width="3"/>
          <path d="M96 117h19m11-7h23m-6 14h18m15-12h25m-6 11h20" stroke="#fff4d8" stroke-width="8"/>
          <path d="m163 117-6-4m9 4 6-7" stroke="#639237"/>
          <path id="toast" d="M68 127h3m12 6h6m24 3h7m25 3h8m46-1h5m29-5h7m13-10h2" stroke="#713116" stroke-width="5"/>
        </g>
      </svg>
      <div class="heat" aria-hidden="true"><span></span><b></b></div>
      <p id="heat-info" aria-live="polite"></p>
      <button type="button" class="game-action step" hidden>+10 %</button>
      <button type="button" class="game-action bake">Al horno</button>
      <label><input type="checkbox"> Sin reloj</label>
      <p class="round-number" hidden></p>`;
    const action = get('.bake'), step = get('.step'), option = get('input');
    const target = get('.heat span'), pointer = get('.heat b'), heat = get('#heat-info');
    const crust = get('#baking ellipse'), spots = get('#toast');
    let round = 0, hits = 0, running = false, frame, progress, low, high, last;
    option.checked = turns;
    function explain() {
      rule.textContent = turns ? 'Hornea tres pizzas. Sube el calor de diez en diez y saca cada una dentro de la franja marcada.' :
        'Hornea tres pizzas. Pulsa «Sacar» cuando la aguja entre en la franja verde. Cada pizza se hace más rápido.';
    }
    option.onchange = () => { turns = option.checked; explain(); };
    explain();
    function draw(value) {
      progress = Math.min(100, value);
      pointer.style.left = progress + '%';
      const grade = progress < low ? 'Le falta' : progress <= high ? '¡Al punto!' : 'Se ha pasado';
      const text = turns ? progress + ' % · Objetivo ' + low + '–' + high + ' %' : grade;
      if (heat.textContent !== text) heat.textContent = text;
      crust.setAttribute('fill', progress < low ? '#ffe4ad' : progress <= high ? '#ec8d27' : '#823d25');
      spots.setAttribute('opacity', progress < low ? 0 : 1);
    }
    function prepare() {
      const center = 50 + 10 * Math.floor(Math.random() * 3);
      const margin = [13,10,8][round];
      low = center - margin;
      high = center + margin;
      target.style.left = low + '%';
      target.style.width = (high - low) + '%';
      draw(0);
      heat.textContent = 'Pizza ' + (round + 1) + ' de 3';
      state.textContent = 'En su punto · ' + hits + ' de 3';
    }
    function takeOut() {
      running = false;
      cancelAnimationFrame(frame);
      const good = progress >= low && progress <= high;
      if (good) hits++;
      round++;
      heat.textContent = good ? '¡En su punto!' : progress < low ? 'Le faltaba un poco' : '¡Se ha tostado demasiado!';
      step.hidden = true;
      if (round === 3) {
        bestOven = Math.max(bestOven, hits);
        action.hidden = true;
        get('.round-number').hidden = true;
        finish((hits === 3 ? '¡Maestro del horno! ' : '') + hits + ' de 3 en su punto. Mejor marca de la sesión: ' + bestOven + '/3.');
      } else {
        get('.round-number').textContent = 'Pizza ' + round + ' de 3';
        action.textContent = 'Hornear la siguiente';
        state.textContent = hits + ' de ' + round + ' en su punto';
        action.focus({preventScroll:true});
      }
    }
    function tick(now) {
      if (!running) return;
      const elapsed = Math.max(0, Math.min(now - last, 80));
      last = now;
      if (!document.hidden) draw(progress + elapsed * 100 / [4600,3650,2900][round]);
      if (progress === 100) takeOut();
      else frame = requestAnimationFrame(tick);
    }
    step.onclick = () => {
      if (!running || !turns) return;
      draw(progress + 10);
      if (progress === 100) takeOut();
    };
    action.onclick = () => {
      if (running) return takeOut();
      if (round > 0) prepare();
      draw(0);
      running = true;
      get('label').hidden = true;
      get('.round-number').hidden = false;
      get('.round-number').textContent = 'Pizza ' + (round + 1) + ' de 3';
      step.hidden = !turns;
      action.textContent = 'Sacar';
      if (turns) step.focus({preventScroll:true});
      else {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };
    prepare();
    return () => cancelAnimationFrame(frame);
  }
})();
