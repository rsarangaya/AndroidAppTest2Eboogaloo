// Poppy and Waffles, drawn as SVG. Feet at (0,0), about 170 tall: a little smaller than the player.
(function () {
  const { P, C, E, R, L, T, heart, flower, bow, shadow } = Art;
  const INK = '#5A3F44', cheek = (x, y, o = .7) => E(x, y, 7, 4.4, '#F58FA8', `opacity="${o}"`);
  const st = (c, w = 1.4) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round"`;
  const blink = s => `<g class="blink">${s}</g>`;
  const eye = (x, y, rx = 5, ry = 6.6) => E(x, y, rx, ry, INK) + C(x + rx * .35, y - ry * .42, rx * .42, '#FFFFFF') + C(x - rx * .35, y + ry * .35, rx * .2, '#FFFFFF');
  const star = (x, y, r, f) => P(`M${x},${y - r} L${x + r * .28},${y - r * .28} L${x + r},${y} L${x + r * .28},${y + r * .28} L${x},${y + r} L${x - r * .28},${y + r * .28} L${x - r},${y} L${x - r * .28},${y - r * .28}Z`, f);
  // eyes and brows for each mood; x is the distance from the middle, y the height
  function eyes(mood, x, y, brow) {
    const two = f => f(-1) + f(1);
    if (mood === 'excited') return blink(two(k => eye(k * x, y, 6.2, 7.8) + star(k * x + 2, y - 2.6, 3.6, '#FFFFFF'))) + two(k => L(`M${k * (x - 6)},${y - 15} q${k * 6},-5 ${k * 12},-1`, brow, 2.4));
    if (mood === 'shy') return two(k => L(`M${k * x - 6},${y} q6,6 12,0`, INK, 2.8) + L(`M${k * x + k * 6},${y + 1} l${k * 3},3`, INK, 1.8)) + two(k => L(`M${k * (x - 6)},${y - 9} q${k * 6},-4 ${k * 11},1`, brow, 2.2));
    if (mood === 'thoughtful') return blink(two(k => eye(k * x + 1.6, y - 1, 4.8, 6))) + L(`M${-x - 6},${y - 11} q6,-3 12,0`, brow, 2.4) + L(`M${x - 5},${y - 15} q7,-6 13,0`, brow, 2.4);
    if (mood === 'sleepy') return two(k => L(`M${k * x - 6},${y + 1} q6,4 12,0`, INK, 2.8)) + two(k => L(`M${k * (x - 5)},${y - 9} h${k * 10}`, brow, 2.2));
    return blink(two(k => eye(k * x, y))) + two(k => L(`M${k * (x - 5)},${y - 12} q${k * 5},-3 ${k * 10},0`, brow, 2));
  }
  const mouth = (mood, y) => mood === 'excited' ? P(`M-8,${y - 2} Q0,${y + 1} 8,${y - 2} Q6,${y + 11} 0,${y + 11} Q-6,${y + 11} -8,${y - 2}Z`, '#8E4A57') + E(0, y + 7, 4.4, 3, '#F58FA8')
    : mood === 'shy' ? L(`M-5,${y + 2} q2.500,-3 5,0 q2.500,3 5,0`, '#8E4A57', 1.8)
      : mood === 'thoughtful' ? E(2, y + 2, 3, 3.4, '#8E4A57')
        : mood === 'sleepy' ? E(0, y + 2, 3.4, 4, '#8E4A57')
          : L(`M-6,${y} q3,5 6,0 q3,5 6,0`, '#8E4A57', 2);
  // arms by mood: paws up when excited, together when shy, one at the chin when thinking
  function arms(mood, sleeve, paw, edge) {
    const arm = (d, x, y) => L(d, edge, 14) + L(d, sleeve, 11.6) + C(x, y, 7.4, paw);
    if (mood === 'excited') return arm('M-18,-62 Q-34,-66 -38,-84', -39, -87) + arm('M18,-62 Q34,-66 38,-84', 39, -87);
    if (mood === 'shy') return arm('M-20,-62 Q-24,-42 -6,-42', -5, -42) + arm('M20,-62 Q24,-42 6,-42', 5, -42);
    if (mood === 'thoughtful') return arm('M-20,-62 Q-30,-48 -26,-34', -26, -32) + arm('M20,-62 Q34,-50 18,-66', 16, -68);
    return arm('M-20,-62 Q-32,-50 -29,-34', -29, -32) + arm('M20,-62 Q32,-50 29,-34', 29, -32);
  }

  /* ---------- Poppy: a fox who runs a flower cart ---------- */
  function poppy(mood) {
    const fur = '#F8AD78', dark = '#D9825A', cream = '#FFF5EA', sock = '#8A5650';
    const tail = P('M14,-30 C52,-20 78,-46 66,-80 C62,-94 50,-96 46,-90 C56,-74 46,-50 16,-52Z', fur, st(dark)) + P('M66,-80 C62,-94 50,-96 46,-90 C52,-82 53,-74 50,-68 L58,-72 L58,-64 L68,-68Z', cream);
    const legs = [-1, 1].map(k => R(k * 11 - 6, -24, 12, 20, 5, sock) + E(k * 12, -4, 11, 6, sock) + L(`M${k * 12 - 4},-3 v3 M${k * 12 + 3},-3 v3`, '#B98078', 1.2)).join('');
    const body = P('M-17,-80 Q0,-86 17,-80 L27,-24 Q0,-14 -27,-24Z', cream, st('#E9CFB8')) +
      P('M-12,-68 H12 L13,-54 H19 L23,-24 Q0,-14 -23,-24 L-19,-54 H-13Z', '#9CCB9A', st('#6FA87C')) + L('M-12,-68 L-15,-80 M12,-68 L15,-80', '#6FA87C', 3) +
      R(-11, -45, 22, 15, 5, '#C3E3B6', st('#6FA87C', 1.1)) + L('M-3,-45 v-7 M5,-45 l2,-6', '#6FA87C', 1.6) + flower(-3, -53, 3.6, '#FFFFFF') + flower(8, -52, 3.2, '#C3A1EA') +
      L('M-19,-54 H19', '#6FA87C', 2.2);
    const ears = [-1, 1].map(k => T(`scale(${k},1)`, P('M10,-146 Q20,-182 42,-190 Q52,-166 46,-126 Q30,-144 10,-146Z', fur, st(dark)) + P('M20,-146 Q27,-170 39,-177 Q43,-160 40,-138Z', '#FCD3C4') + P('M30,-183 Q36,-189 42,-190 Q46,-183 47,-174 Q37,-175 30,-183Z', sock))).join('');
    const face = P('M0,-158 C32,-158 46,-136 46,-116 L57,-106 L45,-102 L51,-94 C38,-84 20,-76 0,-76 C-20,-76 -38,-84 -51,-94 L-45,-102 L-57,-106 L-46,-116 C-46,-136 -32,-158 0,-158Z', fur, st(dark)) +
      P('M-48,-105 C-30,-110 -14,-108 0,-94 C14,-108 30,-110 48,-105 L45,-102 L51,-94 C38,-84 20,-76 0,-76 C-20,-76 -38,-84 -51,-94 L-45,-102Z', cream) +
      E(-20, -134, 7, 3.6, cream, 'transform="rotate(-14 -20 -134)"') + E(20, -134, 7, 3.6, cream, 'transform="rotate(14 20 -134)"') +
      P('M-10,-158 Q0,-150 -2,-142 Q6,-150 12,-156Z', dark, 'opacity=".55"');
    const scarf = P('M-20,-80 Q0,-68 20,-80 L16,-72 Q0,-62 -16,-72Z', '#F9A3BC', st('#E57E9C', 1.1)) + P('M-3,-69 L-10,-54 L-1,-59 L2,-68Z M2,-69 L9,-56 L11,-64 L5,-70Z', '#F9A3BC', st('#E57E9C', 1));
    // the poppy behind her ear
    const bloom = T('translate(36,-148)', E(-10, 5, 9, 4.4, '#9CCB9A', 'transform="rotate(30 -10 5)"') + [[0, -8], [8, -1], [4, 8], [-7, 5], [-7, -5]].map(([x, y]) => C(x, y, 8, '#F36C6C')).join('') + C(0, 0, 6.4, '#FF9C8A') + C(0, 0, 3.6, '#6E3A4A') + C(-1, -1, 1.1, '#FFE2A0'));
    return tail + legs + body + scarf + ears + face + cheek(-29, -103, mood === 'shy' ? .95 : .65) + cheek(29, -103, mood === 'shy' ? .95 : .65) + eyes(mood, 19, -117, '#B2603F') +
      E(0, -101, 5.4, 4, '#6E3A44') + C(-1.6, -102.400, 1.4, '#FFFFFF') + L('M0,-97 v3', '#8E4A57', 1.6) + mouth(mood, -93) + bloom + arms(mood, cream, sock, '#E9CFB8');
  }

  /* ---------- Waffles: a sleepy bear who bakes ---------- */
  function waffles(mood) {
    const fur = '#D7A87F', dark = '#B4845E', muz = '#FBEBD8', knit = '#FFF4DD', rib = '#E8CFA6';
    const legs = [-1, 1].map(k => R(k * 14 - 10, -26, 20, 24, 8, fur, st(dark)) + E(k * 15, -4, 14, 7, fur, st(dark)) + E(k * 15, -3, 7, 3.6, muz)).join('');
    const body = P('M-24,-82 Q0,-92 24,-82 C36,-64 38,-40 33,-22 Q0,-12 -33,-22 C-38,-40 -36,-64 -24,-82Z', knit, st(rib)) +
      L('M-33,-24 Q0,-14 33,-24', rib, 7) + L('M-28,-23 v6 M-18,-20 v6 M-8,-18 v6 M2,-18 v6 M12,-19 v6 M22,-21 v6 M30,-23 v5', knit, 2) +
      [-14, 0, 14].map(x => L(`M${x - 3},-70 q6,5 0,10 q-6,5 0,10 q6,5 0,10 q-6,5 0,9 M${x + 3},-70 q-6,5 0,10 q6,5 0,10 q-6,5 0,10 q6,5 0,9`, rib, 1.4)).join('');
    const ears = [-36, 36].map(x => C(x, -148, 17, fur, st(dark)) + C(x, -147, 9, '#F2BFAE')).join('');
    const face = E(0, -116, 49, 43, fur, st(dark)) + P('M-9,-158 q4,-12 11,-8 q-5,2 -3,7 q6,-7 11,-3 q-6,2 -6,6Z', fur, st(dark, 1.2)) + E(0, -99, 24, 17, muz);
    // flour on one cheek and a dusting on the sweater: he bakes
    const flour = [[27, -97, 3], [32, -101, 1.8], [30, -93, 1.4], [-16, -30, 2.6], [-10, -34, 1.6]].map(([x, y, r]) => C(x, y, r, '#FFFFFF', 'opacity=".9"')).join('');
    const zzz = mood === 'sleepy' ? `<g class="bubble">${L('M42,-160 h9 l-9,10 h9 M55,-176 h7 l-7,8 h7', '#8A7BB0', 2.4)}</g>` : '';
    return legs + body + ears + face + cheek(-31, -102, mood === 'shy' ? .95 : .6) + cheek(31, -102, mood === 'shy' ? .95 : .6) + eyes(mood, 20, -121, '#8E6244') +
      E(0, -108, 8, 5.6, '#6E4A44') + E(-2.600, -110, 2.4, 1.4, '#FFFFFF', 'opacity=".8"') + L('M0,-103 v5', '#8E4A57', 1.6) + mouth(mood, -97) + flour + zzz +
      P('M-24,-82 Q0,-68 24,-82 Q22,-90 0,-86 Q-22,-90 -24,-82Z', knit, st(rib)) + arms(mood, knit, fur, rib);
  }

  const draw = (who, mood = 'happy') => shadow(36, 6) + (who === 'poppy' ? poppy : waffles)(mood);
  // large, for conversations
  const portrait = (who, mood) => `<svg class="portrait-art" viewBox="-70 -194 140 152" role="img" aria-label="${Game.NEIGHBORS[who].name}, ${mood}">${(who === 'poppy' ? poppy : waffles)(mood)}</svg>`;
  // just the head, for small tags
  const face = (who, mood = 'happy') => `<svg class="th" viewBox="-60 -190 120 122" aria-hidden="true">${(who === 'poppy' ? poppy : waffles)(mood)}</svg>`;
  window.Friends = { draw, portrait, face };
})();
