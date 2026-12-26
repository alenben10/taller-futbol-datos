const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../docs/modelos.js');

function cerca(a,b) {
  assert.ok(Math.abs(a-b)<1e-10, `${a} y ${b} no coinciden`);
}

test('Las fichas de prueba no se usan para entrenar', () => {
  const entrenamiento = new Set(M.entrenamiento.map(p=>p.slice(0,2).join()));
  assert.equal(entrenamiento.size,36);
  assert.equal(M.prueba.length,12);
  for (const p of M.prueba) assert.ok(!entrenamiento.has(p.slice(0,2).join()));
});

test('Ejemplo reproducible de sobreajuste con las fichas iniciales', () => {
  function evaluar(n) {
    const {raiz,modelos} = M.clasificar(M.entrenamiento,n,5,17);
    assert.equal(raiz.eje,0);
    assert.equal(raiz.corte,180.5);
    return [M.entrenamiento,M.prueba].map(d=>d.filter(p=>modelos[1](p)===p[2]).length);
  }
  assert.deepEqual(evaluar(4),[32,7]);
  assert.deepEqual(evaluar(8),[35,6]);
});

test('El voto de cada árbol coincide con su ruta y el bosque vota por mayoría relativa', () => {
  const {bosque,modelos,votos} = M.clasificar(M.entrenamiento,4,1,17);
  assert.equal(bosque.length,15);
  for (const t of bosque) {
    assert.equal(t.datos.length,36);
    assert.ok(t.datos.every(p=>M.entrenamiento.includes(p)));
  }
  assert.deepEqual(votos([180,73]),[7,5,3]);
  for (const p of M.entrenamiento) {
    assert.equal(modelos[0](p),p[2]);
    const cuenta = [0,0,0];
    for (const arbol of bosque) {
      let nodo = arbol;
      while (nodo.izq) nodo = p[nodo.eje]<=nodo.corte?nodo.izq:nodo.der;
      cuenta[nodo.clase]++;
    }
    assert.deepEqual(votos(p),cuenta);
    assert.equal(cuenta[modelos[2](p)],Math.max(...cuenta));
  }
});

test('Las 32 alineaciones conservan la probabilidad total y el promedio de goles', () => {
  for (let n=0;n<32;n++) {
    const titulares = Array.from({length:5},(_,i)=>(n>>i)&1);
    const {local,visita,matriz,resultado,juntos,ataque} = M.partido(titulares);
    cerca(local*100,ataque+(titulares[2]===0 && titulares[4]===1?4:0));
    assert.equal(juntos,titulares[2]===0 && titulares[4]===1);
    cerca(M.suma(resultado),1);
    cerca(M.suma(matriz.flat()),1);
    cerca(M.suma(matriz.map((fila,i)=>i*M.suma(fila))),4*local);
    cerca(M.suma(matriz.flatMap(fila=>fila.map((p,i)=>p*i))),4*visita);
    cerca(M.suma(matriz.map((fila,i)=>fila[i])),resultado[1]);
    cerca(M.suma(matriz.map((fila,i)=>M.suma(fila.slice(0,i)))),resultado[0]);
  }
});

test('El ajuste recupera una recta y minimiza la suma de errores al cuadrado', () => {
  assert.deepEqual(M.ajustar([[0,2],[2,6],[4,10]]),[2,2]);
  const datos = [[1,1],[2,1],[3,2],[4,6],[39,0]];
  const [m,b] = M.ajustar(datos);
  cerca(M.suma(datos.map(([x,y])=>m*x+b-y)),0);
  cerca(M.suma(datos.map(([x,y])=>x*(m*x+b-y))),0);
});
