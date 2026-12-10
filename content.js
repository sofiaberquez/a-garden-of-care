/* =====================================================================
   content.js
   The words of the interface: the welcome, the guide, the description
   of the garden and the short texts around the records. No logic here,
   so every word can be edited without touching the code.

   Lines marked DRAFT were written for Sofia to review and change.
   (The page shows everything in lower case; capitals here don't matter.)
   ===================================================================== */


/* ---------------------------------------------------------------------
   1. THE ENTRY BOX: Sofia's welcome. The first string is the pink
   heading; each of the others is one paragraph.
   --------------------------------------------------------------------- */
const WELCOME = [
  "welcome, visitors.",
  "i am sofia, the caretaker of this garden. this garden holds photographs of feminised care that their records leave unnamed: one from the royal danish library, and two from my own family, taken by my grandmother.",
  "the idea is to let you interact with them, with the shimmering gleams. my intervention is largely limited, as i am not there with you. your discovery is part of the process. click on them and a photograph will open, but beware: releasing the file does not guarantee that the capture is undone. read the archival speculations, but you will only see what you are ready to perceive.",
  "photographs, you see, carry more than what is available at first sight. what is perceived as stillness is a conundrum of movement captured in perfect equilibrium. and a capture, as it always has been and always will be, is a release in a potential state.",
  "explore by day and feel the night. see the ghosts of what remains uncertain or unacknowledged when records leave care unnamed."
];

// One button: it always starts the guide.
const ENTRY_BUTTON = "begin";


/* ---------------------------------------------------------------------
   2. THE GUIDE: three steps, one line each, in this order.
   `target` says which element the step points to (app.js knows them).
   --------------------------------------------------------------------- */
const GUIDE_STEPS = [
  { target: "lights",
    text: "each light is a photograph. the family lights open a record. charlotte's light cannot be opened: no one can choose for her. at the top, you can let the garden rest." },
  { target: "panels",
    text: "on the left, charlotte's story. on the right, the family photographs." },
  { target: "garden",
    text: "explore the garden on your own: find the visitor controls of the anarchive and, below, the ghostly grammar." }
];

// The last step has no "next" and no "skip": its two buttons end the guide.
const GUIDE_BUTTONS = {
  back: "back",
  next: "next",
  skip: "skip",
  charlotte: "start with charlotte's story",
  family: "start with the family photographs"
};
const GUIDE_LINK = "guide";


/* ---------------------------------------------------------------------
   3. THE DESCRIPTION OF THE GARDEN (opened from the title). DRAFT.
   --------------------------------------------------------------------- */
const DESCRIPTION = {
  title: "a garden of care",   // the same words as the garden's title
  paragraphs: [
    "this garden is an anarchive: a few traces kept to be revisited, annotated, withheld or withdrawn, without claiming a complete account. it does not store photographs to be searched. it holds them so they can be met slowly.",
    "its shape comes from gabriela damián miravete's story “they will dream in the garden”, where a garden by the sea keeps the gleaming silhouettes of murdered women, and a caretaker looks after it. here the gleams are records, and i am the caretaker.",
    "by day the records can be opened. at night the garden rests and nothing is asked of them. three photographs live here: two sent by my grandmother, and one of charlotte hodge, which no one can open."
  ],

  // 11. "I'm in that chair, but I'm not". DRAFT, from Sofia's notes.
  whereIStand: {
    title: "where i stand",
    paragraphs: [
      "my grandmother is in that chair even though she is not in the photograph; she sees herself in every image she takes. i am not in that chair: i look from somewhere else. in london i once had to choose “other” from a drop-down menu that had no place for me, and i understood that categories decide who appears. charlotte was described by categories that were never hers, and she cannot say where she stands. this garden is where i try to look at all three without claiming any of their places."
    ]
  }
};


/* ---------------------------------------------------------------------
   4. THE CONTRIBUTOR CONTROLS
   --------------------------------------------------------------------- */
const CONTROLS_TEXT = {
  heading: "try the controls",
  line: "an anarchive is a process rather than a store: its traces can be revisited, withheld or withdrawn, without claiming a complete account. in this prototype, each visitor can use the controls during their visit; refresh the page for the next visitor.",
  hidden: "this record is hidden in your current visit. refreshing the page restores it.",
  resting: "this record is resting in your current visit. refreshing the page restores it."
};


/* ---------------------------------------------------------------------
   5. THE EDGE LINKS (renamed so visitors don't need the terminology)
   --------------------------------------------------------------------- */
const EDGE_LINKS = {
  charlotte: "charlotte hodge",
  family: "explore the family photographs"
};


/* ---------------------------------------------------------------------
   6. SMALL MESSAGES IN THE GARDEN
   --------------------------------------------------------------------- */
// Shown next to Charlotte's light when someone clicks it.
const CHARLOTTE_NOTE = "charlotte's image cannot be opened. no one can choose for her.";

// The hint at the bottom of the garden that leads to the glossary.
const SCROLL_HINT = "scroll down for the ghostly grammar ↓";

// The button that starts the garden again for the next visitor.
const REFRESH_BUTTON = {
  icon: "↻",
  label: "refresh before you leave",
  ariaLabel: "refresh the garden for the next visitor"
};
