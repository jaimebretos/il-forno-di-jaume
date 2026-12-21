// Dibujos interactivos compartidos por la portada y /pizzas/.
(() => {
  const dibujos = {
    puerta: `<svg class="bt-door" viewBox="0 0 136 220" fill="none" stroke="#321c15" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M2 2H134V218H2Z" fill="#287156"/>
          <path d="M7 210V8h121" stroke="#589873"/>
          <path d="M17 130V18h102v112Z" fill="#ffb550"/>
          <path d="M23 122V24h90v98Z" fill="#f1a043" stroke="#8f502d" stroke-width="3"/>
          <path d="M25 25h84L25 109Zm28 96 58-58V50l-69 71Z" fill="#ffd574" stroke="none"/>
          <path d="M69 18v111M18 72h101" stroke-width="6"/>
          <path d="M18 150h100v51H18Z" fill="#1e5c4c"/>
          <path d="M25 193h86v-36" stroke="#438969" stroke-width="5"/>
          <g class="bt-aperto">
            <path d="M32 79 68 48 105 79" stroke-width="3"/>
            <circle cx="68" cy="48" r="4" fill="#ffd250" stroke-width="3"/>
            <g transform="rotate(-7 68 89)">
              <rect x="22" y="71" width="92" height="38" rx="6" fill="#fff1cd"/>
              <text x="68" y="96" font-size="17" font-weight="700" font-family="Fredoka, sans-serif" fill="#9d2b1d" text-anchor="middle" stroke="none">APERTO</text>
            </g>
          </g>
          <circle cx="113" cy="141" r="10" fill="#ef982d"/><path d="M109 138q0-2 4-2" stroke="#ffe28d"/>
        </svg>`,
    gato: `<svg viewBox="0 0 218 194" fill="none" stroke="#2b1814" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <g transform="translate(95 103)">
            <g class="bt-tail">
              <path d="M60-10q49 16 43 60t-29 21" stroke-width="23"/>
              <path d="M60-10q49 16 43 60t-29 21" stroke="#dc7530" stroke-width="14"/>
              <path d="M93 25l12-3m-9 20 13-1M86 72l-6-5" stroke="#8d422b" stroke-width="7"/>
            </g>
            <path d="M-32-9Q-41-57 14-64 70-76 86-25 96 4 61 2H-23Z" fill="#ec8a3c"/>
            <path d="M11-62 16-43 22-63M39-61 37-41 50-57" fill="#9c472b" stroke="#9c472b" stroke-width="3"/>
            <path d="M-13 0q15-36 50-12Q57 3 27 2Z" fill="#ffd89a"/>
            <g class="bt-face">
              <path d="M-79-35l3-40 24 17q14-5 31 0L2-77 3-33q10 35-41 34-51 1-41-36Z" fill="#ffa74a"/>
              <path d="m-70-61 12 9-13 5m65-14-12 10 13 4" fill="#b54f38" stroke="none"/>
              <path d="M-49-58l5 14 7-14m5 1 3 10 6-11" fill="#aa4a28" stroke="none"/>
              <g class="bt-eyes" fill="#fff6d8" stroke-width="3">
                <circle cx="-60" cy="-33" r="12"/><circle cx="-18" cy="-33" r="12"/>
                <g fill="#21131c" stroke="none"><circle cx="-58" cy="-31" r="7"/><circle cx="-16" cy="-31" r="7"/></g>
                <path d="M-56-34h.2M-14-34h.2" stroke="white" stroke-width="3.5"/>
              </g>
              <path d="M-62-13q6-13 23-8 21-5 25 10-5 8-25 8t-23-10" fill="#ffdda6" stroke="none"/>
              <path d="m-43-21 4 3 4-3m-4 3q-4 7-9 3m9-3q4 7 9 3m-43-4-17-3m17 10-15 4M-6-18l16-4M-6-12l16 5" stroke-width="3.5"/>
            </g>
            <path d="M-78-7q13-8 23 0 8 13-8 14t-15-14Zm57 1q14-11 23-1Q9 7-8 8T-21-6Z" fill="#ffdda6" stroke-width="4"/>
          </g>
          <g class="bt-sparks" fill="#ffdc61" stroke-width="3">
            <path d="M116 24q3 19 17 20-14 3-17 19-1-16-16-19 15-3 16-20ZM142 9q1 10 10 12-9 2-10 13-2-11-11-13 10-2 11-12Z"/>
          </g>
        </svg>`,
    gallina: `<svg viewBox="0 0 196 186" fill="none" stroke="#321c15" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <g class="egg" transform="translate(6 6)">
            <path d="M24 142c-41 0-19-63 1-63s41 63-1 63Z" fill="#ffc632"/>
            <path d="M10 121q-1-12 8-20" stroke="#fff5ab"/>
            <path d="M19 116v1m15-1v1m-13 9q6 6 11 0" stroke-width="4"/>
            <path d="M4 74l-7-8m19-9-3-10m23 9 5-10"/>
            <path d="M41 88q-12-3-7-13 3-5 10-5 4-17 18-7 11 1 11 9 0 8-10 10l-2 9-22 8Z" fill="white" transform="translate(-26 -8) rotate(9 50 86)" stroke-width="4"/>
          </g>
          <g class="bird">
            <path d="M86 132v27l16-1m16-24v25h16" stroke-width="8"/>
            <path d="M40 107Q7 98 9 72q3-13 24 0-10-28 3-31 13-1 27 35Z" fill="#fff5cd"/>
            <g class="head">
              <path d="M111 45q-20-10-9-24 5-6 15 1 1-22 15-18 9 2 9 15 17-11 20 2 3 12-17 22Z" fill="#eb3820"/>
              <path d="M38 81q3 62 67 61 67 0 57-62-1-49-33-46-27-1-34 34Q66 61 38 81Z" fill="#fff9dc"/>
              <path d="M154 81q24-2 11 16-9 12-15 1-5-6 4-17Z" fill="#db391e"/>
              <path d="M156 56q16 4 25 14l-25 8Z" fill="#ffa12b"/>
              <circle cx="133" cy="61" r="5" fill="#321c15"/><path d="M120 78h12" stroke="#ff9a72" stroke-width="8"/>
            </g>
            <path d="M106 100Q90 76 51 98q25 40 55 12" fill="#ffda99"/>
            <path d="M76 99q0 7 11 6" stroke="#be733b" stroke-width="4"/>
          </g>
        </svg>`
  };
  // Mantener visibles las dos pistas hasta que el usuario anime la escena.
  const escena = document.getElementById('obrador-escena');
  escena.insertAdjacentHTML('beforeend', `<svg class="obrador-reposo" viewBox="0 0 720 510" aria-hidden="true"
      stroke="#301c18" stroke-width="5" stroke-linecap="round" fill="none">
    <g transform="translate(158 310)">
      <ellipse rx="87" ry="22" fill="#d77d32"/>
      <ellipse cy="-6" rx="87" ry="22" fill="#ffc05a"/>
      <ellipse cy="-6" rx="72" ry="16" fill="#e33c20" stroke-width="3"/>
      <path d="M-46-7l15 4m15-10 18 2m10 8 15-3m13-5 11 3" stroke="#fff1cd" stroke-width="8"/>
      <path d="M-43-32q-10-10 0-19t0-17m40 28q-10-10 0-19t0-17m42 45q-10-10 0-19" stroke="#fff0b4"/>
    </g>
    <ellipse cx="451" cy="456" rx="116" ry="33" fill="#f3c179"/>
    <ellipse cx="451" cy="448" rx="116" ry="32" fill="#ffe6aa"/>
    <path d="M375 447q56-31 137-8" stroke="#fff8d9" stroke-width="8"/>
  </svg>`);
  document.querySelectorAll('[data-dibujo]').forEach(node => {
    node.outerHTML = dibujos[node.dataset.dibujo];
  });
})();
