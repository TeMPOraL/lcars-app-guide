# Platform and device specifics

What holds only on one device or platform. General rules are in `GUIDE.md` and are not repeated
here; the standing tags are the guide's. Rule 0 holds here as well: this file stays within 55
lines, and a change rewrites or deletes.

## The Fold

**Used four ways, and all must work** [S], plus upside down.

| Posture | Window · dp | Sizes |
|---|---|---|
| Unfolded, on its side | 1161 × 1022 | inner display |
| Unfolded, upright | 1046 × 1137 | inner display |
| Folded, upright | 501 × 1145 | cover display; one column |
| Folded, on its side | 1169 × 477 | cover display; wide and very short |

**Frame sizes** in dp (CSS px on the phone), two sets taken from the approved KSP Ops panel and
scaled [U; the owner used both]. Ready to copy: `tokens/lcars-tokens.css`, `tokens/Arrangement.kt`.

| | Sidebar | Header | Footer | Outer radius | Inner radius | Gap | Frame to content | Open edge | Bars to content | Bar beside the view in use |
|---|---|---|---|---|---|---|---|---|---|---|
| Inner display | 110 | 52 | 47 | 80 | 33 | 6 | 29 | 12 | 12 | 8 |
| Cover display | 77 | 36 | 40 | 56 | 23 | 4 | 14 | 12 | 8 | 6 |

- **Type sizes**: smallest text 17, labels 20, text on blocks 19 (cover) or 24 (inner), a value
  read at a glance 96 to 110.
- **Folded upright, the content gets the width.** Tricorder: the picture takes the full width and
  the sidebar begins under it, divided from it by a frame bar that the sidebar's own elbow runs
  into. MD Viewer: the upright part thins to an 18 dp rail, shown but not pressed [U].
- **Touch heights in use**: Tricorder's setup pills are 51 dp high, MD Viewer's footer 48 dp.

## Android

- **dp, not sp, in a drawn layout** [U]: it is computed from the screen and must not reflow with
  the system's font scale.
- **Upside down** is `screenOrientation="fullUser"`.
- **Fold, unfold and turn**: handle the configuration change instead of restarting [U].
- **The style's one place** in Tricorder: `ui/Lcars.kt` + `ui/Arrangement.kt`.

## Web page and WebView

- **The style's one place** in MD Viewer: `styles/1-tokens.css`.
- **Traps met in MD Viewer**: on an older WebView, a colour variable inside a text mark's style,
  and two marks on the same text; the first key press lost until the screen is touched; keys
  ignored while the on-screen keyboard composes a word.
