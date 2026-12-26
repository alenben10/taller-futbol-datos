(() => {
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" aria-hidden="true" style="position:absolute">
<symbol id="arrow" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></symbol>
<symbol id="calendar" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/></symbol>
<symbol id="play" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><path d="M10 8.5v7l5-3.5z" fill="currentColor" stroke-width="1.5"/></symbol>
<symbol id="book" viewBox="0 0 24 24"><path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14"/></symbol>
<symbol id="sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5" fill="#ffbf38"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4"/></symbol>
<symbol id="moon" viewBox="0 0 24 24"><path d="M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z"/></symbol>
<symbol id="lock" viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/></symbol>
</svg>`);
  const $ = selector => document.querySelector(selector);
  const sesion = Number(document.body.dataset.sesion);
  const tema = $('#tema');
  function cambiarTema(oscuro) {
    document.documentElement.dataset.theme = oscuro ? 'dark' : 'light';
    tema.setAttribute('aria-pressed', oscuro);
  }
  cambiarTema(matchMedia('(prefers-color-scheme: dark)').matches);
  try {
    const guardado = localStorage.getItem('taller-tema');
    if (guardado) cambiarTema(guardado === 'dark');
  } catch {}
  tema.hidden = false;
  tema.onclick = () => {
    cambiarTema(tema.getAttribute('aria-pressed') !== 'true');
    try { localStorage.setItem('taller-tema', document.documentElement.dataset.theme); } catch {}
  };

  function calendario() {
    // ?todas abre el calendario completo. ?hoy=2027-01-10 simula otra fecha.
    const params = new URLSearchParams(location.search);
    const hoy = params.get('hoy') || new Date().toLocaleDateString('sv-SE');
    const filas = [...document.querySelectorAll('li[data-fecha]')];
    const proxima = filas.findIndex(f => f.dataset.fecha >= hoy);
    const limite = proxima < 0 || params.has('todas') ? filas.length - 1 : proxima;
    filas.forEach((fila, n) => {
      const enlace = fila.querySelector('a');
      if (n === proxima) {
        fila.classList.add('hoy');
        fila.querySelector('time').append(' · Próxima sesión');
      }
      if (n <= limite) return;
      const cerrada = document.createElement('div');
      cerrada.append(...enlace.childNodes);
      enlace.replaceWith(cerrada);
      cerrada.querySelector('.info>.icon').remove();
      cerrada.querySelector('.dibujo').insertAdjacentHTML('beforeend',
        '<svg class="icon" role="img" aria-label="Sesión cerrada"><use href="#lock"/></svg>');
    });
    $('.filtros').hidden = false;
    document.querySelectorAll('.filtros button').forEach(b => {
      b.onclick = () => {
        $('.filtros [aria-pressed=true]').setAttribute('aria-pressed', false);
        b.setAttribute('aria-pressed', true);
        filas.forEach(f => f.hidden = b.dataset.fase !== '-1' && b.dataset.fase !== f.dataset.grupo);
      };
    });
    return limite;
  }

  // Conserva los nodos originales para que Copiar siempre entregue el programa entero.
  function lectura(figura) {
    const lineas = [...figura.querySelectorAll('.ln')];
    if (lineas.length < 8 || figura.querySelector('input')) return;
    const notas = [...figura.querySelectorAll('.codigo-notas li')];
    const partes = [];
    // Respetamos los comentarios de la lección y las expresiones de varias líneas.
    let inicio = 0, abiertos = 0;
    lineas.forEach((linea, i) => {
      linea.dataset.num = i + 1;
      const texto = linea.textContent.trim();
      const anterior = lineas[i - 1]?.textContent.trim();
      const corte = texto.startsWith('#') || !anterior || /^(for |if |def )/.test(texto);
      if (!abiertos && texto && i - inicio >= 2 && (corte || i - inicio >= 6)
          && !anterior?.endsWith(':') && !anterior?.startsWith('#')) {
        partes.push(i);
        inicio = i;
      }
      for (const nodo of linea.childNodes) {
        if (nodo.nodeType !== Node.TEXT_NODE) continue;
        for (const caracter of nodo.textContent) {
          if ('([{'.includes(caracter)) abiertos++;
          if (')]}'.includes(caracter)) abiertos--;
        }
      }
    });
    if (lineas.length - inicio < 2) partes.pop();
    partes.push(lineas.length);
    if (partes.length < 2) return;
    const panel = document.createElement('div');
    panel.className = 'lectura';
    panel.innerHTML = '<span aria-live="polite"></span><button aria-label="Paso anterior">←</button><button aria-label="Paso siguiente">→</button><button class="todo">Ver todo</button>';
    figura.querySelector('.codigo-bar').after(panel);
    figura.querySelector('[data-copiar]')?.replaceChildren('Copiar todo');
    const [etiqueta, atras, adelante, todo] = panel.children;
    let paso = 0, completo = false;
    function mostrar() {
      const desde = partes[paso - 1] || 0;
      const hasta = partes[paso];
      etiqueta.textContent = completo ? lineas.length + ' líneas' : 'Paso ' + (paso + 1) + ' de ' + partes.length;
      atras.disabled = paso === 0;
      adelante.disabled = paso === partes.length - 1;
      atras.hidden = adelante.hidden = completo;
      todo.textContent = completo ? 'Por pasos' : 'Ver todo';
      lineas.forEach((l, i) => l.hidden = !completo && (i < desde || i >= hasta));
      notas.forEach(n => {
        const num = +n.style.getPropertyValue('--l');
        n.hidden = !completo && (num <= desde || num > hasta);
      });
      if (notas.length) notas[0].parentNode.hidden = notas.every(n => n.hidden);
    }
    atras.onclick = () => { paso--; mostrar(); };
    adelante.onclick = () => { paso++; mostrar(); };
    todo.onclick = () => { completo = !completo; mostrar(); };
    mostrar();
  }

  const limite = Number.isNaN(sesion) ? calendario() : sesion;
  if (!Number.isNaN(sesion)) {
    document.querySelectorAll('figure.codigo:not(#cr-codigo)').forEach(lectura);
    const secciones = [...document.querySelectorAll('.parte[id]')];
    const enlaces = [...document.querySelectorAll('.indice a')];
    function destacar() {
      const actual = secciones.filter(s => s.getBoundingClientRect().top < 110).pop();
      enlaces.forEach(a => {
        if (actual && a.hash === '#' + actual.id) a.setAttribute('aria-current','location');
        else a.removeAttribute('aria-current');
      });
    }
    window.addEventListener('scroll', destacar, {passive:true});
    destacar();
  }

  const {actividades, montar} = window.ejemplos;
  const recorridos = window.recorridos?.catalogo || [];
  const actual = recorridos.find(r => r.sesion === sesion);
  if (actual) {
    window.recorridos.montar($('.recorrido'), actual);
    $('#en-accion').hidden = false;
    $('.ir-codigo').hidden = false;
    $('.indice a[href="#en-accion"]').parentNode.hidden = false;
  }
  actividades.filter(a => a.sesion === sesion).forEach(a => {
    let sitio = $('#muestra');
    if (a.bloque) {
      sitio = document.createElement('div');
      $('#' + a.bloque + ' h3').after(sitio);
    }
    montar(sitio, a);
  });

  const dialogo = document.createElement('dialog');
  dialogo.setAttribute('aria-labelledby','titulo-ejemplos');
  dialogo.innerHTML = '<div><h2 id="titulo-ejemplos">Ejemplos interactivos</h2><button aria-label="Cerrar">×</button></div><select aria-label="Elige un ejemplo"></select><div></div>';
  document.body.append(dialogo);
  const selector = dialogo.querySelector('select');
  const lista = [];
  function opciones(titulo, ejemplos) {
    const grupo = document.createElement('optgroup');
    grupo.label = titulo;
    for (const a of ejemplos) {
      if (a.sesion > limite) continue;
      lista.push(a);
      grupo.append(new Option('Sesión ' + a.sesion + ' · ' + a.titulo));
    }
    if (grupo.children.length) selector.append(grupo);
  }
  opciones('Código en acción', recorridos);
  opciones('Ejemplos breves', actividades);
  selector.selectedIndex = Math.max(0, lista.findIndex(a => a.sesion === sesion));
  selector.onchange = () => {
    const elegido = lista[selector.selectedIndex];
    const panel = dialogo.lastChild;
    panel.className = '';
    if (elegido.crear) window.recorridos.montar(panel, elegido);
    else montar(panel, elegido);
    dialogo.scrollTop = 0;
  };
  dialogo.querySelector('button').onclick = () => dialogo.close();
  document.querySelectorAll('[data-ejemplos]').forEach(b => {
    b.hidden = false;
    b.onclick = () => { selector.onchange(); dialogo.showModal(); };
  });
})();
