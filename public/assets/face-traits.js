// What a generated face looks like (hair, skin, beard, glasses, clothes), worked out here so that the 3D person resembles the picture.
// The picture comes from DiceBear "avataaars" 9.x, which draws lots from the seed in a fixed order: the same draw, with no request and also offline.
const DARK = ['262e33', '65c9ff', '5199e4', '25557c', 'e6e6e6', '929598', '3c4f5c', 'b1e2ff', 'a7ffc4'], WARM = ['ffafb9', 'ffffb1', 'ff488e', 'ff5c5c', 'ffffff'], LOCKS = ['a55728', '2c1b18', 'b58143', 'd6b370', '724133', '4a312c', 'f59797', 'ecdcbf', 'c93305', 'e8e1e1'];
const DRAWS = [   // [trait, values] in the order of the lots; a number is the chance (in 100) that the trait is there at all
  ['style', 1], ['base', 1], ['clothing', ['blazerAndShirt', 'blazerAndSweater', 'collarAndSweater', 'graphicShirt', 'hoodie', 'overall', 'shirtCrewNeck', 'shirtScoopNeck', 'shirtVNeck']], ['mouth', 12], ['nose', 1], ['eyes', 12], ['eyebrows', 13],
  ['top', ['hat', 'hijab', 'turban', 'winterHat1', 'winterHat02', 'winterHat03', 'winterHat04', 'bob', 'bun', 'curly', 'curvy', 'dreads', 'frida', 'fro', 'froBand', 'longButNotTooLong', 'miaWallace', 'shavedSides', 'straight02', 'straight01', 'straightAndStrand', 'dreads01', 'dreads02', 'frizzle', 'shaggy', 'shaggyMullet', 'shortCurly', 'shortFlat', 'shortRound', 'shortWaved', 'sides', 'theCaesar', 'theCaesarAndSidePart', 'bigHair']],
  ['facialHair', ['beardLight', 'beardMajestic', 'beardMedium', 'moustacheFancy', 'moustacheMagnum']], ['accessories', ['kurt', 'prescription01', 'prescription02', 'round', 'sunglasses', 'wayfarers', 'eyepatch']], ['clothingGraphic', 10],
  ['top?', 100], ['facialHair?', 10], ['accessories?', 10],
  ['accessoriesColor', [...DARK, 'ffdeb5', ...WARM]], ['clothesColor', [...DARK, ...WARM]], ['hatColor', [...DARK, 'ffdeb5', ...WARM]], ['hairColor', LOCKS], ['skinColor', ['614335', 'd08b5b', 'ae5d29', 'edb98a', 'ffdbb4', 'fd9841', 'f8d25c']], ['facialHairColor', LOCKS],
];
const step = (v) => { v ^= v << 13; v ^= v >> 17; return v ^ (v << 5); };
export function faceTraits(seed, given = {}) {   // given: the options chosen by hand or suggested by the name, as in the address of the picture
  let v = 0; for (let i = 0; i < seed.length; i++) v = step(((v << 5) - v + seed.charCodeAt(i)) | 0); v = v || 1;
  const lot = (n) => { v = step(v); return Math.floor((v + 2147483648) / 4294967295 * n); }, out = {};
  for (const [k, what] of DRAWS) {
    if (k.endsWith('?')) { const t = k.slice(0, -1); if (lot(100) >= Number(given[t + 'Probability'] ?? what)) delete out[t]; continue; }
    const list = given[k] !== undefined ? String(given[k]).split(',') : what; if (typeof list === 'number') lot(list); else out[k] = list[lot(list.length)];
  }
  return out;
}
