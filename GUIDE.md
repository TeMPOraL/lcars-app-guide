# LCARS app guide

How to build an app screen in the owner's LCARS style. Condensed from the rulebook and from what
was said and settled while building Tricorder and MD Viewer. Read this before designing a screen;
read `README.md` for where each rule comes from and how to change one.

Every rule carries its standing:

- **[SAID]** the owner's own words or decision, with the date. These are law.
- **[RULEBOOK]** adopted in `LCARS-RULEBOOK.md` (marked ADOPTED there).
- **[PROPOSED]** in the rulebook as PROPOSED: a strong default, not yet judged by the owner.
- **[PRACTICE]** what Tricorder or MD Viewer does and the owner has used without objecting.
  Not a decision. Say so when you lean on one.

When a rule and a real screen disagree, raise it and change the rule here. Do not quietly break
it in code.

---

## 1. What the style is

In the owner's words (2026-11-26): "function over form while still recognizably LCARS; basically
as much dark cockpit / industrial/nuclear control room UX guidelines that apply, at least
spiritually + every pixel (metaphorically, not strictly) serves a function, no decorative
bullshit, while still keeping it LCARS enough that it would blend in perfectly on the actual
show". And: "don't overindex on aerospace".

Five principles [RULEBOOK]:

1. **Function over form.** Decoration that carries no information is removed.
2. **The shape tells the truth.** A picture reads correctly at a glance, with no mental correction.
3. **Least effort for the critical.** What matters most is where it costs least to see and reach, and it never moves.
4. **Obviously LCARS.** The look is a constraint the first three work inside, not a coat of paint.
5. **Read at a glance, reward study.** Detail is welcome if it is quieter than what must be seen first.

---

## 2. The frame

**One C-shaped frame per screen, open to the right** [RULEBOOK L1]: top elbow and header bar,
the upright part down the left, bottom elbow and footer bar. Sections inside are separated by
rules and gaps. No boxes around items, no tiles, no closed frames.

**Build the header and footer as rails** [PRACTICE, JSON Viewer, 2026-12-05].
Start at the left elbow, carry its arm all the way across, and round the free right end once.
Slice that bar into the required readouts and controls with straight cuts at the frame gap.
Align the free ends. The last control can carry the cap. A filename can interrupt the fill
just before it. Set the filename in Antonio capitals and center the visible letters vertically. In the JSON viewer, the font size is two thirds of the rail height. Preserve the actual filename for file operations.

JSON viewer example (the equals signs indicate filled rail):

```text
//== JSON =  = POINTER /casts/0 =  PROFILE.JSON  =)
\\=== VIEW =  == PLOTS =  == SEARCH =  == LINKS =  == EDIT RULE =)
```

Match the POINTER label to JSON in size and weight. Choose labels to suit the screen.
On small displays shorten the elbow arm first and let a long pointer scroll within its segment.

**Each part of the frame has a job** [SAID 2026-11-26, PRACTICE]:

| Part | Job | Tricorder | MD Viewer |
|---|---|---|---|
| Top elbow's arm | What this screen is | THERMAL | the file's name |
| Header blocks | The facts that change how everything else is read | subject, facing, clock, link | heading being read, how far through |
| Upright part | Blocks that select or locate; each carries a state | 01 SCAN READY … 04 LOG STORED | one block per section of the document, as tall as the section is long |
| Footer | What needs saying, or the main controls | alert band, dark when nothing is wrong | one bar of four controls |

A frame block that says nothing is a fault. So is a heading that repeats what a lit control
already says: "put some useful info in there instead" [SAID 2026-11-26].

**Sizes**, in dp (CSS px on the phone). Two sets, taken from the approved KSP Ops panel and
scaled [PRACTICE; the owner used both]:

| | Sidebar | Header | Footer | Outer radius | Inner radius | Gap | Frame to content | Open edge | Bars to content |
|---|---|---|---|---|---|---|---|---|---|
| Inner display | 110 | 52 | 47 | 80 | 33 | 6 | 29 | 12 | 12 |
| Cover display | 77 | 36 | 40 | 56 | 23 | 4 | 14 | 12 | 8 |

Ready to copy: `tokens/lcars-tokens.css`, `tokens/Arrangement.kt`.

**The elbow**: a block with the outer radius on one corner and a black cut with the inner radius.
The outer radius is larger than the bar is high. Text in the arm is in the block's bottom right
corner. Draw the frame under the content, so the black cut never covers anything.

**The left frame "takes a lot"** [SAID 2026-11-26]. Where the screen is narrow, give the width to
the content:

- Tricorder, folded upright: the picture takes the full width and the sidebar begins under it.
  The line between them is "just [an] lcars bar and not a raw line plus some text"
  [SAID 2026-11-26]: a frame bar the sidebar's own elbow runs into.
- MD Viewer, folded upright: the upright part thins to an 18 dp rail, shown but not pressed
  [PRACTICE].
- A frame on the right may suit some screens; offer it as a setting [SAID 2026-11-26; built in neither app].

**Dividers and headings are frame bars**, not thin rules with floating text [SAID 2026-11-26].
Inside a panel, a heading is its words followed by a 3 px rule to the edge [RULEBOOK].

---

## 3. Colour

**A colour means one thing everywhere, or it is the one frame colour that means nothing**
[SAID 2026-11-26, after frame blocks coloured in turn for variety: "annoying rainbow with no
sense of semantic meaning"].

| Token | Hex | Means | Never |
|---|---|---|---|
| `steel` | `#8899CC` | The frame itself: elbows, bars, a block at rest. Nothing. | data |
| `tan` | `#FFCC99` | What is: measured values, the facts in the header, names in lists | |
| `orange` | `#FF9900` | Focus: the view in use, where the reader is, the current item, the main action | an alert |
| `sky` | `#99CCFF` | Asked for but not yet true: a command, a countdown, a prediction. In a document: a link | |
| `blue` | `#9999FF` | Fixed references and structure; controls and setup | |
| `lilac` | `#CC99CC` | Labels, units, column heads | |
| `yellow` | `#FFCC33` | CAUTION, and nothing else | a command, a highlight, code |
| `red` | `#FF5555` | WARNING, and nothing else | "delete", "error" in general |
| `dim` | `#8E7E8E` | Not there, not available, disabled | |
| `off` | `#2B2330` | Unlit segment, quiet band, body of a disabled control | |
| `hair` | `#3A2F3A` | Hairlines, grid | |
| `white` | `#F5ECE0` | A reference tick; marks on a picture are pure white with a dark halo | |
| black | `#000000` | Background; text on a lit frame block | |

- **No green for "fine"** [RULEBOOK C2]. When all is well nothing lights up.
- **Colour is never the only carrier** [PROPOSED C4]: pair it with a word, a shape, a position or a line style.
- **Do not import a colour-blind palette** [SAID 2026-11-26: "Drop the colour blind requirement"].
  People or series get a colour each; keep a second carrier (shape, letter) anyway.
- **Content keeps its information.** A picture uses its full dynamic range and the ramp that
  shows the most gradients; it is never flattened to fit the palette: that "deletes
  information" [SAID 2026-11-26].
- Where a second set of colours is unavoidable (syntax colours, several searches, several
  people), take them from outside yellow and red, and say in a comment that they are a second set.

**Frame brightness** [PRACTICE; names NIGHT and DAY are the owner's app's]:

- DAY: the colours as given, black text on blocks.
- NIGHT: a block is its colour mixed 86 % to black, then 55 % toward `off`; text on it is
  `#A596A5`. Steel becomes `#201D27`, tan `#282024`, orange `#281D1A`. The block in use keeps
  full orange in its text or tab. Data, alerts and controls do not go through this.
- Both apps start in NIGHT.

**A control that is available but not lit**: body is its colour mixed 72 % to black, label in
the colour (blue: `#2B2B47`). Lit: solid colour, black label. Disabled: `off` body, `dim` label.

---

## 4. Type

- **Antonio, capitals, for the frame, labels, values and headings** [RULEBOOK T1]. Weight 700
  for values and text on blocks, 600 for labels and small print. The font file and its licence
  are in `tokens/`. Its digits are all one width. It has no arrows or triangles.
- **Text on a frame block sits in the block's bottom right corner**, black on a lit block [RULEBOOK].
- **Labels** are lilac, above or left of the value. A shared unit goes into the label:
  `AMBIENT · °C` [RULEBOOK T2].
- **Sizes are for a normally sighted adult at arm's length** [SAID 2026-11-26: do not design
  around short sight]. On the phone: smallest text 17, labels 20, text on blocks 19 (cover) or
  24 (inner), the one value that matters 96 to 110, with the raw value beside it at half that.
- **Use dp, not sp**, in a drawn layout: it is computed from the screen and must not reflow with
  the system's font scale [PRACTICE].
- **Long text is the exception** [PRACTICE, MD Viewer]: running text is the system's sans in a
  warm white (`#E9E1D6`), mixed case, sized by the reader. Code is a monospace face with
  box-drawing characters. Headings stay Antonio capitals; code inside a heading keeps its letters.

---

## 5. Controls

**Round ends identify freestanding controls** [PROPOSED K7]. A readout is never secretly a
button. A control integrated into a frame rail follows the shape of the rail in section 2.

Shape rules, all [SAID 2026-11-26] after the owner marked up screenshots:

- **A pill is at least twice as long as it is high.** Where the room is narrow it gets **lower,
  not rounder**. No circles, no squat ovals: they "[break] with good LCARS aesthetic in trivial
  ways that are jarring and have no functional benefit".
- **Freestanding controls that only exist side by side are one bar cut into parts**, rounded
  at the two outer ends only. Each part stays clearly longer than high (at least 1.5 to 1).
- **A selector between views must not look like the on/off pills beside it.** A choice shows
  every option, the current one lit [PROPOSED K8].
- **Buttons stand on the bottom edge of their panel.** Never pushed up against a dividing bar.
- **"A little more consistency"**: equal sizes, one grid, aligned stacks or rows.
- **"Don't overindex on accessibility."** The rulebook's 10 mm touch target [PROPOSED K3] is a
  guide, not a floor: Tricorder's setup pills are 51 dp high, MD Viewer's footer 48 dp. Name
  the trade when you make it.

Other rules:

- **Controls embedded in the footer share the rail** [SAID 2026-12-05, JSON Viewer].
  Interior controls have square edges. Put the terminal curve on the free end of the whole rail.
- **The main action has one place in every posture** and is obvious enough to hit half-blind
  [SAID 2026-11-26]. In Tricorder: bottom right, and a hardware key does the same.
- **It appears only where it applies** [SAID 2026-11-26: "Scan tap is fine"], not on every page.
- **Disabled controls stay in place, shaded** [RULEBOOK K1]; say why in two or three words [PROPOSED K6].
- **A control acts when the finger lifts while still on it** [PROPOSED K3].
- **A row in a list that takes a press has a rounded cap at its left end**; the cap is lit
  orange for the current row [PRACTICE].
- **Label in the bottom right corner**, about 0.42 of the control's height.
- **A view changes only when the operator asks** [RULEBOOK L4], and the screen always says which
  view it is in.

---

## 6. Layout

**The Fold is used four ways and all must work** [SAID 2026-11-25/26], plus upside down
(`screenOrientation="fullUser"`):

| Posture | Window · dp | |
|---|---|---|
| Unfolded, on its side | 1161 × 1022 | inner display sizes |
| Unfolded, upright | 1046 × 1137 | inner display sizes |
| Folded, upright | 501 × 1145 | cover display sizes; one column |
| Folded, on its side | 1169 × 477 | cover display sizes; wide and very short |

- **One arrangement per posture, the same order of parts in each** [PRACTICE]. Compute it as
  pure geometry so it can be tested: nothing overlaps, nothing lies on the frame.
- **Places are fixed** [RULEBOOK L3]. A quantity is always in the same place and form.
- **Fold, unfold and turn must not lose the place or the state.** Handle the configuration
  change instead of restarting; keep position as "which item", not as pixels [PRACTICE].
- **Fewer words, a strict grid, aligned equal-size controls** [SAID 2026-11-26]. Dense text,
  text running into buttons, crowded pills and broken alignment are major faults; the owner's
  words for one such panel: "assembled in Powerpoint by a 5 year old".
- **Nothing covers the primary content** [SAID 2026-11-26], meaning panels and info overlays.
  **Marks on it are wanted**: the measured point, minimum and maximum, small print with their
  values: "dynamically-relevant info exactly where my eye is looking for it". Light marks with
  a dark halo, so they read on any colour.
- **A panel opens beside the content on a wide screen and under it on the narrow one**, and
  takes over a stated area; the primary content never makes way [PRACTICE].
- **Never show a processed value without the raw one next to it** where the processing is not
  yet trusted [SAID 2026-11-26]: raw less emphasised, final more.
- **Empty black is allowed.** A graphic takes the room its information is worth [RULEBOOK L9].

---

## 7. Words

- **Short, accurate, technical labels.** The owner's summary [SAID 2026-11-27]: "the problem are
  1) invented terms, and 2) good labels that mean something super specific that you never
  explained and is not apparent from the UI anywhere".
- **No invented names** in a label. If a thing has an established name, use it. A name you
  coined needs the owner's explicit yes before it goes on a screen.
- **No softened names**: "More than made-up terms I hate inaccurate terms that imply bullshit"
  [SAID 2026-11-27]. AMBIENT, not ROOM. RAW, not CAMERA READS.
- **No sentences as labels**; no explanatory text on the screen [RULEBOOK W2]. If it needs a
  caption, redesign it. The exact meaning of a specific label must be findable in the app.
- **One word per state, always the same word** [PROPOSED W3]: READY, MEASURING, STORED, NO LINK,
  NO MATCH.
- **Sound like the instrument, not like software** [RULEBOOK W1], as far as accuracy allows.
  Accuracy wins.

---

## 8. Alerts and honesty

- **Dark cockpit** [RULEBOOK A1]: when nothing is wrong, the alert place is dark and quiet.
- **Two levels** [RULEBOOK A2]: CAUTION (yellow: attention now, action soon) and WARNING (red:
  act now or it gets worse). ADVISORY (blue: awareness only) is proposed. The test: what is the
  honest answer to "what do I do, and by when?" If "nothing", it is not an alert.
- **An alert says what, how bad and when**, and stays rare [PROPOSED A4, A5]. Almost nothing flashes.
- **Stale data looks stale; an estimate is marked** (`≈`, EST) [RULEBOOK D1, D2].
- **Do not draw what is not there** [PROPOSED G3]: a missing thing is a dim word or a small
  outlined tag (NO FACE FOUND, PICTURE NOT FOUND), never a confident symbol or a hole.
- **A command and what is are shown apart** until they agree [PROPOSED K4]; an accepted command
  says so (COPY becomes COPIED).

---

## 9. Charts

From the Tricorder timeline [SAID 2026-11-26] and the rulebook:

- **A scale that stays put**: "jumping autoscaling is jarring and makes comparisons hard".
  Fixed start range; drag and pinch to change it [also RULEBOOK G1].
- **Comparison first**: several people on one plot, switched on and off, not one at a time.
- **Subtle hints over chrome**: arrows at the edge for data out of view; bolder lines where the day changes.
- **Label on the data, no legend** [RULEBOOK G2]. Bars are segmented, not smooth [RULEBOOK R2].
- **Time runs left to right**: measured solid, one orange line for now, predicted dashed in sky [PROPOSED T6].

---

## 10. How to work

- **Mock-up first for anything that changes how a screen looks** [SAID 2026-11-26]. Draw it
  with the real views or the real page at the four posture sizes, **look at the pictures
  yourself**, send them, and put it on the phone only after a yes.
- **Have a way to draw every posture on the PC** before the phone sees anything: Tricorder
  `ScreenRenderTest`, MD Viewer `npm run shots`.
- **Send pictures as PNG files**; the owner often reads on the phone.
- **Name a limit you import** [SAID 2026-11-26]: a rule from a skill, a validator or general
  practice that costs the owner something gets named with its cost, not silently applied.
- **One place for the style** in each app: no other file names a colour or a frame size
  (`ui/Lcars.kt` + `ui/Arrangement.kt`; `styles/1-tokens.css`).
- **Readable, structured code** [SAID 2026-11-26]: small named units, one job each, a README
  section on how the code is organised.
- **A local tool works offline and asks for no network permission** [SAID 2026-11-30].
- **Judge size and density on the real screen** [RULEBOOK L8].

Faults that cost a round each, so check for them:

| Fault | Where it bit |
|---|---|
| Frame blocks coloured for variety | Tricorder day frame |
| Round or squat buttons from a fixed touch height | Tricorder setup, ambient setter |
| A raw line with floating text as a divider | Tricorder folded upright |
| Text overlapping buttons; no common grid | Tricorder first mock-ups |
| A mock-up nobody looked at before the owner did | Tricorder first mock-ups |
| A network permission nobody asked for | MD Viewer 0.1.0 |
| The frame's black cut drawn over the content | MD Viewer |
| A colour variable inside a text mark's style; two marks on the same text | MD Viewer, older WebView |
| First key press lost until the screen is touched; keys ignored while the on-screen keyboard composes a word | MD Viewer |

---

## 11. Before showing a screen

1. All four postures drawn, and looked at.
2. Every frame block says something; no heading repeats a lit control.
3. Every colour on the screen is in the table of section 3 with that meaning. No yellow or red outside caution and warning. No green.
4. Trace each rail from its elbow to its free end. Interior cuts are square and evenly spaced.
   The rounded cap belongs at the outer tip. Freestanding control groups share rounded outer ends.
   Each pill is at least twice as long as it is high.
5. Controls in a group are the same size and on one grid; none pushed against a bar.
6. Every label is a short accurate term, none invented, none softened, none a sentence.
7. Nothing covers the primary content except marks that belong on it.
8. The main action is where it is in every other posture.
9. With nothing wrong, nothing is lit that does not need to be.
10. Any limit you imported is named in the report, with what it costs.
