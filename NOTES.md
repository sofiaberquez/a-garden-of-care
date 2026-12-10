# Notas del jardín: cómo funciona y qué falta

Estas notas son para ti, Sofia: para explicar el código en la defensa y para saber dónde editar. Describen el código como está hoy (6 dic 2026, versión para el festival de invierno). Si no quieres que sean públicas en GitHub, no subas este archivo (o agrégalo a `.gitignore`).

---

## 1. Los archivos

| Archivo | Qué hace |
|---|---|
| `index.html` | La estructura: el jardín, los tres paneles, la caja de entrada, la guía y la ghostly grammar. |
| `style.css` | Cómo se ve. |
| `content.js` | **Solo texto** de la interfaz: bienvenida, pasos y botones de la guía, descripción, "where i stand", textos de los controles, nombres de los enlaces, la nota de Charlotte y el aviso del glosario. |
| `records.js` | **Solo texto** de las fichas: los seis apartados y sus tres bloques, las dos fotos de tu abuela y el panel de Charlotte. |
| `glossary.js` | **Solo texto**: las 21 entradas de la ghostly grammar. |
| `app.js` | La lógica: todo lo que no es dibujo. |
| `sketch.js` | p5.js: las tres luces. |
| `*.jpg`, `*.png` | Los dos fondos, las fotos y los dos códigos QR, junto a los demás archivos. |

Se cargan en este orden (al final de `index.html`): p5 desde el CDN, los tres archivos de datos, `app.js` y al final `sketch.js`.

**Datos separados de la lógica.** Para cambiar una palabra, se edita `content.js`, `records.js` o `glossary.js`; la lógica no se toca. Lo marcado `DRAFT` es borrador para que lo revises.

---

## 2. Lo que ve quien visita, paso a paso

1. **Caja de entrada.** Sale al cargar la página y es tan alta como su texto (como máximo, el 88 % de la pantalla; si el texto no cabe, se desplaza por dentro y "begin" sigue a la vista abajo). Arriba, "welcome, visitors." en rosa; debajo, cuatro párrafos. Tiene un solo botón, "begin", que siempre abre la guía. Mientras está abierta, el jardín y el glosario quedan `inert`: no se pueden usar ni con mouse ni con teclado.
2. **La guía** (obligatoria, tres pasos, una línea cada uno):
   1. las luces, más "let the garden rest";
   2. los dos enlaces laterales, con dos ventanas a la vez;
   3. "explore the garden on your own…": el velo se levanta y solo queda un contorno rosa alrededor de todo el jardín.

   - Todo se oscurece salvo una "ventana" alrededor de lo que explica cada paso. La ventana se desliza de un paso al siguiente, y las de las luces las siguen.
   - Pasos 1 y 2: "back", "next" y el enlace "skip". "skip" o Escape cierran la guía y dejan el jardín arriba, con todo cerrado.
   - Paso 3: "back" y dos botones en lugar de "next" (sin "skip"): "start with charlotte's story" abre el panel de Charlotte, y "start with the family photographs" abre la ficha del domingo con su foto junto a la luz.
   - El enlace "guide", bajo el título, vuelve a abrir los mismos tres pasos. La guía se cierra si el jardín descansa.
3. **El jardín.**
   - Arriba a la izquierda está el título, "a garden of care", que abre la descripción. Debajo está el enlace "guide".
   - Arriba a la derecha: "let the garden rest".
   - A los lados: "charlotte hodge" y "explore the family photographs".
   - En el centro del cielo, arriba de donde flotan las luces: el botón "↻ refresh before you leave" (burbuja de vidrio). Recarga la página para la siguiente persona, con todo restaurado. Se oculta con la entrada o la guía abiertas y de noche.
   - Abajo al centro: "scroll down for the ghostly grammar ↓", que baja al glosario. Se oculta mientras el glosario está a la vista, con la entrada o la guía abiertas y de noche.
   - Tres luces flotan sobre el mar y las colinas.
4. **Las luces.**
   - **Charlotte** (dorada) no se abre y el cursor no cambia sobre ella. Su foto aparece sola cada 15 a 45 segundos y dura 6 segundos. Si alguien le hace clic (o Enter en su botón oculto), aparece junto a la luz "charlotte's image cannot be opened. no one can choose for her." y se desvanece a los 3 segundos. El mensaje se queda donde estaba la luz en ese momento y no la sigue. Los lectores de pantalla lo escuchan.
   - **Domingo** (cian) y **silla vacía** (azul pervinca): un clic abre su foto junto a la luz *y* su ficha en el panel derecho. Otro clic cierra las dos.
5. **Foto y ficha van siempre juntas.**
   - Elegir una ficha en el panel muestra su foto.
   - Cerrar el panel cierra la foto.
   - Cuando cambia la ficha, el panel vuelve arriba.
6. **Descripción** (panel central, desde el título). Un solo título rosa, "a garden of care", los párrafos y al final el recuadro "where i stand". Es el único lugar donde está "where i stand".
7. **Descanso del visitante.** "let the garden rest" cambia a la imagen de noche con una transición de 2 s. Mientras tanto:
   - las luces se vuelven lentas;
   - se desactiva todo salvo "let the garden wake";
   - se cierra la guía y se oculta el aviso del glosario;
   - los paneles se cierran, pero quedan recordados: al despertar, todo vuelve como estaba.
8. **Ghostly grammar**, debajo del jardín. Las 21 entradas en tarjetas. Los términos que aparecen como tags dentro de las fichas muestran su definición al pasar el cursor, enfocarlos con teclado o tocarlos.
9. **Reinicio para la siguiente persona.** Tras 5 minutos sin ningún uso (clic, toque, tecla, scroll o movimiento del cursor), la página se recarga y vuelve a la caja de entrada, con todos los controles restaurados. Los 5 minutos son `IDLE_RESET_MS`, al inicio de `app.js`.

---

## 3. Las fichas de tu abuela

Las dos fichas familiares tienen el mismo diseño (`renderRecord` en `app.js`). Arriba están las pestañas para cambiar de ficha; luego, en este orden:

1. El título ("sunday gathering" o "empty chair") y "photographer: my grandmother".
2. La foto. En la silla, justo debajo, sus palabras ("en esa silla estoy yo!", en rosa) y tu traducción.
3. El lugar: "my grandparents' house, querétaro, mexico".
4. **Tres recuadros punteados** con seis apartados (`BLOCKS` en `records.js`):

| Bloque | Apartados |
|---|---|
| what there is | what is visible · care performed |
| what is said | care in the record · my grandmother's account |
| open questions | a reading to explore · still unresolved |

5. **try the controls**, en la caja oscura de los controles.

Sobre los apartados:

- **care performed** lleva etiquetas que dicen cómo se sabe ese cuidado. Cada una tiene un tono de la paleta:
  - documented: gris oscuro;
  - observed: verde musgo;
  - inferred: gris violeta;
  - told: rosa, porque son sus palabras.
- **my grandmother's account** es su relato, en partes, en blanco como el resto del texto. Cada parte puede llevar su nota de origen en gris (por ejemplo, "told to sofia in a phone call…").
- **a reading to explore** es tu lectura firmada ("reading by sofia, granddaughter and recipient"), con sus tags del glosario. Si una lectura fuera especulativa, lleva la etiqueta "speculative" con solo el contorno.
- **still unresolved** nunca se llena con una respuesta inventada.

### Los controles de quien aporta

Van bajo el título subrayado "try the controls", con una línea sobre el anarchivo ("a process rather than a store") y el prototipo (`handleRecordAction` en `app.js`).

- **Withhold image:** la foto se oculta en el jardín y en la ficha, y en su lugar se lee "image withheld. the text remains.". El texto sigue visible.
- **Let it rest:** la luz baja al 30 %, no se puede abrir y la ficha avisa que está en reposo. "Wake it" la despierta.
- **Withdraw:** la luz desaparece. La ficha queda solo con el aviso del retiro y el botón "Restore".

Después de usar un control, aparece un mensaje que dice que el cambio vale solo en tu visita y que al recargar la página todo se restaura. **Nada se guarda.**

---

## 4. El panel de Charlotte

Se abre desde "charlotte hodge" (`renderCharlotte` en `app.js`). Arriba, "root record" y "charlotte hodge" en rosa. Luego, en este orden:

1. el contexto;
2. un recuadro con "one detail to examine", "still unresolved", "her own account" (con "not available: charlotte did not get a say in how she is seen in this picture.") y "controls off: no one can choose for her.";
3. un párrafo que presenta las capturas (la fabulación crítica de saidiya hartman);
4. **las tres capturas**, en versión corta: "care labour", "the daguerreotype" y "the catalogue". Cada una va en su recuadro punteado, con un título subrayado y "+". Al hacer clic se abre debajo ("first capture", etc., y su texto) y el "+" cambia a "−". "the daguerreotype" termina con el reverso del estuche (la foto de frente de Charlotte solo aparece en el jardín). "the catalogue" termina con la tabla del catálogo;
5. un recuadro "sources" con dos códigos QR lado a lado (o uno sobre otro si no caben), cada uno con su etiqueta en gris: el registro original de la biblioteca (versión en inglés) y la página educativa de la biblioteca sobre Charlotte. Para quien visita en línea, cada QR también es un enlace que abre en otra pestaña. Las imágenes están en `qr-original-record.png` y `qr-library-account.png`.

Nada en este panel se puede hacer con su imagen. Tampoco se abre el menú del clic derecho ni se pueden arrastrar sus fotos.

---

## 5. Cómo explicar el código, en orden

1. **Los datos están aparte.** `content.js`, `records.js` y `glossary.js` solo contienen palabras.
2. **Un solo objeto guarda el estado.** `garden`, al inicio de `app.js`, recuerda:
   - si la entrada está abierta y en qué paso va la guía;
   - si el jardín descansa;
   - qué ficha está elegida y qué foto está abierta;
   - qué paneles están abiertos;
   - los tres controles de cada ficha.
3. **`app.js` está dividido en 20 secciones numeradas**, cada una con un título que dice qué hace: estado, preguntas, ayudantes, luces, paneles, descanso, ficha familiar, Charlotte, panel familiar, controles, descripción, entrada, guía, glosario, tooltip, la nota de Charlotte, el aviso del glosario, el reinicio, eventos e inicio.
4. **Cada vez que algo cambia, el panel se vuelve a dibujar entero.** Es menos eficiente, pero más fácil de leer.
5. **`sketch.js` pregunta y `app.js` responde.** Antes de dibujar cada luz, `sketch.js` llama a `isInGarden`, `isRecordResting` y `canOpen`, que están en la sección 2 de `app.js`. Así sabe si la luz desaparece (retirada), se atenúa (en reposo) o se puede abrir.
6. **Las luces** son la clase `ShimmerLight`, adaptada de tu código:
   - círculos en capas, del halo al centro;
   - un brillo que oscila;
   - una deriva con ruido de Perlin;
   - una estela hecha con las últimas 30 posiciones.

   De noche se suman como luz (mezcla ADD). De día se mezclan normal (BLEND), porque sobre el cielo claro ADD las volvería blancas. Los números para ajustar la sensación están al inicio de `sketch.js`.
7. **La guía** es una máscara SVG (`#guide-veil`) que se vuelve a dibujar en cada cuadro (`guideFrame`). Cada ventana se acerca un poco a su destino en cada cuadro, y eso hace el deslizamiento. `GUIDE_TARGETS` dice qué enmarca cada paso.
   - Nota técnica: a un `<svg>` no se le puede quitar `hidden` con `.hidden = false`, porque eso solo existe en HTML. Por eso el código usa `toggleAttribute("hidden", …)`.
8. **La estética** está en variables al inicio de `style.css`. Si cambias una, cambia en todas partes:
   - `--rose` (#E4B0B0) es el único color cálido;
   - hay un solo tipo de letra (Times New Roman, o Tinos donde no hay Times);
   - hay un solo tamaño, `--size: 16px`, y `--size-big: 20px` solo para el título y los enlaces.

   Una sola regla pone todo en regular, sin cursiva y en minúsculas. El texto original no cambia, solo cómo se ve. Hay dos tipos de botón: enlaces rosas subrayados sobre el jardín (`.link`) y burbujas de vidrio en todo lo demás (`button.glass`).
9. **Accesibilidad.**
   - Todos los controles son botones con texto.
   - Las luces que se pueden abrir tienen botones ocultos que se alcanzan con el teclado; al enfocarlos sale un anillo alrededor de la luz.
   - Escape cierra primero el tooltip, después la guía y después los paneles.
   - Los cambios se anuncian a los lectores de pantalla.
   - Si el sistema pide menos movimiento, no hay transiciones y las luces no titilan.

---

## 6. Pendiente o simulado

**En el sitio:**
- **Los controles son de ejemplo.** No hay login: cualquier visitante puede presionarlos, y lo que hace solo cambia su propia pantalla. No se registran permisos ni decisiones reales.
- **Restore** existe para poder grabar todo en una sola sesión. En un sistema real, quién puede restaurar sería otra decisión de consentimiento.
- **Withhold image** oculta la foto en la página, pero el archivo sigue en el repositorio público. Lo mismo pasa con las imágenes de Charlotte.
- **El relato de tu abuela** es una paráfrasis traducida de una llamada. El sitio no tiene manera de que ella lo escriba.
- **Textos `DRAFT`** que tienes que revisar: la descripción y el "still unresolved" de la silla.
- **En celulares angostos** (unos 390 px), los dos enlaces laterales se enciman abajo. Ya pasaba antes de los cambios del festival; no se tocó porque el diseño quedó fuera de estos cambios.

**En la tesis (no en el código):**
- [ ] **Cap. 5, "Seeing the ghost":** "It was taken 11/07/2026" debe decir 11/06/2026.
- [ ] **Cap. 3:** dice "10/17/2026" (mes primero); las demás fechas van con el día primero.
- [ ] **Cap. 3:** "[and her response was]" sigue vacío.
- [ ] **Cap. 6, "What was built":** todavía dice "two text boxes" y "gray shimmering figures" (figuras 7 y 8). Hoy son enlaces y luces de color.
- [ ] **Cap. 6:** la tabla de evaluación sigue vacía.
- [ ] **Caps. 3 a 6:** faltan referencias ("(ref)" y "p." sin número).
- [ ] **Apéndice A:** los cinco detalles del glosario siguen en el .docx; en el sitio ya están corregidos.

---

## 7. Publicar en GitHub Pages

1. Crea un repositorio (por ejemplo `garden-of-care`) y sube todos los archivos con sus carpetas.
2. Ve a Settings → Pages → Source: "Deploy from a branch", rama `main`, carpeta `/ (root)`.
3. En uno o dos minutos queda en `https://TU-USUARIO.github.io/garden-of-care/`.
4. Para probarlo antes en tu computadora, basta con abrir `index.html` en el navegador (con internet, por p5).

---

## 8. Historial (corto)

- **17 nov:**
  - primera versión;
  - luces con tu `ShimmerLight` (ADD solo de noche);
  - paleta de los patos, Times New Roman y un solo tamaño;
  - enlaces rosas subrayados y burbujas de vidrio, con más contraste en el título y los enlaces.
- **18 nov:**
  - textos de la tesis actualizada;
  - lógica nueva: seis apartados en tres bloques, tres controles en lugar de seis acciones y 21 términos;
  - se quitaron la "contributor view", "what remains", la audiencia, los filtros del glosario, el guardado en el navegador y todo rastro de los valores y criterios;
  - todo en minúsculas, y los bloques en recuadros punteados.
- **24 nov:**
  - caja de entrada, guía con ventanas, descripción y "where i stand";
  - el mismo diseño para las dos fichas familiares, y foto y ficha siempre juntas;
  - el relato de tu abuela dividido entre las dos fotos;
  - las capturas de Charlotte en recuadros con "+".
- **24 nov, noche:**
  - un solo título rosa en la descripción, y "welcome, visitors." en rosa;
  - limpieza de todo el código: se borraron estilos, datos y comentarios que ya no se usaban, sin cambiar nada visible.
- **6 dic (festival de invierno):**
  - entrada corta con un solo botón, "begin";
  - guía obligatoria de cuatro pasos, con "skip" y dos puntos de partida al final;
  - nuevo orden en el panel de Charlotte y en las fichas familiares;
  - mensaje al hacer clic en la luz de Charlotte;
  - aviso para bajar al glosario;
  - reinicio a los 5 minutos sin uso.
- **6 dic, noche:**
  - bienvenida más larga;
  - guía de tres pasos;
  - capturas de Charlotte en versión corta, sin la transcripción de la inscripción;
  - códigos QR en lugar de los dos enlaces;
  - nueva línea sobre el anarchivo en los controles.
- **10 dic:**
  - textos nuevos en las dos fichas familiares;
  - botón "refresh before you leave" en el jardín;
  - versión para GitHub, con las imágenes junto a los demás archivos (sin carpeta `assets`).
