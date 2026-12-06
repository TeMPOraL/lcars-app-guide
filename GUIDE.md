# LCARS app guide

How to build an app screen in the owner's LCARS style, condensed from the rulebook and from what
was said and settled while building Tricorder and MD Viewer. Read it before designing a screen;
`README.md` says where the rules come from and how to change one. What holds only on one device or
platform is in `PLATFORMS.md`.

**Rule 0: this guide does not grow.** It stays within 230 lines. A change rewrites or deletes the
rule it concerns; a correction, an example or a quotation is never appended. A new rule is paid
for by a cut elsewhere.

Standing of a rule: **[S]** the owner said so, which is law · **[R]** marked ADOPTED in
`LCARS-RULEBOOK.md` · **[P]** marked PROPOSED there, a strong default the owner has not judged ·
**[U]** used in an app (Tricorder, MD Viewer, JSON Viewer) without objection, not a decision: say
so when you lean on one. A code after the letter (L1, C2) is the rulebook's rule. When a rule and a real screen
disagree, raise it and change the rule here; do not quietly break it in code.

## 1. The style

In the owner's words: "function over form while still recognizably LCARS; basically as much
dark cockpit / industrial/nuclear control room UX guidelines that apply, at least spiritually +
every pixel (metaphorically, not strictly) serves a function, no decorative bullshit, while still
keeping it LCARS enough that it would blend in perfectly on the actual show". And: "don't
overindex on aerospace".

Five principles [R]:

1. **Function over form.** Decoration that carries no information is removed.
2. **The shape tells the truth.** A picture reads correctly at a glance, with no mental correction.
3. **Least effort for the critical.** What matters most is where it costs least to see and reach, and it never moves.
4. **Obviously LCARS.** The look is a constraint the first three work inside, not a coat of paint.
5. **Read at a glance, reward study.** Detail is welcome if it is quieter than what must be seen first.

## 2. The frame

- **One C-shaped frame per screen, open to the right** [R L1]: top elbow and header bar, the
  upright part down the left, bottom elbow and footer bar. Inside it, sections are separated by
  rules and gaps: no boxes around items, no tiles, no closed frames.
- **The header and the footer are rails** [U, JSON Viewer]. Start at the left elbow, carry its
  arm all the way across, and round the free right end once. Slice that bar into the readouts
  and controls it needs with straight, evenly spaced cuts at the frame gap, and align the free
  ends. The last control can carry the cap. Labels in a rail match in size and weight (POINTER as
  JSON) and are chosen to suit the screen. On a small display, shorten the elbow arm first and
  let a long readout (the pointer) scroll within its segment.
- **A filename in a rail** can interrupt the fill just before the cap: Antonio capitals, the
  visible letters centred vertically, in JSON Viewer at two thirds of the rail's height. Keep the
  actual filename for file operations. In this example `=` is filled rail:

```text
//== JSON =  = POINTER /casts/0 =  PROFILE.JSON  =)
\\=== VIEW =  == PLOTS =  == SEARCH =  == LINKS =  == EDIT RULE =)
```

- **Every part has a job** [S, U]. A block that says nothing is a fault.

| Part | Job | Tricorder | MD Viewer |
|---|---|---|---|
| Top elbow's arm | What this screen is | THERMAL | the file's name |
| Header blocks | The facts that change how everything else is read | subject, facing, clock, link | heading being read, how far through |
| Upright part | Blocks that select or locate; each carries a state | 01 SCAN READY … 04 LOG STORED | one block per section of the document, as tall as the section is long |
| Footer | What needs saying, or the main controls | alert band, dark when nothing is wrong | one bar of four controls |

- **A heading does not repeat what a lit control already says**; it carries useful information [S].
- **A block that selects a view keeps the frame colour** [S]. It takes a colour only for an
  alert; unavailable, it is shaded like any disabled control. The view in use has an orange bar
  beside its block: one gap to the block's right, as tall as the block, full orange in DAY and
  NIGHT. Its width is with the frame sizes.
- **Frame sizes** come as one set per display, in `PLATFORMS.md`.
- **The elbow** is a block with the outer radius on one corner and a black cut with the inner
  radius; the outer radius is larger than the bar is high. Draw the frame under the content, so
  the cut never covers anything.
- **The left frame takes a lot of width; where the screen is narrow, the content gets it** [S].
  A frame on the right may suit some screens: offer it as a setting [S]; built in neither app.
- **Dividers and headings are frame bars**, never a thin rule with floating text [S]. Inside a
  panel, a heading is its words followed by a 3 px rule to the edge [R].

## 3. Colour

**A colour means one thing everywhere, or it is the one frame colour that means nothing** [S];
frame blocks are never coloured for variety. Every colour on a screen is in this table, with that
meaning.

| Token | Hex | Means | Never |
|---|---|---|---|
| `steel` | `#8899CC` | The frame itself: elbows, bars, blocks. Nothing. | data |
| `tan` | `#FFCC99` | What is: measured values, the facts in the header, names in lists | |
| `orange` | `#FF9900` | Focus: the bar beside the view in use, where the reader is, the current item, the main action | an alert |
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

- **No green.** Not for "fine" either [R C2]: when all is well, nothing lights up.
- **Colour is never the only carrier** [P C4]: pair it with a word, a shape, a position or a line style.
- **No colour-blind requirement and no colour-blind palette** [S]. People or series get a colour
  each, with a second carrier (shape, letter) anyway.
- **A second set of colours**, where unavoidable (syntax colours, several searches, several
  people), comes from outside yellow and red, and a comment says that it is a second set.
- **Content keeps its information** [S]: a picture uses its full dynamic range and the ramp that
  shows the most gradients; it is never flattened to fit the palette.
- **Frame brightness** [U; DAY and NIGHT are the names in the owner's apps]. DAY: the colours as
  given, black text on blocks. NIGHT, in which both apps start: a block is its colour mixed 86 %
  to black, then 55 % toward `off` (steel `#201D27`, tan `#282024`, orange `#281D1A`), and its
  text is `#A596A5`. Data, alerts, controls and the bar beside the view in use do not go through
  this.
- **A control**: available but not lit, a body of its colour mixed 72 % to black with the label
  in the colour (blue: `#2B2B47`); lit, the solid colour with a black label; disabled, an `off`
  body with a `dim` label.

## 4. Type

- **Antonio, capitals, for the frame, labels, values and headings** [R T1]: weight 700 for values
  and text on blocks, 600 for labels and small print. The font file and its licence are in
  `tokens/`. Its digits are all one width. It has no arrows or triangles.
- **Text on a frame block sits in its bottom right corner**, black on a lit block [R]. A
  control's label sits there too, at about 0.42 of the control's height.
- **Labels are lilac, above or left of the value**, and carry a shared unit: `AMBIENT · °C` [R T2].
- **Sizes are for a normally sighted adult at arm's length**, not for short sight [S]. The
  numbers are per device.
- **Long text is the exception** [U, MD Viewer]: the system's sans in a warm white (`#E9E1D6`),
  mixed case, sized by the reader; code in a monospace face with box-drawing characters.
  Headings stay Antonio capitals; code inside a heading keeps its letters.

## 5. Controls

- **Round ends identify freestanding controls** [P K7]. A readout is never secretly a button. A
  control in a frame rail follows the shape of the rail (section 2).
- **Controls embedded in the footer share the rail** [S, JSON Viewer]: interior controls have
  square edges, and the terminal curve is on the free end of the whole rail.
- **A pill is at least twice as long as it is high** [S]. Where the room is narrow it gets lower,
  not rounder: no circles, no squat ovals, which jar and bring no functional gain.
- **Freestanding controls that only exist side by side are one bar cut into parts** [S],
  rounded at the two outer ends only, each part at least 1.5 times as long as high.
- **A selector between views does not look like the on/off pills beside it** [S]. A choice shows
  every option, the current one lit [P K8].
- **Buttons stand on the bottom edge of their panel**, never against a dividing bar; a group has
  equal sizes on one grid, in aligned stacks or rows [S].
- **Do not overindex on accessibility** [S]: the rulebook's 10 mm touch target [P K3] is a guide,
  not a floor. Name the trade when you make it.
- **The main action has one place in every posture**, obvious enough to hit half-blind, and
  appears only where it applies, not on every page [S]. In Tricorder: bottom right, and a
  hardware key does the same.
- **A disabled control stays in place, shaded** [R K1], and says why in two or three words [P K6].
- **A control acts when the finger lifts while still on it** [P K3].
- **A list row that takes a press has a rounded cap at its left end**, lit orange for the current row [U].
- **A view changes only when the operator asks** [R L4], and the screen always says which view it is in.

## 6. Layout

Postures and window sizes are per device, in `PLATFORMS.md`.

- **One arrangement per posture, the same order of parts in each** [U], computed as pure geometry
  so it can be tested: nothing overlaps, nothing lies on the frame.
- **Places are fixed** [R L3]: a quantity is always in the same place and form.
- **A change of posture keeps the place and the state** [U]: keep position as "which item", not
  as pixels.
- **Fewer words, a strict grid** [S]. Dense text, text running into buttons, crowded pills and
  broken alignment are major faults.
- **Nothing covers the primary content** [S]: no panels, no info overlays. Marks on it are wanted,
  information that changes shown where the eye looks for it: the measured point, minimum and
  maximum, their values in small print; light with a dark halo, so they read on any colour.
- **A panel opens beside the content on a wide screen and under it on a narrow one** [U], in a
  stated area; the primary content never makes way.
- **A processed value that is not yet trusted has the raw one next to it** [S], the raw less
  emphasised, the final more.
- **Size and place follow use** [S]. A value is as large as its reading distance and urgency
  need, and stands with the thing it describes. No number enlarged to give the screen a
  centrepiece; no row of evenly spaced big numbers. Empty black is allowed [R L9].

## 7. Words

- **Short, accurate, technical labels** [S]. The two faults: invented terms, and good labels
  whose very specific meaning is explained nowhere and is not apparent from the screen.
- **No invented name.** An established name where one exists; a coined one needs the owner's
  explicit yes before it goes on a screen.
- **No softened name** [S]: an inaccurate term is worse than a made-up one. AMBIENT, not ROOM;
  RAW, not CAMERA READS.
- **No sentences as labels, no explanatory text on the screen** [R W2]: if it needs a caption,
  redesign it. The exact meaning of a specific label must be findable in the app.
- **One word per state, always the same word** [P W3]: READY, MEASURING, STORED, NO LINK, NO MATCH.
- **Sound like the instrument, not like software** [R W1], as far as accuracy allows; accuracy wins.

## 8. Alerts and honesty

- **Dark cockpit** [R A1]: when nothing is wrong, the alert place is dark and quiet.
- **Two levels** [R A2]: CAUTION (yellow: attention now, action soon) and WARNING (red: act now or
  it gets worse); ADVISORY (blue: awareness only) is proposed. If the honest answer to "what do I
  do, and by when?" is "nothing", it is not an alert.
- **An alert says what, how bad and when, and stays rare** [P A4, A5]. Almost nothing flashes.
- **Stale data looks stale; an estimate is marked** (`≈`, EST) [R D1, D2].
- **Do not draw what is not there** [P G3]: a missing thing is a dim word or a small outlined tag
  (NO FACE FOUND, PICTURE NOT FOUND), never a confident symbol or a hole.
- **A command and what is are shown apart until they agree** [P K4]; an accepted command says so
  (COPY becomes COPIED).

## 9. Charts

From the owner's review of Tricorder's timeline [S] and from the rulebook:

- **A scale that stays put** [also R G1]: a fixed start range, changed by drag and pinch. Jumping
  autoscaling jars and makes comparison hard.
- **Comparison first**: several people on one plot, switched on and off, not one at a time.
- **Subtle hints over chrome**: arrows at the edge for data out of view, bolder lines where the day changes.
- **Label on the data, no legend** [R G2]. Bars are segmented, not smooth [R R2].
- **Time runs left to right** [P T6]: measured solid, one orange line for now, predicted dashed in sky.

## 10. How to work

- **Mock-up first for anything that changes how a screen looks** [S]: draw it with the real
  views or the real page at every posture size, look at the pictures yourself, send them, and
  put it on the device only after a yes.
- **Have a way to draw every posture on the PC** before the device sees anything: Tricorder
  `ScreenRenderTest`, MD Viewer `npm run shots`.
- **Send pictures as PNG files**; the owner often reads on the phone.
- **Before showing a screen, check it against every rule here.**
- **Name a limit you import** [S]: a rule from a skill, a validator or general practice that
  costs the owner something is named in the report with its cost, not silently applied.
- **One place for the style in each app**: no other file names a colour or a frame size.
- **Readable, structured code** [S]: small named units, one job each, a README section on how the
  code is organised.
- **A local tool works offline and asks for no network permission** [S].
- **Judge size and density on the real screen** [R L8].
