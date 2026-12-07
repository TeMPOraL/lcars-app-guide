# LCARS app guide

The owner's guidelines for LCARS interfaces, in one repository that projects, VMs and cloud
environments can point to.

- **`GUIDE.md`** is the guide: read it before designing or changing a screen.
- **`PLATFORMS.md`** holds what is true only of one device or platform (the Fold, Android, the
  web page): postures, sizes, traps. Nothing general goes there, nothing specific into the guide.
- **`tokens/`** holds what an app copies to start: colours and frame sizes for a web page
  (`lcars-tokens.css`) and for Android views (`Lcars.kt`, `Arrangement.kt`), and the typeface
  (`Antonio.ttf` with its licence).
- **`OPEN.md`** lists what is undecided, and collects warts as they come up.
- **`LCARS-RULEBOOK.md`** is the long form (draft v0.4): reasons, sources, rule ids.
  `docs/rulebook-plates.html` illustrates it.
- **`docs/catalog/`** is the pattern catalog: the drawing kit, the pattern index and eighteen
  example plates. `dist/lcars-pattern-catalog.html` is the built page.
- **`case-studies/`** holds worked comparisons. `openbridge/` sets the guide against the
  OpenBridge design system: open its `index.html`.

## What this is, and is not

The guide is the condensed, app-facing set of rules: what to do on a screen, with the reason in
a line. It is meant to change as apps turn up faults.

The rulebook is the long form, with reasons and sources; the catalog shows its patterns on
example screens. Where guide and rulebook disagree on something the owner said later, the guide
is the newer word, and the disagreement belongs in `OPEN.md` until the rulebook catches up.

## Where the rules come from

| Source | What it gave |
|---|---|
| `LCARS-RULEBOOK.md` v0.4 | Principles, palette meanings, alert levels, rule ids (L1, C2, K3, ...) |
| Tricorder, `docs/LCARS-BRIEF.md` | The rulebook read for a phone; the owner's review of the first mock-ups |
| Tricorder, `HANDOVER.md` | The owner's words on layout, buttons, colour, labels, mock-ups (2026-11-25 to 11-29) |
| Tricorder, `app/src/main/java/app/tricorder/ui/` | The frame as built and used: `Lcars.kt`, `Arrangement.kt`, `ChromeView.kt` |
| MD Viewer | The same frame as a web page; what a reading app needs; faults found on the way |

Tricorder and MD Viewer are the owner's apps, in their own repositories.

Each rule in the guide carries its standing ([S], [R], [P] or [U]); the guide's opening says
what each means. Quotations are the owner's.

## Using it from an app

Point the app's README or instructions at this repository, for example:

> The screen follows `GUIDE.md` and `PLATFORMS.md` of https://github.com/TeMPOraL/lcars-app-guide
> (on the owner's PC: `E:\ClaudeProjects\lcars-app-guide`). Colours and frame sizes are copied
> from its `tokens/`; where this app differs, it says so here and why.

Copy the token file for the app's kind into the app (apps are built offline and alone, so they
do not link to this folder at build time). Keep the copy the app's only place for colours and
sizes.

## Changing a rule

1. A fault turns up in an app. Fix the app if the guide already covers it.
2. If the guide is wrong or silent and the owner has not decided, note it in `OPEN.md`: the
   date, the app, what happened.
3. When the owner decides, rewrite the rule where it stands in `GUIDE.md` (and the token files
   if a number changed), mark it [S], and take the note out of `OPEN.md`. Nothing is appended as
   a correction, an example or a quotation. What it said before is in git.
4. Commit with what changed and why. Apps pick the change up the next time they are touched;
   note in the commit which apps still carry the old value.

The token files here are copies of what the two apps use today:

| File | Copied from | On |
|---|---|---|
| `tokens/lcars-tokens.css` | `mdview/web/styles/1-tokens.css` | 2026-12-04 |
| `tokens/Lcars.kt` | `tricorder/app/src/main/java/app/tricorder/ui/Lcars.kt` | 2026-12-04 |
| `tokens/Arrangement.kt` | `tricorder/.../ui/Arrangement.kt` (the frame sizes are at the top; the rest places Tricorder's own parts and is an example) | 2026-12-04 |
| `tokens/Antonio.ttf`, `Antonio-OFL.txt` | the pattern catalog, which now uses this copy | 2026-12-04 |
