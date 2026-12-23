// Drawings for the mailbox: Juniper the goose, the twelve postcards, envelopes, wax seals, the farm mailbox and the new decor.
(function () {
  const { P, C, E, R, L, T, mix, heart, flower, bow, shadow } = Art;
  const INK = '#5A3F44';
  const st = (c, w = 1.4) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round"`;

  /* ---------- Juniper: a traveling goose. Feet at (0,0), about 170 tall ---------- */
  const eye = (x, y) => E(x, y, 5.4, 7, INK) + C(x + 1.9, y - 2.8, 2.3, '#FFFFFF') + C(x - 1.8, y + 2.4, 1.1, '#FFFFFF');
  function goose(mood = 'happy') {
    const white = '#FFFEFB', line = '#D9C8C0', orange = '#F7B25C', deep = '#D98F3B', scarf = '#F58CA6', scarfD = '#D9648A', leather = '#C99A6B', leatherD = '#A2764A';
    const feet = [-1, 1].map(k => L(`M${k * 13},-20 V-7`, orange, 6) + P(`M${k * 13},-9 L${k * 3},0 Q${k * 8},3 ${k * 13},0 Q${k * 18},3 ${k * 25},0 Q${k * 22},-7 ${k * 13},-9Z`, orange, st(deep, 1.2))).join('');
    const tail = P('M24,-34 Q48,-36 50,-56 Q40,-52 32,-55Z', white, st(line));
    const body = P('M-13,-86 C-38,-72 -40,-18 0,-16 C40,-18 38,-72 13,-86Z', white, st(line));
    const wing = k => T(`scale(${k},1)`, P(mood === 'excited' ? 'M24,-66 Q52,-72 54,-98 Q46,-90 43,-93 Q42,-84 36,-86 Q34,-76 22,-52Z' : 'M23,-68 Q45,-56 40,-30 Q35,-37 31,-33 Q29,-40 24,-37 Q20,-52 23,-68Z', white, st(line)));
    const satchel = L('M-20,-78 L22,-34', leatherD, 3.6) + R(10, -44, 30, 24, 7, leather, st(leatherD)) + P('M10,-40 Q25,-28 40,-40 V-37 Q25,-23 10,-37Z', leatherD) + R(16, -50, 18, 10, 2, '#FFF6EA', st('#E6D0BA', 1)) + L('M16,-49 L25,-44 L34,-49', '#E6D0BA', 1) + heart(25, -30, 4, '#FFE2A0');
    const neck = P('M-13,-102 C-15,-92 -15,-84 -17,-78 H17 C15,-84 15,-92 13,-102Z', white);
    const tie = P('M-18,-84 Q0,-72 18,-84 L20,-76 Q0,-60 -20,-76Z', scarf, st(scarfD, 1.2)) + P('M-12,-70 L-24,-50 L-14,-52 L-12,-45 L-2,-67Z', scarf, st(scarfD, 1.1)) + L('M-18,-58 l7,3 M-21,-53 l7,3', '#FFFFFF', 1.6) + L('M-10,-72 l3,6 M2,-70 v7 M11,-73 l-2,6', '#FFFFFF', 1.8);
    const head = E(0, -126, 38, 35, white, st(line));
    const tuft = P('M-4,-160 Q-6,-174 5,-172 Q0,-168 3,-165 Q9,-172 13,-167 Q6,-166 6,-160Z', white, st(line, 1.2));
    // a little flying cap with goggles pushed up
    const cap = P('M-37,-134 C-40,-170 40,-170 37,-134 Q20,-150 0,-150 Q-20,-150 -37,-134Z', leather, st(leatherD)) + P('M-37,-136 Q-44,-116 -36,-108 Q-30,-116 -31,-132Z M37,-136 Q44,-116 36,-108 Q30,-116 31,-132Z', leather, st(leatherD)) +
      L('M-36,-145 Q0,-160 36,-145', leatherD, 3) + [-13, 13].map(x => C(x, -153, 9, '#CDE9F4', st('#E9B872', 3.4)) + C(x - 2.5, -156, 2.4, '#FFFFFF')).join('');
    const happy = mood === 'sleepy' ? [-15, 15].map(x => L(`M${x - 6},-123 q6,5 12,0`, INK, 2.8)).join('') : `<g class="blink">${eye(-15, -125) + eye(15, -125)}</g>`;
    const beak = mood === 'excited' ? P('M-13,-113 Q0,-123 13,-113 Q0,-108 -13,-113Z', orange, st(deep, 1.2)) + P('M-9,-110 Q0,-94 9,-110 Q0,-106 -9,-110Z', '#F08C7A', st(deep, 1.2))
      : P('M-14,-112 Q0,-124 14,-112 Q8,-102 0,-102 Q-8,-102 -14,-112Z', orange, st(deep, 1.2)) + L('M-12,-111 Q0,-107 12,-111', deep, 1.3);
    return tail + feet + neck + body + wing(-1) + wing(1) + satchel + tie + head + tuft + cap + happy + E(-27, -113, 7, 4.4, '#F58FA8', 'opacity=".65"') + E(27, -113, 7, 4.4, '#F58FA8', 'opacity=".65"') + beak;
  }
  const juniper = (mood = 'happy') => `<svg class="portrait-art" viewBox="-70 -186 140 190" role="img" aria-label="Juniper, a goose">${shadow(36, 6) + goose(mood)}</svg>`;
  // just the head, for stamps
  const gooseFace = () => `<svg class="th" viewBox="-48 -176 96 96" aria-hidden="true">${goose()}</svg>`;

  /* ---------- the postcards: twelve places, each 160 by 104 ---------- */
  const sky = (a, b) => R(0, 0, 160, 104, 0, a) + (b ? R(0, 30, 160, 74, 0, b) : '');
  const hill = (x, y, rx, ry, f) => P(`M${x - rx},104 V${y} Q${x - rx * .5},${y - ry} ${x},${y - ry} Q${x + rx * .5},${y - ry} ${x + rx},${y} V104Z`, f);
  const puff = (x, y, s, f = '#FFFFFF') => C(x - 9 * s, y, 6 * s, f) + C(x, y - 4 * s, 9 * s, f) + C(x + 10 * s, y, 6.500 * s, f) + R(x - 13 * s, y - s, 28 * s, 7 * s, 3.500 * s, f);
  const cat = (x, y, s, f, hat = '') => T(`translate(${x},${y}) scale(${s})`, E(0, -6, 7, 7, f) + P('M-8,-17 L-8,-27 L-2,-21Z M8,-17 L8,-27 L2,-21Z', f) + C(0, -16, 8.5, f) + C(-3, -17, 1.3, INK) + C(3, -17, 1.3, INK) + L('M-2,-13 q1,1.5 2,0 q1,1.5 2,0', INK, .9) + L('M6,-3 q9,0 7,-9', f, 3) + hat);
  const lav = (x, y, s) => L(`M${x},${y} v${-9 * s}`, '#8DB98A', 1.2) + [0, 1, 2].map(k => E(x, y - (9 + k * 3.4) * s, 2.2 * s, 2.4 * s, k % 2 ? '#B79BE0' : '#A686D6')).join('');
  const PLACES = [
    // the lavender coast: sea, a lighthouse, purple rows and one crab
    () => sky('#FBE3EC', '#FFEFD9') + C(128, 22, 11, '#FFE2A0') + puff(30, 20, .8) + R(0, 42, 160, 30, 0, '#A9DCE6') + L('M12,52 q6,-3 12,0 M80,58 q6,-3 12,0 M50,48 q5,-3 10,0', '#FFFFFF', 1.5) +
      P('M100,70 Q128,44 160,48 V104 H100Z', '#F3DDB8') + P('M122,50 L125,18 H137 L140,50Z', '#FFFDF9', st('#E5C9C0', 1)) + R(123.5, 30, 15, 6, 0, '#F58CA6') + R(125, 10, 12, 9, 2, '#FFE9A8', st('#C98B8B', 1)) + P('M123,11 L131,3 L139,11Z', '#F58CA6') +
      P('M0,68 Q50,58 110,74 Q140,84 160,82 V104 H0Z', '#CDE4B6') + [10, 24, 38, 52, 66, 80].map((x, i) => lav(x, 86 + i % 2 * 3, 1)).join('') + [4, 20, 36, 54, 72, 90, 106].map((x, i) => lav(x, 103 - i % 2 * 2, 1.15)).join('') +
      E(136, 94, 8, 5.5, '#F58C7A') + C(133, 87, 2.2, '#F58C7A') + C(139, 87, 2.2, '#F58C7A') + C(133, 87, .9, INK) + C(139, 87, .9, INK) + L('M129,96 l-6,4 M143,96 l6,4 M129,91 q-6,-1 -6,-6 M143,91 q6,-1 6,-6', '#F58C7A', 2),
    // Pawsbury: pastel rooftops with cats on them
    () => sky('#D9D2F3', '#FBDDE4') + C(24, 20, 10, '#FFF6D8') + C(29, 17, 9, '#D9D2F3') + puff(110, 18, .7) +
      [[0, 58, 40, '#FFF0DF', '#F58CA6'], [38, 46, 38, '#FBD5DC', '#8FB7D9'], [74, 62, 42, '#DDF0DE', '#E99A7A'], [114, 50, 46, '#FFF3C9', '#B79BE0']].map(([x, y, w, wall, roof]) => R(x + 3, y, w - 6, 104 - y, 0, wall) + P(`M${x},${y + 2} L${x + w / 2},${y - 17} L${x + w},${y + 2}Z`, roof) + [x + w * .3, x + w * .7].map(q => R(q - 4, y + 10, 8, 10, 3, '#8FA9BD') + L(`M${q - 4},${y + 15} h8 M${q},${y + 10} v10`, '#FFFDF9', .9)).join('')).join('') +
      cat(19, 42, .95, '#F4B77D') + cat(57, 30, 1.05, '#8E7A80', R(-6, -31, 12, 8, 1, INK) + L('M-9,-23 H9', INK, 2.4)) + cat(137, 34, .95, '#FFFDF9') + R(0, 92, 160, 12, 0, '#E9D5C6') + cat(95, 100, 1, '#F4D8A8') + E(122, 98, 9, 3.4, '#A9C7D9') + P('M129,98 l6,-4 v8Z', '#A9C7D9') + C(117, 97, .9, INK),
    // Dumpling Harbor: boats and a steaming stall
    () => sky('#FFE4CC', '#FFD9D0') + C(80, 40, 13, '#FFF1C2') + R(0, 46, 160, 58, 0, '#9FD3DC') + L('M8,58 q6,-3 12,0 M96,54 q6,-3 12,0 M130,62 q6,-3 12,0', '#FFFFFF', 1.4) +
      [[30, 58, '#F58CA6', '#FFFDF9'], [62, 50, '#B79BE0', '#FFF3C9']].map(([x, y, hull, sail]) => L(`M${x},${y} v-24`, '#8A6A5A', 1.6) + P(`M${x + 1},${y - 23} L${x + 15},${y - 4} H${x + 1}Z`, sail) + P(`M${x - 15},${y} H${x + 16} L${x + 9},${y + 9} H${x - 8}Z`, hull)).join('') +
      R(0, 78, 160, 26, 0, '#D9B48C') + L('M0,88 H160 M20,78 v10 M70,88 v16 M118,78 v10', '#C39A72', 1.2) + L('M96,82 v-36 M150,82 v-36', '#8A6A5A', 2.4) + P('M90,48 L96,34 H150 L156,48 Z', '#F58CA6') + [96, 108, 120, 132, 144].map((x, i) => P(`M${x - 6},48 q6,8 12,0Z`, i % 2 ? '#FFFDF9' : '#F58CA6')).join('') +
      [104, 123, 142].map((x, i) => R(x - 9, 68 - (i === 1) * 8, 18, 12 + (i === 1) * 8, 3, '#E9C58A', st('#C99A5B', 1)) + L(`M${x - 9},${74 - (i === 1) * 8} h18`, '#C99A5B', 1) + P(`M${x - 6},${68 - (i === 1) * 8} q6,-11 12,0Z`, '#FFF6EA', st('#E0C8AE', .9)) + L(`M${x - 2},${57 - (i === 1) * 8} q-3,-5 0,-9 M${x + 4},${58 - (i === 1) * 8} q3,-5 0,-9`, '#FFFFFF', 1.6)).join('') + R(94, 80, 58, 7, 2, '#A9805C') +
      P('M16,96 q10,-18 20,0Z', '#FFF6EA', st('#E0C8AE', 1)) + C(23, 90, 1.1, INK) + C(29, 90, 1.1, INK) + L('M24,93 q2,2 4,0', INK, .9) + E(21, 93, 2, 1.2, '#F58FA8') + E(31, 93, 2, 1.2, '#F58FA8'),
    // Snowbell Mountain: snowy peaks, a little cabin and pines
    () => sky('#BFD8F2', '#E3DCF5') + puff(24, 24, .9) + puff(136, 34, .7) + P('M-10,104 L48,26 L104,104Z', '#B5C1E3') + P('M48,26 L66,50 L57,47 L50,56 L42,46 L32,49Z', '#FFFFFF') + P('M46,104 L110,10 L174,104Z', '#9FAED8') + P('M110,10 L131,41 L120,37 L113,49 L102,38 L91,39Z', '#FFFFFF') +
      hill(34, 84, 70, 14, '#F6F4FF') + hill(132, 90, 62, 14, '#FFFFFF') + [[14, 84], [28, 90], [146, 84]].map(([x, y]) => P(`M${x},${y - 24} L${x + 9},${y - 9} H${x + 4} L${x + 12},${y + 3} H${x - 12} L${x - 4},${y - 9} H${x - 9}Z`, '#8FBE9C') + L(`M${x},${y - 24} l4,7`, '#FFFFFF', 2)).join('') +
      R(70, 70, 30, 22, 2, '#D9A87E') + L('M70,77 h30 M70,84 h30', '#C08F66', 1) + P('M65,72 L85,55 L105,72Z', '#FFFFFF', st('#D5CFEA', 1)) + R(80, 78, 10, 14, 4, '#8E5F4A') + R(72, 76, 6, 7, 1, '#FFE9A8') + R(92, 57, 5, 10, 1, '#C08F66') + [0, 1, 2].map(k => C(95 + k * 4, 49 - k * 8, 3 + k, '#FFFFFF', 'opacity=".85"')).join('') +
      [[20, 14], [62, 14], [88, 30], [150, 18], [132, 60], [8, 52], [68, 40], [152, 50]].map(([x, y]) => C(x, y, 1.7, '#FFFFFF')).join(''),
    // the Lantern River at night, with paper boats
    () => sky('#5F5A93', '#7C6AA6') + [[14, 12], [40, 22], [70, 8], [100, 18], [130, 10], [150, 28], [56, 34]].map(([x, y]) => C(x, y, 1.1, '#FFF9E0')).join('') + C(136, 22, 9, '#FFF3C4') + hill(30, 56, 56, 16, '#4F5C7E') + hill(134, 54, 56, 20, '#55628A') +
      R(0, 58, 160, 46, 0, '#6C86B8') + L('M0,30 Q80,52 160,28', '#D9C3E8', 1) + [[22, 37, '#FF9DB0'], [50, 43, '#FFD36E'], [80, 45, '#FF9DB0'], [110, 42, '#FFD36E'], [138, 35, '#FF9DB0']].map(([x, y, f]) => C(x, y + 5, 10, f, 'opacity=".28"') + L(`M${x},${y - 3} v3`, '#D9C3E8', 1) + E(x, y + 6, 5.5, 6.5, f) + R(x - 3, y - 1, 6, 2, 1, '#8A5F66') + R(x - 3, y + 11, 6, 2, 1, '#8A5F66') + L(`M${x},${y + 13} v5`, f, 1.4)).join('') +
      [[34, 82, 1.1], [86, 70, .8], [124, 90, 1.2]].map(([x, y, s]) => T(`translate(${x},${y}) scale(${s})`, E(0, 5, 17, 3.4, '#FFE7A8', 'opacity=".35"') + P('M-15,-1 H15 L9,6 H-9Z', '#FFFDF9') + P('M-9,-1 L0,-13 L9,-1Z', '#FBE3EC') + C(0, -4, 2.4, '#FFD36E'))).join('') + L('M6,66 h14 M60,88 h16 M132,70 h14 M14,98 h12 M96,100 h18', '#B9CCEB', 1.4),
    // Sunflower Flats
    () => sky('#C4E6F4', '#FFF0D0') + C(26, 22, 11, '#FFE08A') + puff(80, 18, .8) + puff(146, 26, .6) + hill(80, 54, 100, 10, '#D3EBC6') + T('translate(122,54) scale(.34)', Art.farm.windmill()) + R(0, 56, 160, 48, 0, '#B7DCA4') +
      [[8, 64, .42], [24, 62, .4], [40, 65, .44], [56, 62, .4], [72, 64, .42], [88, 62, .4], [104, 65, .44], [142, 63, .42], [156, 65, .4], [16, 80, .66], [44, 78, .62], [72, 81, .68], [132, 79, .64], [154, 82, .66], [30, 101, 1], [68, 104, .95], [128, 101, 1.05]].map(([x, y, s]) => T(`translate(${x},${y}) scale(${s})`, L('M0,8 V-6', '#7FAE77', 3.5) + Array.from({ length: 9 }, (_, a) => E(0, -15, 4, 7.5, '#FFD86B', `transform="rotate(${a * 40} 0 -6)"`)).join('') + C(0, -6, 7, '#B9855F') + C(-2.5, -7, 1.2, INK) + C(2.5, -7, 1.2, INK) + L('M-2.5,-4 q2.500,2.500 5,0', INK, 1.1))).join('') +
      P('M92,104 Q100,82 96,66 L104,66 Q112,86 116,104Z', '#F3E0C8'),
    // Umbrella City in the rain
    () => sky('#C9D6EC', '#DCD9F0') + puff(30, 16, 1.2, '#EFEDF8') + puff(96, 12, 1.4, '#EFEDF8') + puff(148, 20, 1, '#EFEDF8') + [[6, 40, 22, '#B9C2E0'], [30, 28, 20, '#C8B9DA'], [112, 34, 22, '#B9C2E0'], [136, 24, 24, '#C8B9DA'], [70, 44, 22, '#C3CBE6']].map(([x, y, w, f]) => R(x, y, w, 80 - y, 2, f) + [0, 1, 2].map(k => R(x + 4, y + 6 + k * 11, 4, 5, 1, '#FFF3C9') + R(x + w - 8, y + 6 + k * 11, 4, 5, 1, '#FFF3C9')).join('')).join('') +
      R(0, 78, 160, 26, 0, '#A9B4D2') + E(40, 94, 20, 4, '#C9D6EC') + E(118, 98, 24, 4, '#C9D6EC') +
      [[30, 62, '#F58CA6'], [80, 56, '#9FD6A8'], [130, 66, '#FFD36E']].map(([x, y, f], i) => L(`M${x},${y} v24 q0,4 -4,3`, INK, 1.6) + P(`M${x - 22},${y + 4} Q${x - 20},${y - 17} ${x},${y - 17} Q${x + 20},${y - 17} ${x + 22},${y + 4} q-5.500,-5 -11,0 q-5.500,-5 -11,0 q-5.500,-5 -11,0 q-5.500,-5 -11,0Z`, f) + (i === 1 ? [-8, 8].map(d => C(x + d, y - 11, 3.4, '#6FAE7F') + C(x + d, y - 11.500, 1.2, '#FFFFFF')).join('') : C(x - 8, y - 7, 2.4, '#FFFFFF') + C(x + 7, y - 10, 2.4, '#FFFFFF')) + E(x + 4, y + 30, 8, 9, ['#8FB7D9', '#FFFDF9', '#C3A1EA'][i]) + C(x + 4, y + 17, 6.500, '#F8D7BE') + C(x + 2, y + 17, 1, INK) + C(x + 7, y + 17, 1, INK)).join('') +
      [[10, 46], [54, 34], [58, 72], [102, 40], [108, 76], [154, 52], [150, 82], [16, 80], [64, 96]].map(([x, y]) => L(`M${x},${y} l-3,8`, '#FFFFFF', 1.4)).join(''),
    // the Cloud Tea Terraces
    () => sky('#FFE1D6', '#FFF0E4') + C(130, 20, 10, '#FFE2A0') + [[54, 22, '#C9E6BA'], [38, 40, '#B5DBAC'], [22, 58, '#A9D3A0'], [6, 76, '#98C992']].map(([x, y, f], i) => P(`M${x},${y + 14} Q${x + 2},${y} ${x + 26},${y} Q${80},${y - 6} ${160 - x - 26},${y} Q${160 - x - 2},${y} ${160 - x},${y + 14} L${170 - x},104 H${x - 10}Z`, f) + L(`M${x + 8},${y + 7} Q80,${y + 1} ${152 - x},${y + 7}`, mix(f, '#5E8F62', .3), 2.4)).join('') +
      puff(14, 62, 1.5) + puff(148, 68, 1.4) + puff(120, 98, 1.6) + puff(34, 100, 1.3) + T('translate(80,82)', E(0, 14, 34, 5, '#FFFFFF') + P('M-19,-8 C-22,16 18,16 15,-8Z', '#FBC4D2', st('#E58FA8', 1.2)) + E(-2, -8, 17, 4.4, '#FFF6EA', st('#E58FA8', 1.2)) + L('M15,-3 q14,-1 -2,11', '#E58FA8', 2.6) + L('M-19,0 q-10,-2 -13,-12', '#E58FA8', 3) + C(-2, -14, 3.4, '#E58FA8') + heart(-2, 3, 5, '#FFFFFF') + L('M-8,-18 q-5,-7 0,-13 q5,-6 0,-12 M6,-18 q5,-7 0,-13', '#FFFFFF', 2.4)) +
      P('M118,82 q10,-10 16,0 q-8,8 -16,0Z', '#E9C58A') + L('M118,82 h13', '#C99A5B', 1),
    // Shell Cove
    () => sky('#CDEAF2', '#E4F4F0') + C(24, 20, 11, '#FFE2A0') + puff(108, 20, .9) + R(0, 46, 160, 26, 0, '#8FCFD9') + L('M10,56 q6,-3 12,0 M118,60 q6,-3 12,0 M146,52 q5,-3 10,0', '#FFFFFF', 1.4) + P('M0,68 Q40,62 80,70 Q120,78 160,68 V104 H0Z', '#F8E3BE') + L('M0,68 Q40,62 80,70 Q120,78 160,68', '#FFFFFF', 3) +
      T('translate(80,86)', E(0, 2, 36, 5, '#E5CB9E') + P('M0,0 L-12,0 C-44,-12 -38,-48 -20,-50 C-18,-62 -4,-64 0,-56 C4,-64 18,-62 20,-50 C38,-48 44,-12 12,0Z', '#FBC4CE', st('#E99AAE', 1.4)) + L('M-6,-2 L-28,-36 M-2,-3 L-14,-52 M0,-3 V-54 M2,-3 L14,-52 M6,-2 L28,-36', '#F3A3B6', 2) + P('M-13,0 Q0,-12 13,0 L9,4 H-9Z', '#FBD5DC', st('#E99AAE', 1.2))) +
      T('translate(131,92)', E(0, 0, 11, 8, '#8FBE8A') + L('M-6,-4 l6,4 l6,-4 M0,0 v7', '#6F9F6C', 1) + C(12, -3, 5, '#B5DBAC') + C(13.500, -4, 1, INK) + E(-7, 7, 4, 2.4, '#B5DBAC') + E(7, 7, 4, 2.4, '#B5DBAC')) +
      T('translate(24,90)', P('M0,-9 L3,-3 L10,-2 L5,3 L6,9 L0,6 L-6,9 L-5,3 L-10,-2 L-3,-3Z', '#F9A37A') + C(-2, 0, 1, INK) + C(3, 0, 1, INK)) + [[44, 96], [112, 100], [150, 80], [10, 76]].map(([x, y]) => E(x, y, 3, 2, '#FFF6EA')).join(''),
    // Balloon Valley
    () => sky('#C4E6F4', '#FDE8EC') + puff(20, 30, .8) + puff(140, 56, .7) + puff(86, 14, .5) + hill(34, 82, 72, 18, '#CFE8BF') + hill(128, 84, 76, 22, '#BFE0B2') + P('M0,92 H160 V104 H0Z', '#B2D8A4') +
      [[12, 88, 24, 10, '#F6E3C6'], [44, 94, 30, 10, '#FBD5DC'], [96, 90, 26, 10, '#FFF3C9'], [128, 94, 28, 10, '#DCEFCB']].map(([x, y, w, h, f]) => R(x, y, w, h, 2, f)).join('') + R(68, 80, 16, 12, 1, '#F58CA6') + P('M66,81 L76,72 L86,81Z', '#E57E9C') + R(73, 85, 6, 7, 1, '#FFFDF9') +
      [[46, 34, 1.15, '#F58CA6', '#FFFDF9'], [112, 28, .9, '#B79BE0', '#FFF3C9'], [138, 52, .5, '#FFD36E', '#F58C7A']].map(([x, y, s, a, b]) => T(`translate(${x},${y}) scale(${s})`, P('M0,-24 C30,-24 26,10 6,22 H-6 C-26,10 -30,-24 0,-24Z', a) + P('M0,-24 C13,-24 12,10 3,22 H-3 C-12,10 -13,-24 0,-24Z', b) + L('M-6,22 L-4,31 M6,22 L4,31', '#8A6A5A', 1) + R(-6, 30, 12, 9, 2, '#C99A6B') + (s > 1 ? C(0, 28, 4, '#FFFFFF') + P('M0,28 l5,1.500 l-5,1.500Z', '#F7B25C') + C(1, 27, .7, INK) : ''))).join(''),
    // Mushroom Wood
    () => sky('#D5E9D4', '#EAF2DC') + [[12, 52], [50, 44], [108, 48], [150, 40]].map(([x, y]) => R(x - 5, y, 10, 50, 3, '#C9DCC0') + C(x, y - 6, 20, '#BBD9B3')).join('') + hill(80, 82, 100, 8, '#BFDDAE') +
      [[36, 90, 1.25, '#F58C8C'], [122, 92, 1.05, '#F9A3BC'], [82, 82, .55, '#C3A1EA']].map(([x, y, s, f]) => T(`translate(${x},${y}) scale(${s})`, P('M-11,4 Q-8,-20 -10,-38 H10 Q8,-20 11,4Z', '#FFF6EA', st('#E0CDB8', 1)) + P('M-36,-34 C-34,-76 34,-76 36,-34 Q0,-24 -36,-34Z', f) + [[-18, -48, 5.500], [6, -58, 6.500], [22, -42, 4.500], [-2, -40, 3.4]].map(([a, b, r]) => C(a, b, r, '#FFFFFF')).join(''))).join('') +
      T('translate(80,96)', P('M-17,0 q2,-20 19,-19 q13,1 14,19Z', '#B98660') + L('M-12,-9 l-5,-5 M-6,-15 l-3,-7 M3,-18 v-7 M10,-14 l5,-6', '#8E6244', 2) + P('M10,-10 q12,1 13,8 q-6,3 -13,2Z', '#F6DFC0') + C(14, -6, 1.3, INK) + C(23, -2, 1.8, INK)) + [[60, 101], [104, 99]].map(([x, y]) => C(x, y, 3.400, '#8C86D6') + C(x + 5, y + 1, 3, '#A9A3E8')).join('') + [[24, 30], [66, 22], [100, 30], [134, 18]].map(([x, y]) => C(x, y, 2.400, '#FFF6C4')).join(''),
    // Moonglow Pond under the northern lights
    () => sky('#4E5488', '#66679C') + P('M0,30 Q40,4 76,24 T160,14 V30 Q120,30 84,44 T0,52Z', '#9FE3C8', 'opacity=".45"') + P('M0,44 Q44,24 86,40 T160,30 V40 Q120,48 90,56 T0,62Z', '#D9A8E8', 'opacity=".4"') + [[12, 10], [34, 20], [58, 8], [96, 12], [118, 26], [148, 8], [138, 40], [20, 36]].map(([x, y]) => C(x, y, 1.1, '#FFF9E0')).join('') +
      C(116, 20, 12, '#FFF3C4') + C(112, 16, 2.600, '#F2E0A8') + hill(20, 64, 52, 16, '#3F5578') + hill(140, 66, 56, 14, '#456084') + R(0, 66, 160, 38, 0, '#5B77AC') + E(80, 84, 70, 17, '#7A97C9') + E(108, 82, 12, 4, '#FFF3C4', 'opacity=".8"') + L('M96,89 h22 M100,93 h12', '#FFF3C4', 1.200) +
      E(40, 90, 10, 3.400, '#7FAE88') + flower(40, 88, 3, '#FBC4D2') + E(56, 80, 7, 2.600, '#7FAE88') +
      R(0, 96, 160, 8, 0, '#3F5578') + T('translate(134,96)', R(-2, -18, 4, 18, 1, '#E9D5C6') + P('M-10,-18 V-24 Q-10,-32 -3,-32 H3 Q10,-32 10,-24 V-18Z', '#F9A3BC') + heart(-3, -24, 2.600, '#FFFDF9') + L('M7,-28 v-8', '#E9D5C6', 1.400) + R(7, -36, 6, 4, 0, '#FFD36E')) + T('translate(66,82) scale(.2)', goose()),
  ];
  // the picture on a card
  const scene = n => `<svg class="card-art" viewBox="0 0 160 104" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${Mail.CARDS[n].place}">${PLACES[n]()}</svg>`;

  /* ---------- envelopes and wax seals ---------- */
  // paper, ink, envelope, flap and wax of each writer
  const STYLE = {
    poppy:   { env: '#FBD9C8', flap: '#F8C7B2', line: '#E5A68E', wax: '#E86A6A', waxD: '#C24E55' },
    waffles: { env: '#F3DDB4', flap: '#EBCF9B', line: '#CFAB70', wax: '#D99A4E', waxD: '#B07730' },
    juniper: { env: '#D8ECF6', flap: '#C5E0EF', line: '#98C0DA', wax: '#5FA8A0', waxD: '#43857F' },
    post:    { env: '#D6EEDB', flap: '#C2E4CA', line: '#96C5A2', wax: '#78A985', waxD: '#598A67' },
    animal:  { env: '#E8D3B9', flap: '#DDC3A2', line: '#BC9B76', wax: '#A8795C', waxD: '#855A40' },
    private: { env: '#FAC6D4', flap: '#F7B2C5', line: '#E28BA5', wax: '#C8436B', waxD: '#9F2C52' },
  };
  const styleOf = l => l.kind === 'private' ? 'private' : l.kind === 'animal' ? 'animal' : STYLE[l.who] ? l.who : 'post';
  const paw = (x, y, s, f) => T(`translate(${x},${y}) scale(${s})`, E(0, 4, 8, 6.500, f) + E(-9, -4, 3.400, 4.200, f) + E(-3.200, -9, 3.400, 4.400, f) + E(3.200, -9, 3.400, 4.400, f) + E(9, -4, 3.400, 4.200, f));
  const EMBLEM = {
    poppy: f => [[0, -8], [7.600, -2.500], [4.700, 6.500], [-4.700, 6.500], [-7.600, -2.500]].map(([x, y]) => C(x, y, 6, f)).join('') + C(0, 0, 4, '#8E3A44'),
    waffles: f => C(-8, -8, 4.500, f) + C(8, -8, 4.500, f) + C(0, 1, 11, f) + C(-4, -1, 1.500, '#B07730') + C(4, -1, 1.500, '#B07730') + E(0, 5, 4.500, 3.200, '#B07730'),
    juniper: f => P('M-10,10 C-10,-4 0,-13 11,-12 C11,0 3,9 -10,10Z', f) + L('M-11,11 L6,-7', '#43857F', 1.600),
    post: f => R(-11, -8, 22, 16, 2.500, f) + L('M-10,-6 L0,2 L10,-6', '#598A67', 1.800),
    animal: f => paw(0, 1, 1, f),
    private: f => heart(0, 1, 11.500, f),
  };
  // a blob of wax with a wavy edge, centered on 0,0
  const wax = kind => { const s = STYLE[kind], n = 11; let d = '';
    for (let i = 0; i <= n; i++) { const a = i / n * 6.283, m = (i - .5) / n * 6.283, r = 26 + (i % 3 === 0 ? 2 : 0); d += i ? ` Q${(Math.cos(m) * 33).toFixed(1)},${(Math.sin(m) * 33).toFixed(1)} ${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}` : `M${r},0`; }
    return P(d + 'Z', s.wax, st(s.waxD, 1.600)) + C(0, 0, 20, 'none', `stroke="${s.waxD}" stroke-width="1.200" opacity=".6"`) + EMBLEM[kind]('#FFF0EA') + E(-13, -15, 6, 3, '#FFFFFF', 'opacity=".45" transform="rotate(-38 -13 -15)"'); };
  const seal = kind => `<svg viewBox="-34 -34 68 68" aria-hidden="true">${wax(kind)}</svg>`;
  // what is stuck on the front of an envelope
  const stamp = kind => `<g transform="translate(246,16)">${R(0, 0, 40, 46, 2, '#FFFDF9', 'stroke="#FFFDF9" stroke-width="5" stroke-dasharray="1 6" stroke-linecap="round"')}${R(4, 4, 32, 38, 2, STYLE[kind].flap)}${kind === 'juniper' ? `<svg x="4" y="6" width="32" height="34" viewBox="-48 -178 96 102">${goose()}</svg>` : T('translate(20,23) scale(.8)', EMBLEM[kind](STYLE[kind].wax))}</g>`;
  // the front of a closed envelope, for the list
  const mini = kind => { const s = STYLE[kind]; return `<svg class="mini" viewBox="0 0 64 46" aria-hidden="true">${R(2, 3, 60, 40, 5, s.env, st(s.line, 1.800))}${L('M4,41 L25,23 M60,41 L39,23', s.line, 1.200)}${P('M3,5 L32,28 L61,5', s.flap, st(s.line, 1.800))}${T('translate(32,27) scale(.34)', wax(kind))}</svg>`; };
  // the big envelope in three layers, so that the flap can swing and the paper can rise between them
  const envBack = kind => `<svg viewBox="0 0 300 200" aria-hidden="true">${R(2, 2, 296, 196, 12, mix(STYLE[kind].env, '#8A5F66', .14), st(STYLE[kind].line, 2))}</svg>`;
  const envFront = kind => { const s = STYLE[kind]; return `<svg viewBox="0 0 300 200" aria-hidden="true">${P('M2,14 L150,122 L298,14 V188 Q298,198 288,198 H12 Q2,198 2,188Z', s.env, st(s.line, 2))}${L('M4,194 L120,104 M296,194 L180,104', s.line, 1.600)}${kind === 'juniper' ? L('M12,190 H288', '#F58CA6', 5, 'stroke-dasharray="14 14"') : ''}${kind === 'private' ? [[40, 150], [262, 140], [70, 176], [232, 178]].map(([x, y]) => heart(x, y, 6, '#FFFFFF', 'opacity=".8"')).join('') : ''}</svg>`; };
  const envFlap = kind => { const s = STYLE[kind]; return `<svg viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden="true">${P('M3,3 H297 L158,114 Q150,120 142,114Z', s.flap, st(s.line, 2))}</svg>`; };
  // a satin bow for the top of a private letter
  const satin = () => `<svg class="satin" viewBox="-60 -24 120 56" aria-hidden="true">${P('M-4,0 C-14,-20 -48,-24 -46,-4 C-44,16 -14,12 -4,2Z M4,0 C14,-20 48,-24 46,-4 C44,16 14,12 4,2Z', '#E86A93', st('#C24E76', 1.600))}${P('M-10,-3 C-20,-13 -38,-14 -38,-5 C-32,-2 -20,-1 -10,-1Z M10,-3 C20,-13 38,-14 38,-5 C32,-2 20,-1 10,-1Z', '#F9A3BC')}${P('M-4,6 L-24,30 L-14,26 L-10,32 L2,8Z M4,6 L24,30 L14,26 L10,32 L-2,8Z', '#E86A93', st('#C24E76', 1.400))}${R(-8, -7, 16, 16, 7, '#F48FB0', st('#C24E76', 1.600))}</svg>`;
  // the border along the top of each writer's paper
  const trim = kind => {
    const w = 320, at = Array.from({ length: 9 }, (_, i) => 20 + i * 35);
    const art = kind === 'poppy' ? L('M4,18 Q40,6 76,18 T148,18 T220,18 T292,18 T330,18', '#9CCB9A', 2) + at.map((x, i) => flower(x, i % 2 ? 13 : 19, i % 2 ? 4.500 : 6, ['#F36C6C', '#F9A3BC', '#FFD36E'][i % 3])).join('')
      : kind === 'waffles' ? at.map((x, i) => i % 2 ? T(`translate(${x},16) scale(.62)`, C(-8, -8, 5, '#D7A87F') + C(8, -8, 5, '#D7A87F') + C(0, 0, 11, '#D7A87F') + C(-4, -2, 1.600, INK) + C(4, -2, 1.600, INK) + E(0, 4, 4.500, 3, '#FBEBD8')) : R(x - 10, 7, 20, 19, 5, '#F2C879', st('#D9A652', 1.200)) + L(`M${x - 3},9 v15 M${x + 3},9 v15 M${x - 8},13 h16 M${x - 8},20 h16`, '#D9A652', 1.200)).join('')
      : kind === 'juniper' ? Array.from({ length: 17 }, (_, i) => P(`M${i * 20},4 h11 l-6,12 h-11Z`, i % 2 ? '#8FB7D9' : '#F58CA6')).join('')
      : kind === 'animal' ? at.slice(0, 8).map((x, i) => paw(x, i % 2 ? 12 : 20, .66, '#C9A184')).join('')
      : kind === 'post' ? L('M6,8 H314 M6,13 H314', '#96C5A2', 1.400) + R(126, 2, 68, 24, 6, '#D6EEDB', st('#96C5A2', 1.400)) + T('translate(160,14) scale(.8)', EMBLEM.post('#78A985'))
      : at.map((x, i) => heart(x, i % 2 ? 12 : 18, i % 2 ? 5 : 7, i % 2 ? '#F9A3BC' : '#E86A93')).join('');
    return `<svg class="trim" viewBox="0 0 ${w} 28" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${art}</svg>`;
  };

  /* ---------- the mailbox on the farm: stands on 0,0, about 40 wide and 60 tall ---------- */
  // with mail waiting, the flag goes up and an envelope peeks out
  function mailbox(n) {
    const pk = '#F8A9C0', pl = '#FBC9D5', pd = '#D9688C', wood = '#E9D0B4', woodD = '#C9A987';
    const flag = n ? L('M16,-38 V-62', woodD, 2.600) + P('M16,-62 h14 l-3.500,5 l3.500,5 h-14Z', '#FFD36E', st('#E3AE45', 1.200)) : L('M16,-36 H32', woodD, 2.600) + P('M32,-36 v9 h-9 v-9Z', '#FFD36E', st('#E3AE45', 1.200));
    const door = n ? P('M-19,-28 V-42 Q-19,-52 -10,-52 Q-1,-52 -1,-42 V-28Z', '#8E5F6A') + T('translate(-11,-38) rotate(-9)', R(-11, -8, 22, 15, 2, '#FFFDF9', st('#D5B7A5', 1.100)) + L('M-11,-7 L0,1 L11,-7', '#D5B7A5', 1.100) + heart(0, 1, 3.400, '#E86A93')) + P('M-20,-27 H0 L4,-22 H-24Z', pl, st(pd, 1.200))
      : P('M-19,-28 V-42 Q-19,-52 -10,-52 Q-1,-52 -1,-42 V-28Z', pl, st(pd, 1.200)) + heart(-10, -40, 4.500, pd) + C(-10, -48, 1.600, pd);
    return shadow(17, 4) + R(-3.500, -28, 7, 28, 2.500, wood, st(woodD, 1.200)) + E(-9, -2, 5, 2.600, '#9CCB9A') + flower(-10, -6, 3.200, '#FFFFFF') + flower(10, -4, 2.800, '#FBC4D2') +
      P('M-10,-52 H8 Q19,-52 19,-40 V-27 H-10Z', pk, st(pd)) + door + flag +
      (n ? `<g transform="translate(2,-64)"><g class="bubble">${C(0, 0, 10.500, '#B8476B', 'stroke="#FFFFFF" stroke-width="2.400"')}<text y="4.500" text-anchor="middle" font-size="13" font-weight="600" fill="#FFFFFF">${n > 9 ? '9+' : n}</text></g></g>` : '');
  }
  // the envelope that peeks out of the garden mailbox
  const peek = () => `<g transform="translate(-7,-60)"><g class="bubble">${R(-13, -9, 26, 18, 2.500, '#FFFDF9', st('#D5B7A5', 1.200))}${L('M-13,-8 L0,2 L13,-8', '#D5B7A5', 1.200)}${heart(0, 2, 4, '#E86A93')}</g></g>`;

  /* ---------- decor that only comes by post ---------- */
  const gift = (name, from, w, h, art, more = {}) => ({ name, gift: from, in: 'room', w, h, art, ...more });
  const ITEMS = {
    suitcase: gift('Juniper\'s suitcase', 'All 12 postcards', 66, 62, () => shadow(30, 4) + L('M-10,-40 V-48 Q-10,-53 -5,-53 H5 Q10,-53 10,-48 V-40', '#A2764A', 4) + R(-31, -42, 62, 42, 9, '#C99A6B', st('#A2764A')) + R(-22, -42, 6, 42, 0, '#E9C58A') + R(16, -42, 6, 42, 0, '#E9C58A') +
      T('translate(-4,-26) rotate(-10)', R(-10, -8, 20, 15, 3, '#CDE9F4') + P('M-8,5 L-2,-4 L3,2 L5,-1 L9,5Z', '#8FBE9C')) + T('translate(8,-13) rotate(12)', C(0, 0, 8, '#FBD5DC') + heart(0, 0, 4.500, '#E86A93')) + T('translate(-13,-9) rotate(8)', R(-7, -5, 14, 10, 2, '#FFF3C9') + L('M-4,0 h8', '#E99A7A', 1.600)) +
      P('M24,-42 Q34,-56 30,-60 Q24,-52 24,-42Z', '#FFFEFB', st('#D9C8C0', 1)), { in: 'room yard' }),
    giftbouquet: gift('Gift bouquet', 'By post', 52, 76, () => shadow(16, 3) + [[-17, -52, '#F58CA6'], [0, -63, '#E86A93'], [17, -52, '#FBC4D2'], [-9, -42, '#FFFFFF'], [9, -42, '#C3A1EA']].map(([x, y, f]) => L(`M0,-14 L${x},${y}`, '#8DB98A', 2.400) + flower(x, y, 6.400, f)).join('') + P('M-22,-44 L-4,0 H4 L22,-44 Q0,-26 -22,-44Z', '#FFF6EA', st('#E2CDB8')) + L('M-12,-32 L-2,-8 M12,-32 L2,-8', '#F3E3D0', 1.600) + bow(0, -15, .85, '#F58CA6', '#C24E76')),
    bigbow: gift('Big satin bow', 'By post', 96, 76, () => T('translate(0,-42) scale(2.200)', bow(0, 0, 1, '#F58CA6', '#C24E76') + P('M-13,-5 Q-9,-7 -4,-2 L-11,0Z M13,-5 Q9,-7 4,-2 L11,0Z', '#FBC4D2')), { layer: 'wall' }),
    wreath: gift('Flower wreath', 'From Poppy', 62, 66, () => T('translate(0,-32)', C(0, 0, 22, 'none', 'stroke="#A9D3A0" stroke-width="9"') + Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.283; return flower(Math.cos(a) * 22, Math.sin(a) * 22, i % 3 ? 4.600 : 6, ['#F36C6C', '#F9A3BC', '#FFD36E'][i % 3]); }).join('') + bow(0, 22, .8, '#F58CA6', '#C24E76') + L('M0,-31 V-24', '#C9A987', 2)), { layer: 'wall' }),
    birdhouse: gift('Little birdhouse', 'From Waffles', 46, 84, () => shadow(12, 3) + R(-3, -38, 6, 38, 2, '#C9A48A') + R(-17, -66, 34, 30, 5, '#FFF0D0', st('#E0C59A')) + P('M-23,-63 L0,-84 L23,-63Z', '#D99A4E', st('#B07730')) + L('M-12,-70 l5,5 M-2,-77 l8,8 M8,-70 l5,5', '#B07730', 1.200) + C(0, -52, 7.500, '#8E6A62') + L('M0,-42 h9', '#B07730', 2.400) + E(11, -46, 5.500, 4.500, '#9FCBEF') + C(14, -50, 3.400, '#9FCBEF') + C(15, -51, .8, INK) + P('M17,-50 l4,1 l-4,1.600Z', '#F7B25C'), { in: 'yard farm' }),
  };
  // a postcard in a frame, to hang on the wall
  PLACES.forEach((art, n) => ITEMS['postcard.' + n] = gift(Mail.CARDS[n].place, 'Postcard', 78, 58, () => R(-38, -54, 76, 54, 5, '#FFFDF9', st('#DCC2A2', 1.600)) + `<svg x="-34" y="-50" width="68" height="46" viewBox="0 0 160 104" preserveAspectRatio="xMidYMid slice">${art()}</svg>` + C(0, -54, 3, '#F58CA6', 'stroke="#C24E76" stroke-width="1"'), { layer: 'wall' }));
  Object.assign(Art.ITEMS, ITEMS);

  window.MailArt = { goose, juniper, gooseFace, scene, PLACES, styleOf, seal, stamp, mini, envBack, envFront, envFlap, satin, trim, mailbox, peek };
})();
