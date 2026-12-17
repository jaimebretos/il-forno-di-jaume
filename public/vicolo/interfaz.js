const arrow='<svg width="48" height="38" viewBox="0 0 48 38" aria-hidden="true"><path d="M22 4 5 19l17 15v-9h19V13H22Z" fill="#fff7df" stroke="#321c14" stroke-width="3.5" stroke-linejoin="round"/></svg>';
const sign='<svg width="24" height="23" viewBox="0 0 28 26" aria-hidden="true"><path d="M11 4Q14 -1 17 4L26 20Q28 24 24 24H4Q0 24 2 20Z" fill="#d63420" stroke="#fff4dd" stroke-width="2"/><path d="M14 9v6m0 4v.25" stroke="white" stroke-width="3" stroke-linecap="round"/></svg>';
export const layout=`
  <style>
    #vicolo{position:fixed;inset:0;margin:auto;padding:0;border:0;max-width:none;max-height:none;width:100%;height:100%;height:100dvh;background:repeating-conic-gradient(#4c291e 0 25%,#542d20 0 50%) 0 0/44px 44px;color:#fff4db;font:800 16px/1.2 Nunito,system-ui,sans-serif;overscroll-behavior:contain}
    #vicolo *{box-sizing:border-box}
    #vicolo [hidden]{display:none!important}
    #vicolo .vista{margin:auto;position:relative;width:min(100%,60dvh);height:100%;overflow:hidden;user-select:none;container-type:inline-size;box-shadow:0 0 0 4px #321c14,0 0 50px #1a0d0880}
    #vicolo .calle{touch-action:none;outline:none;display:block;width:100%;height:100%}
    #vicolo button{border:2.5px solid #321c14;cursor:pointer;font:700 1em/1.1 Fredoka,Nunito,system-ui,sans-serif;color:#321c14;background:#ffcd45;border-radius:28px;min-height:44px;padding:8px 14px;box-shadow:inset 0 3px #ffffff80,0 3px #321c14;touch-action:manipulation}
    #vicolo button:active{transform:translateY(3px);box-shadow:none}
    #vicolo button:focus-visible{outline:3px solid #097362;outline-offset:3px}
    #vicolo .top,#vicolo .controls{position:absolute;left:3.5%;right:3.5%;display:flex;align-items:center;justify-content:space-between}
    #vicolo .top{top:max(1.7%,env(safe-area-inset-top));gap:7px;pointer-events:none}
    #vicolo .top button{white-space:nowrap;font-size:clamp(12px,3.8cqw,17px);background:#fff7e2;padding:6px 11px;pointer-events:auto}
    #vicolo .pause{margin-left:auto;min-width:44px}
    #vicolo .scoreboard{display:flex;align-items:center;gap:6px;background:#fff2ce;color:#321c14;border:2.5px solid;border-radius:32px;height:44px;padding:0 8px;box-shadow:0 3px #321c14}
    #vicolo .stats{display:flex;align-items:center;font:700 clamp(16px,5cqw,22px)/1 Fredoka,system-ui;min-width:2.3em;gap:3px}
    #vicolo .recipe{display:flex;align-items:center;gap:2px;border-left:2px dashed #bb9061;padding-left:4px}
    #vicolo .recipe img{width:min(7cqw,30px);height:min(7cqw,30px);border-radius:50%;background:#dfc999;filter:grayscale(1);opacity:.48;transition:opacity .15s,transform .15s}
    #vicolo .recipe img.active{opacity:1;filter:none;background:#d3f491;transform:scale(1.08);box-shadow:0 0 0 1.5px #227749}
    #vicolo .bar{position:absolute;top:calc(max(1.7%,env(safe-area-inset-top)) + 55px);left:5%;width:90%;height:11px;border:2px solid #321c14;border-radius:20px;background:#583929;pointer-events:none}
    #vicolo .bar div{height:100%;border-radius:16px;background:#ffcd33;transform-origin:left}
    #vicolo .bar svg{position:absolute;right:-8px;top:-9px;transform:rotate(12deg)}
    #vicolo .controls{bottom:max(3%,env(safe-area-inset-bottom));pointer-events:none}
    #vicolo .arrow{display:grid;place-items:center;pointer-events:auto;padding:0;width:25%;height:clamp(54px,9.5dvh,86px);background:#ffbf34;border-radius:27px;box-shadow:inset 0 -7px #e38721,inset 0 4px #ffe992,0 4px #321c14;border:3px solid}
    #vicolo .arrow:active{box-shadow:inset 0 4px #ffe496;background:#efa12a}
    #vicolo .arrow:last-child svg{transform:rotate(180deg)}
    #vicolo .catch{pointer-events:auto;background:#b92e1d;color:white;padding:13px 10px;font-size:clamp(14px,4.6cqw,20px)}
    #vicolo .legend{display:grid;gap:2px;background:#321c14eb;padding:6px 13px;border-radius:16px;font:600 clamp(13px,3.8cqw,17px)/1 Fredoka,system-ui}
    #vicolo .legend span{display:flex;gap:7px;align-items:center}
    #vicolo .legend b{display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:#138249;border:2px solid #fff4dd;color:white;font:900 19px/15px system-ui}
    #vicolo .caption{position:absolute;bottom:15%;left:50%;transform:translateX(-50%);background:#321c14f5;border:2px solid #321c14;border-radius:24px;padding:7px 15px;white-space:nowrap;font:600 clamp(13px,4.3cqw,20px)/1.1 Fredoka,system-ui;pointer-events:none}
    #vicolo .caption[data-kind=good]{background:#227146;color:white}
    #vicolo .caption[data-kind=bad]{background:#bb321e;color:white}
    #vicolo .result{position:absolute;inset:0;background:#321c14a6;display:grid;place-items:center;overflow:auto;touch-action:pan-y;padding:15px}
    #vicolo .paper{text-align:center;background:#ffda69;color:#321c14;padding:20px 14px;width:95%;border-radius:22px;box-shadow:0 6px #321c14,inset 0 0 0 5px #ffefad;border:3px solid #321c14;position:relative}
    #vicolo .paper h2{color:#982914;font:700 clamp(22px,7.8cqw,42px)/1 Fredoka,system-ui;margin:10px auto}
    #vicolo .paper p{font-size:clamp(13px,3.9cqw,17px);margin:10px auto;line-height:1.35}
    #vicolo .paper .rank{font:600 clamp(18px,5.4cqw,23px)/1.15 Fredoka,system-ui}
    #vicolo .paper .seal{border:2px solid #321c14;background:#fff5da;border-radius:16px;overflow:hidden;padding-bottom:7px}
    #vicolo .seal canvas{width:100%;height:auto;display:block;margin:0 auto 6px}
    #vicolo .paper small{letter-spacing:.11em;font-weight:900;font-size:clamp(10px,3.2cqw,14px)}
    #vicolo .paper hr{border:0;border-top:2px dashed #875733;margin:16px 0}
    #vicolo .paper button{display:block;margin:9px auto 0;background:#fff4db}
    #vicolo .paper .go{color:white;background:#bf3223}
    @media(prefers-reduced-motion:no-preference){#vicolo .paper{animation:desplegar .55s cubic-bezier(.2,.8,.25,1.1)}@keyframes desplegar{from{transform:scale(.15) rotate(-180deg)}70%{transform:scale(1,.8) rotate(3deg)}}}
    @container(max-width:305px){#vicolo .recipe{display:none}#vicolo .legend{padding:4px 7px}}
    @media(max-height:500px){#vicolo .vista{width:min(100%,74dvh)}#vicolo .recipe,#vicolo .bar{display:none}#vicolo .caption{bottom:22%}#vicolo .legend{padding:3px 6px;font-size:11px}#vicolo .arrow{height:46px}}
  </style>
  <div class="vista">
    <canvas class="calle" autofocus tabindex="-1" aria-label="Corre por tres carriles. Usa las flechas, A y D o desliza el dedo. Recoge los medallones con el signo más y esquiva los triángulos."></canvas>
    <div class="top">
      <div class="scoreboard">
        <span class="stats"><svg width="23" height="24" viewBox="0 0 26 26" aria-hidden="true"><path d="M13 1 17 9 25 10 19 16 21 24 13 20 5 24 7 16 1 10 9 9Z" fill="#ffbf27" stroke="#542f16" stroke-linejoin="round" stroke-width="2"/></svg><span>0</span></span>
        <span class="recipe" aria-label="Reúne los tres ingredientes de la Margherita">
          <img alt="Tomate" src="/fattoria/art/tomato.svg"><img alt="Mozzarella" src="/assets/cartoon/ing-mozzarella.svg"><img alt="Albahaca" src="/assets/cartoon/ing-basil.svg">
        </span>
      </div>
      <button class="pause" aria-label="Pausa">❚❚</button><button class="skip">Ir a la carta</button>
    </div>
    <div class="bar"><div></div><svg width="35" height="25" viewBox="0 0 35 25" aria-hidden="true"><rect x="2" y="3" width="31" height="19" rx="4" fill="#ffcd40" stroke="#321c14" stroke-width="2.5"/><path d="M14 6 16 10 21 11 17 14 18 19 14 16 10 19 11 14 7 11 12 10ZM25 4V21" fill="#73451c" stroke="#73451c"/></svg></div>
    <div class="caption" role="status"></div>
    <div class="controls">
      <button class="arrow" aria-label="Izquierda">${arrow}</button>
      <div class="legend"><span><b>+</b> Recoge</span><span>${sign} Esquiva</span></div>
      <button class="catch" hidden>¡Atrápalo!</button>
      <button class="arrow" aria-label="Derecha">${arrow}</button>
    </div>
    <div class="result" hidden><div class="paper">
      <small>★ IL FORNO DI JAUME ★</small><h2>¡Ticket recuperado!</h2>
      <div class="seal"><canvas width="600" height="150" aria-hidden="true"></canvas><small></small></div>
      <p class="rank"></p><p class="summary"></p><hr>
      <small class="stamp"></small><p class="info"></p>
      <button class="go">Elegir mis pizzas</button><button class="again">Otra carrera</button>
    </div></div>
  </div>`;
