// Story, hotspots and puzzle logic. Puzzles follow the story: the ferryman
// tells you where the key fell, the crab trades it for a fish, and the lamp
// poster inside spells out oil, wick, flame.
export const ITEMS = {
  letter: { name: 'Keeper\u2019s letter', icon: 'letter' },
  matches: { name: 'Matches', icon: 'matches' },
  fish: { name: 'Silver fish', icon: 'fish' },
  key: { name: 'Brass key', icon: 'key' },
  oil: { name: 'Oil can', icon: 'oil' },
  wick: { name: 'New wick', icon: 'wick' },
};
export function freshState() {
  return {
    scene: 'dock', x: 560, targetX: 560, face: 1,
    inv: ['letter', 'matches'], selected: null,
    talked: false, fishTaken: false, keyTaken: false, doorOpen: false,
    oilTaken: false, drawerOpen: false, wickTaken: false,
    oilIn: false, wickIn: false, lit: false, won: false,
    say: 'Mara: One letter left — for the lighthouse keeper. But the beacon is dark\u2026',
    objective: 'Deliver the keeper\u2019s letter',
  };
}
const H = (id, label, x, y, w, h, walkX) => ({ id, label, x, y, w, h, walkX });
export function hotspots(s) {
  if (s.scene === 'dock') return [
    H('ferryman', 'Old Tam, the ferryman', 252, 470, 100, 160, 380),
    H('boat', 'Fishing boat', 150, 372, 255, 130, 330),
    H('crabpot', 'Crab pot', 378, 536, 106, 66, 430),
    H('bucket', 'Bucket of fish', 502, 548, 68, 76, 537),
    H('lantern', 'Dock lantern', 612, 430, 58, 76, 640),
    H('sign', 'Tide sign', 672, 456, 122, 66, 732),
    H('door', 'Lighthouse door', 866, 386, 84, 140, 880),
    H('crates', 'Crates', 88, 480, 170, 140, 220),
  ];
  if (s.scene === 'interior') return [
    H('lamp', 'The great lamp', 552, 330, 176, 290, 640),
    H('shelf', 'Shelf', 876, 214, 308, 102, 1030),
    H('desk', 'Keeper\u2019s desk', 866, 428, 330, 120, 1030),
    H('drawer', 'Desk drawer', 954, 494, 162, 74, 1035),
    H('logbook', 'Keeper\u2019s logbook', 894, 430, 104, 48, 946),
    H('poster', 'Poster: KEEP THE LIGHT', 244, 144, 134, 162, 310),
    H('window', 'Round window', 492, 84, 296, 300, 640),
    H('stairs', 'Stairs down', 24, 300, 190, 330, 150),
  ];
  return [
    H('mailbox', 'Post box', 290, 480, 96, 140, 360),
    H('boatHome', 'Boat coming home', 420, 406, 215, 150, 560),
    H('beacon', 'The lit beacon', 962, 130, 170, 300, 980),
  ];
}
// Returns {say, objective?, goto?, win?} — main.js applies it.
export function useHotspot(s, id) {
  const sel = s.selected;
  if (s.scene === 'dock') {
    if (id === 'ferryman') {
      if (!s.talked) { s.talked = true; s.objective = 'Find the brass key in the crab pot';
        return { say: 'Tam: Keeper\u2019s rowed out to the wreck, Mara. Beacon\u2019s dark and the door key fell in my crab pot — crab won\u2019t give it up hungry.' }; }
      if (!s.keyTaken) return { say: 'Tam: That crab trades fair. A fish for a key — bucket\u2019s right there, help yourself.' };
      if (!s.lit) return { say: 'Tam: You\u2019ve the key, then. Oil, wick, flame — that\u2019s the keeper\u2019s whole religion.' };
      return { say: 'Tam: There she shines. He\u2019ll steer home by that, Mara. You did that.' };
    }
    if (id === 'bucket') {
      if (s.fishTaken) return { say: 'Mara: Empty now. The gulls will forgive me.' };
      s.fishTaken = true; s.inv.push('fish');
      return { say: 'Mara: One silver fish. Sorry, Tam — it\u2019s for a good cause.' };
    }
    if (id === 'crabpot') {
      if (s.keyTaken) return { say: 'Mara: The crab waves a claw. We part as business partners.' };
      if (sel === 'fish') {
        s.inv = s.inv.filter(i => i !== 'fish'); s.selected = null;
        s.keyTaken = true; s.inv.push('key'); s.objective = 'Unlock the lighthouse door';
        return { say: 'Mara: A fish for a key. Pleasure doing business. — Got the brass key!' };
      }
      return { say: s.talked
        ? 'Mara: The crab sits on the brass key, claws up. It wants paying first. (Select the fish, then click the pot.)'
        : 'Mara: A crab, guarding something shiny. It looks\u2026 negotiable.' };
    }
    if (id === 'door') {
      if (s.doorOpen) return { say: '', goto: 'interior', x: 300 };
      if (sel === 'key' || s.inv.includes('key')) {
        s.doorOpen = true; s.selected = null; s.objective = 'Relight the great lamp: oil, wick, flame';
        return { say: 'Mara: The brass key turns like it remembers me.', goto: 'interior', x: 300 };
      }
      return { say: 'Mara: Locked fast. The keeper\u2019s letter will have to wait — or I find that key.' };
    }
    if (id === 'boat') return { say: 'Mara: Tam\u2019s boat, riding the tide. No crossing until the beacon burns — his rule, and a good one.' };
    if (id === 'lantern') return { say: 'Mara: The dock lantern still burns. Somebody on this pier keeps their light. Tonight, so will I.' };
    if (id === 'sign') return { say: 'Mara: \u201CTide 9:40. Beacon dark.\u201D Tam chalked that himself. He\u2019s worried too.' };
    if (id === 'crates') return { say: 'Mara: Salt, rope, and somebody\u2019s winter apples. Nothing a lighthouse needs.' };
  }
  if (s.scene === 'interior') {
    if (id === 'stairs') return { say: '', goto: 'dock', x: 860 };
    if (id === 'poster') return { say: 'Mara: \u201CKeep the light. Oil, wick, flame.\u201D In that order, presumably.' };
    if (id === 'window') return { say: s.lit
      ? 'Mara: The beam sweeps the water. Somewhere out there, a boat just turned for home.'
      : 'Mara: Black water, white moon. A boat out there is steering by memory tonight.' };
    if (id === 'logbook') return { say: 'Mara: Last entry: \u201CWick burnt to a stub. Drawer sticks — lift, then pull. Oil on the shelf.\u201D Thank you, keeper.' };
    if (id === 'shelf') {
      if (s.oilTaken) return { say: 'Mara: Jars of jam and lampblack. The keeper eats better than he writes.' };
      s.oilTaken = true; s.inv.push('oil');
      return { say: 'Mara: Lamp oil, full can. Step one of the religion.' };
    }
    if (id === 'drawer') {
      if (!s.drawerOpen) { s.drawerOpen = true;
        return { say: 'Mara: Lift, then pull — just like the log said. Spare wicks inside.' }; }
      if (s.wickTaken) return { say: 'Mara: String, buttons, a photograph of a younger Tam. I\u2019ll pretend I didn\u2019t see.' };
      s.wickTaken = true; s.inv.push('wick');
      return { say: 'Mara: A fresh wick, trimmed and ready. Step two.' };
    }
    if (id === 'desk') return { say: 'Mara: The keeper\u2019s desk. His letter can wait on it — once the light is lit.' };
    if (id === 'lamp') {
      if (s.lit) return { say: 'Mara: She burns steady and bright. Time to post that letter and watch him come home.', goto: 'dawn', x: 520 };
      if (sel === 'oil' || (!s.oilIn && s.inv.includes('oil') && sel !== 'wick' && sel !== 'matches')) {
        if (!s.oilIn) { s.oilIn = true; s.inv = s.inv.filter(i => i !== 'oil'); s.selected = null;
          return { say: 'Mara: Oil in, gauge climbing. Now the wick.' }; }
      }
      if (sel === 'wick' || (s.oilIn && !s.wickIn && s.inv.includes('wick'))) {
        if (!s.oilIn) return { say: 'Mara: Wick first would soak and sulk. Oil, then wick — the poster is clear.' };
        s.wickIn = true; s.inv = s.inv.filter(i => i !== 'wick'); s.selected = null;
        return { say: 'Mara: New wick seated. One match between us and the dark.' };
      }
      if (sel === 'matches' || (s.oilIn && s.wickIn)) {
        if (!s.oilIn) return { say: 'Mara: Striking a match at an empty lamp helps nobody. Oil first.' };
        if (!s.wickIn) return { say: 'Mara: No wick, no flame. The drawer, Mara. Lift, then pull.' };
        s.lit = true; s.objective = 'Post the letter — watch him come home';
        return { say: 'Mara: Oil, wick, flame — and there she is. The whole bay can see home now.' };
      }
      return { say: 'Mara: The great lamp, cold and dark. Gauge reads empty, wick\u2019s a stub. Oil on the shelf, wicks in the drawer.' };
    }
  }
  if (s.scene === 'dawn') {
    if (id === 'mailbox') {
      if (s.inv.includes('letter')) { s.inv = s.inv.filter(i => i !== 'letter'); s.won = true;
        return { say: 'Mara: Delivered. Last letter of the last lighthouse post — and the light to read it by.', win: true }; }
      return { say: 'Mara: Posted. Some letters you deliver with your whole evening.' };
    }
    if (id === 'boatHome') return { say: 'Mara: There he is, rowing straight down the beam. He never even looked worried.' };
    if (id === 'beacon') return { say: 'Mara: Still burning at dawn. Tam will chalk the sign himself: \u201Cbeacon lit.\u201D' };
  }
  return { say: '' };
}
