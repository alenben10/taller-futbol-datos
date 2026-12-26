(() => {
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" aria-hidden="true" style="position:absolute">
<symbol id="reiniciar" viewBox="0 0 24 24"><path d="M3 4v6h6M4 10a8.5 8.5 0 1 1 .5 6"/></symbol>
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

  // La fila amplía el área del botón sin interferir con otros controles ni con la selección de texto.
  document.addEventListener('click', e => {
    const fila = e.target.closest('tr[data-fila]');
    if (!fila || e.target.closest('a, button, input, select, textarea, label') || !getSelection().isCollapsed) return;
    fila.querySelector('button[aria-pressed]')?.click();
  });
  if (document.body.classList.contains('laboratorios')) return;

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
        const estado = document.createElement('strong');
        estado.textContent = fila.dataset.fecha === hoy ? 'Hoy' : 'Próxima';
        fila.querySelector('time').append(estado);
      }
      if (n <= limite) return;
      const cerrada = document.createElement('div');
      cerrada.append(...enlace.childNodes);
      enlace.replaceWith(cerrada);
      cerrada.querySelector('.info>.icon').remove();
      cerrada.querySelector('.dibujo').insertAdjacentHTML('beforeend',
        '<svg class="icon" role="img" aria-label="Sesión cerrada"><use href="#lock"/></svg>');
    });
    const cuenta = document.createElement('p');
    cuenta.className = 'vh';
    cuenta.setAttribute('role', 'status');
    $('.filtros').after(cuenta);
    $('.filtros').hidden = false;
    const botones = [...document.querySelectorAll('.filtros button')];
    function filtrar() {
      const fase = new URLSearchParams(location.search).get('fase');
      const activa = botones.find(b => b.dataset.fase === fase) || botones[0];
      botones.forEach(b => b.setAttribute('aria-pressed', b === activa));
      filas.forEach(f => f.hidden = activa !== botones[0] && activa.dataset.fase !== f.dataset.grupo);
      const n = filas.filter(f => !f.hidden).length;
      cuenta.textContent = n === 1 ? '1 sesión' : n + ' sesiones';
      $('.aviso').hidden = !filas.some((f,i) => !f.hidden && i > limite);
    }
    botones.forEach(b => {
      b.onclick = () => {
        if (b.getAttribute('aria-pressed') === 'true') return;
        const url = new URL(location.href);
        if (b === botones[0]) url.searchParams.delete('fase');
        else url.searchParams.set('fase', b.dataset.fase);
        url.hash = 'sesiones';
        history.pushState(null, '', url);
        filtrar();
      };
    });
    window.addEventListener('popstate', filtrar);
    filtrar();
    return limite;
  }

  // Conserva los nodos originales para que Copiar siempre entregue el programa entero.
  function lectura(figura) {
    const lineas = [...figura.querySelectorAll('.ln')];
    if (lineas.length < 8 || figura.querySelector('input')) return;
    const pre = figura.querySelector('pre');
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
    function mostrar(inicial = false) {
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
      if (!inicial) {
        pre.scrollLeft = 0;
        ajustarTeclado(pre);
      }
    }
    atras.onclick = () => { paso--; mostrar(); };
    adelante.onclick = () => { paso++; mostrar(); };
    todo.onclick = () => { completo = !completo; mostrar(); };
    mostrar(true);
  }

  const limite = Number.isNaN(sesion) ? calendario() : sesion;
  if (!Number.isNaN(sesion)) {
    document.querySelectorAll('figure.codigo:not(#cr-codigo)').forEach(lectura);
  }

  function indice() {
    const nav = $('.indice');
    const lista = nav.querySelector('ol');
    const enlaces = [...lista.querySelectorAll('li:not([hidden]) a')];
    const secciones = enlaces.map(a => document.getElementById(a.hash.slice(1)));
    const corto = document.createElement('form');
    corto.innerHTML = '<label for="seccion">Sección</label><select id="seccion"></select><button type="submit">Ir</button>';
    const selector = corto.querySelector('select');
    enlaces.forEach((a,i) => selector.add(new Option((i+1) + '. ' + a.textContent, a.hash)));
    corto.onsubmit = e => {
      e.preventDefault();
      location.hash = selector.value;
    };
    nav.append(corto);
    // Si no caben todos los enlaces, el selector permite saltar a cualquiera.
    function ajustar() {
      lista.hidden = false;
      const compacto = lista.scrollWidth > lista.clientWidth || window.innerWidth < 800;
      lista.hidden = compacto;
      corto.hidden = !compacto;
    }
    ajustar();
    let anterior;
    function destacar() {
      // Una sección que comienza en el primer quinto de la pantalla ya está en lectura.
      const umbral = Math.max(nav.offsetHeight + 16, window.innerHeight / 5);
      const activa = secciones.findLastIndex(s => s.getBoundingClientRect().top <= umbral);
      if (anterior === activa) return;
      enlaces[anterior]?.removeAttribute('aria-current');
      enlaces[activa]?.setAttribute('aria-current','location');
      if (!corto.contains(document.activeElement)) selector.selectedIndex = Math.max(activa,0);
      anterior = activa;
    }
    function actualizar() {
      ajustar();
      destacar();
    }
    document.fonts.ready.then(actualizar);
    window.addEventListener('resize', actualizar);
    window.addEventListener('scroll', destacar, {passive:true});
    destacar();
  }

  const {actividades, montar} = window.ejemplos;
  const recorridos = window.recorridos?.catalogo || [];
  const actual = recorridos.find(r => r.sesion === sesion);
  if (actual) {
    window.recorridos.montar($('.recorrido'), actual);
    $('#en-accion').hidden = false;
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

  if ($('.indice')) indice();
  function ajustarTeclado(el) {
    if (el.scrollWidth > el.clientWidth) el.tabIndex = 0;
    else el.removeAttribute('tabindex');
  }
  const desbordamiento = new ResizeObserver(entradas => {
    for (const {target} of entradas) ajustarTeclado(target);
  });
  document.querySelectorAll('.tabla, .salida, .texto, .codigo pre').forEach(el => desbordamiento.observe(el));

  const dialogo = document.createElement('dialog');
  dialogo.setAttribute('aria-labelledby','titulo-ejemplos');
  dialogo.innerHTML = `<div><h2 id="titulo-ejemplos">Ejemplos</h2>
    <button type="button" aria-label="Cerrar ejemplos">×</button></div>
    <div class="selector-ejemplos">
      <select aria-label="Elige una sesión" autofocus></select>
      <select aria-label="Elige un ejemplo"></select>
    </div><div></div>`;
  document.body.append(dialogo);
  const [grupo, selector] = dialogo.querySelectorAll('select');
  const panel = dialogo.lastChild;
  const lista = [...recorridos, ...actividades];
  for (let i = 0; i <= limite; i++) grupo.add(new Option('Sesión ' + i, i));
  grupo.value = Number.isNaN(sesion) ? 0 : sesion;
  function cargarEjemplo() {
    const elegido = lista[selector.value];
    panel.className = '';
    if (elegido.crear) window.recorridos.montar(panel, elegido);
    else montar(panel, elegido);
    panel.scrollTop = 0;
  }
  grupo.onchange = () => {
    selector.replaceChildren();
    lista.forEach((a,i) => {
      if (a.sesion === Number(grupo.value)) {
        const nombre = a.crear ? 'Código en acción' : a.titulo;
        selector.add(new Option(nombre, i));
      }
    });
    cargarEjemplo();
  };
  selector.onchange = cargarEjemplo;
  dialogo.querySelector('button').onclick = () => dialogo.close();
  document.querySelectorAll('[data-ejemplos]').forEach(b => {
    b.hidden = false;
    b.onclick = () => {
      if (!selector.options.length) grupo.onchange();
      dialogo.showModal();
    };
  });
})();
