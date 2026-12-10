/* =====================================================================
   records.js
   The content of the garden, kept apart from the code so the words can
   be edited without touching any logic.

   Every record answers the same six questions, in three blocks:
     What there is    1. What is visible        2. Care performed
     What is said     3. Care in the record     4. Their own account
     Open questions   5. A reading to explore   6. Still unresolved
   ===================================================================== */


/* ---------------------------------------------------------------------
   THE SIX SECTIONS AND THEIR THREE BLOCKS
   The order here is the order on the page. Change a label here and it
   changes on every record.
   --------------------------------------------------------------------- */
const BLOCKS = [
  { title: "What there is",  sections: [["visible", "What is visible"], ["carePerformed", "Care performed"]] },
  { title: "What is said",   sections: [["careInRecord", "Care in the record"], ["ownAccount", "My grandmother's account"]] },
  { title: "Open questions", sections: [["reading", "A reading to explore"], ["unresolved", "Still unresolved"]] }
];


/* ---------------------------------------------------------------------
   MY GRANDMOTHER'S RECORDS (right panel, "explore the family photographs")
   On the page, in this order: title, photographer (`meta`), the
   photograph, the place, then the three blocks.
   chairQuote: for the empty chair, her words and my translation, right
   under the photograph.
   ownAccount: her words, as a list of parts; each part can carry a
   small note saying where the words come from.
   reading.tags: words from the Ghostly Grammar (glossary.js).
   --------------------------------------------------------------------- */
const RECORDS = {

  sunday: {
    number: "01",
    title: "Sunday gathering",
    image: "sunday.jpg",
    alt: "A family gathered around a breakfast table, photographed by my grandmother, who is not in the frame.",
    meta: "photographer: my grandmother",
    place: "my grandparents' house, querétaro, mexico",
    visible: "family members are gathered around a table. it looks like the end of breakfast: there is coffee and a cake. the person taking the photograph does not appear in the frame.",
    carePerformed: {
      tags: ["observed"],
      text: "photographing the family, and the work that follows: keeping the photographs in the photo library, circulating them in the group chat, sharing them with those who are not there. family life is created at the same time, and by the same means, as the memory of it."
    },
    careInRecord: "the image arrives in the family group chat without any tags. recipients know who took it because they are close to her, and because she is always the one who takes it. but for someone outside the family, who would know who this constant photographer is?",
    // Her account, from a phone call; it is split between the two photographs.
    ownAccount: [
      { text: "not appearing in the photographs does not matter to me. what matters is the joy of being together. i actually look at the pictures i have taken often: to look at them is to live again.",
        note: "told to sofia in a phone call, 11 november 2026. translated from spanish and paraphrased." }
    ],
    reading: {
      by: "Reading by Sofia, granddaughter and recipient",
      speculative: false,
      text: "taking and sharing the photograph can be understood as a way of maintaining family connections. there are hundreds of photographs like this one. the life of my family has been made at the same time, and by the same means, as the record my grandmother keeps of it.",
      tags: ["Care", "Circulation", "Absence"]
    },
    unresolved: "The photograph alone does not establish who organised the gathering, prepared the meal, or how each person experienced it."
  },

  chair: {
    number: "02",
    title: "Empty chair",
    image: "chair.jpg",
    alt: "A group seated in a room with an empty white chair at the left. My grandmother, who took the picture, sat there.",
    meta: "photographer: my grandmother",
    place: "my grandparents' house, querétaro, mexico",
    visible: "a group of people sitting together, facing the same direction. there is an empty chair at the far left of the frame.",
    carePerformed: {
      tags: ["told"],
      text: "leaving her seat empty to photograph the occasion. photographing and sharing is a form of care."
    },
    careInRecord: "my grandmother sent me the image with the message \"i'm in that chair!\", meaning the empty white chair on the left, which she left to record the occasion. the photograph and its caption do not seem to match at all.",
    // Shown beside the photograph, in her original spelling, then my translation.
    chairQuote: { original: "en esa silla estoy yo!", translation: "i'm in that chair!" },
    ownAccount: [
      { text: "\"en esa silla estoy yo!\" (\"i'm in that chair!\", my translation)." },
      { text: "these photographs are the record of my own life. i see them from the place where i took them, facing my whole life and everything i have built.",
        note: "told to sofia in a phone call, 11 november 2026. translated from spanish and paraphrased." }
    ],
    reading: {
      by: "Reading by Sofia, granddaughter and recipient",
      speculative: false,
      text: "my first reading was that this is presence marked through absence: my grandmother is behind the camera but writes herself into the scene. later i understood that, in her eyes, she really is in that chair: her work, her care, her memory. all that lived experience rests in her eyes, so when she takes the photograph she cannot see an absence.",
      tags: ["Absence", "Positionality"]
    },
    // She has now said how she sees these photographs, so this no longer
    // asks it. DRAFT, from the MVP's text: what is still not established.
    unresolved: "The full message context and the accounts of the other people in the photograph are not established here."
  }
};


/* ---------------------------------------------------------------------
   CHARLOTTE: THE ROOT RECORD (left panel, "charlotte hodge")
   Her panel, top to bottom: the context; one box with a detail to
   examine, what is still unresolved, her own account (not available)
   and controls off; an introduction to the captures; the three
   captures (Chapter 4), which open one at a time; and the sources.
   She is "a woman whose labour was shaped by colonial slavery".
   --------------------------------------------------------------------- */
const CHARLOTTE = {

  context: "charlotte hodge was photographed shortly before the emancipation of 1848 as the wet nurse of a danish child, louisa bauditz. the royal danish library describes her as having been freed by purchase and as working for the bauditz family in the 1830s or 1840s. her image now lives in the library's digital collections.",
  detail: "her image was kept in a daguerreotype the size of a hand, a small object compared with how far her digital image can now travel. and the catalogue files it under \"other\": her name is in the record, but the image was not kept with the portraits.",
  unresolved: "the year of her death, written by hand on the back of the daguerreotype, can be read as 1847 or 1887. we do not know if she lived to see emancipation.",
  ownAccountTitle: "her own account",
  ownAccountMissing: "not available: charlotte did not get a say in how she is seen in this picture.",
  controlsOffNote: "controls off: no one can choose for her.",

  // Shown just before the three captures.
  capturesIntro: "in my thesis i read charlotte's photograph through what i call three captures, using critical fabulation, a method from saidiya hartman for working with the gaps of an archive: it does not recover what was lost, but keeps visible what cannot be known. the first capture is the colonial conditions of her care labour, the second is becoming a daguerreotype, and the third is the digitisation of the daguerreotype. to know more, open each one.",

  // The box at the very end of the panel: two QR codes, each with a short
  // label. Each QR also works as a link, for visitors online.
  sourcesTitle: "sources",
  sources: [
    { qr: "qr-original-record.png",
      alt: "QR code to the original catalogue record at the royal danish library",
      label: "the original record (royal danish library)",
      url: "https://digitalesamlinger.kb.dk/images/billed/2010/okt/billeder/object521119/en" },
    { qr: "qr-library-account.png",
      alt: "QR code to the royal danish library's educational page about charlotte hodge",
      label: "the library's account of charlotte",
      url: "https://forskoler.kb.dk/online-undervisning/blinde-vinkler/det-hvide-blik/fanget-af-kameraet" }
  ],

  // The three captures, each under a heading that opens on click.
  // "showReverse": the back of the daguerreotype follows the text.
  // "catalogue": the catalogue record table follows the text.
  captures: [
    {
      heading: "care labour",       title: "First capture",
      paragraphs: [
        "charlotte was a living person who performed care. she is recorded as an amme, a wet nurse. according to the royal danish library, she had been freed by purchase, had eight children of her own, and worked for the bauditz family in the danish west indies in the 1830s or 1840s, where only one of her children lived with her. she cared for louisa while most of her own children lived elsewhere. the photograph shows her holding louisa, but it does not tell us the terms of her work or how she lived it."
      ]
    },
    {
      heading: "the daguerreotype", title: "Second capture",
      paragraphs: [
        "a daguerreotype is a photograph pressed onto a silvered copper plate a few centimetres across, smaller than a hand. its sitters had to stay still during the exposure, and charlotte holds louisa still on her lap. the stillness hides an effort: an arm holding through the exposure, a child's weight being settled, breath slowed so the image would not blur. on the back, a handwritten inscription gives a date of death that can be read as 1847 or 1887."
      ],
      showReverse: true
    },
    {
      heading: "the catalogue",     title: "Third capture",
      paragraphs: [
        "for the 2017 centenary of the sale of the danish west indies to the united states, danish institutions digitised their colonial collections. the royal danish library digitised its photographs of the colony and used this image for its exhibition blind spots. the catalogue title places louisa first and charlotte after her, \"med sin amme\", with her wet nurse. it names charlotte's role but not the conditions of her care. the record gives her a birth year but no death date, no place, and files the image under \"other\", by its medium, not with the portraits."
      ],
      catalogue: [
        ["Title", "Louisa MacPherson Bauditz med sin amme Charlotte Hodge"],
        ["People", "Louisa Bauditz, 1.1.1841\u20134.3.1915; Charlotte Hodge, b. 1799"],
        ["Subject terms", "Kvinde, Børn, Portrætfotografi, halvfigur (Woman, Children, Portrait photography, half-length)"],
        ["Place", "none"],
        ["Category", "Øvrige › Unikafotografi (Other › Unique photographs)"],
        ["Rights", "Materialet er fri af ophavsret (The material is free of copyright)"]
      ]
    }
  ],

  // The reverse of the plate, shown inside "the daguerreotype".
  reverseImage: "charlotte-reverse.jpg",
  reverseAlt: "The reverse of the daguerreotype case, with a handwritten inscription in pen.",
  reverseCaption: "Reverse of the daguerreotype case. Back view of the Royal Danish Library record of “Louisa MacPherson Bauditz med sin amme Charlotte Hodge”, supplied by the library on 14 October 2026.",
};
