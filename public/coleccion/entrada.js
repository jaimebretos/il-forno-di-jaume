import {activa} from './activacion.js';
import {montarCabecera} from '../navegacion/cabecera.js';

if (activa) {
  import('./mesa.js').then(m => m.iniciar()).catch(() => {
    document.getElementById('noticia').textContent = 'No se pudo abrir la colección. Prueba a recargar la página.';
  });
} else {
  montarCabecera(document.getElementById('cabecera'), 'juegos');
  document.querySelector('.total').hidden = true;
  document.getElementById('ayuda').textContent = 'El álbum está en pausa. Conservas tu partida.';
}
