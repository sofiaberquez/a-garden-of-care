/* =====================================================================
   app.js
   Everything that is not drawing: the state of the garden, the entry
   box, the guide, the panels (Charlotte, the family photographs, the
   description), the contributor controls, the visitor's rest, the
   Ghostly Grammar, and the small helps for exhibition visitors
   (Charlotte's note, the hint down to the glossary, the reset). sketch.js (the lights) reads the `garden` object
   defined here. All words come from content.js, records.js and
   glossary.js.

   Two kinds of rest, two people who choose:
   - the VISITOR rests the whole garden ("let the garden rest");
   - the CONTRIBUTOR rests one record ("let it rest"), or withholds its
     image, or withdraws it.
   ===================================================================== */


/* ---------------------------------------------------------------------
   1. STATE
   One object holds everything the garden needs to remember.
   Nothing is saved: reloading the page starts again, because these are
   example controls and no real choice or permission is recorded.
   --------------------------------------------------------------------- */

const garden = {
  entryOpen: true,    // the welcome box is open: nothing else can be used
  guideStep: null,    // which step of the guide is showing, or null
  resting: false,     // the visitor's rest (night). Only "let the garden wake" works.
  selected: null,     // the family record shown in its panel: "sunday", "chair" or null
  revealed: null,     // whose photograph is open next to its light
  openPanels: [],     // remembered so waking the garden restores them
  choices: {          // the contributor's three controls, one set per record
    sunday: defaultChoices(),
    chair: defaultChoices()
  }
};

// After this long without any use, the page starts again for the next
// visitor (section 18). 5 minutes, in milliseconds.
const IDLE_RESET_MS = 5 * 60 * 1000;

function defaultChoices() {
  return {
    withheld: false,   // Withhold image: the image hides, the text stays
    resting: false,    // Let it rest: paused, dimmed, cannot be opened, not deleted
    withdrawn: false   // Withdraw: the record leaves the garden
  };
}


/* ---------------------------------------------------------------------
   2. QUESTIONS sketch.js asks about a record
   --------------------------------------------------------------------- */

// Is the light still in the garden? A withdrawn record leaves.
function isInGarden(id) {
  return !garden.choices[id].withdrawn;
}

// Is this record resting (paused by its contributor)?
function isRecordResting(id) {
  return garden.choices[id].resting;
}

// Can a visitor open it? Not if withdrawn, not if resting.
function canOpen(id) {
  return isInGarden(id) && !isRecordResting(id);
}

// Can a visitor see the photograph? Not if the contributor withheld it.
function canShowImage(id) {
  return !garden.choices[id].withheld;
}

// What the garden says next to the light. For the empty chair, her own
// words and my translation sit beside the photograph.
function revealNote(id) {
  if (garden.choices[id].withheld) return "Image withheld. The text remains.";
  const quote = RECORDS[id].chairQuote;
  return quote ? `${quote.original} / ${quote.translation}` : RECORDS[id].title;
}


/* ---------------------------------------------------------------------
   3. SMALL HELPERS
   --------------------------------------------------------------------- */

const $ = (selector) => document.querySelector(selector);

// Turns text into safe HTML (so a quote or "<" never breaks the page).
function escapeHTML(text) {
  return String(text).replace(/[&<>"']/g, (ch) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

// A clickable glossary word: hover, focus or tap shows its definition.
function term(key) {
  return `<button type="button" class="term" data-term="${escapeHTML(key)}">${escapeHTML(key)}</button>`;
}

// A small label (documented, observed, ...): one palette tone per kind,
// defined in style.css.
const LABEL_STYLE = {
  documented:  "kind-withheld",
  observed:    "kind-visible",
  inferred:    "kind-inferred",
  told:        "kind-named",       // pink: her own words
  speculative: "kind-unresolved"   // outlined: a reading, not a fact
};

function label(word) {
  return `<span class="${LABEL_STYLE[word]}"><span class="kind-chip">${escapeHTML(word)}</span></span>`;
}

// Paragraphs from an array of strings.
const paragraphs = (list) => list.map((p) => `<p>${escapeHTML(p)}</p>`).join("");

// Tells screen reader users what just happened.
function announce(message) {
  $("#announcer").textContent = message;
}


/* ---------------------------------------------------------------------
   4. LIGHTS AND PHOTOGRAPHS
   A family light always opens its photograph AND its record, so a
   photograph is never on screen beside another photograph's record.
   Charlotte never calls this: her light has no action.
   --------------------------------------------------------------------- */

function chooseLight(id) {
  if (garden.resting || !canOpen(id)) return;

  // Clicking an open light again closes its photograph and its record together.
  if (garden.revealed === id) {
    closePanel("record");
    announce(`${RECORDS[id].title} closed.`);
    return;
  }
  garden.revealed = id;
  garden.selected = id;

  updateRevealFigures();
  if ($("#panel-record").hidden) openPanel("record");
  else renderRecord();
  // A light always shows its record from the top: photograph first.
  $("#panel-record .panel-scroll").scrollTop = 0;
  announce(`${RECORDS[id].title}: ${revealNote(id)}`);
}

// Choosing a record in the panel also shows its photograph in the garden.
function selectRecord(id) {
  garden.selected = id;
  garden.revealed = canOpen(id) ? id : null;
  updateRevealFigures();
}

// Fills the two photo figures next to the lights. sketch.js moves them.
function updateRevealFigures() {
  for (const id of Object.keys(RECORDS)) {
    const figure = $(`#reveal-${id}`);
    const open = garden.revealed === id && canOpen(id);
    const showImage = canShowImage(id);

    figure.classList.toggle("is-open", open);
    figure.classList.toggle("no-image", !showImage);
    figure.querySelector("img").alt = showImage ? RECORDS[id].alt : "";
    figure.querySelector("figcaption").textContent = revealNote(id);
  }
}


/* ---------------------------------------------------------------------
   5. PANELS: charlotte hodge (left), the family photographs (right),
   and the description of the garden (centre, opened from the title)
   --------------------------------------------------------------------- */

const PANELS = {
  captures: { panel: "#panel-captures", button: "#open-captures" },
  record:   { panel: "#panel-record",   button: "#open-record" },
  about:    { panel: "#panel-about",    button: "#open-about" }
};

function openPanel(name) {
  if (garden.resting) return;
  // On a phone the panels would cover each other: keep only one open.
  if (window.innerWidth < 760) garden.openPanels.filter((n) => n !== name).forEach(closePanel);
  const { panel, button } = PANELS[name];
  $(panel).hidden = false;
  $(button).setAttribute("aria-expanded", "true");
  if (!garden.openPanels.includes(name)) garden.openPanels.push(name);
  if (name === "record") renderRecord();
  if (garden.guideStep === null) $(panel).focus({ preventScroll: true });
}

// Closing the family panel also closes its photograph in the garden, so
// photograph and record always come and go together. (When the garden goes
// to rest, `keepPhoto` keeps it, so waking restores everything as it was.)
function closePanel(name, keepPhoto = false) {
  const { panel, button } = PANELS[name];
  $(panel).hidden = true;
  $(button).setAttribute("aria-expanded", "false");
  garden.openPanels = garden.openPanels.filter((n) => n !== name);
  if (name === "record" && !keepPhoto && garden.revealed) {
    garden.revealed = null;
    updateRevealFigures();
  }
}

function togglePanel(name) {
  if ($(PANELS[name].panel).hidden) openPanel(name);
  else closePanel(name);
}


/* ---------------------------------------------------------------------
   6. THE VISITOR'S REST (day / night)
   Night is reception: the garden stops asking anything of its records.
   Every control is disabled except "let the garden wake", and the guide
   closes.
   --------------------------------------------------------------------- */

function setRest(resting) {
  garden.resting = resting;
  document.body.classList.toggle("is-resting", resting);
  hideTooltip();
  if (resting) endGuide();

  // Close open panels but remember them, so waking restores them.
  const wereOpen = [...garden.openPanels];
  if (resting) {
    wereOpen.forEach((name) => closePanel(name, true));
    garden.openPanels = wereOpen;
  }

  // Disabled buttons cannot be clicked or reached with the keyboard.
  document.querySelectorAll(".side-button, .light-button, #open-about, #open-guide")
    .forEach((b) => (b.disabled = resting));

  $("#rest-toggle").setAttribute("aria-pressed", String(resting));
  $("#rest-label").textContent = resting ? "Let the garden wake" : "Let the garden rest";
  $("#rest-note").hidden = !resting;
  hideCharlotteNote();
  updateGardenHelps();

  if (!resting) {
    garden.openPanels = [];
    wereOpen.forEach((name) => openPanel(name));
    $("#rest-toggle").focus();
  }
  announce(resting
    ? "The garden is resting. Only let the garden wake can be used."
    : "The garden is awake.");
}


/* ---------------------------------------------------------------------
   7. A FAMILY RECORD: the six sections in three blocks
   Each block sits inside its own dashed box. What marks a reading as a
   reading is inside the section itself: who signs it, its tags, the
   "speculative" label when it applies, and the link "where i stand".
   --------------------------------------------------------------------- */

function renderCard(record) {
  return BLOCKS.map((block) => {
    const sections = block.sections
      .map(([key, title]) => renderSection(record, key, title)).join("");
    return `<section class="remains">
              <h3 class="block-title">${escapeHTML(block.title)}</h3>
              ${sections}
            </section>`;
  }).join("");
}

function renderSection(record, key, title) {
  let labels = "";
  let content = "";

  switch (key) {
    case "visible":
    case "careInRecord":
    case "unresolved":
      // Plain text. "Still unresolved" is never filled with an invented answer.
      content = `<p>${escapeHTML(record[key])}</p>`;
      break;

    case "carePerformed":
      // How we know about the care: documented, observed, inferred or told.
      labels = record.carePerformed.tags.map(label).join(" ");
      content = `<p>${escapeHTML(record.carePerformed.text)}</p>`;
      break;

    case "ownAccount":
      // Her words, part by part, each with its source if it has one.
      // White, like the other body text (.account); the source stays grey.
      content = record.ownAccount.map((part) =>
        `<blockquote class="account">${escapeHTML(part.text)}</blockquote>` +
        (part.note ? `<p class="note">${escapeHTML(part.note)}</p>` : "")).join("");
      break;

    case "reading":
      ({ labels, content } = renderReading(record));
      break;
  }

  return `<section class="layer">
            <div class="layer-head">
              <span class="layer-label">${escapeHTML(title)}</span>
              <span>${labels}</span>
            </div>
            ${content}
          </section>`;
}

// My signed reading: text, signature, then its glossary tags.
function renderReading(record) {
  const r = record.reading;
  return {
    labels: r.speculative ? label("speculative") : "",
    content: `<p>${escapeHTML(r.text)}</p>
              <p class="note">${escapeHTML(r.by)}</p>
              <p class="note">Tags: ${r.tags.map((t) => term(t)).join(", ")}</p>`
  };
}

// The photograph of a family record. For the empty chair, her words and
// my translation sit right under it. If the contributor withheld the
// image, the same note as in the garden takes its place.
function renderPhoto(id) {
  const r = RECORDS[id];
  const photo = canShowImage(id)
    ? `<img src="${r.image}" alt="${escapeHTML(r.alt)}">`
    : `<p class="not-known">${escapeHTML("Image withheld. The text remains.")}</p>`;
  const caption = r.chairQuote
    ? `<figcaption><blockquote class="quote">${escapeHTML(r.chairQuote.original)}</blockquote>
       <span class="note">${escapeHTML(r.chairQuote.translation)}</span></figcaption>`
    : "";
  return `<figure class="still-image record-photo">${photo}${caption}</figure>`;
}

// The three controls, once per record panel, with a message about what
// is happening in this visit.
function renderControls(id) {
  const c = garden.choices[id];
  let message = "";
  if (c.withheld || c.withdrawn) message = CONTROLS_TEXT.hidden;
  else if (c.resting) message = CONTROLS_TEXT.resting;

  const buttons = c.withdrawn
    ? `<button type="button" class="pill glass small primary" data-act="restore">Restore</button>`
    : `<button type="button" class="pill glass small" data-act="withhold" aria-pressed="${c.withheld}">
         ${c.withheld ? "Show image" : "Withhold image"}</button>
       <button type="button" class="pill glass small" data-act="rest" aria-pressed="${c.resting}">
         ${c.resting ? "Wake it" : "Let it rest"}</button>
       <button type="button" class="pill glass small" data-act="withdraw">Withdraw</button>`;

  return `<section class="actions">
            <h3 class="block-title">${escapeHTML(CONTROLS_TEXT.heading)}</h3>
            <p class="note">${escapeHTML(CONTROLS_TEXT.line)}</p>
            <div class="row">${buttons}</div>
            ${message ? `<p class="not-known">${escapeHTML(message)}</p>` : ""}
          </section>`;
}


/* ---------------------------------------------------------------------
   8. CHARLOTTE'S PANEL ("charlotte hodge")
   Top to bottom: the context; one dashed box with a detail, what is
   still unresolved, her own account (not available) and controls off;
   an introduction to the captures; the three captures, each in a dashed
   box whose heading opens its text right underneath; and the sources.
   Nothing in it can be used on her image.
   --------------------------------------------------------------------- */

function renderCharlotte() {
  const C = CHARLOTTE;
  // A QR code with its label under it; the image is also a link.
  const qr = (s) =>
    `<figure class="qr">
       <a href="${s.url}" target="_blank" rel="noopener"><img src="${s.qr}" alt="${escapeHTML(s.alt)}"></a>
       <figcaption class="note">${escapeHTML(s.label)}</figcaption>
     </figure>`;

  let html = `<p>${escapeHTML(C.context)}</p>
              <section class="remains">
                <section class="layer">
                  <div class="layer-head"><span class="layer-label">One detail to examine</span></div>
                  <p>${escapeHTML(C.detail)}</p>
                </section>
                <section class="layer">
                  <div class="layer-head"><span class="layer-label">Still unresolved</span></div>
                  <p>${escapeHTML(C.unresolved)}</p>
                </section>
                <section class="layer">
                  <div class="layer-head"><span class="layer-label">${escapeHTML(C.ownAccountTitle)}</span></div>
                  <p class="not-known">${escapeHTML(C.ownAccountMissing)}</p>
                  <p class="note">${escapeHTML(C.controlsOffNote)}</p>
                </section>
              </section>
              <p class="captures-intro">${escapeHTML(C.capturesIntro)}</p>`;

  // The three captures, each in its own dashed box: an underlined heading
  // with "+" that opens its text right underneath, inside the same box.
  html += C.captures.map((capture, i) =>
    `<section class="remains">
       <h3 class="block-title">
         <button type="button" class="capture-toggle" aria-expanded="false" aria-controls="capture-${i}">
           ${escapeHTML(capture.heading)}<span class="capture-sign" aria-hidden="true">+</span></button>
       </h3>
       ${renderCapture(capture, i)}
     </section>`).join("");

  // The sources, at the very end, in a dashed box like the others:
  // two QR codes, side by side when they fit.
  html += `<section class="remains">
             <h3 class="block-title">${escapeHTML(C.sourcesTitle)}</h3>
             <div class="qr-codes">${C.sources.map(qr).join("")}</div>
           </section>`;

  $("#captures-body").innerHTML = html;
}

// One capture (the current Chapter 4 texts, 24 Nov 2026), hidden until opened.
function renderCapture(capture, i) {
  const C = CHARLOTTE;
  let html = `<section class="capture" id="capture-${i}" hidden><h3>${escapeHTML(capture.title)}</h3>`;
  html += paragraphs(capture.paragraphs);

  // The back of the daguerreotype, after the text.
  if (capture.showReverse) {
    html += `<figure class="still-image">
               <img src="${C.reverseImage}" alt="${escapeHTML(C.reverseAlt)}" draggable="false">
               <figcaption>${escapeHTML(C.reverseCaption)}</figcaption>
             </figure>`;
  }

  // The catalogue record, after the text.
  if (capture.catalogue) {
    html += `<table class="catalogue"><caption>Catalogue record</caption><tbody>` +
      capture.catalogue.map(([field, entry]) =>
        `<tr><th scope="row">${escapeHTML(field)}</th><td>${escapeHTML(entry)}</td></tr>`).join("") +
      `</tbody></table>`;
  }
  return html + `</section>`;
}

function toggleCapture(button) {
  const open = button.getAttribute("aria-expanded") !== "true";
  button.setAttribute("aria-expanded", String(open));
  button.querySelector(".capture-sign").textContent = open ? "\u2212" : "+";
  $(`#${button.getAttribute("aria-controls")}`).hidden = !open;
}


/* ---------------------------------------------------------------------
   9. THE FAMILY PHOTOGRAPHS PANEL
   Rebuilt every time something changes (simple and easy to follow).
   --------------------------------------------------------------------- */

let lastRendered = null;  // so a different record always starts at the top

function renderRecord() {
  const body = $("#record-body");
  const id = garden.selected;
  let html = recordTabs();

  // The panel's name for screen readers (there is no visible label above).
  $("#record-heading").textContent = id ? RECORDS[id].title : "the family photographs";

  if (!id) {
    body.innerHTML = html + `<p class="hint">Choose a light in the garden, or a record above.</p>`;
    return;
  }

  const r = RECORDS[id];
  const c = garden.choices[id];
  html += `<div class="record-head">
             <h2>${escapeHTML(r.title)}</h2>
             <p class="caption">${escapeHTML(r.meta)}</p>
           </div>`;

  if (c.withdrawn) {
    // Withdraw: only the fact of the withdrawal remains, and a way back.
    html += `<p class="not-known">This record is withdrawn in your current visit. Refreshing the page restores it.</p>`;
  } else if (c.resting) {
    // Let it rest: paused, not deleted.
    html += `<p class="not-known">This record is resting. Its light is dimmed and it cannot be opened until it is woken.</p>`;
  } else {
    // Both family records: photograph, place, then the three blocks.
    html += renderPhoto(id) + `<p class="caption">${escapeHTML(r.place)}</p>` + renderCard(r);
  }
  html += renderControls(id);

  body.innerHTML = html;
  if (id !== lastRendered) $("#panel-record .panel-scroll").scrollTop = 0;
  lastRendered = id;
}

function recordTabs() {
  return `<div class="record-tabs" role="group" aria-label="Records">` +
    Object.keys(RECORDS).map((id) => {
      const c = garden.choices[id];
      const state = c.withdrawn ? " · withdrawn" : c.resting ? " · resting" : "";
      return `<button type="button" class="pill glass small" data-act="select" data-value="${id}" aria-pressed="${garden.selected === id}">
                ${escapeHTML(RECORDS[id].title)}${state}</button>`;
    }).join("") +
    `</div>`;
}


/* ---------------------------------------------------------------------
   10. CONTROLS: one function handles every button in the record panel
   --------------------------------------------------------------------- */

function handleRecordAction(button) {
  const act = button.dataset.act;
  const id = garden.selected;
  const c = id ? garden.choices[id] : null;

  switch (act) {
    case "select":
      selectRecord(button.dataset.value);
      break;
    case "withhold":
      c.withheld = !c.withheld;
      announce(c.withheld ? CONTROLS_TEXT.hidden : "Image shown again.");
      break;
    case "rest":
      c.resting = !c.resting;
      garden.revealed = c.resting ? null : id;
      announce(c.resting ? CONTROLS_TEXT.resting : "The record is awake.");
      break;
    case "withdraw":
      c.withdrawn = true;
      garden.revealed = null;
      announce(CONTROLS_TEXT.hidden);
      break;
    case "restore":
      c.withdrawn = false;
      garden.revealed = canOpen(id) ? id : null;
      announce("Record restored.");
      break;
    default:
      return;
  }

  updateRevealFigures();
  renderRecord();

  // Keep keyboard focus on the same control after the panel is rebuilt.
  const next = act === "withdraw" ? "restore" : act === "restore" ? "withdraw" : act;
  const again = $(`#record-body [data-act="${next}"]${button.dataset.value ? `[data-value="${button.dataset.value}"]` : ""}`);
  if (again) again.focus();
}


/* ---------------------------------------------------------------------
   11. THE DESCRIPTION OF THE GARDEN (and "where i stand")
   --------------------------------------------------------------------- */

function renderAbout() {
  const D = DESCRIPTION;
  $("#about-heading").textContent = D.title;
  $("#about-body").innerHTML = paragraphs(D.paragraphs) +
    `<section class="remains" id="where-i-stand" tabindex="-1">
       <h3 class="block-title">${escapeHTML(D.whereIStand.title)}</h3>
       ${paragraphs(D.whereIStand.paragraphs)}
     </section>`;
}


/* ---------------------------------------------------------------------
   12. THE ENTRY BOX
   Open when the page loads. Its one button, "begin", always starts the
   guide. While it is open the garden and the grammar are `inert`: they
   can't be clicked or reached by keyboard.
   --------------------------------------------------------------------- */

function renderEntry() {
  // The first line ("welcome, visitors.") is a heading, in pink like the
  // other headings; the rest are paragraphs.
  const [greeting, ...rest] = WELCOME;
  $("#entry-body").innerHTML = `<h2>${escapeHTML(greeting)}</h2>` + paragraphs(rest);
  $("#entry-begin").textContent = ENTRY_BUTTON;
  setInert(true);
  $("#entry-begin").focus();
}

function enterGarden() {
  garden.entryOpen = false;
  $("#entry").hidden = true;
  setInert(false);
  updateGardenHelps();
}

function setInert(on) {
  $("#garden").inert = on;
  $("#grammar").inert = on;
}


/* ---------------------------------------------------------------------
   13. THE GUIDE
   Three steps, one at a time. The screen darkens except for a clear
   "window" around what the step is about (one window per light, which
   follow them as they drift; the last step frames the whole garden). The guide box sits next to the window.
   Only the guide box can be clicked while the guide is open.
   "skip" (or Escape) leaves it with everything closed; the last step
   ends with two ways into the garden instead.
   --------------------------------------------------------------------- */

const REDUCED_MOTION_UI = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const WINDOW_PADDING = 10;   // space between an element and the edge of its window
const WINDOW_RADIUS = 16;    // rounded corners of the window

// Where each step points: a selector, or a function that returns rectangles.
// `prepare` runs first, so the element is visible when the window frames it.
const GUIDE_TARGETS = {
  // the three lights, and "let the garden rest"
  lights:   { rects: () => [...lightRects(), padded($("#rest-toggle").getBoundingClientRect())] },
  // the two side links at once
  panels:   { rects: () => ["#open-captures", "#open-record"].map((s) => padded($(s).getBoundingClientRect())) },
  // the whole garden: one window the size of the screen, so the veil
  // lifts and only the pink outline remains, just inside the edges
  garden:   { rects: () => [{ x: 6, y: 6, w: window.innerWidth - 12, h: window.innerHeight - 12 }] }
};

// A rectangle on screen around an element, with some padding.
function padded(box) {
  return { x: box.left - WINDOW_PADDING, y: box.top - WINDOW_PADDING,
           w: box.width + WINDOW_PADDING * 2, h: box.height + WINDOW_PADDING * 2 };
}

// One small window around each light that is in the garden
// (the lights live in sketch.js, in canvas coordinates).
function lightRects() {
  const canvasBox = $("#canvas-holder canvas").getBoundingClientRect();
  return lights.filter((l) => l.alpha > 0.05).map((l) => {
    const size = l.baseSize * 1.5;
    return { x: canvasBox.left + l.x - size / 2, y: canvasBox.top + l.y - size / 2, w: size, h: size };
  });
}

// The rectangles the current step should frame.
function targetRects() {
  const target = GUIDE_TARGETS[GUIDE_STEPS[garden.guideStep].target];
  if (target.rects) return target.rects();
  const el = $(target.element);
  return el ? [padded(el.getBoundingClientRect())] : [];
}

let windows = [];        // the windows as drawn now (they slide toward their targets)
let guideFrameId = null; // the running animation, so it can be stopped

// Runs every frame while the guide is open: moves each window a little
// closer to its target (that is the slide between steps), redraws the
// veil and places the guide box.
function guideFrame() {
  if (garden.guideStep === null) return;
  const targets = targetRects();
  if (windows.length !== targets.length) windows = targets.map((t) => ({ ...t }));
  const ease = REDUCED_MOTION_UI ? 1 : 0.2;
  windows = windows.map((w, k) => ({
    x: w.x + (targets[k].x - w.x) * ease, y: w.y + (targets[k].y - w.y) * ease,
    w: w.w + (targets[k].w - w.w) * ease, h: w.h + (targets[k].h - w.h) * ease
  }));

  const rect = (w, extra) =>
    `<rect x="${w.x}" y="${w.y}" width="${w.w}" height="${w.h}" rx="${WINDOW_RADIUS}" ${extra}/>`;
  $("#guide-holes").innerHTML = windows.map((w) => rect(w, 'fill="black"')).join("");
  $("#guide-outlines").innerHTML = windows.map((w) => rect(w, 'class="guide-outline"')).join("");

  placeGuideBox();
  guideFrameId = requestAnimationFrame(guideFrame);
}

// The guide box goes under the window, or above it if there is no room.
// For the lights (which move, in the lower half) and for the whole garden
// it sits at the top centre.
// For the two side links it is centred between them.
// On small screens it stays at the bottom.
function placeGuideBox() {
  const box = $("#guide");
  const step = GUIDE_STEPS[garden.guideStep];
  if (window.innerWidth < 760 || !windows.length) {
    box.classList.remove("is-placed");
    box.style.left = box.style.top = "";
    return;
  }
  if (step.target === "lights" || step.target === "garden") {
    box.classList.add("is-placed");
    box.style.left = (window.innerWidth - box.offsetWidth) / 2 + "px";
    box.style.top = "90px";
    return;
  }
  const u = {
    left: Math.min(...windows.map((w) => w.x)), top: Math.min(...windows.map((w) => w.y)),
    right: Math.max(...windows.map((w) => w.x + w.w)), bottom: Math.max(...windows.map((w) => w.y + w.h))
  };
  const b = box.getBoundingClientRect();
  let top = u.bottom + 16;
  if (top + b.height > window.innerHeight - 12) top = u.top - b.height - 16;
  top = Math.min(Math.max(12, top), window.innerHeight - b.height - 12);
  const left = step.target === "panels"
    ? (window.innerWidth - b.width) / 2
    : Math.min(Math.max(12, u.left), window.innerWidth - b.width - 12);
  box.classList.add("is-placed");
  box.style.left = left + "px";
  box.style.top = top + "px";
}

function startGuide() {
  if (garden.resting) return;
  if (garden.entryOpen) enterGarden();
  showGuideStep(0);
}

function showGuideStep(i) {
  garden.guideStep = i;
  const step = GUIDE_STEPS[i];
  const target = GUIDE_TARGETS[step.target];

  // Every step happens at the top of the page.
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (target.prepare) target.prepare();

  // The last step has no "next" and no "skip": its two buttons end the guide.
  const last = i === GUIDE_STEPS.length - 1;
  $("#guide-count").textContent = `guide \u00b7 ${i + 1} / ${GUIDE_STEPS.length}`;
  $("#guide-text").textContent = step.text;
  $("#guide-back").textContent = GUIDE_BUTTONS.back;
  $("#guide-back").disabled = i === 0;
  $("#guide-next").textContent = GUIDE_BUTTONS.next;
  $("#guide-skip").textContent = GUIDE_BUTTONS.skip;
  $("#guide-charlotte").textContent = GUIDE_BUTTONS.charlotte;
  $("#guide-family").textContent = GUIDE_BUTTONS.family;
  $("#guide-next").hidden = last;
  $("#guide-skip").hidden = last;
  $("#guide-charlotte").hidden = !last;
  $("#guide-family").hidden = !last;
  // (An <svg> has no .hidden property, so the attribute is set directly.)
  $("#guide-veil").toggleAttribute("hidden", false);
  $("#guide").hidden = false;
  $(last ? "#guide-charlotte" : "#guide-next").focus();
  updateGardenHelps();
  announce(step.text);

  if (guideFrameId === null) guideFrame();
}

function endGuide() {
  if (garden.guideStep === null) return;
  garden.guideStep = null;
  cancelAnimationFrame(guideFrameId);
  guideFrameId = null;
  windows = [];
  $("#guide-veil").toggleAttribute("hidden", true);
  $("#guide").hidden = true;
  updateGardenHelps();
}

// Leaving the guide ("skip" or Escape) returns to the garden at the top
// of the page with everything shut: no panel, no photograph.
function exitGuide() {
  endGuide();
  [...garden.openPanels].forEach((name) => closePanel(name));
  window.scrollTo({ top: 0, behavior: "smooth" });
  $("#open-about").focus({ preventScroll: true });
}

// The two buttons of the last step: leave the guide, then open one panel.
// "family" opens the sunday gathering with its photograph, as its light
// does (if the visitor rested or withdrew it, the panel shows that).
function startWith(name) {
  exitGuide();
  if (name === "family") {
    selectRecord("sunday");
    openPanel("record");
    $("#panel-record .panel-scroll").scrollTop = 0;
  } else {
    openPanel("captures");
  }
}


/* ---------------------------------------------------------------------
   14. GHOSTLY GRAMMAR (below the garden)
   --------------------------------------------------------------------- */

const slug = (text) => "term-" + text.toLowerCase().replace(/[^a-z0-9]+/g, "-");

function findEntry(key) {
  return GLOSSARY.find((e) => e.term.toLowerCase() === key.toLowerCase());
}

function renderGrammar() {
  $("#grammar-list").innerHTML = GLOSSARY.map((e) => `
    <div class="entry" id="${slug(e.term)}">
      <dt>${escapeHTML(e.term)}</dt>
      <dd>${escapeHTML(e.def)}</dd>
    </div>`).join("");
}


/* ---------------------------------------------------------------------
   15. TOOLTIP for the glossary tags inside the panels
   --------------------------------------------------------------------- */

let tooltipFor = null;

function showTooltip(button) {
  const entry = findEntry(button.dataset.term);
  if (!entry) return;
  const tip = $("#tooltip");
  tip.innerHTML = `<div class="tip-title">${escapeHTML(entry.term)}</div>
                   <div>${escapeHTML(entry.def)}</div>`;
  tip.hidden = false;
  tooltipFor = button;

  // Place it under the word, or above if there is no room, inside the window.
  const r = button.getBoundingClientRect();
  const t = tip.getBoundingClientRect();
  let left = Math.min(Math.max(12, r.left + r.width / 2 - t.width / 2), window.innerWidth - t.width - 12);
  let top = r.bottom + 10;
  if (top + t.height > window.innerHeight - 12) top = Math.max(12, r.top - t.height - 10);
  tip.style.left = left + "px";
  tip.style.top = top + "px";
}

function hideTooltip() {
  $("#tooltip").hidden = true;
  tooltipFor = null;
}


/* ---------------------------------------------------------------------
   16. CHARLOTTE'S NOTE
   Her light opens nothing. Clicking it (or Enter on its hidden button)
   shows a short note where the light is at that moment; the note stays
   there while the light drifts on, and fades after 3 seconds.
   --------------------------------------------------------------------- */

const CHARLOTTE_NOTE_MS = 3000;
let charlotteNoteTimer = null;

function showCharlotteNote() {
  if (garden.resting || garden.entryOpen || garden.guideStep !== null) return;
  const light = lights.find((l) => l.id === "charlotte");  // from sketch.js
  const note = $("#charlotte-note");
  note.textContent = CHARLOTTE_NOTE;

  // Above the light, kept inside the garden.
  const half = note.offsetWidth / 2;
  const garden_ = $("#garden");
  const left = Math.min(Math.max(half + 10, light.x), garden_.offsetWidth - half - 10);
  const top = Math.max(note.offsetHeight + 10, light.y - light.baseSize * 0.6 - 8);
  note.style.left = left + "px";
  note.style.top = top + "px";
  note.classList.add("is-open");
  announce(CHARLOTTE_NOTE);

  clearTimeout(charlotteNoteTimer);
  charlotteNoteTimer = setTimeout(hideCharlotteNote, CHARLOTTE_NOTE_MS);
}

function hideCharlotteNote() {
  $("#charlotte-note").classList.remove("is-open");
}


/* ---------------------------------------------------------------------
   17. THE HINT DOWN TO THE GLOSSARY, AND THE REFRESH BUTTON
   Both are hidden while the entry box or the guide is open and while
   the garden rests. The hint also hides while the glossary is already
   in view. The refresh button reloads the page for the next visitor.
   --------------------------------------------------------------------- */

let grammarInView = false;

function updateGardenHelps() {
  const busy = garden.entryOpen || garden.guideStep !== null || garden.resting;
  $("#scroll-hint").hidden = busy || grammarInView;
  $("#refresh-garden").hidden = busy;
}

function goToGrammar() {
  $("#grammar").scrollIntoView({ behavior: "smooth" });
  $("#grammar-heading").focus({ preventScroll: true });
}

function watchGrammar() {
  new IntersectionObserver(([entry]) => {
    grammarInView = entry.isIntersecting;
    updateGardenHelps();
  }, { threshold: 0.15 }).observe($("#grammar"));
}


/* ---------------------------------------------------------------------
   18. RESET FOR THE NEXT VISITOR
   After IDLE_RESET_MS with no click, tap, key, scroll or pointer
   movement, the page reloads: back to the entry box, every control
   restored.
   --------------------------------------------------------------------- */

let idleTimer = null;

function restartIdleTimer() {
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => location.reload(), IDLE_RESET_MS);
}

function watchIdle() {
  ["pointermove", "pointerdown", "keydown", "scroll", "wheel", "touchstart"].forEach((type) =>
    window.addEventListener(type, restartIdleTimer, { passive: true }));
  restartIdleTimer();
}


/* ---------------------------------------------------------------------
   19. EVENTS
   --------------------------------------------------------------------- */

function connectEvents() {
  $("#rest-toggle").addEventListener("click", () => setRest(!garden.resting));
  $("#open-captures").addEventListener("click", () => togglePanel("captures"));
  $("#open-record").addEventListener("click", () => togglePanel("record"));
  $("#open-about").addEventListener("click", () => togglePanel("about"));
  $("#open-guide").addEventListener("click", startGuide);

  // Entry box: "begin" always starts the guide.
  $("#entry-begin").addEventListener("click", startGuide);

  // Guide
  $("#guide-back").addEventListener("click", () => showGuideStep(garden.guideStep - 1));
  $("#guide-next").addEventListener("click", () => showGuideStep(garden.guideStep + 1));
  $("#guide-skip").addEventListener("click", exitGuide);
  $("#guide-charlotte").addEventListener("click", () => startWith("captures"));
  $("#guide-family").addEventListener("click", () => startWith("family"));

  // The hint down to the glossary, and the refresh button
  $("#scroll-hint").addEventListener("click", goToGrammar);
  $("#refresh-garden").addEventListener("click", () => location.reload());

  document.querySelectorAll("[data-close]").forEach((b) =>
    b.addEventListener("click", () => closePanel(b.closest(".panel").id.replace("panel-", ""))));

  // Keyboard equivalents of the lights. Charlotte's only shows her note.
  document.querySelectorAll(".light-button").forEach((b) =>
    b.addEventListener("click", () =>
      b.dataset.light === "charlotte" ? showCharlotteNote() : chooseLight(b.dataset.light)));

  // Every button in the family photographs panel.
  $("#record-body").addEventListener("click", (event) => {
    const button = event.target.closest("button[data-act]");
    if (button && !button.disabled) handleRecordAction(button);
  });

  // Charlotte's three captures open and close.
  $("#captures-body").addEventListener("click", (event) => {
    const button = event.target.closest(".capture-toggle");
    if (button) toggleCapture(button);
  });

  // Tooltip: hover, keyboard focus or tap on a glossary tag.
  document.addEventListener("pointerover", (e) => { const t = e.target.closest(".term"); if (t) showTooltip(t); });
  document.addEventListener("pointerout",  (e) => { if (e.target.closest(".term")) hideTooltip(); });
  document.addEventListener("focusin",     (e) => { const t = e.target.closest(".term"); if (t) showTooltip(t); else hideTooltip(); });
  document.addEventListener("click",       (e) => {
    const t = e.target.closest(".term");
    if (t) { tooltipFor === t ? hideTooltip() : showTooltip(t); }
  });

  // Escape closes the tooltip first, then the guide (like "skip"), then
  // the panels. (The entry box closes only with "begin".)
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || garden.entryOpen) return;
    if (tooltipFor) return hideTooltip();
    if (garden.guideStep !== null) return exitGuide();
    [...garden.openPanels].forEach(closePanel);
  });

  // Charlotte: no right-click menu and no dragging of any of her images.
  document.querySelectorAll("#reveal-charlotte, #panel-captures").forEach((el) => {
    el.addEventListener("contextmenu", (e) => { if (e.target.tagName === "IMG") e.preventDefault(); });
    el.addEventListener("dragstart", (e) => e.preventDefault());
  });

  window.addEventListener("scroll", hideTooltip, { passive: true });
}


/* ---------------------------------------------------------------------
   20. START
   --------------------------------------------------------------------- */

// Words of the links that live in index.html (from content.js).
$("#open-captures").textContent = EDGE_LINKS.charlotte;
$("#open-record").textContent = EDGE_LINKS.family;
$("#open-guide").textContent = GUIDE_LINK;
$("#scroll-hint").textContent = SCROLL_HINT;
$("#refresh-garden .refresh-icon").textContent = REFRESH_BUTTON.icon;
$("#refresh-garden .refresh-label").textContent = REFRESH_BUTTON.label;
$("#refresh-garden").setAttribute("aria-label", REFRESH_BUTTON.ariaLabel);

// A reload (the reset) always starts at the top of the page.
history.scrollRestoration = "manual";

renderCharlotte();
renderRecord();
renderAbout();
renderGrammar();
updateRevealFigures();
connectEvents();
watchGrammar();
watchIdle();
renderEntry();
