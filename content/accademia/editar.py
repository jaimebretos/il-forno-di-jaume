"""Compila el material editorial del Forno. Ejecutar con Python 3.11+."""
from dataclasses import dataclass
from pathlib import Path
import ast, json, operator, random, re, unicodedata
from decimal import Decimal as D
from collections import Counter

HERE = Path(__file__).resolve().parent
OUT = HERE.parents[1] / "public/bottega/accademia-content"
QUOTAS = [
    (150,100,40,10),(100,120,60,20),(80,120,80,20),(70,110,90,30),
    (60,100,100,40),(40,100,110,50),(40,90,110,60),(30,80,120,70),
    (20,70,120,90),(10,60,120,110)]
TASKS = (HERE / 'encargos.txt').read_text(encoding="utf8").strip().splitlines()
MEASURES = (HERE / 'mediciones.txt').read_text(encoding="utf8").strip().splitlines()
FINALS = [line.split('|') for line in (HERE/'desenlaces.txt').read_text(encoding="utf8").splitlines()]
assert len(TASKS)==100 and len(MEASURES)==250 and len(FINALS)==50

@dataclass(frozen=True)
class Case:
    ref: str
    name: str
    cue: str
    issue: str
    action: str
    why: str
    metric: str
    value: D
    unit: str

def notebook():
    worlds = []
    for line in (HERE/'cuaderno.txt').read_text(encoding='utf8').splitlines():
        if line.startswith('@'):
            title, seal, intro, ending = line[1:].split('|')
            chapters = []
            worlds.append(dict(title=title, seal=seal, intro=intro, ending=ending, chapters=chapters))
        elif line.startswith('#'):
            title, scene = line[1:].split('|')
            entries = []
            chapters.append(dict(title=title, scene=scene, entries=entries))
        elif line:
            *fields, measurement = line.split('|')
            label, value, unit = measurement.rsplit('/',2)
            entries.append(Case(*fields, label, D(value), unit))
    return worlds

def fmt(x):
    return format(D(x).quantize(D('.000001')), 'f').rstrip('0').rstrip('.').replace('.', ',').replace('-', '−')

def norm(x):
    return ''.join(k for k in unicodedata.normalize("NFD",x.lower()) if k.isalnum() or k in '−,')

def lower(s):
    return s[0].lower()+s[1:] if not s[:2].isupper() else s

# Solo operadores aritméticos. Nunca se ejecuta texto de las fichas.
def solve(source):
    def calculate(n):
        if isinstance(n, ast.Constant) and type(n.value) in (float,int):
            return D(str(n.value))
        assert isinstance(n, ast.BinOp)
        ops = {ast.Add:operator.add, ast.Sub:operator.sub, ast.Mult:operator.mul, ast.Div:operator.truediv}
        return ops[type(n.op)](calculate(n.left),calculate(n.right))
    tree = ast.parse(source.strip().translate(str.maketrans('×÷−,','*/-.')),mode='eval')
    return calculate(tree.body)

def make(family, key, text, options, explanation, refs, weight, **more):
    assert len(set(map(norm,options)))==3, (key,options)
    return dict(family=family,skill=key,question=text,options=options,
                explanation=explanation,sourceRefs=list(dict.fromkeys(refs)),weight=weight,**more)

def special(n):
    q, expr, unit, a, b = [v.strip() for v in TASKS[n].split('|')]
    value = solve(expr)
    assert abs(value - D(fmt(value).replace(',','.')))<D('1e-12'), (q,value)
    opts = [f'{v} {unit}' for v in [fmt(value),a,b]]
    return make('calculation','encargo',q,opts,f'{expr} = {opts[0]}.',
                [f'ENC-{n+1:03}'], 8.5 if n%2 else 6.0, formula=expr)

def dossier(cases, j, number):
    a,b,c,d,e = [cases[(j+i)%5] for i in range(5)]
    rng = random.Random(971+number)
    def pick(*args): return args[number%len(args)]
    def choices(field):
        return [getattr(row,field) for row in [a]+rng.sample([b,c,d,e],2)]
    def pair(x,y,field='name'):
        return f'{getattr(x,field)} · {getattr(y,field)}'
    def why(x): return f'{x.name} — {x.why}.'
    rows = []
    prompt = pick('¿Qué nombre pondrías a esta ficha?', '¿Qué término falta en el glosario?',
                  '¿De qué habla esta anotación?', '¿Qué título corresponde a la pista?',
                  '¿Qué concepto describe Il Professore?', '¿Qué rótulo encaja con la descripción?',
                  '¿Qué entrada de la biblioteca abrirías para esta descripción?')
    rows.append(make('concept','identificar',f'«{a.cue}». {prompt}', choices('name'),
                     f'{a.why}.',[a.ref],0))
    prompt = pick('¿Qué cambio responde al problema?', '¿Cómo corregirías el procedimiento?',
                  '¿Qué harías en la siguiente prueba?', '¿Qué indicación dejarías al relevo?',
                  '¿Cuál es la intervención más directa?', '¿Qué medida encaja con esta incidencia?')
    rows.append(make('application','intervenir',f'{a.issue}. {prompt}',choices('action'),
                     f'{a.why}. Por eso conviene {lower(a.action)}.',[a.ref],2))
    prompt = pick('¿Qué razón justifica este consejo?', '¿Qué explica esta indicación?',
                  '¿Por qué propone eso Il Professore?', '¿Qué principio respalda esta decisión?',
                  '¿En qué se basa el procedimiento?', '¿Qué argumento defiende mejor esta práctica?')
    rows.append(make('concept','fundamentar',f'«{a.action}». {prompt}',choices('why'),
                     f'{a.why}. En este caso se revisa el apartado «{a.name}».',[a.ref],3))
    # Una avería debe identificarse entre partes de incidencias del mismo capítulo.
    prompt = pick('¿Qué incidencia investigarías en ese apartado?', '¿Qué problema explica mejor esa elección?',
                  '¿Qué observación corresponde a la ficha?', '¿Qué aviso del turno anterior llevarías a esa mesa?')
    rows.append(make('diagnosis','localizar',f'Il Professore abre el capítulo «{a.name}». {prompt}',
                     choices('issue'),f'La pista es «{lower(a.issue)}». Prueba a {lower(a.action)}.',[a.ref],2.7))
    # Un segundo objetivo introduce una restricción de orden. Los distractores conservan una parte cierta.
    rows.append(make('application','clasificar',
        f'Ordena las dos etiquetas del archivo. Primero, {lower(a.cue)}. Después, {lower(c.cue)}. ¿Qué pareja respeta ese orden?',
        [pair(a,c),pair(c,a),pair(a,b)],f'{a.name} corresponde a «{lower(a.cue)}» y {c.name} a «{lower(c.cue)}».',
        [a.ref,c.ref],4))
    # Dos posibilidades cercanas para que haya que discriminar la variable concreta.
    choices_m = choices('metric')
    rows.append(make('application','registrar',
        MEASURES[number],
        [s[0].upper()+s[1:] for s in choices_m],
        f'Anota «{a.metric}» en {a.unit}. {a.why}.',[a.ref,f'MED-{number+1:03}'],2.3))
    return rows

def supplement(cases,j,num):
    a,b,c,d,e = [cases[(j+i)%5] for i in range(5)]
    refs = [a.ref,b.ref,c.ref]
    if j<2:
        # Combinar dos conceptos diferentes de los de la pareja de clasificación.
        form = ' — '
        return make('concept','contrastar',
            f'Una ficha explica «{lower(a.why)}». Otra dice «{lower(b.why)}». ¿A qué dos apartados pertenecen, en el mismo orden?',
            [x.name+form+y.name for x,y in [(a,b),(b,c),(a,c)]],
            f'{a.name} trata de «{lower(a.cue)}». {b.name} trata de «{lower(b.cue)}».',refs,5)
    if j<4:
        return make('diagnosis','auditar',
            f'El archivo tiene dos rótulos equivocados. ¿Qué anotación sí está en su sitio al revisar «{a.name}», «{b.name}» y «{c.name}»?',
            [x.name+' → '+y.issue for x,y in [(a,a),(b,c),(c,b)]],
            f'El primer indicio que debes buscar en «{a.name}» es «{lower(a.issue)}». {a.why}.',refs,6)
    text,correct,second,third,why,_ = FINALS[num//5]
    return make('decision','desenlace',text,[correct,second,third],why,
        [f'FIN-{num//5+1:02}',*[x.ref for x in cases]],9.5)

# El registro numérico es ficticio. Una unidad de paso se elige con la escala
# de la variable, para no mezclar unidades ni imponer metas culinarias universales.
def step(x):
    return min(D(10)**(x.adjusted()-1)*2, x/D(10))

def calculations(a,n):
    x,h,u = a.value,step(a.value),a.unit
    def val(k): return fmt(x+h*k)
    # Un aumento entre dos porcentajes se mide en puntos, no en porcentaje relativo.
    delta = 'puntos porcentuales' if u=='%' else u
    def unit(v): return f'{fmt(v)} {u}'
    def v(k): return unit(x+h*k)
    def diff(t): return f'{fmt(t)} {delta}'
    def series(ks): return ' · '.join(map(val,ks))+' '+u
    def result(key,q,y,z,w,formula,weight,unitName=u):
        opts = [f'{fmt(t)} {unitName}' for t in (y,z,w)]
        assert abs(solve(formula)-y)<D('1e-8'),(n,formula,y)
        return make('calculation',key,q,opts,f'{formula} = {opts[0]}.',
                    ['CAL',a.ref],weight,formula=formula)
    m = a.metric
    # Cada magnitud se aborda con dos operaciones distintas, repartidas en el capítulo.
    # El segundo ejercicio añade reconstrucción, control o estadística.
    y = (n*7)%10
    k = (n*7)%11
    first = [
      ('salto',f'En «{m}» pasas de {v(-2)} a {v(1)}. ¿De cuánto es el aumento en la unidad de la ficha?',3*h,h,2*h,f'{val(1)}−{val(-2)}'),
      ('margen',f'En la prueba de {m} hay un tope de {v(3)}. Si ya marcas {v(-1)}, ¿qué margen queda antes de alcanzarlo?',4*h,3*h,2*h,f'{val(3)}−{val(-1)}'),
      ('punto-medio',f'El intervalo que hemos elegido para «{m}» va de {v(-3)} a {v(1)}. ¿Qué valor queda justo en el centro?',x-h,x,x+h,f'({val(-3)}+{val(1)})÷2'),
      ('correccion',f'El indicador de {m} marca {v(2)}. Lee siempre {diff(h)} de más. ¿Qué valor anotas al corregir la lectura?',x+h,x+3*h,x,f'{val(2)}−{fmt(h)}'),
      ('rango',f'Tres ensayos de {m} arrojan {series([1,-2,2])}. ¿Cuál es la amplitud entre el mayor valor y el menor?',4*h,3*h,h,f'{val(2)}−{val(-2)}'),
      ('inferior',f'La consigna de {m} se ha fijado en {v(1)} con una tolerancia de ±{diff(2*h)}. ¿Cuál es el mínimo admitido?',x-h,x+3*h,x-2*h,f'{val(1)}−{fmt(2*h)}'),
      ('retorno',f'El último resultado de {m} es {v(-2)}, tras reducir la lectura anterior en {diff(3*h)}. ¿Cuál era el valor anterior?',x+h,x-h*5,x,f'{val(-2)}+{fmt(3*h)}'),
      ('media',f'En el registro de {m} tienes dos muestras con igual peso estadístico, {v(-1)} y {v(3)}. ¿Qué media indican?',x+h,x,x+2*h,f'({val(-1)}+{val(3)})÷2'),
      ('escala',f'En la escala de {m} hay cuatro intervalos iguales de {v(-2)} a {v(2)}. ¿Cuánto representa un solo intervalo?',h,h*2,h*4,f'({val(2)}−{val(-2)})÷4'),
      ('desviacion',f'El objetivo de {m} era {v(0)}. Se anotó {v(-3)}. ¿Cuál es la desviación con signo si restas el objetivo a la lectura?',-3*h,3*h,-h,f'{val(-3)}−{val(0)}')
    ][y]
    second = [
      ('reconstruir',f'La media de tres datos de {m} es {v(0)}. Se leen {v(-3)} y {v(1)}. ¿Qué valor borró la mancha de harina?',x+2*h,x-h,x+3*h,f'3×{val(0)}−{val(-3)}−{val(1)}'),
      ('ponderar',f'Dos pruebas de {m} dieron {v(-2)} cada una y una dio {v(1)}. ¿Qué media resulta contando cada prueba una vez?',x-h,x,x+h,f'(2×{val(-2)}+{val(1)})÷3'),
      ('incertidumbre',f'Para «{m}» el límite superior es {v(3)}. El error posible es ±{diff(h)}. ¿Qué lectura máxima garantiza no pasarse incluso en el peor caso?',x+2*h,x+3*h,x+4*h,f'{val(3)}−{fmt(h)}'),
      ('saldo',f'En el control de {m} partes de {v(-1)}. Primero sumas {diff(3*h)} y después restas {diff(2*h)}. ¿En qué valor acabas?',x,x+h,x+2*h,f'{val(-1)}+{fmt(3*h)}−{fmt(2*h)}'),
      ('tercio',f'De {v(-1)} a {v(2)} se dieron tres pasos iguales en la prueba de {m}. ¿Qué lectura había justo tras el segundo paso?',x+h,x,x+2*h,f'{val(-1)}+2×({val(2)}−{val(-1)})÷3'),
      ('centro-corregido',f'Dos lecturas de {m} son {v(-2)} y {v(2)}. El equipo señala {diff(h)} por debajo del valor real. ¿Qué media corregida resulta?',x+h,x,x-h,f'({val(-2)}+{val(2)})÷2+{fmt(h)}'),
      ('diferencia-cambios',f'En «{m}», A pasa de {v(-2)} a {v(2)} y B de {v(0)} a {v(1)}. ¿En cuánto supera el aumento de A al de B?',3*h,h,5*h,f'({val(2)}−{val(-2)})−({val(1)}−{val(0)})'),
      ('intervalo-comun',f'Dos equipos admiten para «{m}» desde {v(-3)} hasta {v(2)} y desde {v(-1)} hasta {v(3)}. ¿Qué amplitud tiene la zona común?',3*h,6*h,4*h,f'{val(2)}−{val(-1)}'),
      ('descuento-error',f'El registro de {m} sube de {v(-3)} a {v(2)}. Solo la segunda lectura incluye un exceso de {diff(2*h)}. ¿Cuál fue el aumento real?',3*h,5*h,7*h,f'{val(2)}−{fmt(2*h)}−{val(-3)}'),
      ('mediana-par',f'Ordena estas cuatro lecturas de {m} y promedia las dos centrales para obtener la mediana. Se leen {series([3,-2,1,-1])}. ¿Qué resultado sale?',x,x+h*2,x-h,f'({val(-1)}+{val(1)})÷2'),
      ('pasos-restantes',f'En «{m}» empiezas en {v(-3)} y avanzas en saltos de {diff(h)} hasta {v(2)}. Ya diste dos. ¿Cuántos saltos faltan?',D(3),D(5),D(2),f'({val(2)}−{val(-3)})÷{fmt(h)}−2')
    ][k]
    return [result(*first,3.8,delta if y in (0,1,4,8,9) else u),
            result(*second,7.3,'saltos' if k==10 else delta if k in (6,7,8) else u)]

def records(a,b,n,kind):
    # La tabla forma parte del enunciado y se reproduce en el lector del juego.
    rng=random.Random(2318+n*4+kind)
    def val(c,k): return fmt(c.value+k*step(c.value))
    def V(c,k): return f'{val(c,k)} {c.unit}'
    def field(c): return f'{c.metric[0].upper()+c.metric[1:]} ({c.unit})'
    def table(labels,records):
        return dict(columns=labels,rows=[[label,*line] for label,line in zip(names,records)])
    def question(key,ask,cols,records,reason,weight):
        order=[0,1,2]
        rng.shuffle(order)
        lines=[records[t] for t in order]
        win=order.index(0)
        return make(['diagnosis','decision','decision'][kind],key,ask,
            [names[win]]+[name for i,name in enumerate(names) if i!=win],
            f'{names[win]} · {reason}',[a.ref,b.ref,'EXP' if kind else 'MET'],weight,
            data=table(cols,lines))
    names=rng.choice([['Luna','Sol','Nube'],['Rojo','Verde','Ocre'],['Olivo','Laurel','Pino'],
                      ['Lote A','Lote B','Lote C'],['Norte','Centro','Sur'],['Cobre','Plata','Oro']])
    if not kind:
        i=(n*3)%8
        title,criterion,rows,reason=[
            ('exceso',f'¿Qué lote rebasa el techo de {V(a,1)} al menos una vez?',[[0,2,1],[1,-1,0],[0,0,-1]],f'Hay una lectura de {V(a,2)}, superior al límite.'),
            ('tendencia','¿En qué serie desciende el dato en cada paso, sin empates?',[[2,1,-1],[2,0,1],[0,0,-1]],'Cada lectura es menor que la que la precede.'),
            ('salto-aislado','¿Qué serie sube de forma puntual y luego vuelve exactamente al nivel inicial?',[[0,3,0],[-1,0,1],[1,-1,1]],'Las dos lecturas de los extremos coinciden y la intermedia es mayor.'),
            ('repetibilidad','¿Qué lote tiene la peor repetibilidad según la distancia entre sus valores extremos?',[[2,-3,1],[1,1,0],[0,-1,2]],f'El rango es {val(a,2)} − {val(a,-3)} = {Vstep(a,5)}, el mayor de las tres series.'),
            ('fuera-banda',f'El intervalo admisible incluye {V(a,-1)} y {V(a,1)} y todo lo que hay entre ambos. ¿Qué serie falla por defecto y por exceso?',[[2,-2,0],[1,-2,1],[2,0,-1]],'Una lectura cae por debajo del mínimo y otra supera el máximo.'),
            ('deriva',f'Buscas una desviación sistemática por debajo de {V(a,0)}. ¿Qué registro queda por debajo en las tres lecturas?', [[-2,-1,-1],[-1,0,-2],[1,2,-1]],'Ninguna de sus tres lecturas llega al valor de referencia.'),
            ('cambio-signo',f'¿Qué serie cruza el objetivo de {V(a,0)} dos veces, pasando de debajo a encima y de nuevo a debajo?', [[-2,1,-1],[1,-1,1],[-1,-1,2]],'La segunda lectura es la única que supera el objetivo y las otras dos quedan por debajo.'),
            ('promedio-oculto',f'¿En qué serie la media coincide con {V(a,0)} aunque ninguna lectura coincide con ese objetivo?', [[-1,-1,2],[-1,0,1],[-2,1,2]],'Dos desvíos de un paso por debajo se compensan con otro de dos pasos por encima.')
        ][i]
        return question(title,f'Control de {a.metric} en {a.unit}. Hay tres observaciones sucesivas por lote. {criterion}',
            ['Serie','Inicio','Mitad','Final'],[[val(a,i) for i in r] for r in rows],reason,5+i/3)
    if kind==1:
        i=(n*7)%6
        title,criterion,rows,reason=[
            ('maximos',f'El encargo admite como máximo {V(a,0)} en «{a.metric}» y {V(b,0)} en «{b.metric}». ¿Qué propuesta respeta ambos límites?', [[-1,0],[1,-2],[-2,1]],'Los dos valores quedan en el límite o por debajo de él.'),
            ('minimo-coste',f'Exiges como mínimo {V(a,0)} en «{a.metric}». Entre los lotes que lo cumplen, ¿cuál minimiza el valor de «{b.metric}»?',[[1,0],[2,2],[-1,-2]],'El menor valor de la última columna incumple el mínimo de la primera. Entre los admisibles gana el intermedio.'),
            ('par-exacto',f'El patrón fija {V(a,0)} para «{a.metric}» y {V(b,0)} para «{b.metric}». ¿Qué lote conserva la primera referencia y solo eleva la segunda?',[[0,1],[0,-1],[1,1]],'La primera variable queda igual y la segunda aumenta.'),
            ('minimos',f'Il Professore exige al menos {V(a,0)} en «{a.metric}» y un valor estrictamente superior a {V(b,0)} en «{b.metric}». ¿Qué lote pasa?', [[0,1],[2,0],[-1,2]],'La primera condición admite igualdad. La segunda exige superar la referencia.'),
            ('objetivo-cercano',f'Solo se permite hasta {V(b,0)} en «{b.metric}». Entre las propuestas viables, ¿cuál acerca más «{a.metric}» a {V(a,0)}?', [[1,-1],[0,1],[-2,0]],'El valor exacto supera el tope de la segunda columna de medidas. El elegido queda a un solo paso del objetivo.'),
            ('cruce',f'Frente a un patrón de {V(a,0)} en «{a.metric}» y {V(b,0)} en «{b.metric}», ¿qué alternativa reduce la primera medida y aumenta la segunda?', [[-1,1],[1,-1],[-2,0]],'Las dos medidas cambian a la vez en los sentidos pedidos.')
        ][i]
        return question(title,criterion,['Lote',field(a),field(b)],[[val(a,k),val(b,h)] for k,h in rows],reason,7.7)
    i=(n+n//5)%5
    title,criterion,rows,reason=[
        ('consistencia',f'Acepta solo pares de {a.metric} con media de {V(a,0)}. ¿Cuál cumple y presenta la menor distancia entre sus lecturas?', [[-1,1],[-2,2],[1,1]],'Las dos lecturas están a un paso del objetivo y se compensan. El par constante supera la media pedida.'),
        ('robustez',f'Cada lectura de {a.metric} puede desviarse en ±{Vstep(a)}. ¿Qué pareja garantiza mantenerse entre {V(a,-2)} y {V(a,2)}, incluidos los extremos?', [[-1,1],[-2,0],[0,2]],'Las dos lecturas dejan un paso de margen a cada lado, incluso con el error de medida.'),
        ('acercamiento',f'El objetivo de {a.metric} es {V(a,0)}. ¿Qué pareja reduce a la mitad la distancia al objetivo sin cambiar de lado?', [[-2,-1],[2,-1],[3,1]],'La distancia pasa de dos pasos a uno y las dos lecturas quedan por debajo.'),
        ('doble-condicion',f'En «{a.metric}» se pide terminar por encima de {V(a,0)} sin superar una subida de {Vstep(a)} respecto al inicio. ¿Qué plan vale?',[[0,1],[-1,2],[-1,0]],'La subida es de un paso y el final supera la referencia.'),
        ('descenso',f'Para «{a.metric}» se exige un descenso mínimo de {Vstep(a,2)} sin terminar por debajo de {V(a,0)}. ¿Qué intervención sirve?',[[2,0],[2,1],[1,-2]],'La diferencia alcanza exactamente el descenso exigido y se respeta el mínimo final.')
    ][i]
    return question(title,criterion,['Prueba',f'Antes ({a.unit})',f'Después ({a.unit})'],[[val(a,k),val(a,h)] for k,h in rows],reason,9)

def Vstep(c,k=1):
    unit='puntos porcentuales' if c.unit=='%' else c.unit
    return f'{fmt(step(c.value)*k)} {unit}'


def save(name, value):
    path=OUT / name
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n',encoding='utf8')

def interleave(pattern,matrix,rng,m):
    # Separar preguntas del mismo caso y evitar tablas o tareas idénticas seguidas.
    # El último turno de cada examen resuelve una situación propia de la historia.
    def at(pair): return matrix[pair[0]][pair[1]]
    for _ in range(500):
        line=[]
        for turn in (0,1):
            order=list(range(4 if m==5 and turn else 5))
            rng.shuffle(order)
            if len(order)==4: order.append(4)
            line.extend((j,pattern[j][turn]) for j in order)
        if m==0 and at(line[0])['skill']!='identificar': continue
        if any(a[0]==b[0] or at(a)['skill']==at(b)['skill'] or
               ('data' in at(a) and 'data' in at(b)) for a,b in zip(line,line[1:])): continue
        return line
    raise ValueError(f'No se pudo intercalar la misión {m+1}')

def compile_book():
    worlds=notebook()
    assert len(worlds)==10
    for w,world in enumerate(worlds):
        wid=world['id']=f'W{w+1:02}'
        bank=[]
        assert len(world['chapters'])==5
        for c,ch in enumerate(world['chapters']):
            cid=ch['id']=wid+f'-C{c+1:02}'
            ch['resolution']=FINALS[w*5+c][-1]
            ch['missions']=[]
            cases=ch.pop('entries')
            assert len(cases)==5
            matrix=[]
            for j,a in enumerate(cases):
                n=25*w+5*c+j
                qs=dossier(cases,j,n)+calculations(a,n)
                qs += [records(a,cases[(j+1)%5],n,k) for k in (0,1)]
                qs += [supplement(cases,j,n)]
                qs += [special(10*w+2*c+j) if j<2 else records(a,a,n,2)]
                for q in qs:
                    q['objectiveId']=f'{cid}-T{j+1}-'+q['skill']
                matrix.append(qs)
            # Dos desafíos de cada mesa por misión. Los controles se intercalan
            # para espaciar las pistas, con una prueba de síntesis al final.
            # Índices por caso. 0–5 conceptos y práctica, 6–7 cálculo, 8–9
            # tablas, 10 síntesis o desenlace, 11 encargo o decisión de dos lecturas.
            schedule=[
              [(0,5),(1,0),(0,6),(5,0),(2,0)],
              [(3,6),(5,2),(1,2),(3,6),(1,8)],
              [(2,8),(6,3),(5,4),(8,1),(3,5)],
              [(1,4),(4,8),(7,3),(10,9),(9,6)],
              [(7,10),(9,7),(11,8),(2,7),(4,11)],
              [(11,9),(10,11),(9,10),(4,11),(7,10)]]
            names=['Las primeras pistas','Manos a la masa','El parte de incidencias','El banco de pruebas','Cruce de pistas','La prueba del capítulo']
            if c==4: names[-1]='El desafío del sello'
            for m,pattern in enumerate(schedule):
                mid=cid+f'-M{m+1:02}'
                mission=dict(id=mid,title=names[m],exam=m==5)
                rng=random.Random((w*5+c)*23+m)
                line=interleave(pattern,matrix,rng,m)
                pos=[0,1,2]*3+[(w+c*6+m)%3]
                rng.shuffle(pos)
                for k,((j,t),p) in enumerate(zip(line,pos)):
                    q=matrix[j][t]
                    qid=f'AC-{mid}-Q{k+1:02}'
                    assert 'id' not in q
                    opt=q['options']
                    right=opt.pop(0)
                    rng.shuffle(opt)
                    opt.insert(p,right)
                    q.update(id=qid,worldId=wid,chapterId=cid,missionId=mid,type="multiple_choice",
                             correctIndex=p,reviewStatus='draft')
                    q['weight']+=rng.random()*.55
                    bank.append(q)
                ch['missions'].append(mission)
        # Escala relativa del currículo con cuotas editoriales por mundo.
        levels=[i+1 for i,k in enumerate(QUOTAS[w]) for _ in range(k)]
        for q,level in zip(sorted(bank,key=lambda q:q['weight']),levels,strict=True):
            del q['weight']
            q['difficulty']=level
        save('worlds/'+wid+'.json',bank)
    save('manifest.json',dict(version=2,worlds=worlds))

if __name__=='__main__': compile_book()
