// Los capítulos del Cuaderno, en el orden en que se leen. La primera etiqueta de
// cada receta es su familia y decide en qué capítulo entra. Una familia nueva se
// añade aquí. Mientras falte, `npm run prepare` avisa y no genera el índice.
export const capitulos=[
  {id:'pizza',titulo:'Pizza',dibujo:'pizza',familias:['Pizza']},
  {id:'panes',titulo:'Panes y masas',dibujo:'pan',familias:['Panes','Crêpes']},
  {id:'picar',titulo:'Para picar',dibujo:'bao',familias:['Bocados']},
  {id:'huerta',titulo:'De la huerta',dibujo:'huerta',familias:['Ensaladas','Verduras']},
  {id:'cuchara',titulo:'Sopas y guisos',dibujo:'olla',familias:['Sopas','Guisos']},
  {id:'pasta',titulo:'Pasta y fideos',dibujo:'fideos',familias:['Pasta','Fideos']},
  {id:'arroces',titulo:'Arroces',dibujo:'arroz',familias:['Arroces']},
  {id:'huevos',titulo:'Huevos y gratinados',dibujo:'huevo',familias:['Huevos','Salteados','Tartas','Gratinados']},
  {id:'dulces',titulo:'Dulces',dibujo:'dulce',familias:['Dulces']}
];
// La clave es el `source` de cada receta.
export const kitchens={italia:'Italia',francia:'Francia',china:'China',asia:'Asia'};

const lugares=new Map(capitulos.flatMap(c=>c.familias.map(familia=>[familia,c])));
const alfabeto=new Intl.Collator('es',{sensitivity:'base',numeric:true});

export const capituloDe=receta=>lugares.get(receta.tags[0]);
// Por capítulo y, dentro, por orden alfabético. El orden en que se escriben no influye.
export function ordenar(recetas){
  const orden=r=>capitulos.indexOf(capituloDe(r));
  return [...recetas].sort((a,b)=>orden(a)-orden(b)||alfabeto.compare(a.title,b.title));
}
