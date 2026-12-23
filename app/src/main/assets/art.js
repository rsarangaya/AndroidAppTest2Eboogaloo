// Everything on the farm and in the house, drawn as SVG. Art stands on (0,0) and goes up (negative y).
(function () {
  const P = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
  const C = (x, y, r, f, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
  const E = (x, y, rx, ry, f, e = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${e}/>`;
  const R = (x, y, w, h, r, f, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`;
  const L = (d, s, w = 2, e = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
  const T = (t, s) => `<g transform="${t}">${s}</g>`;
  const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join('');
  const heart = (x, y, s, f, e = '') => P(`M${x},${y + s * .9} C${x - s * 1.5},${y - s * .1} ${x - s * .8},${y - s} ${x},${y - s * .3} C${x + s * .8},${y - s} ${x + s * 1.5},${y - s * .1} ${x},${y + s * .9}Z`, f, e);
  const flower = (x, y, r, f, mid = '#FFE7A8') => [0, 72, 144, 216, 288].map(a => C(x + Math.sin(a * Math.PI / 180) * r, y - Math.cos(a * Math.PI / 180) * r, r * .78, f)).join('') + C(x, y, r * .62, mid);
  const bow = (x, y, s, f, d) => T(`translate(${x},${y}) scale(${s})`, P('M0,0 C-6,-10 -17,-11 -17,-2 C-17,8 -6,8 0,0Z M0,0 C6,-10 17,-11 17,-2 C17,8 6,8 0,0Z', f, `stroke="${d}" stroke-width="1.4"`) + P('M-2,2 L-9,14 L-3,12 L0,3 L3,12 L9,14 L2,2Z', f, `stroke="${d}" stroke-width="1.2" stroke-linejoin="round"`) + C(0, 0, 4, d));
  const shadow = (rx, ry = rx * .22) => E(0, 0, rx, ry, '#6B4A4A', 'opacity=".12"');

  /* ---------- crops ---------- */
  const leaf = (x, y, l, a, f, w = .36) => T(`translate(${x},${y}) rotate(${a})`, P(`M0,0 C${-l * w},${-l * .35} ${-l * w * .8},${-l * .8} 0,${-l} C${l * w * .8},${-l * .8} ${l * w},${-l * .35} 0,0Z`, f) + L(`M0,-2 L0,${-l * .7}`, '#FFFFFF', 1, 'opacity=".35"'));
  const GR = '#9CCB9A', GD = '#7FB58A', GL = '#B9DDAE';
  const strawb = (x, y, s, c) => T(`translate(${x},${y}) scale(${s})`, P('M0,16 C-13,8 -13,-5 -6,-6 C-2,-7 2,-7 6,-6 C13,-5 13,8 0,16Z', c('#F58CA0')) + P('M-8,-5 L-3,-10 L0,-6 L3,-10 L8,-5 L3,-2 L0,-4 L-3,-2Z', c(GD)) + [[-5, 1], [0, 4], [5, 1], [-2, 9], [3, 9]].map(p => E(p[0], p[1], .9, 1.4, '#FFF3D6')).join(''));
  const tulip = (x, y, h, a, f, c) => T(`translate(${x},${y}) rotate(${a})`, L(`M0,0 L0,${-h}`, c(GD), 3) + T(`translate(0,${-h})`, P('M-9,-15 C-12,-2 -7,3 0,3 C7,3 12,-2 9,-15 L4,-9 L0,-17 L-4,-9Z', c(f)) + P('M-4,-9 L0,-17 L4,-9 C5,-3 3,2 0,3 C-3,2 -5,-3 -4,-9Z', c(mix(f, '#FFFFFF', .35)))));
  const roseHead = (x, y, r, f, c) => C(x, y, r, c(f)) + [0, 90, 180, 270].map(a => C(x + Math.cos(a / 57.3) * r * .55, y + Math.sin(a / 57.3) * r * .55, r * .62, c(mix(f, '#FFFFFF', a % 180 ? .22 : .1)))).join('') + L(`M${x - r * .35},${y} a${r * .35},${r * .35} 0 1 1 ${r * .4},${r * .35} a${r * .2},${r * .2} 0 0 1 -${r * .15},-${r * .35}`, c(mix(f, '#B04A6A', .35)), 1.5);

  // the head colors of a flower: [deep, main, light]; rainbow has one of each
  const PETALS = {
    pink: ['#F584A6', '#F9A3BC', '#FBC4D4'], yellow: ['#F5BE3F', '#FFD66B', '#FFE9A6'], sky: ['#6FAFE4', '#9FCBEF', '#CDE5F8'],
    peach: ['#F99468', '#FFB48E', '#FFD6BF'], lilac: ['#A87FDB', '#C3A1EA', '#E0CDF6'], mint: ['#6FC9A4', '#9FDDBE', '#D2F1E2'],
    berry: ['#9E2F66', '#C9548A', '#E690B6'],
  };
  const RAINBOW = ['pink', 'peach', 'yellow', 'mint', 'sky', 'lilac'];
  const petal3 = (color, k = 0) => PETALS[color === 'rainbow' ? RAINBOW[((k % 6) + 6) % 6] : color] || PETALS.pink;
  // one open flower head, centered; used by bouquets, the album and the panels
  function head(kind, color, r = 14, k = 0, c = h => h) {
    if (color === 'rainbow') {
      if (kind === 'tulip') return T(`scale(${r / 11})`, P('M-10,-8 C-13,6 -8,11 0,11 C8,11 13,6 10,-8 L5,-2 L0,-11 L-5,-2Z', c('#FFB48E')) + P('M-10,-8 C-13,6 -8,11 0,11 L-3,0Z', c('#F9A3BC')) + P('M10,-8 C13,6 8,11 0,11 L3,0Z', c('#C3A1EA')) + P('M-5,-2 L0,-11 L5,-2 C6,4 3,10 0,11 C-3,10 -6,4 -5,-2Z', c('#FFD66B')) + P('M-3,3 L0,-4 L3,3 C3,7 1,10 0,11 C-1,10 -3,7 -3,3Z', c('#9FDDBE')));
      return RAINBOW.map((n, i) => { const a = i * Math.PI / 3; return C(Math.cos(a) * r * .5, Math.sin(a) * r * .5, r * .62, c(PETALS[n][1])); }).join('') + C(0, 0, r * .55, c('#FFF3F8')) + L(`M${-r * .3},0 a${r * .3},${r * .3} 0 1 1 ${r * .35},${r * .3}`, c('#D98BB0'), 1.5);
    }
    const [d, m, l] = petal3(color, k);
    if (kind === 'tulip') return T(`scale(${r / 11})`, P('M-10,-8 C-13,6 -8,11 0,11 C8,11 13,6 10,-8 L5,-2 L0,-11 L-5,-2Z', c(m)) + P('M-5,-2 L0,-11 L5,-2 C6,4 3,10 0,11 C-3,10 -6,4 -5,-2Z', c(l)) + L('M-7,-1 Q-6,6 -2,8', c(d), 1.2));
    return roseHead(0, 0, r, m, c);
  }
  const ripe = {
    radish: c => leaf(0, -13, 34, -32, c(GR)) + leaf(0, -13, 34, 32, c(GR)) + leaf(0, -12, 40, 0, c(GL)) + P('M-14,-8 C-14,-20 14,-20 14,-8 C14,-1 8,3 0,3 C-8,3 -14,-1 -14,-8Z', c('#F491B0')) + E(-5, -12, 4, 2.4, '#FFFFFF', 'opacity=".55"'),
    strawberry: c => [-58, 58, -28, 28].map((a, i) => leaf(0, 0, 34, a, c(i < 2 ? GD : GR), .5)).join('') + leaf(0, 0, 40, 0, c(GL), .5) + flower(11, -34, 3.6, c('#FFFFFF')) + strawb(-15, -18, .85, c) + strawb(15, -15, .85, c) + strawb(0, -11, 1, c),
    tulip: (c, color = 'pink') => leaf(-2, 0, 32, -38, c(GR), .24) + leaf(2, 0, 32, 38, c(GR), .24) + [[-3, 30, -22, 1], [3, 30, 22, 3], [0, 38, 0, 0]].map(([x, h, a, k]) => { const p = petal3(color, k); return tulip(x, 0, h, a, color === 'rainbow' || k === 0 ? p[1] : k === 1 ? p[2] : p[0], c); }).join(''),
    carrot: c => [-34, -17, 0, 17, 34].map(a => T(`translate(0,-10) rotate(${a})`, L('M0,0 L0,-32', c(GD), 2.2) + [-10, -17, -24, -31].map(y => E(-4, y, 4.6, 3, c(GR)) + E(4, y, 4.6, 3, c(GL))).join(''))).join('') + P('M-12,-7 C-12,-17 12,-17 12,-7 C12,-1 8,3 0,3 C-8,3 -12,-1 -12,-7Z', c('#FFB98A')) + L('M-7,-7 h5 M2,-3 h5', c('#EE9C6C'), 1.6),
    blueberry: c => C(-13, -16, 14, c(GD)) + C(13, -16, 14, c(GD)) + C(0, -28, 17, c(GR)) + C(0, -12, 14, c(GR)) + [[-15, -20], [-6, -12], [6, -23], [16, -15], [-4, -34], [9, -38], [4, -8], [-14, -9]].map(p => C(p[0], p[1], 5.2, c('#9FB2EA')) + C(p[0] - 1.4, p[1] - 1.6, 1.5, '#FFFFFF', 'opacity=".8"')).join(''),
    lavender: c => [-30, -15, 0, 15, 30].map((a, i) => T(`rotate(${a})`, L(`M0,0 L0,-28`, c(GD), 2.2) + [0, 1, 2, 3, 4].map(k => E(-3, -26 - k * 5, 4.2 - k * .5, 3.2, c('#C3A6E6')) + E(3, -28 - k * 5, 4.2 - k * .5, 3.2, c('#D6C0F0'))).join(''))).join('') + leaf(0, 0, 18, -58, c(GR), .24) + leaf(0, 0, 18, 58, c(GR), .24) + bow(0, -11, .5, c('#F9B4C6'), c('#EE93AD')),
    rose: (c, color = 'pink') => [-50, 50, -24, 24].map((a, i) => leaf(0, 0, 32, a, c(i % 2 ? GR : GD), .46)).join('') + L('M0,0 L-13,-26 M0,0 L13,-28 M0,0 L0,-40', c(GD), 2.6) + [[-14, -27, 10, 1, 2], [14, -29, 10, 3, 1], [0, -43, 11, 5, 0]].map(([x, y, r, k, t]) => color === 'rainbow' ? T(`translate(${x},${y})`, head('rose', color, r, k, c)) : roseHead(x, y, r, petal3(color)[t === 0 ? 0 : t === 2 ? 2 : 1], c)).join(''),
    pumpkin: c => leaf(-14, -4, 28, -62, c(GR), .5) + leaf(14, -4, 28, 62, c(GR), .5) + E(-14, -16, 13, 17, c('#F9B79C')) + E(14, -16, 13, 17, c('#F9B79C')) + E(-7, -17, 12, 19, c('#FCC7AE')) + E(7, -17, 12, 19, c('#FCC7AE')) + E(0, -17, 9, 19, c('#FFD8C4')) + P('M-3,-34 C-3,-42 2,-46 7,-45 L6,-40 C3,-40 3,-37 3,-34Z', c(GD)) + L('M4,-36 C14,-46 22,-36 16,-32', c(GD), 1.8),
  };
  // health 0..100 fades the colours towards straw and makes the plant droop
  function crop(cropId, stage, health = 100) {
    const [id, color = 'pink'] = cropId.split('.');
    const sad = Math.min(1, Math.max(0, (90 - health) / 70));
    const c = h => sad ? mix(h, '#BFA27C', sad * .52) : h;
    let s;
    if (stage === 0) s = L('M0,2 L0,-11', c(GD), 3) + leaf(0, -9, 17, -52, c(GR), .5) + leaf(0, -9, 17, 52, c(GL), .5);
    else if (stage === 1) s = L('M0,2 L0,-20', c(GD), 2.8) + leaf(0, -5, 24, -62, c(GR), .46) + leaf(0, -5, 24, 62, c(GR), .46) + leaf(0, -16, 21, -32, c(GL), .46) + leaf(0, -16, 21, 32, c(GL), .46);
    else if (stage === 2) s = [-66, 66, -34, 34].map((a, i) => leaf(0, 0, 32, a, c(i < 2 ? GD : GR), .42)).join('') + leaf(0, -2, 38, 0, c(GL), .42) + [[-13, -23], [13, -23], [0, -38]].map(p => C(p[0], p[1], 4.6, c(color === 'pink' ? BUD[id] : petal3(color, p[0])[1]))).join('');
    else s = ripe[id](c, color);
    return sad ? T(`rotate(${sad * 13}) skewX(${sad * -12}) scale(${1 - sad * .04},${1 - sad * .24})`, s) : s;
  }
  const BUD = { radish: '#FFFFFF', strawberry: '#FFFFFF', tulip: '#F9A3BC', carrot: '#FFE3C2', blueberry: '#D5DDF8', lavender: '#D6C0F0', rose: '#F9A8C0', pumpkin: '#FFDF9E' };

  /* ---------- animals ---------- */
  const eye = (x, y, r = 2.6) => E(x, y, r, r * 1.2, '#5A4048') + C(x + r * .35, y - r * .45, r * .38, '#FFFFFF');
  const cheek = (x, y) => E(x, y, 4, 2.6, '#F9A8BC', 'opacity=".75"');
  const smile = (x, y) => L(`M${x - 3},${y} q1.5,2.4 3,0 q1.5,2.4 3,0`, '#8A5F66', 1.3);
  const peep = (x, y) => `<g class="blink">${eye(x, y)}</g>`;
  const animals = {
    bunny: () => shadow(22) + C(-19, -12, 7, '#FFFFFF') + E(-3, -15, 19, 15, '#FFFAF5') + E(-9, -2, 8, 3.5, '#FFEFE6') + E(10, -2, 7, 3.5, '#FFEFE6') +
      T('rotate(-10 4 -44)', E(3, -54, 5.6, 16, '#FFFAF5') + E(3, -53, 2.8, 11, '#FBC3D0')) + T('rotate(14 14 -44)', E(15, -54, 5.6, 16, '#FFFAF5') + E(15, -53, 2.8, 11, '#FBC3D0')) +
      E(9, -32, 17, 14.5, '#FFFFFF') + peep(3, -33) + peep(17, -33) + cheek(-2, -27) + cheek(21, -27) + E(10, -29, 1.8, 1.3, '#F28DA6') + smile(10, -27) + bow(-1, -44, .5, '#F9B4C6', '#EE8FAB'),
    chicken: () => shadow(18) + L('M-5,-6 V-1 M6,-6 V-1', '#F2B27A', 3) + P('M-20,-22 C-30,-34 -24,-42 -17,-34 C-10,-46 14,-50 18,-30 C22,-10 8,-4 -2,-4 C-14,-4 -20,-12 -20,-22Z', '#FFF5E3') + P('M-12,-22 C-12,-12 4,-10 6,-20 C0,-17 -6,-19 -12,-22Z', '#F3DFC1') +
      C(4, -44, 4, '#F58CA0') + C(10, -46, 4.4, '#F58CA0') + C(15, -42, 3.6, '#F58CA0') + peep(9, -33) + P('M17,-32 L25,-29 L17,-26Z', '#F9BC7C') + E(19, -23, 2.4, 3.6, '#F58CA0') + cheek(6, -26),
    cat: () => shadow(20) + L('M-16,-8 C-32,-10 -30,-30 -22,-30', '#EBCFAF', 7) + E(-2, -14, 17, 14, '#F6E2CB') + E(4, -10, 9, 9, '#FFF8EF') + E(-7, -2, 6, 3.4, '#FFF8EF') + E(9, -2, 6, 3.4, '#FFF8EF') +
      P('M-9,-37 L-10,-55 L4,-46Z M23,-37 L25,-55 L11,-46Z', '#F6E2CB') + P('M-6,-42 L-7,-50 L0,-46Z M20,-42 L22,-50 L15,-46Z', '#FBC3D0') + E(7, -34, 18, 14.5, '#F6E2CB') + L('M7,-48 v5 M1,-47 v4 M13,-47 v4', '#DDBB96', 2.4) + peep(0, -34) + peep(15, -34) + cheek(-5, -28) + cheek(20, -28) + E(8, -30, 1.8, 1.3, '#F28DA6') + smile(8, -28) + L('M-1,-20 Q7,-15 15,-20', '#F9A8BC', 3.4) + C(7, -16, 3, '#FFE2A0'),
    cow: () => shadow(28) + [-18, -8, 8, 18].map(x => R(x - 3.5, -14, 7, 14, 3, '#FFF7F0') + R(x - 3.5, -4, 7, 4, 2, '#D9B8A6')).join('') + L('M-26,-28 C-34,-24 -32,-14 -33,-10', '#FFF7F0', 3) + C(-33, -9, 3.4, '#F7B4C4') + R(-28, -42, 54, 33, 16, '#FFFBF7') + P('M-18,-42 C-26,-30 -10,-22 -5,-31 C-2,-38 -4,-42 -8,-42Z', '#F9C0CE') + E(6, -15, 9, 5.5, '#F9C0CE') +
      E(9, -53, 7, 4, '#F9C0CE', 'transform="rotate(18 9 -53)"') + E(41, -53, 7, 4, '#FFFBF7', 'transform="rotate(-18 41 -53)"') + P('M15,-60 Q12,-70 18,-68 L21,-60Z M35,-60 Q38,-70 32,-68 L29,-60Z', '#EFD9BE') + R(9, -64, 32, 33, 15, '#FFFBF7') + P('M26,-64 C40,-64 43,-52 39,-46 C32,-46 26,-54 26,-64Z', '#F9C0CE') + peep(18, -51) + peep(32, -51) + E(25, -39, 13, 8, '#FBC9D3') + E(21, -40, 1.4, 1.8, '#C9788C') + E(29, -40, 1.4, 1.8, '#C9788C') + L('M22,-35 Q25,-33 28,-35', '#C9788C', 1.3) + flower(13, -62, 3, '#FFFFFF'),
    sheep: () => shadow(25) + [-12, -4, 8, 15].map(x => R(x - 3, -13, 6, 13, 3, '#E8CDBB')).join('') + [[-19, -20, 10], [-14, -32, 11], [0, -37, 12], [13, -31, 11], [17, -19, 10], [4, -15, 12], [-9, -14, 11], [0, -25, 15]].map(p => C(p[0], p[1], p[2], '#FBD3DE')).join('') + L('M-15,-29 a5,5 0 0 1 8,-2 M-5,-17 a5,5 0 0 1 8,-1 M-18,-17 a4,4 0 0 1 6,-2', '#F3B6C7', 1.8) +
      E(8, -34, 6, 3.4, '#F2DCCB', 'transform="rotate(-24 8 -34)"') + E(36, -34, 6, 3.4, '#F2DCCB', 'transform="rotate(24 36 -34)"') + E(22, -33, 12.5, 13.5, '#FFF0E4') + C(14, -44, 6.4, '#FBD3DE') + C(22, -47, 7.4, '#FBD3DE') + C(30, -44, 6.4, '#FBD3DE') + peep(17, -33) + peep(28, -33) + cheek(14, -27) + cheek(31, -27) + smile(22.5, -28),
  };

  /* ---------- things to sell and small icons (each about 40x40, standing on 0,0) ---------- */
  const goods = {
    clover: () => L('M0,-16 Q4,-6 2,0', GD, 3) + [0, 90, 180, 270].map(a => T(`translate(0,-20) rotate(${a})`, heart(0, -9, 7.5, GR))).join(''),
    egg: () => E(0, -16, 13, 16.5, '#FFF0DD', 'stroke="#EBD3B4" stroke-width="1.6"') + heart(1, -15, 5, '#F9B4C6') + E(-5, -24, 2.6, 4, '#FFFFFF'),
    shell: () => P('M0,-2 C-22,-8 -22,-32 0,-34 C22,-32 22,-8 0,-2Z', '#FBCBD2') + L('M0,-4 L0,-32 M-2,-5 L-11,-29 M2,-5 L11,-29 M-4,-6 L-17,-20 M4,-6 L17,-20', '#F0A5B3', 1.6) + R(-6, -6, 12, 6, 3, '#F0A5B3'),
    milk: () => P('M-10,0 V-22 Q-10,-28 -6,-30 V-36 H6 V-30 Q10,-28 10,-22 V0 Q10,2 8,2 H-8 Q-10,2 -10,0Z', '#FFF', 'stroke="#EBD3C4" stroke-width="1.6"') + R(-9, -21, 18, 22, 2, '#FBC3D0') + R(-7, -40, 14, 6, 2, '#F58CA0') + strawb(0, -13, .5, h => h),
    wool: () => C(0, -16, 16, '#FBC8D6') + L('M-12,-24 Q2,-26 13,-10 M-15,-16 Q0,-18 8,-3 M-6,-30 Q10,-28 15,-18 M-13,-8 Q0,-2 14,-24', '#F2A6BC', 1.8) + L('M10,-3 Q20,4 24,-3', '#F2A6BC', 2.2),
  };

  /* ---------- furniture and garden decor ---------- */
  const W = '#FFFBF5', WD = '#EFDDC9', WO = '#E3C4A1', WOD = '#CFA983', PK = '#F9BFCD', PD = '#EE9DB3', PL = '#FDE1E8';
  const st = c => `stroke="${c}" stroke-width="1.6"`;
  const ITEMS = {
    bed: { name: 'Canopy bed', in: 'room', w: 170, h: 190, art: () => shadow(78, 10) + R(-80, -170, 7, 170, 3, WD) + R(73, -170, 7, 170, 3, WD) +
      P('M-78,-168 C-60,-130 -60,-90 -76,-45 L-78,-45Z M78,-168 C60,-130 60,-90 76,-45 L78,-45Z', PL) +
      P('M-60,-60 V-104 C-60,-130 60,-130 60,-104 V-60Z', W, st(WD)) + heart(0, -106, 9, PK) + R(-68, -66, 136, 56, 12, W, st(WD)) +
      R(-48, -84, 44, 26, 11, '#FFFFFF', st(WD)) + R(4, -84, 44, 26, 11, PL, st(PK)) + P('M-70,-58 C-40,-68 40,-68 70,-58 V-14 Q70,-8 64,-8 H-64 Q-70,-8 -70,-14Z', PK) + P('M-70,-58 C-40,-68 40,-68 70,-58 V-46 C40,-55 -40,-55 -70,-46Z', '#FFF') +
      [[-46, -32], [-16, -26], [16, -34], [46, -26]].map(p => flower(p[0], p[1], 4, '#FFFFFF')).join('') + P('M-84,-172 H84 V-160 ' + Array.from({ length: 8 }, (_, i) => `Q${84 - i * 21 - 10.5},-146 ${84 - (i + 1) * 21},-160`).join(' ') + 'Z', PK, st(PD)) + C(-76.5, -176, 5, '#FFE2A0') + C(76.5, -176, 5, '#FFE2A0') + bow(0, -166, 1, PL, PD) },
    sofa: { name: 'Cloud sofa', in: 'room', w: 124, h: 74, art: () => shadow(58, 7) + R(-46, -6, 7, 6, 2, WOD) + R(39, -6, 7, 6, 2, WOD) + C(-26, -48, 21, '#F4E4D2') + C(26, -48, 21, '#F4E4D2') + C(0, -53, 20, '#F4E4D2') + R(-48, -50, 96, 42, 14, '#F4E4D2') + R(-44, -34, 44, 18, 8, '#FFF6EA') + R(0, -34, 44, 18, 8, '#FFF6EA') + R(-60, -42, 20, 38, 10, '#ECD6BE') + R(40, -42, 20, 38, 10, '#ECD6BE') + R(-34, -50, 24, 22, 7, PK, `transform="rotate(-10 -22 -40)" ${st(PD)}`) + heart(20, -40, 11, '#F9A8BC') },
    vanity: { name: 'Vanity table', in: 'room', w: 92, h: 136, art: () => shadow(40, 6) + E(0, -98, 28, 33, W, st(PD)) + E(0, -98, 22, 27, '#DDEFF5') + L('M-10,-108 L4,-118 M-9,-96 L10,-110', '#FFFFFF', 3, 'opacity=".8"') + bow(0, -131, .9, PK, PD) + R(-38, -44, 7, 44, 3, W, st(WD)) + R(31, -44, 7, 44, 3, W, st(WD)) + R(-44, -62, 88, 24, 6, W, st(WD)) + R(-37, -57, 34, 14, 4, PL) + R(3, -57, 34, 14, 4, PL) + C(-20, -50, 2.4, '#E8B96C') + C(20, -50, 2.4, '#E8B96C') + R(-34, -76, 9, 14, 3, '#D9C3F0') + R(-32, -81, 5, 6, 2, '#E8B96C') + R(22, -72, 7, 10, 2, '#F58CA0') + R(31, -70, 7, 8, 2, '#FFD0B5') },
    shelf: { name: 'Bookshelf', in: 'room', w: 76, h: 132, art: () => shadow(36, 6) + R(-36, -124, 72, 124, 7, WO, st(WOD)) + [-118, -80, -42].map((y, i) => R(-30, y, 60, 33, 3, '#F8E8D3') + [PK, '#CFE3C8', '#D9C3F0', '#FFD9B8', '#C9DDF2'].map((c, k) => k < 4 - (i === 1) ? R(-27 + k * 9, y + 6 + (k * 7 + i * 3) % 8, 7.5, 27 - (k * 7 + i * 3) % 8, 1.5, c) : '').join('')).join('') + T('translate(19,-85) scale(.42)', goods.egg()) + T('translate(12,-47) scale(.55)', C(0, -10, 10, '#F1D3B3') + C(0, -26, 9, '#F1D3B3') + C(-7, -34, 4, '#F1D3B3') + C(7, -34, 4, '#F1D3B3')) + T('translate(20,-9) scale(.5)', goods.wool()) },
    teatable: { name: 'Tea table', in: 'room', w: 84, h: 66, art: () => shadow(30, 5) + R(-4, -34, 8, 32, 3, WD) + E(0, -3, 17, 4, WD) + E(0, -36, 40, 9, W, st(WD)) + P('M-40,-37 Q-34,-24 -28,-30 Q-20,-20 -13,-27 Q0,-18 13,-27 Q20,-20 28,-30 Q34,-24 40,-37 A40,9 0 0 1 -40,-37Z', PL) + E(0, -38, 40, 8.5, '#FFF') + R(-10, -57, 20, 18, 8, PK) + L('M10,-52 q9,0 8,-7 M-10,-52 q-7,0 -7,5 q0,5 7,3', PK, 3) + C(0, -59, 2.6, PD) + R(-29, -46, 11, 8, 3, '#FFF6EA', st(PD)) + R(18, -46, 11, 8, 3, '#FFF6EA', st(PD)) },
    bear: { name: 'Teddy bear', in: 'room', w: 56, h: 68, art: () => shadow(22, 4) + E(0, -18, 18, 18, '#E9CBA8') + E(0, -16, 11, 12, '#F8E6CF') + E(-15, -6, 9, 7, '#E9CBA8') + E(15, -6, 9, 7, '#E9CBA8') + C(-15, -6, 4, PK) + C(15, -6, 4, PK) + E(-18, -26, 6, 10, '#E9CBA8', 'transform="rotate(30 -18 -26)"') + E(18, -26, 6, 10, '#E9CBA8', 'transform="rotate(-30 18 -26)"') + C(-14, -58, 7, '#E9CBA8') + C(14, -58, 7, '#E9CBA8') + C(-14, -58, 3.6, PK) + C(14, -58, 3.6, PK) + E(0, -46, 20, 17, '#E9CBA8') + E(0, -41, 8, 6, '#F8E6CF') + eye(-8, -47) + eye(8, -47) + E(0, -43, 2.4, 1.7, '#8A5F66') + cheek(-14, -41) + cheek(14, -41) + bow(0, -29, .7, PK, PD) },
    lamp: { name: 'Scallop lamp', in: 'room', w: 56, h: 128, art: () => C(0, -100, 34, '#FFEFC2', 'opacity=".35"') + shadow(18, 4) + E(0, -3, 15, 4, WOD) + R(-2.5, -86, 5, 84, 2, WOD) + P('M-14,-124 H14 L26,-88 Q19.5,-80 13,-88 Q6.5,-80 0,-88 Q-6.5,-80 -13,-88 Q-19.5,-80 -26,-88Z', PL, st(PD)) + L('M16,-84 V-70', PD, 1.5) + C(16, -68, 2.6, PD) },
    plant: { name: 'Potted monstera', in: 'room', w: 60, h: 84, art: () => shadow(18, 4) + [-55, 55, -28, 28, 0].map((a, i) => leaf(0, -24, i === 4 ? 56 : 46, a, i % 2 ? GR : GD, .4)).join('') + P('M-17,-30 H17 L13,-2 Q13,0 11,0 H-11 Q-13,0 -13,-2Z', PK) + R(-19, -33, 38, 8, 4, PD) + heart(0, -14, 5, '#FFF') },
    pouf: { name: 'Strawberry pouf', in: 'room', w: 60, h: 52, art: () => shadow(25, 5) + P('M0,0 C-34,-4 -34,-38 0,-38 C34,-38 34,-4 0,0Z', '#F79DB0') + [[-16, -22], [-5, -14], [7, -22], [17, -14], [-12, -8], [6, -6], [0, -28]].map(p => E(p[0], p[1], 1.6, 2.4, '#FFF0CF')).join('') + P('M-20,-35 L-10,-46 L-3,-40 L0,-48 L4,-40 L11,-46 L20,-35 L8,-31 L0,-34 L-8,-31Z', GR) },
    rugRound: { name: 'Daisy rug', in: 'room', layer: 'rug', w: 170, h: 70, art: () => T('translate(0,-35)', Array.from({ length: 14 }, (_, i) => { const a = i * Math.PI / 7; return E(Math.cos(a) * 66, Math.sin(a) * 25, 17, 9, '#FFFDF8', st('#F2E2D0')); }).join('') + E(0, 0, 66, 25, '#FFFDF8') + E(0, 0, 40, 15, '#FFE7B5') + E(0, 0, 28, 10, '#FFF0CF')) },
    rugHeart: { name: 'Heart rug', in: 'room', layer: 'rug', w: 160, h: 84, art: () => T('translate(0,-46) scale(1,.5)', heart(0, 0, 76, PK, st(PD)) + heart(0, 0, 62, PL) + heart(0, 0, 50, PK)) },
    window: { name: 'Sunny window', in: 'room', layer: 'wall', w: 118, h: 122, art: () => P('M-38,0 V-74 C-38,-116 38,-116 38,-74 V0Z', W, st(WD)) + P('M-31,-6 V-73 C-31,-107 31,-107 31,-73 V-6Z', '#CDE9F4') + C(14, -80, 9, '#FFF0BF') + E(-12, -56, 14, 6, '#FFF') + E(-4, -61, 9, 6, '#FFF') + P('M-31,-6 V-24 Q-12,-36 4,-24 Q18,-34 31,-26 V-6Z', '#CBE6C0') + L('M0,-100 V-4 M-33,-50 H33', W, 5) + P('M-52,-108 C-30,-104 -26,-70 -48,-4 H-56 V-108Z M52,-108 C30,-104 26,-70 48,-4 H56 V-108Z', PL, st(PK)) + R(-58, -114, 116, 7, 3.5, WO) + bow(-44, -46, .6, PK, PD) + bow(44, -46, .6, PK, PD) },
    picture: { name: 'Tulip painting', in: 'room', layer: 'wall', w: 54, h: 66, art: () => R(-25, -62, 50, 62, 6, WO, st(WOD)) + R(-19, -56, 38, 50, 3, '#FFF8EE') + T('translate(0,-12) scale(.72)', ripe.tulip(h => h)) },
    heartclock: { name: 'Heart clock', in: 'room', layer: 'wall', w: 56, h: 54, art: () => heart(0, -28, 26, PK, st(PD)) + C(0, -28, 14, '#FFFDF8') + L('M0,-28 V-37 M0,-28 L6,-25', '#8A5F66', 2) + C(0, -28, 1.8, PD) },
    lights: { name: 'Fairy lights', in: 'room', layer: 'wall', w: 180, h: 44, art: () => L('M-86,-38 Q-43,-6 0,-34 Q43,-6 86,-38', WOD, 1.6) + [[-70, -27], [-52, -20], [-34, -20], [-16, -27], [16, -27], [34, -20], [52, -20], [70, -27]].map((p, i) => C(p[0], p[1] + 4, 8, '#FFF3C4', 'opacity=".5"') + C(p[0], p[1] + 4, 4.4, [PK, '#FFE2A0', '#D9C3F0', '#CFE3C8'][i % 4])).join('') + bow(-86, -36, .6, PK, PD) + bow(86, -36, .6, PK, PD) },
    wallshelf: { name: 'Little shelf', in: 'room', layer: 'wall', w: 92, h: 52, art: () => R(-42, -9, 84, 7, 3, WO, st(WOD)) + L('M-30,-2 v4 M30,-2 v4', WOD, 4) + T('translate(-26,-9) scale(.8)', goods.milk()) + T('translate(2,-9) scale(.62)', ripe.lavender(h => h)) + T('translate(28,-9) scale(.75)', goods.shell()) },

    fence: { name: 'Picket fence', in: 'yard', w: 72, h: 42, art: () => R(-35, -28, 70, 5, 2, '#F6E8DA') + R(-35, -14, 70, 5, 2, '#F6E8DA') + [-29, -14.5, 0, 14.5, 29].map(x => P(`M${x - 5},0 V-32 L${x},-39 L${x + 5},-32 V0Z`, '#FFFDF9', st('#EBD9C8'))).join('') },
    cherry: { name: 'Cherry blossom tree', in: 'yard', w: 120, h: 142, art: () => shadow(34, 6) + P('M-8,0 C-4,-24 -7,-40 -20,-58 L-13,-62 C-6,-50 0,-48 3,-52 L12,-68 L18,-63 C8,-44 6,-24 10,0Z', '#C9A48A') + [[-32, -74, 24], [32, -76, 24], [-18, -100, 26], [18, -104, 27], [0, -80, 26], [0, -114, 20]].map((p, i) => C(p[0], p[1], p[2], i % 2 ? '#FBCBD8' : '#F9BDCD')).join('') + [[-38, -80], [-20, -108], [0, -90], [22, -112], [38, -82], [10, -70], [-16, -72], [2, -124]].map(p => flower(p[0], p[1], 3.6, '#FFF0F4', '#F28DA6')).join('') },
    flowers: { name: 'Flower patch', in: 'yard', w: 64, h: 34, art: () => E(0, -3, 30, 7, '#A9D3A0') + [[-22, 14, PK], [-10, 22, '#FFFFFF'], [2, 16, '#D9C3F0'], [13, 23, '#FFD0B5'], [24, 14, PK]].map(p => L(`M${p[0]},-2 V${-p[1]}`, GD, 2) + flower(p[0], -p[1] - 2, 3.8, p[2])).join('') },
    lamppost: { name: 'Garden lamp', in: 'yard', w: 44, h: 106, art: () => shadow(13, 3) + `<g class="glow">${C(0, -84, 26, '#FFEDB8', 'opacity=".55"')}</g>` + R(-2.5, -72, 5, 72, 2, '#E9D3C6') + R(-8, -5, 16, 5, 2, '#E0C5B5') + P('M-11,-72 L-13,-94 H13 L11,-72Z', '#FFF6D8', st('#E0C5B5')) + P('M-16,-94 Q0,-112 16,-94Z', PK, st(PD)) + bow(0, -68, .6, PK, PD) },
    bench: { name: 'Garden bench', in: 'yard', w: 84, h: 50, art: () => shadow(38, 5) + [-32, 32].map(x => R(x - 3, -46, 6, 46, 3, '#F6E8DA', st('#E3CDB9'))).join('') + R(-38, -44, 76, 7, 3, W, st(WD)) + R(-38, -33, 76, 7, 3, W, st(WD)) + R(-40, -20, 80, 8, 4, PK, st(PD)) + R(-26, -34, 18, 15, 5, '#FFF', st(PD)) + heart(-17, -27, 4, PK) },
    mailbox: { name: 'Mailbox', in: 'yard', w: 40, h: 62, art: () => shadow(11, 3) + R(-3, -36, 6, 36, 2, '#F6E8DA') + P('M-16,-34 V-48 Q-16,-58 -6,-58 H8 Q18,-58 18,-48 V-34Z', PK, st(PD)) + P('M-16,-34 V-48 Q-16,-58 -6,-58 Q4,-58 4,-48 V-34Z', PL, st(PD)) + heart(-6, -46, 5, PD) + L('M13,-50 V-62', WOD, 2) + P('M13,-62 h9 v6 h-9Z', '#FFD98F') },
    pond: { name: 'Lily pond', in: 'yard', layer: 'rug', w: 140, h: 58, art: () => T('translate(0,-28)', E(0, 1, 66, 26, '#EBDCCB') + E(0, 0, 59, 21, '#BFE2EC') + E(-10, -5, 34, 9, '#D6EFF5') + E(-26, 6, 13, 5, GR) + E(24, -4, 14, 5.5, GR) + E(14, 11, 10, 4, GL) + flower(-25, 2, 4.6, PK) + flower(25, -8, 4.6, '#FFF')) },
    fountain: { name: 'Fountain', in: 'yard', w: 90, h: 92, art: () => shadow(42, 6) + P('M-42,-22 H42 L36,-2 Q0,6 -36,-2Z', '#F6EADF', st('#E6D3C2')) + E(0, -22, 42, 9, '#FFF9F2', st('#E6D3C2')) + E(0, -22, 35, 6, '#BFE2EC') + R(-5, -54, 10, 32, 3, '#F6EADF', st('#E6D3C2')) + P('M-22,-56 H22 Q16,-42 0,-42 Q-16,-42 -22,-56Z', '#F6EADF', st('#E6D3C2')) + E(0, -56, 22, 5, '#BFE2EC') + L('M0,-58 Q-3,-82 -14,-60 M0,-58 Q3,-82 14,-60 M-20,-54 Q-27,-44 -26,-26 M20,-54 Q27,-44 26,-26', '#A9D8E8', 2.6) + heart(0, -80, 7, PK) },
    picnic: { name: 'Picnic blanket', in: 'yard', layer: 'rug', w: 110, h: 60, art: () => P('M-38,-44 H38 L52,-2 H-52Z', '#FFF', st(PK)) + P('M-23,-44 H-8 L-10,-2 H-31Z M8,-44 H23 L31,-2 H10Z', PK, 'opacity=".7"') + P('M-41,-35 H41 L45,-23 H-45Z M-48,-13 H48 L52,-2 H-52Z', PK, 'opacity=".5"') + R(-22, -36, 26, 18, 5, WO, st(WOD)) + L('M-18,-36 Q-9,-52 0,-36', WOD, 3) + strawb(20, -26, .8, h => h) + E(20, -10, 10, 3.4, '#FFF8EE', st(WD)) },
    mushroom: { name: 'Mushroom stool', in: 'yard', w: 50, h: 42, art: () => shadow(14, 3) + P('M-9,0 Q-7,-14 -10,-20 H10 Q7,-14 9,0Z', '#FFF6EA', st(WD)) + P('M-23,-18 C-22,-44 22,-44 23,-18 Q0,-12 -23,-18Z', '#F8A9BA') + C(-10, -26, 4, '#FFF') + C(5, -32, 4.6, '#FFF') + C(14, -22, 3, '#FFF') },
    topiary: { name: 'Heart topiary', in: 'yard', w: 52, h: 84, art: () => shadow(15, 3) + R(-2.5, -40, 5, 24, 2, '#C9A48A') + heart(0, -56, 25, GR) + heart(-4, -58, 13, GL, 'opacity=".6"') + P('M-13,-20 H13 L10,0 H-10Z', '#FFF6EA', st(WD)) + bow(0, -24, .6, PK, PD) },
    arch: { name: 'Rose arch', in: 'yard', w: 100, h: 126, art: () => L('M-38,0 V-74 C-38,-126 38,-126 38,-74 V0 M-28,0 V-72 C-28,-110 28,-110 28,-72 V0', '#FFFDF9', 4) + L('M-38,-20 h10 M-38,-40 h10 M-38,-60 h10 M28,-20 h10 M28,-40 h10 M28,-60 h10', '#FFFDF9', 3) + Array.from({ length: 13 }, (_, i) => { const t = i / 12, a = Math.PI * (1 + t); const x = i < 3 ? -33 : i > 9 ? 33 : Math.cos(Math.PI + (i - 2) / 8 * Math.PI) * 33, y = i < 3 ? -18 - i * 24 : i > 9 ? -18 - (12 - i) * 24 : -76 - Math.sin((i - 2) / 8 * Math.PI) * 32; return C(x + 5, y + 4, 7, GR) + C(x - 5, y - 2, 6, GD) + roseHead(x, y, 7, [PK, '#FBC4B4', '#F58FAE'][i % 3], h => h); }).join('') },
    stones: { name: 'Stepping stones', in: 'yard', layer: 'rug', w: 80, h: 26, art: () => E(-26, -9, 14, 6, '#F1E4D6', st('#E0CEBC')) + E(2, -15, 13, 5.5, '#F1E4D6', st('#E0CEBC')) + E(27, -8, 14, 6, '#F1E4D6', st('#E0CEBC')) + heart(-26, -9, 3, PK) + heart(27, -8, 3, PK) },
  };

  /* ---------- presents: from the neighbors and the flower album, never for sale ---------- */
  const flowerHeads = (list, kind, color, r) => list.map(([x, y], k) => T(`translate(${x},${y})`, head(kind, color, r, k))).join('');
  const photo = who => { const F = window.Friends, V = window.Avatar; return R(-34, -66, 68, 66, 8, WO, st(WOD)) + R(-28, -60, 56, 54, 5, '#FDE7EC') + E(0, -10, 28, 5, '#CBE6C0') +
    T('translate(-12,-9) scale(.25)', V ? V.draw(window.Art.look || {}) : '') + T('translate(13,-9) scale(.26)', F ? F.draw(who, 'excited') : '') + heart(0, -52, 4.5, '#F08BA5') + bow(0, -66, .7, PK, PD); };
  const GIFT_ITEMS = {
    cart: { name: 'Flower cart', gift: 'From Poppy', in: 'yard farm', w: 100, h: 104, art: () => shadow(46, 6) + L('M-34,-40 V-86 M34,-40 V-86', WOD, 3.4) + P('M-46,-84 L-36,-102 H36 L46,-84Z', '#FFFDF9', st(PD)) + [-27, -9, 9, 27].map((x, i) => i % 2 ? '' : P(`M${x - 9},-84 L${x - 6},-102 H${x + 6} L${x + 9},-84Z`, PK)).join('') + L(scal(-46, 46, -84, 7), PD, 2) +
      [[-28, -48], [-9, -52], [10, -48], [28, -52]].map(([x, y], i) => L(`M${x},-36 L${x},${y}`, GD, 3) + T(`translate(${x},${y - 7})`, head(i % 2 ? 'rose' : 'tulip', ['pink', 'yellow', 'lilac', 'peach'][i], 9))).join('') +
      R(-44, -42, 88, 26, 6, '#B9DDAE', st('#8DBF92')) + heart(0, -29, 7, '#FFFDF9') + L('M44,-36 L58,-44', WOD, 4) + [-28, 28].map(x => C(x, -12, 12, '#FFF6EA', st(WOD)) + L(`M${x - 9},-12 H${x + 9} M${x},-21 V-3`, WOD, 2) + C(x, -12, 3, PD)).join('') },
    butterflies: { name: 'Butterfly garden', gift: 'From Poppy', in: 'yard farm', w: 110, h: 90, art: () => E(0, -4, 52, 9, '#A9D3A0') + [[-40, 24, PK], [-24, 36, '#D9C3F0'], [-6, 28, '#FFFFFF'], [12, 40, '#FFD0B5'], [28, 26, PK], [42, 34, '#FFE08A']].map(p => L(`M${p[0]},-4 V${-p[1]}`, GD, 2.4) + leaf(p[0], -8, 12, 50, GR, .45) + flower(p[0], -p[1] - 4, 5.4, p[2])).join('') +
      [[-30, -62, '#F9A3BC', 0], [8, -76, '#BC9BE6', 4], [34, -58, '#FFD36E', 8]].map(([x, y, f, d]) => `<g transform="translate(${x},${y})"><g class="flit" style="animation-delay:${-d}s"><g class="wings">${[[-5, -2, 5.5, 6.5], [5, -2, 5.5, 6.5], [-4, 4.5, 4, 4], [4, 4.5, 4, 4]].map(q => E(...q, f, 'stroke="#FFFFFF" stroke-width="1.4"')).join('')}</g>${L('M0,-5 V6', '#8A5F66', 1.6)}</g></g>`).join('') },
    honeypot: { name: 'Honey pot', gift: 'From Waffles', in: 'room', w: 58, h: 64, art: () => shadow(24, 4) + P('M-20,-44 C-34,-34 -30,0 -14,0 H14 C30,0 34,-34 20,-44Z', '#F6C667', st('#DDA548')) + R(-22, -52, 44, 10, 5, '#FFD98F', st('#DDA548')) + P('M-18,-43 H18 V-37 Q14,-28 11,-37 Q6,-22 2,-37 Q-6,-30 -9,-38 Q-14,-32 -18,-38Z', '#E9A83E') + R(-14, -26, 28, 16, 5, '#FFF6EA') + heart(0, -18, 5, '#F08BA5') + L('M8,-50 L20,-64', WOD, 3.4) + E(21, -65, 4, 6, WO, st(WOD)) },
    photoPoppy: { name: 'Picture with Poppy', gift: 'From Poppy', in: 'room', layer: 'wall', w: 70, h: 76, art: () => photo('poppy') },
    photoWaffles: { name: 'Picture with Waffles', gift: 'From Waffles', in: 'room', layer: 'wall', w: 70, h: 76, art: () => photo('waffles') },
    crownarch: { name: 'Flower crown arch', gift: 'Grow all 8 tulips', in: 'yard farm', w: 112, h: 136, art: () => shadow(46, 6) + L('M-40,0 V-78 C-40,-138 40,-138 40,-78 V0', '#FFFDF9', 6) + L('M-40,0 V-78 C-40,-138 40,-138 40,-78 V0', '#C9E6BA', 2) +
      [[-40, -16], [-41, -40], [-40, -64], [-37, -88], [-28, -107], [-15, -119], [0, -123], [15, -119], [28, -107], [37, -88], [40, -64], [41, -40], [40, -16]].map(([x, y], i) => C(x, y, 8, GR) + T(`translate(${x},${y - 2})`, head('tulip', ['pink', 'yellow', 'sky', 'peach', 'lilac', 'mint', 'berry', 'rainbow'][i % 8], 8, i))).join('') + bow(0, -104, 1, PK, PD) },
  };
  // a new flower color comes with a vase of it
  for (const kind of Game.FLOWERS) for (const [color, c] of Object.entries(Game.COLORS)) if (!Game.SEED_COLORS.includes(color))
    GIFT_ITEMS[`vase.${kind}.${color}`] = { name: `${c.name} ${kind}s`, gift: 'New color', in: 'room', w: 48, h: 78, art: () => shadow(16, 3) + [[-12, -56, -16], [12, -54, 16], [0, -66, 0]].map(([x, y, a], k) => L(`M0,-20 L${x},${y}`, GD, 2.6) + T(`translate(${x},${y}) rotate(${a})`, head(kind, color, 10, k * 2))).join('') + leaf(-4, -24, 22, -52, GR, .3) + leaf(4, -24, 22, 52, GR, .3) + P('M-9,-34 H9 L8,-28 C20,-18 18,0 8,0 H-8 C-18,0 -20,-18 -8,-28Z', '#D6EEF6', st('#A9CFE0')) + bow(0, -27, .45, PK, PD) };

  /* ---------- wallpapers, floors, house paint ---------- */
  const pat = (id, w, h, s, t = '') => `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse" patternTransform="${t}">${s}</pattern>`;
  const WALLS = {
    stripes: { name: 'Pink stripe', p: i => pat(i, 36, 36, R(0, 0, 36, 36, 0, '#FEEFF2') + R(0, 0, 18, 36, 0, '#FCE1E7')) },
    hearts: { name: 'Hearts', p: i => pat(i, 44, 44, R(0, 0, 44, 44, 0, '#FFF6EC') + heart(11, 11, 5, '#F9C6D2') + heart(33, 33, 5, '#F9C6D2')) },
    gingham: { name: 'Gingham', p: i => pat(i, 28, 28, R(0, 0, 28, 28, 0, '#FFFAF5') + R(0, 0, 14, 28, 0, '#F9C6D2', 'opacity=".45"') + R(0, 0, 28, 14, 0, '#F9C6D2', 'opacity=".45"')) },
    daisies: { name: 'Daisies', p: i => pat(i, 52, 52, R(0, 0, 52, 52, 0, '#F3E6D6') + flower(13, 14, 5, '#FFFFFF') + flower(39, 40, 5, '#FFFFFF') + C(39, 14, 1.6, '#F7C1CF') + C(13, 40, 1.6, '#F7C1CF')) },
    lilac: { name: 'Lilac dots', p: i => pat(i, 30, 30, R(0, 0, 30, 30, 0, '#F1E8FA') + C(8, 8, 3, '#FFF') + C(23, 23, 3, '#FFF')) },
    cream: { name: 'Vanilla cream', p: i => pat(i, 40, 40, R(0, 0, 40, 40, 0, '#FDF1E1')) },
  };
  const plank = (i, a, b) => pat(i, 120, 44, R(0, 0, 120, 44, 0, a) + L('M0,0 H120 M0,22 H120 M40,0 V22 M100,22 V44', b, 1.6));
  const FLOORS = {
    oak: { name: 'Honey oak', p: i => plank(i, '#EFD6B8', '#E2C19D') },
    white: { name: 'White wood', p: i => plank(i, '#FBF2E8', '#EBDCCB') },
    check: { name: 'Pink check', p: i => pat(i, 80, 40, R(0, 0, 80, 40, 0, '#FFF6EF') + P('M0,20 L40,0 L80,20 L40,40Z', '#F9D3DC')) },
    carpet: { name: 'Fluffy carpet', p: i => pat(i, 24, 16, R(0, 0, 24, 16, 0, '#F7DDD9') + L('M3,6 q2,-4 4,0 M15,13 q2,-4 4,0', '#FCEBE8', 2)) },
  };
  const PAINTS = [
    { name: 'Rose', wall: '#FFF6EA', roof: '#F5A9BC', roofD: '#EA90A7', door: '#F9C6D2' },
    { name: 'Blush', wall: '#FCDDE3', roof: '#D9B79A', roofD: '#C9A283', door: '#FFF6EA' },
    { name: 'Lilac', wall: '#FBF4FF', roof: '#C9B1E4', roofD: '#B69BD6', door: '#F9C6D2' },
    { name: 'Mint', wall: '#FFFAF2', roof: '#A8D5BF', roofD: '#90C4AB', door: '#FBC9B0' },
    { name: 'Peach', wall: '#FFF1E2', roof: '#F9B99A', roofD: '#EEA381', door: '#CFE3C8' },
    { name: 'Sky', wall: '#FFFFFF', roof: '#AECDEB', roofD: '#97BBDD', door: '#F9C6D2' },
  ];
  // the cottage: 170 wide, stands on 0,0
  function house(i) {
    const p = PAINTS[i] || PAINTS[0], win = (x, y) => `<g>${R(x - 17, y - 20, 34, 38, 9, '#FFF', st(WD))}<rect class="pane" x="${x - 12}" y="${y - 15}" width="24" height="28" rx="6"/>${L(`M${x},${y - 15} V${y + 13} M${x - 12},${y - 1} H${x + 12}`, '#FFF', 3)}${R(x - 20, y + 16, 40, 9, 4, '#E9CBA8')}${[-13, -4, 5, 14].map((d, k) => flower(x + d, y + 14, 3, k % 2 ? '#FFF' : '#F9A8BC')).join('')}</g>`;
    return shadow(90, 8) + R(36, -168, 20, 44, 4, '#EBD3BC') + R(32, -172, 28, 9, 4, '#DDBFA4') + R(-74, -92, 148, 92, 8, p.wall, st(WD)) + P('M-74,-20 H74 V-6 Q74,0 68,0 H-68 Q-74,0 -74,-6Z', mix(p.wall, '#DDBB9C', .3)) +
      P('M-92,-84 C-70,-96 -40,-140 -22,-154 Q0,-166 22,-154 C40,-140 70,-96 92,-84 Q95,-74 84,-74 H-84 Q-95,-74 -92,-84Z', p.roof) +
      [0, 1, 2].map(r => L(Array.from({ length: 4 + r * 2 }, (_, k) => `M${(k - 2 - r) * 20},${-132 + r * 19} q10,11 20,0`).join(' '), p.roofD, 2.4)).join('') + L('M-84,-78 H84', p.roofD, 4) +
      C(0, -112, 15, '#FFF') + '<circle class="pane" cx="0" cy="-112" r="10.5"/>' + L('M0,-122 V-102 M-10,-112 H10', '#FFF', 2.6) +
      P('M-19,0 V-40 C-19,-62 19,-62 19,-40 V0Z', p.door, st(mix(p.door, '#8A5F66', .25))) + heart(0, -36, 7, '#FFF') + C(12, -20, 2.6, '#E8B96C') + R(-25, -3, 50, 7, 3.5, '#EBDCCB') + win(-48, -46) + win(48, -46);
  }

  /* ---------- farm buildings ---------- */
  const BARNS = [
    { name: 'Rose', wall: '#F7B3C3', line: '#EA98AE', door: '#EE9DB3', roof: '#F5A9BC' },
    { name: 'Strawberry', wall: '#EE8C96', line: '#DC7480', door: '#E47A86', roof: '#EE8C96' },
    { name: 'Biscuit', wall: '#EFD8BD', line: '#DCBF9E', door: '#E6C9A8', roof: '#F5A9BC' },
    { name: 'Lilac', wall: '#D3BEEA', line: '#BDA4DA', door: '#C5ADE1', roof: '#C9B1E4' },
    { name: 'Mint', wall: '#B4DCC8', line: '#99C7B0', door: '#A3D0BA', roof: '#A8D5BF' },
    { name: 'Peach', wall: '#FBC7AB', line: '#EFAE8D', door: '#F4B797', roof: '#F9B99A' },
    { name: 'Sky', wall: '#B9D5EE', line: '#9DBFDE', door: '#A9C9E6', roof: '#AECDEB' },
  ];
  const trim = (d, w = 4) => L(d, '#FFFDF9', w);
  const hay = () => shadow(26, 5) + R(-26, -30, 52, 30, 8, '#F6DDA0', st('#E3C074')) + L('M-20,-22 h13 M-2,-24 h16 M-16,-13 h20 M8,-14 h12 M-19,-6 h12 M0,-6 h15', '#E3C074', 1.8) + L('M-10,-30 V0 M11,-30 V0', PD, 2.6);
  const farm = {
    hay,
    // about 170 wide, stands on 0,0
    barn: (c = BARNS[0]) => shadow(98, 9) +
      R(66, -150, 38, 150, 6, '#FFF6EA', st(WD)) + L('M67,-118 H103 M67,-84 H103 M67,-50 H103 M67,-18 H103', WD, 2) + P('M63,-148 C63,-182 107,-182 107,-148Z', c.roof, st(c.line)) + C(85, -174, 3.4, '#FFE2A0') +
      P('M-78,0 V-84 L-56,-128 L0,-158 L56,-128 L78,-84 V0Z', c.wall) + L('M-58,-4 V-110 M-39,-4 V-128 M39,-4 V-128 M58,-4 V-110 M-20,-70 V-140 M20,-70 V-140', c.line, 1.8) +
      L('M-86,-80 L-60,-131 L0,-164 L60,-131 L86,-80', '#D9B79A', 11) + L('M-86,-84 L-61,-134 L0,-168 L61,-134 L86,-84', '#E9CDB3', 4) + trim('M-76,-2 V-80 M76,-2 V-80 M-74,-78 H74') +
      R(-19, -130, 38, 38, 8, '#8E6A62') + P('M-17,-94 V-106 Q-10,-116 -2,-108 Q6,-118 17,-106 V-94Z', '#F6DDA0') + L('M-9,-98 l3,-8 M2,-97 l-2,-9 M9,-98 l3,-7', '#E3C074', 1.6) + `<rect x="-19" y="-130" width="38" height="38" rx="8" fill="none" stroke="#FFFDF9" stroke-width="4"/>` + heart(0, -141, 6, '#FFFDF9') +
      R(-35, -66, 70, 66, 3, c.door) + trim('M-34,-65 H34 V-1 H-34Z M0,-65 V-1', 4) + trim('M-32,-62 L-2,-4 M-2,-62 L-32,-4 M32,-62 L2,-4 M2,-62 L32,-4', 3) + [-56, 56].map(x => `<rect class="pane" x="${x - 9}" y="-58" width="18" height="20" rx="4" stroke="#FFFDF9" stroke-width="3"/>`).join(''),
    windmill: (c = BARNS[0]) => shadow(24, 5) + P('M-19,0 L-11,-92 H11 L19,0Z', '#FFF6EA', st(WD)) + L('M-14,-60 H14 M-16,-30 H16', WD, 2) + P('M-7,0 V-17 Q0,-26 7,-17 V0Z', c.roof) + P('M-15,-90 Q0,-116 15,-90Z', c.roof, st(c.line)) +
      `<g transform="translate(0,-88)"><g class="sails">${[0, 90, 180, 270].map(a => T(`rotate(${a})`, L('M0,0 V-52', WOD, 3) + R(0, -52, 15, 38, 3, '#FFFDF9', st(PK)) + L('M0,-40 H15 M0,-27 H15 M7.500,-52 V-14', PK, 1.4))).join('')}</g></g>` + C(0, -88, 5, '#FFE2A0'),
    trough: () => shadow(26, 4) + E(0, -17, 25, 5, '#BFE2EC') + P('M-27,-18 L-23,0 H23 L27,-18 Q0,-9 -27,-18Z', WO, st(WOD)) + E(0, -18, 26, 5.5, '#BFE2EC', st(WOD)),
    barrow: () => shadow(24, 4) + L('M14,-14 L36,-22 M10,-8 L16,0', WOD, 3.4) + E(-4, -26, 19, 8, '#9CCB9A') + T('translate(-12,-22) scale(.5)', ripe.radish(h => h)) + T('translate(5,-22) scale(.5)', ripe.carrot(h => h)) + P('M-27,-25 H21 L13,-8 H-14Z', PK, st(PD)) + C(-19, -6, 6.4, '#FFFDF9', st(WOD)) + C(-19, -6, 2, WOD),
    can: () => shadow(9, 2) + P('M-8,0 V-17 L-5,-22 V-27 H5 V-22 L8,-17 V0Z', '#EDE6EA', st('#D5C8CF')) + L('M-8,-9 H8', PK, 3),
    // post-and-rail fence from x0 to x1, standing on y
    rail: (x0, x1, y) => { let o = L(`M${x0},${y - 23} H${x1} M${x0},${y - 10} H${x1}`, '#E6D0BA', 7) + L(`M${x0},${y - 24} H${x1} M${x0},${y - 11} H${x1}`, '#FFFBF4', 5); for (let x = x0; x <= x1; x += 40) o += R(x - 4.5, y - 34, 9, 35, 3.5, '#FFFBF4', st('#E6D0BA')); return o; },
  };

  const scal = (x0, x1, y, n, c) => Array.from({ length: n }, (_, i) => { const w = (x1 - x0) / n; return `M${x0 + i * w},${y} q${w / 2},8 ${w},0`; }).join(' ');
  Object.assign(ITEMS, {
    hutch: { name: 'Bunny hutch', in: 'farm', w: 92, h: 78, art: () => shadow(42, 6) + [-34, 34].map(x => R(x - 3, -16, 6, 16, 2, WO)).join('') + R(-38, -54, 76, 42, 5, '#FFF6EA', st(WD)) +
      R(-33, -48, 38, 31, 5, '#F6E3CB', st(WO)) + P('M-31,-18 Q-22,-30 -14,-22 Q-6,-30 3,-18Z', '#F6DDA0') + L('M-26,-48 V-17 M-18,-48 V-17 M-10,-48 V-17 M-2,-48 V-17 M-33,-38 H5 M-33,-28 H5', '#FFFFFF', 1.5) + P('M12,-13 V-32 C12,-46 33,-46 33,-32 V-13Z', '#A9857A') + P('M12,-13 V-17 Q22,-23 33,-17 V-13Z', '#F6DDA0') +
      P('M12,-13 H33 L42,1 H20Z', WO, st(WOD)) + L('M15,-9 H36 M18,-4 H39', WOD, 1.8) + P('M-46,-50 L-32,-74 H32 L46,-50Z', PK, st(PD)) + L(scal(-40, 40, -58, 6) + scal(-34, 34, -67, 5), PD, 1.8) + E(-5, -80, 3.4, 8, '#FFFAF5', st(PK)) + E(5, -80, 3.4, 8, '#FFFAF5', st(PK)) + C(0, -72, 7, '#FFFAF5', st(PK)) },
    coop: { name: 'Chicken coop', in: 'farm', w: 104, h: 112, art: () => shadow(44, 6) + [-30, 24].map(x => R(x - 3, -20, 6, 20, 2, WO)).join('') +
      R(28, -48, 22, 26, 4, '#FBE3D0', st(WD)) + P('M25,-47 L28,-56 H49 L54,-47Z', PK, st(PD)) + P('M31,-25 Q39,-33 48,-25Z', '#F6DDA0') + E(37, -29, 4, 5, '#FFF9F0', st(WD)) + E(43, -29, 4, 5, '#FFF0DD', st(WD)) +
      P('M-36,-18 V-66 L-3,-94 L30,-66 V-18Z', '#FFF6EA', st(WD)) + L('M-34,-32 H29 M-34,-46 H29', '#F3E3D0', 2) + P('M-17,-18 V-38 C-17,-54 11,-54 11,-38 V-18Z', '#A9857A', st('#FFFFFF')) + P('M-17,-18 V-23 Q-3,-30 11,-23 V-18Z', '#F6DDA0') + P('M-14,-19 H8 L-8,2 H-34Z', WO, st(WOD)) + L('M-17,-14 H4 M-22,-9 H0 M-28,-3 H-4', WOD, 1.8) +
      L('M-45,-60 L-3,-97 L39,-60', PD, 11) + L('M-45,-61 L-3,-98 L39,-61', PK, 8) + heart(-3, -68, 8, '#F9A8BC') + L('M-3,-101 V-109', WOD, 2) + P('M-11,-109 Q-4,-104 5,-109 L8,-115 L2,-112 Q-4,-111 -7,-115Z', '#FFE2A0') },
    hay: { name: 'Hay bale', in: 'farm', w: 56, h: 34, art: hay },
    trough: { name: 'Water trough', in: 'farm', w: 58, h: 28, art: farm.trough },
    can: { name: 'Milk can', in: 'farm', w: 22, h: 30, art: farm.can },
    barrow: { name: 'Wheelbarrow', in: 'farm', w: 72, h: 44, art: farm.barrow },
    scarecrow: { name: 'Scarecrow', in: 'farm', w: 82, h: 100, art: () => shadow(14, 3) + R(-3, -50, 6, 50, 2, WO) + R(-37, -58, 74, 5, 2, WO) + L('M-34,-55 l-7,-4 M-34,-55 l-8,1 M-34,-55 l-6,6 M34,-55 l7,-4 M34,-55 l8,1 M34,-55 l6,6', '#E8C77E', 2.4) + P('M-29,-63 H29 V-48 L15,-46 L18,-20 H-18 L-15,-46 L-29,-48Z', '#C9DDF2', st('#A9C4DE')) + L('M-8,-62 V-20 M8,-62 V-20 M-17,-34 H17 M-28,-55 H28', '#FFFFFF', 1.8) + heart(9, -28, 5, PK) + C(0, -74, 14, '#F8E6C6') + C(-5, -74, 1.8, '#5A4048') + C(5, -74, 1.8, '#5A4048') + cheek(-9, -69) + cheek(9, -69) + L('M-3,-68 Q0,-65 3,-68', '#8A5F66', 1.5) + E(0, -83, 23, 5, '#F3DCB4', st('#DFC08C')) + P('M-13,-84 C-12,-101 12,-101 13,-84Z', '#F8E6C6') + L('M-13,-86 Q0,-82 13,-86', PK, 4) + bow(0, -60, .6, PK, PD) },
    sign: { name: 'Farm sign', in: 'farm yard', w: 66, h: 56, art: () => shadow(20, 3) + [-21, 21].map(x => R(x - 3, -46, 6, 46, 2, WOD)).join('') + R(-32, -48, 64, 30, 8, WO, st(WOD)) + R(-28, -44, 56, 22, 5, '#FFF6EA') + T('translate(-14,-25) scale(.3)', ripe.tulip(h => h)) + heart(0, -33, 6, '#F9A8BC') + T('translate(14,-25) scale(.3)', ripe.tulip(h => h)) },
    tractor: { name: 'Pink tractor', in: 'farm', w: 114, h: 88, art: () => shadow(52, 6) + R(28, -70, 5, 26, 2, WOD) + C(33, -77, 5, '#FFFFFF', 'opacity=".7"') + R(-4, -48, 54, 28, 9, PK, st(PD)) + R(-34, -52, 36, 32, 7, PK, st(PD)) + L('M-30,-50 V-78 M2,-48 V-78', '#FFFDF9', 4) + R(-38, -84, 48, 9, 4.5, PD) + R(-22, -58, 18, 8, 4, '#FFF6EA') + L('M8,-50 L3,-60', WOD, 3) + L('M36,-41 V-28 M42,-41 V-28', '#FFFDF9', 2.6) + C(48, -38, 4, '#FFE9A8') + heart(18, -35, 6, '#FFF') + C(-20, -23, 23, '#8E6F72') + C(-20, -23, 15, '#FFF6EA') + flower(-20, -23, 7, PK) + C(35, -13, 13, '#8E6F72') + C(35, -13, 8, '#FFF6EA') + C(35, -13, 3, PK) },
    beehive: { name: 'Beehive', in: 'farm yard', w: 58, h: 66, art: () => shadow(18, 3) + R(-19, -9, 38, 5, 2, WO) + L('M-13,-5 V0 M13,-5 V0', WOD, 4) + [[-14, 19, 12], [-25, 20, 12], [-36, 17, 12], [-46, 11, 10]].map(q => R(-q[1], q[0] - 6, q[1] * 2, q[2], 6, '#FBDD98', st('#EBC46E'))).join('') + E(0, -17, 5, 5.5, '#A9857A') + [[-23, -50], [22, -58]].map(q => E(q[0], q[1] - 4, 3, 4, '#FFFFFF', 'opacity=".9"') + E(q[0], q[1], 4.6, 3.4, '#FFE08A') + L(`M${q[0] - 1},${q[1] - 3} v6 M${q[0] + 2},${q[1] - 2.500} v5`, '#8A6A5A', 1.3)).join('') },
    sunflowers: { name: 'Sunflowers', in: 'farm yard', w: 68, h: 72, art: () => E(0, -2, 30, 5, '#A9D3A0') + [[-20, 44], [0, 58], [20, 46]].map(q => L(`M${q[0]},0 V${-q[1]}`, GD, 3) + leaf(q[0], -14, 16, -55, GR, .45) + leaf(q[0], -20, 16, 55, GR, .45) + Array.from({ length: 10 }, (_, a) => E(q[0], -q[1] - 9, 3.4, 6, '#FFE08A', `transform="rotate(${a * 36} ${q[0]} ${-q[1]})"`)).join('') + C(q[0], -q[1], 6.4, '#C79A78')).join('') },
    crate: { name: 'Fruit crate', in: 'farm', w: 48, h: 38, art: () => shadow(21, 4) + strawb(-12, -26, .75, h => h) + strawb(12, -26, .75, h => h) + strawb(0, -30, .85, h => h) + R(-22, -22, 44, 22, 3, WO, st(WOD)) + L('M-21,-11 H21', WOD, 2) + heart(0, -11, 5, '#FFF6EA') },
    peach: { name: 'Peach tree', in: 'farm yard', w: 100, h: 118, art: () => shadow(28, 5) + P('M-7,0 C-3,-20 -6,-34 -14,-48 L14,-50 C6,-34 5,-20 8,0Z', '#C9A48A') + [[-26, -62, 21], [26, -64, 21], [-13, -84, 23], [15, -86, 23], [0, -66, 24], [0, -98, 17]].map((q, i) => C(q[0], q[1], q[2], i % 2 ? '#ABD6A2' : GR)).join('') + [[-30, -62], [-10, -84], [14, -66], [30, -72], [16, -96], [-8, -58]].map(q => C(q[0], q[1], 6, '#FDC0A0') + C(q[0] - 2, q[1] - 1, 3, '#FBA9A6', 'opacity=".6"') + leaf(q[0], q[1] - 5, 7, 40, GD, .5)).join('') },
  });
  ['flowers', 'lamppost', 'stones', 'mushroom', 'cherry'].forEach(id => { ITEMS[id].in = 'yard farm'; });

  for (const [table, list] of [[Game.SHOP.item, ITEMS], [Game.SHOP.wall, WALLS], [Game.SHOP.floor, FLOORS]]) for (const id in list) Object.assign(list[id], table[id]);
  Object.assign(ITEMS, GIFT_ITEMS);

  /* ---------- interface icons, 24x24 ---------- */
  const I = (s) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${s}</svg>`;
  const s2 = 'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"';
  const ICONS = {
    farm: I(`<g ${s2}><path d="M12 21V11M12 13C12 8 8 6 4 6c0 5 3 7 8 7ZM12 11c0-5 4-7 8-7 0 5-3 7-8 7Z"/></g>`),
    house: I(`<g ${s2}><path d="M4 11 12 4l8 7M6 10v10h12V10M12 17.5c-3-2-3-4.500-1.200-4.500.7 0 1.200.7 1.200.7s.5-.7 1.200-.7c1.800 0 1.800 2.500-1.200 4.500Z"/></g>`),
    closet: I(`<g ${s2}><path d="M9 3c0 3 6 3 6 0l1 0 0 7 4 9c-5 2.500-11 2.500-16 0l4-9V3ZM8 10h8"/></g>`),
    paw: I('<g fill="currentColor"><ellipse cx="12" cy="16" rx="5" ry="4.200"/><ellipse cx="5.500" cy="11" rx="2" ry="2.600"/><ellipse cx="18.500" cy="11" rx="2" ry="2.600"/><ellipse cx="9.300" cy="6.500" rx="2" ry="2.700"/><ellipse cx="14.700" cy="6.500" rx="2" ry="2.700"/></g>'),
    basket: I(`<g ${s2}><path d="M3.500 10h17l-2 10h-13ZM7 10c0-8 10-8 10 0M9.500 13.500v3M14.500 13.500v3"/></g>`),
    gear: I(`<g ${s2}><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/></g>`),
    brush: I(`<g ${s2}><path d="M14 10 20 4M9 11l4 4c-1 5-6 5-9 4 2-1 1-3 2-5 .7-1.600 1.700-2.600 3-3Z"/></g>`),
    flip: I(`<g ${s2}><path d="M12 4v16M8 8l-4 8h4ZM16 8l4 8h-4Z"/></g>`),
    box: I(`<g ${s2}><path d="M4 8h16v11H4ZM3 5h18v3H3ZM10 12h4"/></g>`),
    cup: I(`<g ${s2}><path d="M4 10h13v4a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6ZM17 11h1.500a2.500 2.500 0 0 1 0 5H16M8 3q2 2 0 4M13 3q2 2 0 4"/></g>`),
    book: I(`<g ${s2}><path d="M12 6c-2-2-5-2-8-1v13c3-1 6-1 8 1 2-2 5-2 8-1V5c-3-1-6-1-8 1ZM12 6v13"/></g>`),
    close: I(`<g ${s2}><path d="M6 6l12 12M18 6 6 18"/></g>`),
    coin: `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${C(12, 12, 10, '#F6C667')}${C(12, 12, 7.6, '#FFE09A')}${heart(12, 11.6, 4, '#F0B24A')}</svg>`,
    drop: `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${P('M12,3 C17,10 19,13 19,16 A7,7 0 0 1 5,16 C5,13 7,10 12,3Z', '#8CC8E4')}</svg>`,
    heart: `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${heart(12, 11, 9, '#F08BA5')}</svg>`,
    heart0: `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${heart(12, 11, 9, '#EFDDD0')}</svg>`,
  };
  const svg = (x, y, w, h, s, cls = '') => `<svg class="${cls}" viewBox="${x} ${y} ${w} ${h}" aria-hidden="true">${s}</svg>`;
  const thumb = {
    crop: id => { const [kind, color] = id.split('.'); return svg(-32, -62, 64, 68, ripe[kind](h => h, color), 'th'); },
    good: id => svg(-24, -44, 48, 50, goods[id](), 'th'),
    animal: k => svg(k === 'cow' ? -36 : -34, -74, 80, 80, animals[k](), 'th'),
    item: id => { const i = ITEMS[id]; return svg(-i.w / 2 - 4, -i.h - 4, i.w + 8, i.h + 10, i.art(), 'th'); },
    head: (kind, color) => svg(-18, -18, 36, 36, head(kind, color, 14), 'th'),
    any: id => ripe[id.split('.')[0]] ? thumb.crop(id) : goods[id] ? thumb.good(id) : window.Treats.thumb(id),
  };
  window.Art = { P, C, E, R, L, T, mix, heart, flower, bow, shadow, crop, leaf, head, petal3, PETALS, animals, goods, ITEMS, WALLS, FLOORS, PAINTS, BARNS, house, farm, ICONS, svg, thumb };
})();
