// A scripted play session in a phone-sized browser. Needs Playwright, so CI does not run it.
// Usage: node tests/playthrough.js <folder for screenshots, outside the repo>
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require('playwright');

const APP = pathToFileURL(path.join(__dirname, '../app/src/main/assets/index.html')).href;
const Game = require('../app/src/main/assets/game.js');
if (!process.argv[2]) { console.log('Usage: node tests/playthrough.js <screenshot folder>'); process.exit(2); }
const OUT = path.resolve(process.argv[2]);
assert(!OUT.startsWith(path.resolve(__dirname, '..')), 'screenshots go outside the repo');
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 412, height: 920 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, timezoneId: 'UTC' });
  const p = await c.newPage(); p.setDefaultTimeout(8000);
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  p.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await p.clock.install({ time: new Date('2026-06-01T10:00:00Z') });
  await p.goto(APP);

  const run = ms => p.clock.runFor(ms);
  const snap = n => p.screenshot({ path: path.join(OUT, n + '.png') });
  const settle = () => p.evaluate(() => Promise.all(document.getAnimations().filter(a => ['up', 'fade', 'popin', 'pop', 'land', 'twirl'].includes(a.animationName)).map(a => a.finished)));
  const shot = async n => { await settle(); await p.waitForTimeout(350); await snap(n); };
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
  const tapPlot = async i => { await p.touchscreen.tap(...await plotPoint(i)); await run(200); await p.waitForTimeout(380); };
  const act = async (a, v) => {
    await p.locator(`[data-act="${a}"]${v !== undefined ? `[data-v="${v}"]` : ''}`).last().click({ force: true });
    await run(200); await settle();
  };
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

  /* ---------- a new game ---------- */
  await p.evaluate(() => setInsets(36, 20)); await run(600); await shot('01-welcome');
  await p.fill('#nm', 'Test'); await p.fill('#fm', 'Rose Farm'); await act('start');
  let s = await st();
  assert.equal(s.coins, 150); assert.equal(s.seen, 1); assert.equal(s.orders.filter(o => o.want).length, 3);
  const newLook = Game.newGame().look; assert.deepEqual(s.look, newLook); assert.equal(s.look.hair, 'curtain');
  await run(3000); await shot('02-farm-start');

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
  assert(await count('#fx .fly') > 0, 'crops fly to the market'); assert(await count('#fx > *, #scene .bit') <= 160 + 6, 'pieces are capped'); // the few extra are the +1 labels
  await frame('07-harvest-fly', 330);
  await run(500); await frame('08-harvest', 350);
  await run(2500); assert.equal(await sheetTitle(), null, 'no panel while the finger is down');
  await lift(); await run(1200); await settle();
  assert.equal(await sheetTitle(), 'Level 2'); assert(await count('.unlocks .tile') >= 3); assert((await text('.gift-coins')).includes('+50'));
  await p.waitForTimeout(900); await shot('09-level-up');
  s = await st(); assert.equal(s.basket.strawberry.n, 6); assert.equal(s.xp, 26); assert.equal(s.seen, 2); assert.equal(s.coins, 176);
  await act('close'); await run(1500); assert.equal(await sheetTitle(), null, 'one panel for one level');

  /* ---------- orders ---------- */
  s = await st();
  s.orders = [{ want: { strawberry: 4 }, pay: 64, xp: 4 }, { want: { radish: 3, clover: 1 }, pay: 32, xp: 3 }, { want: { tulip: 2 }, pay: 70, xp: 4 }];
  await put(s);
  assert.equal(await count('#nav [data-v="market"] .dot.ready'), 1, 'dot for an order that is ready');
  await shot('10-order-dot');
  await act('sheet', 'market'); await run(500);
  assert.equal(await count('.order'), 3); assert.equal(await count('[data-act="deliver"]:not([disabled])'), 1); await shot('11-orders');
  await p.locator('[data-act="deliver"][data-v="0"]').click(); await run(60);
  assert(await count('#fx .fly') > 0, 'coins fly'); await frame('12-coins', 300);
  s = await st(); assert.equal(s.coins, 240); assert.equal(s.basket.strawberry.n, 2); assert(!s.orders[0].want);
  await run(1500); assert.equal(await text('#coins'), '240', 'the counter catches up');
  await act('swap', 1); s = await st(); assert(!s.orders[1].want); assert.equal(s.coins, 240);
  assert.equal(await count('.order.wait'), 2); assert((await text('.order.wait')).includes('min')); await shot('13-orders-waiting');
  assert.equal(await count('#nav [data-v="market"] .dot.ready'), 0);
  await p.clock.fastForward(21 * 60000); await run(1500);
  assert.equal(await count('.order.wait'), 0, 'new orders arrive while the market is open');
  const rest = (await st()).basket.strawberry.v;
  await act('sellAll'); await run(1500); s = await st(); assert.deepEqual(s.basket, {}); assert.equal(s.coins, 240 + rest);

  /* ---------- animals ---------- */
  await act('sheet', 'animals');
  assert(await count('.row.locked') >= 3); await shot('14-animals');
  await p.locator('[data-act="feed"][data-v="bunny"]').click(); await run(250);
  assert.equal(await count('.row[data-k="bunny"] .pic.munch'), 1); assert.equal(await count('[data-pet="bunny"] .live.munch'), 1); assert(await count('#fx .snack') === 1);
  await frame('15-feeding', 420);
  await run(2000); assert.equal(await count('.snack'), 0);
  s = await st(); assert(s.animals[0].fedAt); assert.equal(s.coins, 236 + rest);
  await act('pet', 'bunny'); assert.equal(await count('[data-pet="bunny"] .live.squish'), 1); assert(await count('#scene .bit .love') > 0); await frame('16-petting', 200);
  await run(2000);
  await p.locator('[data-act="adopt"][data-v="chicken"]').click(); await run(60);
  assert.equal(await count('[data-pet="chicken"].walking'), 1, 'the chicken hops out of the barn'); await frame('17-adopt', 700);
  await act('close'); await run(2000);
  s = await st(); assert.equal(s.animals.length, 2); assert.equal(s.coins, 86 + rest); assert(s.field.items.some(i => i.id === 'coop'));
  await act('sheet', 'animals'); await act('feed', 'chicken'); await act('close');

  // collecting a gift from the farm, and from the list
  await p.clock.fastForward(61 * 60000); await run(1500);
  const bun = await p.locator('[data-pet="bunny"] .live').boundingBox();
  await p.touchscreen.tap(bun.x + bun.width / 2, bun.y + bun.height * .7); await run(80);
  s = await st(); if (!s.basket.clover) { await act('sheet', 'animals'); await act('gift', 'bunny'); await act('close'); }
  s = await st(); assert.equal(s.basket.clover.n, 1);
  await run(1500); await act('sheet', 'animals'); await p.locator('[data-act="gift"][data-v="chicken"]').click(); await run(60);
  assert(await count('#fx .fly') > 0, 'the gift flies to the market'); await frame('18-gift', 300);
  await act('close'); s = await st(); assert.equal(s.basket.egg.n, 1);
  await run(1500); if (await sheetTitle()) await act('close');

  /* ---------- the shop: locked things, and buying one ---------- */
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

  /* ---------- a grown farm ---------- */
  s = await st(); s.coins = 20000; s.xp = 12000; s.seen = 12; s.open = 12;
  s.animals = ['bunny', 'chicken', 'cat', 'cow', 'sheep'].map((k, i) => ({ kind: k, name: k, hearts: i, petAt: 0, fedAt: k === 'cow' ? 1 : 0 }));
  let t = await time();
  const crops = ['strawberry', 'tulip', 'carrot', 'blueberry', 'lavender', 'rose', 'pumpkin', 'rose', 'radish', 'tulip', 'carrot', 'strawberry'];
  s.plots = crops.map((k, i) => ({ crop: k, grown: i === 7 ? Game.CROPS.rose.grow * .4 : Game.CROPS[k].grow, water: i === 7 ? 0 : .4, health: i === 7 ? 35 : 100, at: t }));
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
  assert.equal(await p.evaluate(() => goBack()), true); assert.equal(await p.evaluate(() => goBack()), false);

  /* ---------- an old save, night time, a short screen and reduced motion ---------- */
  await put({ v: 3, name: 'Test', farm: 'Old Farm', coins: 40, xp: 900, lastSeed: 'pumpkin', animals: [{ kind: 'bunny', name: 'Mochi', hearts: 0, petAt: 0, fedAt: 0 }] });
  await run(3000); assert.equal(await sheetTitle(), null, 'no flood of panels'); s = await st(); assert.equal(s.coins, 40); assert.equal(s.seen, 9);
  assert.deepEqual(s.look, newLook, 'nobody had changed this look'); assert(s.owned.includes('blazer'));

  // a level reached while a sheet is open waits for it to close
  s.xp = Game.LEVELS[9] - 1; s.basket = { radish: { n: 1, v: 2 } }; s.orders = [{ want: { radish: 1 }, pay: 5, xp: 2 }]; await put(s);
  await act('sheet', 'market'); await act('deliver', 0); await run(2500); assert.equal(await sheetTitle(), 'Market');
  await act('close'); await run(1200); assert.equal(await sheetTitle(), 'Level 10');
  await act('close'); await run(1200); s = await st(); assert.equal(s.coins, 40 + 5 + 250);
  await p.clock.setFixedTime(new Date('2026-06-02T22:00:00Z')); await p.reload(); await p.evaluate(() => setInsets(36, 20)); await p.waitForTimeout(2500); await shot('35-night');
  await act('go', 'yard'); await p.waitForTimeout(1500); await shot('36-night-yard'); await act('go', 'farm');
  await p.setViewportSize({ width: 380, height: 600 }); await p.waitForTimeout(400); await shot('37-short');
  await p.setViewportSize({ width: 412, height: 920 }); await p.emulateMedia({ reducedMotion: 'reduce' }); await p.reload(); await p.evaluate(() => setInsets(36, 20)); await run(600);
  await tapPlot(0); await act('seed', 'radish');
  assert.equal(await count('#scene .bit'), 0); assert.equal(await count('#fx .fly'), 0); s = await st(); assert.equal(s.plots[0].crop, 'radish');

  assert.deepEqual(errors, [], 'page errors');
  await b.close(); console.log('ok');
})().catch(e => { console.log(e); process.exit(1); });
