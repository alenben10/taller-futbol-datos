// Cada actividad tiene una pequeña escena, una explicación y su equivalente en Python.
// Los controles solo producen números o índices de opciones definidas aquí.
window.ejemplos = (() => {
  const actividades = [];
  function ejemplo(sesion, bloque, titulo, reto, controles, dibujar) {
    actividades.push({sesion, bloque, titulo, reto, controles, dibujar});
  }
  const rango = (nombre, valor, min, max, paso = 1) => ({nombre, valor, min, max, paso});
  const elegir = (nombre, opciones, valor = 0) => ({nombre, opciones, valor});
  const lista = (n, fn) => Array.from({length:n}, (_, i) => fn(i)).join('');
  const decimal = n => +n.toFixed(2);
  const porcentaje = n => decimal(100*n) + ' %';
  const ficha = (nombre, dato, activa = false) =>
    `<div class="ficha ${activa ? 'activa' : ''}"><small>${nombre}</small><strong>${dato}</strong></div>`;
  const barra = (nombre, n, max, valor = n) =>
    `<div class="medida"><span>${nombre}</span><div><i style="width:${100*n/max}%"></i></div><b>${valor}</b></div>`;
  const puntos = (n, total, tipo = '') =>
    `<div class="puntos ${tipo}" aria-hidden="true">${lista(total,i=>`<i class="${i<n?'lleno':''}"></i>`)}</div>`;
  const balon = '<img alt="" src="balon.svg" width="27" height="27">';
  const balones = n => `<div class="balones" aria-hidden="true">${balon.repeat(n)}</div>`;
  const camino = (a,b) => ficha('Entrada',a) + '→' + ficha('Salida',b,true);
  const camiseta = color => `<svg aria-hidden="true" viewBox="0 0 64 60" width="47" height="44" stroke="#163e36" stroke-width="2.4" stroke-linejoin="round">
    <path d="M23 5q9 8 18 0l12 4 9 14-12 7-3-5v30H17V25l-3 5-12-7 9-14Z" fill="${color}"/>
    <path d="M23 5q9 16 18 0M5 19l11 7m32 0 11-7" fill="none" stroke="#fffcf0"/>
    <path d="M24 34q8-2 16-14" stroke="#fffcf0" stroke-width="6"/></svg>`;
  const marcador = (a,b) => `<div class="cancha">
    <div>${camiseta('#e25a38')}Local</div><strong>${a} – ${b}</strong>
    <div>${camiseta('#3386bd')}Visita</div></div>`;
  const resultado = (a,b) => a>b ? 'Gana el local' : a===b ? 'Empate' : 'Gana la visita';
  const goles = [rango('Goles del local',2,0,5),rango('Goles de la visita',1,0,5)];

  function montar(sitio, a) {
    const enDialogo = sitio.closest('dialog');
    sitio.hidden = false;
    sitio.className = 'prueba';
    sitio.innerHTML = `<div class="prueba-top">${enDialogo ? `<p>${a.reto}</p>` : `<h3>${a.titulo}</h3>`}<button aria-label="Reiniciar ejemplo" title="Reiniciar"><svg class="icon" aria-hidden="true"><use href="#reiniciar"/></svg></button></div>
      ${enDialogo ? '' : `<p>${a.reto}</p>`}
      <div class="escena"></div>
      <div class="mandos"></div><p class="explica" aria-live="polite"></p>
      <details><summary>Ver en Python</summary><pre></pre></details>`;
    const valores = a.controles.map(c => c.valor);
    const mandos = sitio.querySelector('.mandos');
    function actualizar() {
      const [escena, texto, codigo] = a.dibujar(...valores);
      sitio.querySelector('.escena').innerHTML = escena;
      sitio.querySelector('.explica').textContent = texto;
      sitio.querySelector('pre').textContent = codigo;
      a.controles.forEach((c,i) => {
        const mando = mandos.children[i];
        if (c.opciones) {
          mando.querySelectorAll('button').forEach((b,j) => b.setAttribute('aria-pressed',valores[i] === j));
        } else {
          mando.querySelector('input').value = valores[i];
          mando.querySelector('b').textContent = valores[i];
        }
      });
    }
    sitio.querySelector('button').onclick = () => {
      a.controles.forEach((c,i) => valores[i] = c.valor);
      actualizar();
    };
    a.controles.forEach((c,i) => {
      const mando = document.createElement(c.opciones ? 'div' : 'label');
      if (c.opciones) {
        mando.setAttribute('role','group');
        mando.setAttribute('aria-label',c.nombre);
        c.opciones.forEach((nombre,j) => {
          const boton = document.createElement('button');
          boton.textContent = nombre;
          boton.onclick = () => { valores[i] = j; actualizar(); };
          mando.append(boton);
        });
      } else {
        mando.innerHTML = `<span>${c.nombre} <b aria-hidden="true"></b></span><input type="range" min="${c.min}" max="${c.max}" step="${c.paso}">`;
        mando.querySelector('input').oninput = e => { valores[i] = e.target.valueAsNumber; actualizar(); };
      }
      mandos.append(mando);
    });
    actualizar();
  }

  // 0 · Primeros pronósticos y primeras instrucciones.
  ejemplo(0,null,'¿Quién va ganando?','Cambia los goles del local o de la visita hasta que empaten.',goles,(a,b) => [
    marcador(a,b),
    `${a} a ${b}. ${resultado(a,b)}. ${a===b?'Los dos equipos tienen la misma cantidad de goles.':'El equipo con más goles va adelante.'}`,
    `local = ${a}\nvisita = ${b}\nprint(local, "a", visita)`
  ]);
  ejemplo(0,'bloque-1','La regla de la máquina','El local tiene 1500 puntos y recibe 100 por jugar en casa. Cambia la fuerza de la visita.',
    [rango('Fuerza de la visita',1550,1400,1800,10)],v => [
      barra('Local',1600,1800)+barra('Visita',v,1800),
      `Hay ${Math.abs(1600-v)} puntos de diferencia. ${Math.abs(1600-v)<=70?'Con 70 o menos, la máquina dice empate.':v>1600?'La máquina elige a la visita.':'La máquina elige al local.'}`,
      `local = 1500 + 100\nvisita = ${v}\nprint(local - visita)`
    ]);
  ejemplo(0,'bloque-2','Muestra un mensaje con print','Elige un mensaje para la tribuna.',
    [elegir('Mensaje',['¡Gol!','¡Vamos, Perú!','¡Ataja!'])],i => {
      const frase = ['¡Gol!','¡Vamos, Perú!','¡Ataja!'][i];
      return [balon+ficha('Pantalla',frase,true),`La instrucción print muestra el mensaje sin las comillas.`,`print("${frase}")`];
    });

  // 1 · Variables, listas y promedios.
  ejemplo(1,null,'Calcula los puntos de tu equipo','Cambia las victorias y los empates. ¿Cómo puedes sumar 10 puntos?',
    [rango('Victorias',2,0,4),rango('Empates',1,0,4)],(v,e) => [
      ficha('Victorias',v+' × 3')+'+'+ficha('Empates',e)+'='+ficha('Puntos',v*3+e,true),
      `Cada victoria vale 3 y cada empate vale 1. ${3*v+e===10?"¡Llegaste a 10 puntos!":"Tu equipo suma "+(v*3+e)+(v*3+e===1?" punto.":" puntos.")}`,
      `ganados = ${v}\nempatados = ${e}\npuntos = ganados * 3 + empatados\nprint(puntos)`
    ]);
  ejemplo(1,'b-caja','¿Cuánto vale la variable goles?','Empiezas con 2 goles. Asigna otro valor a goles y observa qué número queda.',
    [rango('Nuevo valor',3,0,6)],n => [
      balones(n)+ficha('goles',n,true),`${n===2?"El valor sigue siendo 2.":"El valor "+n+" reemplaza al 2. Solo queda el último valor que guardaste."}`,
      `goles = 2\ngoles = ${n}\nprint(goles)`
    ]);
  ejemplo(1,'b-lista','Busca un partido en la lista','El primer partido está en la posición 0. Busca el que tuvo cuatro goles.',
    [rango('Posición',0,0,3)],i => {
      const datos = [2,0,4,1];
      return [datos.map((g,j)=>ficha('Pos. '+j,g,j===i)).join(''),`En el partido ${i+1} hubo ${datos[i]} ${datos[i]===1?'gol':'goles'}. Lo encuentras con goles[${i}].`,`goles = [2, 0, 4, 1]\nprint(goles[${i}])`];
    });
  ejemplo(1,'b-promedio','¿Cuánto cambia el promedio?','En los dos primeros partidos hubo un gol. Cambia el tercero.',
    [rango('Goles del tercer partido',4,0,10)],n => [
      barra('Partido 1',1,10)+barra('Partido 2',1,10)+barra('Partido 3',n,10),
      `Reparte ${n+2} goles entre 3 partidos. El promedio es ${decimal((n+2)/3)}. Cambia el tercer resultado y compara.`,
      `goles = [1, 1, ${n}]\nprint(round(sum(goles) / len(goles), 2))`
    ]);

  // 2 · Decisiones, bucles y diccionarios.
  ejemplo(2,null,'¿Qué condición se cumple?','Prueba los tres resultados. ¿Qué comparación describe cada marcador?',goles,(a,b) => [
    ficha('Si es mayor',a+' > '+b,a>b)+ficha('Si es igual',a+' = '+b,a===b)+ficha('Si es menor',a+' < '+b,a<b),
    `${resultado(a,b)}. ${a>b?'Se cumple la primera condición.':a===b?'Se cumple la segunda condición.':'Ninguna de las dos primeras se cumple. Entra en else.'}`,
    `if ${a} > ${b}:\n    print("Local")\nelif ${a} == ${b}:\n    print("Empate")\nelse:\n    print("Visita")`
  ]);
  ejemplo(2,'bloque-4','Suma un partido a la vez','Avanza partido a partido. En cada vuelta, el bucle for suma los puntos del partido marcado.',
    [rango('Partidos recorridos',1,1,4)],n => {
      const pts = [3,1,0,3], suma = pts.slice(0,n).reduce((a,b)=>a+b);
      return [pts.map((p,i)=>ficha('P'+(i+1),i<n?'+'+p:'…',i===n-1)).join(''),
        `Vuelta ${n}. Tenías ${suma-pts[n-1]}, agregas ${pts[n-1]} y llevas ${suma} puntos.`,
        `total = 0\nfor puntos in [${pts.slice(0,n).join(', ')}]:\n    total = total + puntos\nprint(total)`];
    });
  ejemplo(2,'bloque-5','Busca por nombre','Elige un equipo. En un diccionario de Python, cada nombre es una clave.',
    [elegir('Equipo',['Rojo','Azul','Verde'])],i => {
      const k = ['Rojo','Azul','Verde'][i], v = [7,4,6][i];
      return [camino(k,v),`La clave "${k}" corresponde a ${v} puntos.`,`tabla = {"Rojo": 7, "Azul": 4, "Verde": 6}\nprint(tabla["${k}"])`];
    });

  // 3 · Tablas diminutas de práctica.
  const partidos = [0,3,1,2];
  ejemplo(3,null,'Filtra los partidos','Elige el mínimo de goles. Solo quedan encendidos los partidos que pasan el filtro.',
    [rango('Mínimo de goles',2,0,4)],n => [
      partidos.map((g,i)=>ficha('P'+(i+1),g,g>=n)).join(''),
      `${partidos.filter(g=>g>=n).length} de 4 partidos tienen al menos ${n} goles. >= incluye los que tienen justo ${n}.`,
      `import pandas as pd\ndf = pd.DataFrame({"goles": [0, 3, 1, 2]})\nprint(df[df["goles"] >= ${n}])`
    ]);
  ejemplo(3,'b-ordenar','Ordena sin perder los nombres','¿Qué partido queda primero al cambiar el orden?',
    [elegir('Orden',['Menos goles primero','Más goles primero'])],i => [
      partidos.map((g,j)=>[g,j+1]).sort(([a],[b])=>i?b-a:a-b).map(([g,j])=>barra('Partido '+j,g,3)).join(''),
      `El partido ${i?2:1} queda arriba con ${i?3:0} goles. Cada fila viaja completa.`,
      `import pandas as pd\ndf = pd.DataFrame({"goles": [0, 3, 1, 2]})\nprint(df.sort_values("goles", ascending=${i?'False':'True'}))`
    ]);
  ejemplo(3,'b-agrupar','Agrupa los goles por equipo','Los rojos hicieron 2 y 1 goles. Los azules hicieron 4 y 2. Elige cómo resumirlos.',
    [elegir('Cálculo',['Total','Promedio'])],i => [
      barra('Rojos',i?1.5:3,6)+barra('Azules',i?3:6,6),
      i?'Cada equipo jugó dos veces. Divide cada total entre 2. Salen 1.5 y 3.':'Suma dentro de cada grupo. Los rojos tienen 3 y los azules 6.',
      `import pandas as pd\ndf = pd.DataFrame({"equipo": ["R","R","A","A"],\n                   "goles": [2,1,4,2]})\nprint(df.groupby("equipo")["goles"].${i?'mean':'sum'}())`
    ]);

  // 4 · Frecuencias y resultados posibles.
  ejemplo(4,null,'¿Qué tan seguido gana el local?','Cada círculo es un partido. Marca cuántas veces ganó el equipo de casa.',
    [rango('Victorias en 10 partidos',6,0,10)],n => [
      puntos(n,10),`Ganó ${n} de 10. Si divides ${n} entre 10 obtienes ${n/10}, o sea ${n*10} %.`,`victorias = ${n}\nprint(victorias / 10 * 100)`
    ]);
  ejemplo(4,'b-moneda','Compara tres tandas de lanzamientos','Elige una tanda de diez lanzamientos. C significa cara y S significa sello.',
    [elegir('Tanda',['Tanda 1','Tanda 2','Tanda 3'])],i => {
      const tanda = ['CCSSCSCSCC','SSCCSSSSSC','CSCSSCCSCS'][i];
      const caras = tanda.split('C').length-1;
      return [`<div class="monedas">${[...tanda].map(c=>`<b>${c}</b>`).join('')}</div>`,`Salieron ${caras} caras y ${10-caras} sellos. Una moneda justa puede dar más de un lado en una tanda corta.`,`tiros = "${tanda}"\nprint(tiros.count("C"))`];
    });
  ejemplo(4,'b-dado','Cuenta las caras que sirven','Ganas si sacas el número elegido o uno mayor.',
    [rango('Necesitas al menos',5,1,6)],n=>[
      lista(6,i=>ficha('',i+1,i+1>=n)),`Te sirven ${7-n} de las 6 caras. Con un dado justo tienes ${porcentaje((7-n)/6)} de probabilidad.`,`caras = [1,2,3,4,5,6]\nprint(sum(x >= ${n} for x in caras) / 6)`
    ]);

  // 5 · Elo en cancha neutral.
  const esperado = d => 1 / (1 + 10 ** (-d/400));
  ejemplo(5,null,'¿Cuántos puntos Elo ganas?','Tu equipo tiene 1500 puntos Elo y acaba de ganar. Cambia la fuerza de su rival.',
    [rango('Puntos del rival',1600,1100,1900,50)],v => {
      const sube = Math.round(30*(1-esperado(1500-v)));
      return [barra('Tu equipo',1500,1900)+barra('Rival',v,1900),
        `Sumas unos ${sube} puntos Elo. Si le ganas a un rival más fuerte, sumas más puntos.`,
        `esperado = 1 / (1 + 10 ** ((${v} - 1500) / 400))\nprint(round(30 * (1 - esperado)))`];
    });
  ejemplo(5,'bloque-2','Un reparto entre dos equipos','Cambia la diferencia de puntos entre A y B. Elige 0 para comparar dos equipos igual de fuertes.',
    [rango('Diferencia de puntos',0,-400,400,50)],d=>[
      barra('Equipo A',esperado(d),1,porcentaje(esperado(d)))+barra('Equipo B',1-esperado(d),1,porcentaje(1-esperado(d))),
      `A espera llevarse el ${porcentaje(esperado(d))} del punto en juego. Ganar vale un punto y empatar vale medio.`,
      `diferencia = ${d}\nprint(1 / (1 + 10 ** (-diferencia / 400)))`
    ]);
  ejemplo(5,'bloque-3','¿Cómo cambia el puntaje Elo?','Ambos empiezan con 1500. Elige qué le pasa al equipo A.',
    [elegir('Resultado de A',['Gana','Empata','Pierde'])],i=>[
      ficha('A',1515-i*15,i===0)+ficha('B',1485+i*15,i===2),
      `${i===1?'Nadie cambia de puntaje.':'El ganador recibe los 15 puntos que pierde su rival.'} Entre ambos siguen sumando 3000.`,
      `cambio = 30 * (${1-i/2} - 0.5)\nprint(1500 + cambio, 1500 - cambio)`
    ]);

  // 6 · Goles y simulación.
  ejemplo(6,null,'¿Cómo ataca tu equipo?','En esta liga de ejemplo se anotan 2 goles por equipo y partido.',
    [rango('Tu promedio de goles',3,0,4,0.5)],n=>[
      barra('Tu equipo',n,4)+barra('Liga',2,4),
      `${n} entre 2 da ${n/2}. ${n===2?'Estás justo en el promedio.':n>2?'Tu ataque supera el promedio.':'Tu ataque está por debajo del promedio.'}`,
      `ataque = ${n} / 2\nprint(ataque)`
    ]);
  ejemplo(6,'b-esperados','Enfrenta ataque y defensa','Partimos de 2 goles por partido. Un rival que recibe la mitad tiene defensa 0.5.',
    [rango('Ataque',1.5,0.5,2,0.5),rango('Defensa rival',0.5,0.5,2,0.5)],(a,b)=>[
      ficha('Base',2)+'×'+ficha('Ataque',a)+'×'+ficha('Defensa',b),
      `Esperas ${2*a*b} goles en promedio. Puede haber decimales porque hablamos de muchos partidos.`,
      `esperados = 2 * ${a} * ${b}\nprint(esperados)`
    ]);
  ejemplo(6,'b-minuto','¿En qué minuto llega el gol?','Cada minuto sale un número al azar. Estos cinco ya salieron. Hay gol si el número es menor que el límite.',
    [rango('Límite',0.02,0,0.1,0.01)],n=>{
      const tiros = [0.4,0.07,0.6,0.01,0.03];
      const cuantos = tiros.filter(t=>t<n).length;
      return [tiros.map((t,i)=>ficha('Min '+(i+1),t,t<n)).join(''),
        `Goles en estos cinco minutos de ejemplo: ${cuantos}. Si subes el límite, es más fácil marcar.`,
        `tiros = [0.4, 0.07, 0.6, 0.01, 0.03]\nprint(sum(t < ${n} for t in tiros))`];
    });

  // 7 · Un árbol pequeño y datos que todavía no vio.
  ejemplo(7,null,'Sigue la rama del árbol','Este árbol de ejemplo pregunta si el local tiene más de 50 puntos de ventaja.',
    [rango('Ventaja del local',80,-100,150,10)],n=>[
      `<div class="rama">${n} > 50</div>`+ficha('Sí','Local',n>50)+ficha('No','Visita',n<=50),
      `${n>50?'Sí. Elige al local.':'No. Elige a la visita.'} Este árbol tiene solo dos salidas. Nunca predice un empate.`,
      `if ${n} > 50:\n    print("Local")\nelse:\n    print("Visita")`
    ]);
  ejemplo(7,'b-separar','Guarda partidos para el examen','Hay 10 partidos en orden de fecha. Decide cuántos verá el árbol para aprender.',
    [rango('Partidos para aprender',7,1,9)],n=>[
      puntos(n,10,'particion'),`Aprende con los primeros ${n}. Los otros ${10-n} sirven para probarlo con datos nuevos.`,
      `partidos = list(range(1, 11))\nprint(partidos[:${n}])\nprint(partidos[${n}:])`
    ]);
  ejemplo(7,'b-memoria','¿Aprendió o memorizó?','Compara estos tres árboles inventados. Cada uno hizo dos pruebas de diez partidos.',
    [elegir('Árbol',['Pequeño','Mediano','Grande'])],i=>{
      const a=[6,8,10][i], b=[5,7,4][i];
      return [barra('Conocidos',a,10)+barra('Nuevos',b,10),
        `Acierta ${a} conocidos y ${b} nuevos. ${i===2?'Memorizar el pasado le sirvió poco para el examen.':i===1?'Es el que más acierta con partidos nuevos.':'Prueba con otro tamaño y compara los nuevos.'}`,
        `aciertos = [${a}, ${b}]\nprint(aciertos[0] - aciertos[1])`];
    });

  // 8 · Recta, error y lectura crítica de porcentajes.
  ejemplo(8,null,'De faltas a tarjetas','Imagina una regla sencilla. Por cada 5 faltas, el modelo espera una amarilla.',
    [rango('Faltas',15,0,30,5)],n=>[
      `<div class="tarjetas">${'<i></i>'.repeat(n/5)||'0'}</div>`,
      `${n} dividido entre 5 da ${n/5}. Es una estimación. El árbitro puede sacar otra cantidad.`,
      `faltas = ${n}\nprint(faltas / 5)`
    ]);
  ejemplo(8,'b-pendientes','Acerca la recta al punto','Con 20 faltas hubo 4 amarillas. Cambia la inclinación de la recta para acertar.',
    [rango('Pendiente',0.1,0,0.3,0.05)],m=>[
      `<svg class="recta" viewBox="0 0 240 110" role="img" aria-label="Con 20 faltas hubo 4 tarjetas. La recta estima ${m*20}."><path d="M22 6V86H226" fill="none" stroke="currentColor"/>
      <path d="M22 86L214 ${86-288*m}" stroke="#27a67b" stroke-width="3"/>
      <path d="M182 38V${86-240*m}" stroke="currentColor" stroke-dasharray="3 2" stroke-width="2"/>
      <circle cx="182" cy="38" r="5" fill="#e56b3b"/><text x="126" y="29">4 tarjetas</text><text x="149" y="103">20 faltas</text></svg>`,
      `La recta predice ${m*20}. ${m===0.2?'¡Acertaste! El error es cero.':'Faltan '+Math.abs(m*20-4)+' para llegar al punto, hacia '+(m<0.2?'arriba.':'abajo.')}`,
      `estimacion = ${m} * 20\nprint(4 - estimacion)`
    ]);
  ejemplo(8,'b-cuotas','¿Cabe todo en el 100 %?','Una moneda solo tiene dos lados. Compara repartos que parecen probabilidades.',
    [elegir('Reparto',['50 y 50','55 y 55','60 y 45'])],i=>{
      const [a,b] = [[50,50],[55,55],[60,45]][i];
      return [ficha('Cara',a+' %')+'+'+ficha('Sello',b+' %')+'='+ficha('Total',(a+b)+' %',true),
        i?`Sobran ${a+b-100} puntos porcentuales. Si las cuotas dan más de 100 %, incluyen un margen.`:'Suman 100 %. Así se reparten las posibilidades de una moneda justa.',
        `total = ${a} + ${b}\nprint(total - 100)`];
    });

  // 9 · De una elección a la pantalla.
  ejemplo(9,null,'Construye tu primera pantalla','Toca un equipo. La app usa tu elección para armar un saludo.',
    [elegir('Equipo',['Perú','Chile','Brasil'])],i=>{
      const pais = ['Perú','Chile','Brasil'][i];
      return [camino(pais,'¡Vamos, '+pais+'!'),`El selector guarda "${pais}" en la variable equipo. Ese nombre aparece en el saludo.`,
        `equipo = "${pais}"\nprint(f"¡Vamos, {equipo}!")`];
    });
  ejemplo(9,'bloque-3','Un botón y tres momentos','Elige un momento. El botón solo vale True en la ejecución que causó el toque.',
    [elegir('Momento',['Antes','Al pulsar','Otro cambio'])],i=>[
      camino(i===1?'True':'False',i===1?'¡Gol!':'Esperando'),
      i===1?'El toque activa la condición. Aparece ¡Gol!':'La condición es falsa. La pantalla muestra Esperando.',
      `pulsado = ${i===1?'True':'False'}\nif pulsado:\n    print("¡Gol!")\nelse:\n    print("Esperando")`
    ]);
  ejemplo(9,'bloque-4','¿Cuántos penales terminan en gol?','Solo hay dos resultados en esta tanda de penales. Cambia el porcentaje de goles.',
    [rango('Goles de cada 100 tiros',75,0,100,5)],n=>[
      barra('Gol',n,100,n+' %')+barra('Sin gol',100-n,100,(100-n)+' %'),
      `De 100 tiros, ${n} entran y ${100-n} se quedan fuera. El tamaño de cada barra muestra esa cantidad.`,
      `import streamlit as st\nst.bar_chart({"Tiros": [${n}, ${100-n}]})`
    ]);

  // 10 · Reglas y filas.
  ejemplo(10,null,'¿Cuánto vale tu pronóstico?','Dijiste 2 a 1. Elige el marcador final y aplica la regla clásica.',
    [elegir('Marcador real',['2 a 1','3 a 0','1 a 1'])],i=>[
      ficha('Pronóstico','2 – 1')+ficha('Final',['2 – 1','3 – 0','1 – 1'][i])+ficha('Puntos',[3,1,0][i],true),
      ['Marcador exacto. Ganas 3 puntos.','Acertaste al ganador. Ganas 1 punto.','Hubo empate. Esta vez sumas 0 puntos.'][i],
      `a, b = ${['2, 1','3, 0','1, 1'][i]}\nif (a, b) == (2, 1):\n    print(3)\nelif a > b:\n    print(1)\nelse:\n    print(0)`
    ]);
  ejemplo(10,'bloque-1','La diferencia de goles','El partido terminó 3 a 1. Compara las reglas A y B para dos pronósticos.',
    [elegir('Pronóstico',['2 a 0','1 a 0'])],i=>[
      ficha('Regla A',1)+ficha('Regla B',i?1:2,!i),
      i?'Acertaste al ganador, pero tu diferencia es 1. Ambas reglas dan 1 punto.':'Acertaste al ganador y la diferencia de 2 goles. La regla B da 2 puntos.',
      `diferencia = ${i?1:2} - 0\nprint(2 if diferencia == 3 - 1 else 1)`
    ]);
  ejemplo(10,'bloque-4','Una fila por pronóstico','Cada jugador envía tres pronósticos. Elige cuántas personas juegan.',
    [rango('Jugadores',2,1,4)],n=>[
      lista(n,i=>barra('Jugador '+(i+1),3,3,'3 filas')),
      `${n} por 3 da ${3*n} filas. Cada fila guarda a una persona y un partido.`,
      `jugadores = ${n}\npartidos = 3\nprint(jugadores * partidos)`
    ]);

  // 11 · Tabla de posiciones.
  ejemplo(11,null,'¿Quién queda primero?','Tienes 4 puntos y El Bot tiene 6. Juega la última fecha. El Bot ya terminó.',
    [elegir('Último partido',['Fallo','Acierto','Exacto'])],i=>{
      const p = [0,1,3][i];
      const tu = barra('Tú',4+p,7), bot = barra('El Bot',6,7);
      return [i===2?tu+bot:bot+tu,`Sumas ${p} y terminas con ${4+p}. ${i===2?'¡Pasaste a El Bot!':'El Bot sigue arriba con 6.'}`,`tabla = {"Tú": 4 + ${p}, "El Bot": 6}\nprint(max(tabla, key=tabla.get))`];
    });
  ejemplo(11,'b-repetidos','Un envío repetido','Luz mandó 1 a 0 y luego corrigió a 2 a 1. ¿Qué pasa si cambiamos cuál se guarda?',
    [elegir('Conservar',['Primero','Último'],1)],i=>[
      ficha('10:00','1 – 0',!i)+ficha('10:05','2 – 1',i),
      i?'Vale el 2 a 1. La regla del taller conserva la última respuesta de Luz para ese partido.':'Queda el 1 a 0 y se pierde la corrección de Luz.',
      `envios = ["1-0", "2-1"]\nprint(envios[${i?-1:0}])`
    ]);
  ejemplo(11,'b-tabla','Desempata con los exactos','Ana y Leo tienen 6 puntos. Ana acertó un marcador exacto. Cambia los de Leo.',
    [rango('Exactos de Leo',0,0,2)],n=>[
      ficha('Ana · 6 pts',n<2?'1.ª':'2.ª',n<2)+ficha('Leo · 6 pts',n?'1.º':'2.º',n>0),
      ['Ana tiene más exactos. Es primera.','Iguales en puntos y exactos. Comparten el primer puesto.','Leo gana el desempate con dos exactos.'][n],
      `ana = 1\nleo = ${n}\nprint("Empate" if ana == leo else "Ana" if ana > leo else "Leo")`
    ]);

  // 12 · Limpieza de datos y valores ausentes.
  ejemplo(12,null,'¿Son el mismo jugador?','Compara "Leo" con "·leo·". Cada punto representa un espacio.',
    [elegir('Limpieza',['Sin limpiar','Quitar espacios','También minúsculas'])],i=>[
      ficha('Apodo 1',i===2?'leo':'Leo')+(i===2?'=':'≠')+ficha('Apodo 2',i?'leo':'·leo·',i===2),
      ['Los textos son distintos. Sobran espacios y cambia la L.','Ya quitaste los espacios. Aún queda una mayúscula.','Los dos apodos coinciden. Ya puedes agrupar los envíos de Leo.'][i],
      `a = "Leo"${i===2?'.lower()':''}\nb = " leo "${['','.strip()','.strip().lower()'][i]}\nprint(a == b)`
    ]);
  ejemplo(12,'bloque-2','Vacío y cero son distintos','El visitante marcó un gol. Elige qué llegó en la casilla del local.',
    [elegir('Goles del local',['Vacía','0 goles','2 goles'])],i=>[
      marcador(['?',0,2][i],1),
      ['Falta un dato. Todavía no podemos decidir quién ganó.','El cero sí cuenta. Ganó la visita 0 a 1.','El resultado está completo. Ganó el local 2 a 1.'][i],
      `local = ${['None',0,2][i]}\nif local is not None:\n    print(local, "a", 1)\nelse:\n    print("Falta un dato")`
    ]);
  ejemplo(12,'bloque-3','Actualiza la pantalla','La hoja pasó de dos a tres envíos. Compara la pantalla antes y después de volver a leerla.',
    [elegir('Vista',['Antes','Actualizar'])],i=>[
      barra('Hoja',3,3)+barra('Pantalla',2+i,3),
      i?'Ahora la pantalla muestra los tres envíos.':'La pantalla muestra dos envíos. Pulsa Actualizar para volver a leer la hoja.',
      `hoja = ["Ana", "Leo"]\npantalla = hoja.copy()\nhoja.append("Luz")\n${i?'pantalla = hoja.copy()\n':''}print(pantalla)`
    ]);
  return {actividades, montar};
})();
