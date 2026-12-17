// Datos comunes al panel, las demos y la validación. Sin dependencias del navegador.
export const titles = {
  vicolo:'El ticket dorado',
  navidad:'Operazione Babbo Natale',
  doomsday:'Forno Doomsday',
  nonna:'Nonna sabe más'
};
export const games = Object.keys(titles);
export const modes = ['auto',...games,'directo'];

// Orden estable: los códigos ya impresos deben resolver igual por QR y por teclado.
// No usar este reparto para premios, autenticación ni descuentos.
const rotation = ['vicolo','navidad','doomsday','nonna'];
export function resolveGame(code,mode){
  if(mode==='directo'||games.includes(mode))return mode;
  let n=0;
  for(const char of code.trim().toUpperCase())n=(Math.imul(n,31)+char.charCodeAt(0))>>>0;
  return rotation[n%rotation.length];
}
