# Taller de fútbol y datos

Páginas y cuadernos de Google Colab de un taller de programación con datos de fútbol, verano 2027. Hay 13 páginas de sesión y cuadernos para las sesiones 0 a 10.

Las páginas están en https://alenben10.github.io/taller-futbol-datos/

Para abrir un cuaderno, usa el enlace de la página de cada sesión. Antes de escribir, guarda una copia con Archivo, Guardar una copia en Drive.

| Sesión | Cuaderno |
|---|---|
| 0. Arranque | [sesion-00.ipynb](https://colab.research.google.com/github/alenben10/taller-futbol-datos/blob/main/sesion-00.ipynb) |
| 1. Tu equipo en números | [sesion-01.ipynb](https://colab.research.google.com/github/alenben10/taller-futbol-datos/blob/main/sesion-01.ipynb) |
| 2. Decidir y repetir | [sesion-02.ipynb](https://colab.research.google.com/github/alenben10/taller-futbol-datos/blob/main/sesion-02.ipynb) |
| 3. Datos reales con pandas | [sesion-03.ipynb](https://colab.research.google.com/github/alenben10/taller-futbol-datos/blob/main/sesion-03.ipynb) |
| 4. El rival a vencer | [sesion-04.ipynb](https://colab.research.google.com/github/alenben10/taller-futbol-datos/blob/main/sesion-04.ipynb) |
| 5. Elo para selecciones | [sesion-05.ipynb](https://colab.research.google.com/github/alenben10/taller-futbol-datos/blob/main/sesion-05.ipynb) |
| 6. Goles simulados | [sesion-06.ipynb](https://colab.research.google.com/github/alenben10/taller-futbol-datos/blob/main/sesion-06.ipynb) |
| 7. El árbol de decisión | [sesion-07.ipynb](https://colab.research.google.com/github/alenben10/taller-futbol-datos/blob/main/sesion-07.ipynb) |
| 8. Amarillas y cuotas | [sesion-08.ipynb](https://colab.research.google.com/github/alenben10/taller-futbol-datos/blob/main/sesion-08.ipynb) |
| 9. Tu primera app | [sesion-09.ipynb](https://colab.research.google.com/github/alenben10/taller-futbol-datos/blob/main/sesion-09.ipynb) |
| 10. Las reglas del juego | [sesion-10.ipynb](https://colab.research.google.com/github/alenben10/taller-futbol-datos/blob/main/sesion-10.ipynb) |

Los datos de la Liga 1 2026 vienen de las tablas de resultados de Wikipedia.

## Ejemplos interactivos

Abre `docs/index.html` para probar el taller sin instalar nada. El botón **Ejemplos** reúne las actividades disponibles hasta esa sesión. Al cambiar un control se actualizan el dibujo, la explicación y el fragmento de **Ver en Python**. Son simulaciones en JavaScript. Para ejecutar Python usa el cuaderno o el entorno indicado en la lección.

Para revisar todas las actividades desde la portada, añade `?todas` a la dirección. Para ensayar el calendario con una fecha concreta, usa por ejemplo `?hoy=2027-01-10`. El calendario solo controla los enlaces de la portada. Al filtrar las sesiones, la dirección conserva la fase elegida para que puedas compartirla o volver a abrirla.

Las actividades están en `docs/ejemplos.js`. El segundo argumento de cada llamada a `ejemplo` indica el identificador del bloque donde aparece. El valor `null` la coloca en la cabecera. La lectura por pasos y el calendario están en `docs/taller.js`. Los estilos compartidos están en `docs/taller.css` y los componentes de las lecciones en `docs/leccion.css`.

## Código en acción

Cada sesión incluye un recorrido en `#en-accion`. Desde la portada, abre **Ejemplos** y elige un recorrido. Para comparar dos casos, avanza hasta la línea que te interesa y cambia una opción. El dibujo y el código se actualizan sin cambiar de paso. **Ver el programa completo** permite copiar el ejemplo y probarlo en Colab.

Los recorridos se definen en `docs/recorridos.js`. Usan datos pequeños de práctica. La sesión 6 reproduce tres simulaciones de NumPy con semilla fija. Las sesiones 7 y 9 calculan un árbol de una sola pregunta y la 8 ajusta una recta por mínimos cuadrados. Los programas correspondientes usan NumPy, pandas o scikit-learn según la actividad.

## Laboratorio de fútbol y datos

Abre [el laboratorio](https://alenben10.github.io/taller-futbol-datos/laboratorio.html#jugadores) o usa **Ir al laboratorio** al comienzo de una sesión. Las seis actividades funcionan en el navegador con datos de práctica. Al cambiar de actividad o recargar la página se reinicia el experimento.

- En **Clasificación**, alterna entre vecinos, árbol y Random Forest sin mover al jugador. Con el árbol, compara los aciertos de entrenamiento y de prueba al pasar de 4 a 8 preguntas.
- En **Alineación**, guarda el equipo inicial, cambia a Nico por Isa y luego a Luz por Max. Compara los 25 marcadores posibles con una simulación de 10 000 partidos.
- En **Python**, cambia `=` por `+=` y observa qué se guarda en cada vuelta del bucle.
- En **Datos**, sigue un envío desde la tabla original hasta el total de cada participante.
- En **Elo**, compara dos victorias contra rivales distintos y recalcula la temporada con otro valor de K.
- En **Regresión**, añade un partido atípico y vuelve a ajustar la recta.

Los cálculos están en `docs/modelos.js` y los experimentos en `docs/laboratorio.js`. Ejecuta `node --test tests/modelos.test.js` para comprobar los modelos sin instalar paquetes.
