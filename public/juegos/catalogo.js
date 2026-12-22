// Datos comunes al panel, las demos y la validación. Sin dependencias del navegador.
export const titles = {
  vicolo:'El ticket dorado',
  navidad:'Operazione Babbo Natale',
  doomsday:'Forno Doomsday',
  nonna:'Nonna sabe más',
  maledizione:'La maledizione del Forno',
  vesuvio:'Vesuvio 450°',
  premio:'Gran Premio di Napoli',
  jurassic:'Jurassic Forno',
  golpe:'El golpe del siglo',
  amore:'Amore a prima pizza',
  houston:'Houston, tenemos una pizza',
  encierro:'El encierro de las masas',
  porcion:'La última porción',
  ayer:'Las 48 horas de ayer',
  radio:'Radio Forno',
  sombra:'La sombra del pizzaiolo',
  juicio:'El juicio de la piña',
  belen:'El belén de los balcones',
  fantasma:'El fantasma de la fila 7',
  mantel:'El truco del mantel',
  pizzaiolo:'El primer pizzaiolo del mundo'
};
export const games = Object.keys(titles);
export const modes = ['auto',...games,'directo'];
// Solo para códigos de Pizzas. Los eventos y el reparto automático siguen usando los juegos.
export const invitationModes = {...titles, sellada:'Carta sellada', auto:'Automática', directo:'Sin intro'};

// Orden estable: los códigos ya impresos deben resolver igual por QR y por teclado.
// No usar este reparto para premios, autenticación ni descuentos.
const rotation = ['vicolo','navidad','doomsday','nonna'];
export function resolveGame(code,mode){
  if(mode==='directo'||games.includes(mode))return mode;
  let n=0;
  for(const char of code.trim().toUpperCase())n=(Math.imul(n,31)+char.charCodeAt(0))>>>0;
  return rotation[n%rotation.length];
}
