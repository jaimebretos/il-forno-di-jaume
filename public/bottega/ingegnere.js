import {cover} from './dibujos.js';
import {stages,carta,hitos} from '../sobre-mi/relato.js';

const fecha=new Intl.DateTimeFormat('es-ES',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const dia=iso=>`<time datetime="${iso}">${fecha.format(new Date(iso))}</time>`;

function crecimiento(){
  return `<section aria-labelledby="crecimiento">
    <h2 id="crecimiento" tabindex="-1">Cómo ha crecido Il Forno</h2>
    <ol class="hitos">${hitos.map(({titulo,icono,texto,enlaces,fechas})=>`<li>
      <svg width="64" height="64" aria-hidden="true"><use href="${icono}"/></svg>
      <div><small>${fechas.map(([,date])=>dia(date)).join(' – ')}</small>
        <h3>${titulo}</h3><p>${texto}</p>
        <div class="destinos">${enlaces.map(([label,href])=>`<a href="${href}"${href.startsWith('https:')?' rel="noopener noreferrer"':''}>${label} →</a>`).join('')}</div>
      </div>
    </li>`).join('')}</ol>
    <details class="fechas"><summary>Del cambio en Git a la publicación</summary>
      <p>Estas son las primeras publicaciones que he podido comprobar en la web del Forno. Para Asia, la fecha corresponde a la apertura del portal en esta web.</p>
      <table><caption>Hora peninsular española</caption>
        <thead><tr><th scope="col">Cambio</th><th scope="col">En Git</th><th scope="col">En la web</th></tr></thead>
        <tbody>${hitos.flatMap(h=>h.fechas).map(([name,date,git,web])=>`<tr>
          <th scope="row">${name}${dia(date)}</th><td>${git}</td><td>${web}</td>
        </tr>`).join('')}</tbody>
      </table>
    </details>
  </section>`
}

export function story({propia=false}={}){
  return `<article class="story ingegnere">
    <header class="banner ingegnere"><div><small>${propia?'Il Forno di Jaume':'04 // Sobre mí'}</small>
    <h1>${propia?'Sobre mí':'L’Ingegnere'}</h1><p>${carta.presentacion}</p></div>${cover('ingegnere')}</header>
    ${propia?`<nav class="indice-personal" aria-label="En esta página">
      <a href="#etapas">Mis cuatro etapas</a><a href="#crecimiento">Cómo ha crecido Il Forno</a>
    </nav>`:'<a class="volver-recetas" href="/sobre-mi/">Abrir Sobre mí en su propia página →</a>'}
    <div class="letter">
      <h2>${carta.pregunta}</h2>
      <p>${carta.origen}</p>
      <p>${carta.cocina}</p>
      <h2 id="etapas" tabindex="-1">Lo que me traje de cada etapa</h2>
      <ol class="journey">${stages.map(([n,title,copy])=>`<li><span>${n}</span><h3>${title}</h3><p>${copy}</p></li>`).join('')}</ol>
      ${crecimiento()}
      <aside class="postscript"><small>Una nota antes de irte</small>
        <p>${carta.despedida}</p>
        <strong>Jaume</strong>
      </aside>
      <h2>Por dónde seguir</h2>
      <a class="archive" href="/bottega/#REC-01">Una masa para mañana <span>→</span></a>
      <a class="archive" href="/bottega/#LAB-2.3">Lo que cambia cuando se calienta la cocina <span>→</span></a>
      <a class="archive" href="/bottega/#taller">Calcular, medir y fabricar en el Taller <span>→</span></a>
      <a class="archive" href="/historia/">La pizza en siete pasos <span>→</span></a>
    </div>
  </article>`
}
