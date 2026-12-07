"use strict";
// Study · the block in use, second sheet: how much orange the sidebar should carry.
// The owner chose the bar beside the block (row 1 of the first sheet) and asked whether orange should be spent on "in use";
// they also found the tab inside the block (row 0) acceptable. Rows A to C vary the bar, D and E the tab.
MOCKS.push({
  id: "block-in-use-orange", W: 1080, H: 1432, listType: "A",
  kicker: "Study · the block in use · second sheet",
  title: "The bar beside the block, with less orange",
  labelA: "The question", labelB: "The rows",
  theirs: "in the guide orange means focus: the view in use, where the reader is, the current item, the main action. It is not kept for “in use” alone. " +
    "What the sidebar decides is how much orange a screen carries: a whole lit block of it, or only the mark.",
  ours: "A to C are the bar you chose: with the block in orange, with the block left in the frame colour, and with no orange at all. " +
    "D and E are the tab inside the block: as Tricorder has it, and with the block left in the frame colour.",
  notes: [
    "As on the first sheet: the block is orange and so is the bar. “In use” is said twice, and the largest orange thing on the screen is the sidebar block, not the main action.",
    "The block stays in the frame colour and only the bar is orange. The mark looks the same beside a lit block, a resting block and a caution block. Every block keeps the one frame colour that means nothing, and the only colours a block can take are alert colours. Cost: seen from a distance, a bar says less than a whole orange block.",
    "No orange. The bar is the lit frame colour, also on a resting frame, and orange is left to the current item and the main action. Cost: on a lit frame the bar differs from the blocks by position alone.",
    "The tab inside the block, as the app has it now.",
    "The same tab with the block left in the frame colour. On a lit frame the tab now shows, which was the weakness of row D, and nothing stands in the margin. Beside caution yellow it is still the weakest case.",
  ],
  render() {
    const rows = [
      ["A", "THE BAR · BLOCK IN ORANGE · AS ON THE FIRST SHEET", { mark: "bar" }],
      ["B", "THE BAR · BLOCK LEFT IN THE FRAME COLOUR", { mark: "bar", block: "frame" }],
      ["C", "THE BAR · NO ORANGE", { mark: "bar", block: "frame", markCol: "frame" }],
      ["D", "THE TAB INSIDE · BLOCK IN ORANGE · AS IN TRICORDER", { mark: "tab" }],
      ["E", "THE TAB INSIDE · BLOCK LEFT IN THE FRAME COLOUR", { mark: "tab", block: "frame" }],
    ];
    return LC.svg(this.W, this.H, MK.blockSheet(this.W, rows), "The bar beside the block, with less orange");
  },
});
