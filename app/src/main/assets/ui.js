// Screens, taps, dragging, saving.
(function () {
  const G = Game, A = Art, $ = id => document.getElementById(id), IC = A.ICONS;
  const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const now = () => Date.now();
  const native = window.Android;
  let S = G.loadGame(native ? native.load() : localStorage.getItem('farm'));
  let screen = 'farm', edit = null, sel = -1, trayTab = 0, closetTab = 'outfit', tryOn = null, sheetName = null, sheetArg = null, sheetHtml = '';

  /* ---------- save ---------- */
  let saveT;
  function flush() { clearTimeout(saveT); saveT = 0; const j = JSON.stringify(S); if (native) native.save(j); else localStorage.setItem('farm', j); }
  function save() { if (!saveT) saveT = setTimeout(flush, 400); }
  addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); else tick(); });

  /* ---------- sound: little soft notes ---------- */
  let ac;
  function play(name) {
    if (!S.sound) return;
    try {
      ac = ac || new AudioContext(); if (ac.state === 'suspended') ac.resume();
      const notes = { tap: [[660, 0]], plant: [[392, 0], [523, .07]], water: [[880, 0], [700, .06], [990, .12]], harvest: [[523, 0], [659, .07], [784, .14]], coin: [[988, 0], [1319, .08]], level: [[523, 0], [659, .1], [784, .2], [1047, .3]], pet: [[740, 0], [880, .1]], no: [[330, 0], [294, .1]] }[name];
      for (const [f, t] of notes) {
        const o = ac.createOscillator(), g = ac.createGain(), at = ac.currentTime + t;
        o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.09, at + .012); g.gain.exponentialRampToValueAtTime(.0008, at + .24);
        o.connect(g).connect(ac.destination); o.start(at); o.stop(at + .26);
      }
    } catch (e) { /* sound is optional */ }
  }

  /* ---------- small helpers ---------- */
  const price = n => `<span class="price">${IC.coin}${n}</span>`;
  const time = ms => { const m = Math.ceil(ms / 60e3); return m < 60 ? m + ' min' : (m % 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m / 60} h`); };
  let toastT;
  function toast(t) { $('toast').textContent = t; $('toast').className = 'on'; clearTimeout(toastT); toastT = setTimeout(() => $('toast').className = '', 2400); }
  function rise(x, y, html) { const d = document.createElement('div'); d.className = 'up'; d.style.left = x + 'px'; d.style.top = y + 'px'; d.innerHTML = html; $('fx').append(d); setTimeout(() => d.remove(), 1100); }
  function petals(x, y, n = 9) {
    for (let i = 0; i < n; i++) { const d = document.createElement('div'); d.className = 'petal'; const a = i / n * 6.28; d.style.cssText = `left:${x}px;top:${y}px;background:${['#F9B4C6', '#FFE2A0', '#D8C2F0', '#FFFFFF'][i % 4]};--x:${Math.cos(a) * 52}px;--y:${Math.sin(a) * 52 - 14}px`; $('fx').append(d); setTimeout(() => d.remove(), 800); }
  }
  const mid = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  function pay(n) { if (S.coins < n) { play('no'); toast(`You need ${n - S.coins} more coins`); return false; } S.coins -= n; save(); hud(); return true; }
  function gainXp(n) { if (G.gainXp(S, n)) levelled(); }
  function levelled() { save(); hud(); soonLevel(); }
  // The level panel waits for her finger to lift and for any open sheet to close
  let levelT = 0;
  function soonLevel() { clearTimeout(levelT); levelT = setTimeout(showLevel, 700); }
  function showLevel() {
    levelT = 0;
    if (sheetName || edit || pressing || document.hidden || S.seen >= G.levelOf(S.xp)) return;
    S.seen++; save(); play('level'); sheet('level', S.seen);
  }
  const level = () => G.levelOf(S.xp);
  const MANY = { radish: 'radishes', strawberry: 'strawberries', tulip: 'tulips', carrot: 'carrots', blueberry: 'blueberries', lavender: 'lavender', rose: 'roses', pumpkin: 'pumpkins', clover: 'lucky clovers', egg: 'eggs', shell: 'seashells', milk: 'strawberry milks', wool: 'pink wool' };
  const nameOf = id => G.CROPS[id] ? G.CROPS[id].name : G.GIFTS[id];
  const amount = (id, n) => `${n} ${n > 1 ? MANY[id] : nameOf(id).toLowerCase()}`;
  const swatch = (d, n) => `<svg class="th" viewBox="0 0 80 80"><defs>${d.p('sw' + n)}</defs><rect x="1.500" y="1.500" width="77" height="77" rx="16" fill="url(#sw${n})" stroke="#DCC2A2" stroke-width="3"/></svg>`;

  /* ---------- top and bottom bars ---------- */
  function hud() {
    const l = G.levelOf(S.xp);
    $('hud').hidden = !!edit;
    $('hud').innerHTML = `<div class="pill farm"><b>${esc(S.farm || 'My farm')}</b><div class="lvl">Level ${l}<div class="bar"><i style="width:${G.levelProgress(S.xp) * 100}%"></i></div></div></div><div class="space"></div>
      <div class="pill coins">${IC.coin}${S.coins}</div><button class="pill round" data-act="sheet" data-v="settings" aria-label="Settings">${IC.gear}</button>` +
      (screen !== 'closet' ? `<button id="deco" class="pill" data-act="edit">${IC.brush}Decorate</button>` : '') +
      (screen === 'yard' || screen === 'home' ? `<button id="door" class="pill" data-act="go" data-v="${screen === 'yard' ? 'home' : 'yard'}">${screen === 'yard' ? IC.house + 'Go inside' : IC.farm + 'Garden'}</button>` : '');
  }
  function nav() {
    const n = Object.values(S.basket).reduce((t, b) => t + b.n, 0), gifts = S.animals.filter(a => G.giftReady(a, now())).length;
    const order = S.orders.some(o => G.canDeliver(S, o));
    const b = (id, icon, label, act, dot) => `<button data-act="${act}" data-v="${id}" class="${(screen === id || id === 'yard' && screen === 'home') && !sheetName || sheetName === id ? 'on' : ''}">${icon}${label}${dot ? `<span class="dot">${dot}</span>` : ''}${id === 'market' && order ? '<span class="dot ready" aria-label="An order is ready"></span>' : ''}</button>`;
    $('nav').hidden = !!edit;
    $('nav').innerHTML = b('farm', IC.farm, 'Farm', 'go') + b('yard', IC.house, 'House', 'go') + b('closet', IC.closet, 'Closet', 'go') + b('animals', IC.paw, 'Animals', 'sheet', gifts) + b('market', IC.basket, 'Market', 'sheet', n);
  }

  /* ---------- scenes: a 400 x 800 world, standing on the bottom of the screen ---------- */
  const H = 800;
  function frame(inner, cls = '') {
    const r = $('stage').getBoundingClientRect(), h = 400 * r.height / r.width, tall = h >= H, w = tall ? 400 : H * r.width / r.height;
    $('stage').innerHTML = `<svg id="scene" class="${cls}" viewBox="${tall ? `0 ${H - h} 400 ${h}` : `${(400 - w) / 2} 0 ${w} ${H}`}" role="img" aria-label="${screen === 'home' ? 'Inside the house' : screen === 'yard' ? 'The garden' : 'The farm'}">${inner}</svg>`;
  }
  function world(e) { const m = $('scene').getScreenCTM().inverse(); return [e.clientX * m.a + m.e, e.clientY * m.d + m.f]; }

  const LANE = 492;
  const place = () => screen === 'home' ? S.room : screen === 'farm' ? S.field : S.yard;
  const layer = id => A.ITEMS[id].layer;
  function itemSvg(it, i) {
    const f = it.f ? 'scale(-1,1)' : '', d = A.ITEMS[it.id];
    return `<g class="item ${i === sel && edit ? 'picked' : ''}" data-i="${i}" transform="translate(${it.x},${it.y})"><g transform="${f}">${edit ? `<rect x="${-d.w / 2}" y="${-d.h}" width="${d.w}" height="${d.h}" fill="#fff" fill-opacity="0"/>` : ''}${d.art()}</g></g>`;
  }
  const sorted = (items, want) => items.map((it, i) => [it, i]).filter(p => want(layer(p[0].id))).sort((a, b) => a[0].y - b[0].y);

  const plotPos = i => [59 + 94 * (i % 4), 594 + 82 * Math.floor(i / 4)];
  const thirsty = p => p && !G.isRipe(p) && p.water < .5;
  const plotKey = p => p ? [p.crop, G.stage(p), Math.round(p.health / 4), Math.ceil(p.water * 4), thirsty(p)].join() : 'x';
  function plotSvg(i) {
    const p = S.plots[i], { P, E, R, L, C } = A;
    // beds she hasn't bought yet are still wild grass
    if (i >= S.open) return R(-47.5, -41.5, 95.5, 83.5, 0, '#C2E2B2') + [[-28, -14], [24, -20], [-14, 24], [30, 20]].map(([x, y], k) => (k + i) % 3 ? L(`M${x},${y} q-1,-6 -5,-8 M${x},${y} v-10 M${x},${y} q1,-6 5,-8`, '#9FCB95', 2) : A.flower(x, y, 3, '#FFF')).join('') +
      (i === S.open ? R(-30, -17, 60, 34, 17, '#FFF9F2') + `<svg x="-25" y="-10" width="20" height="20" viewBox="0 0 24 24">${IC.coin}</svg><text x="10" y="5.500" text-anchor="middle" font-size="15" font-weight="600" fill="#63434A">${G.PLOT_PRICES[i - G.START_PLOTS]}</text>` : '');
    const wet = p && !G.isRipe(p) ? p.water : p ? .5 : 0, soil = A.mix('#DDBE9F', '#AD8469', Math.min(1, wet * 1.3)), deep = A.mix(soil, '#8A5F4A', .26), lite = A.mix(soil, '#FFF3E2', .2);
    // plowed ridges
    let s = R(-45, -39, 90, 78, 10, deep) + [-37, -12, 13].map(y => R(-45, y, 90, 22, 10, soil) + L(`M-36,${y + 5} H36`, lite, 2.4)).join('');
    if (!p) return s + L('M-6,0 h12 M0,-6 v12', '#FFF9F2', 3.6);
    const st = G.stage(p);
    if (p.health < 45 && !p.water && st < 3) s += L('M-36,-2 l7,4 l-3,6 M26,-6 l6,5 l5,-1 M-6,24 l6,3 l5,-3', '#A9866C', 1.6);
    const one = A.crop(p.crop, st, p.health);
    s += `<g class="${st === 3 ? 'ripe' : ''}">${[[-30, -13], [0, -15], [30, -13], [-30, 25], [0, 23], [30, 25]].map(q => `<g transform="translate(${q[0]},${q[1]}) scale(.54)">${E(0, 1, 18, 5, deep)}${one}</g>`).join('')}</g>`;
    if (st === 3) s += [[-38, -34], [38, -30], [14, 2]].map((q, k) => `<g transform="translate(${q[0]},${q[1]})"><path class="twinkle" style="animation-delay:${k * .5}s" d="M0,-6 L1.600,-1.600 6,0 1.600,1.600 0,6 -1.600,1.600 -6,0 -1.600,-1.600Z" fill="#FFF4C2" stroke="#F3CF7C" stroke-width=".8"/></g>`).join('');
    else if (thirsty(p)) s += `<g class="bubble">${C(27, -30, 13, '#FFFFFF')}${C(16, -17, 3, '#FFFFFF')}${P('M27,-41 C31,-35 33,-33 33,-30 A6,6 0 0 1 21,-30 C21,-33 23,-35 27,-41Z', p.water ? '#A9D6EA' : '#7FBFE0')}</g>`;
    return s;
  }

  // sky follows the real time of day
  function sky() {
    const h = new Date().getHours();
    if (h >= 21 || h < 5) return { a: '#8F8BC4', b: '#E3BFDC', sun: '#FFF6D8', night: 1 };
    if (h < 8) return { a: '#FBD0DA', b: '#FFF0DC', sun: '#FFE3AE' };
    if (h < 17) return { a: '#C4E6F4', b: '#FFF3EC', sun: '#FFEBB0' };
    return { a: '#F7BFCB', b: '#FFE4C9', sun: '#FFD9A0' };
  }
  const cloud = (x, y, s, d, dim) => { const { C, R } = A; return `<g class="cloud" style="animation-delay:${d}s"><g transform="translate(${x},${y}) scale(${s})" opacity="${dim ? .55 : .95}">${C(-20, 0, 15, '#FFF') + C(0, -9, 20, '#FFF') + C(22, 0, 16, '#FFF') + R(-34, 0, 72, 15, 7.5, '#FFF')}</g></g>`; };
  function skySvg(k) {
    const { C } = A;
    return `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${k.a}"/><stop offset="1" stop-color="${k.b}"/></linearGradient></defs>
      <rect x="-600" y="-900" width="1600" height="1160" fill="${k.a}"/><rect x="-600" y="-60" width="1600" height="400" fill="url(#sky)"/>
      ${C(200, 66, 25, k.sun)}${C(200, 66, 38, k.sun, 'opacity=".3"')}${k.night ? [[60, 40], [120, 90], [250, 30], [262, 112], [380, 30], [24, 110], [150, 130]].map(q => C(q[0], q[1], 1.8, '#FFF9E0')).join('') : ''}
      ${cloud(90, 110, 1, -30, k.night)}${cloud(300, 150, .7, -8, k.night)}${cloud(200, 60, .8, -52, k.night)}`;
  }
  const dusk = k => k.night ? '<rect x="-600" y="-900" width="1600" height="1800" fill="#7C6FB0" opacity=".13" pointer-events="none"/>' : '';
  const tufts = list => list.map(([x, y], i) => i % 3 ? A.L(`M${x},${y} q-1,-6 -5,-8 M${x},${y} v-10 M${x},${y} q1,-6 5,-8`, '#A3CF9A', 2) : A.flower(x, y, 2.8, '#FFF')).join('');

  function drawFarm() {
    const { P, C, E, R, L, farm } = A, k = sky(), barn = A.BARNS[S.field.barn] || A.BARNS[0];
    // decor stands in the pasture (behind the front fence) or out on the lane
    const lane = it => it.y > LANE, decor = (want, tag) => sorted(S.field.items, l => l !== 'wall').filter(p => want(p[0])).map(p => tag ? itemSvg(...p).replace('<g ', `<g data-y="${p[0].y}" `) : itemSvg(...p)).join('');
    const rug = it => layer(it.id) === 'rug';
    // far hills with rows of crops
    const rows = (x, y, rx, ry, a, b) => { const id = 'h' + x; return `<clipPath id="${id}"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/></clipPath><g clip-path="url(#${id})"><rect x="${x - rx}" y="${y - ry}" width="${rx * 2}" height="${ry * 2}" fill="${a}"/>${Array.from({ length: 15 }, (_, i) => L(`M${x + (i - 7) * 11},${y - ry} L${x + (i - 7) * 46},${y}`, b, 5)).join('')}</g>`; };
    const at = (y, x, art, extra = '') => `<g data-y="${y}" transform="translate(${x},${y})" ${extra}>${art}</g>`;
    frame(`${skySvg(k)}
      ${E(-150, 300, 260, 110, '#D3EBC6')}${E(560, 300, 260, 116, '#D3EBC6')}${rows(330, 312, 190, 108, '#DCEFCB', '#C3E3B6')}${rows(60, 318, 220, 92, '#F6E3C6', '#EBCFA9')}
      ${Array.from({ length: 34 }, (_, i) => C(-420 + i * 38, 296 + (i % 3) * 3, 15 + i % 2 * 4, i % 2 ? '#B5DBAC' : '#A9D3A0')).join('')}
      <rect x="-600" y="300" width="1600" height="700" fill="#C9E6BA"/>
      ${P('M66,330 C60,366 90,392 130,398 C200,410 240,440 232,486 H290 C300,430 250,392 190,380 C160,372 150,350 150,330Z', '#F3E0C8')}
      ${farm.rail(-380, 780, 342)}
      ${at(330, 344, `<g transform="scale(1.050)">${farm.windmill(barn)}</g>`)}
      <g class="tap" data-act="sheet" data-v="animals" role="button" aria-label="Barn" transform="translate(106,346) scale(1.060)">${farm.barn(barn)}</g>
      ${tufts([[30, 400], [176, 366], [376, 402], [300, 384], [60, 456], [186, 462], [330, 468], [250, 366]])}
      ${decor(it => rug(it) && !lane(it))}<g id="mid">${decor(it => !rug(it) && !lane(it), 1)}</g>
      <g pointer-events="none">${farm.rail(-380, 780, 492)}</g>
      <rect x="-600" y="494" width="1600" height="54" fill="#F3E0C8"/>${[[-10, 512], [60, 534], [130, 508], [250, 536], [310, 508], [396, 530]].map(q => E(q[0], q[1], 9, 3.4, '#E6CEB2')).join('')}
      ${decor(it => rug(it) && lane(it))}${decor(it => !rug(it) && lane(it))}
      <g id="girl" class="girl" style="pointer-events:none"><g class="bob"><g transform="scale(.53)">${Avatar.draw(S.look)}</g></g></g>
      <rect x="-600" y="548" width="1600" height="500" fill="#B9DBA9"/>${R(8, 549, 384, 254, 12, '#A98268')}
      ${S.plots.map((p, i) => `<g class="${i <= S.open ? 'tap ' : ''}plot" ${i <= S.open ? `data-plot="${i}" role="button"` : ''} transform="translate(${plotPos(i)})" aria-label="${i >= S.open ? 'Buy plot' : p ? G.CROPS[p.crop].name : 'Empty plot'}">${plotSvg(i)}</g>`).join('')}
      ${dusk(k)}`, k.night ? 'night' : '');
    keys = S.plots.map(plotKey);
    girl(girlX, true);
    S.animals.forEach((a, i) => { const m = pets[a.kind] || (pets[a.kind] = nearHome(a.kind) || { x: [70, 292, 176, 126, 236][i % 5], y: [440, 440, 420, 472, 470][i % 5], f: i % 2 }); addAnimal(a, m); });
  }

  // the cottage and its garden, all hers to decorate
  function drawYard() {
    const { P, C, E } = A, k = sky(), items = S.yard.items;
    const hedge = Array.from({ length: 26 }, (_, i) => C(-420 + i * 50, 330 + (i % 3) * 5, 32, i % 2 ? '#B5DBAC' : '#BFE1B4')).join('');
    const list = sorted(items, l => !l).map(p => [p[0].y, itemSvg(...p)]);
    list.push([410, `<g class="tap" data-act="go" data-v="home" role="button" aria-label="Go inside" transform="translate(122,410) scale(1.220)">${A.house(S.yard.paint)}</g>`]);
    if (!edit) list.push([640, `<g transform="translate(214,640)" class="tap" data-act="go" data-v="closet"><g class="idle"><g transform="scale(.66)">${Avatar.draw(S.look)}</g></g></g>`]);
    list.sort((a, b) => a[0] - b[0]);
    frame(`${skySvg(k)}${E(60, 380, 260, 100, '#D3EBC6')}${E(380, 380, 240, 88, '#CBE7BF')}${hedge}<rect x="-600" y="342" width="1600" height="700" fill="#C9E6BA"/>
      ${P('M98,410 C96,500 176,540 170,640 C166,710 120,760 110,960 H220 C226,770 252,720 254,640 C256,530 150,490 146,410Z', '#F6E6D2')}
      ${tufts([[30, 470], [290, 520], [372, 560], [52, 580], [330, 660], [40, 700], [290, 760], [376, 740], [96, 640]])}
      ${sorted(items, l => l === 'rug').map(p => itemSvg(...p)).join('')}${list.map(p => p[1]).join('')}${dusk(k)}`, k.night ? 'night' : '');
  }
  let keys = [], girlX = 200; const pets = {};
  function girl(x, still) { girlX = x; const g = $('girl'); if (!g) return; if (still) g.style.transition = 'none'; g.style.transform = `translate(${x}px,540px)`; if (still) { g.getBoundingClientRect(); g.style.transition = ''; } }
  function sortIn(el, y) { el.dataset.y = y; const m = $('mid'); let n = [...m.children].find(c => c !== el && +c.dataset.y > y) || null; if (el.nextSibling !== n || el.parentNode !== m) m.insertBefore(el, n); }
  function giftBubble(a) { return G.giftReady(a, now()) ? `<g class="bubble">${A.C(8, -84, 17, '#FFF')}${A.C(6, -64, 3.500, '#FFF')}<g transform="translate(8,-73) scale(.55)">${A.goods[G.ANIMALS[a.kind].gift]()}</g></g>` : ''; }
  function addAnimal(a, m) {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'animal tap'); g.dataset.pet = a.kind; g.style.transform = `translate(${m.x}px,${m.y}px)`;
    g.innerHTML = `<g class="hop"><g class="face" transform="scale(${m.f ? -.8 : .8},.8)">${A.animals[a.kind]()}</g></g><g class="gift" transform="scale(.8)">${giftBubble(a)}</g>`;
    sortIn(g, m.y);
  }
  // the bunny and chicken stay close to their own little houses
  function nearHome(kind) {
    const d = G.HOMES[kind], h = d && S.field.items.find(it => it.id === d.id); if (!h || h.y > 470) return null;
    return { x: clamp(h.x + (Math.random() - .5) * 120, 40, 356), y: clamp(h.y + 8 + Math.random() * 26, 400, 482), f: h.x < 200 ? 0 : 1 };
  }
  function wander() {
    if (screen !== 'farm' || edit || document.hidden || !S.animals.length) return;
    const a = S.animals[Math.floor(Math.random() * S.animals.length)], el = document.querySelector(`[data-pet=${a.kind}]`), m = pets[a.kind]; if (!el) return;
    const { x, y } = nearHome(a.kind) || { x: clamp(m.x + (Math.random() - .5) * 130, 46, 350), y: clamp(m.y + (Math.random() - .5) * 50, 400, 474) };
    m.f = x < m.x ? 1 : 0; m.x = x; m.y = y; sortIn(el, y); el.getBoundingClientRect();
    el.querySelector('.face').setAttribute('transform', `scale(${m.f ? -.8 : .8},.8)`);
    el.classList.add('walking'); el.style.transform = `translate(${x}px,${y}px)`; setTimeout(() => el.classList.remove('walking'), 1600);
  }

  function drawHome() {
    const w = A.WALLS[S.room.wall], f = A.FLOORS[S.room.floor], { R, L } = A;
    const things = sorted(S.room.items, l => !l).map(p => [p[0].y, itemSvg(...p)]);
    if (!edit) things.push([688, `<g transform="translate(262,688)" class="tap" data-act="go" data-v="closet"><g class="idle"><g transform="scale(.8)">${Avatar.draw(S.look)}</g></g></g>`]);
    things.sort((a, b) => a[0] - b[0]);
    frame(`<defs>${w.p('wp')}${f.p('fp')}</defs><rect x="-600" y="-900" width="1600" height="1360" fill="url(#wp)"/><rect x="-600" y="452" width="1600" height="500" fill="url(#fp)"/>
      ${R(-600, 418, 1600, 40, 0, '#FFFCF8')}${L('M-600,424 H1000 M-600,450 H1000', '#EFE0D0', 2)}<rect x="-600" y="458" width="1600" height="9" fill="#8A5F4A" opacity=".1"/>
      ${sorted(S.room.items, l => l === 'wall').map(p => itemSvg(...p)).join('')}${sorted(S.room.items, l => l === 'rug').map(p => itemSvg(...p)).join('')}${things.map(t => t[1]).join('')}`);
  }

  /* ---------- closet ---------- */
  const K = Avatar.CLOSET;
  const owns = (tab, id) => !K[tab].items[id][1] || S.owned.includes(id);
  const PIC_BOX = { hair: '-72 -206 144 158', glasses: '-46 -182 92 100', hat: '-66 -232 132 144', shoes: '-32 -48 64 60', outfit: '-54 -112 108 120' };
  const wearPic = (tab, id, look) => `<svg class="th" viewBox="${PIC_BOX[tab]}">${Avatar.draw({ ...look, hat: tab === 'hat' ? id : 'none', [tab]: id })}</svg>`;
  function drawCloset() {
    const look = tryOn || S.look, t = K[closetTab], old = document.querySelector('.panel .strip'), sx = old && old.dataset.t === closetTab ? old.scrollLeft : 0, tx = (document.querySelector('.panel .tabs') || {}).scrollLeft || 0;
    const cost = tryOn && !owns(closetTab, tryOn[closetTab]) ? K[closetTab].items[tryOn[closetTab]] : null;
    $('stage').innerHTML = `<div id="closet"><div class="doll"><svg viewBox="-80 -222 160 232"><g class="idle">${Avatar.draw(look)}</g></svg></div>
      ${cost ? `<div class="buybar">${cost[2] > level() ? `<button class="btn plain" data-act="soon" data-v="${cost[2]}">Unlocks at level ${cost[2]}</button>` : `<button class="btn" data-act="buyWear">Buy ${cost[0].toLowerCase()} ${price(cost[1])}</button>`}</div>` : ''}
      <div class="panel"><div class="tabs">${Object.entries(K).map(([id, c]) => `<button data-act="ctab" data-v="${id}" class="${id === closetTab ? 'on' : ''}">${c.name}</button>`).join('')}</div>
      <div class="dyes">${t.colors.map((c, i) => `<button data-act="dye" data-v="${i}" class="${look[t.color] === i ? 'on' : ''}" style="background:${c}" aria-label="Color ${i + 1}"></button>`).join('')}</div>
      <div class="strip" data-t="${closetTab}">${Object.entries(t.items).map(([id, d]) => { const own = owns(closetTab, id), soon = !own && d[2] > level(); return `<button class="tile ${look[closetTab] === id ? 'on' : ''} ${soon ? 'locked' : ''}" data-act="wear" data-v="${id}"><div class="pic">${wearPic(closetTab, id, look)}</div>${d[0]}${own ? '' : soon ? `<small>Level ${d[2]}</small>` : price(d[1])}</button>`; }).join('')}</div></div></div>`;
    document.querySelector('.panel .strip').scrollLeft = sx; document.querySelector('.panel .tabs').scrollLeft = tx;
  }

  function draw() { document.body.classList.toggle('editing', !!edit); if (screen === 'farm') drawFarm(); else if (screen === 'home') drawHome(); else if (screen === 'yard') drawYard(); else drawCloset(); }
  function all() { hud(); nav(); tray(); draw(); }

  /* ---------- decorating ---------- */
  function tray() {
    $('tray').hidden = !edit; if (!edit) return;
    const old = document.querySelector('#tray .strip'), sx = old && +old.dataset.t === trayTab ? old.scrollLeft : 0;
    const tabs = screen === 'home' ? ['Furniture', 'Wallpaper', 'Floor'] : screen === 'farm' ? ['Farm decor', 'Barn color'] : ['Garden', 'House color'];
    const p = place(); let tiles;
    // a tile for something that costs: hers already, for sale, or waiting for a level
    const tile = (id, act, pic, d, own, on = false, note = '') => {
      const soon = !own && d.level > level();
      return `<button class="tile ${on ? 'on' : ''} ${soon ? 'locked' : ''}" data-act="${soon ? 'soon' : act}" data-v="${soon ? d.level : id}"><div class="pic">${pic}</div>${d.name}${note || (own ? '' : soon ? `<small>Level ${d.level}</small>` : price(d.price))}</button>`;
    };
    const shop = list => Object.entries(list).sort((a, b) => a[1].level - b[1].level || a[1].price - b[1].price);
    if (trayTab === 0) tiles = shop(A.ITEMS).filter(([, d]) => d.in.includes(screen === 'home' ? 'room' : screen)).sort((a, b) => !!p.store[b[0]] - !!p.store[a[0]]).map(([id, d]) => tile(id, 'add', A.thumb.item(id), d, !!p.store[id], false, p.store[id] ? `<small>${p.store[id]} to place</small>` : '')).join('');
    else if (screen === 'farm') tiles = A.BARNS.map((d, i) => tile(i, 'barn', A.svg(-94, -186, 204, 194, A.farm.barn(d), 'th'), d, true, S.field.barn === i)).join('');
    else if (screen === 'yard') tiles = A.PAINTS.map((d, i) => tile(i, 'paint', A.svg(-98, -180, 196, 190, A.house(i), 'th'), d, true, S.yard.paint === i)).join('');
    else if (trayTab === 1) tiles = shop(A.WALLS).map(([id, d]) => tile(id, 'wall', swatch(d, id), d, S.room.walls.includes(id) || !d.price, S.room.wall === id)).join('');
    else tiles = shop(A.FLOORS).map(([id, d]) => tile(id, 'floor', swatch(d, id), d, S.room.floors.includes(id) || !d.price, S.room.floor === id)).join('');
    $('tray').innerHTML = `<div id="selbar">${sel >= 0 ? `<button class="btn plain small" data-act="flip">${IC.flip}Flip</button><button class="btn plain small" data-act="stow">${IC.box}Put away</button>` : `<div class="pill coins">${IC.coin}${S.coins}</div>`}</div>
      <div class="top"><div class="tabs">${tabs.map((t, i) => `<button data-act="ttab" data-v="${i}" class="${i === trayTab ? 'on' : ''}">${t}</button>`).join('')}</div><button class="btn small done" data-act="done">Done</button></div><div class="strip" data-t="${trayTab}">${tiles}</div>`;
    document.querySelector('#tray .strip').scrollLeft = sx;
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // keep things where they make sense: pictures on the wall, sofas on the floor, nothing on the crops
  function settle(it) {
    const d = A.ITEMS[it.id]; it.x = Math.round(clamp(it.x, 20, 380));
    it.y = Math.round(screen === 'farm' ? clamp(it.y, 356, 542) : screen === 'yard' ? clamp(it.y, 372, 792) : d.layer === 'wall' ? clamp(it.y, d.h + 60, 412) : clamp(it.y, 482, 792));
  }

  /* ---------- sheets ---------- */
  function sheet(name, arg) {
    if (name && name !== sheetName) flushPlants();
    const fresh = name !== sheetName; sheetName = name; sheetArg = arg; nav();
    const old = document.querySelector('.body'), sy = old && !fresh ? old.scrollTop : 0;
    if (!name) { $('sheet').hidden = true; $('sheet').innerHTML = ''; soonLevel(); return; }
    const [title, body, locked] = SHEETS[name](arg); sheetHtml = body;
    $('sheet').hidden = false;
    $('sheet').innerHTML = `<section class="card" role="dialog" aria-label="${title}" ${fresh ? '' : 'style="animation:none"'}><header><h2>${title}</h2>${locked ? '' : `<button class="x" data-act="close" aria-label="Close">${IC.close}</button>`}</header><div class="body">${body}</div></section>`;
    document.querySelector('.body').scrollTop = sy;
  }
  const flushPlants = () => { const t = now(); S.plots.forEach(p => G.advance(p, t)); };
  const bar = (label, v, c) => `<div class="stat">${label}<div class="bar ${c}"><i style="width:${v}%"></i></div></div>`;
  const SHEETS = {
    seeds() {
      const l = level(), empty = S.plots.slice(0, S.open).filter(p => !p).length;
      return ['Plant something', `<div class="grid">${Object.entries(G.CROPS).map(([id, c]) => c.level > l ? `<div class="tile locked"><div class="pic">${A.thumb.crop(id)}</div>${c.name}<small>Level ${c.level}</small></div>` :
        `<button class="tile ${S.lastSeed === id ? 'on' : ''}" data-act="seed" data-v="${id}"><div class="pic">${A.thumb.crop(id)}</div>${c.name}<small>${time(c.grow)}</small>${c.cost ? price(c.cost) : '<span class="price">Free</span>'}</button>`).join('')}</div>
        ${empty > 1 ? `<div class="acts"><button class="btn" data-act="seedAll">Fill ${empty} plots with ${G.CROPS[S.lastSeed].name.toLowerCase()} ${G.CROPS[S.lastSeed].cost ? price(G.CROPS[S.lastSeed].cost * empty) : ''}</button></div>` : ''}`];
    },
    plant(i) {
      const p = S.plots[i], c = G.CROPS[p.crop];
      const mood = p.health >= 85 ? 'Happy and healthy' : p.health >= 50 ? 'A little droopy' : 'Very thirsty and sad';
      return [c.name, `<div class="plant"><div class="pic">${A.svg(-34, -62, 68, 68, A.crop(p.crop, G.stage(p), p.health), 'th')}</div><div class="mid"><b>${mood}</b>${bar('Growth', G.progress(p) * 100, 'g')}${bar('Water', p.water * 100, 'w')}${bar('Health', p.health, '')}</div></div>
        <p class="note" style="margin-top:12px">Ready in about ${time(G.timeLeft(p))} if you leave it now. Dry plants grow slower and sell for less.</p>
        <div class="acts"><button class="btn plain" data-act="dig" data-v="${i}">Sell early ${price(G.value(p))}</button><button class="btn" data-act="waterOne" data-v="${i}">${IC.drop}Water</button></div>`];
    },
    plot() { const n = G.PLOT_PRICES[S.open - G.START_PLOTS]; return ['Add a garden bed?', `<p class="note">More room for more plants.</p><div class="acts"><button class="btn" data-act="buyPlot">Buy ${price(n)}</button></div>`]; },
    market() {
      const b = Object.entries(S.basket), total = b.reduce((t, x) => t + x[1].v, 0), t = now();
      const orders = S.orders.map((o, i) => {
        if (!o || !o.want) return `<div class="order wait">${o ? `New order in ${time(o.at - t)}` : 'New order soon'}</div>`;
        const want = Object.entries(o.want), ok = G.canDeliver(S, o);
        return `<div class="order ${ok ? 'ok' : ''}"><div class="wants">${want.map(([id, n]) => { const have = Math.min(n, S.basket[id] ? S.basket[id].n : 0); return `<div class="want ${have === n ? 'got' : ''}"><div class="pic">${A.thumb.any(id)}</div><b>${have}/${n}</b></div>`; }).join('')}<div class="reward">${price(o.pay)}<small>+${o.xp} XP</small></div></div>
          <p>${want.map(([id, n]) => amount(id, n)).join(' and ')}</p>
          <div class="btns"><button class="btn plain small" data-act="swap" data-v="${i}">Swap</button><button class="btn small" data-act="deliver" data-v="${i}" ${ok ? '' : 'disabled'}>Deliver</button></div></div>`;
      }).join('');
      const basket = b.length ? b.map(([id, x]) => `<div class="row"><div class="pic">${A.thumb.any(id)}</div><div class="mid"><b>${nameOf(id)}</b><small>${x.n} in your basket</small></div><button class="btn plain small" data-act="sell" data-v="${id}">Sell ${price(x.v)}</button></div>`).join('') + `<div class="acts"><button class="btn" data-act="sellAll">Sell everything ${price(total)}</button></div>`
        : '<p class="note">Your basket is empty. Harvest plants or collect gifts from your animals, then sell them here.</p>';
      return ['Market', `<h3>Orders</h3>${orders}<h3>Your basket</h3>${basket}`];
    },
    animals() {
      const t = now();
      return ['Animals', Object.entries(G.ANIMALS).map(([k, d]) => {
        const a = S.animals.find(a => a.kind === k), pic = `<div class="pic">${A.thumb.animal(k)}</div>`;
        if (!a) return `<div class="row ${d.level > level() ? 'locked' : ''}" data-k="${k}">${pic}<div class="mid"><b>${d.name}</b><small>Gives ${G.GIFTS[d.gift].toLowerCase()}</small></div>${d.level > level() ? `<button class="btn plain small" data-act="soon" data-v="${d.level}">Level ${d.level}</button>` : `<button class="btn small" data-act="adopt" data-v="${k}">Adopt ${price(d.price)}</button>`}</div>`;
        const ready = G.giftReady(a, t);
        return `<div class="row" data-k="${k}">${pic}<div class="mid"><button class="rename" data-act="sheet" data-v="nameAnimal" data-a="${k}">${esc(a.name)}</button><div class="hearts" role="img" aria-label="${a.hearts} of 5 hearts">${Array.from({ length: 5 }, (_, i) => i < a.hearts ? IC.heart : IC.heart0).join('')}</div><small>${ready ? G.GIFTS[d.gift] + ' is ready' : a.fedAt ? 'Gift in ' + time(G.giftLeft(a, t)) : 'Hungry'}</small></div>
          ${ready ? `<button class="btn small" data-act="gift" data-v="${k}">Collect</button>` : a.fedAt ? `<button class="btn plain small" data-act="pet" data-v="${k}">Pet</button>` : `<button class="btn small" data-act="feed" data-v="${k}">Feed ${price(G.FEED_COST)}</button>`}</div>`;
      }).join('')];
    },
    level(n) {
      const KIND = { crop: 'Seeds', animal: 'Animal', item: 'Decor', wall: 'Wallpaper', floor: 'Floor', outfit: 'Outfit', shoes: 'Shoes', hat: 'Hat' };
      const tiles = G.unlocks(n).map(({ kind, id }) => {
        const [name, pic] = kind === 'crop' ? [G.CROPS[id].name, A.thumb.crop(id)] : kind === 'animal' ? [G.ANIMALS[id].name, A.thumb.animal(id)] : kind === 'item' ? [A.ITEMS[id].name, A.thumb.item(id)]
          : kind === 'wall' ? [A.WALLS[id].name, swatch(A.WALLS[id], 'l' + id)] : kind === 'floor' ? [A.FLOORS[id].name, swatch(A.FLOORS[id], 'l' + id)] : [K[kind].items[id][0], wearPic(kind, id, S.look)];
        return `<div class="tile"><div class="pic">${pic}</div>${name}<small>${KIND[kind]}</small></div>`;
      }).join('');
      return [`Level ${n}`, `<div class="gift-coins">${price('+' + G.LEVEL_PAY * n)}</div><p class="note">New things for you:</p><div class="unlocks">${tiles}</div><div class="acts"><button class="btn" data-act="close">Lovely</button></div>`];
    },
    nameAnimal(k) { const a = S.animals.find(a => a.kind === k); return [`Name your ${G.ANIMALS[k].name.toLowerCase()}`, `<input id="nm" maxlength="14" aria-label="Name" value="${esc(a.name)}"><div class="acts"><button class="btn" data-act="saveAnimal" data-v="${k}">Save name</button></div>`]; },
    settings() { return ['Settings', `<label for="nm">Your name</label><input id="nm" maxlength="14" value="${esc(S.name)}"><label for="fm">Farm name</label><input id="fm" maxlength="18" value="${esc(S.farm)}"><div class="acts"><button class="btn plain" data-act="sound">Sound: ${S.sound ? 'on' : 'off'}</button><button class="btn" data-act="saveNames">Save names</button></div>`]; },
    welcome() { return ['Welcome to your farm', `<p class="note">Grow flowers and fruit, look after animals, and make the cottage yours.</p><label for="nm">What's your name?</label><input id="nm" maxlength="14" autocomplete="off"><label for="fm">What should we call the farm?</label><input id="fm" maxlength="18" autocomplete="off" placeholder="Ribbon Farm"><div class="acts"><button class="btn" data-act="start">Start farming</button></div>`, true]; },
  };

  /* ---------- farm actions ---------- */
  let target = 0;
  function redrawPlot(i, pop) { const g = document.querySelector(`[data-plot="${i}"]`); if (!g) return; g.innerHTML = pop ? `<g class="pop">${plotSvg(i)}</g>` : plotSvg(i); g.setAttribute('aria-label', S.plots[i] ? G.CROPS[S.plots[i].crop].name : 'Empty plot'); keys[i] = plotKey(S.plots[i]); }
  const plotAt = i => { const r = document.querySelector(`[data-plot="${i}"]`); return r ? mid(r) : [innerWidth / 2, innerHeight / 2]; };
  const kindOf = i => { const p = S.plots[i]; if (i >= S.open) return 'buy'; if (!p) return 'seeds'; G.advance(p, now()); return G.isRipe(p) ? 'harvest' : p.water < .6 ? 'water' : 'info'; };
  function sow(i, id) { const c = G.CROPS[id]; if (!pay(c.cost)) return false; S.plots[i] = G.newPlant(id, now()); redrawPlot(i, true); save(); return true; }
  function water(i) { const p = S.plots[i]; G.advance(p, now()); p.water = 1; play('water'); redrawPlot(i, true); const [x, y] = plotAt(i); rise(x, y - 20, IC.drop); save(); }
  function harvest(i) {
    const p = S.plots[i], v = G.value(p), [x, y] = plotAt(i);
    G.addToBasket(S, p.crop, v); S.plots[i] = null; play('harvest'); petals(x, y); rise(x, y - 24, `<span style="width:40px;height:40px">${A.thumb.crop(p.crop)}</span>+1`);
    gainXp(G.CROPS[p.crop].xp); redrawPlot(i, true); hud(); nav(); save();
  }
  function doPlot(i, kind) {
    girl(plotPos(i)[0]);
    if (kind === 'water') water(i); else if (kind === 'harvest') harvest(i);
    else { target = i; play('tap'); sheet(kind === 'buy' ? 'plot' : kind === 'seeds' ? 'seeds' : 'plant', i); }
  }
  function petIt(a, x, y) {
    play('pet'); rise(x, y, IC.heart);
    if (now() - a.petAt >= G.PET_EVERY && a.hearts < G.MAX_HEARTS) { a.hearts++; a.petAt = now(); toast(`${a.name} loves you a little more`); save(); }
  }
  function collect(a, x, y) { const d = G.ANIMALS[a.kind]; G.addToBasket(S, d.gift, G.giftValue(a)); a.fedAt = 0; gainXp(3); play('harvest'); petals(x, y); rise(x, y - 20, `<span style="width:36px;height:36px">${A.thumb.good(d.gift)}</span>+1`); save(); hud(); nav(); gifts(); }
  function gifts() { if (screen === 'farm') S.animals.forEach(a => { const g = document.querySelector(`[data-pet=${a.kind}] .gift`); if (g) { const r = G.giftReady(a, now()); if (!!g.firstChild !== r) g.innerHTML = giftBubble(a); } }); }

  /* ---------- button actions ---------- */
  const val = id => $(id).value.trim();
  const ACT = {
    go(v) { play('tap'); if (sheetName) sheet(null); screen = v; tryOn = null; sel = -1; all(); },
    sheet(v, el) { play('tap'); sheet(v, el.dataset.a); if (v === 'nameAnimal') $('nm').select(); },
    close() { sheet(null); },
    edit() { play('tap'); sheet(null); edit = true; sel = -1; trayTab = 0; all(); },
    done() { play('tap'); edit = null; sel = -1; all(); flush(); soonLevel(); },
    soon(n) { play('no'); toast(`Unlocks at level ${n}`); },
    seed(id) { S.lastSeed = id; if (sow(target, id)) { play('plant'); sheet(null); } },
    seedAll() { let n = 0; for (let i = 0; i < S.open; i++) if (!S.plots[i]) { if (S.coins < G.CROPS[S.lastSeed].cost && n) break; if (!sow(i, S.lastSeed)) break; n++; } if (n) { play('plant'); sheet(null); } },
    waterOne(i) { sheet(null); water(+i); },
    dig(i) { const p = S.plots[i], v = G.value(p), [x, y] = plotAt(i); S.coins += v; S.plots[i] = null; play('coin'); sheet(null); redrawPlot(i, true); rise(x, y, IC.coin + '+' + v); hud(); save(); },
    buyPlot() { if (pay(G.PLOT_PRICES[S.open - G.START_PLOTS])) { S.open++; play('coin'); sheet(null); draw(); save(); } },
    deliver(i) { const pay = S.orders[i] && S.orders[i].pay, up = G.deliver(S, +i, now()); if (up < 0) return; play('coin'); if (up) levelled(); hud(); sheet('market'); rise(innerWidth - 110, 90, IC.coin + '+' + pay); save(); },
    swap(i) { G.swapOrder(S, +i, now()); play('tap'); sheet('market'); save(); },
    sell(id) { S.coins += S.basket[id].v; delete S.basket[id]; play('coin'); hud(); sheet('market'); save(); },
    sellAll() { const t = Object.values(S.basket).reduce((t, x) => t + x.v, 0); S.coins += t; S.basket = {}; play('coin'); hud(); sheet(null); rise(innerWidth - 110, 70, IC.coin + '+' + t); save(); },
    adopt(k) { if (G.ANIMALS[k].level <= level() && pay(G.ANIMALS[k].price)) { S.animals.push(G.newAnimal(k)); if (G.HOMES[k]) S.field.items.push({ ...G.HOMES[k] }); play('level'); if (screen === 'farm') draw(); sheet('nameAnimal', k); save(); } },
    feed(k, el) { const a = S.animals.find(a => a.kind === k); if (pay(G.FEED_COST)) { a.fedAt = now(); play('pet'); const [x, y] = mid(el); sheet('animals'); rise(x, y, IC.heart); save(); } },
    pet(k, el) { const [x, y] = mid(el); petIt(S.animals.find(a => a.kind === k), x, y); sheet('animals'); },
    gift(k, el) { const [x, y] = mid(el); collect(S.animals.find(a => a.kind === k), x, y); sheet('animals'); },
    saveAnimal(k) { const a = S.animals.find(a => a.kind === k); a.name = val('nm') || a.name; save(); sheet('animals'); },
    sound() { S.sound = !S.sound; S.name = val('nm'); S.farm = val('fm') || S.farm; play('tap'); save(); sheet('settings'); },
    saveNames() { S.name = val('nm') || S.name; S.farm = val('fm') || S.farm; save(); sheet(null); hud(); },
    start() { S.name = val('nm') || 'Farmer'; S.farm = val('fm') || 'Ribbon Farm'; flush(); sheet(null); hud(); play('level'); toast(`Hi ${S.name}! Tap a garden bed to plant`); },
    ctab(v) { closetTab = v; tryOn = null; play('tap'); drawCloset(); },
    wear(id) { play('tap'); if (owns(closetTab, id)) { tryOn = null; S.look[closetTab] = id; save(); } else tryOn = { ...S.look, [closetTab]: id }; drawCloset(); },
    dye(i) { play('tap'); const c = K[closetTab].color; S.look[c] = +i; if (tryOn) tryOn[c] = +i; save(); drawCloset(); },
    buyWear() { const id = tryOn[closetTab]; if (K[closetTab].items[id][2] <= level() && pay(K[closetTab].items[id][1])) { S.owned.push(id); S.look = tryOn; tryOn = null; play('level'); drawCloset(); petals(innerWidth / 2, innerHeight * .35, 16); save(); } },
    ttab(i) { trayTab = +i; sel = -1; tray(); draw(); },
    add(id) {
      const p = place(), d = A.ITEMS[id]; if (p.store[id]) { if (!--p.store[id]) delete p.store[id]; } else if (!pay(d.price)) return;
      const it = { id, x: 200 + (p.items.length * 37) % 90 - 45, y: screen === 'farm' ? 440 : screen === 'yard' ? 600 : d.layer === 'wall' ? 300 : 620 }; settle(it); p.items.push(it); sel = p.items.length - 1; play('plant'); tray(); draw(); save();
    },
    flip() { const it = place().items[sel]; it.f = it.f ? 0 : 1; draw(); save(); },
    stow() { const p = place(), it = p.items.splice(sel, 1)[0]; p.store[it.id] = (p.store[it.id] || 0) + 1; sel = -1; play('tap'); tray(); draw(); save(); },
    paint(i) { S.yard.paint = +i; play('tap'); tray(); draw(); save(); },
    barn(i) { S.field.barn = +i; play('tap'); tray(); draw(); save(); },
    wall(id) { if (!S.room.walls.includes(id)) { if (!pay(A.WALLS[id].price)) return; S.room.walls.push(id); } S.room.wall = id; play('plant'); tray(); draw(); save(); },
    floor(id) { if (!S.room.floors.includes(id)) { if (!pay(A.FLOORS[id].price)) return; S.room.floors.push(id); } S.room.floor = id; play('plant'); tray(); draw(); save(); },
  };
  let tapped = 0; // when a tap on the scene ended; its trailing click must not hit a sheet that just opened
  document.addEventListener('click', e => {
    if (e.timeStamp - tapped < 350 && e.target.closest('#sheet')) return;
    if (e.target.id === 'sheet' && sheetName !== 'welcome') return sheet(null);
    const b = e.target.closest('[data-act]'); if (!b || (edit && b.closest('#scene'))) return;
    ACT[b.dataset.act](b.dataset.v, b);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { const b = document.querySelector('.card .acts .btn:last-child'); if (b) b.click(); } });

  /* ---------- touching the scene: tap, swipe over beds, drag decor ---------- */
  let g = null;
  $('stage').addEventListener('pointerdown', e => {
    if (!$('scene') || g) return;
    if (edit) {
      // the selected thing wins, even when something else stands in front of it
      const cur = document.querySelector('.picked'), b = cur && cur.getBoundingClientRect();
      const el = b && e.clientX > b.left && e.clientX < b.right && e.clientY > b.top && e.clientY < b.bottom ? cur : e.target.closest('.item'), i = el ? +el.dataset.i : -1, was = sel; sel = i;
      if (el) { const it = place().items[i], [x, y] = world(e); g = { drag: it, i, dx: it.x - x, dy: it.y - y, el, id: e.pointerId }; $('stage').setPointerCapture(e.pointerId); document.querySelectorAll('.picked').forEach(n => n.classList.remove('picked')); el.classList.add('picked'); }
      else if (was >= 0) draw();
      if (was !== sel) tray();
      return;
    }
    const pl = e.target.closest('[data-plot]'), pe = e.target.closest('[data-pet]');
    if (pl) { const i = +pl.dataset.plot; g = { plot: i, done: new Set(), id: e.pointerId }; }
    else if (pe) g = { pet: pe.dataset.pet, x: e.clientX, y: e.clientY, id: e.pointerId };
  });
  $('stage').addEventListener('pointermove', e => {
    if (!g || g.id !== e.pointerId) return;
    if (g.drag) { if (!g.moved) $('scene').append(g.el); /* on top while it moves */ const [x, y] = world(e); g.drag.x = x + g.dx; g.drag.y = y + g.dy; settle(g.drag); g.el.setAttribute('transform', `translate(${g.drag.x},${g.drag.y})`); g.moved = 1; return; }
    if (g.plot === undefined) return;
    const t = document.elementFromPoint(e.clientX, e.clientY), pl = t && t.closest('[data-plot]'); if (!pl) return;
    const i = +pl.dataset.plot; if (i === g.plot && !g.done.size) return;
    // one swipe waters or harvests every bed it passes, whichever that bed needs
    for (const j of [g.plot, i]) { const k = kindOf(j); if (!g.done.has(j) && (k === 'water' || k === 'harvest')) doPlot(j, k); g.done.add(j); }
  });
  $('stage').addEventListener('pointerup', e => {
    if (!g || g.id !== e.pointerId) return; const q = g; g = null; tapped = e.timeStamp;
    if (q.drag) { if (q.moved) { play('tap'); save(); } draw(); }
    else if (q.pet) { if (Math.hypot(e.clientX - q.x, e.clientY - q.y) > 24) return; const a = S.animals.find(a => a.kind === q.pet); if (G.giftReady(a, now())) collect(a, e.clientX, e.clientY - 20); else petIt(a, e.clientX, e.clientY - 30); }
    else if (!q.done.size) { const t = document.elementFromPoint(e.clientX, e.clientY), pl = t && t.closest('[data-plot]'); if (pl && +pl.dataset.plot === q.plot) setTimeout(() => doPlot(q.plot, kindOf(q.plot)), 0); }
  });
  $('stage').addEventListener('pointercancel', () => { const q = g; g = null; if (q && q.drag) { save(); draw(); } });

  /* ---------- clock ---------- */
  let pressing = false, letGo;
  addEventListener('pointerdown', () => { clearTimeout(letGo); pressing = true; }, true);
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { letGo = setTimeout(() => { pressing = false; soonLevel(); }, 120); }, true);
  let hour = new Date().getHours(), dots = '';
  function tick() {
    flushPlants();
    const h = new Date().getHours(); if (h !== hour) { hour = h; if (!edit && screen !== 'closet') draw(); }
    if (screen === 'farm') {
      S.plots.forEach((p, i) => { if (plotKey(p) !== keys[i]) redrawPlot(i); });
      gifts();
    }
    if (G.fillOrders(S, now())) save();
    const d = S.animals.map(a => +G.giftReady(a, now())).join('') + S.orders.map(o => +G.canDeliver(S, o)).join(''); if (d !== dots && !pressing) { dots = d; nav(); }
    if (pressing) return; // redrawing under a finger would swallow the tap
    if (sheetName === 'plant' && !(S.plots[sheetArg] && !G.isRipe(S.plots[sheetArg]))) sheet(null);
    else if ((sheetName === 'plant' || sheetName === 'animals' || sheetName === 'market') && SHEETS[sheetName](sheetArg)[1] !== sheetHtml) sheet(sheetName, sheetArg);
    else if (!levelT) showLevel();
  }
  setInterval(() => { if (!document.hidden) tick(); }, 1000);
  setInterval(() => { if (!document.hidden) { S.savedAt = now(); save(); } }, 20000);
  setInterval(wander, 2600);
  let rs; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(() => { if (document.activeElement.tagName !== 'INPUT') draw(); }, 80); });

  // Android calls these: screen edges, and the back button (returns true if the game used it)
  window.setInsets = (t, b) => { document.documentElement.style.setProperty('--sat', t + 'px'); document.documentElement.style.setProperty('--sab', b + 'px'); if (!sheetName) draw(); };
  window.goBack = () => { if (sheetName === 'welcome') return false; if (sheetName) sheet(null); else if (edit) ACT.done(); else if (screen === 'home') ACT.go('yard'); else if (screen !== 'farm') ACT.go('farm'); else return false; return true; };

  flushPlants(); if (G.fillOrders(S, now())) save(); all();
  if (!S.farm) sheet('welcome'); else soonLevel();
})();
