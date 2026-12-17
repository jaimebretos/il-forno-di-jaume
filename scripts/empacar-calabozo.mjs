// Desde la raíz, node scripts/empacar-calabozo.mjs > /tmp/jail.mjs
// Módulo único para el Worker aislado. No minificar las funciones enviadas al navegador.
import { readFileSync } from 'node:fs';
const modules=['campaign','forno-art','entrance','local','casa','fuga','jail'];
const source=modules.map(name=>readFileSync(new URL('../workers/'+name+'.js',import.meta.url),'utf8')
  .replace(/^import .*\n/gm,'').replace(/^export (?!default)/gm,'')).join('\n');
if (/^import |^export (?!default)/m.test(source)) throw Error('Revisar las dependencias del Worker.');
process.stdout.write(source);
