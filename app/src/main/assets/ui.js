// Screens, taps, dragging, saving. cafe.js, neighbors.js and flowers.js add to this through window.UI.
(function () {
  const G = Game, A = Art, $ = id => document.getElementById(id), IC = A.ICONS;
  const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const now = () => Date.now();
  const native = window.Android;
  let S = G.loadGame(native ? native.load() : localStorage.getItem('farm'));
  let screen = 'farm', edit = null, sel = -1, trayTab = 0, closetTab = 'outfit', tryOn = null, sheetName = null, sheetArg = null, sheetHtml = '';
  const SCREENS = {}, hooks = []; // extra screens, and things to refresh whenever the view changes
  const refresh = () => hooks.forEach(f => f());

  /* ---------- save ---------- */
  let saveT;
  function flush() { clearTimeout(saveT); saveT = 0; const j = JSON.stringify(S); if (native) native.save(j); else localStorage.setItem('farm', j); }
  // favors asked by letter are noticed whenever they are done, so look at every change
  function save() { if (window.Mail) Mail.check(S, now()); if (!saveT) saveT = setTimeout(flush, 400); }
  addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); else tick(); });

  /* ---------- sound: little soft notes ---------- */
  let ac;
  function play(name) {
    if (!S.sound) return;
    try {
      ac = ac || new AudioContext(); if (ac.state === 'suspended') ac.resume();
      const notes = { tap: [[660, 0]], plant: [[392, 0], [523, .07]], water: [[880, 0], [700, .06], [990, .12]], harvest: [[523, 0], [659, .07], [784, .14]], coin: [[988, 0], [1319, .08]], level: [[523, 0], [659, .1], [784, .2], [1047, .3]], pet: [[740, 0], [880, .1]], love: [[523, 0], [659, .18], [784, .36], [1047, .56], [988, .8], [1047, 1.04]], no: [[330, 0], [294, .1]] }[name];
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

  /* ---------- little animations: the game has already changed when these run ---------- */
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const PASTEL = ['#F9B4C6', '#FFE2A0', '#D8C2F0', '#FFFFFF'];
  const rand = (a, b) => a + Math.random() * (b - a);
  let pieces = 0; // temporary bits on screen, capped so a long swipe stays smooth
  function temp(el, parent, life) {
    if (calm.matches || pieces >= 160) return null;
    pieces++; parent.append(el); setTimeout(() => { el.remove(); pieces--; }, life); return el;
  }
  const div = (cls, css, html = '') => { const d = document.createElement('div'); d.className = cls; d.style.cssText = css; d.innerHTML = html; return d; };
  // a piece drawn on the scene at x,y; delay and travel are CSS variables
  function bit(x, y, cls, art, { delay = 0, dx = 0, dy = 0, life = 900 } = {}) {
    if (!$('scene')) return;
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'bit'); g.setAttribute('pointer-events', 'none'); g.setAttribute('transform', `translate(${x},${y})`);
    g.innerHTML = `<g class="${cls}" style="--d:${delay}s;--dx:${dx}px;--dy:${dy}px">${art}</g>`;
    temp(g, $('scene'), delay * 1000 + life);
  }
  const dust = (x, y, wide, delay = 0, f = '#E8D3BC') => [-1, -.35, .35, 1].forEach(k => bit(x + k * wide, y - Math.abs(k) * 3, 'puff', A.C(0, 0, 7, f), { delay, life: 600 }));
  function petals(x, y, n = 9) {
    for (let i = 0; i < n; i++) { const a = i / n * 6.28; temp(div('petal', `left:${x}px;top:${y}px;background:${PASTEL[i % 4]};--x:${Math.cos(a) * 52}px;--y:${Math.sin(a) * 52 - 14}px`), $('fx'), 800); }
  }
  // petals drifting down the whole screen
  function shower() {
    for (let i = 0; i < 28; i++) temp(div('fall', `left:${rand(0, 100)}%;background:${PASTEL[i % 3]};animation-delay:${rand(0, .7)}s;animation-duration:${rand(1.6, 2.4)}s;--x:${rand(-60, 60)}px`), $('fx'), 3200);
  }
  function sparkles(x, y) {
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28, r = rand(70, 130); temp(div('spark', `left:${x + Math.cos(a) * r * .8}px;top:${y + Math.sin(a) * r}px;animation-delay:${i % 4 * .09}s`), $('fx'), 1100); }
  }
  // hop up out of the start, then sail to the target
  function fly(art, from, to, { delay = 0, size = 38, then } = {}) {
    const d = temp(div('fly', `left:${from[0] - size / 2}px;top:${from[1] - size / 2}px;width:${size}px;height:${size}px`, art), $('fx'), delay + 720);
    if (!d) return;
    const dx = to[0] - from[0], dy = to[1] - from[1];
    const a = d.animate([{ transform: 'translate(0,0) scale(.5)', opacity: 1 }, { transform: `translate(${dx * .1 + rand(-24, 24)}px,${rand(-60, -36)}px) scale(1.15)`, offset: .3 }, { transform: `translate(${dx}px,${dy}px) scale(.55)`, opacity: .9 }],
      { duration: 700, delay, easing: 'ease-in-out', fill: 'both' });
    if (then) a.onfinish = then;
  }
  const navIcon = id => document.querySelector(`#nav [data-v="${id}"] .ico`);
  const wiggle = el => { if (el && !calm.matches) el.animate([0, -18, 14, -8, 0].map(r => ({ transform: `rotate(${r}deg) scale(${r ? 1.2 : 1})` })), { duration: 460 }); };
  function toCafe(art, from, n = 1) {
    const icon = navIcon('cafe'); if (!icon || $('nav').hidden) return;
    for (let i = 0; i < n; i++) fly(art, [from[0] + (i - (n - 1) / 2) * 22, from[1]], mid(icon), { delay: i * 80, then: i === n - 1 ? () => wiggle(navIcon('cafe')) : null });
  }
  function coinsFrom(from) {
    const el = $('coins'); if (!el) return;
    for (let i = 0; i < 7; i++) fly(IC.coin, [from[0] + rand(-18, 18), from[1] + rand(-8, 8)], mid(el.previousElementSibling), { delay: i * 45, size: 24 });
  }
  // restart a CSS animation class
  function react(el, cls, ms) { if (!el) return; el.classList.remove(cls); el.getBoundingClientRect(); el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms); }

  const mid = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  function pay(n) { if (S.coins < n) { short(n); return false; } S.coins -= n; save(); hud(); return true; }
  const short = n => { play('no'); toast(`You need ${n - S.coins} more coins`); };
  function gainXp(n) { if (G.gainXp(S, n)) levelled(); }
  function levelled() { save(); hud(); soon(); }
  // Heart scenes, new colors and level panels share one queue. Each waits for the finger to lift
  // and for any open panel to close, so they never stack.
  let nextT = 0;
  function soon() { clearTimeout(nextT); nextT = setTimeout(showNext, 700); }
  const pending = () => Object.keys(G.NEIGHBORS).some(w => G.heartDue(S, w)) || S.fresh.length || S.seen < G.levelOf(S.xp);
  function showNext() {
    nextT = 0;
    if (sheetName || edit || pressing || document.hidden || S.cooking || !pending()) return;
    const who = Object.keys(G.NEIGHBORS).find(w => G.heartDue(S, w));
    if (who) { const n = G.claimHeart(S, who); save(); play('level'); sheet('scene', { who, n, i: 0 }); if (screen === 'cafe') draw(); }
    else if (S.fresh.length) { play('level'); sheet('color', S.fresh[0]); shower(); }
    else { S.seen++; save(); play('level'); sheet('level', S.seen); shower(); }
  }
  const level = () => G.levelOf(S.xp);
  const MANY = { radish: 'radishes', strawberry: 'strawberries', tulip: 'tulips', carrot: 'carrots', blueberry: 'blueberries', lavender: 'lavender', rose: 'roses', pumpkin: 'pumpkins', clover: 'lucky clovers', egg: 'eggs', shell: 'seashells', milk: 'strawberry milks', wool: 'pink wool', jam: 'strawberry jams', posy: 'tulip posies', cake: 'carrot cakes', muffins: 'blueberry muffins', shake: 'strawberry shakes', bouquet: 'rose bouquets' };
  // what a player would call it
  const nameOf = id => G.RECIPES[id] ? G.RECIPES[id].name : G.GIFTS[id] || (G.CROPS[id].color && G.CROPS[id].color !== 'pink' ? G.CROPS[id].name : G.CROPS[id].color ? 'Pink ' + G.CROPS[id].name.toLowerCase() : G.CROPS[id].name);
  const amount = (id, n) => `${n} ${n > 1 ? MANY[id] : (G.CROPS[id] ? G.CROPS[id].name : nameOf(id)).toLowerCase()}`;
  const swatch = (d, n) => `<svg class="th" viewBox="0 0 80 80"><defs>${d.p('sw' + n)}</defs><rect x="1.500" y="1.500" width="77" height="77" rx="16" fill="url(#sw${n})" stroke="#DCC2A2" stroke-width="3"/></svg>`;

  /* ---------- top and bottom bars ---------- */
  let shown = S.coins, counting = false; // the coin counter rolls up to what she has
  function countUp() {
    if (counting) return; counting = true;
    let from = shown, t0 = 0;
    const step = t => {
      t0 = t0 || t + 450; // let the coins fly there first
      const k = clamp((t - t0) / 500, 0, 1), el = $('coins');
      shown = S.coins <= shown ? S.coins : Math.round(from + (S.coins - from) * k);
      if (el) el.textContent = shown;
      if (k < 1 && shown !== S.coins) requestAnimationFrame(step); else { counting = false; if (shown !== S.coins) countUp(); }
    };
    requestAnimationFrame(step);
  }
  function hud() {
    if (S.coins < shown || calm.matches) shown = S.coins; else if (S.coins > shown) countUp();
    const l = G.levelOf(S.xp);
    $('hud').hidden = !!edit;
    $('hud').innerHTML = `<div class="pill farm"><b>${esc(S.farm || 'My farm')}</b><div class="lvl">Level ${l}<div class="bar"><i style="width:${G.levelProgress(S.xp) * 100}%"></i></div></div></div><div class="space"></div>
      <div class="pill coins">${IC.coin}<span id="coins">${shown}</span></div><button class="pill round" data-act="sheet" data-v="settings" aria-label="Settings">${IC.gear}</button>` +
      (screen !== 'closet' && screen !== 'cafe' ? `<button id="deco" class="pill" data-act="edit">${IC.brush}Decorate</button>` : '') +
      (screen === 'yard' || screen === 'home' ? `<button id="door" class="pill" data-act="go" data-v="${screen === 'yard' ? 'home' : 'yard'}">${screen === 'yard' ? IC.house + 'Go inside' : IC.farm + 'Garden'}</button>` : '');
    if (!edit && UI.hudExtra) $('hud').insertAdjacentHTML('beforeend', UI.hudExtra(screen));
    refresh();
  }
  function nav() {
    const n = Object.values(S.basket).reduce((t, b) => t + b.n, 0), gifts = S.animals.filter(a => G.giftReady(a, now())).length;
    const ready = Object.keys(G.NEIGHBORS).some(w => G.canGive(S, w) || G.heartDue(S, w));
    const b = (id, icon, label, act, dot, extra = '') => `<button data-act="${act}" data-v="${id}" class="${(screen === id || id === 'yard' && screen === 'home') && !sheetName || sheetName === id ? 'on' : ''}">${icon}${label}${dot ? `<span class="dot">${dot}</span>` : ''}${extra}</button>`;
    $('nav').hidden = !!edit;
    $('nav').innerHTML = b('farm', IC.farm, 'Farm', 'go') + b('cafe', IC.cup, 'Café', 'go', n, ready ? '<span class="dot ready" aria-label="A neighbor is waiting"></span>' : '') + b('yard', IC.house, 'House', 'go') + b('closet', IC.closet, 'Closet', 'go') + b('animals', IC.paw, 'Animals', 'sheet', gifts);
  }

  /* ---------- scenes: a 400 x 800 world, standing on the bottom of the screen ---------- */
  const H = 800;
  function frame(inner, cls = '') {
    const r = $('stage').getBoundingClientRect(), h = 400 * r.height / r.width, tall = h >= H, w = tall ? 400 : H * r.width / r.height;
    $('stage').innerHTML = `<svg id="scene" class="${cls}" viewBox="${tall ? `0 ${H - h} 400 ${h}` : `${(400 - w) / 2} 0 ${w} ${H}`}" role="img" aria-label="${{ home: 'Inside the house', yard: 'The garden', farm: 'The farm', cafe: 'The café' }[screen]}">${inner}</svg>`;
  }
  function world(e) { const m = $('scene').getScreenCTM().inverse(); return [e.clientX * m.a + m.e, e.clientY * m.d + m.f]; }

  const LANE = 492;
  const place = () => screen === 'home' ? S.room : screen === 'farm' ? S.field : S.yard;
  const layer = id => A.ITEMS[id].layer;
  function itemSvg(it, i) {
    const f = it.f ? 'scale(-1,1)' : '', d = A.ITEMS[it.id];
    const petal = it.id === 'cherry' && !edit ? [[-40, -82, 0], [4, -72, 2.1], [34, -96, 3.6], [-14, -100, 5]].map(([x, y, t]) => `<g transform="translate(${x},${y})"><path class="shed" style="animation-delay:${-t}s" d="M0,0 q6,-5 8,1 q-3,6 -8,-1Z" fill="#F9BDCD"/></g>`).join('') : '';
    // the garden mailbox opens the mail too
    const posts = it.id === 'mailbox' && !edit, tap = posts ? ' data-act="sheet" data-v="mail" role="button" aria-label="Garden mailbox"' : '';
    return `<g class="item ${i === sel && edit ? 'picked' : ''} ${posts ? 'tap' : ''}" data-i="${i}" transform="translate(${it.x},${it.y})"${tap}><g class="${i === fresh ? 'landed' : ''}"><g transform="${f}">${edit ? `<rect x="${-d.w / 2}" y="${-d.h}" width="${d.w}" height="${d.h}" fill="#fff" fill-opacity="0"/>` : ''}${d.art()}</g>${petal}${posts ? UI.peek() : ''}</g></g>`;
  }
  const sorted = (items, want) => items.map((it, i) => [it, i]).filter(p => want(layer(p[0].id))).sort((a, b) => a[0].y - b[0].y);

  const plotPos = i => [59 + 94 * (i % 4), 594 + 82 * Math.floor(i / 4)];
  const thirsty = p => p && !G.isRipe(p) && p.water < .5;
  const plotKey = p => p ? [p.crop, G.stage(p), Math.round(p.health / 4), Math.ceil(p.water * 4), thirsty(p), !!p.bloom, p.extra || 0].join() : 'x';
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
    if (p.bloom) s += UI.bloomGlow(p.crop);
    s += `<g class="plants"><g class="${st === 3 ? 'ripe' : ''}">${[[-30, -13], [0, -15], [30, -13], [-30, 25], [0, 23], [30, 25]].map(q => `<g transform="translate(${q[0]},${q[1]}) scale(.54)">${E(0, 1, 18, 5, deep)}${one}</g>`).join('')}</g></g>`;
    if (st === 3) s += [[-38, -34], [38, -30], [14, 2]].map((q, k) => `<g transform="translate(${q[0]},${q[1]})"><path class="twinkle" style="animation-delay:${k * .5}s" d="M0,-6 L1.600,-1.600 6,0 1.600,1.600 0,6 -1.600,1.600 -6,0 -1.600,-1.600Z" fill="#FFF4C2" stroke="#F3CF7C" stroke-width=".8"/></g>`).join('');
    if (p.bloom) s += UI.bloomShine(p.crop);
    if (p.extra) s += `<g transform="translate(-30,-32)">${C(0, 0, 12, '#FFFFFF')}<text y="4.500" text-anchor="middle" font-size="13" font-weight="600" fill="#B8476B">+1</text></g>`;
    if (st !== 3 && thirsty(p)) s += `<g class="bubble">${C(27, -30, 13, '#FFFFFF')}${C(16, -17, 3, '#FFFFFF')}${P('M27,-41 C31,-35 33,-33 33,-30 A6,6 0 0 1 21,-30 C21,-33 23,-35 27,-41Z', p.water ? '#A9D6EA' : '#7FBFE0')}</g>`;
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
  // butterflies by day, fireflies at night, between the given heights
  function critters(k, top, bottom) {
    const { C, E, L } = A, h = bottom - top;
    const list = k.night
      ? [[36, .1], [96, .6], [150, .3], [214, .85], [262, .15], [318, .55], [370, .35], [190, .5]].map(([x, y], i) => `<g transform="translate(${x},${top + h * y})"><g class="firefly" style="animation-delay:${-i * .9}s">${C(0, 0, 7, '#FFF1A8', 'opacity=".35"')}${C(0, 0, 2.4, '#FFF6C4')}</g></g>`)
      : [[78, .15, '#FFD36E'], [322, .7, '#BC9BE6']].map(([x, y, f], i) => `<g transform="translate(${x},${top + h * y})"><g class="flit" style="animation-delay:${-i * 5}s"><g class="wings">${[[-5, -2, 5.5, 6.5], [5, -2, 5.5, 6.5], [-4, 4.5, 4, 4], [4, 4.5, 4, 4]].map(q => E(...q, f, 'stroke="#FFFFFF" stroke-width="1.4"')).join('')}</g>${L('M0,-5 V6 M0,-5 l-3,-4 M0,-5 l3,-4', '#8A5F66', 1.3)}</g></g>`);
    return `<g pointer-events="none">${list.join('')}</g>`;
  }
  const smoke = (x, y) => `<g pointer-events="none" transform="translate(${x},${y})">${[0, 1.3, 2.6].map(t => `<g class="smoke" style="animation-delay:${-t}s">${A.C(0, 0, 8, '#FFFFFF')}</g>`).join('')}</g>`;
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
      ${decor(it => rug(it) && lane(it))}${decor(it => !rug(it) && lane(it))}${UI.postSvg()}
      <g id="girl" class="girl" style="pointer-events:none"><g class="bob"><g class="turn"><g transform="scale(.53)">${Avatar.draw(S.look)}</g></g></g></g>
      <rect id="field" x="-600" y="548" width="1600" height="500" fill="#B9DBA9"/>${R(8, 549, 384, 254, 12, '#A98268')}
      ${S.plots.map((p, i) => `<g class="${i <= S.open ? 'tap ' : ''}plot" ${i <= S.open ? `data-plot="${i}" role="button"` : ''} transform="translate(${plotPos(i)})" aria-label="${i >= S.open ? 'Buy plot' : p ? G.CROPS[p.crop].name : 'Empty plot'}">${plotSvg(i)}</g>`).join('')}<g id="pairs" pointer-events="none">${UI.pairSvg(plotPos)}</g>
      ${dusk(k)}${edit ? '' : critters(k, 370, 490)}`, k.night ? 'night' : '');
    keys = S.plots.map(plotKey);
    placeGirl();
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
      ${sorted(items, l => l === 'rug').map(p => itemSvg(...p)).join('')}${list.map(p => p[1]).join('')}${smoke(178, 196)}${dusk(k)}${edit ? '' : critters(k, 430, 700)}`, k.night ? 'night' : '');
  }
  let keys = [], fresh = -1; const pets = {};

  /* She walks to the bed she is tending. `depth` is the row of beds drawn in front of her, -1 on the lane. */
  const PATH_Y = 540, POST_EDGE = 74, POSES = { plant: 900, water: 1000, harvest: 800 };
  let girlX = 200, girlY = PATH_Y, depth = -1, arriveT, poseT, idleT;
  const standAt = () => `translate(${girlX}px,${girlY}px)`;
  const face = k => $('girl').querySelector('.turn').setAttribute('transform', `scale(${k},1)`);
  function setDepth(row) {
    if (row === depth) return;
    const g = $('girl'), at = getComputedStyle(g).transform; // moving an element drops its transition
    g.style.transitionDuration = '0s'; g.style.transform = at;
    (row < 0 ? $('field') : document.querySelector(`[data-plot="${row * 4}"]`)).before(g);
    depth = row; g.getBoundingClientRect();
  }
  function placeGirl() {
    clearTimeout(arriveT); clearTimeout(poseT);
    const g = $('girl'), row = depth; depth = -1;
    g.style.transition = 'none'; g.style.transform = standAt(); setDepth(row); g.style.transform = standAt(); g.getBoundingClientRect(); g.style.transition = '';
    if (depth >= 0) rest();
  }
  // returns how many seconds the walk takes
  function walk(x, row, pose) {
    const g = $('girl'); if (!g) return 0;
    x = Math.max(POST_EDGE, x); // the mailbox stands at the left end of the lane
    const y = row < 0 ? PATH_Y : plotPos(row * 4)[1] - 34, far = Math.hypot(x - girlX, y - girlY);
    const secs = calm.matches || far < 2 ? 0 : Math.min(.55, .16 + far / 800);
    clearTimeout(arriveT); clearTimeout(poseT); clearTimeout(idleT);
    g.classList.remove(...Object.keys(POSES));
    if (Math.abs(x - girlX) > 2) face(x < girlX ? -1 : 1);
    setDepth(Math.max(depth, row));
    g.style.transitionDuration = secs + 's'; girlX = x; girlY = y; g.style.transform = standAt();
    g.classList.toggle('walk', secs > 0);
    const arrive = () => {
      if (!g.isConnected) return; // the screen changed while she was on her way
      g.classList.remove('walk'); setDepth(row); g.style.transform = standAt(); face(1);
      if (pose) { g.getBoundingClientRect(); g.classList.add(pose); poseT = setTimeout(() => g.classList.remove(pose), POSES[pose]); }
      if (row >= 0) rest();
    };
    if (secs) arriveT = setTimeout(arrive, secs * 1000 + 30); else arrive();
    return secs;
  }
  // back to the lane once she has had nothing to do for a few seconds
  function rest() { clearTimeout(idleT); idleT = setTimeout(() => { if (sheetName || g) rest(); else if ($('girl')) walk(girlX, -1); }, 3200); }
  const tend = (i, pose) => walk(plotPos(i)[0] - 26, Math.floor(i / 4), pose);
  function sortIn(el, y) { el.dataset.y = y; const m = $('mid'); let n = [...m.children].find(c => c !== el && +c.dataset.y > y) || null; if (el.nextSibling !== n || el.parentNode !== m) m.insertBefore(el, n); }
  function giftBubble(a) { return G.giftReady(a, now()) ? `<g class="bubble">${A.C(8, -84, 17, '#FFF')}${A.C(6, -64, 3.500, '#FFF')}<g transform="translate(8,-73) scale(.55)">${A.goods[G.ANIMALS[a.kind].gift]()}</g></g>` : ''; }
  function addAnimal(a, m) {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'animal tap'); g.dataset.pet = a.kind; g.style.transform = `translate(${m.x}px,${m.y}px)`;
    g.innerHTML = `<g class="hop"><g class="face" transform="scale(${m.f ? -.8 : .8},.8)"><g class="live">${A.animals[a.kind]()}</g></g></g><g class="gift" transform="scale(.8)">${giftBubble(a)}</g>`;
    sortIn(g, m.y);
  }
  // the bunny and chicken stay close to their own little houses
  // animals stay clear of the mailbox, which stands at the front left
  const byPost = p => (p.y > 446 && p.x < 96 ? { ...p, x: 96 } : p);
  function nearHome(kind) {
    const d = G.HOMES[kind], h = d && S.field.items.find(it => it.id === d.id); if (!h || h.y > 470) return null;
    return byPost({ x: clamp(h.x + (Math.random() - .5) * 120, 68, 356), y: clamp(h.y + 8 + Math.random() * 26, 400, 482), f: h.x < 200 ? 0 : 1 });
  }
  function wander() {
    if (screen !== 'farm' || edit || document.hidden || !S.animals.length) return;
    const a = S.animals[Math.floor(Math.random() * S.animals.length)], el = document.querySelector(`[data-pet=${a.kind}]`), m = pets[a.kind]; if (!el) return;
    const { x, y } = nearHome(a.kind) || byPost({ x: clamp(m.x + (Math.random() - .5) * 130, 68, 350), y: clamp(m.y + (Math.random() - .5) * 50, 400, 474) });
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
  const owns = (tab, id) => S.owned.includes(id) || !K[tab].items[id][1] && !K[tab].items[id][3];
  const PIC_BOX = { hair: '-72 -206 144 158', glasses: '-46 -182 92 100', jewelry: '-27 -143 54 52', hat: '-66 -232 132 144', shoes: '-32 -48 64 60', outfit: '-54 -112 108 120' };
  const wearPic = (tab, id, look) => `<svg class="th" viewBox="${PIC_BOX[tab]}">${Avatar.draw({ ...look, hat: tab === 'hat' ? id : 'none', [tab]: id })}</svg>`;
  function drawCloset(twirl) {
    const look = tryOn || S.look, t = K[closetTab], old = document.querySelector('.panel .strip'), sx = old && old.dataset.t === closetTab ? old.scrollLeft : 0, tx = (document.querySelector('.panel .tabs') || {}).scrollLeft || 0;
    const cost = tryOn && !owns(closetTab, tryOn[closetTab]) ? K[closetTab].items[tryOn[closetTab]] : null;
    const from = cost && cost[3];
    $('stage').innerHTML = `<div id="closet"><div class="doll"><svg viewBox="-80 -222 160 232"><g class="${twirl ? 'twirl' : ''}"><g class="idle">${Avatar.draw(look)}</g></g></svg></div>
      ${cost ? `<div class="buybar">${from ? `<button class="btn plain" data-act="present" data-v="${from}">${from}</button>` : cost[2] > level() ? `<button class="btn plain" data-act="soon" data-v="${cost[2]}">Unlocks at level ${cost[2]}</button>` : `<button class="btn" data-act="buyWear">Buy ${cost[0].toLowerCase()} ${price(cost[1])}</button>`}</div>` : ''}
      <div class="panel"><div class="tabs">${Object.entries(K).map(([id, c]) => `<button data-act="ctab" data-v="${id}" class="${id === closetTab ? 'on' : ''}">${c.name}</button>`).join('')}</div>
      <div class="dyes">${t.colors.map((c, i) => `<button data-act="dye" data-v="${i}" class="${look[t.color] === i ? 'on' : ''}" style="background:${c}" aria-label="Color ${i + 1}"></button>`).join('')}</div>
      <div class="strip" data-t="${closetTab}">${Object.entries(t.items).map(([id, d]) => { const own = owns(closetTab, id), soon = !own && (!!d[3] || d[2] > level()); return `<button class="tile ${look[closetTab] === id ? 'on' : ''} ${soon ? 'locked' : ''}" data-act="wear" data-v="${id}"><div class="pic">${wearPic(closetTab, id, look)}</div>${d[0]}${own ? '' : d[3] ? `<small>${d[3]}</small>` : soon ? `<small>Level ${d[2]}</small>` : price(d[1])}</button>`; }).join('')}</div></div></div>`;
    document.querySelector('.panel .strip').scrollLeft = sx; document.querySelector('.panel .tabs').scrollLeft = tx;
    if (twirl) sparkles(...mid(document.querySelector('.doll')));
  }

  function draw() { A.look = S.look; document.body.classList.toggle('editing', !!edit); document.body.classList.toggle('cafe-on', screen === 'cafe'); if (SCREENS[screen]) SCREENS[screen](); else if (screen === 'farm') drawFarm(); else if (screen === 'home') drawHome(); else if (screen === 'yard') drawYard(); else drawCloset(); refresh(); }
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
    const here = screen === 'home' ? 'room' : screen, fits = ([, d]) => d.in.includes(here);
    // presents from neighbors and the album have no price: they show once earned
    const given = id => p.store[id] || p.items.some(it => it.id === id);
    if (trayTab === 0) tiles = shop(A.ITEMS).filter(fits).filter(([id, d]) => !d.gift || given(id)).sort((a, b) => !!p.store[b[0]] - !!p.store[a[0]] || !!b[1].gift - !!a[1].gift).map(([id, d]) =>
      d.gift && !p.store[id] ? `<button class="tile" data-act="placed"><div class="pic">${A.thumb.item(id)}</div>${d.name}<small>Placed</small></button>` : tile(id, 'add', A.thumb.item(id), d, !!p.store[id], false, p.store[id] ? `<small>${p.store[id]} to place</small>` : '')).join('');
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
    // the new-color panel is done with once it has been closed
    if (sheetName === 'color' && name !== 'color') { S.fresh.shift(); save(); }
    const fresh = name !== sheetName; sheetName = name; sheetArg = arg; nav();
    const old = document.querySelector('#sheet .body'), sy = old && !fresh ? old.scrollTop : 0;
    if (!name) { $('sheet').hidden = true; $('sheet').innerHTML = ''; soon(); refresh(); return; }
    const [title, body, locked, cls = ''] = SHEETS[name](arg); sheetHtml = body;
    $('sheet').hidden = false;
    $('sheet').innerHTML = `<section class="card ${name === 'level' || name === 'color' ? 'party' : ''} ${cls}" role="dialog" aria-label="${title}" ${fresh ? '' : 'style="animation:none"'}><header><h2>${title}</h2>${locked ? '' : `<button class="x" data-act="close" aria-label="Close">${IC.close}</button>`}</header><div class="body">${body}</div></section>`;
    document.querySelector('#sheet .body').scrollTop = sy;
    refresh();
  }
  // grow everything up to now; a flower that ripened next to another color may have bloomed
  const flushPlants = () => { const news = G.ripen(S, now()); if (news.length) save(); return news; };
  const bar = (label, v, c) => `<div class="stat">${label}<div class="bar ${c}"><i style="width:${v}%"></i></div></div>`;
  const SHEETS = {
    plant(i) {
      const p = S.plots[i], c = G.CROPS[p.crop];
      const mood = p.health >= 85 ? 'Happy and healthy' : p.health >= 50 ? 'A little droopy' : 'Very thirsty and sad';
      return [c.name, `<div class="plant"><div class="pic">${A.svg(-34, -62, 68, 68, A.crop(p.crop, G.stage(p), p.health), 'th')}</div><div class="mid"><b>${mood}</b>${bar('Growth', G.progress(p) * 100, 'g')}${bar('Water', p.water * 100, 'w')}${bar('Health', p.health, '')}</div></div>
        <p class="note" style="margin-top:12px">Ready in about ${time(G.timeLeft(p))} if you leave it now. Dry plants grow slower and sell for less.</p>
        <div class="acts"><button class="btn plain" data-act="dig" data-v="${i}">Sell early ${price(G.value(p))}</button><button class="btn" data-act="waterOne" data-v="${i}">${IC.drop}Water</button></div>`];
    },
    plot() { const n = G.PLOT_PRICES[S.open - G.START_PLOTS]; return ['Add a garden bed?', `<p class="note">More room for more plants.</p><div class="acts"><button class="btn" data-act="buyPlot">Buy ${price(n)}</button></div>`]; },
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
  // fx animates the plants: they sprout, perk up or just pop
  function redrawPlot(i, fx, delay = 0) { const g = document.querySelector(`[data-plot="${i}"]`); if (!g) return; g.innerHTML = fx ? `<g class="${fx}" style="--d:${delay}s">${plotSvg(i)}</g>` : plotSvg(i); g.setAttribute('aria-label', S.plots[i] ? G.CROPS[S.plots[i].crop].name : 'Empty plot'); keys[i] = plotKey(S.plots[i]); }
  const plotAt = i => { const r = document.querySelector(`[data-plot="${i}"]`); return r ? mid(r) : [innerWidth / 2, innerHeight / 2]; };
  const kindOf = i => { const p = S.plots[i]; if (i >= S.open) return 'buy'; if (!p) return 'seeds'; G.advance(p, now()); return G.isRipe(p) ? 'harvest' : p.water < .6 ? 'water' : 'info'; };
  function sow(i, id, delay) {
    if (!G.sow(S, i, id, now())) { if (S.coins < G.CROPS[id].cost) short(G.CROPS[id].cost); return false; }
    redrawPlot(i, 'sprout', delay + .35); redrawPairs(); hud(); save();
    const [x, y] = plotPos(i);
    for (let k = 0; k < 7; k++) bit(x - 8 + rand(-6, 6), y - 66 + rand(-6, 6), 'seed', A.E(0, 0, 2.6, 3.4, k % 2 ? '#FFF0C9' : '#8A5F4A'), { delay: delay + k * .05, dx: (k - 3) * 11 + rand(-4, 4), dy: rand(48, 76) });
    dust(x, y + 6, 30, delay + .4, '#C9A287');
    return true;
  }
  const redrawPairs = () => { const g = $('pairs'); if (g) g.innerHTML = UI.pairSvg(plotPos); };
  // water arcs from where her can is over that bed
  function water(i, delay) {
    const p = S.plots[i]; G.advance(p, now()); p.water = 1; play('water'); redrawPlot(i, 'perk', delay + .55); save();
    const [x, y] = plotPos(i), [sx, sy] = plotAt(i);
    for (let k = 0; k < 10; k++) bit(x + 13, y - 79, 'drip', A.P('M0,-5 C3,-1 4,1 4,2.500 A4,4 0 0 1 -4,2.500 C-4,1 -3,-1 0,-5Z', '#7FC3E4', 'stroke="#FFFFFF" stroke-width="1"'), { delay: delay + .14 + k * .055, dx: rand(-40, 30), dy: rand(56, 96), life: 700 });
    rise(sx, sy - 20, IC.drop);
  }
  function harvest(i) {
    flushPlants(); // a bloom is decided before anything leaves the bed
    const [x, y] = plotAt(i), [px, py] = plotPos(i), got = G.pick(S, i); if (!got) return;
    play('harvest'); petals(x, y, got.isNew ? 14 : 6); rise(x, y - 24, '+' + got.n);
    if (got.levels) levelled(); if (got.isNew) soon();
    redrawPlot(i); redrawPairs(); hud(); nav(); save();
    toCafe(A.thumb.crop(got.id), [x, y], 2); dust(px, py, 32);
  }
  function doPlot(i, kind) {
    if (kind === 'water') water(i, tend(i, 'water'));
    else if (kind === 'harvest') { tend(i, 'harvest'); harvest(i); }
    else { tend(i); target = i; play('tap'); sheet(kind === 'buy' ? 'plot' : kind === 'seeds' ? 'seeds' : 'plant', i); }
  }

  // animals react out on the farm, and on their row in the list
  const pet$ = k => document.querySelector(`[data-pet="${k}"]`), rowPic = k => sheetName === 'animals' ? document.querySelector(`.row[data-k="${k}"] .pic`) : null;
  function animalDoes(kind, cls, ms) { react(pet$(kind) && pet$(kind).querySelector('.live'), cls, ms); react(rowPic(kind), cls, ms); }
  const BOWL = () => A.E(0, -9, 13, 4, '#C99A6B') + [-6, 0, 6].map(x => A.C(x, -11, 3.6, '#E9B872')).join('') + A.P('M-14,-9 Q0,-3 14,-9 L10,0 H-10Z', '#F9BFCD', 'stroke="#EE9DB3" stroke-width="1.4"');
  function feedIt(kind) {
    animalDoes(kind, 'munch', 1500);
    const m = pets[kind]; if (m && screen === 'farm') bit(m.x + (m.f ? -30 : 30), m.y + 2, 'food', BOWL(), { life: 1500 });
    const pic = rowPic(kind); if (pic) { const [x, y] = mid(pic); temp(div('fly snack', `left:${x + 4}px;top:${y + 4}px`, A.svg(-16, -18, 32, 20, BOWL())), $('fx'), 1400); }
  }
  function petIt(a, x, y) {
    play('pet'); rise(x, y, IC.heart); animalDoes(a.kind, 'squish', 700);
    const m = pets[a.kind]; if (m && screen === 'farm') [-22, 4, 24].forEach((dx, k) => bit(m.x + dx, m.y - 46 - k % 2 * 10, 'love', A.heart(0, 0, 7, '#F08BA5'), { delay: k * .12, life: 900 }));
    if (now() - a.petAt >= G.PET_EVERY && a.hearts < G.MAX_HEARTS) { a.hearts++; a.petAt = now(); toast(`${a.name} loves you a little more`); save(); }
  }
  function collect(a, x, y) {
    const d = G.ANIMALS[a.kind]; G.addToBasket(S, d.gift, G.giftValue(a)); a.fedAt = 0; gainXp(G.GIFT_XP); play('harvest'); petals(x, y); rise(x, y - 20, '+1'); save(); hud(); nav(); gifts(); animalDoes(a.kind, 'squish', 700);
    toCafe(A.thumb.good(d.gift), [x, y]);
  }
  function gifts() { if (screen === 'farm') S.animals.forEach(a => { const g = document.querySelector(`[data-pet=${a.kind}] .gift`); if (g) { const r = G.giftReady(a, now()); if (!!g.firstChild !== r) g.innerHTML = giftBubble(a); } }); }
  // a new friend hops out of the barn
  function comeOut(kind) {
    const el = pet$(kind), m = pets[kind]; if (!el || calm.matches) return;
    el.style.transition = 'none'; el.style.transform = 'translate(106px,350px)'; el.getBoundingClientRect(); el.style.transition = '';
    el.style.transform = `translate(${m.x}px,${m.y}px)`; react(el, 'walking', 1600); dust(106, 350, 26, 0);
  }

  /* ---------- button actions ---------- */
  const val = id => $(id).value.trim();
  const ACT = {
    go(v) { play('tap'); if (sheetName) sheet(null); screen = v; tryOn = null; sel = -1; all(); },
    sheet(v, el) { play('tap'); sheet(v, el.dataset.a); if (v === 'nameAnimal') $('nm').select(); },
    close() { sheet(null); },
    edit() { play('tap'); sheet(null); edit = true; sel = -1; trayTab = 0; all(); },
    done() { play('tap'); edit = null; sel = -1; all(); flush(); soon(); },
    soon(n) { play('no'); toast(`Unlocks at level ${n}`); },
    buyPlot() { if (pay(G.PLOT_PRICES[S.open - G.START_PLOTS])) { S.open++; play('coin'); sheet(null); draw(); dust(...plotPos(S.open - 1), 34); save(); } },
    seed(id) { S.lastSeed = id; if (S.coins < G.CROPS[id].cost) return void short(G.CROPS[id].cost); const wait = tend(target, 'plant'); if (sow(target, id, wait)) { play('plant'); sheet(null); } },
    seedAll() { const id = S.lastSeed, cost = G.CROPS[id].cost; if (S.coins < cost) return void short(cost); let n = 0; const wait = tend(target, 'plant'); for (let i = 0; i < S.open; i++) if (!S.plots[i]) { if (S.coins < cost && n) break; if (!sow(i, id, wait)) break; n++; } if (n) { play('plant'); sheet(null); } },
    placed() { play('tap'); toast('It\'s already out. Tap it to move it'); },
    present(v) { play('no'); toast(v); },
    waterOne(i) { sheet(null); water(+i, tend(+i, 'water')); },
    dig(i) { const p = S.plots[i]; if (!p) return; const v = G.value(p), [x, y] = plotAt(i); S.coins += v; S.plots[i] = null; play('coin'); sheet(null); redrawPlot(i, 'pop'); redrawPairs(); rise(x, y, IC.coin + '+' + v); hud(); coinsFrom([x, y]); save(); },
    adopt(k) { if (G.ANIMALS[k].level <= level() && pay(G.ANIMALS[k].price)) { S.animals.push(G.newAnimal(k)); if (G.HOMES[k]) S.field.items.push({ ...G.HOMES[k] }); play('level'); if (screen === 'farm') draw(); sheet('nameAnimal', k); comeOut(k); save(); } },
    feed(k, el) { const a = S.animals.find(a => a.kind === k); if (pay(G.FEED_COST)) { a.fedAt = now(); play('pet'); const [x, y] = mid(el); sheet('animals'); rise(x, y, IC.heart); feedIt(k); save(); } },
    pet(k, el) { const [x, y] = mid(el); sheet('animals'); petIt(S.animals.find(a => a.kind === k), x, y); },
    gift(k, el) { const [x, y] = mid(el); collect(S.animals.find(a => a.kind === k), x, y); sheet('animals'); animalDoes(k, 'squish', 700); },
    saveAnimal(k) { const a = S.animals.find(a => a.kind === k); a.name = val('nm') || a.name; save(); sheet('animals'); },
    sound() { S.sound = !S.sound; S.name = val('nm'); S.farm = val('fm') || S.farm; play('tap'); save(); sheet('settings'); },
    saveNames() { S.name = val('nm') || S.name; S.farm = val('fm') || S.farm; save(); sheet(null); hud(); },
    start() { S.name = val('nm') || 'Farmer'; S.farm = val('fm') || 'Ribbon Farm'; flush(); hud(); play('level'); sheet('intro', 0); },
    ctab(v) { closetTab = v; tryOn = null; play('tap'); drawCloset(); },
    wear(id) { play('tap'); const was = (tryOn || S.look)[closetTab]; if (owns(closetTab, id)) { tryOn = null; S.look[closetTab] = id; save(); } else tryOn = { ...S.look, [closetTab]: id }; drawCloset(was !== id); },
    dye(i) { play('tap'); const c = K[closetTab].color; S.look[c] = +i; if (tryOn) tryOn[c] = +i; save(); drawCloset(); },
    buyWear() { const id = tryOn[closetTab]; if (!K[closetTab].items[id][3] && K[closetTab].items[id][2] <= level() && pay(K[closetTab].items[id][1])) { S.owned.push(id); S.look = tryOn; tryOn = null; play('level'); drawCloset(true); petals(innerWidth / 2, innerHeight * .35, 16); save(); } },
    ttab(i) { trayTab = +i; sel = -1; tray(); draw(); },
    add(id) {
      const p = place(), d = A.ITEMS[id]; if (p.store[id]) { if (!--p.store[id]) delete p.store[id]; } else if (!pay(d.price)) return;
      const it = { id, x: 200 + (p.items.length * 37) % 90 - 45, y: screen === 'farm' ? 440 : screen === 'yard' ? 600 : d.layer === 'wall' ? 300 : 620 }; settle(it); p.items.push(it); sel = p.items.length - 1; play('plant'); tray(); fresh = sel; draw(); fresh = -1; dust(it.x, it.y, A.ITEMS[id].w * .4, .2); save();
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
    // conversations move on with a tap anywhere
    if (sheetName === 'scene' || sheetName === 'intro') { if (e.target.closest('#sheet') && !e.target.closest('[data-act]')) return ACT.next(); }
    else if (e.target.id === 'sheet' && sheetName !== 'welcome') return sheet(null);
    const b = e.target.closest('[data-act]'); if (!b || (edit && b.closest('#scene'))) return;
    ACT[b.dataset.act](b.dataset.v, b);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && !e.target.closest('.card.desk')) { const b = document.querySelector('#sheet .card .acts .btn:last-child'); if (b) b.click(); } });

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
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { letGo = setTimeout(() => { pressing = false; soon(); }, 120); }, true);
  let hour = new Date().getHours(), dots = '';
  function tick() {
    const news = flushPlants();
    if (news.some(b => b.id)) toast('Something special is blooming!');
    const h = new Date().getHours(); if (h !== hour) { hour = h; if (!edit && screen !== 'closet') draw(); }
    if (screen === 'farm') {
      S.plots.forEach((p, i) => { if (plotKey(p) !== keys[i]) redrawPlot(i); });
      if (news.length) redrawPairs();
      gifts();
    }
    const came = G.visit(S, now()); if (came) save();
    UI.mail();
    const d = S.animals.map(a => +G.giftReady(a, now())).join('') + Object.keys(G.NEIGHBORS).map(w => +G.canGive(S, w)).join(''); if ((d !== dots || came) && !pressing) { dots = d; nav(); hud(); }
    if (pressing) return; // redrawing under a finger would swallow the tap
    if (SCREENS[screen] && UI.stale && UI.stale()) draw();
    if (sheetName === 'plant' && !(S.plots[sheetArg] && !G.isRipe(S.plots[sheetArg]))) sheet(null);
    else if (['plant', 'animals', 'basket', 'recipes', 'talk'].includes(sheetName) && SHEETS[sheetName](sheetArg)[1] !== sheetHtml) sheet(sheetName, sheetArg);
    else if (!nextT) showNext();
    refresh();
  }
  setInterval(() => { if (!document.hidden) tick(); }, 1000);
  setInterval(() => { if (!document.hidden) { S.savedAt = now(); save(); } }, 20000);
  setInterval(wander, 2600);
  let rs; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(() => { if (!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) draw(); }, 80); });

  // Android calls these: screen edges, and the back button (returns true if the game used it)
  window.setInsets = (t, b) => { document.documentElement.style.setProperty('--sat', t + 'px'); document.documentElement.style.setProperty('--sab', b + 'px'); if (!sheetName) draw(); };
  window.goBack = () => { if (sheetName === 'welcome') return false; if (UI.back && UI.back()) return true;
    if (sheetName === 'scene' || sheetName === 'intro') ACT.next(); else if (sheetName) sheet(null); else if (edit) ACT.done(); else if (screen === 'home') ACT.go('yard'); else if (screen !== 'farm') ACT.go('farm'); else return false; return true; };

  // the other files register their screens, panels and actions, then start the game
  function boot() {
    flushPlants(); if (G.visit(S, now())) save(); all();
    if (!S.farm) sheet('welcome'); else soon();
    UI.mail();
  }
  window.UI = Object.assign(window.UI || {}, { S, G, A, IC, $, now, esc, price, time, level, play, toast, rise, petals, shower, sparkles, fly, coinsFrom, toCafe, navIcon, mid, temp, div, rand, calm,
    save, flush, hud, nav, sheet, draw, all, frame, soon, pending, levelled, short, nameOf, amount, wearPic, val, clamp, swatch, SHEETS, ACT, SCREENS, hooks, boot, plotPos,
    state: () => ({ screen, sheetName, sheetArg, edit, pressing }), redrawPlot });
})();
