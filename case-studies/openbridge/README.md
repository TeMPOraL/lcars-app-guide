# Case study: OpenBridge and the LCARS guide

Open `index.html`. It works offline.

OpenBridge is an open design system for ship bridges and control rooms. The page compares its
thinking with the LCARS guide and rulebook (December 2026) and holds:

- what is worth borrowing, as ten plates drawn as LCARS screens;
- four screens drawn both ways, theirs redrawn by the guide and ours rebuilt from their components;
- six indicators designed from that comparison: arc, dial, upright bar, two joined bars,
  chevrons, dial with bar. They are proposals and are not in the pattern catalog.

## Rebuilding it

`source/` holds what draws the page. `kit.js` there is a copy of the pattern catalog's drawing
kit; the font is this repository's `tokens/Antonio.ttf`. Needs Node and Chrome or Edge.

```
cd source
node shoot.mjs --screens                      # the ten plates
node shoot.mjs --dir=studies --screens        # the two sheets on the view in use
node shoot.mjs --dir=indicators --screens     # the six indicators
node shoot.mjs --dir=sidebyside --screens --out=sidebyside/out "lcars-conning@day" "lcars-conning@night" lcars-alerts
node build-page.mjs                           # writes ../index.html
```

Without `--screens`, `shoot.mjs` writes each sheet with its caption to `source/shots/`.
`instruments.js` holds the six indicators; `mk.js` the helpers shared by the plates.

The pictures of our screens built from OpenBridge's components (`sidebyside/ob-*.html`) load
their library from a CDN and were captured by hand; the rest needs no network.
