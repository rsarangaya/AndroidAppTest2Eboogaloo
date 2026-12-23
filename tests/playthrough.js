// Scripted play sessions in a phone-sized browser. Needs Playwright, so CI does not run it.
// Usage: node tests/playthrough.js [folder for screenshots, outside the repo] [scenario names...]
// The scenarios are independent and run side by side; screenshots go to a temporary folder by default.
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require('playwright');

const APP = pathToFileURL(path.join(__dirname, '../app/src/main/assets/index.html')).href;
const Game = require('../app/src/main/assets/game.js');
const OUT = path.resolve(process.argv[2] || path.join(os.tmpdir(), 'ribbon-farm-shots'));
assert(!OUT.startsWith(path.resolve(__dirname, '..')), 'screenshots go outside the repo');
fs.mkdirSync(OUT, { recursive: true });
const newLook = Game.newGame().look;

async function session(b, name, { width = 412, height = 920 } = {}) {
  const c = await b.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, deviceScaleFactor: 1.5, timezoneId: 'UTC' });
  const p = await c.newPage(); p.setDefaultTimeout(8000);
  const errors = [];
  p.on('pageerror', e => errors.push(e.stack || e.message));
  p.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await p.clock.install({ time: new Date('2026-06-01T10:00:00Z') });
  await p.goto(APP); await p.evaluate(() => setInsets(36, 20));

  const run = ms => p.clock.runFor(ms);
  const snap = n => p.screenshot({ path: path.join(OUT, `${name}-${n}.png`) });
  const settle = () => p.evaluate(() => Promise.race([new Promise(r => setTimeout(r, 1500)),
    Promise.all(document.getAnimations().filter(a => ['up', 'fade', 'popin', 'pop', 'land', 'twirl'].includes(a.animationName)).map(a => a.finished.catch(() => 0)))]));
  const shot = async n => { await run(700); await p.waitForTimeout(450); await snap(n); };
  // freeze every CSS and script animation at `ms` after it began, for a picture of the middle of a move
  const frame = async (n, ms) => {
    await p.evaluate(ms => document.getAnimations().forEach(a => { if (a.effect.getComputedTiming().iterations !== Infinity) { a.pause(); a.currentTime = ms; } }), ms);
    await snap(n);
    await p.evaluate(() => document.getAnimations().forEach(a => a.play()));
  };
  const st = async () => { await run(500); return JSON.parse(await p.evaluate(() => localStorage.getItem('farm'))); };
  const count = sel => p.locator(sel).count();
  const text = sel => p.locator(sel).first().textContent();
  const sheetTitle = () => p.evaluate(() => { const h = document.querySelector('#sheet:not([hidden]) h2'); return h ? h.textContent : null; });
  const girl = () => p.evaluate(() => { const g = document.getElementById('girl'), next = g.nextElementSibling; return { cls: g.getAttribute('class'), at: g.style.transform, next: next && (next.id || next.dataset.plot || next.tagName) }; });

  const plotPoint = async i => { const r = await p.locator(`[data-plot="${i}"]`).boundingBox(); return [r.x + r.width / 2, r.y + r.height * .7]; };
  // the game ignores a click on a sheet for a moment after a tap on the scene, so wait it out
  const tapPlot = async i => { await p.touchscreen.tap(...await plotPoint(i)); await run(450); await p.waitForTimeout(380); };
  const act = async (a, v) => {
    await p.locator(`[data-act="${a}"]${v !== undefined ? `[data-v="${v}"]` : ''}`).last().click({ force: true });
    await run(450); await settle();
  };
  // a real finger on whatever is there, at the middle of an element
  const tap = async sel => {
    await p.waitForTimeout(380); await settle();
    const r = await p.locator(sel).first().boundingBox(); assert(r, `${sel} is on screen`);
    await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); await run(450); await settle();
  };
  const who = async w => { await p.locator(`.who[data-who="${w}"]`).click({ force: true }); await run(450); await settle(); };
  // press on one bed, drag across the others; `lift` false leaves the finger down
  const swipe = async (beds, lift = true) => {
    const pts = []; for (const i of beds) pts.push(await plotPoint(i));
    await p.evaluate(([pts, lift]) => {
      const fire = (t, q) => document.elementFromPoint(...q).dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 5, clientX: q[0], clientY: q[1] }));
      fire('pointerdown', pts[0]); pts.slice(1).forEach(q => fire('pointermove', q)); if (lift) fire('pointerup', pts[pts.length - 1]);
    }, [pts, lift]);
  };
  const lift = () => p.evaluate(() => document.getElementById('stage').dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 5 })));
  // swap in a prepared save and reload
  let injected = 0;
  const put = async s => {
    const key = 'put' + ++injected;
    await p.evaluate(() => window.dispatchEvent(new Event('pagehide')));
    await p.addInitScript(([v, key]) => { if (!sessionStorage.getItem(key)) { localStorage.setItem('farm', v); sessionStorage.setItem(key, 1); } }, [JSON.stringify(s), key]);
    await p.reload(); await p.evaluate(() => setInsets(36, 20)); await run(600);
  };
  const time = () => p.evaluate(() => Date.now());

  /* ---------- the little games, with a real pointer ---------- */
  // a point in the pad's own coordinates, on screen
  const pad = (x, y) => p.evaluate(([x, y]) => { const m = document.getElementById('pad').getScreenCTM(); return [x * m.a + m.e, y * m.d + m.f]; }, [x, y]);
  const step = () => text('#game .steps .on');
  const stir = async (pics) => {
    await p.mouse.move(...await pad(100, 0)); await p.mouse.down();
    for (let i = 1; i <= 40; i++) {
      await p.mouse.move(...await pad(100 * Math.cos(i * Math.PI / 6), 100 * Math.sin(i * Math.PI / 6)));
      if (i === 18 && pics) await snap(pics + '-stir-half');
      if (i === 39 && pics) await snap(pics + '-stir-done');
    }
    await p.mouse.up(); await run(1100);
  };
  // the dotted line is put at 0.7, and held exactly long enough
  // the clock is stopped meanwhile, so that a busy machine doesn't pour extra
  const fill = async (pics, ms = 2260) => {
    await p.mouse.move(...await pad(0, 0)); await p.clock.pauseAt(await time() + 500);
    await p.mouse.down(); await run(ms / 2);
    if (pics) await snap(pics + '-fill-pouring');
    await run(ms / 2); await p.mouse.up(); await run(100); await p.clock.resume();
  };
  const decorate = async pics => {
    for (const [x, y] of [[-60, -40], [0, -60], [55, -30], [-20, -20]]) await p.mouse.click(...await pad(x, y));
    await act('stamp', 'berry'); for (const [x, y] of [[20, -45], [-45, -70]]) await p.mouse.click(...await pad(x, y));
    assert.equal(await count('#deco-on > g'), 6, 'every tap leaves a topping');
    if (pics) await shot(pics + '-decorate');
    await act('decorated'); await run(300);
  };
  const arrange = async pics => {
    const n = await count('#loose [data-stem]');
    assert(await p.locator('[data-act="arranged"]').isDisabled(), 'not done with flowers waiting');
    if (pics) await shot(pics + '-arrange-start');
    for (let i = 0; i < n; i++) {
      const r = await p.locator('#loose [data-stem]').first().evaluate(e => { const m = e.getScreenCTM(); return [m.e, m.f]; });
      await p.mouse.move(...r); await p.mouse.down();
      await p.mouse.move(...await pad((i - (n - 1) / 2) * 55, -30), { steps: 4 });
      if (i === 1 && pics) await snap(pics + '-arrange-dragging');
      await p.mouse.up();
    }
    assert.equal(await count('#stems [data-stem]'), n, 'all the flowers are in');
    if (pics) await shot(pics + '-arrange-in');
    await act('arranged');
  };
  const ribbon = async pics => {
    if (pics) await shot(pics + '-ribbon');
    await act('ribbon', 2); if (pics) await snap(pics + '-ribbon-tied'); await run(1400);
  };
  const DO = { Stir: stir, Fill: async pics => { await fill(pics); await run(1300); }, Decorate: decorate, Arrange: arrange, Ribbon: ribbon };
  // plays through whatever steps the recipe on screen has, and returns their names
  const cookThrough = async pics => {
    const done = [];
    await p.evaluate(() => {});
    while (!(await p.locator('#game').isHidden())) { const n = await step(); done.push(n); assert(done.length <= 3, `stuck at ${done}`); await DO[n](pics); }
    await run(600); await settle();
    return done;
  };
  // the next begin() of a fill step draws its line with this
  const steady = () => p.evaluate(() => { window.realRandom = window.realRandom || Math.random; Math.random = () => .5; });
  const unsteady = () => p.evaluate(() => { if (window.realRandom) Math.random = window.realRandom; });

  return { p, c, errors, run, snap, settle, shot, frame, st, count, text, sheetTitle, girl, plotPoint, tapPlot, act, tap, who, swipe, lift, put, time, pad, step, stir, fill, decorate, arrange, ribbon, cookThrough, steady, unsteady };
}

// a save with the tutorial behind it, ready to be changed by a scenario
function settled(changes = {}) {
  const s = Game.newGame();
  Object.assign(s, { name: 'Robin', farm: 'Rose Farm', tut: false });
  s.friends.poppy.met = true;
  return Object.assign(s, changes);
}
const basket = items => Object.fromEntries(Object.entries(items).map(([id, n]) => [id, { n, v: n * Game.sellOf(id) }]));
async function start(t, name = 'Test') {
  const { p, act, run, count, sheetTitle, tap } = t;
  await run(600); await p.fill('#nm', name); await p.fill('#fm', 'Rose Farm'); await act('start'); await run(600);
  assert.equal(await sheetTitle(), 'Poppy');
}

const SCENARIOS = {};

/* ---------- a new player, doing only what the arrow says ---------- */
SCENARIOS.first = async t => {
  const { p, run, st, count, text, sheetTitle, act, tap, shot, snap, frame, stir, fill, step, steady, unsteady, settle } = t;
  await run(600); await shot('00-welcome'); await start(t);
  await shot('01-intro');
  let s = await st(); assert.equal(s.coins, 150); assert.equal(s.tut, true); assert.deepEqual(s.look, newLook); assert.equal(s.friends.poppy.met, false);
  for (let i = 0; i < 3; i++) await tap('#sheet .says');
  assert.equal(await sheetTitle(), null); await run(900);

  // what the arrow points at really is under it
  const follow = async (says, pic) => {
    await run(900); await settle();
    assert.equal(await p.locator('#tip').isHidden(), false, 'there is always a next step');
    const tip = await text('#tip'); assert(says.test(tip), `the tip says "${tip}", not ${says}`);
    if (pic) await shot(pic);
    if (await p.locator('#point').isHidden()) return tip;
    const q = await p.evaluate(() => { const a = document.getElementById('point'); return [parseFloat(a.style.left), parseFloat(a.style.top) + 6]; });
    const hit = await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y), h = e && e.closest('[data-plot],[data-act],[data-who],#mixer'); return h ? h.id || h.dataset.plot || h.dataset.who || h.dataset.v : null; }, q);
    assert(hit !== null, `nothing under the arrow for "${tip}"`);
    await p.waitForTimeout(380); await p.touchscreen.tap(...q); await run(700); await settle();
    return tip;
  };
  for (let i = 0; i < 3; i++) {
    await follow(/Plant 3 strawberries/, i ? null : '02-plant-tip');
    assert.equal(await sheetTitle(), 'Plant something'); assert.equal(await count('#sheet .nudge'), 1, 'strawberry glows');
    if (!i) await shot('03-seeds');
    await tap('#sheet .nudge'); if (await sheetTitle()) await act('close');
  }
  s = await st(); assert.equal(s.plots.filter(x => x && x.crop === 'strawberry').length, 3);
  // water whatever it points at, then wait
  for (let i = 0; i < 3; i++) if (/thirsty/.test(await text('#tip'))) await follow(/thirsty/, i ? null : '04-water-tip');
  await follow(/Growing! Ready in/, '05-growing');
  await p.clock.fastForward(3 * 60000); await run(1500);
  for (let i = 0; i < 3; i++) await follow(/pick them/, i ? null : '06-pick-tip');
  await run(2500);
  if (await sheetTitle()) await act('close');
  s = await st(); assert(s.basket.strawberry.n >= 3);
  await follow(/Go to the café/, '07-to-cafe');
  await run(900); await shot('08-cafe');
  await follow(/Tap the mixer/);
  assert.equal(await sheetTitle(), 'Recipes'); await shot('09-recipes');
  await steady(); await tap('#sheet .nudge');
  assert.equal(await step(), 'Stir'); await shot('10-stir');
  await stir('g');
  assert.equal(await step(), 'Fill'); await shot('11-fill'); await fill('g'); await snap('12-fill-perfect');
  assert.equal(await text('#game .shout'), 'Perfect!'); await run(1400); await unsteady();
  await run(600); assert.equal(await sheetTitle(), 'Strawberry jam'); await run(200); await frame('13-result-stars', 420); await shot('14-result');
  assert.equal(await count('.stars .got'), 3);
  await tap('#sheet [data-act="talk"]'); assert.equal(await sheetTitle(), 'Poppy'); await shot('15-give');
  await tap('#sheet [data-act="give"]'); await snap('16-thanks-coins'); await shot('17-thanks');
  s = await st(); assert.equal(s.friends.poppy.pts, 10 + 5, 'the gift and the chat'); assert.equal(s.coins > 200, true); assert.equal(s.basket.jam, undefined);
  await tap('#sheet [data-act="close"].btn');
  // her first heart
  await run(1500); assert.equal(await sheetTitle(), 'Poppy, heart 1'); await shot('18-scene');
  let lines = 0; while (await sheetTitle() === 'Poppy, heart 1') { await tap('#sheet .says'); assert(++lines <= 5); }
  assert.equal(await sheetTitle(), 'A present'); await shot('19-present');
  await tap('#sheet [data-act="wearGift"]'); await run(1500);
  s = await st(); assert.equal(s.tut, false); assert.equal(s.look.hat, 'clips'); assert(s.owned.includes('clips'));
  // then the level she reached on the way, once
  assert.match(await sheetTitle(), /^Level/); await shot('20-level'); await act('close'); await run(1500);
  assert.equal(await sheetTitle(), null); assert(await p.locator('#tip').isHidden(), 'the guide is finished');
  await shot('21-after');
  assert(await count('.who[data-who="waffles"]') === 1, 'Waffles has arrived');
  await t.who('waffles'); assert.equal(await sheetTitle(), 'Waffles'); await shot('22-waffles');
  await act('close'); await act('go', 'farm'); await run(900);
  assert.equal(await count('#wishes .wishtag'), 1, 'his wish shows on the farm'); await shot('23-farm-wishes');
};

// the same first day on a short phone
SCENARIOS.short = t => SCENARIOS.first(t);
SCENARIOS.short.size = { width: 380, height: 600 };

/* ---------- every recipe, leaving halfway, and making quickly ---------- */
SCENARIOS.kitchen = async t => {
  const { p, run, st, count, text, sheetTitle, act, put, shot, cookThrough, steady, step, stir } = t;
  const s0 = settled({ xp: Game.LEVELS[6], seen: 7, basket: basket({ strawberry: 12, tulip: 2, 'tulip.lilac': 2, 'tulip.yellow': 3, rose: 4, lavender: 2, carrot: 4, egg: 4, blueberry: 3, milk: 2 }), made: { jam: 3, posy: 3 } });
  s0.friends.waffles.seen = s0.friends.waffles.done = 4; s0.friends.poppy.seen = s0.friends.poppy.done = 3;
  s0.friends.poppy.pts = 80; s0.friends.waffles.pts = 140;
  s0.animals = ['bunny', 'chicken', 'cow'].map(Game.newAnimal);
  await put(s0); await act('go', 'cafe'); await shot('cafe');
  await act('sheet', 'recipes'); assert.equal(await count('.recipe'), 6); assert.equal(await count('.recipe.locked'), 0);
  assert.equal(await count('[data-act="quick"]'), 2, 'only what has been made three times'); await shot('recipes');

  // the close button and the back button both give the ingredients back
  const before = (await st()).basket;
  await act('cook', 'jam'); assert.equal((await st()).basket.strawberry.n, 9);
  await act('quit'); let s = await st(); assert.deepEqual(s.basket, before); assert.equal(s.cooking, null); assert(await p.locator('#game').isHidden());
  await act('sheet', 'recipes'); await act('cook', 'jam'); await stir(); assert.equal(await step(), 'Fill');
  assert.equal(await p.evaluate(() => goBack()), true); await run(300);
  s = await st(); assert.deepEqual(s.basket, before); assert.equal(s.cooking, null); assert(await p.locator('#game').isHidden());
  // closing the app halfway does too
  await act('sheet', 'recipes'); await act('cook', 'cake'); s = await st(); assert(s.cooking);
  await p.reload(); await p.evaluate(() => setInsets(36, 20)); await run(600);
  await p.evaluate(() => window.dispatchEvent(new Event('pagehide')));
  s = await st(); assert.deepEqual(s.basket, before); assert.equal(s.cooking, null);

  // a short pour asks for more
  await act('go', 'cafe'); await steady(); await act('sheet', 'recipes'); await act('cook', 'shake');
  await p.mouse.move(...await t.pad(0, 0)); await p.mouse.down(); await run(300); await p.mouse.up(); await run(200);
  assert.match(await text('#game .how'), /Hold a little longer/); await act('quit');

  const steps = { jam: 'Stir Fill', posy: 'Arrange Ribbon', cake: 'Stir Decorate', muffins: 'Fill Decorate', shake: 'Fill Stir', bouquet: 'Arrange Ribbon' };
  for (const [id, want] of Object.entries(steps)) {
    s = await st(); s.basket = JSON.parse(JSON.stringify(s0.basket)); s.made = {}; await put(s); await act('go', 'cafe');
    await steady(); await act('sheet', 'recipes'); await act('cook', id); await shot(id + '-first-step');
    assert.equal((await cookThrough(id)).join(' '), want, id);
    assert.equal(await sheetTitle(), Game.RECIPES[id].name); await shot(id + '-result');
    s = await st(); assert.equal(s.basket[id].n, 1); assert.equal(s.made[id], 1); assert.equal(s.cooking, null); assert.equal(await count('.stars .got'), 3);
    if (id === 'posy') {
      const used = Object.keys(s0.basket).filter(k => k.startsWith('tulip')).flatMap(k => Array(s0.basket[k].n - ((s.basket[k] || {}).n || 0)).fill(Game.CROPS[k].color || 'pink'));
      assert.deepEqual(s.design.posy.stems.map(x => x.color).sort(), used.sort(), 'the colors she used');
      assert.equal(used.length, 3);
    }
    assert.equal(await p.evaluate(() => goBack()), true); await run(500); assert.equal(await sheetTitle(), null);
  }

  // making it again quickly
  s = await st(); s.basket = JSON.parse(JSON.stringify(s0.basket)); s.made = { jam: 3, posy: 3 }; await put(s); await act('go', 'cafe');
  for (const id of ['jam', 'posy']) {
    await act('sheet', 'recipes'); await act('quick', id); assert.equal(await count('.stars .got'), 2);
    s = await st(); assert.equal(s.basket[id].n, 1); assert.equal(s.made[id], 4); await act('close');
  }
  await act('sheet', 'basket'); await shot('basket');
  const coins = (await st()).coins; await act('sell', 'jam'); s = await st(); assert(s.coins > coins); assert.equal(s.basket.jam, undefined);
};

/* ---------- wishes, swapping, hearts and presents ---------- */
SCENARIOS.neighbors = async t => {
  const { p, run, st, count, text, sheetTitle, act, tap, put, shot, who, settle } = t;
  const s0 = settled({ xp: Game.LEVELS[2], seen: 3, basket: basket({ carrot: 4, strawberry: 3 }) });
  s0.friends.poppy.seen = s0.friends.poppy.done = 1; s0.friends.poppy.pts = 30; s0.friends.poppy.wish = { want: { carrot: 2 } };
  s0.friends.waffles.done = 1; s0.friends.waffles.wish = { want: { strawberry: 3 } };
  await put(s0);
  assert.equal(await count('#wishes .wishtag'), 2); assert.equal(await count('.wishtag.ok'), 2); assert.equal(await count('#nav [data-v="cafe"] .dot.ready'), 1); await shot('tags');
  await t.tap('.wishtag'); await run(600); assert.equal(await count('.who'), 2); await shot('cafe');
  await who('waffles'); assert.equal(await sheetTitle(), 'Waffles'); await shot('talk-waffles');
  let s = await st(); assert.equal(s.friends.waffles.pts, 5, 'a chat'); const said = await text('.says');
  await act('close'); await who('waffles'); s = await st(); assert.equal(s.friends.waffles.pts, 5, 'once a day'); assert.notEqual(await text('.says'), said);

  // swapping costs nothing and waits eight minutes
  const coins = s.coins; await act('swapWish', 'waffles'); s = await st(); assert.equal(s.friends.waffles.wish, null); assert.equal(s.coins, coins);
  assert.match(await text('.wish.away'), /back with a new wish in/); await shot('swapped');
  await act('close'); assert.equal(await count('.who[data-who="waffles"]'), 0);
  await p.clock.fastForward(9 * 60000); await run(1500); assert.equal(await count('.who[data-who="waffles"]'), 1, 'back with a new wish');

  // giving takes it from the basket, and the second heart brings a present
  await who('poppy'); await shot('talk-poppy'); await act('give', 'poppy');
  s = await st(); assert.equal(s.basket.carrot.n, 2); assert(s.coins > coins); assert.equal(s.friends.poppy.pts, 30 + 5 + 10); assert.equal(s.friends.poppy.wish, null);
  await act('close'); await run(1500); assert.equal(await sheetTitle(), 'Poppy, heart 2'); await shot('scene');
  assert.equal(await p.evaluate(() => goBack()), true); await run(500); await settle();
  while (await sheetTitle() === 'Poppy, heart 2') await tap('#sheet .says');
  assert.equal(await sheetTitle(), 'A present'); await shot('present'); await act('next'); await run(1500);
  s = await st(); assert.equal(s.yard.store.cart, 1);

  // presents are placed from the tray, never bought
  if (await sheetTitle()) await act('close');
  await act('go', 'yard'); await act('edit'); assert.equal(await count('#tray [data-v="cart"] .price'), 0);
  assert.equal(await count('#tray [data-v="butterflies"]'), 0, 'not shown until earned');
  const c = (await st()).coins; await act('add', 'cart'); s = await st(); assert.equal(s.coins, c); assert.equal(s.yard.items.filter(i => i.id === 'cart').length, 1);
  assert.equal(await count('#tray [data-v="cart"] .price'), 0); await shot('yard-cart'); await act('done');
  await act('go', 'closet'); await act('ctab', 'hat'); assert.match(await text('.strip [data-v="bear"]'), /From Waffles/);
  await act('wear', 'bear'); assert.match(await text('.buybar'), /Waffles/); assert.equal(await count('.buybar [data-act="buyWear"]'), 0); await shot('closet-locked');

  // every heart for both of them, one after the other
  s = await st(); s.friends.poppy.pts = s.friends.waffles.pts = 295; s.friends.poppy.seen = 2; s.friends.waffles.seen = 0; await put(s);
  let scenes = 0, last = '';
  for (let i = 0; i < 90; i++) {
    await run(900); const title = await sheetTitle();
    if (!title) break;
    if (/heart \d/.test(title)) { if (title !== last) scenes++; last = title; await tap('#sheet .says'); } else if (title === 'A present') await act('next'); else await act('close');
  }
  assert.equal(scenes, 4 + 6); s = await st(); assert.equal(s.friends.poppy.seen, 6); assert.equal(s.friends.waffles.seen, 6);
  assert(['florist', 'sweater', 'fox', 'bear'].every(x => s.owned.includes(x))); assert.equal(s.yard.store.butterflies, 1); assert.equal(s.room.store.photoPoppy, 1);
  await act('go', 'closet'); await act('ctab', 'outfit'); await act('wear', 'florist'); await run(1500); await shot('florist');
};

/* ---------- a pair, a new color, the album ---------- */
SCENARIOS.flowers = async t => {
  const { p, run, st, count, text, sheetTitle, act, put, shot, snap, tapPlot, time, frame } = t;
  const s0 = settled({ xp: Game.LEVELS[6], seen: 7, coins: 900, open: 12, lastSeed: 'tulip' });
  await put(s0);
  await tapPlot(0); assert.equal(await sheetTitle(), 'Plant something');
  await act('flower', 'tulip'); assert.equal(await count('.swatches [data-act="seed"]'), 3, 'three colors from the start'); await shot('seeds');
  await act('seed', 'tulip');
  await tapPlot(1); await act('flower', 'tulip'); await act('seed', 'tulip.yellow');
  let s = await st(); assert.deepEqual(s.plots.slice(0, 2).map(x => x.crop), ['tulip', 'tulip.yellow']);
  await run(3000); assert.equal(await count('#pairs [data-pair]'), 1, 'a heart between the pair'); await shot('pair');
  // make the bloom certain: two tries have already failed
  s.tries = { 'tulip.peach': 2 }; s.plots.slice(0, 2).forEach(x => x.water = 1); await put(s);
  // it ripens while the game is closed
  await p.clock.fastForward(3 * 3600e3); await p.reload(); await p.evaluate(() => setInsets(36, 20)); await run(1500);
  s = await st(); const bloom = s.plots.findIndex(x => x && x.bloom); assert(bloom >= 0, 'a special bloom'); assert.equal(s.plots[bloom].crop, 'tulip.peach');
  await shot('bloom');
  await tapPlot(bloom); await run(300); await snap('harvest-bloom'); await run(2500);
  assert.equal(await sheetTitle(), 'New color!'); await frame('new-color-mid', 250); await shot('new-color');
  s = await st(); assert.deepEqual(s.found, ['tulip.peach']); assert.equal(s.room.store['vase.tulip.peach'], 1); assert(s.basket['tulip.peach']);
  await act('close'); await run(1200); s = await st(); assert.deepEqual(s.fresh, []);
  if (await sheetTitle()) await act('close');

  await act('sheet', 'album'); assert.equal(await count('[data-album] .spot, .spot'), 16); assert.equal(await count('.spot.got'), 7); await shot('album');
  assert.equal(await p.evaluate(() => goBack()), true); await run(400); assert.equal(await sheetTitle(), null);
  // the new color can be planted, and the empty beds can all take it
  const empty = (await st()).plots.findIndex(x => !x);
  await tapPlot(empty); await act('flower', 'tulip'); assert.equal(await count('.swatches [data-act="seed"]'), 4); await shot('seeds-peach');
  await act('seedAll'); s = await st(); assert(s.plots.every(Boolean));
  await act('go', 'yard'); await act('go', 'home'); await act('edit'); await act('add', 'vase.tulip.peach'); await run(1200); s = await st();
  assert(s.room.items.some(i => i.id === 'vase.tulip.peach')); await shot('vase'); await act('done');

  // the last color of a flower brings its prize
  s.found = ['tulip.peach', 'tulip.lilac', 'tulip.mint', 'tulip.berry']; const now = await time();
  s.plots = Array(12).fill(null); s.plots[5] = { crop: 'tulip.rainbow', was: 'mint', bloom: true, bred: true, grown: Game.CROPS.tulip.grow, water: 1, health: 100, at: now };
  await put(s); await act('go', 'farm'); await tapPlot(5); await run(2500);
  for (let i = 0; i < 4 && await sheetTitle() !== 'New color!'; i++) { await act('close'); await run(1200); }
  assert.equal(await sheetTitle(), 'New color!'); await shot('album-full');
  s = await st(); assert.equal(s.yard.store.crownarch, 1); assert.equal(Game.albumCount(s, 'tulip'), 8);
};

/* ---------- planting, watering, picking, animals, the shop and the closet ---------- */
SCENARIOS.farm = async t => {
  const { p, run, st, count, text, sheetTitle, act, tap, put, shot, frame, girl, plotPoint, tapPlot, swipe, lift, settle, time } = t;
  await start(t); for (let i = 0; i < 3; i++) await tap('#sheet .says');
  let s = await st(); s.tut = false; await put(s); await run(3000); await shot('02-farm-start');

  // walking to a bed
  await p.touchscreen.tap(...await plotPoint(2)); await run(80);
  let her = await girl(); assert(her.cls.includes('walk'), 'she walks to the bed');
  await run(700); her = await girl(); assert(!her.cls.includes('walk')); assert.equal(her.next, '0', 'she stands behind the first row');
  assert.equal(await sheetTitle(), 'Plant something'); assert(await count('#sheet .tile.locked') >= 6, 'later seeds are locked'); await shot('04-seeds');

  // planting
  await act('close'); await tapPlot(0); await run(600);
  await p.locator('[data-act="seed"][data-v="strawberry"]').click(); await run(450);
  her = await girl(); assert(her.cls.includes('plant'), 'planting pose'); assert(await count('#scene .bit .seed') > 0, 'seeds fall'); assert(await count('[data-plot="0"] .sprout') === 1);
  await frame('05-planting', 330);
  await run(1500); assert.equal(await count('#scene .bit'), 0, 'pieces are cleaned up'); assert(!(await girl()).cls.includes('plant'));
  s = await st(); assert.equal(s.plots[0].crop, 'strawberry'); assert.equal(s.coins, 146); assert.equal(s.plots[0].water, 0);
  await tapPlot(1); await act('seed', 'strawberry'); await tapPlot(2); await act('seedAll');
  s = await st(); assert.equal(s.plots.filter(Boolean).length, 6); assert.equal(s.coins, 126);
  await run(3600); assert.equal((await girl()).next, 'field', 'she goes back to the lane');

  // walking across the field to water
  await p.clock.fastForward(130000); await run(1500);
  await p.touchscreen.tap(...await plotPoint(3)); await run(80);
  assert((await girl()).cls.includes('walk')); await frame('03-walking', 170);
  await run(2500); await tapPlot(1);
  await run(300); her = await girl(); assert(her.cls.includes('water'), 'watering pose'); assert(await count('#scene .bit .drip') > 0, 'drops fall');
  assert(await p.evaluate(() => getComputedStyle(document.querySelector('#girl .can')).display !== 'none'), 'she holds a can');
  await frame('06-watering', 760);
  await run(1500); assert.equal(await count('#scene .bit'), 0);
  assert(await p.evaluate(() => getComputedStyle(document.querySelector('#girl .can')).display === 'none'));
  s = await st(); assert(s.plots[1].water > .9);
  await swipe([0, 2, 4, 5]); await run(2000);

  // swipe harvest: the level panel waits for the finger to lift
  await p.clock.fastForward(16 * 60000); await run(1500);
  s = await st(); s.xp = 14; await put(s);
  await swipe([0, 1, 2, 3, 4, 5], false); await run(100);
  assert((await girl()).cls.includes('walk') || (await girl()).cls.includes('harvest'));
  assert(await count('#fx .fly') > 0, 'crops fly to the café'); assert(await count('#fx > *, #scene .bit') <= 160 + 6, 'pieces are capped'); // the few extra are the +1 labels
  await frame('07-harvest-fly', 330);
  await run(500); await frame('08-harvest', 350);
  await run(2500); assert.equal(await sheetTitle(), null, 'no panel while the finger is down');
  await lift(); await run(1200); await settle();
  assert.equal(await sheetTitle(), 'Level 2'); assert(await count('.unlocks .tile') >= 3); assert((await text('.gift-coins')).includes('+50'));
  await p.waitForTimeout(900); await shot('09-level-up');
  s = await st(); assert.equal(s.basket.strawberry.n, 6); assert.equal(s.xp, 26); assert.equal(s.seen, 2); assert.equal(s.coins, 176);
  await act('close'); await run(1500); assert.equal(await sheetTitle(), null, 'one panel for one level');

  /* ---------- animals ---------- */
  await act('sheet', 'animals');
  const purse = (await st()).coins;
  assert(await count('.row.locked') >= 3); await shot('14-animals');
  await p.locator('[data-act="feed"][data-v="bunny"]').click(); await run(250);
  assert.equal(await count('.row[data-k="bunny"] .pic.munch'), 1); assert.equal(await count('[data-pet="bunny"] .live.munch'), 1); assert(await count('#fx .snack') === 1);
  await frame('15-feeding', 420);
  await run(2000); assert.equal(await count('.snack'), 0);
  s = await st(); assert(s.animals[0].fedAt); assert.equal(s.coins, purse - 4);
  await act('pet', 'bunny'); assert.equal(await count('[data-pet="bunny"] .live.squish'), 1); assert(await count('#scene .bit .love') > 0); await frame('16-petting', 200);
  await run(2000);
  await p.locator('[data-act="adopt"][data-v="chicken"]').click(); await run(60);
  assert.equal(await count('[data-pet="chicken"].walking'), 1, 'the chicken hops out of the barn'); await frame('17-adopt', 700);
  await act('close'); await run(2000);
  s = await st(); assert.equal(s.animals.length, 2); assert.equal(s.coins, purse - 4 - 150); assert(s.field.items.some(i => i.id === 'coop'));
  await act('sheet', 'animals'); await act('feed', 'chicken'); await act('close');

  // collecting a gift from the farm, and from the list
  await p.clock.fastForward(61 * 60000); await run(1500);
  const bun = await p.locator('[data-pet="bunny"] .live').boundingBox();
  await p.touchscreen.tap(bun.x + bun.width / 2, bun.y + bun.height * .7); await run(80);
  s = await st(); if (!s.basket.clover) { await act('sheet', 'animals'); await act('gift', 'bunny'); await act('close'); }
  s = await st(); assert.equal(s.basket.clover.n, 1);
  await run(1500); await act('sheet', 'animals'); await p.locator('[data-act="gift"][data-v="chicken"]').click(); await run(60);
  assert(await count('#fx .fly') > 0, 'the gift flies to the café'); await frame('18-gift', 300);
  await act('close'); s = await st(); assert.equal(s.basket.egg.n, 1);
  await run(1500); if (await sheetTitle()) await act('close');

  /* ---------- the shop: locked things, and buying one ---------- */
  s = await st(); s.coins = 100; await put(s);
  await act('edit');
  const locked = await count('#tray .tile.locked'); assert(locked >= 8, `${locked} locked things to look forward to`);
  const before = (await st()).coins;
  await p.locator('#tray .tile.locked').first().click({ force: true }); await run(200);
  assert((await text('#toast')).startsWith('Unlocks at level')); assert.equal((await st()).coins, before);
  await p.locator('#tray .strip').evaluate(e => { const t = e.querySelector('.tile.locked'); e.scrollLeft = t.offsetLeft - 220; });
  await shot('19-shop-locked');
  await p.locator('[data-act="add"][data-v="flowers"]').click({ force: true }); await run(150);
  assert.equal(await count('#scene .item .landed, #scene .item > .landed'), 1); await frame('20-placing', 250);
  await run(1500); s = await st(); assert.equal(s.coins, before - 20); assert.equal(s.field.items.filter(i => i.id === 'flowers').length, 1);
  await act('done');

  /* ---------- the closet ---------- */
  await act('go', 'closet');
  assert(await count('.strip .tile.locked') >= 4);
  await p.locator('[data-act="wear"][data-v="gown"]').click(); await run(100);
  assert.equal(await count('.doll .twirl'), 1); assert(await count('#fx .spark') > 0); await frame('21-twirl', 260);
  await run(1500); assert((await text('.buybar')).includes('Unlocks at level 12')); await shot('22-closet-locked');
  await act('ctab', 'shoes'); await p.locator('[data-act="wear"][data-v="boots"]').click(); await run(1500);
  s = await st(); s.coins = 200; await put(s); await act('go', 'closet'); await act('ctab', 'shoes'); await act('wear', 'boots');
  await act('buyWear'); s = await st(); assert(s.owned.includes('boots')); assert.equal(s.look.shoes, 'boots'); assert.equal(s.coins, 135);

  // jewelry: all free, and the tiles and colors work
  await act('ctab', 'jewelry');
  assert.equal(await count('.strip .tile'), 4); assert.equal(await count('.strip .tile.locked, .strip .price, .strip small'), 0); assert.equal(await count('.dyes button'), 3);
  const coins = (await st()).coins; await shot('22b-jewelry');
  for (const id of ['none', 'nose', 'necklace', 'both']) {
    await act('wear', id); s = await st(); assert.equal(s.look.jewelry, id); assert.equal(await count('.buybar'), 0);
  }
  await act('dye', 2); s = await st(); assert.equal(s.look.jewelryColor, 2); assert.equal(s.coins, coins);
  await act('ctab', 'hair'); assert.equal(await count('.strip .tile.locked, .strip small'), 0); await shot('22c-hair');
  await act('ctab', 'glasses'); await shot('22d-glasses');
  await act('ctab', 'outfit'); await act('wear', 'sundress'); await act('wear', 'blazer'); s = await st(); assert.equal(s.look.outfit, 'blazer'); assert.equal(s.coins, coins); await run(1500); await shot('22e-blazer');
  await act('go', 'farm');

};

/* ---------- a grown farm, and decorating everywhere ---------- */
SCENARIOS.grown = async t => {
  const { p, run, st, count, text, sheetTitle, act, put, shot, frame, girl, tapPlot, swipe, lift, time } = t;
  await put(settled({ name: 'Test' }));
  let s;
  /* ---------- a grown farm ---------- */
  s = await st(); s.coins = 20000; s.xp = Game.LEVELS[11]; s.seen = 12; s.open = 12;
  s.animals = ['bunny', 'chicken', 'cat', 'cow', 'sheep'].map((k, i) => ({ kind: k, name: k, hearts: i, petAt: 0, fedAt: k === 'cow' ? 1 : 0 }));
  const grownAt = await time();
  const crops = ['strawberry', 'tulip', 'carrot', 'blueberry', 'lavender', 'rose', 'pumpkin', 'rose', 'radish', 'tulip', 'carrot', 'strawberry'];
  s.plots = crops.map((k, i) => ({ crop: k, grown: i === 7 ? Game.CROPS.rose.grow * .4 : Game.CROPS[k].grow, water: i === 7 ? 0 : .4, health: i === 7 ? 35 : 100, at: grownAt }));
  s.field.items.push({ id: 'coop', x: 334, y: 456 }, { id: 'cherry', x: 24, y: 420 });
  s.yard.items.push({ id: 'pond', x: 310, y: 600 }, { id: 'bench', x: 320, y: 520 }, { id: 'lamppost', x: 28, y: 580 }, { id: 'arch', x: 180, y: 760 }, { id: 'topiary', x: 70, y: 690 }, { id: 'picnic', x: 320, y: 730 });
  await put(s); await shot('23-farm-full');

  // a swipe over all twelve beds, then she stands among the rows
  await swipe([0, 1, 2, 3]); await swipe([7, 6, 5, 4]); await swipe([8, 9, 10, 11], false);
  assert(await count('#fx .fly') >= 8, 'late beds still get their effect'); assert(await count('#fx > *:not(.up), #scene .bit') <= 160); await frame('24-swipe-all', 300);
  await lift(); await run(900);
  assert.equal((await girl()).next, '8', 'she stands behind the third row');
  await run(3600); assert.equal((await girl()).next, 'field');
  s = await st(); assert.equal(s.plots.filter(Boolean).length, 1);
  // she never blocks a tap: tap the bed right where she stands
  await tapPlot(5); await run(800);
  const at = await p.evaluate(() => { const r = document.querySelector('#girl .turn').getBoundingClientRect(); return [r.left + r.width / 2, r.bottom - 14]; });
  assert(await p.evaluate(q => !document.elementFromPoint(...q).closest('#girl'), at));
  await act('close');

  await act('edit');
  for (const [id, x, y] of [['scarecrow', 40, 536], ['tractor', 150, 470], ['sign', 110, 536], ['sunflowers', 378, 400], ['beehive', 300, 392], ['crate', 290, 536], ['peach', 30, 470]]) {
    await act('add', id); await run(800); s = await st(); const n = s.field.items.length - 1;
    const q = await p.evaluate(([n, x, y]) => { const m = document.getElementById('scene').getScreenCTM(), i = JSON.parse(localStorage.farm).field.items[n]; return [i.x * m.a + m.e, (i.y - 12) * m.d + m.f, x * m.a + m.e, (y - 12) * m.d + m.f]; }, [n, x, y]);
    await p.mouse.move(q[0], q[1]); await p.mouse.down(); await p.mouse.move(q[2], q[3], { steps: 3 }); await p.mouse.up();
    s = await st(); const i = s.field.items[n]; assert(Math.abs(i.x - x) <= 3 && Math.abs(i.y - y) <= 3, `${id} landed at ${i.x},${i.y}`);
  }
  await shot('25-farm-edit'); await act('ttab', '1'); await act('barn', '4'); await shot('26-barn'); await act('done'); await run(1500); await shot('27-farm-done');

  await act('go', 'yard'); await shot('28-yard'); await act('edit'); await shot('29-yard-edit');
  const r = await p.locator('.item[data-i="0"]').boundingBox();
  await p.mouse.move(r.x + r.width / 2, r.y + r.height * .4); await p.mouse.down(); await p.mouse.move(r.x - 60, r.y + r.height * .4 + 90, { steps: 4 }); await p.mouse.up();
  await act('stow'); s = await st(); assert.equal(s.yard.store.cherry, 1); await act('add', 'cherry'); s = await st(); assert.equal(s.yard.store.cherry, undefined); await act('done');
  await act('go', 'home'); await shot('30-home'); await act('edit'); for (const i of ['vanity', 'lights', 'bear']) await act('add', i);
  await run(1500); await shot('31-home-edit'); await act('ttab', '1'); await act('wall', 'daisies'); await shot('32-walls'); await act('done');
  await act('go', 'closet'); await act('wear', 'coquette'); await run(1500); await shot('33-closet'); await act('buyWear'); await act('ctab', 'hat'); await act('wear', 'crown'); await run(1500); await shot('34-hats');
  s = await st(); assert(s.owned.includes('coquette')); assert.equal(s.look.hat, 'bow');
  assert.equal(await p.evaluate(() => goBack()), true); await run(400); assert.equal(await p.evaluate(() => goBack()), false);

};

/* ---------- old saves, night, a short screen and reduced motion ---------- */
SCENARIOS.old = async t => {
  const { p, run, st, count, sheetTitle, act, put, shot, who, tapPlot, time } = t;
  // a version 5 save, as the last release wrote it
  const now = await time();
  await put({ v: 5, name: 'Test', farm: 'Old Farm', coins: 812, xp: 1200, seen: 7, open: 9, lastSeed: 'rose', sound: true,
    plots: [{ crop: 'strawberry', grown: 150000, water: .5, health: 100, at: now }, { crop: 'rose', grown: 3600000, water: 1, health: 100, at: now }, null, null, null, null, null, null, null],
    basket: { tulip: { n: 3, v: 66 } }, orders: [{ want: { tulip: 2 }, pay: 70, xp: 4 }], animals: [{ kind: 'bunny', name: 'Mo', hearts: 2, petAt: 0, fedAt: 0 }],
    owned: ['mary', 'bow', 'none', 'blazer', 'sundress', 'overalls', 'gown'], field: { barn: 2, store: { hay: 1 }, items: [] } });
  await run(3000); assert.equal(await sheetTitle(), null, 'no flood of panels'); let s = await st();
  assert.equal(s.coins, 812); assert.deepEqual(s.basket, { tulip: { n: 3, v: 66 } }); assert.equal(s.open, 9); assert.equal(s.seen, 7); assert(s.owned.includes('gown')); assert.equal(s.field.store.hay, 1);
  assert.equal(s.orders, undefined); assert(Game.progress(s.plots[0]) > .49 && Game.progress(s.plots[0]) < .6);
  await shot('v5-farm'); await act('go', 'cafe'); await run(900); assert.equal(await sheetTitle(), 'Poppy', 'she says hello'); await shot('v5-hello');
  for (let i = 0; i < 3; i++) await t.tap('#sheet .says'); await run(900); assert.equal(await sheetTitle(), null);
  s = await st(); assert.equal(s.tut, false); assert(await p.locator('#tip').isHidden(), 'no guide for someone who knows the farm');
  await act('go', 'farm');

  /* ---------- an old save, night time, a short screen and reduced motion ---------- */
  await put({ v: 3, name: 'Test', farm: 'Old Farm', coins: 40, xp: 900, lastSeed: 'pumpkin', animals: [{ kind: 'bunny', name: 'Mochi', hearts: 0, petAt: 0, fedAt: 0 }] });
  await run(3000); assert.equal(await sheetTitle(), null, 'no flood of panels'); s = await st(); assert.equal(s.coins, 40); assert.equal(s.seen, 9);
  assert.deepEqual(s.look, newLook, 'nobody had changed this look'); assert(s.owned.includes('blazer'));

  // a level reached while a sheet is open waits for it to close
  s.xp = Game.LEVELS[9] - 1; s.tut = false; s.friends.poppy.met = true; s.friends.poppy.done = s.friends.poppy.seen = 1; s.friends.poppy.pts = 10; s.friends.poppy.wish = { want: { radish: 1 } }; s.basket = { radish: { n: 1, v: 2 } }; await put(s);
  await act('go', 'cafe'); await who('poppy'); await act('give', 'poppy'); await run(2500); assert.equal(await sheetTitle(), 'Poppy');
  await act('close'); await run(1200); assert.equal(await sheetTitle(), 'Level 10');
  await act('close'); await run(1200); s = await st(); assert.equal(s.coins, 40 + 3 + 250); await act('go', 'farm');
  await p.clock.setFixedTime(new Date('2026-06-02T22:00:00Z')); await p.reload(); await p.evaluate(() => setInsets(36, 20)); await p.waitForTimeout(2500); await shot('35-night');
  await act('go', 'yard'); await p.waitForTimeout(1500); await shot('36-night-yard'); await act('go', 'farm');
  await p.setViewportSize({ width: 380, height: 600 }); await p.waitForTimeout(400); await shot('37-short');
  await p.setViewportSize({ width: 412, height: 920 }); await p.emulateMedia({ reducedMotion: 'reduce' }); await p.reload(); await p.evaluate(() => setInsets(36, 20)); await run(600);
  await tapPlot(0); await act('seed', 'radish');
  assert.equal(await count('#scene .bit'), 0); assert.equal(await count('#fx .fly'), 0); s = await st(); assert.equal(s.plots[0].crop, 'radish');

};

(async () => {
  const b = await chromium.launch();
  const names = process.argv.length > 3 ? process.argv.slice(3) : Object.keys(SCENARIOS);
  const failed = (await Promise.all(names.map(async name => {
    const began = Date.now();
    let t;
    try {
      t = await session(b, name, SCENARIOS[name].size);
      await SCENARIOS[name](t);
      assert.deepEqual(t.errors, [], 'page errors');
      console.log(`ok ${name} (${Math.round((Date.now() - began) / 1000)}s)`);
    } catch (e) {
      console.log(`FAILED ${name}`, e, t ? t.errors : '');
      if (t) await t.snap('FAILED').catch(() => 0);
      return name;
    } finally { if (t) await t.c.close(); }
  }))).filter(Boolean);
  await b.close(); console.log(failed.length ? `failed: ${failed.join(', ')}` : `all ok, screenshots in ${OUT}`);
  process.exit(failed.length ? 1 : 0);
})();
