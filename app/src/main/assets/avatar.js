// The dress-up character. Feet at (0,0), about 200 tall.
(function () {
  const { P, C, E, R, L, T, mix, heart, flower, bow } = Art;
  const SKIN = ['#FFE9DC', '#FBDCC6', '#F2C9A8', '#DDA77F', '#B97F5B', '#8A5A42'];
  const HAIR = ['#3B3238', '#6B4A3E', '#A9764F', '#E9C58B', '#F4A9BE', '#C3A9E2', '#D8D2D6'];
  const DYE = ['#F9B4C6', '#F1DEC6', '#FFFAF4', '#D8C2F0', '#BFDDF0', '#C5E3C6', '#FFD0B0', '#F58CA6', '#6B5560', '#E5C1B8'];
  const METAL = ['#E2AC45', '#BCC3D1', '#DE9683']; // gold, silver, rose gold
  const CLOSET = {
    hair: { name: 'Hair', color: 'hairColor', colors: HAIR, items: { curtain: 'Curtain waves', long: 'Long', bob: 'Bob', wavy: 'Wavy', twin: 'Pigtails', buns: 'Space buns', pony: 'Ponytail', braids: 'Braids' } },
    glasses: { name: 'Glasses', color: 'glassesColor', colors: ['#5A4650', '#E98BA4', '#D9A85C', '#B79AD8', '#FFFFFF', '#6E3A5E'], items: { none: 'None', round: 'Round', square: 'Square', cat: 'Cat-eye', heart: 'Hearts' } },
    jewelry: { name: 'Jewelry', color: 'jewelryColor', colors: METAL, items: { none: 'None', nose: 'Nose ring', necklace: 'Necklace', both: 'Both' } },
    outfit: { name: 'Outfits', color: 'outfitColor', colors: DYE, items: { blazer: 'Blush blazer', sundress: 'Sundress', overalls: 'Overalls', pajama: 'Heart pajamas', cardigan: 'Cardigan set', berry: 'Strawberry dress', sailor: 'Sailor dress', coquette: 'Ribbon dress', gown: 'Tulle gown', florist: 'Florist dress', sweater: 'Bear sweater', rosegown: 'Rose gown' } },
    shoes: { name: 'Shoes', color: 'shoesColor', colors: DYE, items: { mary: 'Mary Janes', boots: 'Rain boots', bunny: 'Bunny slippers', ballet: 'Ballet flats' } },
    hat: { name: 'Hats & bows', color: 'hatColor', colors: DYE, items: { none: 'None', bow: 'Big bow', straw: 'Straw hat', beret: 'Beret', crown: 'Flower crown', ears: 'Bunny ears', tiara: 'Tiara', clips: 'Daisy clips', fox: 'Fox ears', bear: 'Bear ears' } },
    skin: { name: 'Skin', color: 'skin', colors: SKIN, items: {} },
  };
  // presents can't be bought; the closet says where each comes from
  const GIFTS = { florist: 'From Poppy', sweater: 'From Waffles', rosegown: 'Grow all 8 roses', clips: 'From Poppy', fox: 'From Poppy', bear: 'From Waffles' };
  // each item becomes [name, price, level, where a present comes from]; hair, glasses and jewelry are always free
  for (const [tab, c] of Object.entries(CLOSET)) for (const id in c.items) { const s = (Game.SHOP[tab] || {})[id]; c.items[id] = [c.items[id], s ? s.price : 0, s ? s.level : 1, GIFTS[id]]; }

  const dome = 'M-45,-138 C-52,-196 52,-196 45,-138';
  /* ---------- curtain waves ---------- */
  // Everything is drawn once for the right side and mirrored, so the part sits in the middle.
  const both = s => s + T('scale(-1,1)', s);
  // long layers behind her: waves that widen on the way down and end in separate curls at the waist
  function curtainBack(h, d) {
    const base = mix(h, d, .7), hi = mix(h, '#FFFFFF', .2), rim = mix(base, '#FFFFFF', .12);
    // a curl: its outer edge, which also gets a soft rim, then the way back up the inside
    const lock = (outer, inner) => P(outer + inner, base) + L(outer, rim, 1);
    return both(P('M-1,-181.5 C28,-182 49,-166 48,-138 C47,-124 45,-118 51,-106 C57,-95 51,-88 57,-79 C61,-73 61,-67 57,-64 C52,-58 45,-60 40,-64 C34,-58 24,-59 18,-66 C12,-63 5,-64 -1,-67Z', base) +
      lock('M45,-103 C53,-94 50,-86 58,-78 C66,-70 66.500,-60 59,-55.500 C54,-52.500 47.500,-54 45,-60', ' C50,-59 54,-61 54,-66 C53,-72 42,-74 39,-85Z') +
      lock('M37,-92 C48,-82 40,-74 46,-65 C51,-57 49,-50 42,-47.500 C36,-45.500 30.500,-48 28,-54', ' C33,-52.500 39,-54 39.500,-59 C39,-66 27,-72 27,-83Z') +
      lock('M27,-87 C37,-77 27,-71 32,-64 C36,-57 33,-51.500 26.500,-50.500 C21.500,-50 17,-52.500 15.500,-57.500', ' C20,-55.500 25,-56.500 25.500,-61 C25,-67 15,-72 16,-83Z') +
      L('M46.500,-112 C54,-99 48,-91 55,-81 C61,-73 64,-65 59.500,-60.500 C56,-57.500 52,-58 51,-60.500 M37.500,-86 C45,-77 37,-71 42.500,-63.500 C46,-58 44.500,-53 40,-52 C37,-51.500 35,-52.500 34.500,-54 M24,-81 C31,-73 24,-69 28.500,-62.500 C31,-58 29,-55 25,-55', hi, 1.2, 'opacity=".85"'));
  }
  // the crown, the soft upside-down V of forehead, and the two curtain bangs
  function curtainFront(h) {
    const hi = mix(h, '#FFFFFF', .22), rim = mix(h, '#FFFFFF', .14), line = mix(h, '#2A2026', .38);
    return both(
      // side lengths that fall past the ear and onto the shoulder
      P('M30,-164 C45,-156 49,-142 46,-128 C44,-118 52.500,-111 52,-100 C51.500,-93 48,-90 49.500,-85 C50,-82 47,-80.500 44.500,-82.500 C39,-87 39,-94 42,-101 C45,-109 36,-114 39.500,-126Z', h) +
      L('M46,-128 C44,-118 52.500,-111 52,-100 C51.500,-93 48,-90 49.500,-85', rim, 1) + L('M44,-115 C48,-108 49,-103 48,-97 C47,-92 44,-90 45.500,-86', hi, 1, 'opacity=".7"') +
      // the crown, down to the hairline
      P('M-1,-180.5 C27,-181.5 47,-165 46.500,-139 C46,-128 42,-122 40,-118 L39,-128 C37.500,-142 30,-149 21,-153 C12,-157 3,-158 0,-167 L-1,-167Z', h) +
      // the bang: an S from the part, out past the glasses, in at the cheek and a flick at the end
      P('M0,-177 C22,-176 39,-164 42.500,-145 C45,-130 39.500,-122 43,-115 C45.500,-110 49,-110 51.500,-112 C54,-113.500 54.500,-110.500 52.500,-108 C49,-102 45,-101 40,-103.500 C32,-110 38,-121 36.500,-131 C35.500,-142 30,-148 21,-152 C12,-156 3,-157 0,-167Z', mix(h, '#FFFFFF', .055)) +
      L('M2,-177 C23,-175 39,-163 42.500,-145 C45,-130 39.500,-122 43,-115 C45.500,-110 49,-110 51.500,-112', rim, 1.2) +
      L('M2,-169.500 C8,-160 23,-159 31.500,-150.500 C40,-142 40.500,-134 39,-124 C37.500,-115 38,-108 43.500,-105.500', line, 1, 'opacity=".55"') +
      L('M4,-173 C18,-169 34,-160 38,-145 C41,-132 36,-121 40,-112 C42.500,-107.500 46.500,-106.500 50,-108.500', hi, 1.1, 'opacity=".85"')) +
      // shine, fuller on one side
      L('M-35,-164 C-27,-174 -16,-177 -6,-176', hi, 2.4, 'opacity=".8"') + L('M9,-175.500 C16,-175 22,-173 27,-170', hi, 1.6, 'opacity=".65"') +
      L('M0,-180 C-1,-176 -.500,-171 0,-167', line, 1.3, 'opacity=".7"');
  }
  function hairBack(s, h, d) {
    const cap = P(dome + ' C50,-122 47,-108 40,-104 C20,-98 -20,-98 -40,-104 C-47,-108 -50,-122 -45,-138Z', d);
    switch (s) {
      case 'curtain': return curtainBack(h, d);
      case 'long': return P(dome + ' C52,-108 56,-86 49,-68 C45,-56 34,-52 24,-56 H-24 C-34,-52 -45,-56 -49,-68 C-56,-86 -52,-108 -45,-138Z', d) + L('M-46,-112 C-48,-92 -47,-78 -42,-66 M46,-112 C48,-92 47,-78 42,-66', mix(h, '#FFFFFF', .14), 2);
      case 'wavy': return P(dome + ' C60,-128 48,-116 56,-104 C62,-92 50,-84 54,-70 C52,-54 34,-56 28,-62 H-28 C-34,-56 -52,-54 -54,-70 C-50,-84 -62,-92 -56,-104 C-48,-116 -60,-128 -45,-138Z', d);
      case 'twin': return cap + [-1, 1].map(k => T(`scale(${k},1)`, P('M40,-150 C66,-158 74,-128 66,-104 C62,-90 54,-84 52,-80 C52,-96 46,-104 44,-118 C40,-130 38,-140 40,-150Z', h) + L('M52,-142 C60,-128 60,-112 55,-98', mix(h, '#FFFFFF', .2), 2))).join('');
      case 'buns': return C(-31, -181, 17, h) + C(31, -181, 17, h) + L('M-39,-184 q8,-9 15,0 M24,-184 q8,-9 15,0', mix(h, '#FFFFFF', .22), 2.2) + cap;
      case 'pony': return P('M14,-176 C46,-200 74,-168 66,-130 C62,-108 54,-98 46,-94 C50,-112 46,-128 38,-140Z', h) + L('M46,-172 C60,-156 60,-132 54,-114', mix(h, '#FFFFFF', .2), 2.2) + cap;
      default: return cap;
    }
  }
  function hairFront(s, h, c2) {
    if (s === 'curtain') return curtainFront(h);
    const hi = mix(h, '#FFFFFF', .22);
    let o = P('M-45,-128 C-53,-198 53,-198 45,-128 C43,-140 38,-150 31,-157 C22,-151 12,-149 3,-150 C5,-153 7,-156 8,-160 C-4,-150 -22,-148 -34,-152 C-40,-146 -44,-138 -45,-128Z', h) + L('M-27,-170 C-18,-178 -4,-180 6,-179', hi, 3.4, 'opacity=".8"');
    o += P('M-45,-140 C-47,-122 -45,-112 -40,-104 C-37,-114 -38,-128 -36,-144Z M45,-140 C47,-122 45,-112 40,-104 C37,-114 38,-128 36,-144Z', h);
    if (s === 'braids') o += [-1, 1].map(k => [0, 1, 2, 3].map(i => E(k * (40 - i * 1.5), -104 + i * 11, 8 - i * .7, 7.5, i % 2 ? mix(h, '#FFFFFF', .1) : h)).join('') + E(k * 35, -58, 5, 7, h) + bow(k * 35, -65, .5, c2, mix(c2, '#8A5F66', .25))).join('');
    if (s === 'twin') o += [-1, 1].map(k => bow(k * 44, -148, .6, c2, mix(c2, '#8A5F66', .25))).join('');
    return o;
  }
  // sleeves belong to an arm: k is -1 for the left side, 1 for the right
  const sleeves = (f, d) => k => E(k * 20, -92, 9.5, 8.5, f, `stroke="${d}" stroke-width="1.2"`);
  const longSleeve = f => k => L(`M${k * 18},-95 L${k * 27},-70`, f, 12);
  // trousers: the seat stays with the body and each trouser leg swings with its leg
  const seat = (x, c, d, w) => P(`M-18,-76 H18 L${x},-56 H${-x}Z`, c) + L(`M${-x},-56 L-18,-76 H18 L${x},-56`, d, w);
  const trouser = (k, x, foot, hem, c, d, w) => P(`M${k * x},-58 L${k * x},-56 L${k * foot},${hem} Q${k * (foot - 9)},${hem + 4} ${k * 3},${hem} L0,-48 L${-k * .5},-48 V-58Z`, c) +
    P(`M${k * x},-56 L${k * foot},${hem} Q${k * (foot - 9)},${hem + 4} ${k * 3},${hem} L0,-48`, 'none', `stroke="${d}" stroke-width="${w}"`);
  const scallop = (x0, x1, y, n, f, r = 4) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return C(x0 + (x1 - x0) * t, y + Math.sin(t * Math.PI) * 6, r, f); }).join('');
  const skirt = (w, y, f, d) => P(`M-15,-80 L15,-80 C20,-66 ${w - 4},${y - 12} ${w},${y} Q0,${y + 13} ${-w},${y} C${-w + 4},${y - 12} -20,-66 -15,-80Z`, f, `stroke="${d}" stroke-width="1.2"`);
  const bodice = (f, d) => P('M-17,-102 Q0,-94 17,-102 L16,-78 H-16Z', f, `stroke="${d}" stroke-width="1.2"`);

  // each outfit is drawn in layers: under the sleeves, the sleeves, over the sleeves, and anything on the legs
  const OUTFIT = {
    blazer: (c, d, l) => {
      const skirtC = mix(c, '#FFFFFF', .45), fold = mix(c, '#8A5F66', .14), top = '#453940';
      const edge = `stroke="${d}" stroke-width="1.2" stroke-linejoin="round"`;
      return {
        // a black top tucked into a pleated skirt
        under: P('M-15,-80 H15 L31,-48 L25.800,-45.500 L20.700,-49 L15.500,-45 L10.300,-48.500 L5.200,-44.500 L0,-48 L-5.200,-44.500 L-10.300,-48.500 L-15.500,-45 L-20.700,-49 L-25.800,-45.500 L-31,-48Z', skirtC, edge) +
          L('M-10,-78 L-20.700,-49 M-5,-78 L-10.300,-48.500 M0,-78 V-48 M5,-78 L10.300,-48.500 M10,-78 L20.700,-49', fold, 1.3) +
          P('M-17,-102 Q-10,-104 -8,-102 Q0,-92 8,-102 Q10,-104 17,-102 L16,-76 H-16Z', top) + R(-15, -80, 30, 4, 1.5, '#332A30'),
        sleeve: k => L(`M${k * 18},-95 L${k * 26.5},-72`, d, 13.4) + L(`M${k * 18},-95 L${k * 26.5},-72`, c, 11) + L(`M${k * 21.600},-72.500 L${k * 30.600},-75.800`, d, 1.3),
        // the open jacket: two fronts that hang past the waist, with soft lapels
        over: both(P('M9,-103 Q17,-103 20,-99 C18,-90 16,-84 17.500,-78 L21,-65 Q15,-62 7,-64 L6.500,-80Z', c, edge) +
          P('M9,-103 L15.500,-97 L12.500,-94.500 L15,-92 L6.500,-80 C6,-88 7,-96 9,-103Z', l, edge) +
          L('M10.500,-72 H17', d, 1.3) + C(9.500, -77, 1.5, '#D9A85C')),
      };
    },
    sundress: (c, d, l) => ({ over: scallop(-31, 31, -42, 11, '#FFFFFF') + skirt(33, -45, c, d) + bodice(c, d) + L('M-14,-101 V-107 M14,-101 V-107', c, 4) + L('M-15,-80 H15', '#FFFFFF', 3) + bow(0, -80, .55, '#FFFFFF', d) + [[-14, -62], [2, -56], [17, -62], [-22, -50], [22, -50]].map(p => flower(p[0], p[1], 2.6, '#FFFFFF')).join('') }),
    overalls: (c, d, l) => ({ sleeve: sleeves('#FFFAF4', '#EBD9C8'), over: bodice('#FFFAF4', '#EBD9C8') + seat(18.74, c, d, 1.4) + R(-12, -92, 24, 20, 5, c, `stroke="${d}" stroke-width="1.2"`) + L('M-10,-90 L-13,-102 M10,-90 L13,-102', c, 4.4) + heart(0, -83, 5, l),
      leg: k => trouser(k, 18.74, 20, -22, c, d, 1.4) + L(`M${k * 18},-27 H${k * 5}`, l, 3.4) }),
    cardigan: (c, d, l) => ({ under: scallop(-27, 27, -50, 10, '#FFFFFF', 3.4) + skirt(29, -52, c, d) + L('M-9,-74 L-14,-47 M0,-74 V-44 M9,-74 L14,-47', d, 1.6) + bodice('#FFFDF9', '#EBD9C8'), sleeve: longSleeve('#F1DEC6'),
      over: P('M-18,-102 L-6,-98 L-7,-74 H-19Z M18,-102 L6,-98 L7,-74 H19Z', '#F1DEC6', 'stroke="#DCC2A2" stroke-width="1.2"') + C(-9, -90, 1.6, '#D9A85C') + C(-9, -82, 1.6, '#D9A85C') + bow(0, -96, .5, c, d) }),
    berry: (c, d, l) => ({ sleeve: sleeves(c, d), over: scallop(-34, 34, -40, 12, '#FFFFFF') + skirt(36, -43, c, d) + bodice(c, d) + [[-10, -66], [4, -70], [14, -60], [-20, -54], [-4, -54], [10, -48], [24, -50], [-14, -44]].map(p => E(p[0], p[1], 1.5, 2.2, '#FFF3CF')).join('') + P('M-15,-83 H15 L18,-74 L10,-78 L5,-71 L0,-78 L-5,-71 L-10,-78 L-18,-74Z', '#A9D3A0') + P('M-15,-103 Q-10,-90 0,-97 Q10,-90 15,-103 Q0,-96 -15,-103Z', '#FFFFFF', 'stroke="#EBD9C8" stroke-width="1"') }),
    pajama: (c, d, l) => ({ under: seat(19.29, c, d, 1.2), sleeve: longSleeve(c),
      over: P('M-18,-102 Q0,-94 18,-102 L21,-66 Q0,-61 -21,-66Z', c, `stroke="${d}" stroke-width="1.2"`) + L('M0,-97 V-65', d, 1.4) + P('M-13,-102 L0,-94 L-7,-88Z M13,-102 L0,-94 L7,-88Z', l) + [[-11, -80], [11, -80], [-10, -70], [11, -70]].map(p => heart(p[0], p[1], 2.8, l)).join(''),
      leg: k => trouser(k, 19.29, 22, -14, c, d, 1.2) + heart(k * 10, -44, 2.8, l) + heart(k * 12, -26, 2.8, l) }),
    sailor: (c, d, l) => ({ sleeve: sleeves('#FFFFFF', '#EBD9C8'), over: skirt(33, -46, c, d) + L('M-29,-50 Q0,-37 29,-50', '#FFFFFF', 2.4) + bodice('#FFFFFF', '#EBD9C8') + P('M-18,-103 L-2,-85 L0,-88 L2,-85 L18,-103 L20,-90 L8,-86 L0,-80 L-8,-86 L-20,-90Z', c, `stroke="${d}" stroke-width="1"`) + bow(0, -84, .6, '#F58CA6', '#D9708C') + R(-16, -79, 32, 4, 2, d) }),
    coquette: (c, d, l) => ({ under: scallop(-37, 37, -36, 12, '#FFFFFF', 5) + skirt(38, -40, c, d) + scallop(-30, 30, -56, 11, l, 4.4) + skirt(30, -60, c, d), sleeve: sleeves(l, d),
      over: bodice(c, d) + L('M-6,-96 L6,-90 M6,-96 L-6,-90 M-6,-90 L6,-84 M6,-90 L-6,-84', '#FFFFFF', 1.6) + bow(0, -78, .85, l, d) + bow(-24, -50, .45, l, d) + bow(24, -50, .45, l, d) }),
    gown: (c, d, l) => ({ under: P('M-15,-80 H15 C26,-52 46,-24 50,-4 Q0,8 -50,-4 C-46,-24 -26,-52 -15,-80Z', c, `stroke="${d}" stroke-width="1.2"`) + P('M-15,-80 H15 C20,-56 36,-34 40,-20 Q20,-10 0,-20 Q-20,-10 -40,-20 C-36,-34 -20,-56 -15,-80Z', l, 'opacity=".75"'), sleeve: k => E(k * 19, -97, 9, 6, l),
      over: bodice(c, d) + [[-20, -34], [-6, -46], [12, -36], [26, -22], [-32, -16], [4, -14], [16, -56], [-14, -58]].map((p, i) => i % 2 ? C(p[0], p[1], 1.8, '#FFFFFF') : P(`M${p[0]},${p[1] - 5} l1.300,3.700 3.700,1.300 -3.700,1.300 -1.300,3.700 -1.300,-3.700 -3.700,-1.300 3.700,-1.300Z`, '#FFF1C4')).join('') + heart(0, -88, 4.5, '#FFF1C4') }),
    florist: (c, d, l) => ({ under: scallop(-31, 31, -41, 11, '#FFFFFF') + skirt(33, -44, c, d), sleeve: k => E(k * 20, -94, 10.5, 9, '#FFFAF4', 'stroke="#EBD9C8" stroke-width="1.2"'),
      over: bodice('#FFFAF4', '#EBD9C8') + P('M-10,-92 H10 L11,-78 H18 L23,-49 Q0,-41 -23,-49 L-18,-78 H-11Z', '#A9D3A0', 'stroke="#7FB58A" stroke-width="1.3" stroke-linejoin="round"') + L('M-10,-92 L-13,-102 M10,-92 L13,-102', '#7FB58A', 2.6) + R(-12, -66, 24, 13, 4, '#C3E3B6', 'stroke="#7FB58A" stroke-width="1"') + flower(-6, -68, 3.4, '#FFFFFF') + flower(2, -70, 3.8, c) + flower(9, -67, 3, '#FFE08A') + bow(0, -79, .55, c, d) }),
    sweater: (c, d, l) => ({ under: skirt(27, -50, l, d), sleeve: k => L(`M${k * 17},-95 L${k * 27},-70`, c, 14) + L(`M${k * 24},-77 L${k * 27.500},-69`, l, 14),
      over: P('M-19,-103 Q0,-96 19,-103 L23,-64 Q0,-58 -23,-64Z', c, `stroke="${d}" stroke-width="1.2"`) + L('M-22,-65 Q0,-58 22,-65', l, 5) + L('M-9,-102 Q0,-94 9,-102', l, 4) + C(-7, -87, 4, '#C99A6B') + C(7, -87, 4, '#C99A6B') + C(0, -80, 9, '#C99A6B') + E(0, -77, 4.4, 3.4, '#F6E3CB') + C(-3.4, -82, 1.1, '#5A4048') + C(3.4, -82, 1.1, '#5A4048') + C(0, -78.500, 1.2, '#5A4048') }),
    rosegown: (c, d, l) => ({ under: P('M-15,-80 H15 C26,-52 44,-24 48,-5 Q0,8 -48,-5 C-44,-24 -26,-52 -15,-80Z', c, `stroke="${d}" stroke-width="1.2"`) + [[-40, -8, 7], [-24, -4, 8], [-6, -2, 7], [12, -2, 8], [30, -5, 7], [44, -10, 6], [-30, -20, 5], [34, -22, 5]].map(([x, y, r], i) => C(x - r, y + 1, r * .6, '#9CCB9A') + T(`translate(${x},${y})`, Art.head('rose', ['pink', 'berry', 'peach'][i % 3], r))).join(''),
      sleeve: k => T(`translate(${k * 20},-96)`, Art.head('rose', 'pink', 8)),
      over: bodice(c, d) + [-12, 0, 12].map((x, i) => T(`translate(${x},-80)`, Art.head('rose', i === 1 ? 'berry' : 'pink', i === 1 ? 6 : 5))).join('') }),
  };
  // one shoe, standing under the leg at x
  const SHOES = {
    mary: (c, d, x) => L(`M${x},-14 V-9`, '#FFFFFF', 11) + P(`M${x - 8},-6 Q${x - 8},-10 ${x},-7 Q${x + 8},-10 ${x + 8},-6 Q${x + 10},2 ${x},2 Q${x - 10},2 ${x - 8},-6Z`, c, `stroke="${d}" stroke-width="1.2"`) + L(`M${x - 6},-9 H${x + 6}`, d, 2),
    boots: (c, d, x) => P(`M${x - 8},-24 H${x + 8} V-6 Q${x + 11},2 ${x},2 Q${x - 11},2 ${x - 8},-6Z`, c, `stroke="${d}" stroke-width="1.2"`) + L(`M${x - 6},-21 H${x + 6}`, '#FFFFFF', 2.6),
    bunny: (c, d, at) => { const x = at * 1.1; return E(x - 4, -12, 2.6, 7, '#FFF', 'stroke="#EBD9C8" stroke-width="1"') + E(x + 4, -12, 2.6, 7, '#FFF', 'stroke="#EBD9C8" stroke-width="1"') + E(x, -4, 10, 6.5, '#FFF', 'stroke="#EBD9C8" stroke-width="1"') + C(x - 3.4, -5, 1, '#5A4048') + C(x + 3.4, -5, 1, '#5A4048') + E(x, -3, 1.2, .9, '#F28DA6'); },
    ballet: (c, d, x) => L(`M${x - 5},-22 L${x + 5},-14 M${x + 5},-22 L${x - 5},-14`, c, 2) + P(`M${x - 8},-6 Q${x},-3 ${x + 8},-6 Q${x + 9},2 ${x},2 Q${x - 9},2 ${x - 8},-6Z`, c, `stroke="${d}" stroke-width="1.2"`) + bow(x, -5, .22, '#FFF', d),
  };
  const HATB = { ears: (c) => [-1, 1].map(k => T(`translate(${k * 17},-184) rotate(${k * 12})`, E(0, -14, 9, 27, '#FFFAF5', 'stroke="#EBD9C8" stroke-width="1.2"') + E(0, -12, 4.6, 19, c))).join('') };
  const HATS = {
    bow: (c, d) => bow(25, -172, 1.25, c, d),
    straw: (c, d) => E(0, -163, 62, 14, '#F3DCB4', 'stroke="#DFC08C" stroke-width="1.4"') + P('M-35,-166 C-34,-204 34,-204 35,-166 Q0,-156 -35,-166Z', '#F8E6C6') + P('M-35,-174 Q0,-163 35,-174 V-165 Q0,-154 -35,-165Z', c) + flower(24, -168, 5, '#FFFFFF') + flower(34, -164, 3.6, d),
    crown: (c, d) => L('M-39,-160 Q0,-182 39,-160', '#9CCB9A', 5) + [-36, -24, -12, 0, 12, 24, 36].map((x, i) => flower(x, -160 - Math.cos(x / 27) * 12 + (Math.abs(x) > 30 ? 2 : 0), i % 2 ? 4.6 : 5.8, i % 2 ? '#FFFFFF' : c)).join(''),
    beret: (c, d) => P('M-42,-164 C-54,-190 -8,-206 24,-196 C50,-190 50,-172 38,-164 C16,-172 -18,-172 -42,-164Z', c, `stroke="${d}" stroke-width="1.4"`) + L('M2,-199 q2,-6 5,-7', d, 3.4),
    clips: (c, d) => [[-36, -154, 8, c], [-27, -167, 6, '#FFFFFF']].map(([x, y, r, f]) => L(`M${x - 6},${y + 7} L${x + 9},${y - 4}`, d, 2.4) + flower(x, y, r * .72, '#FFFFFF', '#FFD36E')).join('') + flower(36, -154, 4.6, '#FFFFFF', '#FFD36E'),
    fox: () => L('M-40,-158 C-34,-188 34,-188 40,-158', '#E8945F', 4) + [-1, 1].map(k => T(`scale(${k},1)`, P('M14,-178 Q22,-212 34,-214 Q46,-196 42,-166 Q28,-176 14,-178Z', '#F7A873', 'stroke="#D9804F" stroke-width="1.3" stroke-linejoin="round"') + P('M22,-181 Q27,-200 33,-202 Q39,-190 37,-175Z', '#FFF2E2') + P('M27,-207 Q31,-214 34,-214 Q37,-210 39,-204 Q33,-202 27,-207Z', '#7A4A45'))).join(''),
    bear: () => L('M-40,-158 C-34,-188 34,-188 40,-158', '#B98660', 4) + [-32, 32].map(x => C(x, -182, 14, '#C99A6B', 'stroke="#A97A52" stroke-width="1.3"') + C(x, -181, 7, '#F6D3C0')).join(''),
    ears: (c, d) => L('M-40,-158 C-34,-188 34,-188 40,-158', '#FFFFFF', 5) + L('M-40,-158 C-34,-188 34,-188 40,-158', c, 2),
    tiara: (c, d) => P('M-26,-176 L-24,-190 L-13,-182 L0,-202 L13,-182 L24,-190 L26,-176 Q0,-184 -26,-176Z', '#FBE2A4', 'stroke="#E4BC68" stroke-width="1.4" stroke-linejoin="round"') + heart(0, -188, 4.6, c) + C(-24, -191, 2.6, c) + C(24, -191, 2.6, c),
  };
  const GLASSES = {
    round: c => [-17.6, 17.6].map(x => C(x, -130.2, 14.8, '#FFFFFF', `fill-opacity=".06" stroke="${c}" stroke-width="1.7"`)).join(''),
    square: c => R(-30, -142, 25, 21, 7, '#FFFFFF', `fill-opacity=".06" stroke="${c}" stroke-width="2.4"`) + R(5, -142, 25, 21, 7, '#FFFFFF', `fill-opacity=".06" stroke="${c}" stroke-width="2.4"`),
    cat: c => [-1, 1].map(k => T(`scale(${k},1)`, P('M4,-138 C12,-143 24,-143 34,-147 C34,-134 28,-120 17,-120 C8,-120 4,-128 4,-138Z', '#FFFFFF', `fill-opacity=".06" stroke="${c}" stroke-width="2.4" stroke-linejoin="round"`))).join(''),
    heart: c => heart(-17, -131, 14, '#FFFFFF', `fill-opacity=".06" stroke="${c}" stroke-width="2.4"`) + heart(17, -131, 14, '#FFFFFF', `fill-opacity=".06" stroke="${c}" stroke-width="2.4"`),
  };

  // a tiny hoop on the viewer's right of a nose that is only hinted at
  const noseRing = (m, sk) => L('M-1.8,-120.8 Q.2,-119 2.4,-120.4', mix(sk, '#A8645A', .42), 1.3) +
    `<circle cx="3.2" cy="-119.2" r="1.55" fill="none" stroke="${mix(m, '#7A4A3A', .22)}" stroke-width=".95"/>` + C(4.3, -120.1, .45, '#FFFFFF');
  // a fine chain that sits on the skin, above where every neckline begins
  const necklace = m => L('M-7.5,-106 Q0,-96.4 7.5,-106', mix(m, '#7A4A3A', .18), .9) + C(0, -100.4, 1.7, m, `stroke="${mix(m, '#7A4A3A', .35)}" stroke-width=".6"`) + C(-.5, -101, .55, '#FFFFFF');

  // Arms and legs are groups that turn about the shoulder or hip. The pairs of translates put the
  // animated group's own origin on the joint, so CSS only has to rotate it.
  const joint = (cls, x, y, s) => `<g transform="translate(${x},${y})"><g class="${cls}"><g transform="translate(${-x},${-y})">${s}</g></g></g>`;
  const side = k => k < 0 ? 'l' : 'r';
  const arm = (k, s) => joint('arm ' + side(k), k * 18, -95, s);
  const arms = f => arm(-1, f(-1)) + arm(1, f(1));
  // only shown while she waters
  const WATER_CAN = '<g transform="translate(28,-65)"><g class="can">' + L('M-7,0 C-8,-13 10,-13 10,0', '#EE9DB3', 3.4) + P('M9,6 L24,-6 L27,-2 L12,13Z', '#F9BFCD', 'stroke="#EE9DB3" stroke-width="1.4" stroke-linejoin="round"') + E(26, -4.5, 3, 5.5, '#EE9DB3', 'transform="rotate(-40 26 -4.500)"') +
    R(-11, -1, 24, 20, 6, '#F9BFCD', 'stroke="#EE9DB3" stroke-width="1.6"') + heart(1, 8, 4.5, '#FFFFFF') + '</g></g>';

  function draw(k) {
    const at = (l, i) => l[i] || l[0], sk = at(SKIN, k.skin), skD = mix(sk, '#D98C7C', .28);
    const h = at(HAIR, k.hairColor), hd = mix(h, '#2A2026', .22);
    const oc = at(DYE, k.outfitColor), od = mix(oc, '#8A5F66', .24), ol = mix(oc, '#FFFFFF', .55);
    const brow = mix(h, '#24130F', .5), jc = at(METAL, k.jewelryColor);
    const nose = k.jewelry === 'nose' || k.jewelry === 'both', chain = k.jewelry === 'necklace' || k.jewelry === 'both';
    const sc = at(DYE, k.shoesColor), hc = at(DYE, k.hatColor), hcd = mix(hc, '#8A5F66', .24);
    const outfit = (OUTFIT[k.outfit] || OUTFIT.sundress)(oc, od, ol), shoes = SHOES[k.shoes] || SHOES.mary;
    const up = s => `<g class="upper">${s}</g>`;
    // curtain waves fall where raised hands go, so those hands and the can are drawn again in front of the hair
    const front = k.hair === 'curtain', hand = (j, extra = '') => arm(j, C(j * 28, -65, 5, sk) + extra);
    return Art.shadow(34, 6) + up((HATB[k.hat] ? HATB[k.hat](hc) : '') + hairBack(k.hair, h, hd)) +
      [-1, 1].map(j => joint('leg ' + side(j), j * 10, -50, L(`M${j * 10},-52 V-8`, sk, 11) + shoes(sc, mix(sc, '#8A5F66', .24), j * 10) + (outfit.leg ? outfit.leg(j) : ''))).join('') +
      up(R(-7, -110, 14, 14, 5, skD) + P('M-17,-102 Q0,-108 17,-102 L16,-76 H-16Z', sk) + arms(j => L(`M${j * 18},-96 L${j * 27},-68`, sk, 9)) + (outfit.under || '') + (outfit.sleeve ? arms(outfit.sleeve) : '') + (outfit.over || '') + (chain ? necklace(jc) : '') +
        hand(-1) + hand(1, front ? '' : WATER_CAN) +
        E(-41, -130, 5, 7, sk) + E(41, -130, 5, 7, sk) + P('M-41,-140 C-41,-176 41,-176 41,-140 C41,-116 24,-103 0,-103 C-24,-103 -41,-116 -41,-140Z', sk) +
        E(-26, -118, 7, 4.4, '#F79DB0', 'opacity=".6"') + E(26, -118, 7, 4.4, '#F79DB0', 'opacity=".6"') +
        `<g class="blink">${[-17, 17].map(x => E(x, -130, 5.2, 7, '#4A3540') + E(x, -127, 3.4, 3, '#8A5F66') + C(x + 1.8, -133, 2.1, '#FFFFFF') + C(x - 1.8, -127.5, 1, '#FFFFFF') + L(`M${x < 0 ? x - 6 : x + 6},-134 q${x < 0 ? -2 : 2},-1 ${x < 0 ? -3 : 3},-4`, '#4A3540', 1.8)).join('')}</g>` +
        L('M-4,-115 Q0,-111 4,-115', '#C56A7C', 2) + (nose ? noseRing(jc, sk) : '') + hairFront(k.hair, h, hc) +
        L('M-25.5,-146.8 Q-18,-151.2 -9,-147.6 M9,-147.6 Q18,-151.2 25.5,-146.8', brow, 2.2) + (GLASSES[k.glasses] ? GLASSES[k.glasses](at(CLOSET.glasses.colors, k.glassesColor)) + L('M-5,-132 Q0,-135 5,-132', at(CLOSET.glasses.colors, k.glassesColor), 2.2) : '') + (front ? hand(-1) + hand(1, WATER_CAN) : '') + (HATS[k.hat] ? HATS[k.hat](hc, hcd) : ''));
  }
  window.Avatar = { draw, CLOSET, DYE };
})();
