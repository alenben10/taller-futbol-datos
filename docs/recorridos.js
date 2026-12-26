// Recorridos de Python con datos de práctica. Cada paso enlaza un dibujo con
// su línea del programa. Los patrones y números provienen de opciones cerradas.
window.recorridos = (() => {
  const catalogo = [];
  function recorrido(sesion, titulo, pregunta, opciones, crear) {
    catalogo.push({sesion, titulo, pregunta, opciones, crear});
  }
  const suma = valores => valores.reduce((a,b) => a+b, 0);
  const redondear = n => Math.round(n * 100) / 100;
  const serie = (n, fn) => Array.from({length:n}, (_,i) => fn(i)).join('');
  const caja = (nombre, valor, activa = false) =>
    `<div class="rv-caja ${activa?'rv-clave':''}"><small>${nombre}</small><b>${valor}</b></div>`;
  const fila = (...celdas) => `<div class="rv-fila">${celdas.join('')}</div>`;
  const flecha = '<span class="rv-flecha">→</span>';
  const salida = valor => `<div class="rv-salida">Pantalla <samp>${valor}</samp></div>`;
  const pelota = '<img src="balon.svg" width="22" height="22" alt="">';
  const pelotas = n => `<div class="rv-balones" aria-hidden="true">${pelota.repeat(n) || '—'}</div>`;
  const tabla = (titulos, filas, resaltar = () => '') =>
    `<table><thead><tr>${titulos.map(t=>`<th>${t}</th>`).join('')}</tr></thead>
      <tbody>${filas.map((f,i)=>`<tr class="${resaltar(i)}">${f.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const grafico = (alto, etiqueta, cuerpo) =>
    `<svg class="rv-svg" viewBox="0 0 340 ${alto}" role="img" aria-label="${etiqueta}">${cuerpo}</svg>`;
  const texto = (x,y,t,ancla='middle') =>
    `<text x="${x}" y="${y}" text-anchor="${ancla}">${t}</text>`;

  // La línea activa usa la numeración que se ve junto al código, desde el 1.
  function montar(destino, leccion) {
    const {titulo,pregunta,opciones,crear} = leccion;
    destino.innerHTML = `<div class="rv">
      <h3>${titulo}</h3><p>${pregunta}</p>
      <div class="rv-opciones" role="group" aria-label="Elige los datos del ejemplo"></div>
      <div class="rv-vista">
        <div class="rv-dibujo"></div>
        <div class="rv-linea"><span></span><code></code></div>
      </div>
      <p class="rv-nota" aria-live="polite" aria-atomic="true"></p>
      <div class="rv-controles">
        <button type="button" aria-label="Paso anterior">←</button>
        <span></span>
        <button type="button">Siguiente →</button>
      </div>
      <details><summary>Ver el programa completo</summary><pre></pre></details>
    </div>`;
    const buscar = s => destino.querySelector(s);
    const [atras, contador, siguiente] = buscar('.rv-controles').children;
    let opcion = 0, paso = 0;
    function pintar() {
      const {codigo,pasos} = crear(opcion);
      const [linea,nota,dibujo] = pasos[paso];
      buscar('.rv-dibujo').innerHTML = dibujo;
      buscar('.rv-linea span').textContent = linea;
      buscar('.rv-linea code').textContent = codigo[linea-1].trim();
      buscar('.rv-nota').textContent = nota;
      contador.textContent = `Paso ${paso+1} de ${pasos.length}`;
      atras.disabled = paso === 0;
      siguiente.textContent = paso === pasos.length-1 ? 'Repetir ↺' : 'Siguiente →';
      buscar('pre').replaceChildren(...codigo.map((c,i) => {
        const renglon = document.createElement('span');
        renglon.textContent = c + '\n';
        if (i+1 === linea) renglon.className = 'rv-actual';
        return renglon;
      }));
      destino.querySelectorAll('.rv-opciones button').forEach((b,i)=>b.setAttribute('aria-pressed', i===opcion));
      siguiente.onclick = () => { paso = (paso + 1) % pasos.length; pintar(); };
    }
    opciones.forEach((nombre,i)=>{
      const boton = document.createElement('button');
      boton.type = 'button';
      boton.textContent = nombre;
      // Conserva el paso para comparar cómo cambia la misma operación.
      boton.onclick = () => { opcion = i; pintar(); };
      buscar('.rv-opciones').append(boton);
    });
    atras.onclick = () => { if (paso) paso--; pintar(); };
    pintar();
  }

  recorrido(0,'Un gol, línea por línea','Elige cuántos goles lleva tu equipo. Avanza para ver qué guarda Python y qué sale en la pantalla.',
    ['0 goles','1 gol','3 goles'],i=>{
      const g = [0,1,3][i];
      const memoria = n => caja('goles',n + pelotas(n),true);
      return {
        codigo:[`goles = ${g}`,'goles = goles + 1','print(goles)'],
        pasos:[
          [1,`Con el signo = asignas el valor ${g} a la variable goles.`,fila(memoria(g))],
          [2,`¡Gol! Suma 1 al valor anterior, ${g}. Ahora goles vale ${g+1}.`,fila(caja('Antes',g),'+ 1',flecha,memoria(g+1))],
          [3,`La instrucción print muestra ${g+1}. La variable conserva ese valor.`,fila(memoria(g+1),flecha,caja('Pantalla',g+1))]
        ]
      };
    });

  recorrido(1,'Reparte los goles por igual','¿Qué significa el promedio? Mira cómo se reparten los goles entre tres partidos.',
    ['3, 0 y 0','2, 3 y 1','4, 1 y 4'],i=>{
      const goles = [[3,0,0],[2,3,1],[4,1,4]][i], total = suma(goles), media = total/3;
      const partidos = datos => fila(...datos.map((g,j)=>caja('P'+(j+1),g+pelotas(g))));
      return {
        codigo:[`goles = [${goles.join(', ')}]`,'total = sum(goles)','cantidad = len(goles)','print(total / cantidad)'],
        pasos:[
          [1,'Una lista guarda varios valores en orden. Cada casilla representa un partido.',partidos(goles)],
          [2,`sum junta todos los goles. ${goles.join(' + ')} da ${total}.`,fila(caja('total',total+pelotas(total),true))],
          [3,'len cuenta los partidos. Incluso si hubo cero goles, ese partido cuenta.',partidos(goles)+salidaMemoria('cantidad',3)],
          [4,`${total} goles entre 3 partidos dan ${media} por partido. Solo los repartimos para entender el promedio.`,partidos([media,media,media])+salida(media+'.0')]
        ]
      };
    });
  function salidaMemoria(nombre,valor) {
    return `<div class="rv-memoria">${nombre} = <b>${valor}</b></div>`;
  }

  recorrido(2,'Cómo funciona un bucle for','Elige el orden de los resultados. ¿Cambiará el total si la victoria llega al final?',
    ['3, 1, 0','1, 0, 3','0, 3, 1'],i=>{
      const puntos = [[3,1,0],[1,0,3],[0,3,1]][i];
      const pista = (j,total) => fila(...puntos.map((n,k)=>caja('P'+(k+1),n,k===j)))+salidaMemoria('total',total);
      const pasos = [[1,'Antes de empezar, el total vale cero. Cada partido aportará 3, 1 o 0 puntos.',pista(-1,0)]];
      let total = 0;
      puntos.forEach((n,j)=>{
        pasos.push([2,`Vuelta ${j+1}. La variable p toma el valor ${n}. Todavía llevas ${total} puntos.`,pista(j,total)]);
        pasos.push([3,`La línea con sangría está dentro del bucle. Suma ${total} + ${n} y guarda ${total+n}.`,pista(j,total+n)]);
        total+=n;
      });
      pasos.push([4,'El orden cambia, pero siempre sumas 4 puntos. La línea print está fuera del bucle y solo se ejecuta una vez.',pista(-1,total)+salida(total)]);
      return {codigo:['total = 0',`for p in [${puntos.join(', ')}]:`,'    total = total + p','print(total)'],pasos};
    });

  recorrido(3,'Una pregunta para cada fila','Elige un mínimo. ¿Qué partidos conservará pandas al filtrar la tabla?',
    ['1 gol o más','2 o más','3 o más'],i=>{
      const minimo = i+1, goles = [1,3,0,2], pasan = goles.filter(g=>g>=minimo);
      const vistos = prueba => tabla(prueba?['Partido','Goles','¿Pasa?']:['Partido','Goles'],
        goles.map((g,j)=>prueba?[j+1,g,g>=minimo?'✓ Sí':'× No']:[j+1,g]),j=>prueba&&goles[j]>=minimo?'rv-si':'');
      return {
        codigo:['import pandas as pd','df = pd.DataFrame({"goles": [1, 3, 0, 2]})',`pasa = df["goles"] >= ${minimo}`,'elegidos = df[pasa]','print(len(elegidos))'],
        pasos:[
          [2,'Una tabla guarda un partido por fila. Aquí inventamos cuatro para practicar.',vistos(false)],
          [3,`Python pregunta si cada valor es mayor o igual que ${minimo}. Responde True (sí) o False (no).`,vistos(true)],
          [4,`df[pasa] conserva las filas con sí. Los goles que quedan son ${pasan.join(' y ')}.`,tabla(['Partido','Goles'],goles.map((g,j)=>[j+1,g]).filter(f=>f[1]>=minimo),()=>'rv-si')],
          [5,`len cuenta las filas que pasaron el filtro. Quedan ${pasan.length} de 4.`,vistos(true)+salida(pasan.length)]
        ]
      };
    });

  recorrido(4,'Pon a prueba un pronóstico','Prueba una regla que siempre dice lo mismo. L significa local, E empate y V visita.',
    ['Siempre L','Siempre E','Siempre V'],i=>{
      const apuesta = 'LEV'[i], reales = 'LVELLE', n = [...reales].filter(r=>r===apuesta).length;
      const tira = comprobar => fila(...[...reales].map(r=>caja(comprobar?(r===apuesta?'✓':'×'):'Real',r,comprobar&&r===apuesta)));
      return {
        codigo:['reales = "LVELLE"',`regla = "${apuesta}"`,'aciertos = reales.count(regla)','print(round(aciertos / len(reales) * 100, 1))'],
        pasos:[
          [1,'Estas seis letras guardan los resultados reales de una liga de ejemplo.',tira(false)],
          [2,`Con esta regla pronosticas ${apuesta} en los seis partidos. Esta es la marca que intentaremos superar.`,tira(false)+salidaMemoria('regla',apuesta)],
          [3,`count cuenta cuántas veces apareció ${apuesta}. Tu regla acertó ${n} veces.`,tira(true)],
          [4,`Divide ${n} aciertos entre 6 partidos y multiplica por 100. La exactitud es ${(100*n/6).toFixed(1)} %. Prueba otra regla.`,tira(true)+salida((100*n/6).toFixed(1))]
        ]
      };
    });

  recorrido(5,'Cómo se actualiza el puntaje Elo','El rival tiene 1600 puntos y tú tienes 1400. Elige cómo terminó el partido en cancha neutral.',
    ['Ganaste','Empataste','Perdiste'],i=>{
      const real = [1,0.5,0][i], esperado = 1/(1+10**0.5);
      const cambio = Math.round(30*(real-esperado));
      const balance = d => grafico(126, `Tu puntaje es ${1400+d} y el del rival es ${1600-d}.`,
        texto(10,18,'Tú','start')+texto(330,18,'Rival','end')+
        [1400+d,1600-d].map((v,j)=>{
          const x = j?252:88, h = (v-1300)*.19;
          return `<rect x="${x-42}" y="${112-h}" width="84" height="${h}" rx="6" fill="${j?'#e6a539':'#21986c'}"/>
            ${texto(x,104-h,v)}`;
        }).join('')+`<path d="M15 112H325" class="rv-eje"/>`+
        (d ? texto(170,56,Math.abs(d)+' puntos')+`<path d="${d>0?'M201 72H139l10-9m-10 9 10 9':'M139 72H201l-10-9m10 9-10 9'}" class="rv-trazo"/>` : ''));
      const termometro = (etiqueta,n)=>`<div class="rv-meter"><span>${etiqueta}</span><i><b style="width:${n*100}%"></b></i>${redondear(n)}</div>`;
      return {
        codigo:['yo, rival = 1400, 1600','esperado = 1 / (1 + 10 ** ((rival - yo) / 400))',`real = ${real}`,'cambio = round(30 * (real - esperado))','print(yo + cambio, rival - cambio)'],
        pasos:[
          [1,'Elo resume la fuerza de cada equipo en un número. El rival parte con 200 puntos más.',balance(0)],
          [2,'Antes de jugar, Elo espera que te lleves 0.24 de un punto. Una victoria vale 1 y un empate 0.5.',termometro('Esperado',esperado)],
          [3,`El resultado vale ${real}. Te fue ${real>esperado?'mejor':'peor'} de lo que esperaba el modelo.`,termometro('Esperado',esperado)+termometro('Real',real)],
          [4,`Multiplica la diferencia por 30 y redondea el cambio. ${cambio>0?'Ganas':'Pierdes'} ${Math.abs(cambio)} puntos Elo.`,fila(caja('Real',real),'−',caja('Esperado','0.24'),flecha,caja('Cambio ×30',cambio,true))],
          [5,`Ahora tienes ${1400+cambio}. El rival tiene ${1600-cambio}. Lo que gana uno lo entrega el otro. Estos números sirven para el siguiente partido.`,balance(cambio)+salida(`${1400+cambio} ${1600-cambio}`)]
        ]
      };
    });

  // Los tres conjuntos se generaron con el programa mostrado, incluida la semilla.
  const simulaciones = [
    '2001200001210101210010010120111000121000001123002200001110002101011120121000020122011010220000211011',
    '3231240102210111233110331111240231031103222122311213321214100221300305001011123131022234301211121011',
    '4142520422125312522324341311233422411363135103440450012204203253243022213223212335243641443323312141'
  ];
  recorrido(6,'De un promedio a cien partidos','Elige los goles esperados por partido. ¿Saldrá siempre el mismo marcador?',
    ['0.7 goles','1.5 goles','2.4 goles'],i=>{
      const tasa = [0.7,1.5,2.4][i], datos = [...simulaciones[i]].map(Number);
      const frecuencias = Array.from({length:7},(_,j)=>datos.filter(n=>n===j).length);
      const histograma = marcar => grafico(157, frecuencias.map((v,j)=>`${j} goles en ${v} partidos`).join('. '),
        frecuencias.map((n,j)=>{
          const x = 31+46*j, h = n*1.84;
          return `<rect x="${x-15}" y="${114-h}" width="30" height="${h}" rx="4" fill="${marcar&&j>=2?'#169867':'#87a5bf'}"/>
            ${texto(x,107-h,n)}${texto(x,131,j)}`;
        }).join('') + '<path class="rv-eje" d="M8 114H333"/>'+texto(170,153,'Goles en un partido'));
      const dos = suma(frecuencias.slice(2));
      return {
        codigo:['import numpy as np',`media = ${tasa}`,'azar = np.random.default_rng(7)','goles = azar.poisson(media, 100)','cuenta = np.bincount(goles, minlength=7)','print(sum(cuenta[2:]))'],
        pasos:[
          [2,`El modelo espera ${tasa} goles en promedio. La semilla 7 permite repetir exactamente la misma simulación.`,fila(caja('Media',tasa),flecha,caja('Partidos',100,true))],
          [4,'Poisson sortea cantidades enteras de goles a partir del promedio. Aquí ves los primeros cinco partidos simulados.',fila(...datos.slice(0,5).map((n,j)=>caja('P'+(j+1),n)))],
          [5,`Cada barra cuenta los partidos con esa cantidad de goles. Por ejemplo, hubo ${frecuencias[0]} partidos sin goles.`,histograma(false)],
          [6,`Suma desde la barra del 2 hasta el final. En ${dos} de 100 partidos hubo al menos dos goles. Cambia la media y compara.`,histograma(true)+salida(dos)]
        ]
      };
    });

  // Árbol de profundidad 1. Las ventajas están ordenadas. Cada posible
  // corte se evalúa con el mismo criterio de Gini que en el ejemplo de Python.
  const ventajas = [-150,-90,-30,30,90,150];
  const historias = ['VVLLLL','VVVLLL','VVVVLL'];
  function entrenar(i) {
    const etiquetas = historias[i];
    function grupo(letras) {
      const p = [...letras].filter(letra=>letra==='V').length / letras.length;
      return {peso:letras.length * 2*p*(1-p), clase:p>0.5?'V':'L'};
    }
    const opciones = ventajas.slice(1).map((v,j)=>{
      const izq = grupo(etiquetas.slice(0,j+1)), der = grupo(etiquetas.slice(j+1));
      const corte = (ventajas[j]+v)/2;
      return {corte, mezcla:(izq.peso+der.peso)/etiquetas.length,
        predecir:x=>x<=corte?izq.clase:der.clase};
    });
    const mejor = opciones.reduce((a,b)=>a.mezcla<=b.mezcla?a:b);
    return {etiquetas,opciones,...mejor};
  }
  function compararCortes(opciones) {
    return grafico(139, opciones.map(o=>`Corte en ${o.corte}, mezcla ${redondear(o.mezcla)}`).join('. '),texto(170,15,'Mezcla de resultados')+
      opciones.map(({corte,mezcla},j)=>{
        const x = 38+66*j, h = mezcla*165;
        return `<rect x="${x-20}" y="${92-h}" width="40" height="${Math.max(3,h)}" rx="3" fill="${mezcla?'#87a5bf':'#169867'}"/>
          ${texto(x,85-h,mezcla?redondear(mezcla):'✓ 0')}${texto(x,111,corte)}`;
      }).join('')+texto(170,136,'Posibles cortes de Elo'));
  }
  function muestras(i,mostrarCorte) {
    const {etiquetas,corte} = entrenar(i);
    const x = v => 170+v*.9;
    return grafico(115, ventajas.map((v,j)=>`Ventaja ${v}, ganó ${etiquetas[j]==='L'?'el local':'la visita'}`).join('. '), texto(170,15,'Ventaja Elo del local')+
      '<path class="rv-eje" d="M12 72H328"/>'+
      ventajas.map((v,j)=>`<circle cx="${x(v)}" cy="50" r="16" fill="${etiquetas[j]==='V'?'#376799':'#08774e'}"/>
        <text x="${x(v)}" y="55" text-anchor="middle" style="fill:white">${etiquetas[j]}</text>${texto(x(v),90,v)}`).join('')+
      (mostrarCorte?`<path stroke-dasharray="4 3" class="rv-trazo" d="M${x(corte)} 24V94"/>${texto(x(corte),111,'Corte en '+corte)}`:''));
  }
  function arbol(corte,x) {
    const local = x>corte;
    return grafico(155, `La ventaja es ${x}. El corte está en ${corte}. El árbol elige ${local?'al local':'a la visita'}.`, texto(170,16,`Partido nuevo · ventaja ${x}`)+
      `<rect x="76" y="28" width="188" height="34" class="rv-nodo" rx="10"/>${texto(170,50,`¿Ventaja > ${corte}?`)}`+
      ['Visita','Local'].map((t,j)=>{
        const activo = Boolean(j)===local, cx = j?257:83;
        return `<path d="M170 62V76H${cx}V110" class="${activo?'rv-trazo':'rv-eje'}"/>${texto(cx+(j?-23:23),97,j?'Sí':'No')}
          <rect x="${cx-55}" y="110" width="110" height="36" rx="10" class="rv-nodo ${activo?'rv-elegido':''}"/>
          ${texto(cx,133,(activo?'✓ ':'')+t)}`;
      }).join(''));
  }
  const entrenarPython = i => [
    'from sklearn.tree import DecisionTreeClassifier',
    'X = [[-150], [-90], [-30], [30], [90], [150]]',
    `y = list("${historias[i]}")`,
    'arbol = DecisionTreeClassifier(max_depth=1, random_state=7)',
    'arbol.fit(X, y)'
  ];
  recorrido(7,'Entrena un árbol de decisión','Usamos seis partidos sin empates. V indica que ganó la visita y L que ganó el local. ¿Cambiará el pronóstico si cambian los resultados?',
    ['2 victorias V','3 victorias V','4 victorias V'],i=>{
      const {corte,predecir,opciones} = entrenar(i);
      const prueba = [-120,-20,15,120], reales = 'VVLL';
      const resultados = prueba.map(predecir);
      const aciertos = resultados.filter((r,j)=>r===reales[j]).length;
      return {
        codigo:[...entrenarPython(i),'print(arbol.predict([[15]])[0])',
          'nuevos = [[-120], [-20], [15], [120]]','print(arbol.score(nuevos, list("VVLL")))'],
        pasos:[
          [3,'X guarda una pista de cada partido, la ventaja Elo del local. La letra de cada círculo es la respuesta que le damos para aprender.',muestras(i,false)],
          [5,'El árbol prueba cinco cortes entre los seis partidos. Una barra alta significa que se mezclan victorias locales y visitantes. Busca la barra más baja.',compararCortes(opciones)],
          [5,`Con fit entrenas el árbol. El corte en ${corte} deja todas las victorias de la visita a la izquierda y las del local a la derecha.`,muestras(i,true)],
          [6,`predict usa el corte con un partido nuevo. Como 15 ${15>corte?'supera':'no supera'} ${corte}, elige ${predecir(15)==='L'?'al local':'a la visita'}.`,arbol(corte,15)],
          [8,`Con score mides los aciertos en cuatro partidos que reservaste para la prueba. El árbol acertó ${aciertos} de 4. ¿Qué pasa si cambias las victorias de la visita?`,tabla(['Elo','Predijo','Real','¿Acertó?'],prueba.map((x,j)=>[x,resultados[j],reales[j],resultados[j]===reales[j]?'✓':'×']),j=>resultados[j]===reales[j]?'rv-si':'')+salida(aciertos===4?'1.0':aciertos/4)]
        ]
      };
    });

  recorrido(8,'Ajusta una recta a cuatro puntos','Cada punto es un partido. Cambia las amarillas del último partido. ¿Cuánto cambia la estimación para 18 faltas?',
    ['2 amarillas','4 amarillas','6 amarillas'],i=>{
      const x = [5,10,15,20], y = [1,2,3,2+2*i];
      const mediaX = suma(x)/4, mediaY = suma(y)/4;
      const m = suma(x.map((n,j)=>(n-mediaX)*(y[j]-mediaY)))/suma(x.map(n=>(n-mediaX)**2));
      const b = mediaY-m*mediaX, estimar = n => m*n+b;
      const px = n => 33+n*13.5, py = n => 159-n*20;
      function recta(paso) {
        return grafico(205, x.map((v,j)=>`${v} faltas y ${y[j]} tarjetas`).join('. '),
          texto(16,13,'Amarillas','start')+
          serie(4,j=>texto(18,164-j*40,j*2)+`<path class="rv-eje" opacity=".4" d="M33 ${py(j*2)}H320"/>`)+
          serie(5,j=>texto(px(j*5),178,j*5))+texto(170,201,'Faltas')+
          (paso>=1?`<path class="rv-trazo" d="M${px(4)} ${py(estimar(4))}L${px(21)} ${py(estimar(21))}"/>`:'')+
          x.map((n,j)=>`${paso>=1?`<path class="rv-error" d="M${px(n)} ${py(y[j])}V${py(estimar(n))}"/>`:''}
            <circle cx="${px(n)}" cy="${py(y[j])}" r="6" fill="${j===3?'#d86b1d':'#427eb8'}"/>`).join('')+
          (paso===2?`<path class="rv-eje" stroke-dasharray="4 3" d="M${px(18)} 159V${py(estimar(18))}H33"/>
            <circle cx="${px(18)}" cy="${py(estimar(18))}" r="7" class="rv-elegido"/>
            ${texto(40,py(estimar(18))-8,redondear(estimar(18)),'start')}`:''));
      }
      return {
        codigo:['import numpy as np','faltas = [5, 10, 15, 20]',`amarillas = [${y.join(', ')}]`,'m, b = np.polyfit(faltas, amarillas, 1)','print(round(m * 18 + b, 2))'],
        pasos:[
          [3,`El punto naranja representa 20 faltas y ${y[3]} amarillas. Los otros tres partidos no cambian.`,recta(0)],
          [4,`polyfit busca la recta con la menor suma de errores al cuadrado. ${i===1?'Esta vez toca los cuatro puntos.':'Cada trazo rojo mide cuánto se alejó de un punto.'} Por cada falta extra estima ${redondear(m)} amarillas más.`,recta(1)],
          [5,`Con 18 faltas, la recta estima ${redondear(estimar(18))} amarillas en promedio. Un partido real solo puede tener un número entero de tarjetas.`,recta(2)+salida(redondear(estimar(18)))]
        ]
      };
    });

  recorrido(9,'Del selector al pronóstico','La app usa el árbol de la sesión 7, entrenado con tres victorias de cada lado. Elige al local. La visita tiene 1500 puntos.',
    ['Sol','Mar','Rayo'],i=>{
      const equipo = ['Sol','Mar','Rayo'][i], fuerza = [1450,1500,1600][i];
      const ventaja = fuerza-1500, {corte,predecir} = entrenar(1);
      const resultado = predecir(ventaja);
      return {
        codigo:[...entrenarPython(1),'elo = {"Sol": 1450, "Mar": 1500, "Rayo": 1600}',`local = "${equipo}"`,
          'ventaja = elo[local] - 1500','pronostico = arbol.predict([[ventaja]])[0]','print(pronostico)'],
        pasos:[
          [7,`El selector entrega un texto. Python guarda el nombre ${equipo} en local.`,fila(caja('Selector',equipo+' ▾'),flecha,caja('local',equipo,true))],
          [8,`La app busca la fuerza de ${equipo}. Al restar 1500, la ventaja es ${ventaja}. Esa es la pista que necesita el árbol.`,fila(caja(equipo,fuerza),'−',caja('Visita',1500),flecha,caja('Ventaja',ventaja,true))],
          [9,`El árbol recibe un número y devuelve una letra. ${ventaja} ${ventaja>0?'supera':'no supera'} el corte en 0.`,arbol(corte,ventaja)],
          [10,`La app muestra ${resultado}, que significa que el árbol elige ${resultado==='L'?'al local':'a la visita'}. Cambia el selector para probar otra entrada.`,fila(caja('Entrada',equipo),flecha,caja('Modelo',resultado,true))+salida(resultado)]
        ]
      };
    });

  recorrido(10,'¿Qué devuelve una función?','Pronosticaste que el local ganaría 2 a 1. Elige el resultado real y sigue el camino hasta return.',
    ['2 a 1','3 a 1','1 a 1'],i=>{
      const a = [2,3,1][i], puntos = [3,1,0][i];
      const pregunta = i===0?'¿Es exacto?':'¿Ganó el local?';
      return {
        codigo:['def puntos(a, b):','    if (a, b) == (2, 1):','        return 3','    if a > b:','        return 1','    return 0',`print(puntos(${a}, 1))`],
        pasos:[
          [7,`Al llamar a puntos, el primer número entra en a y el segundo en b.`,fila(caja('a',a),caja('b',1),flecha,caja('Función','puntos',true))],
          [2,`El primer if compara los dos marcadores. ${i===0?'Son idénticos.':'Son diferentes, así que sigue buscando.'}`,fila(caja('Pronóstico','2 – 1'),i===0?'=':'≠',caja('Real',a+' – 1'))],
          [i===0?2:4,i===0?'Cuando la respuesta es sí, Python entra en la línea con sangría que sigue al if.':`La segunda pregunta comprueba si ganó el local. ${a} > 1 es ${a>1?'verdadero':'falso'}.`,fila(caja('Pregunta',pregunta),flecha,caja('Respuesta',i===2?'No':'Sí',true))],
          [[3,5,6][i],`La función devuelve ${puntos}. print muestra ese número. Cambia el resultado para comparar las tres salidas.`,fila(...[3,1,0].map((n,j)=>caja(['Exacto','Ganador','Fallo'][j],n,i===j)))+salida(puntos)]
        ]
      };
    });

  recorrido(11,'De muchos partidos a una tabla','Cada jugador tiene dos resultados. Cambia la última jugada de El Bot y reconstruye la clasificación.',
    ['Bot falla','Bot acierta','Bot exacto'],i=>{
      const p = [0,1,3][i], datos = [['Luz',3],['Bot',1],['Luz',0],['Bot',p]];
      const totales = [['Luz',3],['Bot',1+p]];
      const orden = [...totales].sort((a,b)=>b[1]-a[1]);
      return {
        codigo:['import pandas as pd',`datos = [("Luz", 3), ("Bot", 1), ("Luz", 0), ("Bot", ${p})]`,
          'df = pd.DataFrame(datos, columns=["nombre", "pts"])','total = df.groupby("nombre", sort=False)["pts"].sum()',
          'tabla = total.sort_values(ascending=False)','print(tabla.index[0])'],
        pasos:[
          [3,'Cada fila guarda el puntaje de un jugador en un partido. La última fila es la que puedes cambiar.',tabla(['Jugador','Puntos'],datos,j=>j===3?'rv-si':'')],
          [4,`groupby reúne las filas del mismo nombre y sum las suma. Luz tiene 3 y El Bot tiene ${1+p}.`,fila(caja('Luz','3 + 0'),flecha,caja('Total',3))+fila(caja('Bot',`1 + ${p}`),flecha,caja('Total',1+p,true))],
          [5,'sort_values con ascending=False pone arriba el número más grande.',tabla(['Puesto','Jugador','Puntos'],orden.map(([n,v],j)=>[j+1,n,v]),j=>j===0?'rv-si':'')],
          [6,`La posición 0 es la primera de la lista. Esta vez gana ${orden[0][0]}.`,tabla(['Jugador','Total'],orden,j=>j===0?'rv-si':'')+salida(orden[0][0])]
        ]
      };
    });

  recorrido(12,'Una persona, un solo puntaje','Ana envió dos respuestas al mismo partido. La última vale 3 puntos. ¿Y si escribió el apodo de otra manera?',
    ['ANA','·ana·','·Ana·'],i=>{
      const apodo = ['ANA',' ana ',' Ana '][i];
      const envios = (nombre,clave) => tabla(['Hora','Apodo','Pts'],[['10:00','Ana',1],['10:05',nombre.replaceAll(' ','·'),3]],j=>j===1&&clave?'rv-si':'');
      return {
        codigo:['import pandas as pd',`df = pd.DataFrame({"nombre": ["Ana", "${apodo}"], "pts": [1, 3]})`,
          'df["clave"] = df["nombre"].str.strip().str.lower()',
          'ultimos = df.drop_duplicates("clave", keep="last")','print(ultimos["pts"].sum())'],
        pasos:[
          [2,`Hay dos envíos en orden de llegada. Cada punto · representa un espacio. Si sumas las dos filas, contarías 4 puntos.`,envios(apodo,false)],
          [3,'strip quita espacios de los extremos y lower pasa las letras a minúsculas. Las dos claves quedan iguales.',fila(caja('Ana','ana',true),caja(apodo.replaceAll(' ','·'),'ana',true))],
          [4,'keep="last" elige la última fila de cada clave. Para un solo partido, basta con agrupar por apodo.',envios(apodo,true)],
          [5,'Ana recibe 3 puntos una sola vez. Si hubiera varios partidos, usaríamos también el identificador del partido.',tabla(['Hora','Clave','Pts'],[['10:05','ana',3]],()=>'rv-si')+salida(3)]
        ]
      };
    });
  return {catalogo,montar};
})();
