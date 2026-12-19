// Publicar únicamente la carpeta generada. No se incluyen carta, cuentas ni API.
import { readFile,writeFile,copyFile,mkdir,readdir,mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here=fileURLToPath(new URL('.',import.meta.url));
const root=join(here,'../public');
const out=await mkdtemp(join(tmpdir(),'forno-asia-'));
for(const file of await readdir(join(here,'site'))){
  if(file.endsWith('.html'))continue;
  await copyFile(join(here,'site',file),join(out,file));
}
for(const name of ['estanteria.js','estanteria-art.js','estanteria.css']){
  await copyFile(join(root,'bottega',name),join(out,name));
}
const gate=await readFile(join(root,'rincones/portal-asia.svg'),'utf8');
const document=await readFile(join(here,'site/index.html'),'utf8');
await writeFile(join(out,'index.html'),document.replace('<!--torii-->',()=>gate));
console.log(out);
