import {byId,library,states} from './biblioteca-data.js';

const tareas=[
  ['calculadora','masa','Calcular la masa','Bolas, hidratación y tiempos de fermentación'],
  ['ensayos','libro','Consultar ensayos','Revisa qué se probó y qué queda por confirmar'],
  ['ensayos/medir','medir','Registrar una medición','Elige un ensayo y guarda tus datos y una foto'],
  ['CAD-01','nivel','Fabricar un útil',`Indicador exterior de nivel · ${states[byId.get('CAD-01').state]} 3D`]
];

export function taller(cover){
  const sections=[
    ['laboratorio','Il Laboratorio',[['herramientas','Herramientas'],['TOOL-02/ddt','Temperatura del agua'],['LAB-2.3','Fermentación']]],
    ['officina','L’Officina',[['equipo','Equipo del obrador'],['disenos','Diseños 3D'],['OFF-03','Caja de fermentación']]]
  ];
  const pending=library.filter(e=>(e.group==='ensayos' && e.id.startsWith('REC-') && e.state==='lab') ||
    (e.group==='disenos' && e.state==='soon'));
  const recipe=byId.get('REC-02');
  return `<header class="banner banco">
    <div><small>Il Laboratorio + L’Officina</small><h1>Taller</h1><p>¿Qué quieres hacer hoy?</p></div>${cover('officina')}
  </header>
  <nav class="tareas" aria-label="Tareas del taller">
    ${tareas.map(([id,icon,label,info])=>`<a href="#${id}">
      <svg width="76" height="76" aria-hidden="true"><use href="./tareas.svg#${icon}"/></svg>
      <span><b>${label}</b>${info}</span><span aria-hidden="true">→</span>
    </a>`).join('')}
  </nav>
  <a class="practica" href="#REC-02"><small>${recipe.id} · ${recipe.confirmed?'Receta':'Fórmula pendiente de confirmar'}</small>
    <b>${recipe.title} →</b>Calcula la tanda y marca en la caja cuánto sube la masa.</a>
  <div class="volumenes">${sections.map(([key,title,links])=>`<section class="${key}">
    <h2><a href="#${key}">${title} →</a></h2>
    ${links.map(([href,label])=>`<a href="#${href}">${label}</a>`).join('')}
  </section>`).join('')}</div>
  ${pending.length?`<section class="pendientes"><h2>En pruebas y en boceto</h2>
    ${pending.map(e=>`<a class="archive" href="#${e.id}"><span>${e.title}</span><small>${e.id} · ${e.state==='lab'?'Fórmula en pruebas':'Boceto sin archivo'}</small></a>`).join('')}
  </section>`:''}`
}

// Cada medición conserva el ID y el almacenamiento del ensayo elegido.
export function elegirEnsayo(list){
  return `<h1>Registrar una medición</h1>
    <p>Elige la prueba que quieres repetir. Tus mediciones y fotos se guardan en este navegador.</p>
    <div class="elegir-ensayo">${list.map(e=>`<a class="archive" href="#${e.id}/medir">
      <small>${e.id} · ${e.state==='lab'?'En pruebas':'Resultado por contrastar'}</small><b>${e.title} →</b></a>`).join('')}</div>`
}
