// The café: its room, the treats she makes and the things she makes them in. All SVG.
(function () {
  const { P, C, E, R, L, T, mix, heart, flower, bow, shadow, leaf, head } = Art;
  const st = (c, w = 1.8) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round"`;
  const GR = '#9CCB9A', GD = '#7FB58A';
  const RIBBONS = ['#F58CA6', '#C3A1EA', '#9FCBEF', '#9FDDBE', '#FFD66B'];
  const strawberry = (x, y, s) => T(`translate(${x},${y}) scale(${s})`, P('M0,12 C-12,5 -12,-7 -6,-8 C-2,-9 2,-9 6,-8 C12,-7 12,5 0,12Z', '#F2677F', st('#D9506B', 1)) + P('M-8,-7 L-3,-12 L0,-8 L3,-12 L8,-7 L2,-5 L-2,-5Z', GD) + [[-4, -1], [1, 3], [5, -2], [-1, 7]].map(p => E(p[0], p[1], .9, 1.4, '#FFF3D6')).join(''));
  const blueberry = (x, y, r = 7) => C(x, y, r, '#8E9FE0', st('#7183C8', 1)) + C(x - r * .3, y - r * .35, r * .28, '#FFFFFF', 'opacity=".85"') + L(`M${x - 2},${y + 1} l2,-2 l2,2`, '#5B6AAE', 1.2);

  /* ---------- what she can put on a cake or muffin ---------- */
  const STAMPS = {
    cream: { name: 'Cream', art: () => E(0, 3, 12, 6, '#FFFDF8', st('#EFDCC8', 1.2)) + E(0, -2, 8.500, 5, '#FFFDF8', st('#EFDCC8', 1.2)) + P('M-5,-5 Q0,-15 3,-11 Q1,-9 5,-6 Q0,-2 -5,-5Z', '#FFFDF8', st('#EFDCC8', 1.2)) },
    berry: { name: 'Berry', art: () => strawberry(0, 0, .85) },
    heart: { name: 'Heart', art: () => heart(0, 0, 10, '#F58CA6', st('#FFFFFF', 1.6)) },
    sprinkles: { name: 'Sprinkles', art: () => [[-9, -5, 30, '#F58CA6'], [2, -8, -40, '#9FCBEF'], [9, -2, 70, '#FFD66B'], [-4, 3, -10, '#C3A1EA'], [6, 7, 25, '#9FDDBE'], [-11, 6, -60, '#FFB48E'], [0, -1, 80, '#F58CA6']].map(([x, y, a, f]) => R(x - 3.500, y - 1.4, 7, 2.8, 1.4, f, `transform="rotate(${a} ${x} ${y})"`)).join('') },
    flower: { name: 'Flower', art: () => flower(0, 0, 6.5, '#FFC9D8', '#FFE7A8') },
  };
  const decoration = list => (list || []).map(([id, x, y, a]) => `<g transform="translate(${x},${y}) rotate(${a || 0})">${STAMPS[id].art()}</g>`).join('');

  /* ---------- flowers in a wrap or a vase; stems are {color, kind, x, y} around (0,0) at the bottom ---------- */
  const KNOT = -46;
  const stem = (s, i) => L(`M0,${KNOT + 14} Q${s.x * .25},${(s.y + KNOT) / 2} ${s.x},${s.y}`, GD, 4) + leaf(s.x * .45, (s.y + KNOT) / 2 + 6, 26, (s.x < 0 ? -1 : 1) * 46 + i * 5, GR, .3) +
    T(`translate(${s.x},${s.y}) rotate(${s.x / 4})`, s.kind === 'lavender' ? L('M0,20 L0,-16', GD, 3) + [0, 1, 2, 3, 4].map(k => E(-4, 10 - k * 7, 5.6 - k * .5, 4.2, '#C3A6E6') + E(4, 7 - k * 7, 5.6 - k * .5, 4.2, '#D6C0F0')).join('') + C(0, -22, 3.4, '#C3A6E6')
      : head(s.kind, s.color, s.kind === 'rose' ? 17 : 18, i));
  const wrapBack = P('M-52,-92 Q0,-70 52,-92 L12,2 H-12Z', '#EBD3B0', st('#D4B68C'));
  const wrapFront = ribbon => P('M-52,-92 Q-20,-52 6,-42 L-12,2Z', '#F6E2C2', st('#D4B68C')) + P('M52,-92 Q20,-50 -16,-34 L12,2 H-12Z', '#F9EBD2', st('#D4B68C')) + (ribbon ? '' : '') ;
  const vaseBack = E(0, -62, 25, 7, '#E6F4FA', st('#A9CFE0'));
  const vaseFront = P('M-25,-62 H25 L22,-52 C42,-38 40,0 20,2 H-20 C-40,0 -42,-38 -22,-52Z', '#CDE9F4', `fill-opacity=".72" ${st('#96C2D8', 2)}`) + L('M-27,-30 Q-28,-10 -18,-5', '#FFFFFF', 3.4) + L('M-25,-62 H25', '#96C2D8', 3);
  function bunch(vase, stems, ribbon) {
    const tie = ribbon != null ? `<g class="tie">${bow(0, vase ? -52 : KNOT + 6, 2, RIBBONS[ribbon], mix(RIBBONS[ribbon], '#8A5F66', .3))}</g>` : '';
    return (vase ? vaseBack : wrapBack) + stems.map(stem).join('') + (vase ? vaseFront : wrapFront()) + tie;
  }
  // where stems go when she makes it quickly
  const SPOTS = { posy: [[-30, -112], [28, -116], [0, -136]], bouquet: [[-30, -108], [30, -112], [0, -138]] };

  /* ---------- the treats, standing on (0,0), about 110 wide ---------- */
  const jarShape = 'M-34,-80 H34 V-74 C46,-70 46,-62 46,-52 V-14 Q46,0 32,0 H-32 Q-46,0 -46,-14 V-52 C-46,-62 -46,-70 -34,-74Z';
  const jar = () => shadow(46, 8) + P(jarShape, '#F9C0CE') + P('M-43,-62 Q-20,-70 0,-63 Q22,-56 43,-64 V-15 Q43,-3 31,-3 H-31 Q-43,-3 -43,-15Z', '#EE6E86') +
    [[-28, -20], [-18, -48], [28, -36], [20, -14], [-34, -40]].map(p => E(p[0], p[1], 2, 3, '#FFD9B0', 'opacity=".9"')).join('') + P(jarShape, 'none', st('#C98796', 2.4)) + L('M-36,-54 V-18', '#FFFFFF', 4, 'opacity=".8"') +
    R(-24, -46, 48, 32, 9, '#FFF9F2', st('#EBD3B4')) + strawberry(0, -30, 1) +
    P('M-44,-78 Q-52,-92 -34,-96 Q0,-106 34,-96 Q52,-92 44,-78 Q36,-86 28,-79 Q19,-87 10,-80 Q0,-88 -10,-80 Q-19,-87 -28,-79 Q-36,-86 -44,-78Z', '#FFF4EA', st('#E5A9B8')) +
    [-22, -6, 10, 26].map(x => L(`M${x - 4},-99 l4,16`, '#F9B4C6', 5)).join('') + L('M-34,-81 H34', '#D9506B', 3) + bow(24, -80, 1, '#F58CA6', '#D9506B');
  const cake = deco => shadow(56, 8) + E(0, -4, 30, 6, '#EBD9C8') + R(-7, -18, 14, 14, 3, '#F6E8DA') + E(0, -19, 62, 10, '#FFFDF9', st('#E6D3C2')) +
    P('M-52,-72 V-30 C-52,-13 52,-13 52,-30 V-72Z', '#E9A867', st('#C98B50')) + L('M-52,-48 C-30,-36 30,-36 52,-48', '#FFF6E6', 7) +
    [[-36, -32], [-10, -28], [22, -30], [40, -36], [-24, -58], [14, -56], [34, -60]].map(p => E(p[0], p[1], 3, 1.8, '#F58C4A')).join('') +
    P('M-52,-72 C-52,-95 52,-95 52,-72 V-62 Q46,-52 40,-64 Q34,-70 28,-60 Q22,-48 14,-60 Q8,-66 0,-58 Q-8,-50 -14,-61 Q-22,-68 -28,-56 Q-36,-48 -40,-63 Q-48,-70 -52,-62Z', '#FFF8EC', st('#EBD3B4')) +
    E(0, -73, 46, 12.500, '#FFFDF6') + decoration(deco);
  const muffin = deco => shadow(44, 7) + P('M-38,-46 H38 L28,0 H-28Z', '#F9BFCD', st('#E58FA6')) + L('M-25,-42 L-19,-4 M-9,-42 L-7,-4 M9,-42 L7,-4 M25,-42 L19,-4', '#FFE1E8', 4) +
    P('M-50,-50 C-58,-72 -36,-82 -30,-80 C-28,-102 -6,-104 2,-98 C16,-108 38,-96 36,-82 C54,-82 60,-60 48,-50 C46,-40 30,-40 20,-44 C8,-36 -8,-38 -16,-44 C-28,-38 -48,-40 -50,-50Z', '#F0C27B', st('#D29B55')) +
    [[-30, -62, 6], [-6, -80, 7], [22, -70, 6.5], [2, -54, 6], [36, -56, 5], [-16, -52, 4.6], [14, -90, 4.6]].map(p => blueberry(...p)).join('') + L('M-38,-70 q6,-6 12,-5 M8,-64 q5,-3 9,0', '#FFE4B0', 3) + decoration(deco);
  const glassShape = 'M-32,-96 H32 L23,-6 Q22,0 14,0 H-14 Q-22,0 -23,-6Z';
  const shake = () => shadow(32, 6) + P('M13,-96 L27,-142 L40,-140', 'none', 'stroke="#FFFFFF" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"') + L('M16,-106 l8,3 M20,-119 l8,3 M24,-132 l8,3', '#F58CA6', 4) +
    P(glassShape, '#FBC3D0') + P('M-29,-70 Q-10,-78 4,-68 Q18,-60 28,-72 L22,-8 Q21,-3 14,-3 H-14 Q-21,-3 -22,-8Z', '#F79DB0') + [[-10, -30], [12, -48], [-4, -55], [8, -18]].map(p => E(p[0], p[1], 2, 3, '#F2677F')).join('') +
    P(glassShape, 'none', st('#C98796', 2.4)) + L('M-23,-82 L-17,-14', '#FFFFFF', 4, 'opacity=".8"') +
    [[-20, -100, 14], [20, -100, 13], [-4, -108, 17], [8, -119, 11], [-4, -126, 8]].map(p => C(p[0], p[1], p[2], '#FFFDF8', st('#EFDCC8', 1.2))).join('') + strawberry(-30, -96, 1.2) + heart(-2, -134, 6, '#F58CA6');
  const DEFAULT_DECO = { cake: [['cream', -26, -76], ['cream', 26, -76], ['berry', 0, -80], ['heart', 0, -40]], muffins: [['cream', 0, -100], ['heart', 0, -112]] };
  const defaultStems = id => SPOTS[id].map(([x, y], i) => ({ kind: id === 'posy' ? 'tulip' : i === 2 ? 'lavender' : 'rose', color: 'pink', x, y }));
  // o may carry her own decoration, stems and ribbon
  function draw(id, o = {}) {
    if (id === 'jam') return jar();
    if (id === 'shake') return shake();
    if (id === 'cake') return cake(o.deco || DEFAULT_DECO.cake);
    if (id === 'muffins') return muffin(o.deco || DEFAULT_DECO.muffins);
    return bunch(id === 'bouquet', o.stems || defaultStems(id), o.ribbon == null ? 0 : o.ribbon);
  }
  const BOX = { jam: '-58 -112 116 120', shake: '-60 -150 120 158', cake: '-66 -106 132 114', muffins: '-62 -118 124 126', posy: '-62 -164 124 172', bouquet: '-62 -164 124 172' };
  const thumb = (id, o) => `<svg class="th" viewBox="${BOX[id]}" aria-hidden="true">${draw(id, o)}</svg>`;

  /* ---------- filling: the level is 0 to 1 of the vessel, with the dotted line where to stop ---------- */
  const VESSELS = {
    jam: { name: 'jar', fill: '#EE6E86', top: '#F79DB0', d: 'M-66,-168 H66 V-156 C88,-148 90,-130 90,-112 V-22 Q90,0 66,0 H-66 Q-90,0 -90,-22 V-112 C-90,-130 -88,-148 -66,-156Z', h: 168, lip: R(-74, -180, 148, 16, 8, '#EAF6FB', st('#9DBFCF', 2.4)) },
    shake: { name: 'glass', fill: '#FBB6C8', top: '#FDD7E0', d: 'M-76,-190 H76 L54,-12 Q52,0 38,0 H-38 Q-52,0 -54,-12Z', h: 190, lip: E(0, -190, 76, 9, 'none', st('#9DBFCF', 2.4)) },
    muffins: { name: 'muffin cup', fill: '#F6D08B', top: '#FBE2AE', d: 'M-88,-130 H88 L64,-4 Q62,0 54,0 H-54 Q-62,0 -64,-4Z', h: 130, lip: E(0, -130, 90, 10, 'none', st('#E58FA6', 3)), back: '#FBD5DF', ribs: true },
  };
  function vessel(id, level, line) {
    const v = VESSELS[id], h = Math.min(1, level) * v.h, y = -h;
    const bits = id === 'muffins' ? [[-30, -18], [24, -40], [-6, -66], [38, -88], [-44, -96], [6, -112]] : [[-40, -24], [30, -46], [-12, -74], [44, -100], [-48, -120], [10, -142]];
    return shadow(96, 10) + P(v.d, v.back || '#F2FAFD') + `<clipPath id="vc"><path d="${v.d}"/></clipPath><g clip-path="url(#vc)">${level > 0 ? `<g id="liquid">${R(-120, y, 240, h + 4, 0, v.fill)}${E(0, y, 110, 7, v.top)}${bits.filter(p => p[1] > y + 8).map(p => id === 'muffins' ? blueberry(p[0], p[1], 8) : E(p[0], p[1], 3, 4.4, '#FFD9B0')).join('')}</g>` : ''}</g>` +
      (v.ribs ? L('M-56,-118 L-44,-10 M-20,-122 L-16,-10 M20,-122 L16,-10 M56,-118 L44,-10', '#F2A6BC', 3, 'opacity=".55"') : L('M-72,-104 V-26', '#FFFFFF', 7, 'opacity=".75"')) +
      P(v.d, 'none', st(v.ribs ? '#E58FA6' : '#9DBFCF', 3)) + v.lip +
      L(`M-104,${-line * v.h} H104`, '#B8476B', 4, 'stroke-dasharray="3 11"') + P(`M104,${-line * v.h - 12} L90,${-line * v.h} L104,${-line * v.h + 12}Z`, '#B8476B');
  }

  /* ---------- the room. A 400 x 800 world like the other scenes ---------- */
  const awning = (() => { let s = R(-600, 96, 1600, 30, 0, '#FFF6EA'); for (let x = -600; x < 1000; x += 50) { const f = (x / 50) % 2 ? '#F9BFCD' : '#FFF9F2'; s += P(`M${x},122 H${x + 50} V160 Q${x + 25},190 ${x},160Z`, f) + L(`M${x},160 Q${x + 25},190 ${x + 50},160`, '#EE9DB3', 1.6); } return s + R(-600, 120, 1600, 5, 0, '#EE9DB3'); })();
  function wall() {
    let s = R(-600, -900, 1600, 1600, 0, '#FDEBEF');
    for (let x = -600; x < 1000; x += 44) s += R(x, -900, 22, 1415, 0, '#FBE2E8');
    return s + R(-600, 430, 1600, 90, 0, '#F6E3CF') + L('M-600,432 H1000', '#FFFCF8', 7) + awning;
  }
  const floor = () => R(-600, 636, 1600, 400, 0, '#EFD6B8') + L('M-600,690 H1000 M-600,744 H1000 M-600,798 H1000', '#E2C19D', 2) + [20, 150, 290, 410].map((x, i) => L(`M${x},${636 + i % 2 * 54} v54`, '#E2C19D', 2)).join('');
  // a chalkboard with little chalk drawings of what's on offer
  const board = T('translate(82,336)', R(-66, -92, 132, 104, 12, '#C99A6B', st('#A97A52', 2)) + R(-57, -83, 114, 86, 7, '#5E6E66') +
    '<text x="0" y="-60" text-anchor="middle" font-size="21" font-weight="600" fill="#FFF6EA">Menu</text>' + L('M-38,-51 H38', '#FFF6EA', 1.6, 'opacity=".6"') +
    heart(-34, -30, 11, 'none', st('#FFC9D8', 2.4)) + L('M-4,-38 h16 l-3,24 h-10z M7,-38 l5,-9', '#FFE9A6', 2.4) + L('M26,-20 h26 l-4,8 h-18z M28,-22 q3,-13 11,-12 q9,-1 11,12', '#BFE8D2', 2.4) + L('M-46,-4 H46', '#FFF6EA', 1.4, 'opacity=".4" stroke-dasharray="2 7"') + bow(0, -92, 1.1, '#F9BFCD', '#EE9DB3'));
  const shelves = R(166, 338, 222, 10, 4, '#E3C4A1', st('#CFA983', 1.4)) + R(166, 270, 222, 10, 4, '#E3C4A1', st('#CFA983', 1.4)) + L('M182,348 v10 M372,348 v10 M182,280 v10 M372,280 v10', '#CFA983', 5);
  // the treats she has made, or little jars and cups while the shelves are empty
  function shelf(made, design) {
    const list = Object.keys(made || {}).slice(0, 6), spot = i => [196 + (i % 3) * 82, i < 3 ? 270 : 338];
    const filler = i => { const [x, y] = spot(i); return T(`translate(${x},${y})`, i % 2 ? R(-11, -20, 22, 20, 6, '#FFFDF9', st('#E6D3C2', 1.4)) + L('M11,-15 q9,2 0,9', '#E6D3C2', 2.4) + heart(0, -10, 4, '#F9BFCD') : R(-13, -28, 26, 28, 7, '#EAF6FB', st('#BBD7E4', 1.4)) + R(-15, -33, 30, 7, 3, '#F9BFCD') + C(-4, -10, 5, '#FFD66B') + C(5, -8, 5, '#F9A3BC')); };
    return shelves + [0, 1, 2, 3, 4, 5].map(i => { if (!list[i]) return filler(i); const id = list[i], [x, y] = spot(i), flowers = id === 'posy' || id === 'bouquet'; return T(`translate(${x},${y}) scale(${flowers ? .33 : id === 'shake' ? .36 : .44})`, draw(id, design && design[id])); }).join('');
  }
  const mixer = T('translate(72,478)', shadow(36, 5) + P('M-30,0 H34 Q34,-12 20,-12 H12 V-58 Q34,-60 34,-80 Q34,-98 4,-96 H-34 Q-46,-94 -42,-78 Q-38,-66 -22,-68 L-10,-66 V-12 H-30Z', '#F9BFCD', st('#E58FA6', 2)) + L('M-30,-84 H16', '#FFE1E8', 4) + C(25, -80, 3.4, '#FFF9F2') +
    L('M-26,-66 v14', '#B8A6AE', 4) + E(-26, -48, 8, 6, 'none', st('#B8A6AE', 2)) + P('M-48,-44 H-2 Q-4,-12 -25,-12 Q-46,-12 -48,-44Z', '#FFF9F2', st('#D9C6B4', 2)) + heart(-25, -30, 5, '#F9BFCD') + L('M-48,-44 H-2', '#D9C6B4', 3));
  const oven = T('translate(332,478)', shadow(46, 6) + R(-44, -88, 88, 88, 12, '#A8D5BF', st('#86BCA2', 2)) + R(-34, -60, 68, 48, 9, '#5E6E66') + `<g class="ember">${E(0, -20, 26, 7, '#FFC978', 'opacity=".75"')}</g>` + P('M-16,-20 q0,-14 16,-14 q16,0 16,14z', '#F0C27B') + L('M-28,-52 l12,-6', '#FFFFFF', 2.4, 'opacity=".5"') + L('M-30,-66 H30', '#FFF9F2', 5) + [-24, -8, 8, 24].map((x, i) => C(x, -76, 4.4, i === 1 ? '#F9BFCD' : '#FFF9F2')).join(''));
  // the low cupboards behind her that the mixer and oven stand on
  const cabinets = [[14, 118], [276, 112]].map(([x, w]) => R(x, 478, w, 64, 6, '#FFF6EA', st('#E6D3C2', 1.6)) + R(x - 4, 476, w + 8, 9, 4, '#E3C4A1') + L(`M${x + w / 2},490 V540`, '#E6D3C2', 2) + C(x + w / 2 - 8, 506, 3, '#F9BFCD') + C(x + w / 2 + 8, 506, 3, '#F9BFCD')).join('');
  const counter = R(-600, 520, 1600, 22, 8, '#E3C4A1') + R(-600, 520, 1600, 8, 4, '#EFD8B8') + R(-600, 542, 1600, 94, 0, '#F9D3DC') +
    Array.from({ length: 34 }, (_, i) => L(`M${-600 + i * 48},552 V626`, '#FBE2E8', 14)).join('') + L('M-600,542 H1000', '#CFA983', 3) + R(-600, 626, 1600, 12, 0, '#E3A9B8') + heart(200, 586, 18, '#FFF9F2', st('#EE9DB3', 2));
  // her basket on the counter, showing what's in it
  function basket(ids) {
    const items = ids.slice(0, 3).map((id, i) => { const x = [-17, 17, 0][i], y = i === 2 ? -36 : -28; return `<svg x="${x - 18}" y="${y - 22}" width="36" height="36" viewBox="0 0 40 40">${Art.thumb.any(id).replace('class="th"', 'width="40" height="40"')}</svg>`; }).join('');
    return T('translate(68,0)', shadow(40, 6) + L('M-30,-26 C-30,-70 30,-70 30,-26', '#C99A6B', 6) + items + P('M-40,-28 H40 L31,0 H-31Z', '#E9C08A', st('#C99A6B', 2)) + L('M-37,-18 H37 M-34,-9 H34 M-22,-28 L-18,0 M0,-28 V0 M22,-28 L18,0', '#C99A6B', 1.8) + R(-43, -33, 86, 8, 4, '#F2D3A8', st('#C99A6B', 1.6)) + bow(30, -26, .8, '#F9BFCD', '#EE9DB3'));
  }

  window.Treats = { draw, thumb, vessel, VESSELS, bunch, stem, STAMPS, decoration, SPOTS, RIBBONS, strawberry, blueberry, KNOT, wrapBack, wrapFront, vaseBack, vaseFront, room: { wall, floor, board, shelf, mixer, oven, cabinets, counter, basket } };
})();
