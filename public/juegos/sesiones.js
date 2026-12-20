// Cada ficha describe la acción inicial y la duración máxima en segundos.
export const sesiones={
  maledizione:[35,'Caza fantasmas','Toca los monstruos. Respeta las cajas.','Encender el Forno','#512d65'],
  vesuvio:[40,'Lluvia volcánica','Desliza la pala bajo el ingrediente pedido.','Sacar la pala','#94342c'],
  premio:[45,'Curvas del puerto','Mantén antes de la franja y suelta en el oro.','Derrapar','#145367'],
  jurassic:[40,'Cena prehistórica','Mantén para apuntar y suelta sobre el dinosaurio.','Lanzar pizza','#246043'],
  golpe:[45,'El parmesano perdido','Cruza sin láser, abre la caja y sigue el queso.','Entrar al museo','#373157'],
  amore:[35,'Dos balcones','Arrastra el extremo de la rampa para unirlos.','Tender el puente','#912f50'],
  houston:[45,'Órbita de mozzarella','Mantén para subir, suelta para bajar.','Despegar','#20285b'],
  encierro:[40,'Santo Domingo','Pequeñas al obrador, grandes al horno.','Abrir barreras','#992f2b'],
  porcion:[30,'Cena para dos','Traza un corte que separe tomates y aceitunas.','Cortar pizza','#1c5647'],
  ayer:[36,'Tres turnos de doce segundos','Amasa, añade salsa y hornea siguiendo a tu eco.','Romper el bucle','#4b3873'],
  radio:[35,'Concierto de cocina','Toca cada instrumento al cruzar la línea.','Salir en antena','#71355a'],
  sombra:[35,'Teatro a la luz del horno','Arrastra los utensilios a su sombra.','Apagar la luz','#6b392a'],
  juicio:[45,'La piña al banquillo','Toca la prueba que contradice al testigo.','Abrir el caso','#493347'],
  belen:[40,'Un regalo de luz','Gira los cables para encender los nueve balcones.','Encender la estrella','#0f5147'],
  fantasma:[35,'Sesión de medianoche','Rebobina y toca el ingrediente que levita.','Proyectar la cena','#333454'],
  mantel:[30,'Cumpleaños con truco','Tira rápido cuando la vajilla esté en equilibrio.','Liberar el ticket','#963e35'],
  pizzaiolo:[45,'Cine mudo','Elige dos piezas y rueda la primera pizza.','¡Acción!','#363338']
};
export async function cargar(id){
  const aventura=['maledizione','vesuvio','premio','jurassic','golpe','amore','houston'].includes(id);
  const module=await (aventura?import('./aventuras.js'):import('./estrenos.js'));
  return module[id]
}
