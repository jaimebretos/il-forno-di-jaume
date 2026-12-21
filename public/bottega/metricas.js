function permiso() {
  try { return JSON.parse(localStorage.getItem('ifj_cookie_consent'))?.analytics === true; }
  catch { return false; }
}

export function medir(evento) {
  if (!permiso() || !['receta_abierta','sin_resultados'].includes(evento)) return;
  // No transmitir ubicación, sesión de pedido, texto de búsqueda ni identidad.
  void fetch('/api/metricas', {
    method:'POST', headers:{'Content-Type':'application/json'},
    credentials:'omit', referrerPolicy:'no-referrer', keepalive:true,
    body:JSON.stringify({evento, consentimiento:true})
  }).catch(()=>{});
}

// Una búsqueda sin resultados al confirmar o al dejar de escribir. Nunca al
// repintar el historial, borrar la consulta o teclear sin consentimiento.
export function busquedas(input) {
  let timer;
  function enviar() {
    if (!timer) return;
    clearTimeout(timer);
    timer = null;
    if (input.isConnected && !document.hidden) medir('sin_resultados');
  }
  return {
    actualizar(vacia) {
      clearTimeout(timer);
      timer = vacia && input.value.trim() && permiso() ? setTimeout(enviar, 750) : null;
    },
    confirmar:enviar
  };
}
