// The café screen, the recipe book, the basket, and the little games for making treats.
(function () {
  const { S, G, A, IC, $, price, time, play, toast, rise, petals, shower, sparkles, coinsFrom, mid, div, temp, rand, calm, save, hud, nav, sheet, draw, frame, soon, nameOf, level, SHEETS, ACT, SCREENS } = UI;
  const T = Treats, clamp = UI.clamp;

  /* ---------- the room ---------- */
  const HER = [200, 578], SPOT = { poppy: [96, 788], waffles: [304, 788] };
  const away = who => !S.friends[who].wish && G.around(S, who);
  // a speech bubble with what they want, ticked when the basket has it
  function bubble(who) {
    const want = Object.entries(S.friends[who].wish.want), ready = G.canGive(S, who), w = want.length * 46 + 14;
    return `<g class="bubble">${A.R(-w / 2, -48, w, 52, 22, ready ? '#E9F6E5' : '#FFFFFF', `stroke="${ready ? '#8CC193' : '#EAD8C6'}" stroke-width="2.500"`)}${A.P('M-9,2 L0,14 L9,2Z', ready ? '#E9F6E5' : '#FFFFFF')}` +
      want.map(([id, n], i) => `<g transform="translate(${-w / 2 + 30 + i * 46},-22)"><svg x="-19" y="-21" width="38" height="38" viewBox="0 0 40 40">${A.thumb.any(id).replace('class="th"', 'width="40" height="40"')}</svg>${n > 1 ? A.C(14, 12, 10, '#B8476B') + `<text x="14" y="16.500" text-anchor="middle" font-size="13" font-weight="600" fill="#fff">${n}</text>` : ''}</g>`).join('') +
      (ready ? A.C(w / 2 - 4, -46, 12, '#5E9E6C', 'stroke="#FFFFFF" stroke-width="2.500"') + A.L(`M${w / 2 - 10},-46 l4,5 l8,-9`, '#FFFFFF', 3) : '') + '</g>';
  }
  const neighbor = who => {
    const [x, y] = SPOT[who], f = S.friends[who];
    if (f.wish) return `<g class="tap who" data-act="talk" data-v="${who}" data-who="${who}" role="button" aria-label="${G.NEIGHBORS[who].name}" transform="translate(${x},${y})">${A.R(-58, -186, 116, 196, 30, '#fff', 'fill-opacity="0"')}<g class="idle" style="animation-delay:${who === 'poppy' ? 0 : -1.3}s"><g transform="scale(.93)">${Friends.draw(who, G.canGive(S, who) ? 'excited' : who === 'waffles' ? (new Date().getHours() < 12 ? 'sleepy' : 'happy') : 'happy')}</g></g><g transform="translate(0,-189)">${bubble(who)}</g></g>`;
    if (!away(who)) return '';
    return `<g transform="translate(${x},${y - 30})" data-away="${who}">${A.R(-66, -22, 132, 42, 21, '#FFF9F2', 'stroke="#EAD8C6" stroke-width="2"')}<svg x="-62" y="-20" width="38" height="38" viewBox="-60 -190 120 122">${Friends.draw(who, 'happy')}</svg><text x="16" y="4" text-anchor="middle" font-size="14" fill="#8A6A6C">Back ${f.at > UI.now() ? 'in ' + time(f.at - UI.now()) : 'soon'}</text></g>`;
  };
  let shownKey = '';
  const key = () => JSON.stringify([S.friends.poppy.wish, S.friends.waffles.wish, G.canGive(S, 'poppy'), G.canGive(S, 'waffles'), Object.entries(S.basket).map(([k, b]) => k + b.n), S.made, S.look, Object.keys(G.NEIGHBORS).map(w => away(w) && Math.ceil((S.friends[w].at - UI.now()) / 60e3))]);
  UI.stale = () => key() !== shownKey;
  SCREENS.cafe = () => {
    const R = T.room, want = Object.keys(S.basket);
    shownKey = key();
    frame(`${R.wall()}${R.board}${R.shelf(S.made, S.design)}${R.floor()}${R.cabinets}
      <g id="girl-cafe" transform="translate(${HER[0]},${HER[1]})" class="tap" data-act="go" data-v="closet"><g class="idle"><g transform="scale(1.05)">${Avatar.draw(S.look)}</g></g></g>
      ${R.counter}${R.mixer}${R.oven}
      <g id="basket" class="tap" data-act="sheet" data-v="basket" role="button" aria-label="Basket" transform="translate(12,548)">${A.R(20, -76, 98, 84, 16, '#fff', 'fill-opacity="0"')}${R.basket(want)}</g>
      <g class="tap" id="menu" data-act="sheet" data-v="recipes" role="button" aria-label="Menu board">${A.R(16, 244, 132, 104, 10, '#fff', 'fill-opacity="0"')}</g>
      <g class="tap" id="mixer" data-act="sheet" data-v="recipes" role="button" aria-label="Mixer">${A.R(18, 376, 108, 104, 16, '#fff', 'fill-opacity="0"')}</g>
      <g class="tap" id="oven" data-act="sheet" data-v="recipes" role="button" aria-label="Oven">${A.R(282, 386, 100, 96, 16, '#fff', 'fill-opacity="0"')}</g>
      ${neighbor('poppy')}${neighbor('waffles')}`, 'cafe');
  };

  /* ---------- the basket ---------- */
  SHEETS.basket = () => {
    const b = Object.entries(S.basket), total = b.reduce((t, x) => t + x[1].v, 0);
    // what a neighbor is waiting for gets a little face, so it isn't sold by accident
    const wanted = id => Object.keys(G.NEIGHBORS).filter(w => { const wish = S.friends[w].wish; return wish && wish.want[G.kindOfCrop(id)]; }).map(w => `<span class="wanted" title="${G.NEIGHBORS[w].name} wants this">${Friends.face(w)}</span>`).join('');
    return ['Basket', b.length ? b.map(([id, x]) => `<div class="row"><div class="pic">${A.thumb.any(id)}</div><div class="mid"><b>${nameOf(id)}</b><small>${x.n} in your basket ${wanted(id)}</small></div><button class="btn plain small" data-act="sell" data-v="${id}">Sell ${price(x.v)}</button></div>`).join('') + `<div class="acts"><button class="btn" data-act="sellAll">Sell everything ${price(total)}</button></div>`
      : '<p class="note">Your basket is empty. Harvest plants or collect gifts from your animals.</p>'];
  };
  ACT.sell = (id, el) => { const at = mid(el); S.coins += S.basket[id].v; delete S.basket[id]; play('coin'); hud(); nav(); draw(); sheet('basket'); coinsFrom(at); save(); };
  ACT.sellAll = (v, el) => { const at = mid(el), t = G.worth(Object.values(S.basket)); S.coins += t; S.basket = {}; play('coin'); hud(); nav(); draw(); sheet(null); rise(at[0], at[1], IC.coin + '+' + t); coinsFrom(at); save(); };

  /* ---------- the recipe book ---------- */
  const GIFT_FROM = { egg: 'Needs a chicken', milk: 'Needs a cow' };
  const chips = needs => Object.entries(needs).map(([id, n]) => { const have = Math.min(n, G.count(S, id)); return `<span class="want ${have === n ? 'got' : ''}" title="${id}"><span class="pic">${A.thumb.any(id)}</span><b>${have}/${n}</b></span>`; }).join('');
  function lockNote(id) {
    const r = G.RECIPES[id];
    if (!G.knows(S, id)) return r.from ? `${G.NEIGHBORS[r.from[0]].name}, ${r.from[1]} heart${r.from[1] > 1 ? 's' : ''}` : `Level ${r.level}`;
    const m = G.missing(S, id); if (!m) return '';
    return m.animal ? GIFT_FROM[m.id] : `${nameOf(m.id)} grows at level ${m.level}`;
  }
  const wishedFor = id => Object.keys(G.NEIGHBORS).filter(w => S.friends[w].wish && S.friends[w].wish.want[id]);
  SHEETS.recipes = () => {
    const ids = Object.keys(G.RECIPES), rank = id => (lockNote(id) ? 4 : 0) + (wishedFor(id).length ? 0 : 1) + (G.canCook(S, id) ? 0 : 2);
    return ['Recipes', ids.sort((a, b) => rank(a) - rank(b)).map(id => {
      const r = G.RECIPES[id], lock = lockNote(id), known = G.knows(S, id), can = G.canCook(S, id);
      const short = !lock && !can ? Object.entries(r.needs).find(([k, n]) => G.count(S, k) < n)[0] : null;
      return `<div class="recipe ${lock ? 'locked' : ''}" data-r="${id}"><div class="pic">${T.thumb(id, S.design[id])}</div><div class="mid"><b>${r.name}${wishedFor(id).map(w => `<span class="wanted">${Friends.face(w)}</span>`).join('')}</b>
        <div class="wants">${chips(r.needs)}</div>${lock ? `<small>${lock}</small>` : `<small>Sells for about ${price(G.treatBase(id))}</small>`}</div>
        ${lock ? '' : `<div class="btns">${can ? `<button class="btn small" data-act="cook" data-v="${id}">Make</button>${(S.made[id] || 0) >= G.QUICK_AFTER ? `<button class="btn plain small" data-act="quick" data-v="${id}">Make quickly</button>` : ''}` : `<span class="hint">${G.CROPS[short] ? 'Grow' : 'Collect'} ${G.CROPS[short] ? G.CROPS[short].name.toLowerCase() : G.GIFTS[short].toLowerCase()} first</span>`}</div>`}</div>`;
    }).join('')];
  };

  /* ---------- making something: one full screen panel, a step at a time ---------- */
  const STEPS = { stir: ['Stir', 'Drag round and round the bowl'], fill: ['Fill', 'Hold to pour. Let go at the dotted line'], decorate: ['Decorate', 'Tap to put toppings on'], arrange: ['Arrange', 'Drag each flower into place'], ribbon: ['Ribbon', 'Pick a color'] };
  let game = null;
  function begin(id) {
    const taken = G.startCook(S, id); if (!taken) return;
    sheet(null); save(); play('tap'); nav(); draw(); $('toast').className = '';
    // the actual flowers she is using, one by one
    const units = taken.flatMap(x => G.CROPS[x.id] ? Array.from({ length: x.n }, () => ({ kind: G.kindOfCrop(x.id), color: G.CROPS[x.id].color || 'pink' })) : []);
    game = { id, step: 0, units, design: {}, timers: [] };
    step();
  }
  const later = (ms, f) => game.timers.push(setTimeout(f, ms));
  function step() {
    const r = G.RECIPES[game.id], name = r.steps[game.step];
    game.timers.forEach(clearTimeout); game.timers = []; game.locked = false; game.name = name; cancelAnimationFrame(game.raf);
    const el = $('game'); el.hidden = false;
    el.innerHTML = `<header><div><h2>${r.name}</h2><div class="steps">${r.steps.map((s, i) => `<span class="${i === game.step ? 'on' : i < game.step ? 'done' : ''}">${STEPS[s][0]}</span>`).join('')}</div></div><button class="x" data-act="quit" aria-label="Stop and keep ingredients">${IC.close}</button></header>
      <p class="how">${STEPS[name][1]}</p><div class="play"><svg id="pad" viewBox="-180 -240 360 480"></svg><div class="shout" hidden></div></div><div class="bar-b"></div>`;
    KINDS[name]();
  }
  function next() {
    game.step++;
    if (game.step < G.RECIPES[game.id].steps.length) { play('harvest'); step(); }
    else finish(game.fill || 3);
  }
  function close() { if (!game) return; game.timers.forEach(clearTimeout); cancelAnimationFrame(game.raf); game = null; $('game').hidden = true; $('game').innerHTML = ''; }
  ACT.quit = () => { G.cancelCook(S); close(); play('tap'); save(); nav(); draw(); toast('Ingredients are back in your basket'); soon(); };
  const pad = () => $('pad');
  const at = e => { const m = pad().getScreenCTM().inverse(); return [e.clientX * m.a + m.e, e.clientY * m.d + m.f]; };
  const shout = text => { const d = document.querySelector('#game .shout'); d.textContent = text; d.hidden = false; };
  const cheer = () => { const [x, y] = mid(pad()); sparkles(x, y); };
  // pointer handlers on the pad; a finger that slides off still counts
  function touch(down, move, up) {
    const el = document.querySelector('#game .play'); let id = null;
    el.addEventListener('pointerdown', e => { if (id !== null || !game || game.locked) return; id = e.pointerId; el.setPointerCapture(e.pointerId); down(at(e), e); });
    el.addEventListener('pointermove', e => { if (e.pointerId === id && move && game && !game.locked) move(at(e), e); });
    for (const t of ['pointerup', 'pointercancel']) el.addEventListener(t, e => { if (e.pointerId !== id) return; id = null; if (up && game && !game.locked) up(at(e), t === 'pointercancel'); });
  }

  const MIXES = { jam: ['#FBDCE2', '#E85F78'], cake: ['#FFF0CF', '#E9A867'], shake: ['#FFF4F0', '#F79DB0'] };
  const KINDS = {
    stir() {
      const [from, to] = MIXES[game.id], TURNS = 1080, R = 150, ring = 2 * Math.PI * 170;
      const chunk = game.id === 'cake' ? (x, y, i) => i % 3 === 2 ? A.E(x, y, 17, 13, '#FFF9EE') + A.C(x, y, 8, '#FFD66B') : A.R(x - 22, y - 5, 44, 10, 5, '#F58C4A', `transform="rotate(${i * 47} ${x} ${y})"`) : (x, y) => `<g transform="translate(${x},${y})">${T.strawberry(0, 0, 2.2)}</g>`;
      const spots = [[-62, -48], [40, -70], [70, 20], [-20, 66], [-78, 30], [10, -6], [48, 66]];
      pad().innerHTML = `${A.E(0, 176, 150, 18, '#6B4A4A', 'opacity=".12"')}${A.C(0, 0, 170, 'none', 'stroke="#F5E8D9" stroke-width="12"')}<circle id="ring" r="170" visibility="hidden" fill="none" stroke="#F3A9BC" stroke-width="12" stroke-linecap="round" stroke-dasharray="0 ${ring}" transform="rotate(-90)"/>
        ${A.C(0, 0, R, '#A8D5BF')}${A.C(0, 0, R - 14, '#FFF9F2')}<circle id="mix" r="126" fill="${from}"/><g id="swirl">${[0, 1, 2].map(i => A.L(`M${-20 - i * 30},0 a${20 + i * 30},${20 + i * 30} 0 0 1 ${34 + i * 46},${-20 - i * 18}`, '#FFFFFF', 9, 'opacity=".55"') + A.L(`M${24 + i * 30},8 a${24 + i * 30},${24 + i * 30} 0 0 1 ${-30 - i * 40},${22 + i * 24}`, mix2(to, '#FFFFFF', .2), 8, 'opacity=".7"')).join('')}<g id="chunks">${spots.map(([x, y], i) => `<g class="chunk" data-x="${x}" data-y="${y}">${chunk(x, y, i)}</g>`).join('')}</g></g>
        <g id="spoon" transform="translate(58,44)">${A.E(0, 0, 25, 32, '#E3C4A1', 'stroke="#C99A6B" stroke-width="3" transform="rotate(28)"')}${A.L('M10,-18 L92,-160', '#C99A6B', 22)}${A.L('M10,-18 L92,-160', '#E3C4A1', 16)}${Art.bow(62, -108, 1.3, '#F9BFCD', '#EE9DB3')}</g>
        <g id="guide-arrow" class="turnme">${A.L('M-92,-44 A102,102 0 0 1 44,-92', '#B8476B', 7, 'stroke-dasharray="2 15"')}${A.P('M38,-110 L66,-80 L28,-74Z', '#B8476B')}</g>`;
      let last = null, turned = 0, spin = 0, lastBlip = 0;
      const angle = p => Math.atan2(p[1], p[0]) * 180 / Math.PI;
      touch(p => { last = angle(p); spoon(p); }, p => {
        spoon(p);
        const a = angle(p); let d = a - last; last = a;
        d = ((d + 540) % 360) - 180;
        if (Math.hypot(p[0], p[1]) < 18) return;
        turned += Math.min(40, Math.abs(d)); spin += d * .8;
        const k = Math.min(1, turned / TURNS);
        $('ring').setAttribute('stroke-dasharray', `${k * ring} ${ring}`); if (k > 0) $('ring').setAttribute('visibility', 'visible');
        $('mix').setAttribute('fill', mix2(from, to, k));
        $('swirl').setAttribute('transform', `rotate(${spin})`);
        document.querySelectorAll('#chunks .chunk').forEach(c => { const x = +c.dataset.x, y = +c.dataset.y, s = 1 - k * .8; c.setAttribute('transform', `translate(${x * (1 - s)},${y * (1 - s)}) scale(${s})`); c.style.opacity = 1 - k * k; });
        if (turned > 60) $('guide-arrow').style.display = 'none';
        if (turned - lastBlip > 180) { lastBlip = turned; play('water'); }
        if (k >= 1) { game.locked = true; shout('Lovely and smooth'); cheer(); later(850, next); }
      });
      function spoon(p) { const d = Math.hypot(p[0], p[1]) || 1, r = clamp(d, 30, 88); $('spoon').setAttribute('transform', `translate(${p[0] / d * r},${p[1] / d * r})`); }
    },

    fill() {
      const v = T.VESSELS[game.id], line = .6 + Math.random() * .2, spoutY = -168;
      pad().innerHTML = `<g transform="translate(0,200)" id="jar">${T.vessel(game.id, 0, line)}</g><rect id="stream" x="-9" y="${spoutY}" width="18" height="0" rx="9" fill="${v.fill}"/>
        <g transform="translate(62,${spoutY - 22})"><g id="jug">${A.P('M-58,-6 L-44,-8 L34,-26 Q58,-20 56,14 Q52,44 14,44 Q-20,40 -34,6Z', '#FFF9F2', 'stroke="#E5B8C4" stroke-width="3" stroke-linejoin="round"')}${A.P('M-58,-6 L-34,6 L-20,-2 L-44,-8Z', v.fill)}${A.L('M52,-6 Q84,-4 64,26 Q58,32 48,32', '#E5B8C4', 9)}${Art.heart(14, 10, 14, '#F9BFCD')}</g></g>`;
      let level = 0, pouring = false, last = 0;
      const show = () => { $('jar').innerHTML = T.vessel(game.id, level, line); const top = 200 - level * v.h; $('stream').setAttribute('height', pouring ? Math.max(0, top - spoutY) : 0); };
      const stop = () => {
        pouring = false; $('jug').classList.remove('pour'); cancelAnimationFrame(game.raf); show();
        if (level < .25) { document.querySelector('#game .how').textContent = 'Hold a little longer, up to the dotted line'; return; }
        game.locked = true; game.fill = G.fillStars(level, line);
        shout(game.fill === 3 ? 'Perfect!' : game.fill === 2 ? 'So close!' : level > line ? 'Very full!' : 'A bit short, still yummy');
        if (game.fill === 3) cheer();
        play(game.fill > 1 ? 'coin' : 'pet'); later(1100, next);
      };
      const pour = t => {
        if (!pouring) return;
        level = Math.min(1, level + Math.min(50, t - last) * .00031); last = t; show();
        if (level >= 1) return stop();
        game.raf = requestAnimationFrame(pour);
      };
      touch(() => { pouring = true; last = performance.now(); $('jug').classList.add('pour'); play('water'); game.raf = requestAnimationFrame(pour); }, null, () => { if (pouring) stop(); });
    },

    decorate() {
      const big = game.id === 'cake' ? { s: 2.7, y: 140, box: [-52, 52, -94, -18] } : { s: 2.7, y: 130, box: [-50, 50, -104, -44] };
      const list = game.design.deco = [];
      let stamp = 'cream';
      pad().innerHTML = `<g transform="translate(0,${big.y}) scale(${big.s})"><g id="treat">${T.draw(game.id, { deco: [] })}</g><g id="deco-on"></g></g>`;
      const bottom = document.querySelector('#game .bar-b');
      const bar = () => { bottom.innerHTML = `<div class="stamps">${Object.entries(T.STAMPS).map(([id, s]) => `<button data-act="stamp" data-v="${id}" class="${id === stamp ? 'on' : ''}"><svg viewBox="-17 -19 34 34">${s.art()}</svg>${s.name}</button>`).join('')}</div><button class="btn" data-act="decorated">Done</button>`; };
      game.pick = id => { stamp = id; bar(); };
      bar();
      touch(p => {
        const x = p[0] / big.s, y = (p[1] - big.y) / big.s, [x0, x1, y0, y1] = big.box;
        if (x < x0 - 12 || x > x1 + 12 || y < y0 - 16 || y > y1 + 14 || list.length >= 40) return;
        list.push([stamp, Math.round(clamp(x, x0, x1)), Math.round(clamp(y, y0, y1)), Math.round(rand(-18, 18))]);
        const [id, sx, sy, a] = list[list.length - 1];
        $('deco-on').insertAdjacentHTML('beforeend', `<g transform="translate(${sx},${sy}) rotate(${a})"><g class="pop">${T.STAMPS[id].art()}</g></g>`);
        play('tap');
      });
    },

    arrange() {
      const vase = game.id === 'bouquet', S0 = 1.9, BASE = 222;
      // flowers wait in a row (or two) above, then go wherever she drops them
      const stems = game.units.map((u, i) => ({ ...u, home: [(i - (game.units.length - 1) / 2) * 108, -168], x: 0, y: -120, in: false }));
      pad().innerHTML = `${A.E(0, BASE + 4, 120, 14, '#6B4A4A', 'opacity=".12"')}${A.R(-168, -232, 336, 122, 26, '#F5E8D9')}<g transform="translate(0,${BASE}) scale(${S0})">${vase ? T.vaseBack : T.wrapBack}<g id="stems"></g><g id="front">${vase ? T.vaseFront : T.wrapFront()}</g></g><g id="loose"></g>
        <ellipse id="zone" cx="0" cy="${BASE - 128 * S0}" rx="112" ry="70" fill="none" stroke="#B8476B" stroke-width="3" stroke-dasharray="3 12" opacity=".5"/>
        <g id="drag-hint" pointer-events="none"><g class="swipeme" style="--dy:${BASE - 130 * S0 + 168}px;--dx:${-stems[0].home[0]}px"><g transform="translate(${stems[0].home[0]},-150)">${A.C(0, 0, 17, '#FFFFFF', 'opacity=".75" stroke="#B8476B" stroke-width="3"')}</g></g></g>`;
      const bottom = document.querySelector('#game .bar-b');
      let held = null;
      const show = () => {
        $('stems').innerHTML = stems.filter(s => s.in).map((s, i) => `<g data-stem="${stems.indexOf(s)}">${T.stem(s, i)}</g>`).join('');
        $('loose').innerHTML = stems.map((s, i) => s.in ? '' : `<g transform="translate(${s === held ? held.px : s.home[0]},${s === held ? held.py : s.home[1]}) scale(${S0 * .82})" data-stem="${i}">${A.L('M0,4 L0,32', '#7FB58A', 4)}${A.leaf(0, 30, 15, 50, '#9CCB9A', .34)}${s.kind === 'lavender' ? [0, 1, 2, 3, 4].map(k => A.E(-4, 10 - k * 7, 5.600 - k * .5, 4.2, '#C3A6E6') + A.E(4, 7 - k * 7, 5.600 - k * .5, 4.2, '#D6C0F0')).join('') : A.head(s.kind, s.color, 18, i)}</g>`).join('');
        $('zone').style.display = stems.every(s => s.in) ? 'none' : '';
        const all = stems.every(s => s.in);
        bottom.innerHTML = `<button class="btn" data-act="arranged" ${all ? '' : 'disabled'}>Done</button>`;
      };
      game.stems = stems;
      show();
      const local = p => [p[0] / S0, (p[1] - BASE) / S0];
      touch(p => {
        const [x, y] = local(p);
        // the nearest flower head under the finger
        let best = null, far = 1e9;
        for (const s of stems) { const d = s.in ? Math.hypot(x - s.x, y - s.y) * S0 : Math.hypot(p[0] - s.home[0], p[1] - s.home[1]); if (d < far) { far = d; best = s; } }
        if (far > 56) return;
        held = best; held.from = { in: best.in, x: best.x, y: best.y }; held.px = p[0]; held.py = p[1];
        stems.splice(stems.indexOf(held), 1); stems.push(held); // on top
        $('drag-hint').style.display = 'none'; play('tap'); show();
      }, p => {
        if (!held) return;
        const [x, y] = local(p); held.px = p[0]; held.py = p[1];
        held.in = Math.abs(x) < 78 && y > -190 && y < -46;
        if (held.in) { held.x = clamp(x, -52, 52); held.y = clamp(y, -158, -94); }
        show();
      }, (p, cancelled) => {
        if (!held) return;
        if (cancelled) Object.assign(held, held.from);
        if (held.in) play('plant');
        held = null; show();
      });
    },

    ribbon() {
      const vase = game.id === 'bouquet';
      pad().innerHTML = `${A.E(0, 206, 120, 14, '#6B4A4A', 'opacity=".12"')}<g transform="translate(0,204) scale(2.200)" id="bunch">${T.bunch(vase, game.design.stems)}</g>`;
      document.querySelector('#game .bar-b').innerHTML = `<div class="dyes ribbons">${T.RIBBONS.map((c, i) => `<button data-act="ribbon" data-v="${i}" style="background:${c}" aria-label="Ribbon ${i + 1}"></button>`).join('')}</div>`;
      game.tie = i => {
        if (game.locked) return;
        game.locked = true; game.design.ribbon = i; play('plant');
        $('bunch').innerHTML = T.bunch(vase, game.design.stems, i);
        shout('So pretty!'); cheer(); later(1200, next);
      };
    },
  };
  const mix2 = (a, b, t) => A.mix(a, b, t);
  ACT.stamp = id => { if (game) { game.pick(id); play('tap'); } };
  ACT.decorated = () => { if (game && !game.locked) { game.locked = true; cheer(); next(); } };
  ACT.arranged = () => { if (game && !game.locked && game.stems.every(s => s.in)) { game.design.stems = game.stems.map(s => ({ kind: s.kind, color: s.color, x: Math.round(s.x), y: Math.round(s.y) })); next(); } };
  ACT.ribbon = i => { if (game) game.tie(+i); };

  function finish(stars) {
    const design = game.design;
    close(); done(stars, design);
  }
  function done(stars, design) {
    const id = S.cooking.id;
    if (Object.keys(design).length) S.design[id] = design;
    const got = G.finishCook(S, stars);
    play('level'); save(); hud(); nav(); draw();
    sheet('result', { id, stars, v: got.v, up: stars > 2 });
  }
  SHEETS.result = ({ id, stars, v }) => {
    const who = Object.keys(G.NEIGHBORS).find(w => G.canGive(S, w) && S.friends[w].wish.want[id]);
    return [G.RECIPES[id].name, `<div class="result"><div class="shine"></div><div class="big">${T.thumb(id, S.design[id])}</div></div>
      <div class="stars" role="img" aria-label="${stars} of 3 stars">${[1, 2, 3].map(i => `<span class="${i <= stars ? 'got' : ''}" style="animation-delay:${i * .18}s"><svg viewBox="-12 -12 24 24">${A.P('M0,-11 L3,-3.500 11,-3 5,2.500 7,10 0,6 -7,10 -5,2.500 -11,-3 -3,-3.500Z', i <= stars ? '#FFD66B' : '#EFDDD0', `stroke="${i <= stars ? '#EDB640' : '#E3CDBB'}" stroke-width="1.4" stroke-linejoin="round"`)}</svg></span>`).join('')}</div>
      <p class="worth">${stars === 3 ? 'Wonderful!' : stars === 2 ? 'Yummy!' : 'Made with love.'} Worth ${price(v)}</p>
      <div class="acts">${who ? `<button class="btn plain" data-act="close">Keep it</button><button class="btn" data-act="talk" data-v="${who}">Give to ${G.NEIGHBORS[who].name}</button>` : '<button class="btn" data-act="close">Lovely</button>'}</div>`];
  };
  ACT.cook = id => begin(id);
  ACT.quick = id => {
    if (!G.startCook(S, id)) return;
    const flowers = S.cooking.taken.flatMap(x => G.CROPS[x.id] ? Array.from({ length: x.n }, () => ({ kind: G.kindOfCrop(x.id), color: G.CROPS[x.id].color || 'pink' })) : []);
    const design = T.SPOTS[id] ? { stems: T.SPOTS[id].map(([x, y], i) => ({ ...flowers[i], x, y })), ribbon: (S.design[id] || {}).ribbon || 0 } : {};
    done(G.QUICK_STARS, design);
  };
  // the Android back button leaves a recipe safely
  const back = UI.back;
  UI.back = () => { if (game) { ACT.quit(); return true; } return back ? back() : false; };
})();
