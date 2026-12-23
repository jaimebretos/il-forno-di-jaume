import test from 'node:test';
import assert from 'node:assert/strict';
import {inflateRawSync} from 'node:zlib';
import {llavero, archivo3mf} from '../public/patata/scatolina-a1.js';

const sitio='https://fornodijaume.com/';
const invitacion=sitio+'?codigo=IFJ-DEMO-TEST';

// Lee las entradas locales del ZIP que entrega el navegador, sin añadir dependencias.
function contenido(archivo) {
  const zip=Buffer.from(archivo), entradas={};
  let pos=0;
  while(zip.readUInt32LE(pos)===0x04034b50) {
    const n=zip.readUInt16LE(pos+26), extra=zip.readUInt16LE(pos+28);
    const nombre=zip.toString('utf8',pos+30,pos+30+n);
    const inicio=pos+30+n+extra, fin=inicio+zip.readUInt32LE(pos+18);
    const bytes=zip.subarray(inicio,fin);
    entradas[nombre]=(zip.readUInt16LE(pos+8)===8?inflateRawSync(bytes):bytes).toString('utf8');
    pos=fin;
  }
  return entradas;
}

test('Sello A1 · el proyecto contiene una malla y un objeto con los cuatro filamentos',()=>{
  const archivos=contenido(archivo3mf(invitacion));
  const xml=archivos['3D/3dmodel.model'];
  assert.match(xml,/unit="millimeter"/);
  for(const etiqueta of ['object ','mesh>','item '])assert.equal(xml.split('<'+etiqueta).length-1,1);
  assert.ok(!xml.includes('<component')&&!xml.includes('IFJ-DEMO-TEST'));
  const perfil=JSON.parse(archivos['Metadata/project_settings.config']);
  assert.equal(perfil.printer_settings_id,'Bambu Lab A1 0.4 nozzle');
  assert.equal(perfil.enable_support,'0');
  assert.equal(perfil.filament_colour.length,4);
  assert.deepEqual([...xml.matchAll(/displaycolor="(#[\dA-F]+)"/g)].map(m=>m[1]),perfil.filament_colour);
  const tipos=new Set([...xml.matchAll(/paint_color="(\w+)"/g)].map(m=>m[1]));
  assert.deepEqual(tipos,new Set(['4','8','0C','1C']));
  assert.ok(!Object.keys(archivos).some(nombre=>nombre.endsWith('.gcode')));
});

for(const url of [sitio+'pizzas/',invitacion,sitio+'x'.repeat(62-sitio.length)]) {
  test('Sello A1 · una pieza estanca, taladro y QR del derecho con '+url.length+' bytes',()=>{
    const {puntos,triangulos,qr,paso}=llavero(url);
    const aristas=new Set(), vecinos=puntos.map(()=>new Set());
    let volumen=0;
    for(const [a,b,c] of triangulos) {
      for(const [origen,destino] of [[a,b],[b,c],[c,a]]) {
        const id=origen+':'+destino;
        assert.ok(!aristas.has(id));
        aristas.add(id);
        vecinos[origen].add(destino);
      }
      const [x,y,z]=puntos[a],[u,v,w]=puntos[b],[i,j,k]=puntos[c];
      const nx=(v-y)*(k-z)-(w-z)*(j-y),ny=(w-z)*(i-x)-(u-x)*(k-z),nz=(u-x)*(j-y)-(v-y)*(i-x);
      assert.ok(Math.hypot(nx,ny,nz)>1e-8);
      volumen+=(x*nx+y*ny+z*nz)/6;
    }
    const conectados=new Set([0]);
    for(const a of conectados)for(const b of vecinos[a]) {
      assert.ok(vecinos[b].has(a));
      conectados.add(b);
    }
    assert.equal(conectados.size,puntos.length);
    assert.equal(puntos.length-aristas.size/2+triangulos.length,0); // Un taladro pasante.
    assert.ok(volumen>3800&&volumen<4100);
    assert.deepEqual([0,1,2].map(i=>Math.max(...puntos.map(p=>p[i]))-Math.min(...puntos.map(p=>p[i]))),[35,35,3.6]);
    assert.ok(Math.abs(Math.min(...puntos.map(([x,y])=>Math.hypot(x+13.45,y-13.45)))-2)<.0001);
    // Muestreo de cada módulo mirando el reverso, sin consultar los índices de la malla.
    const n=qr.length, leido=qr.map(f=>f.map(()=>false));
    for(const [a,b,c,color] of triangulos) if(color===3) {
      const media=k=>(puntos[a][k]+puntos[b][k]+puntos[c][k])/3;
      assert.equal(media(2),0);
      leido[Math.floor(n/2-(media(1)+2.08)/paso)][Math.floor(n/2-(media(0)-2.08)/paso)]=true;
    }
    assert.deepEqual(leido,qr);
  });
}
test('Sello A1 · no recorta un destino largo ni imprime esquemas no admitidos',()=>{
  for(const url of [sitio+'x'.repeat(63-sitio.length),'http://localhost/','https://ejemplo.es/no válido','']) {
    assert.throws(()=>archivo3mf(url));
  }
});
