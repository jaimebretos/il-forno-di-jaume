const el = id => document.getElementById(id);
const lista = el('lista-campanas');
const aviso = el('aviso-campanas');
const recargar = el('refrescar-campanas');
let ocupada = false;

async function pedir(datos) {
  const r = await fetch('/api/coleccion/campanas', {
    method:datos ? 'PATCH' : 'GET', headers:apiHeaders(), cache:'no-store',
    body:datos ? JSON.stringify(datos) : undefined, signal:AbortSignal.timeout(10000)
  });
  if (!r.ok) throw Object.assign(Error(), {status:r.status});
  return r.json();
}

function fechaLocal(ms) {
  return ms === null ? '' : new Date(ms - new Date(ms).getTimezoneOffset()*60000).toISOString().slice(0,16);
}

function ficha(c, ahora) {
  const form = el('ficha-campana').content.firstElementChild.cloneNode(true);
  const {inicio, fin, activa} = form.elements;
  const [guardar, pausar] = form.querySelectorAll('button');
  const estado = form.querySelector('p');
  const [confirmados, solicitudes] = form.querySelectorAll('dd');
  const titulo = c.codigo + ' · ' + c.destacado;
  form.setAttribute('aria-label', titulo);
  form.querySelector('h3').textContent = titulo;
  form.querySelector('strong').textContent = !c.activa ? 'En pausa' : ahora < c.inicio ?
    'Programada' : ahora >= c.fin ? 'Vencida' : 'En vigor';
  confirmados.textContent = c.confirmados;
  solicitudes.textContent = c.solicitudes;
  inicio.value = fechaLocal(c.inicio);
  fin.value = fechaLocal(c.fin);
  activa.checked = !!c.activa;
  pausar.disabled = !c.activa;

  async function enviar(pausa) {
    if (ocupada) return;
    const desde = pausa ? c.inicio : Date.parse(inicio.value);
    const hasta = pausa ? c.fin : Date.parse(fin.value);
    if (!pausa && !(desde < hasta)) {
      estado.textContent = 'Indica el inicio y un final posterior.';
      (inicio.value ? fin : inicio).focus();
      return;
    }
    ocupada = true;
    form.setAttribute('aria-busy','true');
    guardar.disabled = pausar.disabled = true;
    estado.textContent = 'Guardando…';
    try {
      const datos = {temporada:'T1', codigo:c.codigo, revision:c.revision, activa:!pausa && activa.checked,
        inicio:desde, fin:hasta};
      if (!(await pedir(datos)).ok) throw Error();
      const ultima = await pedir();
      const reemplazo = ficha(ultima.campanas.find(x=>x.codigo===c.codigo), ultima.ahora);
      form.replaceWith(reemplazo);
      reemplazo.querySelector('p').textContent = pausa ? 'Campaña en pausa.' : 'Campaña guardada.';
      reemplazo.querySelector('button').focus({preventScroll:true});
    } catch (e) {
      estado.textContent = e.status === 409 ? 'Hay cambios de otra sesión. Actualiza los totales antes de editar.' :
        'Sin confirmación. Comprueba tu sesión y actualiza los totales.';
    } finally {
      ocupada = false;
      form.removeAttribute('aria-busy');
      guardar.disabled = false;
      pausar.disabled = !c.activa;
    }
  }
  form.onsubmit = e => { e.preventDefault(); enviar(false); };
  pausar.onclick = () => enviar(true);
  return form;
}

async function cargar() {
  if (ocupada) return;
  ocupada = recargar.disabled = true;
  aviso.textContent = 'Consultando el servidor…';
  lista.replaceChildren();
  el('metricas-bottega').textContent = '';
  try {
    const {campanas, ahora, metricas} = await pedir();
    lista.replaceChildren(...campanas.map(c => ficha(c, ahora)));
    el('metricas-bottega').textContent = 'Recetas abiertas · ' + metricas.aperturas +
      ' · Búsquedas sin resultados · ' + metricas.vacias;
    aviso.textContent = 'Totales actualizados.';
  } catch {
    aviso.textContent = 'No se pudieron leer las campañas. Comprueba tu sesión y vuelve a intentarlo.';
  } finally { ocupada = recargar.disabled = false; }
}

document.addEventListener('abrir-campanas', cargar);
recargar.onclick = cargar;
