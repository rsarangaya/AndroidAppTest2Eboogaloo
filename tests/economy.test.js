const { test } = require('node:test');
const assert = require('node:assert');
const G = require('../app/src/main/assets/game.js');
const M = require('../app/src/main/assets/letters.js');

// A relaxed player: five visits a day of about 10 minutes (the first one 15), watering on each visit,
// planting what a neighbor is waiting for and then the best crop that suits the gap, cooking and serving,
// feeding animals and growing the farm when they can. With `breeds`, they also plant flowers in pairs
// and grow the most valuable color they have found.
// They read their mail on each visit, take what is inside, write back, and do the little favors, buying what
// those need.
const VISITS = [8, 11, 14, 18, 22], LENGTH = 10, FIRST = 15, EXTRA_TREATS = 2;

function play(days, { breeds = false, mail = true } = {}) {
  let seed = 7; const rng = () => (seed = seed * 48271 % 2147483647) / 2147483647;
  const s = G.newGame(), log = { days: [], levelAt: {}, heartAt: {}, wishes: 0, mail: { letters: 0, coins: 0, crops: 0, favors: 0, thanks: 0, spent: 0 } };
  let farm = 0; // what the beds and animals made in the first visit, before anything is cooked
  const unlocked = () => G.KINDS.filter(id => G.CROPS[id].level <= G.levelOf(s.xp));
  const best = (fits, score) => unlocked().filter(id => fits(G.CROPS[id])).sort((a, b) => score(G.CROPS[b]) - score(G.CROPS[a]))[0];
  const whos = Object.keys(G.NEIGHBORS);
  // crops still needed for the wishes that are up
  const needed = () => {
    const want = {};
    for (const who of whos) for (const [id, n] of Object.entries((s.friends[who].wish || {}).want || {}))
      for (const [k, m] of G.RECIPES[id] ? Object.entries(G.RECIPES[id].needs) : [[id, 1]]) if (G.CROPS[k]) want[k] = (want[k] || 0) + n * m;
    for (const k in want) want[k] -= G.count(s, k) + s.plots.filter(p => p && G.kindOfCrop(p.crop) === k).length;
    return want;
  };
  // the best color of a flower to put in bed i: a partner that could mix into something new, else the richest
  const color = (kind, i) => {
    const found = G.colorsOf(s, kind), missing = Object.keys(G.COLORS).filter(c => !found.includes(c));
    // four beds are kept for pairs, in a checkerboard so that every one has a partner
    if (missing.length && [0, 1, 4, 5].includes(i)) {
      const pair = found.flatMap(a => found.map(b => [a, b])).find(([a, b]) => missing.includes(G.mix(a, b)));
      if (pair) return G.colorId(kind, pair[[0, 1, 4, 5].indexOf(i) % 3 ? 1 : 0]);
    }
    const ids = found.map(c => G.colorId(kind, c)).filter(id => G.CROPS[id].cost <= s.coins);
    return ids.sort((a, b) => (G.CROPS[b].sell - G.CROPS[b].cost) - (G.CROPS[a].sell - G.CROPS[a].cost))[0] || kind;
  };
  for (let day = 0; day < days; day++) {
    let income = 0;
    // the mailbox, once the guided session is behind them
    const post = now => {
      if (s.friends.poppy.seen) { s.tut = false; s.farm = 'Sim Farm'; }
      M.deliver(s, now);
      for (const l of M.unread(s)) {
        M.open(s, l.id); log.mail.letters++; if (l.kind === 'thanks') log.mail.thanks++;
        const coins = s.coins, gift = M.take(s, l.id);
        if (gift && gift.coins) { income += s.coins - coins; log.mail.coins += s.coins - coins; }
        if (gift && gift.crop) log.mail.crops += (gift.n || 1) * G.sellOf(gift.crop);
        M.reply(s, l.id, 0);
      }
      for (const [key, f] of Object.entries(s.mail.favors)) {
        if (f.done) continue;
        const want = M.ALL[key].favor, tab = want.wear ? want.wear[0] : 'item', id = want.wear ? want.wear[1] : want.item;
        const have = want.wear ? s.owned.includes(id) : s.yard.items.some(i => i.id === id);
        const price = have ? 0 : G.SHOP[tab][id].price;
        if (s.coins - price < 300) continue;
        s.coins -= price; log.mail.spent += price;
        if (want.wear) { if (!have) s.owned.push(id); s.look[want.wear[0]] = id; } else if (!have) s.yard.items.push({ id, x: 0, y: 0 });
        log.mail.favors++; M.check(s, now);
      }
    };
    VISITS.forEach((hour, v) => {
      const length = !day && !v ? FIRST : LENGTH;
      const gap = ((VISITS[(v + 1) % VISITS.length] - hour + 24) % 24) * G.HOUR - length * G.MIN;
      const start = (day * 24 + hour) * G.HOUR;
      let extra = EXTRA_TREATS;
      const first = !day && !v;
      for (let m = 0; m <= length; m++) {
        const now = start + m * G.MIN, left = (length - m) * G.MIN, leaving = m === length;
        const get = n => { income += n; s.coins += n; };
        G.visit(s, now, rng);
        if (mail && (!m || (!day && !v))) post(now);
        for (const a of s.animals) {
          if (G.giftReady(a, now)) { if (first) farm += G.giftValue(a) - G.FEED_COST; G.addToBasket(s, G.ANIMALS[a.kind].gift, G.giftValue(a)); a.fedAt = 0; G.gainXp(s, G.GIFT_XP); }
          if (!a.fedAt && s.coins >= G.FEED_COST) { s.coins -= G.FEED_COST; income -= G.FEED_COST; a.fedAt = now; }
        }
        G.ripen(s, now, rng);
        for (let i = 0; i < s.open; i++) if (s.plots[i]) { if (G.isRipe(s.plots[i])) { const got = G.pick(s, i); if (first) farm += got.n * got.v - G.CROPS[got.id].cost; } else s.plots[i].water = 1; }
        // the neighbors: chat once a day, cook what they ask for, hand it over
        for (const who of whos) {
          if (!G.around(s, who)) continue;
          G.chat(s, who, day);
          const w = s.friends[who].wish;
          if (w) for (const [id, n] of Object.entries(w.want)) if (G.RECIPES[id]) while (G.count(s, id) < n && G.startCook(s, id)) G.finishCook(s, 2);
          const r = G.give(s, who, now); if (r) { income += r.coins; log.wishes++; }
          while (G.claimHeart(s, who)) if (log.heartAt[who] === undefined) log.heartAt[who] = day * 24 * 60 + (hour - VISITS[0]) * 60 + m;
        }
        for (let i = 0; i < s.open; i++) {
          if (s.plots[i]) continue;
          const want = needed();
          let id = Object.keys(want).find(k => want[k] > 0 && G.CROPS[k].level <= G.levelOf(s.xp) && G.CROPS[k].cost <= s.coins && (leaving ? G.CROPS[k].grow <= gap : G.CROPS[k].grow < Math.max(left, 5 * G.MIN)));
          // on the way out: the most profitable crop that is ripe by the next visit even if it dries out
          if (!id) id = leaving ? best(c => c.grow * 1.6 <= gap, c => c.sell - c.cost)
            // while here: something that ripens before they go
            : best(c => c.grow < left && c.grow <= 5 * G.MIN && c.cost <= s.coins, c => (c.sell - c.cost) / Math.max(c.grow, 3 * G.MIN));
          if (breeds && leaving) { const flower = G.FLOWERS.slice().reverse().find(k => G.CROPS[k].level <= G.levelOf(s.xp) && G.CROPS[k].grow * 1.6 <= gap); if (flower && !(id && want[id] > 0)) id = color(flower, i); }
          if (!id) continue;
          const coins = s.coins; if (!G.sow(s, i, id, now)) continue;
          income -= coins - s.coins; s.plots[i].water = 1;
        }
        // a couple of treats to sell from whatever is spare, then sell the rest, keeping what a wish needs
        const keep = {};
        for (const who of whos) for (const [id, n] of Object.entries((s.friends[who].wish || {}).want || {}))
          for (const [k, x] of G.RECIPES[id] ? Object.entries(G.RECIPES[id].needs) : [[id, 1]]) keep[k] = (keep[k] || 0) + n * x;
        for (const id of Object.keys(G.RECIPES).sort((a, b) => G.treatBase(b) - G.treatBase(a)))
          while (extra > 0 && G.canCook(s, id) && Object.entries(G.RECIPES[id].needs).every(([k, n]) => G.count(s, k) - (keep[k] || 0) >= n)) { G.startCook(s, id); G.finishCook(s, 2); extra--; }
        const held = {};
        for (const k in keep) if (G.count(s, k)) held[k] = Math.min(keep[k], G.count(s, k));
        const back = Object.entries(held).flatMap(([k, n]) => G.take(s, k, n));
        get(G.worth(Object.values(s.basket))); s.basket = {}; G.putBack(s, back);
        // spend on the farm, keeping enough back for seeds
        const spare = () => s.coins - 300, level = G.levelOf(s.xp);
        const animal = Object.keys(G.ANIMALS).find(k => !s.animals.some(a => a.kind === k));
        if (animal && G.ANIMALS[animal].level <= level && spare() >= G.ANIMALS[animal].price) { s.coins -= G.ANIMALS[animal].price; s.animals.push(G.newAnimal(animal)); }
        if (s.open < G.MAX_PLOTS && spare() >= G.PLOT_PRICES[s.open - G.START_PLOTS]) { s.coins -= G.PLOT_PRICES[s.open - G.START_PLOTS]; s.open++; }
        const l = G.levelOf(s.xp); for (let k = 2; k <= l; k++) if (log.levelAt[k] === undefined) log.levelAt[k] = day * 24 * 60 + (hour - VISITS[0]) * 60 + m;
        if (first && m === length) { log.first = farm; log.firstAll = income; log.firstLevel = l; }
      }
    });
    log.days.push({ level: G.levelOf(s.xp), xp: s.xp, income, coins: s.coins, open: s.open, animals: s.animals.length, found: s.found.length, hearts: whos.map(w => s.friends[w].seen).join('/') });
  }
  return log;
}

const log = play(30), breeder = play(30, { breeds: true }), quiet = play(30, { mail: false });
const catalog = Object.values(G.SHOP).flatMap(t => Object.values(t)).reduce((t, x) => t + x.price, 0);
const day12 = log.levelAt[12] / 1440;
// income a day once everything is open
const lateOf = l => l.days.slice(20).reduce((t, d) => t + d.income, 0) / 10;
const late = lateOf(log);

test('the first 15 minutes earn a treat or two and reach level 2', t => {
  t.diagnostic(`first 15 minutes: ${log.first} coins from the farm, ${log.firstAll} with the café and neighbors, level ${log.firstLevel}; level 2 at minute ${log.levelAt[2]}`);
  assert.ok(log.first >= 60 && log.first <= 200, `${log.first}`);
  assert.ok(log.firstAll <= 400, `${log.firstAll}`);
  assert.ok(log.levelAt[2] <= FIRST);
});
test('Poppy gives her first heart in the first session, and the rest last past the third day', t => {
  t.diagnostic(`first heart at minute ${log.heartAt.poppy}; hearts by day: ${log.days.slice(0, 15).map(d => d.hearts).join(' ')}; ${log.wishes} wishes in 30 days`);
  assert.ok(log.heartAt.poppy <= 10, `${log.heartAt.poppy}`);
  assert.ok(log.days[2].hearts < '5/5');
  assert.equal(log.days[29].hearts, '6/6');
});
test('day 1 ends at level 4 to 6, and level 12 takes one to three weeks', t => {
  t.diagnostic(`levels by day: ${log.days.slice(0, 15).map(d => d.level).join(' ')}; level 12 after ${day12.toFixed(1)} days`);
  assert.ok(log.days[0].level >= 4 && log.days[0].level <= 6, `${log.days[0].level}`);
  assert.ok(day12 >= 7 && day12 <= 21, `${day12}`);
});
test('the whole catalog costs at least 10 days of late-game income', t => {
  t.diagnostic(`late income ${Math.round(late)} a day, catalog ${catalog}, ${(catalog / late).toFixed(1)} days`);
  assert.ok(catalog >= 10 * late, `${catalog} < ${10 * late}`);
});
test('rare colors pay well without emptying the shop in a few days', t => {
  const rich = lateOf(breeder);
  t.diagnostic(`with breeding: ${breeder.days[29].found} of 10 colors found, ${Math.round(rich)} a day, ${(catalog / rich).toFixed(1)} days of catalog; colors by day: ${breeder.days.slice(0, 15).map(d => d.found).join(' ')}`);
  assert.equal(breeder.days[29].found, 10);
  assert.ok(catalog >= 5 * rich, `${catalog} < ${5 * rich}`);
});

test('mail is a small treat, not an income', t => {
  const total = l => l.days.reduce((n, d) => n + d.income, 0), m = log.mail;
  const long = play(60).mail; // long enough for every planned letter to have come
  const gifts = m.coins + m.crops;
  t.diagnostic(`30 days of mail: ${m.letters} letters, ${m.favors} favors, ${m.thanks} thank-yous, ${m.coins} coins and ${m.crops} coins of crops inside, ${m.spent} spent on favors; all income ${total(log)} with mail, ${total(quiet)} without`);
  t.diagnostic(`60 days of mail: ${long.letters} letters, ${long.favors} favors, ${long.thanks} thank-yous`);
  assert.ok(m.favors >= 4 && m.thanks >= 4); assert.equal(long.favors, 8); assert.equal(long.thanks, 8);
  assert.ok(gifts <= total(log) * .05, `${gifts} of ${total(log)}`);
});

test('every level from 2 to 12 unlocks at least two things', () => {
  for (let l = 2; l <= 12; l++) {
    const shop = Object.values(G.SHOP).flatMap(t => Object.values(t)).filter(x => x.level === l && x.price);
    assert.ok(shop.length >= 2, `level ${l}`);
    assert.ok(G.unlocks(l).length >= 2, `level ${l}`);
  }
});
test('prices stay inside their tier', () => {
  const tiers = [[1, 2, 15, 80], [3, 5, 90, 300], [6, 8, 850, 1400], [9, 12, 2800, 5000]];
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
  // presents have no price; everything else does
  same(Object.fromEntries(Object.entries(Art.ITEMS).filter(([, d]) => !d.gift)), G.SHOP.item); same(Art.WALLS, G.SHOP.wall); same(Art.FLOORS, G.SHOP.floor);
  for (const tab of ['outfit', 'shoes', 'hat']) same(Object.fromEntries(Object.entries(Avatar.CLOSET[tab].items).filter(([, d]) => !d[3])), G.SHOP[tab]);
  // and everything a neighbor or the album hands over is drawn
  for (const r of Object.values(G.REWARDS).flat(2).concat(Object.values(G.ALBUM_REWARDS))) {
    if (r.item) assert.ok(Art.ITEMS[r.item] && Art.ITEMS[r.item].gift, r.item);
    if (r.hat) assert.ok(Avatar.CLOSET.hat.items[r.hat][3], r.hat);
    if (r.outfit) assert.ok(Avatar.CLOSET.outfit.items[r.outfit][3], r.outfit);
  }
  for (const kind of G.FLOWERS) for (const color of Object.keys(G.COLORS).filter(c => !G.SEED_COLORS.includes(c))) assert.ok(Art.ITEMS[`vase.${kind}.${color}`], `${kind} ${color}`);
});
