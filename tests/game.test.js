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
  assert.equal(G.loadGame('oops').coins, 60); assert.equal(G.loadGame(null).coins, 60);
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
