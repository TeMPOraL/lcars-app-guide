// The four side-by-side pairs: what is shown, where each picture comes from, and what the comparison shows.
// Read by pair.html (the PNG sheets) and by build-page.mjs (the published page). Paths are relative to sidebyside/.
const PAIRS = [
  {
    id: "1-conning", layout: "stack",
    title: "Their conning screen, and the same screen by the guide",
    a: { img: "src/their-conning-day.png", w: 1560, h: 980, who: "OpenBridge · day", cap: "Their live demo, day palette." },
    b: { img: "out/lcars-conning-day.png", w: 1560, h: 980, who: "LCARS · DAY", cap: "The same screen by the guide, frame lit." },
    c: { img: "src/their-conning-night.png", w: 1544, h: 905, who: "OpenBridge · night", cap: "Their live demo, night palette." },
    d: { img: "out/lcars-conning-night.png", w: 1560, h: 980, who: "LCARS · NIGHT", cap: "Frame at rest; the content does not change." },
    notes: [
      "<em>Sizes follow use.</em> What is steered by is one size; ship motion is smaller; surroundings are a small list. Wind and current are arrows on the rose.",
      "<em>Read from their demo’s source:</em> the scales for water speed and rudder, wind and current as the bearing they come from, which side is port. Their running index 1 to 6 is dropped.",
      "<em>Inferred:</em> main engine speed to 60 RPM; pitch and roll 15° either way, drawn at twice the true angle; ground speed 5 kn across, 10 kn along.",
      "<em>Left out:</em> their relative-wind compass, the weather picture, their marks for average pitch and roll.",
      "Our values are those of an earlier capture of theirs, so some numbers differ from the pictures above.",
    ],
  },
  {
    id: "2-alerts", layout: "stack",
    title: "Their alert list, and the same alerts by the guide",
    a: { img: "out/their-alerts.png", w: 1560, h: 620, who: "OpenBridge", cap: "Their alert list with the seven sample alerts of their own component gallery, in the page layout of their demo, whose live list is empty at rest. Built from their published components, dusk palette." },
    b: { img: "out/lcars-alerts.png", w: 1560, h: 620, who: "LCARS", cap: "The same seven alerts by the guide and plate 4. Resting frame." },
    notes: [
      "<em>Levels are translated, not renamed.</em> Their alarm is drawn as our WARNING, their warning as CAUTION, their caution as ADVISORY.",
      "<em>Theirs</em> packs level and state into one icon and reads as a table with column heads; the text of every row is white. <em>Ours</em> colours the whole row by level, gives the level a shape and the state its fill, and lets the sections that own the alerts light their sidebar blocks.",
      "<em>Order differs.</em> Ours follows rule A8: most severe, then newest. Theirs puts the alerts still waiting for an acknowledgement first within a level. For an operator who has to act, theirs is arguably the better order.",
      "<em>The alert that may not be acknowledged here.</em> Theirs shows a crossed icon. Ours keeps the control in its place, disabled, with NOT ALLOWED beside it. The reason itself is not in their sample data, so neither shows it.",
    ],
  },
  {
    id: "3-ksp", layout: "side",
    title: "Our KSP Ops panel, and the same panel from their components",
    a: { img: "src/our-ksp.png", w: 1440, h: 2560, who: "LCARS", cap: "The approved Ops panel, screenshot of 2026-09-27. It is older than the guide: its frame blocks are still coloured in turn." },
    b: { img: "out/ob-ksp.png", w: 1440, h: 2560, who: "OpenBridge", cap: "The same sections, values and words, in their casing, built from OpenBridge 2.1.1 components. Dusk palette." },
    notes: [
      "<em>Carries over cleanly:</em> every number, the consumable levels, and the missing values, which their readouts draw as dashes without being told.",
      "<em>Has no place in their system:</em> the header facts (body, situation, mission time), which went into a card because their top bar holds application, page, alerts and clock; the state words on the sidebar blocks, which went into card titles or were lost; the marks on the tapes for the top of the atmosphere, the periapsis and the circular-orbit speed.",
      "<em>No component of theirs:</em> the orbit plot and the link histogram. Both are shown as pictures cut from our panel.",
      "<em>Density.</em> Their version is calmer and ends about 150 px short of the foot of the screen with the same content. Its labels are small, which is the complaint in the thread, and the three flight values lose what the tapes gave them: the rate and the reference marks.",
    ],
  },
  {
    id: "4-tricorder", layout: "stack",
    title: "Tricorder’s scan screen, and the same screen from their components",
    a: { img: "src/our-tricorder.png", w: 2322, h: 2044, who: "LCARS", cap: "The app’s own render of 2026-11-27, the newest on disk; later builds changed some labels. Unfolded, on its side. The picture is the app’s synthetic test picture." },
    b: { img: "out/ob-tricorder.png", w: 2322, h: 2044, who: "OpenBridge", cap: "The same content from OpenBridge 2.1.1 components, dusk palette. The test picture is redrawn here, because the app’s render carries its marks in our typeface." },
    notes: [
      "<em>Navigation.</em> Their rail is 64 px wide against our 97 dp sidebar, and each item carries an icon and a name but no state. READY, AMB 22, 25 HZ and STORED have nowhere to go.",
      "<em>Subject and facing</em> are header facts in ours and become controls in theirs, a dropdown and a two-way switch. That is one press fewer to change them, and one fact fewer that is always in the same place.",
      "<em>Estimates.</em> Their readout has no mark for an estimate. The ≈ and EST of ours became a separate tag beside the value.",
      "<em>MEASURE.</em> Theirs is their largest button size in the accent colour. Ours is a block of more than twice that area, placed to be hit half-blind.",
      "<em>With no alert</em> both stay quiet: theirs shows an idle bell, ours a dark band.",
    ],
  },
];
if (typeof module !== "undefined") module.exports = { PAIRS };
