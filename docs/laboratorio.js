(() => {
  const M = Modelos;
  const $ = (el,s) => el.querySelector(s);
  const serie = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
  const dec = (v,n=1) => Number(v.toFixed(n)).toLocaleString('es-PE',{maximumFractionDigits:n});
  const pct = v => dec(100*v)+' %';
  const boton = (accion,t,v='',activo) => `<button type="button" data-op="${accion}" data-v="${v}" ${activo===undefined?'':`aria-pressed="${activo}"`}>${t}</button>`;
  const grupo = (accion,nombres,actual) => `<div class="lx-grupo">${nombres.map((t,i)=>boton(accion,t,i,i===actual)).join('')}</div>`;
  const detalle = (titulo,cuerpo) => `<details><summary>${titulo}</summary>${cuerpo}</details>`;
  const svg = (h,texto,cuerpo) => `<svg viewBox="0 0 480 ${h}" role="img" aria-label="${texto}">${cuerpo}</svg>`;
  const linea = (x,y,x2,y2,estilo='') => `<path d="M${x} ${y}L${x2} ${y2}" fill="none" stroke="currentColor" ${estilo}/>`;
  const texto = (x,y,t,ancla='middle') => `<text x="${x}" y="${y}" text-anchor="${ancla}">${t}</text>`;
  function ejes(x,y,xs,ys,tituloX,tituloY) {
    return `<g class="lx-grid">${xs.map(n=>linea(x(n),36,x(n),328)).join('')}${ys.map(n=>linea(48,y(n),456,y(n))).join('')}</g>
      ${xs.map(n=>texto(x(n),350,n)).join('')}${ys.map(n=>texto(38,y(n)+5,n,'end')).join('')}
      ${texto(48,20,tituloY,'start')}${texto(254,373,tituloX)}`;
  }
  function moverPlano(el,fn) {
    function actualizar(e) {
      const graf = $(el,'svg');
      const p = new DOMPoint(e.clientX,e.clientY).matrixTransform(graf.getScreenCTM().inverse());
      const unidad = t => Math.min(1,Math.max(0,t));
      fn(unidad((p.x-48)/408),unidad((328-p.y)/292));
    }
    el.onpointerdown = e => {
      if (!e.isPrimary || e.button!==0) return;
      el.setPointerCapture(e.pointerId);
      actualizar(e);
    };
    el.onpointermove = e => { if(el.hasPointerCapture(e.pointerId)) actualizar(e); };
  }
  function acciones(el,fn) {
    el.addEventListener('click',e=>{
      const b = e.target.closest('button[data-op]');
      if (!b || b.disabled) return;
      const {op,v=''} = b.dataset;
      fn(op,+v);
      if (!b.isConnected) {
        const relevo = $(el,`button[data-op="${op}"][data-v="${v}"]`);
        if (relevo && !relevo.disabled) relevo.focus({preventScroll:true});
        else if (op==='optimo') $(el,'[data-corte]').focus({preventScroll:true});
        else if (op==='undo' || op==='add') $(el,'.lx-agregar button:enabled')?.focus({preventScroll:true});
      }
    });
  }
  function panel(el,titulo,objetivo,principal,lateral,extra='') {
    el.innerHTML = `<div class="lx-titulo"><h2>${titulo}</h2><p>${objetivo}</p>${boton('reset','Reiniciar')}</div>
      <div class="lx-duo"><div class="lx-principal">${principal}</div><div class="lx-lado">${lateral}</div></div>${extra}`;
  }
  const clases = ['Medio','Defensa','Arquero'];
  const colores = ['#117957','#b34d1a','#365ab7'];
  const rellenos = ['#d6f1e6','#ffe3cf','#dce6ff'];
  const modelos = ['Vecinos','Árbol','Random Forest'];
  function marca(c,x,y,r=6) {
    const forma = [`circle cx="${x}" cy="${y}" r="${r}"`,`rect x="${x-r}" y="${y-r}" width="${r*2}" height="${r*2}" rx="1.5"`,
      `path d="M${x} ${y-r-2}l${r+1} ${2*r+2}h-${2*r+2}Z"`][c];
    return `<${forma} fill="${colores[c]}" stroke="white" stroke-width="1.4"/>`;
  }
  const simbolo = c => `<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">${marca(c,10,10,7)}</svg>`;
  const etiqueta = c => `<span class="lx-clase">${simbolo(c)}${clases[c]}</span>`;
  function jugadores(el) {
    const x = n=>48+(n-160)*10.2, y = n=>328-(n-55)*7.3;
    const casos = M.prueba;
    let eje, corte, datos, p, modo, k, nivel, semilla, clasificador, inspeccion, regiones, examen, agregar, intento;
    function iniciar(){
      datos = M.entrenamiento.slice();
      eje=0; corte=170.5; p=[180,73]; modo=sesion===7?1:2; k=5; nivel=4; semilla=17;
      inspeccion=-1; examen=-1; agregar=0; intento=-1;
    }
    iniciar();
    panel(el,sesion===9?'¿Qué debería mostrar tu app?':'¿En qué posición jugaba?', sesion===9?'Compara los tres modelos con un jugador ficticio de 180 cm y 73 kg. ¿Cómo explicarías las diferencias en tu app?':'Cada punto es un jugador ficticio. Mueve el aro o cambia las medidas y compara las tres predicciones.',
      `<div class="lx-modos"></div>
      <div class="lx-leyenda">${clases.map((_,c)=>etiqueta(c)).join('')}</div>
      <div class="lx-plano"></div>
      <div class="lx-breve"></div>
      <div class="lx-inputs"><label>Estatura (cm)<input type="number" min="160" max="200" step="1" value="180"></label>
      <label>Peso (kg)<input type="number" min="55" max="95" step="1" value="73"></label></div>
      <p class="lx-aviso" role="status"></p>
      <p class="lx-pie">El fondo indica la predicción del modelo. La forma de cada punto indica el puesto que ocupó el jugador.</p>
      <div class="lx-param"></div><div class="lx-corte"></div>`,
      `<div class="lx-pred" aria-live="polite"></div><div class="lx-razon"></div>
      <div class="lx-compara"></div>`,
      `<div class="lx-practica">
      <section><h3>1. Cambia el entrenamiento</h3>
      <p>Coloca el aro en una zona azul. Añade varios medios cerca. ¿Cuántos necesitas para cambiar la predicción?</p>
      <div class="lx-alta"></div><div class="lx-agregar"></div></section>
      <section><h3>2. Prueba con datos nuevos</h3>
      <p>Estos 12 jugadores quedaron fuera del entrenamiento. Elige uno, apuesta por un puesto y comprueba el resultado.</p>
      <div class="lx-test"></div></section></div>
      <p class="lx-limite"><b>¿Y el puesto ideal?</b> Dos personas con las mismas medidas pueden jugar en puestos distintos. Aquí faltan pistas como los pases, las atajadas y el puesto que prefiere cada jugador. El mapa solo reproduce patrones de esta muestra.</p>
      ${detalle('Cómo se construye el mapa y cómo leer los empates',`<p>El fondo se calcula cada medio centímetro y medio kilo. Vecinos compara distancias contando 1 cm y 1 kg como un paso cada uno. Un árbol busca el corte que menos mezcle las posiciones en los dos grupos, según la impureza de Gini. Repite la búsqueda dentro de cada grupo hasta llegar al límite de profundidad o a un grupo con una sola clase.</p><p>En este Random Forest cada árbol recibe tantas fichas como jugadores hay, sorteadas con repetición. Para cada pregunta sortea una columna y busca dónde cortarla. Cada árbol emite un voto. Los empates se resuelven en el orden medio, defensa, arquero. Las fichas a igual distancia se ordenan por orden de entrada. Los votos miden cuánto coinciden los árboles. Aunque todos voten lo mismo, pueden fallar.</p>`)}
      <details><summary>Consultar las fichas de entrenamiento</summary><div class="lx-datos" tabindex="0" role="region" aria-label="Fichas de entrenamiento"></div></details>`);
    const q = s=>$(el,'.lx-'+s);
    const entradas = el.querySelectorAll('.lx-inputs input');
    function entrenar() {
      clasificador = M.clasificar(datos,nivel,k,semilla);
      q('datos').innerHTML = `<table><thead><tr><th>Ficha</th><th>cm</th><th>kg</th><th>Puesto</th></tr></thead><tbody>${datos.map(([a,b,c],i)=>`<tr><td>${i+1}</td><td>${a}</td><td>${b}</td><td>${clases[c]}</td></tr>`).join('')}</tbody></table>`;
      dibujarRegiones();
    }
    // Agrupar los píxeles contiguos de la misma clase en un solo trazado.
    function dibujarRegiones(){
      const inferir = clasificador.modelos[modo], trazos = ['','',''];
      for(let j=0;j<80;j++){
        let inicio=0, c;
        for(let i=0;i<=80;i++){
          const nueva = i===80 ? -1 : inferir([160+(i+.5)/2,95-(j+.5)/2]);
          if(nueva!==c) {
            if(i) trazos[c]+=`M${inicio} ${j}H${i}v1H${inicio}Z`;
            inicio=i; c=nueva;
          }
        }
      }
      regiones = `<g transform="translate(48 36) scale(5.1 3.65)" shape-rendering="crispEdges">${trazos.map((d,i)=>`<path d="${d}" fill="${rellenos[i]}"/>`).join('')}</g>`;
      const resultados = clasificador.modelos.map(fn=>[datos,casos].map(g=>g.filter(v=>fn(v)===v[2]).length));
      q('compara').innerHTML = `<h3>Aciertos al comparar</h3><table><thead><tr><th>Modelo</th><th>Entrena</th><th>Prueba</th></tr></thead><tbody>${resultados.map(([a,b],i)=>`<tr class="${modo===i?'lx-on':''}"><td>${modelos[i]}</td><td>${a}/${datos.length}</td><td>${b}/12</td></tr>`).join('')}</tbody></table><p class="lx-pie">Elige Árbol. Compara 4 y 8 preguntas con las fichas originales. ¿Acierta más al entrenar y menos al probar? Cuando aprende detalles que no se repiten en datos nuevos, hay sobreajuste.</p>`;
      q('corte').hidden=modo!==1;
      if(modo===1){
        const izq=Math.max(...datos.map(d=>d[eje]).filter(x=>x<=corte));
        const der=Math.min(...datos.map(d=>d[eje]).filter(x=>x>corte));
        corte=Number.isFinite(izq+der)?(izq+der)/2:(eje?70.5:170.5);
        explorarCorte();
      }
      q('modos').innerHTML=grupo('modo',modelos,modo);
      const opciones=modo===0?[1,3,5,9]:[1,2,4,8];
      q('param').innerHTML=`<b>${modo===0?'Vecinos que votan':'Máximo de preguntas por camino'}</b>${grupo('config',opciones,opciones.indexOf(modo===0?k:nivel))}`;
      q('agregar').innerHTML=`<div class="lx-grupo"><button type="button" data-op="add" data-v="" ${datos.length>=66?'disabled':''}>Añadir ficha (${datos.length})</button><button type="button" data-op="undo" data-v="" ${datos.length===36?'disabled':''}>Deshacer</button></div>`;
      pintar();
    }
    function explorarCorte(){
      const {raiz}=clasificador;
      const lado=datos.filter(d=>d[eje]<=corte);
      const otro=datos.filter(d=>d[eje]>corte);
      const mezcla=(l,r)=>(M.impureza(l)+M.impureza(r))/datos.length;
      const puntos=(grupo,nombre)=>`<div class="lx-montones"><b>${nombre} · ${grupo.length}</b><div>${grupo.slice().sort((a,b)=>a[2]-b[2]).map(d=>simbolo(d[2])).join('')}</div></div>`;
      const mejor=mezcla(raiz.izq.datos,raiz.der.datos);
      const actual=mezcla(lado,otro);
      const opciones=[...new Set(datos.map(d=>d[eje]))].sort((a,b)=>a-b);
      const cortes=opciones.slice(1).map((n,i)=>(n+opciones[i])/2);
      q('corte').innerHTML=`<h3>¿Cómo elige la primera pregunta?</h3>
        <p>Construye dos grupos. Intenta que cada grupo tenga la menor mezcla posible de puestos.</p>
        ${grupo('eje',['Estatura','Peso'],eje)}
        <label>¿${eje?'Pesa':'Mide'} como máximo
        <select data-corte>${cortes.map(n=>`<option value="${n}" ${corte===n?'selected':''}>${dec(n)} ${eje?'kg':'cm'}</option>`).join('')}</select>?</label>
        ${puntos(lado,'Sí')}${puntos(otro,'No')}
        <p>Si sacas una ficha, la devuelves y sacas otra del mismo grupo, ¿qué tan probable es que tengan puestos distintos?</p>
        <p>Mezcla media de tus grupos · <b>${pct(actual)}</b><br>Mínimo del árbol · <b>${pct(mejor)}</b></p>
        ${Math.abs(actual-mejor)<1e-9?'<p>¡Encontraste un corte óptimo! El árbol repite esta búsqueda dentro de cada grupo.</p>':boton('optimo','Ver el corte del árbol')}
        <p class="lx-pie">Esta medida se llama impureza de Gini. Cada grupo pesa según su tamaño. El mapa de arriba mantiene la decisión del árbol entrenado.</p>`;
      $(el,'[data-corte]').onchange=e=>{
        corte=+e.target.value;
        explorarCorte();
        $(el,'[data-corte]').focus({preventScroll:true});
      };
    }
    function ruta(t) {
      let pasos='', trazado='';
      let iz=48, de=456, arriba=36, abajo=328;
      while(t.izq) {
        const a=t.eje,c=t.corte,menor=p[a]<=c;
        pasos+=`<li>${a?'Peso':'Estatura'} ≤ ${dec(c)} ${a?'kg':'cm'} <b>${menor?'Sí':'No'}</b> · ${menor?t.izq.datos.length:t.der.datos.length} fichas</li>`;
        if(a===0){
          trazado+=linea(x(c),arriba,x(c),abajo,'stroke-width="2"');
          if(menor) de=x(c); else iz=x(c);
        }else{
          trazado+=linea(iz,y(c),de,y(c),'stroke-width="2"');
          if(menor) arriba=y(c); else abajo=y(c);
        }
        t=menor?t.izq:t.der;
      }
      return [`<rect x="${iz}" y="${arriba}" width="${de-iz}" height="${abajo-arriba}" fill="${colores[t.clase]}" fill-opacity=".14" stroke="#153632" stroke-dasharray="4 2"/>${trazado}`,
        `<ol>${pasos}</ol><p>En la última rama quedan ${t.datos.length} fichas. ${t.votos[t.clase]} son de ${clases[t.clase].toLowerCase()}.</p>`];
    }
    function pintar(){
      const {modelos:fn,vecinos,bosque,raiz,votos}=clasificador;
      const c=fn[modo](p), pred=fn.map(f=>f(p));
      const [a,b]=p;
      let marcas='', razon='';
      if(modo===0){
        const cerca=vecinos(p);
        const cuenta=M.conteo(cerca.map(t=>t.q[2]));
        marcas=cerca.map(({q})=>linea(x(a),y(b),x(q[0]),y(q[1]),'stroke-width="2" stroke-dasharray="4 2"')).join('');
        razon=`<h3>¿Quién está más cerca?</h3><p>Une el aro con las ${k} fichas más cercanas. Cada una vota por su puesto.</p>${barras(cuenta,k)}<p>La más cercana mide ${cerca[0].q[0]} cm y pesa ${cerca[0].q[1]} kg. Prueba con un solo vecino.</p>`;
      }else if(modo===1){
        const [d,camino]=ruta(raiz);marcas=d;
        razon=`<h3>El camino del jugador</h3><p>Cada pregunta corta el mapa en dos. Sigue las líneas oscuras desde la primera pregunta.</p>${camino}`;
      }else{
        const cuenta=votos(p);
        razon=`<h3>¿Qué votaron los 15 árboles?</h3>${barras(cuenta,15)}<p>Cada árbol practicó con un sorteo distinto de fichas. Elige un árbol para ver sus preguntas sobre el mapa.</p>
          <div class="lx-votos">${bosque.map((t,i)=>boton('ver',`<span>${i+1}</span>${simbolo(M.hoja(t,p).clase)}<span class="vh">${clases[M.hoja(t,p).clase]}</span>`,i,i===inspeccion)).join('')}</div>`;
        if(inspeccion>=0){
          const t=bosque[inspeccion], [d,camino]=ruta(t);
          marcas=d;
          razon+=`<p><b>Árbol ${inspeccion+1}</b> · ${new Set(t.datos).size} fichas distintas en ${datos.length} sorteos. El fondo sigue mostrando el voto del bosque.</p>${camino}`;
        }else razon+=boton('sortear','Sortear otro bosque');
      }
      function barras(valores,total){
        const empate=valores.filter(n=>n===Math.max(...valores)).length>1;
        return valores.map((v,j)=>`<div class="lx-bar">${etiqueta(j)}<span><i style="width:${100*v/total}%;background:${colores[j]}"></i></span><b>${v}</b></div>`).join('')+(empate?'<small>Hay empate. Se aplica el orden de la leyenda.</small>':'');
      }
      const aro=`<circle cx="${x(a)}" cy="${y(b)}" r="12" fill="none" stroke="white" stroke-width="7"/><circle cx="${x(a)}" cy="${y(b)}" r="12" fill="none" stroke="#142926" stroke-width="4"/>`;
      q('plano').innerHTML=svg(382,`Mapa de ${datos.length} jugadores. ${a} centímetros y ${b} kilos. Predicción de ${modelos[modo]}: ${clases[c]}.`,regiones+
        ejes(x,y,[160,170,180,190,200],[55,65,75,85,95],'Estatura (cm)','Peso (kg)')+
        `<g color="#223833">${marcas}</g>`+datos.map(([u,v,j],i)=>marca(j,x(u),y(v),i>=36?8:6)).join('')+aro);
      q('breve').innerHTML=`${modelos[modo]} → ${etiqueta(c)}`;
      q('pred').innerHTML=`<small>${a} cm · ${b} kg · ${modelos[modo]}</small><div>${etiqueta(c)}</div>
      <p>${new Set(pred).size===1?'Los tres modelos coinciden. Prueba cerca de una frontera.':pred.map((j,i)=>modelos[i]+' → '+clases[j].toLowerCase()).join(' · ')}</p>`;
      q('razon').innerHTML=razon;
      entradas.forEach((n,i)=>{if(n!==document.activeElement)n.value=p[i]});
      $(el,'[data-op=add]').disabled=datos.length>=66||examen!==-1;
      q('alta').innerHTML=examen!==-1?'<p>Esta ficha pertenece a la prueba. Toca otro lugar del mapa para volver al entrenamiento.</p>':`<p aria-live="polite">${a} cm · ${b} kg · ${modelos[modo]} predice <b>${clases[c].toLowerCase()}</b>.</p>`+grupo('clase',clases,agregar);
      q('test').innerHTML=`<div class="lx-grupo">${boton('caso',examen<0?'Sacar una ficha':'Otra ficha')}</div>`+
        (examen<0?'':`<p><b>Ficha ${examen+1}</b> · ${a} cm, ${b} kg. ¿Dónde jugó?</p>${grupo('intento',clases,intento)}`+
          (intento<0?'':`<p role="status">${intento===casos[examen][2]?'Acertaste.':'Jugaba de '+clases[casos[examen][2]].toLowerCase()+'.'} ${modelos[modo]} ${c===casos[examen][2]?'acertó':'falló'}. Para esta ficha, ${modelos[modo]} eligió ${clases[c].toLowerCase()}.</p>`));
    }
    function mover(a,b){q('aviso').textContent='';p=[a,b];examen=-1;intento=-1;pintar()}
    moverPlano(q('plano'),(u,v)=>mover(160+Math.round(40*u),55+Math.round(40*v)));
    entradas.forEach(n=>{
      n.oninput=()=>{
        q('aviso').textContent='';
        if(n.value&&n.validity.valid)mover(...Array.from(entradas,t=>t.valueAsNumber));
      };
      n.onchange=()=>{
        if(n.value&&n.validity.valid)return;
        n.value=p[Array.from(entradas).indexOf(n)];
        q('aviso').textContent=`Usa un número entero entre ${n.min} y ${n.max}. Se mantuvo ${n.value}.`;
      };
    });
    acciones(el,(op,v)=>{
      if(op==='reset'){iniciar();q('aviso').textContent=''}
      if(op==='eje'){
        eje=v;
        const valores=datos.map(d=>d[eje]).sort((a,b)=>a-b);
        const unicos=[...new Set(valores)];
        const mitad=Math.floor(unicos.length/2);
        corte=(unicos[mitad-1]+unicos[mitad])/2;
        return explorarCorte();
      }
      if(op==='optimo'){
        ({eje,corte}=clasificador.raiz);
        return explorarCorte();
      }
      if(op==='modo'){modo=v;inspeccion=-1;return dibujarRegiones()}
      if(op==='config'){if(modo===0)k=[1,3,5,9][v];else nivel=[1,2,4,8][v]}
      if(op==='ver'){inspeccion=inspeccion===v?-1:v;return pintar()}
      if(op==='sortear')semilla++;
      if(op==='clase'){agregar=v;return pintar()}
      if(op==='add'){datos.push([...p,agregar]);examen=intento=-1}
      if(op==='undo')datos.pop();
      if(op==='caso'){examen=(examen+1)%casos.length;p=casos[examen].slice(0,2);intento=-1;return pintar()}
      if(op==='intento'){intento=v;return pintar()}
      entrenar();
    });
    entrenar();
  }

  const resultados=['Victoria','Empate','Derrota'];
  const signo = v=> (v>0?'+':'')+dec(v);
  function equipo(el){
    let titulares, base, celda, historial, tiros;
    const roles=['Arco','Fondo','Izquierda','Derecha','Punta'];
    const q=s=>$(el,'.lx-'+s);
    function limpiar(){historial=[0,0,0];tiros=null}
    function iniciar(){
      titulares=[0,0,0,0,0];base=M.partido(titulares);celda=6;limpiar();
    }
    iniciar();
    panel(el,({4:'¿Le ganas a una regla sencilla?',6:'¿Cuántos partidos necesitas?'})[sesion]||'¿Quién entra a la cancha?', ({
        4:'Arma una alineación que favorezca al visitante y compruébala con 100 partidos.',
        6:'Simula 1, 100 y 10 000 partidos con el mismo equipo. Compara los resultados con las probabilidades calculadas.'
      })[sesion]||'Cambia a Nico por Isa y luego a Luz por Max. ¿Cómo cambia la probabilidad de ganar?',
      `<div class="lx-campo"></div><p>Elige un jugador por puesto. Los números indican ataque y defensa.</p><div class="lx-plantel"></div><div class="lx-breve"></div>`,
      `<div class="lx-balance" aria-live="polite"></div><div class="lx-grupo">${boton('guardar','Guardar para comparar') }${boton('volver','Recuperar equipo')}</div>
       <div class="lx-reglas"></div>`,
      `<p class="lx-limite"><b>Reglas inventadas para este juego.</b> Cada equipo hace cuatro tiros independientes. El ataque de tu equipo y la pareja Luz e Isa cambian la puntería. Tu defensa le resta puntería al rival. Prueba las 32 alineaciones posibles.</p>
       <div class="lx-practica"><section><h3>¿De dónde sale la probabilidad?</h3><p>Cada casilla es un marcador. Tus goles van por filas, los del rival por columnas. Toca una casilla.</p><div class="lx-matriz"></div><div class="lx-calculo" aria-live="polite"></div></section>
       <section><h3>Juega el mismo partido muchas veces</h3><p>Sorteamos un número del 1 al 100 por tiro. Si sale un número igual o menor que la puntería, es gol.</p>
       <div class="lx-grupo">${[1,100,10000].map(n=>boton('simular','Jugar '+dec(n,0),n)).join('')}</div>
       <div class="lx-simulacion" aria-live="polite"></div></section></div>`);
    function simular(n){
      const {local,visita}=M.partido(titulares);
      for(let j=0;j<n;j++){
        tiros=[local,visita].map(p=>Array.from({length:4},()=> {
          const r=1+Math.floor(Math.random()*100);
          return {r,gol:r<=Math.round(p*100)};
        }));
        const [a,b]=tiros.map(t=>t.filter(x=>x.gol).length);
        historial[a>b?0:a===b?1:2]++;
      }
    }
    function pintar(guardado=false){
      const {once,ataque,defensa,juntos,local,visita,matriz,resultado}=M.partido(titulares);
      const cambio=(resultado[0]-base.resultado[0])*100;
      const posiciones=[[55,137],[156,137],[274,65],[274,205],[410,137]];
      q('campo').innerHTML=svg(270,'Titulares en la cancha de fútbol cinco. '+once.map(j=>j[0]).join(', '),
        `<rect width="480" height="270" rx="16" fill="#176349"/>
        ${serie(4,i=>`<rect x="${16+i*112}" width="56" y="15" height="240" fill="#fff" opacity=".04"/>`)}
        <g stroke="#bce0b7" stroke-width="2" opacity=".7" fill="none"><rect x="16" y="15" width="448" height="240"/>
        <path d="M240 15v240M16 65h75v140H16M464 65h-75v140h75"/><circle cx="240" cy="135" r="40"/></g>
        ${juntos?'<path d="M274 65L410 137" stroke="#ffde74" stroke-dasharray="7 6" stroke-width="5"/>':''}
        ${once.map(([nombre],i)=>`<g transform="translate(${posiciones[i].join(' ')})">
        <path d="M-11 -34q11 12 22 0l22 10 -7 15 -8 -4v27h-36v-27l-8 4 -7 -15Z" stroke="#0a3728" stroke-width="2" fill="${i?'#f8f9ec':'#ffcf56'}"/>
        ${texto(0,5,[1,4,8,7,9][i])}<rect x="-33" y="17" width="66" height="27" rx="8" fill="#103c32"/><text x="0" y="36" fill="white" text-anchor="middle">${nombre}</text></g>`).join('')}`);
      q('plantel').innerHTML=M.jugadores.map((pareja,i)=>`<div><b>${roles[i]}</b>${pareja.map(([nombre,a,d],j)=>boton('titular',`${nombre} <small>${a} / ${d}</small>`,2*i+j,titulares[i]===j)).join('')}</div>`).join('');
      q('breve').innerHTML=`Ganar · ${pct(resultado[0])} · Empatar · ${pct(resultado[1])}`;
      q('balance').innerHTML=`<h3>¿Cómo podría terminar?</h3><div class="lx-franja">${resultado.map((p,i)=>`<i style="width:${p*100}%;background:${colores[i]}"></i>`).join('')}</div>
        <div class="lx-cifras">${resultado.map((p,i)=>`<div>${resultados[i]}<strong>${pct(p)}</strong></div>`).join('')}</div>
        <p>${guardado?'Alineación guardada para comparar':'Equipo de referencia'} · ${base.once.map(j=>j[0]).join(', ')} · <b>${pct(base.resultado[0])}</b> de victoria</p>
        ${cambio?`<p>Cambio · <b>${signo(cambio)} puntos porcentuales</b></p>`:''}`;
      q('reglas').innerHTML=`<h3>Del equipo a cada tiro</h3><p>Ataque · ${once.map(j=>j[1]).join(' + ')} = <b>${ataque}</b></p>
        <p>Defensa · ${once.map(j=>j[2]).join(' + ')} = <b>${defensa}</b></p>
        <p>${juntos?'Luz e Isa juegan juntas. Suma 4 al ataque.':'Si juntas a Luz e Isa, sumas 4 al ataque.'}</p>
        <p>Tu puntería · ${ataque} + ${juntos?4:0} → <b>${pct(local)}</b></p>
        <p>Puntería rival · 60 − ${defensa} → <b>${pct(visita)}</b></p>`;
      q('matriz').innerHTML=`<b>↓ / →</b>${serie(5,i=>`<b>${i}</b>`)}${matriz.map((fila,i)=>`<b>${i}</b>`+fila.map((p,j)=>
        `<button data-op="celda" data-v="${i*5+j}" aria-label="${i} a ${j}, ${p<.001?'&lt;0.1':dec(100*p)}%" style="background:${rellenos[i>j?0:i===j?1:2]}" aria-pressed="${celda===i*5+j}">${p<.001?'&lt;0.1':dec(100*p)}%</button>`).join('')).join('')}`;
      const a=Math.floor(celda/5),b=celda%5;
      const secuencias=Array.from({length:16},(_,i)=>i.toString(2).padStart(4,'0'))
        .filter(bits=>bits.split('1').length===a+1);
      const formas=secuencias.map(bits=>`<span>${bits.replaceAll('1','✓ ').replaceAll('0','× ')}</span>`).join('');
      q('calculo').innerHTML=`<p><b>${a} a ${b} · ${resultados[a>b?0:a===b?1:2]}</b></p>
        <p>Para marcar ${a} con cuatro tiros hay ${secuencias.length===1?'una sola forma':secuencias.length+' formas'}. Cada ✓ es gol y cada × es fallo.</p>
        <div class="lx-formas">${formas}</div>
        <p>Multiplica las probabilidades de los cuatro tiros de una fila. Todas las filas son igual de probables, así que multiplica el resultado por la cantidad de filas.</p>
        <p>${secuencias.length} × (${Array.from(secuencias[0],x=>pct(x==='1'?local:1-local)).join(' × ')}) ≈ <b>${pct(M.suma(matriz[a]))}</b></p>
        <p>Marcar ${a} y recibir ${b} son sucesos independientes en este juego. Multiplica sus probabilidades.</p>
        <p>${pct(M.suma(matriz[a]))} × ${pct(M.suma(matriz.map(f=>f[b])))} ≈ <b>${dec(100*matriz[a][b],3)} %</b></p>
        <p>Suma las diez casillas verdes bajo la diagonal para obtener la probabilidad de ganar · ${pct(resultado[0])}.</p>`;
      const n=M.suma(historial);
      q('simulacion').innerHTML=`<p>Partidos con esta alineación · <b>${dec(n,0)}</b></p><table><thead><tr><th>Resultado</th><th>Veces</th><th>Simulado</th><th>Exacto</th></tr></thead>
        <tbody>${historial.map((v,i)=>`<tr><td>${resultados[i]}</td><td>${v}</td><td>${n?pct(v/n):'—'}</td><td>${pct(resultado[i])}</td></tr>`).join('')}</tbody></table>`+
        (tiros?`<h3>Último partido · ${tiros.map(t=>t.filter(x=>x.gol).length).join(' a ')}</h3>
        ${tiros.map((t,i)=>`<div class="lx-tiros"><b>${i?'Rival':'Tú'} ≤ ${dec(100*(i?visita:local))}</b>${t.map(o=>`<span class="${o.gol?'lx-on':''}">${o.r} ${o.gol?'✓':'×'}</span>`).join('')}</div>`).join('')}
        <p>✓ Gol · × Fallo. Compara la columna simulada con la exacta. Al repetir muchas veces, suele reducirse la diferencia.</p>`:'<p>Empieza con un partido. ¿Basta para saber quién tiene más opciones? Cambiar la alineación reinicia el conteo.</p>');
    }
    acciones(el,(op,v)=>{
      if(op==='reset')iniciar();
      if(op==='guardar')base=M.partido(titulares);
      if(op==='volver'){titulares=base.once.map((j,i)=>M.jugadores[i].indexOf(j));limpiar()}
      if(op==='titular'&&titulares[v>>1]!==v%2){titulares[v>>1]=v%2;limpiar()}
      if(op==='celda')celda=v;
      if(op==='simular')simular(v);
      pintar(op==='guardar');
    });
    pintar();
  }


  function codigo(el){
    const q=s=>$(el,'.lx-'+s);
    let lista, operador, paso, apuesta;
    function iniciar(){lista=[3,1,0,3];operador=sesion===1?1:0;paso=0;apuesta=null}
    iniciar();
    const pronosticos=sesion===10;
    panel(el,sesion===1?'¿Cómo se guarda un total?':'¿Adónde se fueron los puntos?', sesion===1?'Calcula el total en papel y sigue las variables después de cada fecha.':'Predice el total de cuatro fechas. Ejecuta el programa línea por línea y corrige la suma.',
      `<h3>${pronosticos?'Tus pronósticos':'Resultados del equipo'}</h3><p>${pronosticos?'Usa la regla A. Suma 3 si aciertas el marcador, 1 si solo aciertas el resultado y 0 si fallas.':'Elige un resultado para cada fecha. Una victoria vale 3 puntos, un empate 1 y una derrota 0.'}</p>
       <div class="lx-fechas"></div><div class="lx-lineas"></div>
       <div class="lx-grupo">${boton('atr','Atrás')}${boton('paso','Ejecutar línea')}${boton('fin','Hasta el final')}</div>`,
      `<div class="lx-estado" aria-live="polite"></div><div class="lx-apuesta"></div>
       <h3>Cambia la línea 4</h3><div class="lx-operador"></div><p>Prueba ambas versiones en el mismo paso. ¿Qué pasa cuando la última fecha aporta cero?</p>`,
      `<div class="lx-traza"></div>`);
    function pintar(){
      const sumar=operador===1;
      const total=M.suma(lista);
      const opciones=[...new Set([lista.at(-1),total,lista.length,0,3])].sort((a,b)=>a-b);
      const lineas=[`fechas = [${lista.join(', ')}]`,'puntos = 0','for valor in fechas:',`    puntos ${sumar?'+=':'='} valor`,'print(puntos)'];
      const rastro=[[0,null,null,-1,'Antes de ejecutar, elige tu predicción.'],
        [1,null,null,-1,'Python guarda los cuatro resultados en una lista.'],
        [2,0,null,-1,'Se abre un lugar en la memoria para el total. Empieza en cero.']];
      let puntos=0;
      lista.forEach((v,i)=>{
        rastro.push([3,puntos,v,i,`El bucle toma el dato de la fecha ${i+1} y lo guarda en valor.`]);
        const antes=puntos;
        puntos=sumar?puntos+v:v;
        rastro.push([4,puntos,v,i,sumar?`Suma y guarda el resultado. ${antes} + ${v} = ${puntos}.`:`Reemplaza ${antes} por ${v}. Python olvida lo que había antes.`]);
      });
      rastro.push([5,puntos,lista.at(-1),-1,`Se acabó la lista. Python imprime ${puntos}. ${pronosticos?'Tus pronósticos suman':'Tu equipo consiguió'} ${total} puntos.`+
        (puntos!==total?' ¿En qué fecha se perdió la primera suma?':sumar?' Cada fecha se sumó una vez.':' Coinciden por casualidad. Cambia la primera fecha por una victoria.')]);
      const [fila,p,v,i,nota]=rastro[paso];
      q('fechas').innerHTML=lista.map((n,j)=>`<label class="${j===i?'lx-on':''}">Fecha ${j+1}<select data-fecha="${j}">${[3,1,0].map((x,k)=>`<option value="${x}" ${x===n?'selected':''}>${(pronosticos?['Exacto','Signo','Fallo']:['Gana','Iguala','Pierde'])[k]} · ${x}</option>`).join('')}</select></label>`).join('');
      q('lineas').innerHTML=lineas.map((t,j)=>`<div class="${fila===j+1?'lx-ejecutada':''}"><span>${j+1}</span>${t}</div>`).join('');
      q('estado').innerHTML=`<h3>${fila?'Línea '+fila+' · ':''}Memoria</h3>
        <div class="lx-cifras"><div>valor<strong>${v??'—'}</strong></div><div>puntos<strong>${p??'—'}</strong></div><div>Salida<strong>${fila===5?p:'—'}</strong></div></div>
        <p>${nota}</p>`;
      q('apuesta').innerHTML=`<h3>¿Qué imprimirá?</h3>${grupo('apostar',opciones,apuesta)}
        ${fila===5&&apuesta!==null?`<p role="status">${opciones[apuesta]===p?'Acertaste.':'Prueba otra vez. Sigue el valor de puntos en cada vuelta.'}</p>`:''}`;
      q('operador').innerHTML=grupo('operador',['= Reemplazar','+= Sumar'],operador);
      $(el,'[data-op=atr]').disabled=paso===0;
      $(el,'[data-op=paso]').disabled=$(el,'[data-op=fin]').disabled=fila===5;
      q('traza').innerHTML=`<h3>Lo que queda después de cada vuelta</h3><table><thead><tr><th>Fecha</th><th>Antes</th><th>Dato</th><th>Después</th><th>Meta</th></tr></thead>
        <tbody>${lista.map((x,j)=>`<tr class="${i===j?'lx-on':''}"><td>${j+1}</td><td>${paso>=3+2*j?rastro[3+2*j][1]:'—'}</td><td>${x}</td><td>${paso>=4+2*j?rastro[4+2*j][1]:'—'}</td><td>${M.suma(lista.slice(0,j+1))}</td></tr>`).join('')}</tbody></table>`;
    }
    el.onchange=e=>{
      const i=e.target.dataset.fecha;
      if(i===undefined)return;
      lista[i]=+e.target.value;apuesta=null;pintar();
      $(el,`[data-fecha="${i}"]`).focus({preventScroll:true});
    };
    acciones(el,(op,v)=>{
      if(op==='reset')iniciar();
      if(op==='operador'){operador=v;apuesta=null}
      if(op==='apostar'){apuesta=v;paso=0}
      if(op==='paso')paso++;
      if(op==='atr')paso--;
      if(op==='fin')paso=3+2*lista.length;
      pintar();
    });
    pintar();
  }

  function datos(el){
    const q=s=>$(el,'.lx-'+s);
    const filas=[['Luz',1,3],['El Bot',1,1],['Leo',1,3],['Luz',1,0],[' luz ',2,3],['El Bot',2,3],['Leo',2,null],['Leo',3,0],['LUZ',3,1]];
    const pasos=['Unir apodos','Conservar el último envío por fecha y persona','Apartar resultados pendientes'];
    const inicial=()=>sesion===11?[true,true,false]:[false,false,false];
    let activos=inicial(), foco=0;
    panel(el,sesion===3?'¿Qué filas se suman juntas?':'¿Quién va primero?', ({
        3:'Activa una regla a la vez y compara el total con el código de pandas.',
        11:'Luz y El Bot empatan. Desactiva la regla del último envío. ¿Quién se beneficia y qué fecha se contó dos veces?'
      })[sesion]||'Luz aparece con tres apodos y corrigió su primer envío. Reconstruye la tabla. ¿Cuántos puntos le corresponden?',
      `<h3>Envíos en orden de llegada</h3><p>Elige una fila para seguir sus puntos. El símbolo · indica un espacio.</p>
       <div class="lx-origen"></div>`,
      `<h3>Prueba las reglas de limpieza</h3><div class="lx-filtros"></div>
       <div class="lx-tabla" aria-live="polite"></div>`,
      `<div class="lx-pandas"></div><p class="lx-limite"><b>Prueba otra combinación.</b> Desactiva solo la tercera regla y mira cuántas fechas tiene Leo. Un cero cuenta como un partido jugado. Un resultado pendiente todavía puede cambiar la tabla.</p>`);
    function pintar(){
      const [unir,ultimo,apartar]=activos;
      const datos=filas.map(([nombre,fecha,p])=>[unir?nombre.trim().toLowerCase():nombre,fecha,p]);
      const nombre=s=>'“'+s.replaceAll(' ','·')+'”';
      const grupos=new Map();
      const salida=datos.map(([n,f,p],i)=>{
        const otro=datos.findLastIndex(([a,b])=>a===n&&b===f);
        if(ultimo&&otro>i)return 'Reemplazo en '+(otro+1);
        if(apartar&&p===null)return 'Pendiente';
        if(!grupos.has(n))grupos.set(n,[]);
        grupos.get(n).push(i);
        return nombre(n);
      });
      const [elegido]=datos[foco];
      const ids=grupos.get(elegido)||[];
      const suma=g=>M.suma(g.map(i=>datos[i][2]??0));
      q('origen').innerHTML=`<table><thead><tr><th>Fila</th><th>Apodo</th><th>Fecha</th><th>Pts.</th><th>Destino</th></tr></thead>
        <tbody>${filas.map(([n,f,p],i)=>`<tr data-fila class="${ids.includes(i)?'lx-on':''}"><td>${boton('foco',`<span class="vh">Fila </span>${i+1}`,i,i===foco)}</td><td>${nombre(n)}</td><td>${f}</td><td>${p??'—'}</td><td>${salida[i]}</td></tr>`).join('')}</tbody></table>`;
      q('filtros').innerHTML=pasos.map((t,i)=>boton('limpiar',(activos[i]?'✓ ':'+ ')+t,i,activos[i])).join('');
      q('tabla').innerHTML=`<h3>Tabla de posiciones</h3><table><thead><tr><th>Apodo</th><th>Filas</th><th>Puntos</th></tr></thead>
        <tbody>${[...grupos].sort((a,b)=>suma(b[1])-suma(a[1])).map(([n,g])=>`<tr class="${n===elegido?'lx-on':''}"><td>${nombre(n)}</td><td>${g.length}</td><td>${suma(g)}</td></tr>`).join('')}</tbody></table>
        <p><b>Fila ${foco+1}</b> · ${salida[foco]}</p>
        <p>${nombre(elegido)} suma las filas ${ids.map(i=>i+1).join(', ')}.</p>
        <p>${ids.map(i=>datos[i][2]??'(sin dato)').join(' + ')} → <b>${suma(ids)} puntos</b></p>
        <p>${activos.every(Boolean)?'Luz suma 4. Empata con El Bot. ¿Qué desempate propondrías?':'La suma ignora los valores pendientes. El conteo incluye todas las filas que llegan a la tabla.'}</p>`;
      q('pandas').innerHTML=`<h3>Tu receta en pandas</h3><div class="lx-lineas">${['df = envios.copy()',unir&&'df["apodo"] = df["apodo"].str.strip().str.lower()',ultimo&&'df = df.drop_duplicates(["apodo", "fecha"], keep="last")',apartar&&'df = df.dropna(subset=["pts"])','tabla = df.groupby("apodo", sort=False).agg(filas=("pts", "size"), puntos=("pts", "sum"))','tabla.sort_values("puntos", ascending=False, kind="stable")'].filter(Boolean).map(t=>`<div>${t}</div>`).join('')}</div>`;
    }
    acciones(el,(op,v)=>{
      if(op==='reset'){activos=inicial();foco=0}
      if(op==='limpiar')activos[v]=!activos[v];
      if(op==='foco')foco=v;
      pintar();
    });
    pintar();
  }


  function recta(el){
    const q=s=>$(el,'.lx-'+s);
    let datos,m,b,modo,indice;
    const x=n=>48+408*n/40,y=n=>328-292*n/10;
    function iniciar(){
      datos=[[4,1],[8,3],[10,1],[12,3],[15,4],[19,3],[22,5],[28,5],[32,7],[35,6]];
      m=.1;b=2;modo=0;indice=5;
    }
    iniciar();
    panel(el,'De faltas a tarjetas', 'Ajusta la recta a los partidos ficticios. ¿Qué cambia si añades uno con 39 faltas y ninguna tarjeta?',
      `<div class="lx-herramienta"></div><div class="lx-plano"></div><div class="lx-instruccion"></div>
      <div class="lx-inputs"><label>Faltas<input type="number" required min="0" max="40" value="39"></label><label>Tarjetas<input type="number" required min="0" max="10" value="0"></label></div>
      <div class="lx-grupo">${boton('insertar','Añadir partido')}${boton('quitar','Deshacer')}</div>`,
      `<div class="lx-ajuste" aria-live="polite"></div><div class="lx-grupo">${boton('ajustar','Buscar la mejor recta')}</div>
       <div class="lx-residuo"></div>`,
      `<p class="lx-limite"><b>Prueba de estrés.</b> Busca la mejor recta, añade el partido de 39 faltas y vuelve a ajustarla. ¿Cambió la predicción para 30 faltas? Elevar al cuadrado hace que un error grande pese mucho más que varios pequeños.</p>
      ${detalle('¿Por qué salen decimales?', '<p>La recta estima un promedio. Si da 4.5 para 30 faltas, imagina varios partidos parecidos, algunos con cuatro amarillas y otros con cinco. La regresión lineal también puede dar valores negativos. En ese caso el modelo necesita una revisión.</p>')}`);
    const entradas=el.querySelectorAll('input');
    function pintar(){
      const [mejorM,mejorB]=M.ajustar(datos);
      const pred=a=>a*m+b;
      const error=(u,v)=>M.media(datos.map(([a,t])=>(t-u*a-v)**2));
      const [a,t]=datos[indice];
      q('herramienta').innerHTML=grupo('herramienta',['Mover recta','Ver errores','Añadir punto'],modo);
      q('instruccion').innerHTML=`<p>${['Toca la mitad izquierda para subir o bajar el extremo izquierdo. La otra mitad controla el derecho.','Toca cerca de un partido. El segmento naranja muestra cuánto falló la recta.','Toca el gráfico para agregar un partido o usa las casillas de abajo.'][modo]}</p>
         ${modo===0?`<div class="lx-grupo">${['Izq. −','Izq. +','Der. −','Der. +'].map((t,i)=>boton('mover',t,i)).join('')}</div>`:''}`;
      q('plano').innerHTML=svg(382,`Recta y errores de ${datos.length} partidos. Para 30 faltas estima ${dec(pred(30))} amarillas.`,
        ejes(x,y,[0,10,20,30,40],[0,2,4,6,8,10],'Faltas','Amarillas')+
        `<clipPath id="lx-recorte"><rect x="42" y="30" width="420" height="305"/></clipPath><g clip-path="url(#lx-recorte)">
        ${linea(x(0),y(b),x(40),y(pred(40)),'style="stroke:#365ab7;stroke-width:4"')}
        ${datos.map(([u,v],i)=>linea(x(u),y(v),x(u),y(pred(u)),`style="stroke:#b34d1a;stroke-width:${indice===i?6:2}"`)+marca(i===indice?1:0,x(u),y(v))).join('')}</g>
        ${marca(2,x(0),y(b))} ${marca(2,x(40),y(pred(40)))}`);
      q('ajuste').innerHTML=`<h3>La regla de la recta</h3><p>Amarillas ≈ ${dec(m,3)} × faltas ${b<0?'−':'+'} ${dec(Math.abs(b),3)}</p>
        <p>Con 30 faltas esperamos <b>${dec(pred(30),2)} amarillas</b>.</p>
        <h3>Promedio de errores al cuadrado</h3>
        <div class="lx-cifras"><div>Tu recta<strong>${dec(error(m,b),3)}</strong></div><div>Mínimo<strong>${dec(error(mejorM,mejorB),3)}</strong></div></div>
        <p>${error(m,b)-error(mejorM,mejorB)<1e-8?'La recta ya tiene el menor error posible.':'Cuanto menor sea este número, mejor se ajusta la recta a estos partidos.'}</p>`;
      q('residuo').innerHTML=`<h3>Partido ${indice+1} de ${datos.length}</h3>
        <p>Con ${a} faltas hubo ${t} tarjetas. La recta estimó ${dec(pred(a),2)}.</p><p>Distancia al cuadrado · (${t} − ${dec(pred(a),2)})² ≈ <b>${dec((t-pred(a))**2,2)}</b></p>
        <p>Haz lo mismo con cada punto. Suma los cuadrados y divide entre ${datos.length}.</p><div class="lx-grupo">${boton('otro','Ver otro error')}</div>`;
      $(el,'[data-op=quitar]').disabled=datos.length===10;
      $(el,'[data-op=insertar]').disabled=datos.length>=30;
    }
    function mover(der,v){
      const alto=Math.max(0,Math.min(10,v));
      const final=der?alto:m*40+b;
      if(!der)b=alto;
      m=(final-b)/40;
    }
    function insertar(d){
      if(datos.length>=30)return;
      indice=datos.push(d)-1;modo=1;
    }
    moverPlano(q('plano'),(u,v)=>{
      if(modo===0)mover(u>.5,Math.round(100*v)/10);
      else if(modo===2)insertar([Math.round(40*u),Math.round(10*v)]);
      else{
        const dist=datos.map(([a,b])=>Math.hypot(x(a)-x(40*u),y(b)-y(10*v)));
        indice=dist.indexOf(Math.min(...dist));
      }
      pintar();
    });
    acciones(el,(op,v)=>{
      if(op==='reset'){iniciar();entradas.forEach(n=>n.value=n.defaultValue)}
      if(op==='herramienta')modo=v;
      if(op==='mover')mover(v>1,(v>1?m*40+b:b)+(v%2?.25:-.25));
      if(op==='ajustar')[m,b]=M.ajustar(datos);
      if(op==='otro')indice=(indice+1)%datos.length;
      if(op==='insertar'){
        for(const n of entradas)if(!n.reportValidity())return;
        insertar(Array.from(entradas,n=>n.valueAsNumber));
      }
      if(op==='quitar'){datos.pop();indice=Math.min(indice,datos.length-1)}
      pintar();
    });
    pintar();
  }

  function elo(el){
    const q=s=>$(el,'.lx-'+s);
    let partidos,k,rival;
    function iniciar(){partidos=[[1700,1],[1300,1],[1500,0]];k=30;rival=1700}
    iniciar();
    panel(el,'¿Todas las victorias valen igual?', 'Empiezas con 1500 puntos Elo. Compara las dos victorias y juega contra otro rival.',
      `<div class="lx-curva"></div><div class="lx-historia"></div>`,
      `<div class="lx-elo" aria-live="polite"></div><h3>Elige el Elo de tu rival</h3>
      <div class="lx-rival"></div><div class="lx-grupo">${resultados.map((t,i)=>boton('jugar',t,i)).join('')}</div>${boton('borrar','Deshacer partido')}
      <h3>Peso de cada partido (K)</h3><div class="lx-k"></div><p>K multiplica la sorpresa de cada resultado. Cambia K y vuelve a mirar toda la temporada.</p>`,
      `<p class="lx-limite">En cancha neutral, una victoria vale 1, un empate 0.5 y una derrota 0. La expectativa es el promedio que se espera de esos valores. Aquí cada fecha trae un rival nuevo con el puntaje indicado.</p>`);
    function pintar(){
      let puntos=1500;
      const hist=partidos.map(([r,s])=>{
        const antes=puntos, e=1/(1+10**((r-antes)/400));
        const delta=k*(s-e);
        puntos+=delta;
        return {antes,e,delta,r,s,puntos};
      });
      const x=i=>48+408*i/10,y=n=>328-(n-1100)*292/800;
      const ultimo=hist.at(-1);
      q('curva').innerHTML=svg(382,`Elo después de ${hist.length} fechas, ${dec(puntos)} puntos`,
        ejes(x,y,[0,2,4,6,8,10],[1100,1300,1500,1700,1900],'Fecha','Puntos Elo')+marca(0,x(0),y(1500))+
        hist.map(({antes,puntos,delta},i)=>linea(x(i),y(antes),x(i+1),y(puntos),'stroke-width="3"')+marca(delta<0?1:0,x(i+1),y(puntos))).join(''));
      q('historia').innerHTML=hist.length?`<table><thead><tr><th>Fecha</th><th>Rival</th><th>Logro</th><th>Esperado</th><th>Cambio</th></tr></thead>
        <tbody>${hist.map(({r,s,e,delta},i)=>`<tr><td>${i+1}</td><td>${r}</td><td>${s}</td><td>${dec(e,3)}</td><td>${signo(delta)}</td></tr>`).join('')}</tbody></table>`:'<p>Elige un rival y un resultado para jugar la primera fecha.</p>';
      q('elo').innerHTML=`<h3>Tu equipo · ${dec(puntos)} Elo</h3>`+
        (ultimo?`<p>Último partido · ${resultados[2-2*ultimo.s]} ante un rival con ${ultimo.r} puntos.</p>
        <p>Cambio = K × (logro − esperado)</p><p>${k} × (${ultimo.s} − ${dec(ultimo.e,3)}) ≈ <b>${signo(ultimo.delta)}</b></p>`:'')+
        `<p>${hist.length===10?'Fin de temporada. Deshaz la última fecha para ensayar otro resultado.':`Ante el siguiente rival esperas ${dec(1/(1+10**((rival-puntos)/400)),3)}. ¿Te conviene empatar?`}</p>`;
      q('rival').innerHTML=grupo('rival',[1300,1500,1700],[1300,1500,1700].indexOf(rival));
      q('k').innerHTML=grupo('k',[10,30,60],[10,30,60].indexOf(k));
      el.querySelectorAll('[data-op=jugar]').forEach(b=>b.disabled=hist.length===10);
      $(el,'[data-op=borrar]').disabled=!hist.length;
    }
    acciones(el,(op,v)=>{
      if(op==='reset')iniciar();
      if(op==='rival')rival=[1300,1500,1700][v];
      if(op==='k')k=[10,30,60][v];
      if(op==='jugar')partidos.push([rival,1-v/2]);
      if(op==='borrar')partidos.pop();
      pintar();
    });
    pintar();
  }

  const catalogo={jugadores,equipo,codigo,datos,elo,recta};
  const sesion=Number(document.body.dataset.sesion);
  const temas=['equipo','codigo','codigo','datos','equipo','elo','equipo','jugadores','recta','jugadores','codigo','datos','datos'];
  function abrir(){
    const nombre=temas[sesion] || (Object.hasOwn(catalogo,location.hash.slice(1))?location.hash.slice(1):'jugadores');
    const el=document.createElement('div');
    el.className='lx ancho';
    const contenedor=document.getElementById('laboratorio');
    contenedor.replaceChildren(el);
    catalogo[nombre](el);
    contenedor.hidden=false;
    if(temas[sesion]){
      document.querySelector('.ir-lab').hidden=false;
      document.querySelector('.indice a[href="#laboratorio"]').parentNode.hidden=false;
      el.insertAdjacentHTML('beforeend',`<a class="lx-link" href="laboratorio.html#${nombre}">Ver todos los experimentos →</a>`);
    }else{
      document.querySelectorAll('.lx-nav a').forEach(a=>{
        if(a.hash==='#'+nombre)a.setAttribute('aria-current','page');
        else a.removeAttribute('aria-current');
      });
    }
  }
  abrir();
  if(!temas[sesion]){
    // El salto al contenido no debe reemplazar el experimento en la URL.
    document.querySelector('.saltar').onclick=e=>{
      e.preventDefault();
      const seccion=document.getElementById('laboratorio');
      seccion.tabIndex=-1;
      seccion.focus({preventScroll:true});
      seccion.scrollIntoView();
    };
    window.addEventListener('hashchange',abrir);
  }
})();
