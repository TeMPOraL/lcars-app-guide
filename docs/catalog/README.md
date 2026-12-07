# LCARS pattern catalog

Example screens ("plates") for `LCARS-RULEBOOK.md`, each broken down into named patterns. Half are house systems (H plates), half are science and engineering displays (S plates). The published page is built from the files here.

## Files

| File | What it is |
|---|---|
| `kit.js` | The drawing kit: palette by role, frame, section head, tray, readouts, segmented bars, annotation marks, pills, alert band, field ramps, diagram symbols. Its header comment states the conventions. |
| `patterns.js` | The pattern index: id, name and purpose for every pattern, in eight families (FR, RD, PL, DG, AN, CT, AL, CL). |
| `plates/*.js` | One plate per file. Each calls `PLATES.push({ id, half, level, W, H, title, kicker, intro, patterns, rules, render })` and returns one SVG string from `render()`. |
| `page.html` | The catalog page: principles, proposed rules, numbers from the standards, pattern index, plates. |
| `build.mjs` | Inlines everything into `dist/lcars-pattern-catalog.html` (the file that is published). |
| `plate.html`, `shot.mjs` | Single-plate viewer and headless screenshot tool. |

## Working on a plate

```
node shot.mjs h1                                  # render plates/h1.js to shots/h1.png
node shot.mjs h1 --vb 140,170,640,440 --scale 2   # a region at 2x, for checking overlaps
node shot.mjs h1 --v 1 --out h1-rest              # a variant
node build.mjs                                    # rebuild the page
```

Screenshots need Chrome or Edge. Look at the PNG after every change: overlapping text is the usual defect, and it cannot be seen in the code.

## Adding a plate

1. Copy the structure of `plates/h1.js`. The first line of the object must contain `W: <n>, H: <n>`.
2. Use the kit for everything it has. Colour by role only; yellow and red are for caution and warning and nothing else.
3. Compute the data from a small model with `LC.rng(seed)`, so sums add up and the physics holds.
4. List the patterns used (ids from `patterns.js`) with one sentence each on how this plate uses them, and three to five rules it demonstrates.
5. If the plate needs a pattern that has no id yet, add it to `patterns.js` first.

## Using a pattern elsewhere

The kit has no dependencies and draws plain SVG, so a pattern can be lifted into another project (a live panel, a video frame) by copying the helper and the palette. The geometry in `LC.frame` follows the approved Ops panel proportions, scaled.
