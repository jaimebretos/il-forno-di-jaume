import {montarCabecera} from '../navegacion/cabecera.js';
import {story} from '../bottega/ingegnere.js';

montarCabecera(document.getElementById('cabecera'),'biografia');
document.getElementById('contenido').innerHTML=story({propia:true});
