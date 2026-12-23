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
  assert.deepEqual(s.plots.slice(0, 3).map(p => p && p.crop), ['pumpkin', null, 'rose']);
  // she was level 6 of the old ladder, a little way in
  assert.equal(G.levelOf(s.xp), 6); assert.equal(s.seen, 6); assert.equal(s.orders, undefined);
  assert.equal(s.lastSeed, 'radish', 'roses moved to level 7');
  assert.deepEqual(G.loadGame(JSON.stringify(s)), s);
});
const OLD_LOOK = { skin: 1, hair: 'long', hairColor: 0, glasses: 'round', glassesColor: 0, outfit: 'sundress', outfitColor: 0, shoes: 'mary', shoesColor: 0, hat: 'bow', hatColor: 0 };
const NEW_LOOK = { skin: 2, hair: 'curtain', hairColor: 0, glasses: 'round', glassesColor: 5, jewelry: 'both', jewelryColor: 0, outfit: 'blazer', outfitColor: 9, shoes: 'mary', shoesColor: 0, hat: 'bow', hatColor: 0 };
const oldSave = look => JSON.stringify({ v: 4, coins: 77, xp: 30, look, owned: ['sundress', 'overalls', 'mary', 'bow', 'boots'], basket: { tulip: { n: 2, v: 44 } }, room: { wall: 'daisies', floor: 'oak', walls: ['stripes', 'daisies'], floors: ['oak'], store: { bear: 1 }, items: [{ id: 'bed', x: 1, y: 2 }] } });
test('a new game starts with the new character, who still owns the old clothes', () => {
  const s = G.newGame();
  assert.equal(s.v, 7); assert.deepEqual(s.look, NEW_LOOK);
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
const stock = (s, items, v = 10) => { for (const [id, n] of Object.entries(items)) for (let i = 0; i < n; i++) G.addToBasket(s, id, typeof v === 'number' ? v : v[id]); };
const DAY = 24 * G.HOUR;

/* ---------- version 6 ---------- */
const v5 = () => ({ v: 5, name: 'A', farm: 'B', coins: 812, xp: 1200, seen: 7, open: 9, lastSeed: 'rose',
  plots: [{ crop: 'strawberry', grown: 2.5 * G.MIN, water: .5, health: 90, at: 0 }, { crop: 'rose', grown: 1 * G.HOUR, water: 1, health: 100, at: 0 }, { crop: 'tulip', grown: 15 * G.MIN, water: 0, health: 70, at: 0 }, null, { crop: 'pumpkin', grown: 5, water: 0, health: 100, at: 0 }],
  basket: { tulip: { n: 3, v: 96 }, egg: { n: 1, v: 12 } }, orders: [{ want: { tulip: 2 }, pay: 70, xp: 4 }, { at: 5 }],
  animals: [{ kind: 'bunny', name: 'Mo', hearts: 2, petAt: 0, fedAt: 5 }, { kind: 'cow', name: 'Bo', hearts: 0, petAt: 0, fedAt: 0 }],
  owned: ['sundress', 'blazer', 'gown'], look: { outfit: 'gown' },
  room: { wall: 'stripes', floor: 'oak', walls: ['stripes'], floors: ['oak'], store: { bear: 2 }, items: [{ id: 'bed', x: 1, y: 2 }] },
  field: { barn: 2, store: { tractor: 1 }, items: [{ id: 'hay', x: 3, y: 400 }] }, yard: { paint: 1, store: {}, items: [{ id: 'fountain', x: 9, y: 500 }] } });
test('a version 5 save keeps everything, scales what is growing and drops orders', () => {
  const old = v5(), s = G.loadGame(JSON.stringify(old));
  for (const k of ['name', 'farm', 'coins', 'seen', 'open', 'lastSeed', 'basket', 'animals', 'owned', 'room', 'field', 'yard']) assert.deepEqual(s[k], old[k], k);
  assert.equal(s.v, 7); assert.equal(s.orders, undefined); assert.equal(G.levelOf(s.xp), 7); assert.ok(s.xp >= G.LEVELS[6] && s.xp < G.LEVELS[7]);
  // as far along as before under the new grow times
  s.plots.slice(0, 5).forEach((p, i) => {
    if (!old.plots[i]) return assert.equal(p, null);
    const o = old.plots[i];
    near(G.progress(p), o.grown / (G.OLD_GROW[o.crop] * G.MIN), 1e-9);
    assert.equal(p.health, o.health); assert.equal(p.water, o.water);
  });
  assert.ok(G.isRipe(s.plots[2]));
  assert.deepEqual(G.loadGame(JSON.stringify(s)), s, 'loading again changes nothing');
});
test('existing players meet the neighbors fresh, with nothing queued', () => {
  const s = G.loadGame(JSON.stringify(v5()));
  for (const who of ['poppy', 'waffles']) { assert.equal(s.friends[who].pts, 0); assert.equal(s.friends[who].met, false); assert.ok(!G.heartDue(s, who)); }
  assert.equal(s.tut, false); assert.equal(G.newGame().tut, true); assert.deepEqual(s.fresh, []); assert.deepEqual(s.found, []); assert.equal(s.seen, G.levelOf(s.xp));
  G.visit(s, 1000); assert.deepEqual(s.friends.poppy.wish, { want: { jam: 1 } }); assert.equal(s.friends.waffles.wish, null);
});
test('closing in the middle of cooking gives the ingredients back', () => {
  const s = G.newGame(); stock(s, { strawberry: 4 });
  G.startCook(s, 'jam'); assert.equal(G.count(s, 'strawberry'), 1);
  const back = G.loadGame(JSON.stringify(s)); assert.equal(back.cooking, null); assert.deepEqual(back.basket, { strawberry: { n: 4, v: 40 } });
});

/* ---------- the café ---------- */
test('the new grow times', () => {
  const min = { radish: 1, strawberry: 3, tulip: 10, carrot: 20, blueberry: 40, lavender: 90, rose: 180, pumpkin: 480 };
  for (const [id, m] of Object.entries(min)) assert.equal(G.CROPS[id].grow, m * G.MIN, id);
  assert.deepEqual([G.ANIMALS.cow.level, G.ANIMALS.cow.price], [5, 450]);
});
test('one watering nearly covers a plant and two always do', () => {
  const p = G.newPlant('tulip', 0); p.water = 1; G.advance(p, T); near(G.progress(p), .85);
  p.water = 1; G.advance(p, T * 1.16); assert.ok(G.isRipe(p));
});
test('recipes need their ingredients and sell for about 1.8 times them', () => {
  const needs = { jam: { strawberry: 3 }, posy: { tulip: 3 }, cake: { carrot: 2, egg: 1 }, muffins: { blueberry: 3, egg: 1 }, shake: { strawberry: 3, milk: 1 }, bouquet: { rose: 2, lavender: 1 } };
  for (const [id, want] of Object.entries(needs)) {
    assert.deepEqual(G.RECIPES[id].needs, want);
    const raw = Object.entries(want).reduce((t, [k, n]) => t + n * G.sellOf(k), 0);
    assert.ok(Math.abs(G.treatBase(id) / raw - 1.8) < .08, `${id} ${G.treatBase(id)} / ${raw}`);
  }
});
test('recipes are learned from levels and hearts', () => {
  const s = G.newGame(), known = () => Object.keys(G.RECIPES).filter(id => G.knows(s, id));
  assert.deepEqual(known(), ['jam']); s.xp = G.LEVELS[1]; assert.deepEqual(known(), ['jam', 'posy']);
  s.friends.waffles.seen = 1; assert.ok(G.knows(s, 'cake') && !G.knows(s, 'muffins'));
  s.friends.waffles.seen = 4; assert.ok(G.knows(s, 'muffins') && G.knows(s, 'shake') && !G.knows(s, 'bouquet'));
  s.friends.poppy.seen = 3; assert.ok(G.knows(s, 'bouquet'));
});
test('stars add 0, 15 or 30 percent', () => {
  const taken = [{ id: 'strawberry', n: 3, v: 30 }];
  assert.deepEqual([1, 2, 3].map(n => G.treatValue(taken, n)), [55, 63, 72]);
});
test('only filling takes skill: near the line is good, on it is perfect', () => {
  assert.equal(G.fillStars(.7, .7), 3); assert.equal(G.fillStars(.73, .7), 3); assert.equal(G.fillStars(.62, .7), 2); assert.equal(G.fillStars(.4, .7), 1); assert.equal(G.fillStars(1, .6), 1);
});
test('any color of tulip is a tulip, and the cheapest are used first', () => {
  const s = G.newGame(); s.xp = G.LEVELS[1];
  stock(s, { 'tulip.rainbow': 1, tulip: 1, 'tulip.lilac': 2 }, { 'tulip.rainbow': 110, tulip: 22, 'tulip.lilac': 33 });
  assert.equal(G.count(s, 'tulip'), 4);
  const taken = G.startCook(s, 'posy');
  assert.deepEqual(taken.map(t => [t.id, t.n]), [['tulip', 1], ['tulip.lilac', 2]]);
  assert.deepEqual(s.basket, { 'tulip.rainbow': { n: 1, v: 110 } });
  G.cancelCook(s); assert.equal(G.count(s, 'tulip'), 4); assert.equal(G.worth(Object.values(s.basket)), 198); assert.equal(s.cooking, null);
});
test('cooking takes the ingredients, gives a treat and counts it', () => {
  const s = G.newGame(); stock(s, { strawberry: 9 });
  assert.equal(G.startCook(s, 'posy'), null, 'not learned yet');
  for (let i = 1; i <= 3; i++) { G.startCook(s, 'jam'); assert.equal(G.startCook(s, 'jam'), null, 'one at a time'); const got = G.finishCook(s, 3); assert.equal(got.v, 72); assert.equal(s.made.jam, i); }
  assert.deepEqual(s.basket, { jam: { n: 3, v: 216 } }); assert.equal(s.xp, 3 * G.RECIPES.jam.xp); assert.equal(G.finishCook(s, 3), null);
  assert.equal(G.QUICK_AFTER, 3); assert.equal(G.QUICK_STARS, 2);
});

/* ---------- neighbors ---------- */
test('the first wish is Poppy asking for jam, and Waffles follows once it is granted', () => {
  const s = G.newGame(); G.visit(s, 0);
  assert.deepEqual(s.friends.poppy.wish.want, { jam: 1 }); assert.equal(s.friends.waffles.wish, null);
  assert.equal(G.give(s, 'poppy', 0), null); assert.ok(!G.swapWish(s, 'poppy', 0), 'the first wish stays');
  stock(s, { jam: 1 }, 72);
  const r = G.give(s, 'poppy', 1000);
  assert.equal(r.coins, 108); assert.equal(r.pts, 10); assert.equal(s.coins, 150 + 108); assert.deepEqual(s.basket, {});
  G.visit(s, 1000); assert.deepEqual(s.friends.waffles.wish.want, { strawberry: 2 }); assert.equal(s.friends.poppy.wish, null);
  G.visit(s, 1000 + G.WISH_WAIT - 1); assert.equal(s.friends.poppy.wish, null);
  G.visit(s, 1000 + G.WISH_WAIT); assert.ok(s.friends.poppy.wish);
});
test('favorites are worth more friendship', () => {
  const s = G.newGame(); s.friends.waffles.wish = { want: { jam: 1 } }; stock(s, { jam: 1 }, 50);
  assert.equal(G.reward(s, 'waffles').pts, 15); s.friends.poppy.wish = { want: { jam: 1 } }; assert.equal(G.reward(s, 'poppy').pts, 10);
  s.friends.poppy.wish = { want: { posy: 1 } }; assert.equal(G.reward(s, 'poppy').pts, 15);
});
test('wishes are never impossible: only what she can make, grow or collect now', () => {
  const rng = dice(), kinds = [['bunny'], ['bunny', 'chicken'], ['bunny', 'chicken', 'cat', 'cow', 'sheep']];
  let seenTreat = false, seenGift = false;
  for (let level = 1; level <= 12; level++) for (const animals of kinds) for (const hearts of [0, 2, 4, 6]) {
    const s = G.newGame(); s.xp = G.LEVELS[level - 1]; s.animals = animals.map(G.newAnimal);
    s.friends.poppy.seen = s.friends.waffles.seen = hearts; s.friends.poppy.done = s.friends.waffles.done = 3;
    const gifts = animals.map(k => G.ANIMALS[k].gift);
    for (let i = 0; i < 150; i++) {
      const { want } = G.makeWish(s, i % 2 ? 'poppy' : 'waffles', rng), ids = Object.keys(want);
      assert.ok(ids.length >= 1 && ids.length <= 2);
      if (G.RECIPES[ids[0]]) {
        seenTreat = true; assert.equal(ids.length, 1); assert.ok(want[ids[0]] === 1 || want[ids[0]] === 2);
        assert.ok(G.knows(s, ids[0]), `${ids[0]} not learned`);
        for (const k of Object.keys(G.RECIPES[ids[0]].needs)) assert.equal(G.missing(s, k), null, k);
      } else {
        const total = ids.reduce((t, id) => t + want[id], 0); assert.ok(total >= 2 && total <= 4, `${JSON.stringify(want)}`);
        for (const id of ids) {
          if (G.CROPS[id]) assert.ok(G.CROPS[id].level <= level && !id.includes('.'), id);
          else { seenGift = true; assert.ok(gifts.includes(id), id); assert.ok(want[id] <= 2); }
        }
      }
    }
  }
  assert.ok(seenTreat && seenGift);
});
test('a wish can be swapped, and a turned-back clock cannot strand a neighbor', () => {
  const s = G.newGame(); s.friends.poppy.done = 1; G.visit(s, 0, dice(3));
  assert.ok(G.swapWish(s, 'poppy', 5000)); assert.equal(s.friends.poppy.wish, null); assert.equal(s.friends.poppy.at, 5000 + G.WISH_WAIT);
  assert.ok(!G.swapWish(s, 'poppy', 9000)); assert.equal(s.coins, 150);
  s.friends.poppy.at = 1e12; G.visit(s, 0); assert.equal(s.friends.poppy.at, G.WISH_WAIT);
});
test('one chat a day is worth 5', () => {
  const s = G.newGame();
  assert.equal(G.chat(s, 'poppy', 'mon'), 5); assert.equal(G.chat(s, 'poppy', 'mon'), 0); assert.equal(G.chat(s, 'poppy', 'tue'), 5); assert.equal(s.friends.poppy.pts, 10);
});
test('hearts come at their thresholds and each reward is given once', () => {
  assert.deepEqual(G.HEARTS, [10, 40, 100, 200, 340, 520]);
  for (const who of ['poppy', 'waffles']) {
    const s = G.newGame();
    G.HEARTS.forEach((at, i) => {
      s.friends[who].pts = at - 1; assert.equal(G.claimHeart(s, who), 0, `${who} ${at}`);
      s.friends[who].pts = at; assert.equal(G.claimHeart(s, who), i + 1); assert.equal(G.claimHeart(s, who), 0);
    });
    s.friends[who].pts = 999; assert.equal(G.claimHeart(s, who), 0);
  }
  const s = G.newGame(); s.friends.poppy.pts = s.friends.waffles.pts = G.HEARTS[5];
  while (G.claimHeart(s, 'poppy') || G.claimHeart(s, 'waffles'));
  assert.deepEqual(s.owned.slice(G.newGame().owned.length).sort(), ['bear', 'clips', 'florist', 'fox', 'sweater']);
  assert.deepEqual(s.yard.store, { cart: 1, butterflies: 1 }); assert.deepEqual(s.room.store, { honeypot: 1, photoPoppy: 1, photoWaffles: 1 });
  assert.ok(Object.keys(G.RECIPES).every(id => id === 'posy' || G.knows(s, id)));
  // placed decor is not handed out again
  s.yard.items.push({ id: 'cart', x: 1, y: 500 }); delete s.yard.store.cart; G.grant(s, { item: 'cart', place: 'yard' }); assert.equal(s.yard.store.cart, undefined);
});
test('presents are never for sale', () => {
  for (const r of Object.values(G.REWARDS).flat(2).concat(Object.values(G.ALBUM_REWARDS))) {
    if (r.recipe) continue;
    const id = r.item || r.hat || r.outfit, table = G.SHOP[r.item ? 'item' : r.hat ? 'hat' : 'outfit'];
    assert.ok(!table[id], `${id} has a price`);
  }
});

/* ---------- breeding ---------- */
const field = (beds, now = 0) => {
  const s = G.newGame(); s.xp = 1e5; s.open = 12;
  for (const [i, crop] of Object.entries(beds)) s.plots[i] = { ...G.newPlant(crop, now), grown: G.CROPS[crop].grow };
  return s;
};
const always = () => 0, never = () => .999;
test('the colors mix as the table says', () => {
  const mixes = [['pink', 'yellow', 'peach'], ['pink', 'sky', 'lilac'], ['yellow', 'sky', 'mint'], ['pink', 'lilac', 'berry']];
  for (const [a, b, c] of mixes) { assert.equal(G.mix(a, b), c); assert.equal(G.mix(b, a), c); }
  for (const a of G.MIXED) for (const b of G.MIXED) assert.equal(G.mix(a, b), a === b ? null : 'rainbow');
  assert.equal(G.mix('pink', 'pink'), null); assert.equal(G.mix('yellow', 'lilac'), null);
  assert.equal(G.CROPS['tulip.peach'].sell, 33); assert.equal(G.CROPS['rose.berry'].sell, 300); assert.equal(G.CROPS['tulip.rainbow'].sell, 110);
  assert.equal(G.CROPS['tulip.rainbow'].cost, 79); assert.equal(G.CROPS['tulip.yellow'].sell, 22);
});
test('pairs are the same flower in touching beds', () => {
  const s = field({ 0: 'tulip', 1: 'tulip.yellow', 3: 'tulip.sky', 4: 'tulip.sky', 5: 'rose', 8: 'rose.yellow' });
  assert.deepEqual(G.pairs(s).map(([i, j, c]) => [i, j, c]), [[0, 1, 'peach'], [0, 4, 'lilac'], [1, 5, null]].filter(x => x[2]));
  assert.equal(G.pairOf(s, 3, 4), null, 'the end of one row does not touch the start of the next');
  assert.equal(G.pairOf(s, 4, 8), null, 'a tulip and a rose');
});
test('a pair blooms 40 percent of the time, and the third try always works', () => {
  const run = rng => { const s = G.newGame(); s.xp = 1e5; const out = [];
    for (let k = 0; k < 3; k++) {
      s.plots = Array(12).fill(null); s.plots[0] = { ...G.newPlant('tulip', 0), grown: 1e9 }; s.plots[1] = G.newPlant('tulip.yellow', 0);
      out.push(G.breed(s, rng).length); if (s.plots[0].bloom) break;
    } return { out, s }; };
  assert.deepEqual(run(never).out, [0, 0, 1]); assert.deepEqual(run(always).out, [1]);
  assert.deepEqual(run(() => .39).out, [1]); assert.deepEqual(run(() => .41).out, [0, 0, 1]);
  const s = field({ 0: 'tulip' }); s.plots[1] = G.newPlant('tulip.yellow', 0); G.breed(s, never); G.breed(s, never); G.breed(s, never);
  assert.equal(s.tries['tulip.peach'], 1, 'one try for each ripening, not each look');
  assert.equal(G.loadGame(JSON.stringify(s)).tries['tulip.peach'], 1);
});
test('rainbow is 20 percent, and the sixth try always works', () => {
  const s = G.newGame(); s.xp = 1e5; s.found = ['tulip.lilac', 'tulip.mint'];
  let n = 0;
  for (; n < 10; n++) { s.plots = Array(12).fill(null); s.plots[0] = { ...G.newPlant('tulip.lilac', 0), grown: 1e9 }; s.plots[1] = G.newPlant('tulip.mint', 0); G.breed(s, () => .21); if (s.plots[0].bloom) break; }
  assert.equal(n, 5); assert.equal(s.plots[0].crop, 'tulip.rainbow');
  s.plots[0] = { ...G.newPlant('tulip.lilac', 0), grown: 1e9 }; s.tries = {}; s.found = ['tulip.lilac', 'tulip.mint']; G.breed(s, () => .19); assert.ok(s.plots[0].bloom);
});
test('plants that ripened while the game was closed get their chance, and a harvest cannot lose it', () => {
  const s = G.newGame(); s.xp = 1e5;
  s.plots[0] = G.newPlant('tulip', 0); s.plots[1] = G.newPlant('tulip.sky', 0);
  const back = G.loadGame(JSON.stringify(s));
  G.ripen(back, DAY, always);
  assert.equal(back.plots[0].crop, 'tulip.lilac'); assert.ok(back.plots[0].bloom);
  // the other one saw a plain pink beside it, not the new lilac
  assert.ok(!back.plots[1].bloom);
  G.pick(back, 1); assert.equal(back.plots[0].crop, 'tulip.lilac');
  const got = G.pick(G.loadGame(JSON.stringify(back)), 0); assert.ok(got.isNew); assert.equal(got.id, 'tulip.lilac');
});
test('picking a special bloom adds the color, its seeds and a vase, once', () => {
  const s = field({ 0: 'tulip', 1: 'tulip.sky' });
  assert.ok(!G.canSow(s, 'tulip.lilac')); assert.ok(G.canSow(s, 'tulip.yellow') && G.canSow(s, 'rose.sky'));
  G.breed(s, always); const got = G.pick(s, 0);
  assert.ok(got.isNew); assert.deepEqual(s.found, ['tulip.lilac']); assert.deepEqual(s.fresh, ['tulip.lilac']); assert.equal(s.room.store['vase.tulip.lilac'], 1);
  assert.equal(s.basket['tulip.lilac'].v, 33); assert.ok(G.canSow(s, 'tulip.lilac')); assert.equal(G.albumCount(s, 'tulip'), 4);
  assert.ok(G.sow(s, 0, 'tulip.lilac', 0)); assert.equal(s.coins, 150 - G.CROPS['tulip.lilac'].cost);
});
test('a known pair sometimes gives one extra flower', () => {
  const s = field({ 0: 'tulip', 1: 'tulip.sky' }); s.found = ['tulip.lilac'];
  G.breed(s, always); assert.equal(s.plots[0].crop, 'tulip'); assert.equal(s.plots[0].extra, 1);
  assert.equal(G.pick(s, 0).n, 2); assert.equal(s.basket.tulip.n, 2);
  const none = field({ 0: 'tulip', 1: 'tulip.sky' }); none.found = ['tulip.lilac']; G.breed(none, never); assert.equal(G.pick(none, 0).n, 1);
});
test('finishing a flower in the album gives its prize', () => {
  for (const kind of ['tulip', 'rose']) {
    const s = field({ 0: kind, 1: kind + '.sky' });
    s.found = ['peach', 'mint', 'berry', 'rainbow'].map(c => `${kind}.${c}`);
    assert.equal(s.yard.store.crownarch, undefined);
    G.breed(s, always); G.pick(s, 0); assert.equal(G.albumCount(s, kind), 8);
    if (kind === 'tulip') assert.equal(s.yard.store.crownarch, 1); else assert.ok(s.owned.includes('rosegown'));
  }
});
test('the first strawberries for Poppy are nearly grown', () => {
  const s = G.newGame(); assert.ok(G.sow(s, 0, 'strawberry', 0)); near(G.progress(s.plots[0]), .75);
  s.friends.poppy.done = 1; G.sow(s, 1, 'strawberry', 0); assert.equal(s.plots[1].grown, 0);
  assert.ok(!G.sow(s, 1, 'radish', 0), 'bed taken'); assert.ok(!G.sow(s, 8, 'radish', 0), 'bed not bought'); assert.ok(!G.sow(s, 2, 'rose', 0), 'locked');
});

/* ---------- what they say ---------- */
const Story = require('../app/src/main/assets/story.js');
test('each neighbor has six scenes of three to five lines and at least twelve greetings', () => {
  for (const who of ['poppy', 'waffles']) {
    assert.equal(Story.SCENES[who].length, 6); assert.equal(G.REWARDS[who].length, 6);
    for (const scene of Story.SCENES[who]) { assert.ok(scene.length >= 3 && scene.length <= 5); for (const [mood, text] of scene) assert.ok(['happy', 'excited', 'shy', 'thoughtful', 'sleepy'].includes(mood) && text.length < 130, text); }
    assert.ok(Story.GREETINGS[who].length >= 12);
    // at least a handful fit on an ordinary first day
    assert.ok(Story.GREETINGS[who].filter(g => !g[2]).length >= 5);
  }
});
test('greetings react, fill in names and never repeat back to back', () => {
  const s = G.newGame(); s.found = ['tulip.lilac']; s.look.hat = 'clips'; s.name = 'Sam';
  const rng = dice(5); let last = '', seen = new Set();
  for (let i = 0; i < 400; i++) { const g = Story.greet(s, 'poppy', 9, rng); assert.notEqual(g.text, last); last = g.text; seen.add(g.text); assert.ok(!/\{(color|kind|pet)\}/.test(g.text), g.text); }
  assert.ok([...seen].some(t => t.includes('lilac tulip'))); assert.ok([...seen].some(t => t.includes('clips'))); assert.ok([...seen].some(t => t.includes('Mochi')));
});
test('nobody uses a gendered word for the player', () => {
  const lines = [...Object.values(Story.GREETINGS).flat().map(g => g[1]), ...Story.INTRO.map(l => l[1]), ...Object.values(Story.SCENES).flat(2).map(l => l[1]), ...Object.values(Story.ASKS).flat()];
  for (const t of lines) {
    assert.ok(!/\b(girl|boy|lady|sir|ma'am|miss|dude|guy|gal|queen|king|princess|prince)\b/i.test(t), t);
    if (t.includes('{name}')) assert.ok(!/\b(she|he|her|his|him)\b/i.test(t), t);
  }
});
