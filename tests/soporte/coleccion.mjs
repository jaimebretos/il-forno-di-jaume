import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {onRequest} from '../../functions/api/coleccion.js';
import {onRequest as proteger} from '../../functions/api/_middleware.js';
import {aplicar, crearRegistro, nueva, siguienteSobre} from '../../public/coleccion/reglas.js';

export const a = '10101010-1010-4010-8010-101010101010';
export const b = '20202020-2020-4020-8020-202020202020';
export const sesion = (id = a) => ({user:{id}, access_token:'prueba-' + id});
const origen = 'https://forno.invalid';
const sql = nombre => readFileSync(new URL('../../' + nombre,import.meta.url),'utf8');

function d1(base) {
  return {prepare(sentencia) {
    const s = base.prepare(sentencia);
    return {bind:(...args) => ({first:()=>s.get(...args), run:()=>({meta:s.run(...args)})})};
  }};
}

// Dos bases físicas en memoria y la función real. El único fetch de sesión se sustituye aquí.
export function servidor(t) {
  const reservas = new DatabaseSync(':memory:');
  const granja = new DatabaseSync(':memory:');
  t.after(() => { reservas.close(); granja.close(); });
  reservas.exec(sql('schema.sql'));
  for (const nombre of ['002_la_fattoria','003_la_fattoria_phase2','004_aventura']) {
    granja.exec(sql('migrations/' + nombre + '.sql'));
  }
  granja.exec("INSERT INTO aventura_partidas VALUES ('simulado',7,'{}',123)");
  const migrar = () => granja.exec(sql('migrations/005_coleccion.sql'));
  migrar();
  const env = {DB:d1(reservas), FATTORIA_DB:d1(granja), SUPABASE_URL:origen, SUPABASE_ANON_KEY:'simulada'};
  t.mock.method(globalThis, 'fetch', async (url,{headers}) => {
    if (url.href !== origen + '/auth/v1/user' || headers.apikey !== 'simulada') throw Error('Petición inesperada');
    const id = [a,b].find(id => headers.Authorization === 'Bearer ' + sesion(id).access_token);
    return id ? Response.json({id}) : new Response(null,{status:401});
  });
  const enviar = (ruta, opciones = {}) => {
    const request = new Request(new URL(ruta,origen), {...opciones,headers:{Origin:origen,...opciones.headers}});
    const ctx = {request,env};
    return proteger({...ctx,next:()=>onRequest(ctx)});
  };
  const pedir = (cuerpo, id = a, headers = {}) => enviar('/api/coleccion', {
    method:cuerpo ? 'POST' : 'GET',
    headers:{Authorization:'Bearer '+sesion(id).access_token, 'Content-Type':'application/json',...headers},
    body:cuerpo ? JSON.stringify(cuerpo) : undefined
  });
  return {granja, reservas, migrar, env, enviar, pedir};
}

export const orden = (id, revision=0, registro) => ({temporada:'T1',id,revision,registro});

export function muestra(semilla=77, sobres=9, extras=[], perfil='invitado') {
  const inicio = Date.now() - (sobres+1)*86400000;
  const registro = crearRegistro(perfil,semilla,inicio);
  let estado = nueva(semilla,inicio);
  function paso(id,fecha) {
    estado = aplicar(estado,id,fecha);
    registro.operaciones.push({id,fecha});
    registro.fecha=fecha;
  }
  for (let i=0;i<sobres;i++) paso(siguienteSobre(estado),inicio+i*86400000);
  for (const tipo of extras) paso('hito:'+tipo,registro.fecha);
  return registro;
}
