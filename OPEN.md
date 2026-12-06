# Open questions and warts

What the guide does not settle. Add an entry when an app turns up a fault the guide is wrong or
silent on: date, app, what happened, the owner's words if any. Remove it when the owner has
decided and `GUIDE.md` says so.

## Undecided

- **Rules marked [U] in the guide.** Used in an app without objection, never decided:
  the frame sizes for the two displays; NIGHT as the starting brightness; list rows with a
  rounded cap; the thin rail on the cover display; running text in the system's sans; panels
  beside the content when wide and under it when narrow.
- **Rules marked [P].** Everything the rulebook's v0.4 added is unjudged by the owner,
  including: advisory as a third alert level (A3), colour never the only carrier (C4), the
  10 mm touch target (K3).
- **Touch size.** The owner said "don't overindex on accessibility" (2026-11-26) and has used
  51 dp and 48 dp controls. There is no stated lower limit.
- **Frame on the right.** The owner suggested offering it as a setting (2026-11-26). Built in
  neither app.
- **The half-open phone.** No arrangement for it in either app; nothing said.
- **Elbow radii.** The Ops panel and the pattern catalog use different proportions (outer 0.73
  against 0.52 of the sidebar). The apps follow the Ops panel.
- **Which full brightness to wake to**, and whether NIGHT and DAY should follow the time of day
  (rulebook C5, C5a: open there too).
- **Alert words in documents.** GitHub ranks WARNING below CAUTION; the rulebook ranks caution
  below warning. MD Viewer colours by GitHub's severity and keeps the document's word. Not judged.
- **A second set of colours** (syntax colours, several searches, several people): the guide says
  "outside yellow and red, and say so". No rule yet for how many, or which.
- **Keyboard shortcuts.** MD Viewer's key choices are its builder's. No shared set across apps yet.
- **Blocks that locate.** MD Viewer paints the block of the section being read orange. Whether
  the reader's place should instead be shown as the view in use is (a bar beside a block in
  the frame colour) has not been said.

## Decided, not yet built

- **The bar beside the view in use** (2026-12-06). Tricorder still paints that block orange and
  draws an orange tab inside it (`ui/ChromeView.kt`); `tokens/Lcars.kt` is a copy of the app and
  still says so.

## Where this guide and the rulebook differ

- **Frame colours.** Rulebook C6 [PROPOSED]: frame blocks take the pastels in turn, for grouping
  and rhythm. The owner on 2026-11-26, about exactly that: "annoying rainbow with no sense of
  semantic meaning". The guide follows the owner: one frame colour that means nothing; a block
  takes a colour only to say something. The rulebook has not been changed.
- **The view in use.** The pattern catalog's kit draws its block 10 px wider. The guide marks it
  with an orange bar beside a block in the frame colour.
- **`dim`.** Rulebook `#6E5E6E` (3.5 to 1 on black). The apps use `#8E7E8E`, which is readable
  as text.
- **Marks on the primary content.** The Tricorder brief first read "nothing may cover the
  picture" as "no marks"; the owner corrected it (2026-11-26). The guide has the corrected rule.

## Warts

(none logged yet)
