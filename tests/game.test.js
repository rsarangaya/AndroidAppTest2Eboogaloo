const { test } = require('node:test');
const assert = require('node:assert');
const G = require('../app/src/main/assets/game.js');
const T = G.CROPS.tulip.grow;
const near = (a, b, e = 0.01) => assert.ok(Math.abs(a - b) < e, `${a} is not near ${b}`);

test('a plant kept watered ripens on time at full price', () => {
  const p = G.newPlant('tulip', 0);
  for (let t = 0; t < T; t += T / 5) { p.water = 1; G.advance(p, t + T / 5); }
  assert.ok(G.isRipe(p)); assert.equal(p.health, 100); assert.equal(G.value(p), G.CROPS.tulip.sell);
});
test('a neglected plant is slower and worth less, but never dies', () => {
  const p = G.newPlant('tulip', 0);
  G.advance(p, T); assert.ok(!G.isRipe(p)); near(p.health, 50);
  G.advance(p, T * 100); assert.ok(G.isRipe(p)); assert.ok(p.health >= G.MIN_HEALTH);
  assert.ok(G.value(p) > 0 && G.value(p) < G.CROPS.tulip.sell);
});
test('watering brings health back', () => {
  const p = G.newPlant('tulip', 0); G.advance(p, T); const h = p.health;
  p.water = 1; G.advance(p, T * 1.3); assert.ok(p.health > h);
});
test('one long gap gives the same result as many small ticks', () => {
  const a = G.newPlant('tulip', 0), b = G.newPlant('tulip', 0); a.water = b.water = 1;
  G.advance(a, T * 0.9); for (let i = 1; i <= 900; i++) G.advance(b, T * i / 1000);
  near(a.grown / T, b.grown / T); near(a.health, b.health); near(a.water, b.water);
});
test('timeLeft matches the simulation', () => {
  const p = G.newPlant('rose', 0); p.water = 1; const t = G.timeLeft(p);
  const q = { ...p }; G.advance(q, t * 0.99); assert.ok(!G.isRipe(q)); G.advance(p, t + 1); assert.ok(G.isRipe(p));
});
test('turning the clock back is harmless', () => {
  const p = G.newPlant('tulip', 1000); G.advance(p, 0); assert.equal(p.grown, 0);
});
test('every crop is profitable and there is always a free seed', () => {
  for (const c of Object.values(G.CROPS)) assert.ok(c.sell > c.cost);
  assert.ok(Object.values(G.CROPS).some(c => c.cost === 0 && c.level === 1));
});
test('saves survive a round trip, missing fields and junk', () => {
  const s = G.newGame(); s.coins = 999; assert.deepEqual(G.loadGame(JSON.stringify(s)), s);
  assert.equal(G.loadGame('{"v":1,"coins":7}').animals.length, 1);
  assert.equal(G.loadGame('oops').coins, 150); assert.equal(G.loadGame(null).coins, 150);
});
test('older saves keep their garden, moved to the new screen once', () => {
  const old = '{"v":1,"coins":7,"yard":{"paint":2,"store":{},"items":[{"id":"pond","x":300,"y":400}]}}';
  const s = G.loadGame(old); assert.deepEqual(s.yard.items, [{ id: 'pond', x: 300, y: 500 }]); assert.equal(s.yard.paint, 2);
  assert.equal(G.loadGame(JSON.stringify(s)).yard.items[0].y, 500);
});
test('an older save with a chicken gets a hutch and one coop', () => {
  const s = G.loadGame('{"v":2,"animals":[{"kind":"bunny"},{"kind":"chicken"}]}');
  const count = (g, id) => g.field.items.filter(i => i.id === id).length;
  assert.equal(count(s, 'hutch'), 1); assert.equal(count(s, 'coop'), 1);
  assert.equal(count(G.loadGame(JSON.stringify(s)), 'coop'), 1); assert.equal(count(G.newGame(), 'coop'), 0);
});

test('a version 3 save keeps everything and gets no pile of level panels', () => {
  const old = { v: 3, name: 'A', farm: 'B', coins: 812, xp: 300, lastSeed: 'rose', open: 9,
    plots: [{ crop: 'pumpkin', grown: 5, water: 1, health: 90, at: 0 }, null, { crop: 'rose', grown: 0, water: 0, health: 100, at: 0 }],
    basket: { tulip: { n: 3, v: 96 } }, animals: [{ kind: 'bunny', name: 'Mo', hearts: 2, petAt: 0, fedAt: 5 }, { kind: 'cow', name: 'Bo', hearts: 0, petAt: 0, fedAt: 0 }],
    owned: ['sundress', 'gown', 'tiara'], look: { outfit: 'gown', hat: 'tiara' },
    room: { wall: 'daisies', floor: 'check', walls: ['stripes', 'daisies'], floors: ['oak', 'check'], store: { bear: 2 }, items: [{ id: 'bed', x: 1, y: 2 }] },
    field: { barn: 2, store: { tractor: 1 }, items: [{ id: 'hay', x: 3, y: 400 }] }, yard: { paint: 1, store: {}, items: [{ id: 'fountain', x: 9, y: 500 }] } };
  const s = G.loadGame(JSON.stringify(old));
  for (const k of ['coins', 'open', 'basket', 'animals', 'room', 'field', 'yard']) assert.deepEqual(s[k], old[k], k);
  assert.deepEqual(s.owned, [...old.owned, 'blazer']);
  assert.equal(s.look.outfit, 'gown'); assert.equal(s.look.hat, 'tiara');
  assert.deepEqual(s.plots.slice(0, 3), [old.plots[0], null, old.plots[2]]);
  // she was level 6 of the old ladder, a little way in
  assert.equal(G.levelOf(s.xp), 6); assert.equal(s.seen, 6); assert.deepEqual(s.orders, []);
  assert.equal(s.lastSeed, 'radish', 'roses moved to level 7');
  assert.deepEqual(G.loadGame(JSON.stringify(s)), s);
});
const OLD_LOOK = { skin: 1, hair: 'long', hairColor: 0, glasses: 'round', glassesColor: 0, outfit: 'sundress', outfitColor: 0, shoes: 'mary', shoesColor: 0, hat: 'bow', hatColor: 0 };
const NEW_LOOK = { skin: 2, hair: 'curtain', hairColor: 0, glasses: 'round', glassesColor: 5, jewelry: 'both', jewelryColor: 0, outfit: 'blazer', outfitColor: 9, shoes: 'mary', shoesColor: 0, hat: 'bow', hatColor: 0 };
const oldSave = look => JSON.stringify({ v: 4, coins: 77, xp: 30, look, owned: ['sundress', 'overalls', 'mary', 'bow', 'boots'], basket: { tulip: { n: 2, v: 44 } }, room: { wall: 'daisies', floor: 'oak', walls: ['stripes', 'daisies'], floors: ['oak'], store: { bear: 1 }, items: [{ id: 'bed', x: 1, y: 2 }] } });
test('a new game starts with the new character, who still owns the old clothes', () => {
  const s = G.newGame();
  assert.equal(s.v, 5); assert.deepEqual(s.look, NEW_LOOK);
  assert.deepEqual([...s.owned].sort(), ['blazer', 'bow', 'mary', 'overalls', 'sundress']);
});
test('the untouched old starting look becomes the new one', () => {
  assert.deepEqual(G.loadGame(oldSave(OLD_LOOK)).look, NEW_LOOK);
  for (const v of [1, 2, 3, 4]) assert.deepEqual(G.loadGame(`{"v":${v}}`).look, NEW_LOOK, `v${v}`);
});
test('a look changed in any way is left as it was, with no jewelry added', () => {
  const changes = { skin: 2, hair: 'bob', hairColor: 1, glasses: 'none', glassesColor: 1, outfit: 'overalls', outfitColor: 2, shoes: 'boots', shoesColor: 3, hat: 'none', hatColor: 4 };
  assert.deepEqual(Object.keys(changes), Object.keys(OLD_LOOK));
  for (const [k, v] of Object.entries(changes)) {
    const look = { ...OLD_LOOK, [k]: v };
    assert.deepEqual(G.loadGame(oldSave(look)).look, { ...look, jewelry: 'none', jewelryColor: 0 }, k);
  }
});
test('everyone gets the blazer once, and nothing else changes', () => {
  for (const look of [OLD_LOOK, { ...OLD_LOOK, hair: 'bob' }]) {
    const before = JSON.parse(oldSave(look)), s = G.loadGame(oldSave(look));
    assert.deepEqual(s.owned, [...before.owned, 'blazer']);
    for (const k of ['coins', 'xp', 'basket', 'room']) assert.deepEqual(s[k], before[k], k);
    const again = G.loadGame(JSON.stringify(s)); assert.deepEqual(again, s);
    assert.equal(again.owned.filter(id => id === 'blazer').length, 1);
  }
});
test('going back to the old look after the update sticks', () => {
  const s = G.newGame(); s.look = { ...OLD_LOOK, jewelry: 'none', jewelryColor: 0 };
  assert.deepEqual(G.loadGame(JSON.stringify(s)).look, s.look);
});

test('converted experience keeps the old level', () => {
  const old = [0, 12, 40, 90, 170, 280, 430, 620, 860, 1150];
  old.forEach((xp, i) => {
    for (const x of [xp, (old[i + 1] || 5000) - 1]) assert.equal(G.levelOf(G.loadGame(`{"v":3,"xp":${x}}`).xp), i + 1, `${x}`);
  });
});
test('passing a level pays for it once', () => {
  const s = G.newGame();
  assert.equal(G.gainXp(s, 19), 0); assert.equal(s.coins, 150);
  assert.equal(G.gainXp(s, 1), 1); assert.equal(s.coins, 200);
  assert.equal(G.gainXp(s, G.LEVELS[3]), 2); assert.equal(s.coins, 200 + 75 + 100); assert.equal(s.seen, 1);
});

// a repeatable stand-in for Math.random
const dice = (seed = 1) => () => (seed = seed * 48271 % 2147483647) / 2147483647;
test('orders only ask for what she can grow or her animals give, and pay a bonus', () => {
  const rng = dice();
  for (const xp of [0, 70, 1900]) for (const kinds of [['bunny'], ['bunny', 'chicken', 'cow']]) {
    const s = G.newGame(); s.xp = xp; s.animals = kinds.map(G.newAnimal);
    const gifts = kinds.map(k => G.ANIMALS[k].gift);
    for (let i = 0; i < 300; i++) {
      const o = G.makeOrder(s, rng); let full = 0;
      for (const [id, n] of Object.entries(o.want)) {
        assert.ok(n >= 1 && n <= 6);
        if (G.CROPS[id]) assert.ok(G.CROPS[id].level <= G.levelOf(xp), id); else assert.ok(gifts.includes(id), id);
        full += n * (G.CROPS[id] ? G.CROPS[id].sell : G.ANIMALS[kinds[gifts.indexOf(id)]].sell);
      }
      assert.equal(o.pay, Math.round(full * 1.6)); assert.ok(o.xp >= 1);
    }
  }
});
test('delivering takes the items, pays, and brings a new order later', () => {
  const s = G.newGame(), rng = dice(7);
  assert.ok(G.fillOrders(s, 0, rng)); assert.equal(s.orders.length, 3); assert.ok(!G.fillOrders(s, 0, rng));
  s.orders[0] = { want: { radish: 2, clover: 1 }, pay: 29, xp: 3 };
  assert.equal(G.deliver(s, 0, 1000), -1); assert.equal(s.coins, 150);
  for (let i = 0; i < 3; i++) G.addToBasket(s, 'radish', 2);
  G.addToBasket(s, 'clover', 14);
  assert.ok(G.canDeliver(s, s.orders[0])); assert.equal(G.deliver(s, 0, 1000), 0);
  assert.equal(s.coins, 179); assert.equal(s.xp, 3); assert.deepEqual(s.basket, { radish: { n: 1, v: 2 } });
  assert.deepEqual(s.orders[0], { at: 1000 + G.ORDER_WAIT }); assert.equal(G.deliver(s, 0, 2000), -1);
  G.fillOrders(s, G.ORDER_WAIT, rng); assert.ok(!s.orders[0].want);
  G.fillOrders(s, 1000 + G.ORDER_WAIT, rng); assert.ok(s.orders[0].want);
});
test('swapping is free and waits like a delivery, and a turned-back clock cannot strand it', () => {
  const s = G.newGame(); G.fillOrders(s, 0, dice(3));
  G.swapOrder(s, 1, 5000); assert.deepEqual(s.orders[1], { at: 5000 + G.ORDER_WAIT }); assert.equal(s.coins, 150);
  G.swapOrder(s, 1, 9000); assert.equal(s.orders[1].at, 5000 + G.ORDER_WAIT);
  s.orders[1].at = 1e12; G.fillOrders(s, 0); assert.equal(s.orders[1].at, G.ORDER_WAIT);
  assert.deepEqual(G.loadGame(JSON.stringify(s)).orders, s.orders);
  s.orders[0] = { want: { gone: 1 }, pay: 1, xp: 1 }; assert.equal(G.loadGame(JSON.stringify(s)).orders[0], null);
});
