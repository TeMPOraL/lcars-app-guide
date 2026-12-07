"use strict";
// Study · how to mark the sidebar block of the view in use. Row 0 is what the plates and Tricorder do now; rows 1 to 5 are alternatives.
// Every row is drawn in five situations, because a mark that works on a lit steel frame can vanish on a resting one or beside an alert colour.
MOCKS.push({
  id: "block-in-use", W: 1080, H: 1700,
  kicker: "Study · the block in use",
  title: "Five ways to mark the block in use",
  labelA: "The problem", labelB: "Each row is shown",
  theirs: "on a lit frame the app’s tab has the block’s own orange, so the only thing that differs in shape is the text, moved a little to the left (row 0, first column). " +
    "Beside a caution block’s yellow the orange tab is there but hard to tell apart (third column).",
  ours: "on a lit frame; on a resting frame; on a block that is in use and in caution at once; at the cover display’s sizes, where the margin between frame and content is 14 dp instead of 29; and at the numbers-only width.",
  notes: [
    "<em>A bar beside the block.</em> A separate bar in full orange, one frame gap to the right, as tall as the block. Nothing inside the block changes, and it reads the same on a lit, a resting and an alert-coloured block, at any width. Cost: it stands in the margin between frame and content. That is 14 of 29 dp on the inner display and 10 of 14 on the cover display, where it comes close to the content.",
    "<em>The tab cut free.</em> The tab the app already has, parted from the block by a black gap, so it shows on orange and beside yellow. Nothing leaves the sidebar and no size changes. Cost: the quietest of the five on a lit frame, and the block’s text still moves.",
    "<em>A short elbow.</em> The block grows an arm at its foot, joined by the frame’s own inner curve. The most at home in the look. Cost: a shape to draw instead of a rectangle; on the cover display the arm is 11 dp long; on an alert block it takes the alert colour, so there the shape alone says “in use”.",
    "<em>A hollow block.</em> Outline instead of fill. Colour stays free for alerts, so “in use” and “in caution” never compete, and it is the strongest of the five at a glance. Cost: it opens a hole in the solid frame, and an outline already means “armed” on a pill and “acknowledged” on an alert’s shape.",
    "<em>A round end.</em> The block ends in a rounded cap toward the content.",
  ],
  render() {
    // the drawing is shared with the other block-in-use studies: MK.blockSheet in mk.js
    const rows = [
      ["0", "AS IN TRICORDER · THE TAB INSIDE THE BLOCK", { mark: "tab" }], ["1", "A BAR BESIDE THE BLOCK", { mark: "bar" }], ["2", "THE TAB CUT FREE", { mark: "cut" }],
      ["3", "A SHORT ELBOW", { mark: "elbow" }], ["4", "A HOLLOW BLOCK", { mark: "hollow" }], ["5", "A ROUND END", { mark: "round" }],
    ];
    return LC.svg(this.W, this.H, MK.blockSheet(this.W, rows), "Five ways to mark the block in use");
  },
});
