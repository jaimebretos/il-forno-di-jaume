export const chapters=[
{id:'tradizione',icon:'🍕',name:'La Tradizione',sub:'El origen y el estilo',questions:[
['¿Qué ciudad se asocia tradicionalmente con la pizza napolitana?',['Roma','Nápoles','Milán'],1,'Nápoles es la cuna de la tradición napolitana.'],
['¿Qué ingredientes caracterizan una Margherita?',['Tomate, mozzarella y albahaca','Nata y bacon','Piña y jamón'],0,'El rojo del tomate, blanco de la mozzarella y verde de la albahaca son sus colores clásicos.'],
['¿Cómo debe ser el borde de una napolitana?',['Completamente plano','Aireado y tierno','Duro como una galleta'],1,'El cornicione conserva parte del gas de la fermentación.']]},
{id:'farina',icon:'🌾',name:'La Farina',sub:'Harina y estructura',questions:[
['¿Qué indica aproximadamente el valor W?',['El color','La fuerza de la harina','El peso del paquete'],1,'W mide la energía necesaria para deformar una masa en el alveógrafo.'],
['¿Qué proteínas forman la red de gluten al hidratarse y trabajar la masa?',['Gliadinas y gluteninas','Caseína y lactosa','Albúmina y colágeno'],0,'Gliadinas y gluteninas contribuyen a extensibilidad y elasticidad.'],
['¿Una harina tipo 00 siempre tiene la misma fuerza W?',['Sí','No'],1,'El tipo 00 indica el grado de refinado según la clasificación italiana, no una fuerza fija.']]},
{id:'acqua',icon:'💧',name:'L’Acqua',sub:'Proporciones y cálculo',questions:[
['Con 1.000 g de harina y 700 g de agua, ¿qué hidratación tienes?',['60 %','70 %','80 %'],1,'700 dividido entre 1.000, multiplicado por 100, da 70 %.'],
['Para 500 g de harina al 65 %, ¿cuánta agua necesitas?',['325 g','650 g','250 g'],0,'500 × 0,65 = 325 g.'],
['Si aumentas el agua sin cambiar la harina, ¿qué suele pasar?',['La masa se vuelve más firme','La masa puede volverse más pegajosa','No cambia nada'],1,'La hidratación influye en la consistencia; también cuentan la harina y la técnica.']]},
{id:'lievito',icon:'🫧',name:'Il Lievito',sub:'El motor de la masa',questions:[
['¿Qué gas ayuda a que la masa crezca durante la fermentación?',['Oxígeno','Dióxido de carbono','Nitrógeno'],1,'La levadura produce CO₂, que queda parcialmente atrapado en la masa.'],
['¿Qué contiene una masa madre activa?',['Solo harina seca','Levaduras y bacterias lácticas','Solo sal'],1,'Es un ecosistema de microorganismos que fermenta la mezcla de harina y agua.'],
['¿Cómo influye normalmente el frío en la fermentación?',['La acelera siempre','La ralentiza','La detiene para siempre'],1,'El frío reduce la actividad microbiana, aunque no la elimina necesariamente.']]},
{id:'tempo',icon:'⏳',name:'Il Tempo',sub:'Fermentación y paciencia',questions:[
['¿Cuál puede ser una señal de masa muy sobrefermentada?',['Está muy débil y pierde forma','Nunca ha crecido','Está congelada'],0,'Una masa muy sobrefermentada puede perder estructura y retener peor el gas.'],
['¿La misma cantidad de levadura sirve para cualquier tiempo y temperatura?',['Sí','No'],1,'Hay que ajustar la cantidad a las condiciones y al tiempo disponible.'],
['¿Cómo conservas un borde aireado al estirar?',['Aplastas todo con rodillo','Presionas desde el centro sin aplastar el borde','Pinchas todo el borde'],1,'Deja el cornicione sin comprimir para conservar parte del gas.']]}
];
export function completedPrefix(ids){let n=0;while(n<chapters.length && ids.includes(chapters[n].id))n++;return n}
