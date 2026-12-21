// La maqueta de T1 es ligera. Los retratos y las fichas solo hacen falta al tener cromos.
export const temporada = 'T1';
export const rarezas = Object.freeze({C:'Común', R:'Rara', E:'Épica', L:'Legendaria'});

function familia(id, nombre, filas) {
  const cromos = filas.map(([idCromo, personaje, rareza, pista]) =>
    Object.freeze({id:idCromo, temporada, familia:id, personaje, rareza, pista}));
  return Object.freeze({id, nombre, cromos:Object.freeze(cromos)});
}

export const familias = Object.freeze([
  familia('horno', 'En el horno', [
    ['S1-01', 'babbo', 'C', 'Hay un repartidor que nunca llama al timbre.'],
    ['S1-02', 'nico', 'C', 'Su receta empieza con una claqueta.'],
    ['S1-03', 'bianca', 'R', 'Se derrite cuando ve pasar un tomate.'],
    ['S1-04', 'mora', 'R', 'Siempre se deja el centro para el final.'],
    ['S1-05', 'basilico', 'E', 'Su capa huele a hojas recién cortadas.'],
    ['S1-06', 'jaume', 'L', 'Ni los fantasmas le quitan las ganas de encender el horno.']
  ]),
  familia('viaje', 'De viaje', [
    ['S1-07', 'pipo', 'C', 'Sus pisadas son más antiguas que la primera pizza.'],
    ['S1-08', 'olio', 'C', 'En su casco se refleja la Luna.'],
    ['S1-09', 'bruno', 'C', 'Puede seguir un rastro de queso por toda la ciudad.'],
    ['S1-10', 'pistachio', 'R', 'Un tesoro verde de la granja con abrigo de dos piezas.'],
    ['S1-11', 'lava', 'E', 'Su casa tiene un cráter por chimenea.'],
    ['S1-12', 'lola', 'L', 'Deja una estela de espuma a su paso por el puerto.']
  ]),
  familia('reloj', 'A contrarreloj', [
    ['S1-13', 'pep', 'C', 'Pincha discos entre dos tandas de masa.'],
    ['S1-14', 'txiki', 'C', 'Lleva pañuelo rojo y corre delante de la masa.'],
    ['S1-15', 'tic', 'C', 'Jura que ayer ya vivió este minuto.'],
    ['S1-16', 'ciro', 'R', 'El diez del barrio regatea hasta las farolas.'],
    ['S1-17', 'nonna', 'E', 'Mide el reposo en tardes enteras.'],
    ['S1-18', 'enzo', 'E', 'Puede poner la mesa en un abrir y cerrar de ojos.']
  ]),
  familia('noche', 'Al caer la noche', [
    ['S1-19', 'stella', 'C', 'Hace brillar los balcones en diciembre.'],
    ['S1-20', 'lino', 'C', 'Siempre vuelve a la misma butaca del cine.'],
    ['S1-21', 'fiamma', 'R', 'Sus manos cuentan historias a la luz de una vela.'],
    ['S1-22', 'ada', 'R', 'En su sala se debate cada ingrediente.'],
    ['S1-23', 'gato', 'E', 'Dos bigotes asoman en la ronda de medianoche.'],
    ['S1-24', 'gold_pineapple', 'L', 'Bajo su corona se guarda el último rayo de sol.']
  ]),
  familia('mercado', 'Día de mercado', [
    ['S1-25', 'pomina', 'C', 'Firma cada tostada con tinta de tomate.'],
    ['S1-26', 'rullo', 'C', 'Se pasa la mañana dando vueltas sobre la mesa.'],
    ['S1-27', 'nina', 'R', 'Hace un lazo con cada hebra de pasta.'],
    ['S1-28', 'violeta', 'R', 'En su abrigo morado cabe una huerta.'],
    ['S1-29', 'chicco', 'E', 'Un solo grano que se cree una montaña.']
  ]),
  familia('mantel', 'Mantel de fiesta', [
    ['S1-30', 'forna', 'C', 'Tiene un pulgar y cinco bandejas por sacar.'],
    ['S1-31', 'lou', 'C', 'Cuando canta, la tapa baila.'],
    ['S1-32', 'crosta', 'R', 'Cruje al andar y colecciona migas.'],
    ['S1-33', 'colette', 'E', 'Dirige la orquesta con unas varillas.'],
    ['S1-34', 'nube', 'L', 'Tiembla al entrar en el comedor y se lleva todos los aplausos.']
  ])
]);

export const cromos = Object.freeze(familias.flatMap(f => f.cromos));
export function progreso(ids) {
  const propios = new Set(ids);
  const album = new Set(cromos.filter(c => propios.has(c.id)).map(c => c.id));
  const porFamilia = new Map(familias.map(f =>
    [f.id, f.cromos.filter(c => album.has(c.id)).length]));
  return {album, porFamilia};
}
