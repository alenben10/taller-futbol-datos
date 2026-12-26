// Modelos pequeños para que se puedan inspeccionar en el navegador.
const Modelos = (() => {
  const suma = xs => xs.reduce((a,b) => a+b, 0);
  const media = xs => suma(xs) / xs.length;
  function azar(semilla) {
    return () => {
      semilla = (Math.imul(semilla, 1664525) + 1013904223) >>> 0;
      return semilla / 4294967296;
    };
  }

  // Clasificación. [estatura en cm, peso en kg, posición observada].
  const entrenamiento = [
    [162,57,0],[165,60,0],[168,62,0],[170,64,0],[172,60,0],[174,69,0],
    [177,65,0],[180,68,0],[179,74,0],[170,70,0],[166,66,0],[173,75,0],
    [167,71,1],[175,72,1],[177,76,1],[174,79,1],[178,81,1],[182,79,1],
    [185,84,1],[181,86,1],[187,78,1],[190,88,1],[183,75,1],[179,70,1],
    [181,72,2],[183,67,2],[186,70,2],[189,76,2],[191,74,2],[193,82,2],
    [195,85,2],[198,92,2],[191,91,2],[194,78,2],[186,81,2],[183,86,2]
  ];
  const prueba = [[163,60,0],[169,66,0],[180,71,0],[176,77,0],
    [172,74,1],[181,79,1],[184,82,1],[191,84,1],
    [182,78,2],[186,72,2],[189,83,2],[196,87,2]];
  const conteo = etiquetas => [0,1,2].map(c => etiquetas.filter(v=>v===c).length);
  const ganador = votos => votos.indexOf(Math.max(...votos));
  function impureza(grupo) {
    const n = grupo.length;
    return n - suma(conteo(grupo.map(p=>p[2])).map(c=>c*c/n));
  }
  // CART. En el bosque se sortea una de las dos columnas en cada nodo.
  function arbol(datos, profundidad, random) {
    const votos = conteo(datos.map(p=>p[2]));
    const nodo = {datos,votos,clase:ganador(votos)};
    if (!profundidad || votos.includes(datos.length)) return nodo;
    const columnas = random ? [Number(random() < .5)] : [0,1];
    let mejor = Infinity;
    for (const eje of columnas) {
      const valores = [...new Set(datos.map(p=>p[eje]))].sort((a,b)=>a-b);
      for (let j=1; j<valores.length; j++) {
        const corte = (valores[j-1]+valores[j])/2;
        const izq = datos.filter(p=>p[eje]<=corte);
        const der = datos.filter(p=>p[eje]>corte);
        const error = impureza(izq)+impureza(der);
        if (error < mejor) {
          mejor = error;
          Object.assign(nodo,{eje,corte,izq,der});
        }
      }
    }
    if (nodo.izq) {
      nodo.izq = arbol(nodo.izq, profundidad-1, random);
      nodo.der = arbol(nodo.der, profundidad-1, random);
    }
    return nodo;
  }
  function hoja(nodo,p) {
    while (nodo.izq) nodo = p[nodo.eje]<=nodo.corte?nodo.izq:nodo.der;
    return nodo;
  }
  function clasificar(datos, profundidad, k, semilla) {
    const random = azar(semilla);
    const bosque = Array.from({length:15},()=>arbol(datos.map(()=>datos[Math.floor(random()*datos.length)]),profundidad,random));
    const raiz = arbol(datos,profundidad);
    // Los dos ejes del mapa abarcan 40 unidades. Una unidad pesa igual en ambos.
    const vecinos = p => datos.map(q=>({q,d:Math.hypot(q[0]-p[0],q[1]-p[1])}))
      .sort((a,b)=>a.d-b.d).slice(0,k);
    const votos = p => conteo(bosque.map(t=>hoja(t,p).clase));
    const modelos = [p=>ganador(conteo(vecinos(p).map(v=>v.q[2]))),
      p=>hoja(raiz,p).clase, p=>ganador(votos(p))];
    return {raiz,bosque,vecinos,votos,modelos};
  }

  // Fútbol 5. Puntuaciones y reglas inventadas, visibles en el laboratorio.
  const jugadores = [
    [['Uma',2,9],['Leo',5,6]], [['Sol',3,9],['Paz',7,5]],
    [['Luz',8,4],['Max',5,8]], [['Ana',6,6],['Teo',9,3]],
    [['Nico',9,2],['Isa',6,6]]
  ];
  function partido(indices) {
    const once = indices.map((j,i)=>jugadores[i][j]);
    const ataque = suma(once.map(j=>j[1])), defensa = suma(once.map(j=>j[2]));
    const juntos = indices[2]===0 && indices[4]===1;
    const local = (ataque+(juntos?4:0))/100, visita = (60-defensa)/100;
    // Número de goles tras cuatro intentos independientes.
    const goles = p => [1,4,6,4,1].map((c,i)=>c*p**i*(1-p)**(4-i));
    const matriz = goles(local).map(a=>goles(visita).map(b=>a*b));
    const resultado = [0,0,0];
    matriz.forEach((fila,i)=>fila.forEach((v,j)=>resultado[i>j?0:i===j?1:2]+=v));
    return {once,ataque,defensa,juntos,local,visita,matriz,resultado};
  }

  function ajustar(datos) {
    const x = media(datos.map(p=>p[0])), y = media(datos.map(p=>p[1]));
    const m = suma(datos.map(([a,b])=>(a-x)*(b-y))) / suma(datos.map(([a])=>(a-x)**2));
    return [m,y-m*x];
  }
  return {suma,media,azar,entrenamiento,prueba,conteo,ganador,impureza,hoja,clasificar,jugadores,partido,ajustar};
})();
if (typeof module !== 'undefined') module.exports = Modelos;
