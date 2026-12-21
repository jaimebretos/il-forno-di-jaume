// Avisos efímeros para la etapa 07. No transportan partidas ni acreditan premios.
function emitir(tipo) {
  window.dispatchEvent(new CustomEvent('forno:senal', {detail:tipo}));
}

export function horno(accion, anterior, revision) {
  if (accion === 'oven_collect' && Number.isSafeInteger(anterior) && anterior >= 0 && revision === anterior + 1) {
    emitir('oven_collect');
  }
}

export function carrera(libre) {
  if (libre === true) emitir('vicolo_result');
}

export function mision(avance, id) {
  if (avance === true && id === 'W01-C01-M01') emitir('first_mission');
}

export function celda() {
  emitir('cell');
}
