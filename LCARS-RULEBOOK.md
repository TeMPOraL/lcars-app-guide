# LCARS operational display rulebook

A design language for working displays that look like they belong on the show and that you can actually fly by. It was worked out on the KSP Ops panel (`static/ops.js`) and is meant to carry over to other displays, starting with Home Assistant.

**Status: draft v0.1 (2026-09-28).** Rules will change as they are tried on real screens. Each rule is marked:

- **[ADOPTED]** — decided by the user, or proven on the Ops panel and approved.
- **[PROPOSED]** — drawn from the sources below or from Claude's judgement, not yet judged against a real example. Treat as a strong default, not law.
- **[OPEN]** — a known question with no answer yet.

Each rule has a statement, a reason (**Why**), and where it shows up (**Seen in**). When a rule and a real case disagree, fix the rule here, don't quietly break it in code.

---

## 0. The four principles

Every rule below serves one or more of these. If a rule ever works against them, the principle wins.

1. **Function over form.** Every pixel has a job. Decoration that carries no data is removed, however pretty. (Tufte: maximise data ink, remove chart junk.)
2. **The shape tells the truth.** A picture must encode the data so that it reads correctly at a glance, with no mental correction. A shallow dip looks shallow; a calm day looks calm.
3. **Least effort for the critical.** The most important real-time information goes where it costs the least eye and head movement, and the operator never has to search for it.
4. **Obviously LCARS.** It must look like it could be on screen in the show, with no out-of-universe wording. The canon look is a constraint that the first three principles work inside, not a veneer on top.

---

## 1. Frame and layout

**L1 [ADOPTED] C-shaped frames, never closed boxes.** A screen is held by one C-shaped frame (sidebar with elbows at top and bottom). Sections inside it are separated by header rules and gaps, not by boxes drawn around each item. Insets may have a frame, but it stays open on one side.
*Why:* canon look; closed boxes around every value are the most "not LCARS" thing a screen can do, and they add ink without data.
*Seen in:* Ops panel frame; the Garmin-to-LCARS mockups removed every tile border.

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

**L7 [ADOPTED] Show the relevant part, not everything.** Zoom plots to the part that matters now. Don't draw the whole object when only a small part carries information.
*Why:* a whole-planet orbit view spends all its pixels on the planet and none on the trajectory.
*Seen in:* orbit close-up; post-burn arc drawn through the next periapsis only.

**L8 [ADOPTED] Judge scale on the real screen.** Sizes, weights and densities are judged at the real viewing distance on the real hardware, not in a preview window.
*Why:* big elements that look right in a preview feel oversized on a 27" portrait monitor at arm's length.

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
| Yellow `#FFCC33` | `yellow` | Caution; also the node/burn itself |
| Red `#FF5555` | `red` | Warning; impact |
| Grey `#6E5E6E` | `dim` | Disabled, no data, not applicable |
| Dark `#2B2330` | `off` | Unlit segments, empty bar background |

A new element takes the colour of the thing it belongs to. If it belongs to the current trajectory, it's tan, even when it's a marker on a sky-coloured plot.
*Why:* the user caught a PE diamond on the current path drawn in the post-burn colour. One colour meaning one thing everywhere lets the eye sort data without reading labels. This is the same idea as aviation's white (current) versus magenta (commanded or planned).

**C4 [PROPOSED] Colour is never the only carrier.** Anything conveyed by colour is also conveyed by shape, position, line style or a word.
*Why:* colour vision varies and lighting changes; aviation guidance requires redundant coding for critical information.
*Seen in:* post-burn path is sky *and* dashed; caution band is yellow *and* reads CAUTION.

**C5 [OPEN] Day and night palettes.** A wall display in a bedroom or hallway at night may need a dimmed palette, as ship bridges use day, dusk and night modes. Not needed for the KSP panel.

---

## 3. Typography and numbers

**T1 [ADOPTED] Antonio, uppercase, tabular figures.** Condensed LCARS typeface; digits in fixed-width form so values don't jiggle as they change.

**T2 [ADOPTED] Units go in the label, not in the value.** Write "MAX q · KPA" over a column of bare numbers, using the `LABEL · UNIT` form everywhere.
*Why:* frees width for the numbers (large values no longer overflow) and removes repeated ink.
*Seen in:* the pass table; the tape headers ("ALTITUDE · KM").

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

**R4 [PROPOSED] Canon tape and bar detail is encouraged when it carries data.** Range brackets, top and bottom triangle bugs, and bracketed groups are all part of the canon vocabulary. Use them freely when each one carries a value or a limit.
*Why:* the user's note; much of this vocabulary likely came to LCARS from real instruments, and it's data-dense.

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

---

## Changelog

- **v0.1 (2026-09-28):** first draft, from the KSP Ops panel work, the Garmin-to-LCARS mockups, and the user's notes on tapes (R1), mode changes (L4) and insets (L6).
