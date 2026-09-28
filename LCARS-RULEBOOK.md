# LCARS operational display rulebook

A design language for working displays that look like they belong on the show and that you can actually fly by. It was worked out on the KSP Ops panel (`static/ops.js`) and is meant to carry over to other displays, starting with Home Assistant.

**Status: draft v0.3 (2026-09-28).** Illustrated examples: `docs/rulebook-plates.html` (published at https://claude.ai/artifact/X5QejuZ7LcpqMFkrjV4pEM). Rules will change as they are tried on real screens. Each rule is marked:

- **[ADOPTED]** — decided by the user, or proven on the Ops panel and approved.
- **[PROPOSED]** — drawn from the sources below or from Claude's judgement, not yet judged against a real example. Treat as a strong default, not law.
- **[OPEN]** — a known question with no answer yet.

Each rule has a statement, a reason (**Why**), and where it shows up (**Seen in**). When a rule and a real case disagree, fix the rule here, don't quietly break it in code.

---

## Glossary [ADOPTED 2026-09-28]

Terms as aviation and control-room practice use them (from memory of 14 CFR 25.1322 / AC 25.1322-1, ISA-18.2 and NUREG-0700; check before citing).

- **Warning** (red): a condition that needs the operator's attention *and action now*. Delay makes things worse or unrecoverable. *Examples:* terrain impact in under 30 s; smoke detected.
- **Caution** (yellow): needs attention now, action *soon*. There is time to think, check and plan. *Examples:* ΔV short of the planned burn; battery below reserve with a peak tariff coming.
- **Advisory** (blue here): awareness only. It may need action later, or none. *Example:* temperature close to the dew point.
- **Status or memo** (no alert colour): plain information about a normal but notable configuration. *Examples:* T-COMP ×4; HVAC idle.
- The test for any alert: *what is the honest answer to "what do I do, and by when?"* If the answer is "nothing", it isn't an alert (ISA-18.2: every alarm needs a defined operator response). The response doesn't always have to be written down, but the question must have an honest answer. The time available sets the level, not how bad the underlying event sounds.
- Apply the levels honestly, not by how important a topic feels. Updates are a good test case, because vendors and parts of the industry push "every update, especially every security update, apply NOW". Don't inherit that urgency: an update is also a nuisance and an operational risk of its own. A pending update is status. A security update rises to advisory or caution only as far as the flaw actually affects this system. A WARNING is justified only when the vulnerability is known to be actively exploited *and* the risk is real in this context (for example, the affected service is exposed). A grid outage with the battery taking over is a caution; it becomes a warning only when the runtime left is too short to act.
- **Nominal:** engineering usage, "as designed, as planned": every value within its expected range, and nothing needs attention. It does not mean "minimal". **Off-nominal** means any deviation from plan, alarmed or not.
- **Critical values (critical readouts):** the values the operator must monitor to stay safe or make the current decision, such as altitude, vertical speed and time to impact during descent, or state of charge and grid status for a house on battery. They depend on the phase of operation. They get the glance layer and the best position (L2), whether or not anything is wrong. (Some alarm systems use CRITICAL as an alarm level; this rulebook doesn't, to avoid the double meaning.)

---

## 0. The principles

Every rule below serves one or more of these. If a rule ever works against them, the principle wins. Principles 1–4 are adopted; principle 5 is the user's stated direction, still being worked into rules.

1. **Function over form.** Every pixel has a job. Decoration that carries no data is removed, however pretty. (Tufte: maximise data ink, remove chart junk.)
2. **The shape tells the truth.** A picture must encode the data so that it reads correctly at a glance, with no mental correction. A shallow dip looks shallow; a calm day looks calm.
3. **Least effort for the critical.** The most important real-time information goes where it costs the least eye and head movement, and the operator never has to search for it.
4. **Obviously LCARS.** It must look like it could be on screen in the show, with no out-of-universe wording. The canon look is a constraint that the first three principles work inside, not a veneer on top.
5. **Read at a glance, reward study.** A display works at two distances. At a glance, the critical values and any alert read instantly (aviation and industrial practice). On study, the same display yields detail: context, history, limits, relationships (Tufte's "micro/macro" reading, where the eye moves freely between the whole and the detail). Detail is welcome as long as it is *quieter* than the glance layer and never masks a critical value or alert. See the salience layers in section 4b.

---

## 1. Frame and layout

**L1 [ADOPTED] C-shaped frames, never closed boxes.** A screen is held by one C-shaped frame (sidebar with elbows at top and bottom). Sections inside it are separated by header rules and gaps, not by boxes drawn around each item. Insets may have a frame, but it stays open on one side.
*Why:* canon look; closed boxes around every value are the most "not LCARS" thing a screen can do, and they add ink without data.
*Seen in:* Ops panel frame; the Garmin-to-LCARS mockups removed every tile border.

**L1a [PROPOSED] Two frame weights.** Thick chrome (sidebar, elbows, header bars) structures the screen. Thin-line frames (1–3 px, rounded, open or bracket-shaped) group detail inside a section: an inset, a set of traces, a map. Thin frames never replace the chrome, and chrome is never used for small groupings.
*Why:* canon does exactly this. The TNG/DS9 medical panel holds each waveform in a thin bracketed tray; the transporter and engineering panels put maps in small thin-line sub-frames inside the thick frame.

**L2 [ADOPTED] Critical data at the operator's natural eye line.** Rank sections by how often and how urgently they are read, and place them by physical sight lines, not by screen order. Know where the display sits relative to the operator and the other screens.
*Why:* principle 3; eye travel costs time and attention.
*Seen in:* the portrait monitor sits left of the game screen, so FLIGHT sits at the game screen's eye line (portrait y ≈ 1294 of 2560).

**L3 [ADOPTED] Places are fixed.** A given quantity always appears in the same place, in the same form. The operator learns the layout once and then reads it by position, without searching.
*Why:* spatial memory is fast and survives stress; moving data forces a search. This matches the aviation rule that the core flight instruments keep a fixed arrangement.

**L4 [ADOPTED] A section may change its function only when the operator asks.** A panel may host more than one view (for example, the orbit view and a future transfer-planning view). Switching happens only on an explicit operator action, never automatically.
- Exception: the display may switch on its own only when the two views cannot both be relevant in any situation (for example, the orbit view shows ON SURFACE when landed).
- While a non-default view is showing, the section header says which view it is (mode annunciation, see L5).
*Why:* automatic mode changes that the operator did not notice are a classic cause of accidents in aviation and at sea (see Case studies). Two views that can both be relevant must never fight over one screen area on their own.

**L5 [PROPOSED] Always show the mode.** Any section that can be in more than one state or view names its current state in its header or sidebar block, in words, all the time. It doesn't rely on the operator remembering what they pressed.
*Why:* mode confusion; aviation shows autopilot modes permanently for this reason (the flight mode annunciator).
*Seen in:* sidebar blocks carry section status (NOMINAL, NODE SET, T-COMP).

**L6 [ADOPTED] Insets (picture-in-picture) are allowed within their parent's subject.** A section may open an inset automatically when a condition in its own data makes it necessary, provided that:
- the inset shows a closer or different view of the *same subject* as the parent section;
- it only covers part of the parent that has nothing important in it at that moment, and anything it hides is shown in the inset instead;
- it appears and goes away on a clear, documented condition, always the same one;
- the parent's own view stays in its place and form.
*Why:* an inset adds detail the main view can't show at its scale, without taking the view away. It respects L3 in spirit: nothing the operator relies on moves.
*Seen in:* the atmospheric-pass inset. It appears when a periapsis dips into the atmosphere and the main view is too coarse to show it. While it shows, the main view's ATM IN/OUT labels are suppressed, because the inset table carries them.
*Form [PROPOSED]:* an inset uses a thin-line sub-frame (L1a), open on at least one side, and may carry one large key number as its caption, as canon sub-panels do (the small star maps with a big number under them). Its position should avoid the data it would cover; a fixed corner is acceptable only if the parent's data can never be there.

**L7 [ADOPTED] Show the relevant part, not everything.** Zoom plots to the part that matters now. Don't draw the whole object when only a small part carries information.
*Why:* a whole-planet orbit view spends all its pixels on the planet and none on the trajectory.
*Seen in:* orbit close-up; post-burn arc drawn through the next periapsis only.

**L8 [ADOPTED] Judge scale on the real screen.** Sizes, weights and densities are judged at the real viewing distance on the real hardware, not in a preview window.
*Why:* big elements that look right in a preview feel oversized on a 27" portrait monitor at arm's length.

**L9 [ADOPTED] A graphic earns its area.** The space an element takes should be proportional to the information it carries, not to the box it was given. A symbol that carries one number (a direction) should be about the size of that number, not a large, mostly empty drawing.
- Labels and values sit outside a glyph when their length can vary, so a long value never has to squeeze inside a shape.
*Why:* the user's verdict on the weather mockup: a large wind rose was 90% empty space for one direction and one speed.

---

## 2. Colour

**C1 [ADOPTED] Black background.** The screen background is black.
*Why:* canon LCARS. It also suits a display that sits beside another bright screen in a dim room.
*Note:* industrial guidance (ISA-101) uses light grey instead. See C2 for why the *principle* behind that choice still applies here.

**C2 [PROPOSED] Salience budget: normal is quiet, abnormal is loud.** Brightness and saturation are spent on what needs attention. Normal, expected values use the calm pastel palette. Saturated yellow and red mean caution and warning and nothing else. Green is not used to say "OK": in normal state nothing needs to light up at all.
*Why:* this is the idea behind "grey everywhere" in the high-performance HMI tradition. Operators could not see abnormal states when every normal state was also brightly coloured (the "Christmas tree" screens of older control systems). Grey there is the quiet colour for normal state against a light background; on a black LCARS screen, the quiet pastels play that role.
*Seen in:* the alert band reads NOMINAL in dim grey when nothing is wrong; section blocks only turn yellow or red on caution or warning.

**C3 [ADOPTED] The colour of a trajectory or value says whose it is.**

| Colour | Token | Meaning |
|---|---|---|
| Tan `#FFCC99` | `tan` | Current / measured state: the current trajectory, current values |
| Orange `#FF9900` | `orange` | Current state that is in a notable regime (the part of the current trajectory inside the atmosphere); section titles |
| Sky `#99CCFF` | `sky` | Planned or predicted: post-burn orbit, forecast values |
| Blue `#9999FF` | `blue` | Fixed references: atmosphere top, circular-orbit speed, scale frames |
| Lilac `#CC99CC` | `lilac` | Labels and scales |
| Yellow `#FFCC33` | `yellow` | Caution (the burn still uses it on the Ops panel until C7 is applied) |
| Red `#FF5555` | `red` | Warning; impact |
| Gold `#F0B030` | `gold` | Illumination: sun direction, day/night, terminator [PROPOSED; already used on the panel] |
| Grey `#6E5E6E` | `dim` | Disabled, no data, not applicable |
| Dark `#2B2330` | `off` | Unlit segments, empty bar background |

The full palette, including frame-only and unused colours, is in Appendix A.

A new element takes the colour of the thing it belongs to. If it belongs to the current trajectory, it's tan, even when it's a marker on a sky-coloured plot.
*Why:* the user caught a PE diamond on the current path drawn in the post-burn colour. One colour meaning one thing everywhere lets the eye sort data without reading labels. This is the same idea as aviation's white (current) versus magenta (commanded or planned).

**C4 [PROPOSED] Colour is never the only carrier.** Anything conveyed by colour is also conveyed by shape, position, line style or a word.
*Why:* colour vision varies and lighting changes; aviation guidance requires redundant coding for critical information.
*Seen in:* post-burn path is sky *and* dashed; caution band is yellow *and* reads CAUTION.

**C5 [OPEN] Day and night palettes.** A wall display in a bedroom or hallway at night may need a dimmed palette, as ship bridges use day, dusk and night modes. Not needed for the KSP panel.

**C5a [ADOPTED] Rest quiet, wake on attention.** A display that is mostly glanced at rests in a quiet treatment: dark or muted frame, readouts fully legible (plate 1b, row D). When the operator approaches or operates it, it wakes to the full LCARS treatment. An alert brightens the alert elements whatever the state. The glance readouts must stay readable at rest, since at rest they are the whole point of the display.
*Open:* which full treatment to wake to, canon-bright A or muted B (plate 1b). The user worries A may be too tiring for a display looked at for long, and will play-test both on the KSP panel.

**C6 [PROPOSED] Frame colours group; data colours mean.** The chrome (sidebar blocks, header bars, elbows, buttons) uses the pastel palette for grouping and rhythm only: neighbouring blocks differ so the eye can separate them, and a family of related controls shares a colour. Chrome colours carry no data meaning, so a blue sidebar block does *not* mean "fixed reference". The one exception: a chrome block may take the caution or warning colour to show that its section has an active alert (A2).
*Why:* in every canon example the block colours follow grouping and visual rhythm, not a legend (the engineering rendering alternates yellow, blue and cream rows; the runabout buttons come in colour families). Data colours (C3) apply only to data marks: lines, markers, values, bars.
*Open detail:* canon also turns whole panels red during red alert. A whole-screen shift for a WARNING could be a canon-faithful escalation, if it stays rare (A5).

**C7 [ADOPTED] Commanded actions get their own colour, not the caution colour.** A burn (node marker, burn arc, burn countdown) must not be yellow, because yellow means caution (C2). *Hue [OPEN]:* to be chosen on the real monitor (L8). Candidates:
- peach `#FF8866`: already in the palette and unused, but close to the orange of the in-atmosphere trajectory;
- rose `#FF88BB`: echoes aviation's magenta for commanded targets; needs checking against red and lilac;
- violet `#AA88FF`: clearly separate from the warm colours; needs checking against blue and lilac.

---

## 3. Typography and numbers

**T1 [ADOPTED] Antonio, uppercase, tabular figures.** Condensed LCARS typeface; digits in fixed-width form so values don't jiggle as they change.

**T2 [ADOPTED] Shared units go in the label.** Write "MAX q · KPA" over a column of bare numbers, using the `LABEL · UNIT` form.
*Why:* frees width for the numbers (large values no longer overflow) and removes repeated ink.
*Seen in:* the pass table; the tape headers ("ALTITUDE · KM").
*Scope [ADOPTED]:* when several numbers share a unit (a table, a column, a set of rows), the unit moves to the header or label. Otherwise a small unit after the value is the ideal form, especially where related readouts with *different* units are grouped together (for example BURN: ΔV 405.2 M/S, time 325.9 S). The Ops panel readouts are the reference for this.

**T3 [ADOPTED] Don't show digits that can't be read.** Numbers that change faster than about twice a second blur into noise. Either update the text at about 2 Hz or show the quantity as a graphic (tape, bar, trend) and keep the number slow.
*Why:* 50 Hz text updates were unreadable on the real panel.

**T4 [PROPOSED] Precision matches meaning.** Show as many digits as the operator can act on, not as many as the data has. Precision may change with magnitude (for example, one decimal under 100, none above).

**T5 [ADOPTED] Countdowns use T- and T+.** Times to an event are T-MM:SS; times since, T+MM:SS.

---

## 4. Choosing a representation

**R1 [ADOPTED] Pick the representation for the task, then keep it.** There is no single right form. Choose the form that best answers the operator's question for that quantity, and once chosen, use the same form for the same kind of quantity everywhere.
*Why:* the user's correction: tapes suit a spacecraft's fast-changing flight values, but they aren't the answer to everything. Consistency comes from "same kind of quantity, same form", not from "one form for everything".

Starting guide (a default, not a law):

| Question the operator asks | Default form |
|---|---|
| What is it now, and which way is it moving fast? (altitude, speed, vertical speed) | Moving tape with a trend marker and value bugs |
| How full is it, and how much is left? (fuel, battery charge) | Segmented bar with limit ticks |
| How far is it from a limit? (temperature, voltage) | Bar or scale with the limit marked, value marked |
| Where is it pointing, relative to fixed directions? (wind on a house) | Compass rose, fixed to north |
| Where is it pointing relative to me, while I turn? (ship heading) | Heading tape |
| How has it changed over time? (pressure, prices) | Trend line on a fixed scale (see G1) |
| When will something happen? | Countdown number, and a mark on the relevant plot |
| Rarely changing value | Plain number |

*Note:* the first weather mockup used a heading tape for wind. For a house, which never turns, a north-up rose is the better fit; the rose just needs to show calm honestly (see G3).

**R2 [ADOPTED] Segmented bars are the house bar style.** Bars are drawn as segments, not as smooth fills. Limits and reference values are ticks or triangles on the bar.
*Why:* canon look; the segments give a built-in scale. The user likes them.

**R3 [PROPOSED] Mark ranges and targets on the scale, don't colour the whole scale.** Threshold zones are shown as ticks or brackets. The bar itself only changes colour when the value is actually in the caution or warning zone. Avoid permanent red/yellow/green strips under a normal value.
*Why:* C2 salience budget. A permanently coloured scale shouts even when all is well.
*Canon form:* the medical panel's level bars light green, then yellow, then red along their length. The zone colour appears only on *lit* segments, so the bar turns red only when the value actually reaches the red zone. Use this form when zones matter; unlit segments stay dark.

**R4 [PROPOSED] Canon tape and bar detail is encouraged when it carries data.** Range brackets, top and bottom triangle bugs, and bracketed groups are all part of the canon vocabulary. Use them freely when each one carries a value or a limit.
*Why:* the user's note; much of this vocabulary likely came to LCARS from real instruments, and it's data-dense.

**R5 [ADOPTED] Prefer a value in context over a bare value.** Where the operator judges a value against something (a limit, a normal range, a target, yesterday), show the value *on* a scale with that something marked, not a number alone. This is the industrial "analog indicator" idea: position against limits is read faster and more reliably than a number the operator must compare in their head.
*Why:* user's agreement with the high-performance HMI principle; also principle 5.

---

## 4b. Readout vocabulary [PROPOSED, to iterate]

A ladder of readout forms, from least to most context. Pick the lowest rung that answers the operator's question (R1), then add rungs only when they carry data.

| Rung | Form | Answers | Canon or source |
|---|---|---|---|
| 1 | **Plain value**, small unit after (T2) | What is it? | Everywhere |
| 2 | **Value + state word** (NOMINAL, STOP, CISZA) | Is it doing something? | Sidebar status words |
| 3 | **Limit bar:** segmented bar with limit ticks and zone colour on lit segments only (R3) | Is it near a limit? | Medical panel bars; ISA-101 analog indicator |
| 4 | **Range bar:** value marker plus brackets for normal range, and optionally today's min/max span | Is it normal for now? How much has it moved? | Canon range brackets; weather hi/lo |
| 5 | **Target bar:** measured bar plus a target or setpoint bug, over quiet range bands (a *bullet graph*) | How far from what I want? | Stephen Few's bullet graph; climate setpoints, ΔV vs node |
| 6 | **Deviation bar:** bar growing from a centre zero | Which way, how much off? | Battery current ±; attitude error |
| 7 | **Relationship scale:** two or more values on one scale, with the gap between them drawn (G4) | How close are these to each other? | Temperature vs dew point; current vs post-burn PE |
| 8 | **Trend strip (sparkline)** on a fixed scale (G1), with the current point marked and, optionally, the min and max | Where is it heading? Has it been steady? | Tufte's sparklines; barometer |
| 9 | **Moving tape** with value bugs and a rate marker | Fast-changing value where rate matters | Ops FLIGHT tapes; aviation speed and altitude tapes |
| 10 | **Small multiples:** many channels drawn identically on the same scale, side by side | Which one is different? | Transporter bars; per-room temperatures; per-cell battery voltages |
| 11 | **Dot matrix / status dots** | Which of many on/off states are set? | DS9 dot matrix; engineering table dots |

**Salience layers.** Every element belongs to one of three layers, and each layer is visibly quieter than the one above it:
1. *Glance layer:* the critical value (large, bright) and any caution or warning colour.
2. *Context layer:* bars, brackets, bugs, the current trace. Medium weight, palette colours.
3. *Study layer:* ticks, scales, history, fine labels, secondary values. Small, dim (`dim`, `lilac`, `off`).

An element may only move up a layer when its state becomes abnormal (C2). Detail in the study layer is how a screen gets dense without getting noisy.

*Open questions:* when to combine rungs (a range bar *with* a trend strip?), how many rungs a single readout may carry before it stops reading at a glance, and which rungs suit touch displays. These need examples to judge.

---

## 5. Graphs and plots

**G1 [ADOPTED] Fixed reference scales.** A plot's axes are anchored to physically meaningful references (the surface, the atmosphere top, a fixed pressure window), never stretched to fit the current data.
*Why:* a scale normalised to the data makes every curve look the same. The first pass inset looked identical for a graze and a dive; an auto-scaled barometer makes a 2 hPa wobble look like a storm.
*Seen in:* pass inset (surface to atmosphere top); weather mockup barometer (fixed 20 hPa window).

**G2 [ADOPTED] Label on the data, not in a legend.** Markers, brackets and labels sit next to what they describe. No legend boxes, no "BLUE = …" captions.
*Why:* a legend makes the eye travel away from the data and back.

**G3 [PROPOSED] Don't draw what isn't there.** If a quantity is undefined or meaningless right now (wind direction at zero wind, a periapsis on an impact course), grey out the marker or replace it with a word. Don't draw a confident-looking symbol.
*Why:* a symbol invites trust. A bright arrow at 0 kts says "wind from the NW" when there is none.

**G4 [PROPOSED] Put the evidence next to the alert.** When an alert depends on a relationship between values, show both values on one scale so the relationship is visible.
*Why:* the dew-point advisory; temperature and dew point on one bar show the 1.6 °C margin directly, instead of asking the operator to subtract.

**G5 [ADOPTED] Show derived numbers the physics gives you.** Where the data allows it, show the quantity that actually matters for the decision (dynamic pressure, time in atmosphere), not only raw inputs.
*Seen in:* pass table: MAX q from density and air-relative speed.

---

## 6. Alerts

**A1 [ADOPTED] Dark cockpit.** When everything is normal, the alert band is dark and quiet. Only abnormal states light up.

**A2 [ADOPTED] Two levels: CAUTION (yellow) and WARNING (red).** The alert band shows the most severe active alert, with a count of the rest ("+1 MORE"). The section concerned shows the same colour on its sidebar block.

**A3 [PROPOSED] Advisory is a third, quiet level.** Information that needs awareness but no action shows in a calm colour (blue), not yellow.
*Seen in:* the Garmin-to-LCARS mockups (dew point advisory).

**A4 [PROPOSED] Every alert says what, how bad and when.** The message names the system, the problem, and a number or time where one exists ("PROP · ACTIVE ΔV 0 < NODE 405 M/S").

**A5 [PROPOSED] Alerts must stay rare.** An alert that fires during normal operation will be ignored when it matters. If an alert is often active and ignored, fix its threshold or remove it.
*Why:* alarm floods and nuisance alarms are a leading issue in the control-room guidance.

---

## 7. Controls

**K1 [ADOPTED] Disabled controls are shaded, never hidden.** A control that can't be used now stays in place in dim grey.
*Why:* L3; the layout never changes shape.

**K2 [PROPOSED] Numbered sidebar blocks for navigation.** Screen selection lives in the sidebar as numbered blocks (01 ENERGY, 02 CLIMATE…). Screen-specific options use a second series (B1, B2).

**K3 [OPEN] Touch targets and feedback.** Minimum touch size and press feedback for the Fold "Conn" panel and Home Assistant wall displays are not decided yet.

---

## 8. Wording

**W1 [ADOPTED] Fully in-universe.** No words from outside the fiction. On the KSP panel that means no "game", "simulation", "KSP", "kRPC", "mod" or "holodeck". Time warp is T-COMP; pause is HOLD. The only exception is the unlabelled real-world clock.
*Note:* for Home Assistant, the "universe" is the house: the words should sound like a starship's systems, not like software (ENERGY, not "Home Assistant integration").

**W2 [ADOPTED] Show, don't tell.** No explanatory text on the display. If something needs a caption to be understood, redesign it.

**W3 [PROPOSED] Short fixed vocabulary.** Section and state names come from a small, consistent word list (NOMINAL, CAUTION, WARNING, STANDBY, NO DATA…). The same state always uses the same word.

---

## 9. Data honesty and performance

**D1 [ADOPTED] Stale data must look stale.** When data stops updating, the display says so (LINK · DATA x S OLD) rather than showing old values as live.

**D2 [ADOPTED] Estimates are labelled as estimates.** Values from approximate models carry "EST" (ΔV ACTIVE · EST).

**D3 [ADOPTED] Verify the maths against the source before trusting a drawing.** Check computed values against the source system's own numbers.
*Seen in:* air-relative speed checked against the surface-speed reading; stage ΔV checked against KER.

**D4 [ADOPTED] The display must not load the system it watches.** Use streams, cache static data, pace bursts of requests.

---

## 10. Canon vocabulary

Elements seen on screen, with the job each one can do. These are a vocabulary, not templates: take the idea behind an element, not its exact shape. Every element used must still carry data (principle 1).

| Element | Seen in | Job it can do |
|---|---|---|
| **Data row:** pill end-cap, label block, large number, thin bar | Engineering rendering (RCT CHAMBER 422, WARP COILS 10) | A named value that must be read at a glance. The end-cap marks where a row starts; the thin bar can carry a status colour. |
| **Dense number table** with a title line above and a summary line below | Runabout nav (MASTER SYSTEMS STATUS / SYSTEMS OPERATIONAL STATUS 238) | Many values read by searching, like `top`. Body text small and quiet, with only the cells that matter highlighted in colour (C2). The summary line gives the one number that matters. |
| **Status dots between table columns** | Engineering rendering | Per-row state in a table (running, stopped, fault) without spending a column of words. |
| **Dot matrix** | DS9 panel | Many binary states at once: per-cell battery balance, per-room occupancy, per-stage engine state. |
| **Thin-line sub-frame with a map and a large caption number** | Engineering rendering, TNG transporter | Insets (L6, L1a): a local picture plus its key number. |
| **Map with a grid and corner-bracket reticle** | Runabout nav | Position and selection. The grid gives scale; brackets mark the selected or target object without covering it. |
| **Vertical level bars with a column of dots as the scale** | TNG transporter | Several comparable levels side by side. The dots are the tick marks, and they cost almost no ink. |
| **Coloured cap at the foot of a bar** | TNG transporter | Per-channel state or identity beneath a level bar. |
| **Stacked traces in bracketed trays** | Medical panel | Several waveforms or time series compared on one time axis, each in its own lane. |
| **Zone-coloured lit segments** (green, yellow, red) | Medical panel | Level against thresholds (R3 canon form). |
| **Cross-shaped direction pad in a circle** | Runabout nav | Directional control (K rules). |
| **Pill buttons in colour families, numbers right-aligned** | Runabout nav, engineering rendering | Buttons carrying a value or a code; colour family = group (C6). |

---

## Case studies

- **USS John S. McCain collision (2017).** Steering control was moved between consoles without the helm crew fully realising it, on a touchscreen control system that US investigators criticised; the Navy later went back to physical throttles. Lesson for L4/L5: a function or control that changes place or owner without a clear, persistent indication is dangerous.
- **Christmas-tree control rooms.** Older process displays coloured every normal state (green pumps, red valves), so real abnormal states were lost in the noise. Lesson for C2 and R3.

*These are summarised from memory; check the reports before quoting them.*

---

## Sources to mine next

None of these has been read for this rulebook yet; they are the list for future iterations.

- FAA AC 25-11B *Electronic Flight Displays* (and AC 23.1311-1 for smaller aircraft): colour meanings, symbols, clutter, mode annunciation.
- 14 CFR 25.1322: crew alerting levels and colours.
- FAA/Volpe Center, *Human Factors Considerations in the Design and Evaluation of Flight Deck Displays and Controls* (Yeh et al.): the evidence behind the rules.
- ANSI/ISA-101.01 and *The High Performance HMI Handbook* (Hollifield et al.): salience, analog indicators with limits, alarm handling.
- NUREG-0700 *Human-System Interface Design Review Guidelines*: alarms, display density, navigation between displays.
- IEC 62288 (ship bridge displays): day, dusk and night palettes (C5).
- Airbus "quiet dark cockpit" philosophy (A1).
- Canon LCARS screens, via screenshots the user provides: vocabulary for R4.
- Edward Tufte, *The Visual Display of Quantitative Information*, *Envisioning Information* (micro/macro readings, small multiples) and *Beautiful Evidence* (sparklines): principle 5, section 4b.
- Stephen Few, *Information Dashboard Design*, and his bullet graph design specification: rung 5 of 4b.

---

## Appendix A: palette

Every colour token in `static/ops.js`, including the ones not yet used, so new work picks from a known set instead of inventing colours. "Uses" counts references in `ops.js` as of 2026-09-28.

| Token | Hex | Role | Uses |
|---|---|---|---|
| `tan` | `#FFCC99` | Data: current state (C3); also chrome | 56 |
| `dim` | `#6E5E6E` | Disabled, no data, study-layer labels | 45 |
| `lilac` | `#CC99CC` | Labels and scales; also chrome | 27 |
| `blue` | `#9999FF` | Data: fixed references; also chrome | 26 |
| `sky` | `#99CCFF` | Data: planned or predicted | 26 |
| `red` | `#FF5555` | Warning; impact | 16 |
| `yellow` | `#FFCC33` | Caution (still used for the burn, see C7) | 14 |
| `off` | `#2B2330` | Unlit segments, empty bar background, quiet alert block | 12 |
| `gold` | `#F0B030` | Illumination: sun, day/night | 6 |
| `steel` | `#8899CC` | Chrome: APPROACH and LINK sidebar blocks; night text | 5 |
| `orange` | `#FF9900` | Chrome: UT block, bottom elbow; data: in-atmosphere trajectory | 4 |
| `planet` | `#1E2240` | Body fill in plots | 3 |
| `white` | `#F5ECE0` | Reference tick on a bar (attitude-error target) | 2 |
| `relief` | `#2E3470` | Terrain relief under the trajectory | 1 |
| `peach` | `#FF8866` | Unused. Candidate for commanded actions (C7) | 0 |
| `hair` | `#3A2F3A` | Unused. Hairlines and grid in the study layer | 0 |
| `purple` | `#8F6A9A` | Unused. Spare chrome colour | 0 |
| `fill` | `#4A4450` | Unused. Spare neutral (for example, inactive button body) | 0 |

---

## Changelog

- **v0.3 (2026-09-28):** principle 5 (read at a glance, reward study); R5 value in context; section 4b readout vocabulary and salience layers; C7 adopted (burns get their own colour, hue open); T2 scope adopted as the user phrased it; C5 put back in order; Appendix A full palette; Tufte and Few added to sources.
- **v0.2 (2026-09-28):** canon screenshots from the user (DS9 medical panel, runabout nav panel, engineering rendering, DS9 dot matrix, TNG transporter). Added L1a two frame weights, L9 area earns its keep, inset form under L6, C6 frame vs data colours, C7 burn colour (open), gold in the colour table, T2 scope, the canon form of R3, and section 10 canon vocabulary.
- **v0.1 (2026-09-28):** first draft, from the KSP Ops panel work, the Garmin-to-LCARS mockups, and the user's notes on tapes (R1), mode changes (L4) and insets (L6).
