// Patata muestra la misma pieza sin crear un código ni navegar fuera del panel.
export function mostrarCarta({nombre, limite, entrar, volver}) {
  if (document.querySelector('.carta-sellada[open]')) return;
  const dialogo = document.createElement('dialog');
  dialogo.className = 'carta-sellada';
  dialogo.id = 'invitacion-sellada';
  dialogo.setAttribute('aria-label', 'Invitación de Il Forno di Jaume');
  dialogo.innerHTML = `
    <div class="papeleria">
      <div class="cubierta">
        <div class="sobre" aria-hidden="true">
          <div class="pliegues"></div>
          <div class="solapa"><span>Il Forno di Jaume</span></div>
          <img class="medallon" src="/recoger/sello.svg" alt="">
        </div>
        <button type="button" class="abrir" autofocus>Abrir invitación</button>
        <button type="button" class="saltar-carta">Ir a la carta</button>
      </div>
      <article class="tarjeta" hidden>
        <div class="membrete" aria-hidden="true"><img src="/recoger/sello.svg" alt="" width="50" height="50"></div>
        <h2 tabindex="-1"><strong>Una invitación de Il Forno di Jaume</strong></h2>
        <p class="saludo"></p>
        <p>Me hace ilusión que pruebes una de mis pizzas. Te invito a elegir la tuya y reservar un <span>día :)</span></p>
        <p>Nos vemos!<br><strong>Jaume</strong></p>
        <div class="pie-carta">
          <button type="button" class="ver-carta">Ver la carta</button>
          <small></small>
        </div>
      </article>
    </div>`;
  const tarjeta = dialogo.querySelector('.tarjeta');
  const cubierta = dialogo.querySelector('.cubierta');
  const destinatario = typeof nombre === 'string' ? nombre.trim() : '';
  tarjeta.querySelector('.saludo').textContent = destinatario ? 'Hola, ' + destinatario + '.' : 'Hola.';
  if (Number.isInteger(limite) && limite > 0) {
    tarjeta.querySelector('small').textContent = 'Hasta ' + limite + (limite === 1 ? ' pizza' : ' pizzas');
  }
  cubierta.querySelector('.abrir').onclick = () => {
    cubierta.inert = true;
    tarjeta.hidden = false;
    dialogo.classList.add('abierta');
    tarjeta.querySelector('h2').focus({preventScroll:true});
  };
  for (const boton of dialogo.querySelectorAll('.saltar-carta, .ver-carta')) {
    boton.onclick = () => dialogo.close('carta');
  }
  dialogo.addEventListener('close', () => {
    dialogo.remove();
    if (dialogo.returnValue === 'carta') entrar?.();
    else volver?.();
  }, {once:true});
  document.body.append(dialogo);
  dialogo.showModal();
}
