// Builds page/index.html (the published page) from the plates' own captions and the report's content.
//   node shoot.mjs --screens     writes page/plates/<id>.png (the LCARS screens, without captions)
//   node build-page.mjs          writes page/index.html and copies theirs/*.png
import { readFileSync, writeFileSync, readdirSync, mkdirSync, copyFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url)), out = join(here, "..");

// each plate file registers itself with MOCKS.push({...}); only the captions are needed here
const captions = (dir) => { const list = []; for (const f of readdirSync(join(here, dir)).filter((f) => f.endsWith(".js")).sort()) new Function("MOCKS", readFileSync(join(here, dir, f), "utf8"))(list); return list; };
const STUDY_ORDER = ["block-in-use", "block-in-use-orange"];   // the order they were drawn in, which is the order they are read in
const MOCKS = captions("plates"), STUDIES = captions("studies").sort((a, b) => STUDY_ORDER.indexOf(a.id) - STUDY_ORDER.indexOf(b.id));
const INDICATORS = captions("indicators");   // the new indicators: node shoot.mjs --dir=indicators --screens

const theirs = [
  ["openbridge-demo-night.png", "Their demo application, night palette"],
  ["openbridge-demo-day.png", "The same screen, day palette"],
  ["openbridge-readouts.png", "Their readouts: setpoint pairs, data quality, missing values, sensor chips, a list with alert frames"],
  ["openbridge-alerts.png", "Their alert icons by level and state, alert frames, an alert list and an alert card"],
];

const compare = [
  ["Starts from", "Regulation, many vendors, one neutral language", "One owner, one fixed look from the show"],
  ["Who it serves", "Teams and vendors who must pass approval", "The owner’s own apps and panels"],
  ["Normal state", "Grey on grey; one accent, blue, for what is in command", "Quiet pastels; nothing green, nothing lit that need not be"],
  ["Colour", "Few hues. Alert colours are also spent on data quality and on advice ranges", "One meaning per colour, enforced. Yellow and red are caution and warning only"],
  ["What is a control", "Flat and borderless; data and controls share one style", "Pills and the frame’s blocks take a press"],
  ["Alerts", "Three levels (alarm, warning, caution), a shape each; a full life cycle with acknowledge, silence and shelve; several flash rates", "Two levels and a proposed third; the test “what do I do, and by when”; almost nothing flashes"],
  ["Lighting", "Four complete palettes, the operator’s choice", "DAY and NIGHT, where NIGHT dims the frame only"],
  ["Contrast", "A figure for every colour step, tied to a job", "Three layers described in words"],
  ["Numbers", "Fixed width, dashes for missing, quality marks, the sensor’s name", "Rules for stale, estimated and absent values; few drawn forms"],
  ["Type", "Mixed case; label and unit under or after the value, small", "Capitals; label above with the shared unit; sized for arm’s length"],
  ["Chrome", "A thin top bar with a fixed anatomy", "A frame in which every block must say something"],
  ["Method", "Every component, every state, every palette drawn, then coded and compared by screenshot", "Rules in prose, example plates, two apps"],
  ["Words", "Plain software words", "The instrument’s own words; accurate before friendly"],
];

// kind "plate": numbered plate with notes keyed to white rings; kind "study": a sheet whose rows are marked like its notes
const sheetHtml = (p, kind) => `
<section class="plate" id="${kind === "plate" ? "plate-" + p.id : p.id}">
  <p class="kicker">${kind === "plate" ? `Plate ${+p.id} · ${p.kicker.replace(/^(Component|Principle) \d of \d · /, (m) => m.split(" ")[0] + " · ")}` : p.kicker}</p>
  <h3>${p.title}</h3>
  <p><span class="who">${p.labelA ?? "Theirs"}</span> ${p.theirs}</p>
  <p><span class="who">${p.labelB ?? "Ours today"}</span> ${p.ours}</p>
  <figure>
    <div class="scroll"><img src="plates/${p.id}.png" width="${p.W}" height="${p.H}" data-full="${p.W}" alt="LCARS mock-up: ${p.title}" loading="${p.id === "01" ? "eager" : "lazy"}"></div>
    <figcaption><button type="button" class="pill" id="size-${p.id}" aria-pressed="false">Full size</button><span>${kind === "plate" ? "The numbers in white rings are the notes below." : "The rows are marked like the notes below."}</span></figcaption>
  </figure>
  <ol${p.listType ? ` type="${p.listType}"` : ""}>${p.notes.map((n) => `<li>${n}</li>`).join("")}</ol>${p.open ? `
  <p><span class="who">Open</span> ${p.open}</p>` : ""}
</section>`;

// the four side-by-side pairs: the same screen in both languages (sidebyside/pairs.js)
const PAIRS = new Function(readFileSync(join(here, "sidebyside", "pairs.js"), "utf8") + "; return PAIRS;")();
const pairFigure = (p, side) => {
  const s = p[side], file = `source/sidebyside/${s.img}`, full = s.w > 2000 ? s.w / 2 : s.w;   // the Tricorder renders are at two pixels per dp
  return `<figure>
      <figcaption><span class="who">${s.who}</span>${s.cap}</figcaption>
      <div class="scroll"><img src="${file}" width="${s.w}" height="${s.h}" data-full="${full}" alt="${s.who}: ${p.title}" loading="lazy"></div>
      <figcaption><button type="button" class="pill" id="size-${p.id}-${side}" aria-pressed="false">Full size</button></figcaption>
    </figure>`;
};
const pairHtml = (p, i) => `
<section class="plate" id="pair-${p.id}">
  <p class="kicker">Pair ${i + 1} of ${PAIRS.length}</p>
  <h3>${p.title}</h3>
  <div class="pair ${p.layout}">
    ${["a", "b", "c", "d"].filter((side) => p[side]).map((side) => pairFigure(p, side)).join("\n    ")}
  </div>
  <ol>${p.notes.map((n) => `<li>${n}</li>`).join("")}</ol>
</section>`;

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>OpenBridge and the LCARS guide</title>
<style>
@font-face { font-family: Antonio; src: url(../../tokens/Antonio.ttf) format("truetype"); font-weight: 100 700; }
:root {
  /* The owner's LCARS guide, applied to a document: black ground, running text in the system's sans in warm white,
     headings in Antonio capitals followed by a frame-coloured rule. One theme by choice: the plates are black screens.
     Layout: one column; text held to 68 characters, plates up to 1080 px. */
  --bg: #000000;
  --text: #E9E1D6;
  --quiet: #8E7E8E;
  --frame: #8899CC;
  --label: #CC99CC;
  --fact: #FFCC99;
  --link: #99CCFF;
  --control: #9999FF;
  --control-body: #2B2B47;
  --focus: #FF9900;
  --hair: #3A2F3A;
  --display: "Antonio", "Arial Narrow", "Roboto Condensed", sans-serif;
  --body: "Segoe UI", system-ui, -apple-system, Roboto, "Helvetica Neue", sans-serif;
  color-scheme: dark;
}
* { box-sizing: border-box; }
html { background: var(--bg); }
body { margin: 0; background: var(--bg); color: var(--text); font: 17px/1.55 var(--body); }
main { max-width: 1112px; margin: 0 auto; padding: 16px 16px 64px; display: flex; flex-direction: column; gap: 34px; }
main > section, header { display: flex; flex-direction: column; gap: 14px; }
p, ul, ol, h1, h2, h3 { margin: 0; }
p, li, .cmp { max-width: 68ch; }
a { color: var(--link); text-underline-offset: 3px; }
a:focus-visible, button:focus-visible { outline: 2px solid var(--focus); outline-offset: 3px; }

.bar { display: flex; gap: 6px; height: 32px; font: 700 17px/1 var(--display); text-transform: uppercase; letter-spacing: .03em; color: #000; }
.bar > span { background: var(--frame); display: flex; align-items: flex-end; justify-content: flex-end; padding: 0 10px 5px; white-space: nowrap; }
.bar .cap { flex: 0 0 56px; border-radius: 32px 0 0 0; }
.bar .grow { flex: 1 1 auto; min-width: 0; }

h1 { font: 700 clamp(2.1rem, 7.2vw, 3.4rem)/1.05 var(--display); text-transform: uppercase; color: var(--fact); text-wrap: balance; letter-spacing: .01em; }
.lede { font-size: 1.12rem; }
h2 { font: 700 1.55rem/1.1 var(--display); text-transform: uppercase; letter-spacing: .04em; color: var(--label); display: flex; align-items: center; gap: 14px; text-wrap: balance; }
h2::after { content: ""; flex: 1 1 40px; height: 3px; background: var(--frame); }
h3 { font: 700 1.5rem/1.15 var(--display); text-transform: uppercase; letter-spacing: .02em; color: var(--fact); text-wrap: balance; }
.kicker, .who, .cmp .a, .src dt { font: 600 .92rem/1.2 var(--display); text-transform: uppercase; letter-spacing: .08em; color: var(--label); }
.who { margin-right: .5em; }
em { font-style: normal; color: var(--fact); }
ul, ol { padding-left: 1.3em; display: flex; flex-direction: column; gap: 8px; }
li::marker { color: var(--label); }
ol li::marker { color: #FFFFFF; font-weight: 600; }
strong { color: var(--fact); font-weight: 600; }

nav { display: flex; flex-wrap: wrap; gap: 8px 18px; font: 600 1rem/1.2 var(--display); text-transform: uppercase; letter-spacing: .06em; }

.cmp { display: grid; grid-template-columns: 8.5rem 1fr 1fr; column-gap: 20px; max-width: 1080px; }
.cmp > div { padding: 9px 0; border-top: 1px solid var(--hair); }
.cmp .h { font: 600 .92rem/1.2 var(--display); text-transform: uppercase; letter-spacing: .08em; color: var(--label); border-top: 0; }
@media (max-width: 720px) {
  .cmp { grid-template-columns: 1fr; }
  .cmp .h { display: none; }
  .cmp > div { border-top: 0; padding: 2px 0; }
  .cmp .a { border-top: 1px solid var(--hair); padding-top: 12px; margin-top: 8px; }
  .cmp .t::before, .cmp .o::before { font: 600 .85rem/1.2 var(--display); text-transform: uppercase; letter-spacing: .08em; color: var(--quiet); margin-right: .6em; }
  .cmp .t::before { content: "Theirs"; }
  .cmp .o::before { content: "Ours"; }
}

.plate { padding-top: 6px; }
figure { margin: 4px 0; display: flex; flex-direction: column; gap: 8px; }
.scroll { overflow-x: auto; background: #000; }
figure img { display: block; width: 100%; max-width: 1080px; height: auto; }
figure.full img { max-width: none; }   /* its width is then set from data-full, the picture's own size */
.pair { display: grid; grid-template-columns: 1fr; gap: 18px; }
.pair.side { grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr)); }
.pair figure img { max-width: 100%; }
.pair figcaption { color: var(--text); font-size: 1rem; }
.pair .who { display: block; flex-basis: 100%; }
figcaption { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; color: var(--quiet); font-size: .92rem; }
.pill { font: 700 1rem/1 var(--display); text-transform: uppercase; letter-spacing: .05em; color: var(--control); background: var(--control-body); border: 0; border-radius: 18px; height: 36px; min-width: 124px; padding: 0 16px; text-align: right; cursor: pointer; }
.pill[aria-pressed="true"] { background: var(--control); color: #000; }
.pill:active { background: #C9C9FF; color: #000; }

.shots { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 460px), 1fr)); gap: 18px; }
.shots figure img { max-width: 100%; }
.src { display: grid; grid-template-columns: 1fr; gap: 12px; margin: 0; }
.src dd { margin: 2px 0 0; max-width: 68ch; }
footer { color: var(--quiet); font-size: .92rem; max-width: 68ch; }
</style>
</head>
<body>
<main>
<header>
  <div class="bar" aria-hidden="true"><span class="cap"></span><span class="grow">Comparison</span><span>2026-12-06</span></div>
  <h1>OpenBridge and the LCARS guide</h1>
  <p class="lede">OpenBridge is an open design system for ship bridges and industrial control rooms. This page compares its thinking with the LCARS guide and rulebook, says what is worth borrowing, and shows each borrowing drawn as an LCARS screen.</p>
  <nav aria-label="On this page"><a href="#answer">Answer</a><a href="#compare">Side by side</a><a href="#screens">Same screens</a><a href="#indicators">New indicators</a><a href="#borrow">What to borrow</a><a href="#plates">Ten plates</a><a href="#study">Block in use</a><a href="#theirs">Theirs</a><a href="#not">What to leave</a><a href="#thread">The thread</a><a href="#read">What was read</a></nav>
</header>

<section id="answer">
  <h2>The short answer</h2>
  <p>The two agree on almost every principle and start from opposite ends. OpenBridge starts from regulation and neutrality and adds a look last. The guide starts from a fixed look and admits only what carries information.</p>
  <p><strong>Where they are ahead:</strong> every component is drawn in every state and for four lighting conditions before any application needs it.</p>
  <p><strong>Where the guide is stricter:</strong> a colour means one thing.</p>
  <p>Borrow seven components and three working principles. Leave the look, the alert names and the widget set.</p>
</section>

<section id="compare">
  <h2>Side by side</h2>
  <div class="cmp">
    <div class="h"></div><div class="h">OpenBridge</div><div class="h">LCARS guide and rulebook</div>
    ${compare.map(([a, t, o]) => `<div class="a">${a}</div><div class="t">${t}</div><div class="o">${o}</div>`).join("\n    ")}
  </div>
</section>

<section id="different">
  <h2>How different they are</h2>
  <p>A judgement, not a measurement.</p>
  <ul>
    <li><strong>On principle, close.</strong> They share sources: the IMO rules for bridge displays and alerts and ISA-18.2 on alarm management are cited by both. Both say that consistency is the safety feature, that normal is quiet, that alert colours are reserved, and that attention is a limited resource the display must not waste.</li>
    <li><strong>On identity, opposite.</strong> For them a look is a cost to keep low, so that vendors accept it. For the guide the look is a principle and the reason the thing exists.</li>
    <li><strong>On colour, the guide is stricter.</strong> They spend alert yellow and red on low-integrity and invalid values and on advice ranges.</li>
    <li><strong>On completeness, they are far ahead.</strong> They define states the guide does not (on target, cleared before anyone saw it, finger down, focus, every lighting condition) and a method that makes sure a state is drawn before an application needs it.</li>
  </ul>
</section>

<section id="screens">
  <h2>The same screens, both ways</h2>
  <p>Two of their screens redrawn by the guide, and two of ours rebuilt from their components. Their side is their own published component library (version 2.1.1) and their live demo, not an imitation; our side is the pattern kit and the apps’ own renders. Same data, same size, their dusk palette against our resting frame.</p>
  <p>Both translations are mine. I am not their designer, and I read only part of their layout guidance; their demo application was the model for how they compose a screen.</p>
  <p>Pair 1 is shown in day and in night.</p>
</section>
${PAIRS.map(pairHtml).join("\n")}

<section id="indicators">
  <h2>New indicators</h2>
  <p>The pairs showed what the pattern catalog lacks: an instrument for a steered angle, a mark for motion round a vehicle, and one instrument for a machine with two quantities. Six were designed and pair 1 was redrawn with them. They are proposals, in neither the catalog nor the guide.</p>
</section>
${INDICATORS.map((p) => sheetHtml(p, "study")).join("\n")}

<section id="borrow">
  <h2>What to borrow</h2>
  <p>Seven components, each with states or forms the pattern catalog does not have yet:</p>
  <ul>
    <li><a href="#plate-01">Plate 1</a>: states for the commanded-value marker (off target, on target, being set) and a readout that pairs the two numbers.</li>
    <li><a href="#plate-02">Plate 2</a>: ranges to hold and ranges to avoid, told apart by shape, each with a resting and an active look.</li>
    <li><a href="#plate-03">Plate 3</a>: numbers of fixed width, dashes for a missing value, doubt shown without yellow or red.</li>
    <li><a href="#plate-04">Plate 4</a>: a shape per alert level, and the state “cleared before anyone saw it”.</li>
    <li><a href="#plate-05">Plate 5</a>: a family of one-line instrument glyphs for rows.</li>
    <li><a href="#plate-06">Plate 6</a>: who has control, and a clock that is seen to tick, as header facts.</li>
    <li><a href="#plate-07">Plate 7</a>: three named widths for the left frame, with a rule for which one a screen gets.</li>
  </ul>
  <p>Three adjustments of principle:</p>
  <ul>
    <li><a href="#plate-08">Plate 8</a>: a palette per lighting condition. What the guide calls NIGHT is their dusk; a dark-room level and a sunlight level are missing.</li>
    <li><a href="#plate-09">Plate 9</a>: a contrast figure for every layer. Used as a ruler for salience, not as an accessibility requirement.</li>
    <li><a href="#plate-10">Plate 10</a>: every control drawn in every state, once, kept with the guide. This is their method, and the borrowing with the most effect.</li>
  </ul>
  <p>Also worth taking, not drawn: their rule that a range from an assist or planning mode shows only while that mode is on; and their alert record, which carries who acknowledged and when, and whether an alert may be acknowledged or silenced at all.</p>
</section>

<section id="plates">
  <h2>Ten plates</h2>
  <p>Each screen is drawn with the pattern catalog’s kit and follows the guide and the apps where they differ from the rulebook: one frame colour, the lighter dim, and the block in use left in the frame colour with an orange bar beside it (see “Marking the block in use” below). Drawn and checked on a PC at 1080 px; not yet judged on the phone or a wall panel.</p>
</section>
${MOCKS.map((p) => sheetHtml(p, "plate")).join("\n")}

<section id="study">
  <h2>Marking the block in use</h2>
  <p>A side question that came up while reading the plates: how the sidebar shows which view is in use. The pattern catalog makes that block wider; Tricorder draws an orange tab inside it. Two sheets tried other marks.</p>
  <p><strong>Chosen on 2026-12-06:</strong> row B of the second sheet. The block keeps the frame colour and an orange bar stands beside it. The owner’s reason against an orange block: “it’ll get confusing if we have yellow color on a different block”. The ten plates above are drawn this way, and the rule was written into the guide the same day. Tricorder still draws its tab inside the block.</p>
</section>
${STUDIES.map((p) => sheetHtml(p, "study")).join("\n")}

<section id="theirs">
  <h2>Theirs, for reference</h2>
  <p>Captured on 2026-12-06 from OpenBridge’s public demo and component gallery (openbridge-demo.web.app, openbridge-storybook.web.app). The design is theirs, published under open licences.</p>
  <div class="shots">
    ${theirs.map(([f, c]) => `<figure><div class="scroll"><img src="source/theirs/${f}" alt="${c}" loading="lazy"></div><figcaption>${c}</figcaption></figure>`).join("\n    ")}
  </div>
</section>

<section id="not">
  <h2>What to leave</h2>
  <ul>
    <li><strong>The look.</strong> Borderless grey cards and small mixed-case labels are the opposite of the guide, and the thread’s main complaints are about exactly that.</li>
    <li><strong>Alert names and order.</strong> At sea: alarm, warning, caution. The guide follows aviation, where WARNING is the top level. Mixing them puts one word at two levels.</li>
    <li><strong>Colour for “in command”.</strong> They recolour whatever the operator controls. The guide’s colours already say what a value is; control is better said in words (plate 6).</li>
    <li><strong>Green for “running”.</strong> They have it. Rule C2 says no.</li>
    <li><strong>Three flash rates for three levels.</strong> Rule A7 keeps flashing for one case. Their shared clock is the part worth having.</li>
    <li><strong>The widget set</strong> of forms, keyboards, calendars and chat. Conventional, and not what the apps are short of.</li>
    <li><strong>WCAG as a requirement.</strong> The owner’s rule is not to overindex on accessibility.</li>
  </ul>
</section>

<section id="thread">
  <h2>What the thread adds</h2>
  <p>Hacker News item 50778049, all 66 comments read, paraphrased.</p>
  <ul>
    <li>The main dispute is contrast. One side: grey on grey with thin lines is unreadable in sun and storm, and aircraft displays are the model. The other: a bridge must stay dark at night, and there are four palettes with a brightness control. Both are right about different palettes.</li>
    <li>Several say data and controls cannot be told apart, and that borders help the eye sort a panel.</li>
    <li>One points at the demo: small text has to be read quickly to learn what the big number means. The guide’s label rule is the fix.</li>
    <li>One asks whether the brightest marks are the important ones, since tick marks outshine the value in places. Plate 9 asks that of the guide’s own colours.</li>
    <li>Touch screens against physical controls, with the 2017 destroyer collision as the example: the case the rulebook already cites for always showing who has control.</li>
    <li>Praise is mostly for the four brightness levels and for fixing states, focus and contrast in the component library.</li>
    <li>One calls it a poor copy of LCARS.</li>
  </ul>
</section>

<section id="read">
  <h2>What was read, and how</h2>
  <dl class="src">
    <div><dt>Hacker News thread</dt><dd>All 66 comments, fetched directly.</dd></div>
    <div><dt>openbridge.no</dt><dd>All 26 pages, fetched directly. A thin site: the guideline itself lives in Figma and in code.</dd></div>
    <div><dt>Figma file OpenBridge 6.1</dt><dd>The page list, the palette page in full, and the header frames of three component pages. Read through the file’s own viewer without an account; its text is drawn on a canvas, so it was read from screen captures. Figma refused a headless browser, and that was not worked around.</dd></div>
    <div><dt>Figma files Application patterns and Alerts</dt><dd>Sampled: the top bar and navigation frames of the first, and of the second the first column in full (philosophy, priority, life cycle, flashing). The other seven case files were not opened.</dd></div>
    <div><dt>Their code repository</dt><dd>Cloned at the commit of 2026-12-04 and read as text: the component list, the tokens for all four palettes, and the documents on readouts, setpoints, the advice system, indicators, alerts and flashing.</dd></div>
    <div><dt>Their component gallery and demo</dt><dd>The index of 2930 entries read in full; about 25 components and the demo captured in day, dusk and night.</dd></div>
  </dl>
</section>

<section id="ours">
  <h2>Our side</h2>
  <ul>
    <li>The long form is the rulebook (draft v0.4) with the pattern catalog, kept inside the KSP panel’s repository. It has no repository or remote of its own. The app guide has both.</li>
    <li>The rulebook and the catalog were not changed. The guide changed on 2026-12-06: the mark for the view in use, “size and place follow use”, and the round-ends rule removed.</li>
    <li>The catalog is strong on lines, tables and time. For angles it has a polar plot and a wind barb, and nothing for a steered angle or for motion relative to a vehicle. The six new indicators are a first answer to that.</li>
    <li>The catalog already holds several of these pieces: a setpoint bug, a range bracket, honesty tags, a function strip, a direction glyph. Each plate’s “Ours today” line says what exists and what would be new.</li>
    <li>The BRIGHT and NIGHT levels in plate 8 are first guesses, not measured ones.</li>
  </ul>
</section>

<footer>What builds this page is in the folder source beside it. Captions paraphrase OpenBridge; only its own names for things are kept.</footer>
</main>
<script>
  // "Full size" shows a screen at its drawn width and lets it scroll sideways inside its own box
  document.querySelectorAll("figure .pill").forEach(function (b) {
    b.addEventListener("click", function () {
      var fig = b.closest("figure"), img = fig.querySelector("img"), on = fig.classList.toggle("full");
      img.style.width = on ? img.getAttribute("data-full") + "px" : "";
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.textContent = on ? "Fit width" : "Full size";
    });
  });
</script>
</body>
</html>
`;
writeFileSync(join(out, "index.html"), html);
console.log("../index.html", html.length, "bytes;", MOCKS.length, "plates");
