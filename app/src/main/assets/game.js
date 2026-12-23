// Game rules and data. No drawing or DOM in here, so it can be tested in Node.
(function (root) {
  const MIN = 60e3, HOUR = 60 * MIN;

  // grow: time to ripen when watered. Radish seeds are free so nobody can get stuck.
  const CROPS = {
    radish:     { name: 'Radish',     grow: 1 * MIN,   cost: 0,  sell: 2,   xp: 1,  level: 1 },
    strawberry: { name: 'Strawberry', grow: 5 * MIN,   cost: 4,  sell: 10,  xp: 2,  level: 1 },
    tulip:      { name: 'Tulip',      grow: 15 * MIN,  cost: 8,  sell: 22,  xp: 4,  level: 2 },
    carrot:     { name: 'Carrot',     grow: 30 * MIN,  cost: 12, sell: 34,  xp: 6,  level: 3 },
    blueberry:  { name: 'Blueberry',  grow: 1 * HOUR,  cost: 20, sell: 58,  xp: 9,  level: 4 },
    lavender:   { name: 'Lavender',   grow: 2 * HOUR,  cost: 30, sell: 94,  xp: 13, level: 5 },
    rose:       { name: 'Rose',       grow: 4 * HOUR,  cost: 45, sell: 150, xp: 18, level: 7 },
    pumpkin:    { name: 'Pumpkin',    grow: 8 * HOUR,  cost: 70, sell: 250, xp: 26, level: 9 },
  };
  // reaching LEVELS[N - 1] experience makes her level N
  const LEVELS = [0, 20, 70, 160, 320, 600, 1100, 1900, 3000, 4500, 6500, 9000];
  const LEVEL_PAY = 25; // coins for reaching level N are LEVEL_PAY * N

  const ANIMALS = {
    bunny:   { name: 'Bunny',   call: 'Mochi',   price: 0,    level: 1, every: 1 * HOUR, gift: 'clover', sell: 14 },
    chicken: { name: 'Chicken', call: 'Biscuit', price: 150,  level: 2, every: 30 * MIN, gift: 'egg',    sell: 12 },
    cat:     { name: 'Cat',     call: 'Latte',   price: 300,  level: 4, every: 2 * HOUR, gift: 'shell',  sell: 26 },
    cow:     { name: 'Cow',     call: 'Peony',   price: 600,  level: 6, every: 3 * HOUR, gift: 'milk',   sell: 45 },
    sheep:   { name: 'Sheep',   call: 'Taffy',   price: 1000, level: 8, every: 4 * HOUR, gift: 'wool',   sell: 70 },
  };
  // where each animal's own little house goes when it arrives
  const HOMES = { bunny: { id: 'hutch', x: 58, y: 446 }, chicken: { id: 'coop', x: 334, y: 456 } };
  const GIFTS = { clover: 'Lucky clover', egg: 'Egg', shell: 'Seashell', milk: 'Strawberry milk', wool: 'Pink wool' };
  const FEED_COST = 4, PET_EVERY = 1 * HOUR, MAX_HEARTS = 5;

  // Price and level of everything for sale, as [price, level]. Small treats are levels 1-2,
  // nice things 3-5, big things 6-8 and dream things 9-12. A price of 0 is hers from the start.
  const ITEM_PRICES = {
    fence: [15, 1], flowers: [20, 1], hay: [20, 1], can: [25, 1], crate: [40, 1], picture: [40, 1], plant: [50, 1], mailbox: [50, 1], sign: [55, 1], stones: [30, 1],
    trough: [45, 2], mushroom: [45, 2], bear: [60, 2], teatable: [70, 2], coop: [80, 2],
    heartclock: [100, 3], barrow: [140, 3], bench: [160, 3], pouf: [180, 3], lamp: [200, 3],
    sunflowers: [160, 4], rugRound: [200, 4], window: [220, 4], hutch: [240, 4], shelf: [300, 4],
    wallshelf: [200, 5], lamppost: [240, 5], scarecrow: [280, 5], pond: [300, 5], vanity: [300, 5], sofa: [300, 5],
    lights: [550, 6], rugHeart: [600, 6], beehive: [650, 6],
    peach: [750, 7], arch: [750, 7],
    bed: [2200, 9], picnic: [1500, 9], fountain: [2500, 10], tractor: [2500, 11], topiary: [2000, 12], cherry: [2000, 12],
  };
  const WALL_PRICES = { stripes: [0, 1], cream: [70, 2], gingham: [220, 3], hearts: [260, 4], daisies: [1500, 10], lilac: [1500, 11] };
  const FLOOR_PRICES = { oak: [0, 1], white: [280, 4], check: [650, 8], carpet: [2000, 11] };
  const OUTFIT_PRICES = { blazer: [0, 1], sundress: [0, 1], overalls: [0, 1], pajama: [220, 3], cardigan: [300, 4], berry: [750, 6], sailor: [750, 8], coquette: [2400, 10], gown: [2500, 12] };
  const SHOE_PRICES = { mary: [0, 1], boots: [65, 1], bunny: [220, 4], ballet: [250, 5] };
  const HAT_PRICES = { none: [0, 1], bow: [0, 1], straw: [75, 1], beret: [120, 3], crown: [260, 5], ears: [600, 6], tiara: [2200, 9] };

  const stock = list => Object.fromEntries(Object.entries(list).map(([id, [price, level]]) => [id, { price, level }]));
  const SHOP = {
    item: stock(ITEM_PRICES),
    wall: stock(WALL_PRICES),
    floor: stock(FLOOR_PRICES),
    outfit: stock(OUTFIT_PRICES),
    shoes: stock(SHOE_PRICES),
    hat: stock(HAT_PRICES),
  };

  const START_PLOTS = 6, MAX_PLOTS = 12;
  const PLOT_PRICES = [120, 200, 320, 480, 700, 1000];

  const DRY_AFTER = 0.4;    // soil stays damp for 40% of the grow time
  const DRY_SPEED = 0.5;    // thirsty plants grow at half speed
  const HEALTH_LOSS = 50;   // health points lost per grow time spent dry
  const HEALTH_GAIN = 60;   // health points regained per grow time spent watered
  const MIN_HEALTH = 20;    // plants get sad, but never die

  const newPlant = (crop, now) => ({ crop, grown: 0, water: 0, health: 100, at: now });

  // Move a plant forward to `now`: damp time first, then dry time. Ripe plants wait happily.
  function advance(p, now) {
    if (!p) return p;
    const T = CROPS[p.crop].grow;
    let dt = Math.max(0, now - p.at);
    p.at = now;
    let left = T - p.grown;
    if (left <= 0 || !dt) return p;
    const damp = Math.min(dt, p.water * DRY_AFTER * T, left);
    p.grown += damp; left -= damp; dt -= damp;
    p.water = Math.max(0, p.water - damp / (DRY_AFTER * T));
    if (p.water < 1e-6) p.water = 0;
    p.health = Math.min(100, p.health + HEALTH_GAIN * damp / T);
    if (dt > 0 && left > 0) {
      const dry = Math.min(dt, left / DRY_SPEED);
      p.grown += dry * DRY_SPEED;
      p.health = Math.max(MIN_HEALTH, p.health - HEALTH_LOSS * dry / T);
    }
    if (T - p.grown < 1) p.grown = T;
    return p;
  }
  const isRipe = p => p.grown >= CROPS[p.crop].grow;
  const progress = p => p.grown / CROPS[p.crop].grow;
  const stage = p => isRipe(p) ? 3 : progress(p) > 0.55 ? 2 : progress(p) > 0.2 ? 1 : 0;
  // Time left if nobody waters it again
  function timeLeft(p) {
    const T = CROPS[p.crop].grow, left = T - p.grown, damp = Math.min(left, p.water * DRY_AFTER * T);
    return damp + (left - damp) / DRY_SPEED;
  }
  // Healthy plants earn full price; unripe ones sell for a little
  function value(p) {
    const c = CROPS[p.crop];
    const full = c.sell * (p.health >= 85 ? 1 : 0.25 + 0.75 * p.health / 100);
    return Math.max(1, Math.round(isRipe(p) ? full : full * 0.3 * progress(p)));
  }

  const levelOf = xp => { let l = 0; while (l < LEVELS.length && xp >= LEVELS[l]) l++; return l; };
  function levelProgress(xp) {
    const l = levelOf(xp);
    return l >= LEVELS.length ? 1 : (xp - LEVELS[l - 1]) / (LEVELS[l] - LEVELS[l - 1]);
  }

  const newAnimal = kind => ({ kind, name: ANIMALS[kind].call, hearts: 0, petAt: 0, fedAt: 0 });
  const giftReady = (a, now) => a.fedAt > 0 && now - a.fedAt >= ANIMALS[a.kind].every;
  const giftLeft = (a, now) => ANIMALS[a.kind].every - (now - a.fedAt);
  const giftValue = a => Math.round(ANIMALS[a.kind].sell * (1 + a.hearts * 0.1));

  function addToBasket(s, id, v) {
    const b = s.basket[id] || (s.basket[id] = { n: 0, v: 0 });
    b.n++; b.v += v;
  }

  // Add experience and pay the reward for each level passed. Returns how many levels that was.
  function gainXp(s, n) {
    const a = levelOf(s.xp); s.xp += n; const b = levelOf(s.xp);
    for (let l = a + 1; l <= b; l++) s.coins += LEVEL_PAY * l;
    return b - a;
  }

  // everything that opens up at a level, for the level panel
  function unlocks(level) {
    const of = (kind, table) => Object.keys(table).filter(id => table[id].level === level && table[id].price !== 0).map(id => ({ kind, id }));
    return [
      ...Object.keys(CROPS).filter(id => CROPS[id].level === level).map(id => ({ kind: 'crop', id })),
      ...Object.keys(ANIMALS).filter(id => ANIMALS[id].level === level).map(id => ({ kind: 'animal', id })),
      ...Object.entries(SHOP).flatMap(([kind, table]) => of(kind, table)),
    ];
  }

  /* ---------- orders at the market ---------- */
  const ORDERS = 3, ORDER_WAIT = 20 * MIN, ORDER_BONUS = 1.6, GIFT_XP = 3;
  // only crops she has unlocked and gifts from animals she owns
  function makeOrder(s, rng = Math.random) {
    const level = levelOf(s.xp), pick = list => list.splice(Math.floor(rng() * list.length), 1)[0];
    const crops = Object.keys(CROPS).filter(id => CROPS[id].level <= level);
    const gifts = s.animals.filter(a => ANIMALS[a.kind]);
    const want = {}; let full = 0, xp = 0;
    const askCrop = () => { const id = pick(crops), c = CROPS[id], n = 2 + Math.floor(rng() * (c.grow <= 15 * MIN ? 5 : 3)); want[id] = n; full += n * c.sell; xp += n * c.xp; };
    const askGift = () => { const a = pick(gifts), n = rng() < 0.75 ? 1 : 2; want[ANIMALS[a.kind].gift] = n; full += n * giftValue(a); xp += n * GIFT_XP; };
    askCrop();
    const r = rng();
    if (r < 0.4 && gifts.length) askGift(); else if (r < 0.7 && crops.length) askCrop();
    return { want, pay: Math.round(full * ORDER_BONUS), xp: Math.max(1, Math.round(xp / 2)) };
  }
  // fill empty slots; a slot waiting for its next order holds { at }
  function fillOrders(s, now, rng) {
    let changed = false;
    for (let i = 0; i < ORDERS; i++) {
      const o = s.orders[i];
      if (o && !o.want) { if (o.at - now > ORDER_WAIT) { o.at = now + ORDER_WAIT; changed = true; } if (now < o.at) continue; }
      else if (o) continue;
      s.orders[i] = makeOrder(s, rng); changed = true;
    }
    return changed;
  }
  const canDeliver = (s, o) => !!(o && o.want) && Object.entries(o.want).every(([id, n]) => s.basket[id] && s.basket[id].n >= n);
  // returns the number of levels gained, or -1 if the basket is short
  function deliver(s, i, now) {
    const o = s.orders[i]; if (!canDeliver(s, o)) return -1;
    for (const [id, n] of Object.entries(o.want)) {
      const b = s.basket[id]; b.v -= Math.round(b.v * n / b.n); b.n -= n;
      if (!b.n) delete s.basket[id];
    }
    s.coins += o.pay; s.orders[i] = { at: now + ORDER_WAIT };
    return gainXp(s, o.xp);
  }
  function swapOrder(s, i, now) { if (s.orders[i] && s.orders[i].want) s.orders[i] = { at: now + ORDER_WAIT }; }

  // the starting look of saves before version 5, and the one new games start with
  const OLD_LOOK = { skin: 1, hair: 'long', hairColor: 0, glasses: 'round', glassesColor: 0, outfit: 'sundress', outfitColor: 0, shoes: 'mary', shoesColor: 0, hat: 'bow', hatColor: 0 };
  const NEW_LOOK = { skin: 2, hair: 'curtain', hairColor: 0, glasses: 'round', glassesColor: 5, jewelry: 'both', jewelryColor: 0, outfit: 'blazer', outfitColor: 9, shoes: 'mary', shoesColor: 0, hat: 'bow', hatColor: 0 };

  function newGame() {
    return {
      v: 5, name: '', farm: '', coins: 150, xp: 0, seen: 1, sound: true, lastSeed: 'radish',
      open: START_PLOTS, plots: Array(MAX_PLOTS).fill(null), basket: {}, orders: [], animals: [newAnimal('bunny')],
      look: { ...NEW_LOOK },
      owned: ['sundress', 'overalls', 'blazer', 'mary', 'bow'],
      room: { wall: 'stripes', floor: 'oak', walls: ['stripes'], floors: ['oak'], store: {}, items: [
        { id: 'window', x: 285, y: 330 }, { id: 'rugRound', x: 215, y: 660 }, { id: 'bed', x: 105, y: 570 }, { id: 'plant', x: 340, y: 515 } ] },
      field: { barn: 0, store: {}, items: [
        { id: 'hay', x: 226, y: 366 }, { id: 'hay', x: 262, y: 378 }, { id: 'can', x: 22, y: 360 }, { id: 'can', x: 38, y: 368 }, { id: 'trough', x: 238, y: 416 }, { id: 'barrow', x: 350, y: 520 }, { ...HOMES.bunny } ] },
      yard: { paint: 0, store: {}, items: [
        { id: 'cherry', x: 330, y: 418 }, { id: 'fence', x: 296, y: 440 }, { id: 'fence', x: 366, y: 440 }, { id: 'mailbox', x: 236, y: 462 }, { id: 'flowers', x: 60, y: 500 } ] },
    };
  }

  // the level thresholds used by saves before version 4
  const OLD_LEVELS = [0, 12, 40, 90, 170, 280, 430, 620, 860, 1150];
  // keeps the level she had, and how far she was towards the next one
  function convertXp(xp) {
    let l = 0; while (l < OLD_LEVELS.length && xp >= OLD_LEVELS[l]) l++;
    const span = LEVELS[l] - LEVELS[l - 1];
    const extra = l < OLD_LEVELS.length ? (xp - OLD_LEVELS[l - 1]) / (OLD_LEVELS[l] - OLD_LEVELS[l - 1]) * span : Math.min(xp - OLD_LEVELS[l - 1], span - 1);
    return LEVELS[l - 1] + Math.floor(extra);
  }

  // Fill in anything an older save is missing, so updates never break her farm
  function loadGame(json) {
    const base = newGame();
    let s; try { s = JSON.parse(json); } catch (e) { return base; }
    if (!s || typeof s !== 'object' || !s.v) return base;
    const out = Object.assign(base, s);
    out.look = Object.assign(newGame().look, s.look);
    out.room = Object.assign(newGame().room, s.room);
    out.yard = Object.assign(newGame().yard, s.yard);
    out.field = Object.assign(newGame().field, s.field);
    out.plots = Array.from({ length: MAX_PLOTS }, (_, i) => { const p = (s.plots || [])[i]; return p && CROPS[p.crop] ? p : null; });
    // v1 had the garden and the crops on one screen; the garden now has its own, with the house lower down
    if (s.v < 2) { out.yard.items.forEach(it => { it.y += 100; }); }
    // v3 made the farm decoratable; a chicken she already has gets its coop
    if (s.v < 3 && out.animals.some(a => a.kind === 'chicken')) out.field.items.push({ ...HOMES.chicken });
    // v4 has steeper levels: keep hers, with no panels or pay for levels already reached
    if (s.v < 4) {
      out.xp = convertXp(Math.max(0, +s.xp || 0));
      out.seen = levelOf(out.xp);
      if (!CROPS[out.lastSeed] || CROPS[out.lastSeed].level > out.seen) out.lastSeed = 'radish';
    }
    // v5 has a new starting character: everyone gets the blazer, and only a look nobody has changed is replaced
    if (s.v < 5) {
      const look = { ...OLD_LOOK, ...s.look };
      const untouched = Object.keys(OLD_LOOK).every(k => look[k] === OLD_LOOK[k]);
      out.look = untouched ? { ...NEW_LOOK } : { ...look, jewelry: 'none', jewelryColor: 0 };
      if (!out.owned.includes('blazer')) out.owned = [...out.owned, 'blazer'];
    }
    const known = id => CROPS[id] || GIFTS[id];
    out.orders = (Array.isArray(out.orders) ? out.orders : []).slice(0, ORDERS).map(o => o && (o.want ? Object.keys(o.want).every(known) && o : o.at && o) || null);
    out.v = 5;
    return out;
  }

  root.Game = { MIN, HOUR, CROPS, LEVELS, LEVEL_PAY, SHOP, ORDERS, ORDER_WAIT, ORDER_BONUS, GIFT_XP, gainXp, unlocks, makeOrder, fillOrders, canDeliver, deliver, swapOrder, ANIMALS, HOMES, GIFTS, FEED_COST, PET_EVERY, MAX_HEARTS, MAX_PLOTS, START_PLOTS, PLOT_PRICES, MIN_HEALTH,
    newPlant, advance, isRipe, progress, stage, timeLeft, value, levelOf, levelProgress, newAnimal, giftReady, giftLeft, giftValue, addToBasket, newGame, loadGame };
  if (typeof module !== 'undefined') module.exports = root.Game;
})(typeof window !== 'undefined' ? window : globalThis);
