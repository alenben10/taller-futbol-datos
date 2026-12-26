# Fútbol y datos · Interface audit

Reviewed 26 December 2026 against commit `be7a177`. Scope covers the calendar, all 13 lesson pages, six states of the standalone lab, the examples dialog and reusable exercises. The screenshots and measurements come from local Chromium renders. The Spanish teaching material, football illustration, Nunito headings, DM Sans text and green palette remain central.

The learner needs to find an available session, try a football problem, follow the calculation and then work in the relevant notebook or editor. The review treats predictions, explanations after an attempt, sources, model caveats and rules for using AI as teaching content. The roughly five-second assessment below is a design judgment. No learner timing study was conducted.

## Priorities and outcomes

| Priority | Finding | Resolution and evidence |
| --- | --- | --- |
| High | At 390 px, some Python answer fields extended past the visible area of a code block. The document itself showed no overflow, which hid the problem from a page-width check. | Wrapped fill-in exercises with a hanging line-number gutter, bounded fields, line-aware accessible names and a contrasting check button. Checked all 61 fields in 23 sets at 390 px. Compare the Python answer fields in the gallery. |
| High | Long lessons sometimes lost the section indicator after fonts settled. Using the lab skip link replaced the experiment fragment. | Recalculate the active section after font loading and resizing, use a viewport-relative reading position, and send skip-link focus to the experiment without rewriting its address. Repeated the review-section load eight times. |
| High | Filtering sessions was temporary. Returning, sharing or refreshing could show a different list. | Store the phase in the URL, retain calendar parameters, handle browser history and announce the count. Show the availability note only when visible sessions are locked. |
| Medium | A laptop showed the tops of illustrations before the session names. On phones, the reset action competed with the activity question. | Reduced header and artwork height, placed the season next to the calendar, and used compact phone rows. Reset now has its own grid cell. At 1280 × 800 the first three session titles and dates are visible. |
| Medium | Learners had to hit a small number or nickname in two interactive tables. Returning a line to the code bank could leave it marked as selected. | Expanded the actionable area to the row, kept the original keyboard button and allowed text selection. Clear selected and error states on removal and reset. |
| Medium | A height or weight outside the valid range reverted silently. Saving an unchanged lineup gave little confirmation. | The lab reports the allowed range and restored value, confirms a saved lineup, and offers a next action with zero Elo matches. |
| Lower | Repeated headings, uppercase prompts, pills, nested review cards and inconsistent frames competed with the work. | Removed duplicate labels, flattened review questions, reduced repeated helper text and consolidated 14 simulator frames and 11 paper challenges. |

## Screen-by-screen review

The middle column identifies the first useful action. The last column records the main issue or retained design choice. In the companion gallery, choose the session number for the opening screen or **Activity** for the corresponding exercise.

| Page | First task | Finding and action |
| --- | --- | --- |
| Home | Start at session 0 or find a date | The illustration delayed the calendar. Kept the football artwork, reduced its footprint and removed repeated trails and sparkles from the thumbnails. Open sessions remain full links. Locked sessions retain a named lock. |
| 00 · Arranque | Predict ten results and compare them | The rules repeated the question. Shortened the introduction, retained the coin baseline and marked the destructive reset. The reveal action stays disabled until all predictions and confidence choices are complete. |
| 01 · Tu equipo en números | Calculate team points | Long instructions and nested frames obscured inputs. Tightened the opening, unified the calculator frame and kept the 3–1–0 rules and presets. |
| 02 · Decidir y repetir | Build and check the standings | The long away-win answer extended off screen. Bounded fields now remain beside the Python expression where space permits. The match-by-match controls and original copied code remain available. |
| 03 · Datos reales con pandas | Follow a row into a group | Instructions implied a whole row was selectable. The data lab now supports that action. The grouping exercise retains team colors because they encode membership. |
| 04 · El rival a vencer | Compare the home team with a coin | Multiple explanations preceded the test. Shortened the comparison task, preserved the experimental controls and kept the explanation of sample size. |
| 05 · Elo para selecciones | Compare the same result against different opponents | The ratings and K controls lacked context in the lab. Named both, retained the numerical alternative to the plot and checked the zero-match state. |
| 06 · Goles simulados | Compare simulated and calculated outcomes | An oversized frame and long opening pushed trials down. Preserved 1, 100 and 10 000 match actions, and the warning about changing lineups. |
| 07 · El árbol de decisión | Compare training and test results | Model choices resembled primary actions. Gave selections a consistent state and kept the model comparison, path and training records. |
| 08 · Amarillas y cuotas | Fit the line and interpret the error | The same question appeared twice in succession. The embedded lab now identifies the relationship being explored. Numeric entry, plot interaction, fitting and undo remain. |
| 09 · Tu primera app | Compare a model's output and follow the app run | Reduced duplicate setup instructions. Preserved the special code reader tied to the simulated phone, including its synchronized highlighting. |
| 10 · Las reglas del juego | Compare scoring rules | A selected rule was red and duplicated its state in a CSS class. The pressed attribute now controls its green selection treatment. |
| 11 · Tabla con El Bot | Break ties and edit scores | Names appeared static and the clickable area was narrow. Names show an affordance and the row selects a participant. The bot retains its model label. |
| 12 · Lanzamiento | Clean submissions and verify the final table | Five results did not fit on the tested phone. Reduced cell padding, aligned scores and simplified the cleanup controls. The scroll hint still appears if space runs out. |
| Lab · Clasificación | Move the player or change measurements | The range error was silent. Added feedback and made the training list keyboard-scrollable with persistent column headings. Preserved shapes alongside color. |
| Lab · Alineación | Change a player and compare with the saved team | Highlighted choices obscured the result. Reduced selection weight, clarified the baseline and confirmed saving. The score matrix and simulation remain. |
| Lab · Python | Step through the loop | The prediction question appeared twice. Kept one prompt, the variable values, operator switch, final state and trace. |
| Lab · Datos | Trace a submission and apply rules | Preserved native row buttons, added row selection, separated adjacent numeric columns and kept the resulting pandas code next to the task. |
| Lab · Elo | Play a date and inspect the change | Empty history used to leave table headings behind. The initial point remains on the plot with instructions for the first match. |
| Lab · Regresión | Fit a line and add an outlier | Shortened the task and kept the error values, point controls and accessible numeric alternative. |
| Examples and walkthroughs | Choose a session, compare cases and step through code | Removed the “Prueba tú” label and duplicate example title. Stacked selectors at phone widths. Kept the current step across option changes, native dialog focus, Escape and reset. |
| Review, mission and help | Check an answer or ask for a hint | Replaced nested question frames with separators. Removed redundant placeholder text and repeated help introductions. Kept time limits, AI-use rules, prompts, error hints, stored answers and deliverable counts. |

## Copy samples

| Before | After | Reason |
| --- | --- | --- |
| Experimentar | Ir al laboratorio | Names the destination. |
| Sesiones del taller, plus a separate VERANO 2027 label | Sesiones · Verano 2027 | Places the term with the dates. |
| Practica sin nota. Si te equivocas, lee la explicación y vuelve a intentarlo. | Sin nota. Puedes volver a intentarlo. | Preserves the low-stakes nature of practice. |
| Escribe una respuesta antes de comprobarla. | Escribe tu respuesta. | Gives one recovery action. |
| Toca un número de fila para seguir su recorrido. El símbolo · representa un espacio. | Elige una fila para seguir sus puntos. El símbolo · indica un espacio. | Matches the larger target and retains the data convention. |
| ¿Cuántas amarillas habrá? as a repeated lab title | De faltas a tarjetas | Tells the learner how the graph relates to the lesson. |
| Mensaje para pedir ayuda a la IA | Mensaje para la IA | Keeps optional help short. |
| Explorar los seis laboratorios | Ver todos los experimentos | Distinguishes the one lab from its six activities. |

## Shared components and design references

The inventory included the brand bar, skip links, theme button, calendar, course map, section links and compact selector, Colab links, examples dialog, lesson illustrations, code panels, answer checks, ordering tasks, prompts, tables, charts and checklists. The existing HTML, CSS variables, native controls, SVGs and JavaScript renderers were reused. The models, notebook files, scoring rules, dates and stored-answer keys were left intact.

- [Linear filters](https://linear.app/docs/filters) informed the shareable calendar selection. A student can reopen the same filtered list.
- [Stripe's interactive guide](https://docs.stripe.com/payments/quickstart) informed the decision to keep code, controls and feedback close together.
- [Notion's writing guide](https://www.notion.com/help/writing-and-editing-basics) provided a reference for section navigation through long learning material.
- [Vercel Geist buttons](https://vercel.com/geist/button) informed action hierarchy, consistent control sizing and accessible icon buttons.

The second pass removed obsolete header layout overrides, orphaned pending-notebook styles, redundant simulator wrappers in CSS, duplicate selected-state code, an unused game variable and repeated editor hot-reload scripts. The latter depended on a host-specific preview bridge absent from the static site. The workshop's own persistence remains in place. Ordinary prose and form text use DM Sans, headings use Nunito and code retains monospace. Numeric tables use tabular figures. Long source code can still scroll inside its own panel to preserve indentation.

## Verification

Chromium 134 via the installed Playwright 1.51.1 was used after the T3 browser reported an AppArmor sandbox restriction. No host configuration changed. The comparison set has 163 pairs. The 23 main views were captured at each of the five sizes. Another 24 views cover individual activities and supporting states at both 1280 and 390 px. Home uses the same calendar date, 26 December 2026. The dialog uses the complete catalog. Extra baseline captures were rendered from the unmodified baseline commit. Screenshots use the original practice data.

| Viewport | Main views checked | Page overflow after | First calendar row, before → after | Session 1 experiment, before → after |
| --- | ---: | ---: | ---: | ---: |
| 1440 × 900 | 23 | 0 | 653 → 526 px | 546 → 445 px |
| 1280 × 800 | 23 | 0 | 653 → 526 px | 546 → 445 px |
| 1024 × 768 | 23 | 0 | 603 → 505 px | 540 → 442 px |
| 768 × 1024 | 23 | 0 | 683 → 426 px | 598 → 491 px |
| 390 × 844 | 23 | 0 | 756 → 608 px | 692 → 570 px |

Positions are rounded CSS pixels from the viewport top. The scan checked document width, off-screen controls and element widths, excluding intentional local scroll areas. Both versions already avoided page-level horizontal scrolling. The field clipping and spacing differences required inspecting the rendered content.

- **Project checks** — All five existing Node tests passed. All six shared JavaScript files passed syntax checking. Git whitespace checks passed. This static project has no defined build, type-check or lint command.
- **Accessibility** — axe-core 4.14.1 reported no violations in 42 main scans per version and six additional final-state scans. Main scans used light desktop and dark phone layouts. Extra checks covered answer feedback, invalid measurements and dialog sliders in both themes. Automated checks are limited to detectable issues.
- **Navigation and interaction** — Tested calendar dates, all five filters, history, refresh, theme persistence, skip links, keyboard focus and dialog return, Escape, section jumps, keyboard ordering, row actions and text selection. Exercised all 53 catalog choices, six experiment flows, touch emulation, valid and invalid inputs, empty history, disabled limits, undo and reset.
- **Exercises** — Browser checks exercised 106 multiple-choice questions, 85 short answers, 68 predictions, 23 fill-in sets, 33 ordering exercises, 71 stepped readers, 13 checklists, 188 disclosures and 40 embedded examples. Checked all 335 copy controls with an instrumented clipboard, the fallback selection and one real browser clipboard readback including hidden lines.
- **Loading** — Activities are generated locally. There is no remote request lifecycle for a skeleton or server error screen. Both local fonts loaded. Verified the reading page and lab notice with JavaScript disabled. Several activities require JavaScript.
- **Limits** — No physical touchscreen, Safari, Firefox, screen reader, external Google sign-in or notebook execution was verified. The checks cover representative state transitions, not every possible combination of simulation inputs. No deployment was performed.

## Decisions left with the workshop owner

1. **First action in a lesson.** The lab stays first. In session 0 the opening lab teaches lineup selection while the main lesson asks for ten predictions. Test whether beginners want the prediction game first before changing the course sequence.
2. **Experiments on refresh.** The lab tab persists in the URL. Its experiment restarts as documented. Persisting partial simulations would change what learners see when repeating a class.
3. **Sessions 11 and 12.** The repository contains notebooks through session 10. Later sessions retain their existing editor instructions. Add links only if corresponding notebooks are supplied.
4. **Classroom validation.** Check whether students distinguish the lab from the Python notebook and can find their first exercise unaided. Physical-device and assistive-technology testing are still warranted.
