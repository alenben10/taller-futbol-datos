/* Taller de fútbol y datos. Comportamiento común a las 13 páginas.
   Cada componente arranca dentro de su propio try, así un error en uno
   no apaga los demás. La página funciona sin localStorage. */
{
const doc = document, raiz = doc.documentElement;
raiz.classList.add('js');
const SES = doc.body.dataset.sesion || 'xx';
const PRE = 'taller-lean:s' + SES + ':';

/* Memoria del navegador, siempre dentro de try */
let hayMemoria = false;
try {
  const k = PRE + '__prueba';
  localStorage.setItem(k, '1'); localStorage.removeItem(k); hayMemoria = true;
} catch (e) { hayMemoria = false; }
const get = (id, def) => {
  if (!hayMemoria) return def;
  try { const v = localStorage.getItem(PRE + id); return v === null ? def : JSON.parse(v); }
  catch (e) { return def; }
};
const set = (id, v) => {
  if (!hayMemoria) return;
  try { localStorage.setItem(PRE + id, JSON.stringify(v)); } catch (e) {}
};
const del = (id) => {
  if (!hayMemoria) return;
  try { localStorage.removeItem(PRE + id); } catch (e) {}
};

/* Normaliza texto para comparar respuestas */
const norm = s => String(s).toLowerCase().normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').replace(/[\u201c\u201d]/g, '"')
  .replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ').trim();
const sinEspacios = s => norm(s).replace(/\s+/g, '');
const numero = s => {
  const t = String(s).trim().replace(/\s|%/g, '').replace(',', '.');
  return t === '' || isNaN(+t) ? null : +t;
};

/* Copiar con plan B: si el portapapeles falla, selecciona el texto */
const copiar = (texto, nodo, aviso) => {
  const plan = () => {
    // Al seleccionar el código renderizado se pierden líneas ocultas o vacías.
    const campo = doc.createElement('textarea');
    campo.readOnly = true;
    campo.value = texto;
    campo.rows = 4;
    campo.spellcheck = false;
    campo.setAttribute('aria-label', 'Texto completo para copiar');
    nodo.before(campo);
    campo.focus();
    campo.select();
    campo.addEventListener('blur', () => campo.remove(), {once:true});
    aviso?.('Texto seleccionado. Cópialo con Ctrl+C o con el menú de tu celular.');
  };
  try {
    if (!navigator.clipboard || !navigator.clipboard.writeText) { plan(); return; }
    navigator.clipboard.writeText(texto).then(
      () => { if (aviso) aviso('Copiado.'); }, plan);
  } catch (e) { plan(); }
};

const textoDeCodigo = pre => [...pre.querySelectorAll('.ln')].map(l => {
  const c = l.cloneNode(true);
  c.querySelectorAll('input.hueco').forEach(i => i.replaceWith(i.value || '____'));
  return c.textContent;
}).join('\n');

const avisador = (cont, cls) => {
  let p = cont.querySelector('.' + cls);
  return msg => {
    if (!p) { p = doc.createElement('p'); p.className = cls; p.setAttribute('aria-live', 'polite'); cont.appendChild(p); }
    p.textContent = msg;
  };
};

const arranca = (nombre, fn) => { try { fn(); } catch (e) { console.error('Componente ' + nombre, e); } };

/* 1. Campos que se guardan solos: todo input, textarea o select con id */
arranca('campos', () => {
  doc.querySelectorAll('main input[id], main textarea[id], main select[id]').forEach(el => {
    if (el.hasAttribute('data-no-guardar')) return;
    const v = get('campo:' + el.id);
    if (v !== undefined) {
      if (el.type === 'checkbox' || el.type === 'radio') el.checked = !!v;
      else el.value = v;
    }
    const guarda = () => {
      if (el.type === 'radio') {
        doc.querySelectorAll('input[type=radio][name="' + el.name + '"]').forEach(r => { if (r.id) set('campo:' + r.id, r.checked); });
      } else set('campo:' + el.id, el.type === 'checkbox' ? el.checked : el.value);
    };
    el.addEventListener('change', guarda);
    if (el.type !== 'checkbox' && el.type !== 'radio') el.addEventListener('input', guarda);
  });
});

/* 2. Botones de copiar en código y en el mensaje inicial de IA */
arranca('copiar', () => {
  doc.querySelectorAll('[data-copiar]').forEach(b => {
    const caja = b.closest('.codigo, .prompt');
    if (!caja) return;
    const pre = caja.querySelector('pre');
    const aviso = avisador(caja, 'copiado-aviso');
    b.addEventListener('click', () => {
      const t = caja.classList.contains('codigo') ? textoDeCodigo(pre) : pre.textContent;
      copiar(t, pre, aviso);
    });
  });
});

// Al editar una respuesta, el aviso anterior ya no describe el nuevo intento.
function relacionarAviso(campo, aviso) {
  if (!aviso.id) aviso.id = campo.id + '-aviso';
  campo.setAttribute('aria-describedby', aviso.id);
  campo.addEventListener('input', () => {
    campo.removeAttribute('aria-invalid');
    campo.classList.remove('no', 'ok');
    aviso.textContent = '';
  });
}

/* 3. Cajas de predicción: primero comprometerse, después ver la salida */
arranca('prediccion', () => {
  doc.querySelectorAll('.prediccion[id]').forEach(box => {
    const btn = box.querySelector('.pred-ver');
    const real = box.querySelector('.pred-real');
    const tu = box.querySelector('.pred-tu');
    const fb = box.querySelector('.pred-fb');
    const opciones = box.querySelectorAll('textarea, input');
    const textoBoton = btn.textContent;
    opciones.forEach(c => relacionarAviso(c, fb));
    box.addEventListener('input', () => {
      opciones.forEach(c => c.removeAttribute('aria-invalid'));
      if (!box.classList.contains('vista')) return;
      box.classList.remove('vista');
      btn.textContent = textoBoton;
      btn.disabled = false;
      del('pred:' + box.id);
    });
    const campo = () => {
      const t = box.querySelector('textarea, input[type=text]');
      if (t) return t.value.trim();
      const r = box.querySelector('input[type=radio]:checked');
      return r ? r.value : '';
    };
    const muestra = () => {
      const v = campo();
      opciones.forEach(c => c.removeAttribute('aria-invalid'));
      box.classList.add('vista');
      if (real) real.hidden = false;
      if (tu) tu.textContent = 'Tu predicción: ' + v;
      const salida = box.querySelector('.salida');
      if (fb && salida) {
        const r = box.querySelector('input[type=radio]:checked');
        const igual = r ? r.dataset.ok === '1'
          : sinEspacios(v) === sinEspacios(salida.textContent);
        fb.className = 'fb pred-fb ' + (igual ? 'ok' : '');
        fb.textContent = igual ? 'Coincide con tu predicción.'
          : 'Compara tu predicción con la salida. Busca la línea que hace la diferencia.';
      }
      btn.textContent = 'Resultado visible';
      btn.disabled = true;
    };
    if (get('pred:' + box.id) && campo()) muestra();
    btn.addEventListener('click', () => {
      if (!campo()) {
        fb.className = 'fb pred-fb no';
        fb.textContent = 'Primero indica tu predicción.';
        opciones.forEach(c => c.setAttribute('aria-invalid','true'));
        opciones[0]?.focus();
        return;
      }
      set('pred:' + box.id, 1);
      muestra();
    });
  });
});

/* 4. Opción múltiple: respuesta inmediata con la razón, sin puntaje */
arranca('pregunta', () => {
  doc.querySelectorAll('.pregunta').forEach(q => {
    const fb = q.querySelector('.fb');
    q.querySelectorAll('.op').forEach(op => {
      op.addEventListener('click', () => {
        const bien = op.dataset.ok === '1';
        q.querySelectorAll('.op').forEach(o => { o.removeAttribute('data-r'); o.setAttribute('aria-pressed', 'false'); });
        op.dataset.r = bien ? 'ok' : 'no';
        op.setAttribute('aria-pressed', 'true');
        const porque = op.parentElement.querySelector('.porque');
        fb.className = 'fb ' + (bien ? 'ok' : 'no');
        fb.innerHTML = '';
        const b = doc.createElement('b');
        b.textContent = bien ? 'Sí. ' : 'Todavía no. ';
        fb.appendChild(b);
        fb.appendChild(doc.createTextNode(porque ? porque.textContent : ''));
      });
    });
  });
});

/* 5. Respuesta corta: texto o número, con tolerancia */
arranca('respuesta', () => {
  doc.querySelectorAll('.respuesta[id]').forEach(r => {
    const inp = r.querySelector('input');
    const fb = r.querySelector('.fb');
    const ver = r.querySelector('.resp-ver');
    const porque = r.querySelector('.porque');
    const acepta = (r.dataset.acepta || '').split('|');
    const tol = +(r.dataset.tolerancia || 0);
    relacionarAviso(inp, fb);
    let intentos = 0;
    const revisa = () => {
      const v = inp.value;
      if (!v.trim()) { inp.setAttribute('aria-invalid','true'); inp.focus(); fb.className = 'fb no'; fb.textContent = 'Escribe tu respuesta.'; return; }
      let bien;
      if (r.dataset.tipo === 'numero') {
        const n = numero(v);
        bien = n !== null && acepta.some(a => Math.abs(n - numero(a)) <= tol + 1e-9);
      } else bien = acepta.some(a => sinEspacios(a) === sinEspacios(v));
      inp.setAttribute('aria-invalid', !bien);
      intentos++;
      fb.className = 'fb ' + (bien ? 'ok' : 'no');
      fb.textContent = bien ? 'Sí. ' + (porque ? porque.textContent : '')
        : (r.dataset.pista && intentos === 1 ? 'Pista: ' + r.dataset.pista : 'Revisa tu respuesta e inténtalo otra vez.');
      if (ver) ver.hidden = bien || intentos < 2;
    };
    r.querySelector('.resp-ok').addEventListener('click', revisa);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); revisa(); } });
    if (ver) ver.addEventListener('click', () => {
      fb.className = 'fb';
      fb.textContent = 'Respuesta: ' + acepta[0] + '. ' + (porque ? porque.textContent : '');
    });
  });
});

/* 6. Huecos en ejemplos incompletos */
arranca('huecos', () => {
  doc.querySelectorAll('.codigo[data-huecos]').forEach(c => {
    const btn = c.querySelector('.huecos-ok');
    const fb = c.querySelector('.huecos-fb');
    const hs = [...c.querySelectorAll('input.hueco')];
    const lineas = [...c.querySelectorAll('.ln')];
    hs.forEach((h, i) => {
      const linea = lineas.indexOf(h.closest('.ln')) + 1;
      h.setAttribute('aria-label', 'Hueco ' + (i+1) + ', línea ' + linea);
      relacionarAviso(h, fb);
    });
    btn.addEventListener('click', () => {
      let buenos = 0, vacios = 0;
      hs.forEach(h => {
        h.classList.remove('ok', 'no');
        if (!h.value.trim()) { h.setAttribute('aria-invalid','true'); vacios++; return; }
        const ok = h.dataset.acepta.split('|').some(a => sinEspacios(a) === sinEspacios(h.value));
        h.setAttribute('aria-invalid', !ok);
        h.classList.add(ok ? 'ok' : 'no'); if (ok) buenos++;
      });
      const malos = hs.length - buenos;
      const revisar = hs.find(h=>!h.value.trim()) || hs.find(h=>h.classList.contains('no'));
      if (revisar) revisar.focus();
      fb.textContent = vacios ? (vacios === 1 ? 'Te falta llenar 1 hueco.' : 'Te quedan por completar ' + vacios + ' huecos.')
        : !malos ? 'Todos los huecos están bien. Ahora escríbelo ' + (window.TL_EDITOR || 'en Colab') + ' y ejecútalo.'
        : malos === 1 ? 'Revisa el hueco ' + (hs.indexOf(revisar)+1) + '. Prueba otro valor.'
        : 'Hay ' + malos + ' errores. Empieza por el hueco ' + (hs.indexOf(revisar)+1) + '.';
    });
  });
});

/* 7. Problemas de Parsons: tocar para mover, teclado para ordenar */
arranca('parsons', () => {
  doc.querySelectorAll('.parsons[id]').forEach(pz => {
    const banco = pz.querySelector('.pz-banco');
    const prog = pz.querySelector('.pz-prog');
    const fb = pz.querySelector('.pz-fb');
    const mover = pz.querySelector('.pz-mover');
    const lineas = [...banco.querySelectorAll('li')];
    const original = lineas.slice();
    let sel = null;
    const vacio = (ol, txt) => {
      const v = ol.querySelector('.pz-vacio');
      const hay = ol.querySelectorAll('li:not(.pz-vacio)').length > 0;
      if (!hay && !v) { const p = doc.createElement('li'); p.className = 'pz-vacio'; p.textContent = txt; ol.appendChild(p); }
      if (hay && v) v.remove();
    };
    const refresca = () => {
      vacio(banco, 'Ya usaste todas las líneas.');
      vacio(prog, 'Elige una línea para empezar tu programa.');
      prog.querySelectorAll('.pz-l').forEach(b => b.setAttribute('aria-pressed', b === sel ? 'true' : 'false'));
      mover.hidden = !sel;
      prog.querySelectorAll('li').forEach(li => li.classList.remove('mal'));
    };
    const elegir = b => { sel = b; refresca(); if (b) b.focus(); };
    const mueve = d => {
      if (!sel) return;
      const li = sel.parentElement;
      if (d < 0 && li.previousElementSibling) prog.insertBefore(li, li.previousElementSibling);
      if (d > 0 && li.nextElementSibling) prog.insertBefore(li.nextElementSibling, li);
      sel.focus(); fb.textContent = ''; refresca();
    };
    const quita = () => {
      if (!sel) return;
      const li = sel.parentElement;
      li.classList.remove('mal');
      const i = original.indexOf(li);
      const despues = original.slice(i + 1).find(x => x.parentElement === banco);
      banco.insertBefore(li, despues || null);
      const b = sel;
      b.removeAttribute('aria-pressed');
      sel = null;
      refresca();
      b.focus();
      fb.textContent = '';
    };
    lineas.forEach(li => {
      const b = li.querySelector('.pz-l');
      b.addEventListener('click', () => {
        if (li.parentElement === banco) {
          prog.appendChild(li); fb.textContent = ''; elegir(b);
        } else elegir(sel === b ? null : b);
      });
      b.addEventListener('keydown', e => {
        if (li.parentElement !== prog) return;
        if (e.key === 'ArrowUp') { e.preventDefault(); sel = b; mueve(-1); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); sel = b; mueve(1); }
        else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); sel = b; quita(); }
      });
    });
    pz.querySelector('.pz-sube').addEventListener('click', () => mueve(-1));
    pz.querySelector('.pz-baja').addEventListener('click', () => mueve(1));
    pz.querySelector('.pz-quita').addEventListener('click', quita);
    pz.querySelector('.pz-reset').addEventListener('click', () => {
      original.forEach(li => {
        li.querySelector('.pz-l').removeAttribute('aria-pressed');
        li.classList.remove('mal');
        banco.appendChild(li);
      });
      sel = null; fb.textContent = ''; fb.className = 'fb pz-fb'; refresca();
    });
    pz.querySelector('.pz-check').addEventListener('click', () => {
      const r = revisarParsons(pz, [...prog.querySelectorAll('li:not(.pz-vacio)')]);
      fb.className = 'fb pz-fb ' + (r.ok ? 'ok' : 'no');
      fb.textContent = r.msg;
      if (r.mal) r.mal.classList.add('mal');
    });
    refresca();
  });
});

/* Revisión de Parsons. Compara el texto de cada línea, así dos líneas
   iguales valen lo mismo. Las líneas con el mismo grupo (data-g)
   pueden ir en cualquier orden entre ellas. */
function revisarParsons(pz, usadas) {
  const sol = JSON.parse(pz.dataset.solucion);
  const total = sol.length;
  const txt = li => li.querySelector('.pz-l').dataset.t;
  if (usadas.some(li => li.dataset.d === '1'))
    return { ok: false, msg: 'Quita la línea marcada y vuelve a comprobar el programa.', mal: usadas.find(li => li.dataset.d === '1') };
  if (usadas.length < total)
    return { ok: false, msg: 'Faltan líneas. Usaste ' + usadas.length + ' de ' + total + '.' };
  let i = 0;
  for (const grupo of sol) {
    const tramo = usadas.slice(i, i + grupo.length);
    const a = tramo.map(txt).sort().join('\n'), b = grupo.slice().sort().join('\n');
    if (a !== b) {
      const k = tramo.findIndex((li, j) => !grupo.includes(txt(li)));
      const mal = tramo[k < 0 ? 0 : k];
      return { ok: false, msg: 'Revisa la línea ' + (usadas.indexOf(mal) + 1) + ' de tu programa: ¿puede ir ahí si Python lee de arriba hacia abajo?', mal };
    }
    i += grupo.length;
  }
  const extra = pz.querySelector('.pz-porque');
  return { ok: true, msg: 'Correcto. ' + (extra ? extra.textContent : '') };
}

/* 8. Lista de entregables: cuenta lo marcado */
arranca('entregables', () => {
  doc.querySelectorAll('.entregables').forEach(ul => {
    const cuenta = doc.querySelector('[data-cuenta="' + ul.id + '"]');
    const act = () => {
      const cs = ul.querySelectorAll('input[type=checkbox]');
      const n = [...cs].filter(c => c.checked).length;
      if (cuenta) cuenta.textContent = n + ' de ' + cs.length + ' listos';
    };
    ul.addEventListener('change', act); act();
  });
});

/* 9. Tablas .stack: en el celular cada celda muestra el nombre de su columna */
const etiquetaTablas = () => {
  doc.querySelectorAll('table.stack td:not([data-l])').forEach(c => {
    let i = 0, p = c;
    while ((p = p.previousElementSibling)) i += p.colSpan;
    const h = c.closest('table').rows[0].cells[i];
    c.dataset.l = h ? h.textContent : '';
  });
};
arranca('tablas', etiquetaTablas);

/* API pequeña para el JavaScript propio de cada página */
window.TL = {
  sesion: SES, memoria: hayMemoria, get, set, del, copiar, norm,
  etiquetarTablas: etiquetaTablas,
  /* Dibuja un gráfico al ancho de su contenedor y lo vuelve a dibujar si cambia */
  dibujar(el, fn) {
    const ro = new ResizeObserver(() => { try { fn(el.clientWidth); } catch (e) { console.error(e); } });
    ro.observe(el);
  },
  esc: s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
};
}
