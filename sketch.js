/* =====================================================================
   sketch.js
   The p5.js part of the garden: three shimmering lights that drift
   over the hills and leave a brief luminous wake, as the silhouettes
   do in Damián Miravete's "They Will Dream in the Garden".

   The shimmer is built on the ShimmerLight class (layered circles and
   Perlin-noise drift; lights add up like light at night, and blend
   normally by day so they stay visible on the pale sky). Each light is
   one record of the garden.

   The photographs are not drawn here. They are HTML <figure>s
   (see index.html) that this sketch moves so they follow their light.
   ===================================================================== */


/* ---------------------------------------------------------------------
   SETTINGS: change these numbers to tune the feeling of the garden
   --------------------------------------------------------------------- */
const PACE_DAY = 0.45;           // multiplies the drift: a medium pace by day
const PACE_NIGHT = 0.08;         // very slow at night, while the garden rests
const NOISE_STEP = 0.004;        // how quickly each light changes direction
const TRAIL_LENGTH = 30;         // how many past positions form the wake
const CLICK_RADIUS = 28;         // how close a click must be to a light
const CHARLOTTE_SHOW_MS = 6000;  // how long her photograph stays
const CHARLOTTE_WAIT_MIN = 15000;
const CHARLOTTE_WAIT_MAX = 45000; // she reappears every 15 to 45 seconds

// Where lights may drift, as fractions of the garden. Over the sea and the
// hills, away from the two side buttons and the title.
const AREA = { left: 0.13, right: 0.87, top: 0.47, bottom: 0.92 };

// Respect visitors who ask their system for less motion.
const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;


/* ---------------------------------------------------------------------
   THE SHIMMERING LIGHT
   One object per record. `clickable` is false for Charlotte: her light
   has no action at all (refusal of use, Chapter 6).
   --------------------------------------------------------------------- */
class ShimmerLight {
  constructor(id, rgb, clickable, baseSize) {
    this.id = id;
    this.rgb = rgb;                 // [red, green, blue]
    this.clickable = clickable;
    this.baseSize = baseSize;       // all three similar, so none is hidden

    this.x = 0;
    this.y = 0;

    // Unique offsets so each light moves and twinkles independently
    this.noiseOffsetX = random(1000);
    this.noiseOffsetY = random(1000);
    this.twinkleOffset = random(TWO_PI);
    this.twinkleSpeed = random(0.03, 0.06);

    this.trail = [];                // past positions: the luminous wake
    this.alpha = 1;                 // fades to 0 when a record is withdrawn
  }

  update(pace) {
    // Smooth drifting motion using Perlin noise
    let vx = map(noise(this.noiseOffsetX), 0, 1, -1.2, 1.2);
    let vy = map(noise(this.noiseOffsetY), 0, 1, -1.2, 1.2) * 0.6; // flatter, along the hills

    // If it drifts out of the garden area, steer it gently back
    // (instead of wrapping around the screen, which would make it jump).
    if (this.x < width * AREA.left)    vx = abs(vx) + 0.3;
    if (this.x > width * AREA.right)   vx = -abs(vx) - 0.3;
    if (this.y < height * AREA.top)    vy = abs(vy) + 0.2;
    if (this.y > height * AREA.bottom) vy = -abs(vy) - 0.2;

    const step = pace * (deltaTime / 16.7); // same pace on fast and slow screens
    this.x += vx * step;
    this.y += vy * step;

    this.noiseOffsetX += NOISE_STEP * (pace / PACE_DAY);
    this.noiseOffsetY += NOISE_STEP * (pace / PACE_DAY);

    // Remember where it has been: this becomes the wake.
    if (!REDUCED_MOTION && frameCount % 2 === 0) {
      this.trail.push({ x: this.x, y: this.y });
      if (this.trail.length > TRAIL_LENGTH) this.trail.shift();
    }
  }

  // The wake: the light's own colour, fading along its path.
  displayWake(dim) {
    const [r, g, b] = this.rgb;
    this.trail.forEach((p, i) => {
      const t = i / this.trail.length; // 0 = oldest, 1 = newest
      fill(r, g, b, 70 * t * dim * this.alpha);
      circle(p.x, p.y, this.baseSize * 0.25 * t);
    });
  }

  display(dim) {
    const [r, g, b] = this.rgb;

    // Oscillate brightness and size for the shimmer effect
    const shimmer = REDUCED_MOTION ? 0.6 : sin(frameCount * this.twinkleSpeed + this.twinkleOffset);
    const currentSize = this.baseSize + shimmer * (this.baseSize * 0.25);
    // (alpha is higher than in the original sketch because the background here is bright)
    const alpha = map(shimmer, -1, 1, 70, 170) * dim * this.alpha;

    // Layered circles from outer halo to bright core
    for (let i = 4; i > 0; i--) {
      const layerSize = currentSize * (i * 0.45);
      const layerAlpha = alpha / (i * 1.2);
      fill(r, g, b, layerAlpha);
      circle(this.x, this.y, layerSize);
    }

    // Bright white pinpoint at the centre. Always a little visible so the
    // light can be found; brighter at the peak of the shimmer.
    const core = shimmer > 0.5 ? map(shimmer, 0.5, 1, 90, 230) : 90;
    fill(255, 255, 255, core * dim * this.alpha);
    circle(this.x, this.y, currentSize * 0.15);
  }
}


/* ---------------------------------------------------------------------
   STATE OF THE SKETCH
   --------------------------------------------------------------------- */
let lights = [];

// Charlotte's photograph reveals on its own, at random moments.
const charlotteReveal = { open: false, until: 0, nextAt: 0 };

let dim = 1;      // 1 by day, lower at night (eased, never jumps)
let pace = PACE_DAY;
let canvas;


/* ---------------------------------------------------------------------
   SETUP: runs once
   --------------------------------------------------------------------- */
function setup() {
  const holder = document.getElementById("canvas-holder");
  canvas = createCanvas(holder.offsetWidth, holder.offsetHeight);
  canvas.parent(holder);
  canvas.elt.addEventListener("contextmenu", (e) => e.preventDefault());
  noStroke();

  // Clicks and taps only count when they land on the canvas itself,
  // not on a panel or button above it.
  canvas.mousePressed(handlePress);

  lights = [
    new ShimmerLight("charlotte", [255, 200, 110], false, 64), // warm gold: root record
    new ShimmerLight("sunday",    [110, 210, 255], true,  60), // cool cyan
    new ShimmerLight("chair",     [140, 170, 255], true,  60)  // periwinkle blue
  ];
  placeLights();

  // Her first appearance comes a little sooner so a visitor can meet it.
  charlotteReveal.nextAt = millis() + random(6000, 10000);
}

// Spread the lights across the allowed area.
function placeLights() {
  lights.forEach((light, i) => {
    light.x = width * lerp(AREA.left + 0.1, AREA.right - 0.1, i / (lights.length - 1));
    light.y = height * random(AREA.top + 0.08, AREA.bottom - 0.08);
    light.trail = [];
  });
}

function windowResized() {
  const holder = document.getElementById("canvas-holder");
  const oldW = width, oldH = height;
  resizeCanvas(holder.offsetWidth, holder.offsetHeight);
  // Keep each light in the same relative place.
  lights.forEach((l) => { l.x *= width / oldW; l.y *= height / oldH; l.trail = []; });
}


/* ---------------------------------------------------------------------
   DRAW: runs about 60 times per second
   --------------------------------------------------------------------- */
function draw() {
  // Transparent canvas: the background images stay visible.
  // (The original shimmer code painted a dark background for its trails;
  // here the wake is drawn from each light's remembered path instead.)
  blendMode(BLEND);
  clear();

  // Night slows and dims the lights gradually instead of switching them.
  const targetPace = (garden.resting ? PACE_NIGHT : PACE_DAY) * (REDUCED_MOTION ? 0.15 : 1);
  pace = lerp(pace, targetPace, 0.03);
  dim = lerp(dim, garden.resting ? 0.6 : 1, 0.03);

  updateCharlotte();

  // ADD makes overlapping light brighten, as in the original shimmer code.
  // It works on the dark night image; on the bright day image ADD turns
  // everything white and the colours disappear, so by day we use BLEND.
  blendMode(garden.resting ? ADD : BLEND);

  let hovering = false;
  for (const light of lights) {
    // A withdrawn record leaves (0). A record its contributor lets rest
    // stays, dimmed (0.3). Charlotte is always present.
    const present = light.id === "charlotte" || isInGarden(light.id);
    const resting = light.id !== "charlotte" && present && isRecordResting(light.id);
    light.alpha = lerp(light.alpha, !present ? 0 : resting ? 0.3 : 1, 0.05);
    if (light.alpha < 0.01) continue;

    light.update(pace);
    light.displayWake(dim);
    light.display(dim);

    if (isFocused(light)) drawFocusRing(light);
    if (light.clickable && canOpen(light.id) && isUnderPointer(light)) hovering = true;
  }

  blendMode(BLEND);
  positionFigures();

  // A hand cursor only over lights that can be chosen, only by day.
  // Charlotte's light never changes the cursor.
  cursor(hovering && !garden.resting ? HAND : ARROW);
}


/* ---------------------------------------------------------------------
   KEYBOARD FOCUS
   A ring around the light whose hidden button has focus.
   --------------------------------------------------------------------- */
function isFocused(light) {
  const active = document.activeElement;
  return active && active.dataset && active.dataset.light === light.id;
}

function drawFocusRing(light) {
  noFill();
  stroke(255, 255, 255, 220);
  strokeWeight(2);
  circle(light.x, light.y, light.baseSize * 1.6);
  noStroke();
}


/* ---------------------------------------------------------------------
   CLICKS
   --------------------------------------------------------------------- */
function isUnderPointer(light) {
  return dist(mouseX, mouseY, light.x, light.y) < CLICK_RADIUS;
}

function handlePress() {
  if (garden.resting) return;
  // A family light opens its photograph and record. Charlotte's light
  // opens nothing: it only shows her note (both defined in app.js).
  const chosen = lights.find((l) => l.clickable && canOpen(l.id) && isUnderPointer(l));
  if (chosen) return chooseLight(chosen.id);
  const charlotte = lights.find((l) => l.id === "charlotte");
  if (isUnderPointer(charlotte)) showCharlotteNote();
}


/* ---------------------------------------------------------------------
   CHARLOTTE'S REVEAL
   Nobody controls it. It never happens while the garden rests.
   --------------------------------------------------------------------- */
function updateCharlotte() {
  const now = millis();

  if (garden.resting) {
    // At night nothing reveals. Plan the next time for after waking.
    charlotteReveal.open = false;
    charlotteReveal.nextAt = now + random(CHARLOTTE_WAIT_MIN / 2, CHARLOTTE_WAIT_MAX / 2);
  } else if (!charlotteReveal.open && now > charlotteReveal.nextAt) {
    charlotteReveal.open = true;
    charlotteReveal.until = now + CHARLOTTE_SHOW_MS;
  } else if (charlotteReveal.open && now > charlotteReveal.until) {
    charlotteReveal.open = false;
    charlotteReveal.nextAt = now + random(CHARLOTTE_WAIT_MIN, CHARLOTTE_WAIT_MAX);
  }

  document.getElementById("reveal-charlotte").classList.toggle("is-open", charlotteReveal.open);
}


/* ---------------------------------------------------------------------
   PHOTOGRAPHS FOLLOW THEIR LIGHTS
   Each figure sits up and to the right of its light, and flips to the
   other side near the edges so it never leaves the garden.
   --------------------------------------------------------------------- */
function positionFigures() {
  for (const light of lights) {
    const figure = document.getElementById(`reveal-${light.id}`);
    const w = figure.offsetWidth, h = figure.offsetHeight, gap = 24;

    let left = light.x + gap;
    let top = light.y - h - gap;
    if (left + w > width - 10) left = light.x - w - gap;
    if (top < 10) top = light.y + gap;

    figure.style.transform = `translate(${left}px, ${top}px)`;
  }
}
