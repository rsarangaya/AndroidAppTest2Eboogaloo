const { test } = require('node:test');
const assert = require('node:assert');
const G = require('../app/src/main/assets/game.js');

// A relaxed player: five visits a day of about 10 minutes (the first one 15), watering on each visit,
// planting the best crop that suits the gap, feeding animals and growing the farm when she can. No orders.
const VISITS = [8, 11, 14, 18, 22], LENGTH = 10, FIRST = 15;

function play(days) {
  const s = G.newGame(), log = { days: [], levelAt: {} };
  let profit = 0; // made on what she has sold
  const unlocked = () => Object.keys(G.CROPS).filter(id => G.CROPS[id].level <= G.levelOf(s.xp));
  const best = (fits, score) => unlocked().filter(id => fits(G.CROPS[id])).sort((a, b) => score(G.CROPS[b]) - score(G.CROPS[a]))[0];
  for (let day = 0; day < days; day++) {
    let income = 0;
    VISITS.forEach((hour, v) => {
      const length = !day && !v ? FIRST : LENGTH;
      const gap = ((VISITS[(v + 1) % VISITS.length] - hour + 24) % 24) * G.HOUR - length * G.MIN;
      const start = (day * 24 + hour) * G.HOUR;
      for (let m = 0; m <= length; m++) {
        const now = start + m * G.MIN, left = (length - m) * G.MIN, leaving = m === length;
        const get = n => { income += n; s.coins += n; };
        for (const a of s.animals) {
          if (G.giftReady(a, now)) { get(G.giftValue(a)); a.fedAt = 0; G.gainXp(s, 3); }
          if (!a.fedAt && s.coins >= G.FEED_COST) { s.coins -= G.FEED_COST; income -= G.FEED_COST; a.fedAt = now; }
        }
        for (let i = 0; i < s.open; i++) {
          let p = s.plots[i];
          if (p) {
            G.advance(p, now);
            if (G.isRipe(p)) { get(G.value(p)); profit += G.value(p) - G.CROPS[p.crop].cost; G.gainXp(s, G.CROPS[p.crop].xp); s.plots[i] = p = null; }
            else p.water = 1;
          }
          if (!p) {
            // on the way out: the most profitable crop that is ripe by the next visit even if it dries out
            const id = leaving ? best(c => c.grow * 1.6 <= gap, c => c.sell - c.cost)
              // while here: something that ripens before she goes
              : best(c => c.grow <= left && c.grow <= 5 * G.MIN && c.cost <= s.coins, c => (c.sell - c.cost) / Math.max(c.grow, 3 * G.MIN));
            if (!id || G.CROPS[id].cost > s.coins) continue;
            const c = G.CROPS[id]; s.coins -= c.cost; income -= c.cost;
            s.plots[i] = G.newPlant(id, now); s.plots[i].water = 1;
          }
        }
        // spend on the farm, keeping enough back for seeds
        const spare = () => s.coins - 300, level = G.levelOf(s.xp);
        const animal = Object.keys(G.ANIMALS).find(k => !s.animals.some(a => a.kind === k));
        if (animal && G.ANIMALS[animal].level <= level && spare() >= G.ANIMALS[animal].price) { s.coins -= G.ANIMALS[animal].price; s.animals.push(G.newAnimal(animal)); }
        if (s.open < G.MAX_PLOTS && spare() >= G.PLOT_PRICES[s.open - G.START_PLOTS]) { s.coins -= G.PLOT_PRICES[s.open - G.START_PLOTS]; s.open++; }
        const l = G.levelOf(s.xp); for (let k = 2; k <= l; k++) if (log.levelAt[k] === undefined) log.levelAt[k] = day * 24 * 60 + (hour - VISITS[0]) * 60 + m;
        if (!day && !v && m === length) { log.first = profit; log.firstLevel = l; }
      }
    });
    log.days.push({ level: G.levelOf(s.xp), xp: s.xp, income, coins: s.coins, open: s.open, animals: s.animals.length });
  }
  return log;
}

const log = play(30);
const catalog = Object.values(G.SHOP).flatMap(t => Object.values(t)).reduce((t, x) => t + x.price, 0);
const day12 = log.levelAt[12] / 1440;
// income a day once everything is open
const late = log.days.slice(20).reduce((t, d) => t + d.income, 0) / 10;

test('the first 15 minutes earn a treat or two and reach level 2', t => {
  t.diagnostic(`first 15 minutes: ${log.first} coins, level ${log.firstLevel}; level 2 at minute ${log.levelAt[2]}`);
  assert.ok(log.first >= 60 && log.first <= 200, `${log.first}`);
  assert.ok(log.levelAt[2] <= FIRST);
});
test('day 1 ends at level 4 to 6, and level 12 takes one to three weeks', t => {
  t.diagnostic(`levels by day: ${log.days.slice(0, 15).map(d => d.level).join(' ')}; level 12 after ${day12.toFixed(1)} days`);
  assert.ok(log.days[0].level >= 4 && log.days[0].level <= 6, `${log.days[0].level}`);
  assert.ok(day12 >= 7 && day12 <= 21, `${day12}`);
});
test('the whole catalog costs at least 14 days of late-game income', t => {
  t.diagnostic(`late income ${Math.round(late)} a day, catalog ${catalog}, ${(catalog / late).toFixed(1)} days`);
  assert.ok(catalog >= 14 * late, `${catalog} < ${14 * late}`);
});

test('every level from 2 to 12 unlocks at least two things', () => {
  for (let l = 2; l <= 12; l++) {
    const shop = Object.values(G.SHOP).flatMap(t => Object.values(t)).filter(x => x.level === l && x.price);
    assert.ok(shop.length >= 2, `level ${l}`);
    assert.ok(G.unlocks(l).length >= 2, `level ${l}`);
  }
});
test('prices stay inside their tier', () => {
  const tiers = [[1, 2, 15, 80], [3, 5, 90, 300], [6, 8, 320, 750], [9, 12, 900, 2500]];
  for (const [kind, table] of Object.entries(G.SHOP)) for (const [id, x] of Object.entries(table)) {
    if (!x.price) { assert.equal(x.level, 1); continue; }
    const [, , lo, hi] = tiers.find(([a, b]) => x.level >= a && x.level <= b);
    assert.ok(x.price >= lo && x.price <= hi, `${kind} ${id} ${x.price} at level ${x.level}`);
  }
});
test('everything drawn has a price and everything priced is drawn', () => {
  globalThis.window = globalThis;
  require('../app/src/main/assets/art.js'); require('../app/src/main/assets/avatar.js');
  const { Art, Avatar } = globalThis;
  const same = (a, b) => assert.deepEqual(Object.keys(a).sort(), Object.keys(b).sort());
  same(Art.ITEMS, G.SHOP.item); same(Art.WALLS, G.SHOP.wall); same(Art.FLOORS, G.SHOP.floor);
  for (const tab of ['outfit', 'shoes', 'hat']) same(Avatar.CLOSET[tab].items, G.SHOP[tab]);
});
