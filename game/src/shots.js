// Staged screenshot states for The Lantern Keeper's Last Light. Each entry
// is one moment of the game, rendered by main.js from ?shot=<name>&seed=1
// with a fixed clock, so the screenshots are reproducible. The live game
// never reads this file; it exists so the three shots stay in one place.
export const SHOTS = {
  start: {
    // The fullest single frame: Wren mid-quest with both objects, Bram
    // talking, every hotspot labelled.
    description: 'Wren holds the Brass Key and the Oil Flask; Bram speaks.',
  },
  play: {
    // The puzzle mid-chain: the key found, Bram remembering what Wren did.
    description: 'Wren has the Brass Key and talks to Bram.',
  },
  end: {
    // The win: the lamp lit, the beam turning, the ship safe.
    description: 'The lantern burns and the win banner is up.',
  },
};
