// Game rules and data. No drawing or DOM in here, so it can be tested in Node.
(function (root) {
  const MIN = 60e3, HOUR = 60 * MIN;

  // grow: time to ripen when watered. Radish seeds are free so nobody can get stuck.
  const CROPS = {
    radish:     { name: 'Radish',     grow: 1 * MIN,   cost: 0,  sell: 2,   xp: 1,  level: 1 },
    strawberry: { name: 'Strawberry', grow: 3 * MIN,   cost: 4,  sell: 10,  xp: 2,  level: 1 },
    tulip:      { name: 'Tulip',      grow: 10 * MIN,  cost: 8,  sell: 22,  xp: 4,  level: 2 },
    carrot:     { name: 'Carrot',     grow: 20 * MIN,  cost: 12, sell: 34,  xp: 6,  level: 3 },
    blueberry:  { name: 'Blueberry',  grow: 40 * MIN,  cost: 20, sell: 58,  xp: 9,  level: 4 },
    lavender:   { name: 'Lavender',   grow: 90 * MIN,  cost: 30, sell: 94,  xp: 13, level: 5 },
    rose:       { name: 'Rose',       grow: 3 * HOUR,  cost: 45, sell: 150, xp: 18, level: 7 },
    pumpkin:    { name: 'Pumpkin',    grow: 8 * HOUR,  cost: 70, sell: 250, xp: 26, level: 9 },
  };
  // the grow times of saves before version 6
  const OLD_GROW = { radish: 1, strawberry: 5, tulip: 15, carrot: 30, blueberry: 60, lavender: 120, rose: 240, pumpkin: 480 };
  const KINDS = Object.keys(CROPS); // one per plant; the other flower colors are added below

  /* ---------- flower colors ---------- */
  // Tulips and roses come in eight colors. 'tulip' and 'rose' themselves are the pink ones,
  // and the rest are extra crops such as 'tulip.lilac', so beds and baskets treat them like any crop.
  const FLOWERS = ['tulip', 'rose'];
  const COLORS = {
    pink: { name: 'Pink', mult: 1, hex: '#F9A3BC' }, yellow: { name: 'Yellow', mult: 1, hex: '#FFD66B' }, sky: { name: 'Sky', mult: 1, hex: '#9FCBEF' },
    peach: { name: 'Peach', mult: 1.5, hex: '#FFB48E' }, lilac: { name: 'Lilac', mult: 1.5, hex: '#C3A1EA' }, mint: { name: 'Mint', mult: 1.5, hex: '#9FDDBE' },
    berry: { name: 'Berry', mult: 2, hex: '#C9548A' }, rainbow: { name: 'Rainbow', mult: 5, hex: '#FFC3E0' },
  };
  const SEED_COLORS = ['pink', 'yellow', 'sky'], MIXED = ['peach', 'lilac', 'mint', 'berry'];
  const colorId = (kind, color) => color === 'pink' ? kind : kind + '.' + color;
  for (const kind of FLOWERS) {
    const base = CROPS[kind];
    for (const [color, c] of Object.entries(COLORS)) {
      const id = colorId(kind, color);
      // seeds are priced to match: the profit grows more gently than what the flower sells for
      const sell = Math.round(base.sell * c.mult), cost = sell - Math.round((base.sell - base.cost) * Math.sqrt(c.mult));
      if (color !== 'pink') CROPS[id] = { name: `${c.name} ${kind}`, grow: base.grow, cost, sell, xp: base.xp, level: base.level };
      Object.assign(CROPS[id], { kind, color });
    }
  }
  const kindOfCrop = id => CROPS[id] ? CROPS[id].kind || id : id;
  // what two different colors can make together, or null
  function mix(a, b) {
    if (a === b) return null;
    const is = (x, y) => (a === x && b === y) || (a === y && b === x);
    if (is('pink', 'yellow')) return 'peach';
    if (is('pink', 'sky')) return 'lilac';
    if (is('yellow', 'sky')) return 'mint';
    if (is('pink', 'lilac')) return 'berry';
    return MIXED.includes(a) && MIXED.includes(b) ? 'rainbow' : null;
  }
  // reaching LEVELS[N - 1] experience makes her level N
  const LEVELS = [0, 20, 70, 170, 400, 850, 1700, 3000, 5000, 8000, 12000, 17000];
  // the thresholds of saves of versions 4 and 5
  const V5_LEVELS = [0, 20, 70, 160, 320, 600, 1100, 1900, 3000, 4500, 6500, 9000];
  const LEVEL_PAY = 25; // coins for reaching level N are LEVEL_PAY * N

  const ANIMALS = {
    bunny:   { name: 'Bunny',   call: 'Mochi',   price: 0,    level: 1, every: 1 * HOUR, gift: 'clover', sell: 14 },
    chicken: { name: 'Chicken', call: 'Biscuit', price: 150,  level: 2, every: 30 * MIN, gift: 'egg',    sell: 12 },
    cat:     { name: 'Cat',     call: 'Latte',   price: 300,  level: 4, every: 2 * HOUR, gift: 'shell',  sell: 26 },
    cow:     { name: 'Cow',     call: 'Peony',   price: 450,  level: 5, every: 3 * HOUR, gift: 'milk',   sell: 45 },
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
    lights: [900, 6], rugHeart: [1000, 6], beehive: [1100, 6],
    peach: [1300, 7], arch: [1300, 7],
    bed: [4400, 9], picnic: [3000, 9], fountain: [5000, 10], tractor: [5000, 11], topiary: [4000, 12], cherry: [4000, 12],
  };
  const WALL_PRICES = { stripes: [0, 1], cream: [70, 2], gingham: [220, 3], hearts: [260, 4], daisies: [3000, 10], lilac: [3000, 11] };
  const FLOOR_PRICES = { oak: [0, 1], white: [280, 4], check: [1100, 8], carpet: [4000, 11] };
  const OUTFIT_PRICES = { blazer: [0, 1], sundress: [0, 1], overalls: [0, 1], pajama: [220, 3], cardigan: [300, 4], berry: [1300, 6], sailor: [1300, 8], coquette: [4800, 10], gown: [5000, 12] };
  const SHOE_PRICES = { mary: [0, 1], boots: [65, 1], bunny: [220, 4], ballet: [250, 5] };
  const HAT_PRICES = { none: [0, 1], bow: [0, 1], straw: [75, 1], beret: [120, 3], crown: [260, 5], ears: [1000, 6], tiara: [4400, 9] };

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

  const DRY_AFTER = 0.7;    // soil stays damp for 70% of the grow time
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
      ...KINDS.filter(id => CROPS[id].level === level).map(id => ({ kind: 'crop', id })),
      ...Object.keys(ANIMALS).filter(id => ANIMALS[id].level === level).map(id => ({ kind: 'animal', id })),
      ...Object.entries(SHOP).flatMap(([kind, table]) => of(kind, table)),
    ];
  }

  /* ---------- the basket, counted by plant: any color of tulip is a tulip ---------- */
  const idsOf = (s, id) => FLOWERS.includes(id) ? Object.keys(s.basket).filter(k => kindOfCrop(k) === id) : s.basket[id] ? [id] : [];
  const count = (s, id) => idsOf(s, id).reduce((t, k) => t + s.basket[k].n, 0);
  const has = (s, want) => Object.entries(want).every(([id, n]) => count(s, id) >= n);
  // Take n of something, the cheapest first so rare colors are kept. Returns what was taken, or null.
  function take(s, id, n) {
    if (count(s, id) < n) return null;
    const out = [];
    for (const k of idsOf(s, id).sort((a, b) => s.basket[a].v / s.basket[a].n - s.basket[b].v / s.basket[b].n)) {
      const b = s.basket[k], m = Math.min(n, b.n), v = Math.round(b.v * m / b.n);
      b.n -= m; b.v -= v; if (!b.n) delete s.basket[k];
      out.push({ id: k, n: m, v }); n -= m;
      if (!n) break;
    }
    return out;
  }
  const takeAll = (s, want) => has(s, want) ? Object.entries(want).flatMap(([id, n]) => take(s, id, n)) : null;
  function putBack(s, list) {
    for (const x of list || []) { const b = s.basket[x.id] || (s.basket[x.id] = { n: 0, v: 0 }); b.n += x.n; b.v += x.v; }
  }
  const worth = list => list.reduce((t, x) => t + x.v, 0);

  /* ---------- the café ---------- */
  // Recipes come from the start, from a level, or from a neighbor's heart.
  const RECIPES = {
    jam:     { name: 'Strawberry jam',    needs: { strawberry: 3 },           steps: ['stir', 'fill'],       xp: 8 },
    posy:    { name: 'Tulip posy',        needs: { tulip: 3 },                steps: ['arrange', 'ribbon'],  xp: 12, level: 2 },
    cake:    { name: 'Carrot cake',       needs: { carrot: 2, egg: 1 },       steps: ['stir', 'decorate'],   xp: 18, from: ['waffles', 1] },
    muffins: { name: 'Blueberry muffins', needs: { blueberry: 3, egg: 1 },    steps: ['fill', 'decorate'],   xp: 30, from: ['waffles', 3] },
    shake:   { name: 'Strawberry shake',  needs: { strawberry: 3, milk: 1 },  steps: ['fill', 'stir'],       xp: 14, from: ['waffles', 4] },
    bouquet: { name: 'Rose bouquet',      needs: { rose: 2, lavender: 1 },    steps: ['arrange', 'ribbon'],  xp: 50, from: ['poppy', 3] },
  };
  const TREAT_MARKUP = 1.8, STAR_BONUS = [0, 0, 0.15, 0.3], QUICK_AFTER = 3, QUICK_STARS = 2;
  const friendly = v => v < 20 ? Math.round(v) : 5 * Math.round(v / 5);
  const sellOf = id => CROPS[id] ? CROPS[id].sell : (Object.values(ANIMALS).find(a => a.gift === id) || {}).sell;
  // what a treat made from ordinary, healthy ingredients sells for
  const treatBase = id => friendly(TREAT_MARKUP * Object.entries(RECIPES[id].needs).reduce((t, [k, n]) => t + n * sellOf(k), 0));
  const treatValue = (taken, stars) => Math.round(friendly(TREAT_MARKUP * worth(taken)) * (1 + STAR_BONUS[stars]));
  const knows = (s, id) => { const r = RECIPES[id]; return r.from ? s.friends[r.from[0]].seen >= r.from[1] : levelOf(s.xp) >= (r.level || 1); };
  // can she grow or collect this now? Returns null if so, or what is missing
  function missing(s, id) {
    if (CROPS[id]) return CROPS[id].level <= levelOf(s.xp) ? null : { level: CROPS[id].level, id };
    if (RECIPES[id]) {
      if (!knows(s, id)) return { recipe: id };
      for (const k in RECIPES[id].needs) { const m = missing(s, k); if (m) return m; }
      return null;
    }
    const kind = Object.keys(ANIMALS).find(k => ANIMALS[k].gift === id);
    return s.animals.some(a => a.kind === kind) ? null : { animal: kind, id };
  }
  const canCook = (s, id) => knows(s, id) && has(s, RECIPES[id].needs);
  // Ingredients leave the basket when she starts, and are kept in the save until the treat is done
  function startCook(s, id) {
    if (s.cooking || !canCook(s, id)) return null;
    const taken = takeAll(s, RECIPES[id].needs);
    s.cooking = { id, taken };
    return taken;
  }
  function cancelCook(s) { if (s.cooking) putBack(s, s.cooking.taken); s.cooking = null; }
  function finishCook(s, stars) {
    if (!s.cooking) return null;
    const { id, taken } = s.cooking, v = treatValue(taken, stars);
    s.cooking = null; addToBasket(s, id, v); s.made[id] = (s.made[id] || 0) + 1;
    return { id, taken, stars, v, levels: gainXp(s, RECIPES[id].xp) };
  }
  // one to three stars for letting go near the line; both are fractions of the jar
  const fillStars = (level, line) => { const d = Math.abs(level - line); return d <= 0.035 ? 3 : d <= 0.12 ? 2 : 1; };

  /* ---------- neighbors ---------- */
  const NEIGHBORS = {
    poppy:   { name: 'Poppy',   loves: ['posy', 'bouquet'], likes: ['tulip', 'rose', 'lavender'] },
    waffles: { name: 'Waffles', loves: ['jam', 'cake', 'muffins', 'shake'], likes: ['strawberry', 'blueberry', 'egg', 'milk'] },
  };
  const HEARTS = [10, 40, 100, 200, 340, 520];
  const WISH_WAIT = 8 * MIN, WISH_BONUS = 1.5, WISH_PTS = 10, LOVE_PTS = 15, CHAT_PTS = 5, GIFT_XP = 3;
  // what each heart gives, besides the scene
  const REWARDS = {
    poppy: [[{ hat: 'clips' }], [{ item: 'cart', place: 'yard' }], [{ recipe: 'bouquet' }], [{ outfit: 'florist' }], [{ item: 'butterflies', place: 'yard' }], [{ hat: 'fox' }, { item: 'photoPoppy', place: 'room' }]],
    waffles: [[{ recipe: 'cake' }], [{ item: 'honeypot', place: 'room' }], [{ recipe: 'muffins' }], [{ recipe: 'shake' }], [{ outfit: 'sweater' }], [{ hat: 'bear' }, { item: 'photoWaffles', place: 'room' }]],
  };
  const newFriend = () => ({ pts: 0, seen: 0, done: 0, met: false, wish: null, at: 0, chatDay: '', said: -1, last: '' });

  function grant(s, r) {
    if (r.recipe) return;
    if (r.item) { const store = s[r.place].store; if (!store[r.item] && !s[r.place].items.some(i => i.id === r.item)) store[r.item] = 1; return; }
    const id = r.hat || r.outfit; if (!s.owned.includes(id)) s.owned.push(id);
  }
  const heartDue = (s, who) => { const f = s.friends[who]; return f.seen < HEARTS.length && f.pts >= HEARTS[f.seen]; };
  // hands over the next heart's rewards, once; returns which heart it was
  function claimHeart(s, who) {
    if (!heartDue(s, who)) return 0;
    const n = ++s.friends[who].seen;
    REWARDS[who][n - 1].forEach(r => grant(s, r));
    return n;
  }
  // Waffles drops by once Poppy has had her first wish
  const around = (s, who) => who === 'poppy' || s.friends.poppy.done > 0;

  // a wish only ever asks for things she can make, grow or collect right now
  function makeWish(s, who, rng = Math.random) {
    const f = s.friends[who], n = NEIGHBORS[who];
    if (!f.done) return who === 'poppy' ? { want: { jam: 1 } } : { want: { strawberry: 2 } };
    const roll = list => list[Math.floor(rng() * list.length)];
    // favorites come up more often
    const weigh = list => list.flatMap(id => n.loves.includes(id) || n.likes.includes(id) ? [id, id] : [id]);
    const treats = Object.keys(RECIPES).filter(id => !missing(s, id));
    const level = levelOf(s.xp);
    // radishes are for the very start, and slow crops wait until she has beds to spare
    const crops = KINDS.filter(id => CROPS[id].level <= level && (id !== 'radish' || level < 2));
    const gifts = s.animals.filter(a => ANIMALS[a.kind]).map(a => ANIMALS[a.kind].gift);
    let want;
    if (treats.length && rng() < 0.55) {
      const id = roll(weigh(treats));
      want = { [id]: (id === 'jam' || id === 'posy') && rng() < 0.25 ? 2 : 1 };
    } else {
      const first = roll(weigh([...crops, ...gifts]));
      if (gifts.includes(first)) {
        want = { [first]: 1 }; want[roll(crops)] = 1 + Math.floor(rng() * 2);
      } else {
        const big = CROPS[first].grow > 20 * MIN;
        want = { [first]: 2 + Math.floor(rng() * (big ? 2 : 3)) };
        if (rng() < 0.3) { const second = roll([...crops, ...gifts].filter(id => id !== first)); if (second) { want[first] = 2; want[second] = gifts.includes(second) ? 1 : 2; } }
      }
    }
    // never the same wish twice running
    if (f.prev === Object.keys(want).join() && rng() < 0.8) return makeWish({ ...s, friends: { ...s.friends, [who]: { ...f, prev: '' } } }, who, rng);
    return { want };
  }
  // bring neighbors back when their wait is over; true if anyone arrived
  function visit(s, now, rng) {
    let changed = false;
    for (const who in NEIGHBORS) {
      const f = s.friends[who];
      if (f.wish || !around(s, who)) continue;
      if (f.at - now > WISH_WAIT) { f.at = now + WISH_WAIT; changed = true; }
      if (now < f.at) continue;
      f.wish = makeWish(s, who, rng); changed = true;
    }
    return changed;
  }
  // what granting a wish pays: 1.5 times what the things are worth, and more friendship for a favorite
  function reward(s, who) {
    const w = s.friends[who].wish; if (!w) return null;
    let value = 0, xp = 0, loved = false;
    for (const [id, n] of Object.entries(w.want)) {
      // value what she would actually hand over, and an ordinary price for what she doesn't have yet
      const copy = { basket: JSON.parse(JSON.stringify(s.basket)) }, m = Math.min(n, count(copy, id));
      value += (m ? worth(take(copy, id, m)) : 0) + (n - m) * (RECIPES[id] ? treatBase(id) : sellOf(id));
      xp += n * (RECIPES[id] ? RECIPES[id].xp : CROPS[id] ? CROPS[id].xp : GIFT_XP);
      if (NEIGHBORS[who].loves.includes(id)) loved = true;
    }
    return { coins: Math.round(value * WISH_BONUS), xp: Math.max(1, xp), pts: loved ? LOVE_PTS : WISH_PTS, loved };
  }
  const canGive = (s, who) => !!s.friends[who].wish && has(s, s.friends[who].wish.want);
  function give(s, who, now) {
    if (!canGive(s, who)) return null;
    const f = s.friends[who], r = reward(s, who), want = f.wish.want;
    takeAll(s, want);
    s.coins += r.coins; f.pts += r.pts; f.done++; f.prev = Object.keys(want).join(); f.wish = null; f.at = now + WISH_WAIT;
    f.last = Object.keys(want).find(id => RECIPES[id]) || f.last;
    r.levels = gainXp(s, r.xp);
    return r;
  }
  function swapWish(s, who, now) { const f = s.friends[who]; if (!f.wish || !f.done) return false; f.prev = Object.keys(f.wish.want).join(); f.wish = null; f.at = now + WISH_WAIT; return true; }
  // the first chat of a day is worth a little friendship
  function chat(s, who, day) { const f = s.friends[who]; if (f.chatDay === day) return 0; f.chatDay = day; f.pts += CHAT_PTS; return CHAT_PTS; }

  /* ---------- sowing, ripening, picking and breeding ---------- */
  const CHANCE = 0.4, SURE = 3, RAINBOW_CHANCE = 0.2, RAINBOW_SURE = 6, EXTRA_CHANCE = 0.3;
  const colorsOf = (s, kind) => Object.keys(COLORS).filter(c => SEED_COLORS.includes(c) || s.found.includes(colorId(kind, c)));
  const canSow = (s, id) => !!CROPS[id] && CROPS[id].level <= levelOf(s.xp) && (!CROPS[id].color || colorsOf(s, CROPS[id].kind).includes(CROPS[id].color));
  // beds left, right, above and below; the field is four wide
  const beside = (s, i) => [i % 4 ? i - 1 : -1, i % 4 < 3 ? i + 1 : -1, i - 4, i + 4].filter(j => j >= 0 && j < s.open);
  // the color a plant was sown as, even if it has since bloomed into another
  const sown = p => p.was || CROPS[p.crop].color;
  // what the plants in two beds could make, or null
  function pairOf(s, i, j) {
    const a = s.plots[i], b = s.plots[j];
    if (!a || !b || !CROPS[a.crop].kind || CROPS[a.crop].kind !== CROPS[b.crop].kind) return null;
    return mix(sown(a), sown(b));
  }
  // every touching pair, once each
  const pairs = s => s.plots.flatMap((p, i) => beside(s, i).filter(j => j > i && pairOf(s, i, j)).map(j => [i, j, pairOf(s, i, j)]));
  // Decide, once, what each newly ripe flower does. The answer is kept on the plant.
  function breed(s, rng = Math.random) {
    const done = [];
    s.plots.forEach((p, i) => {
      if (!p || p.bred || !CROPS[p.crop].kind || !isRipe(p)) return;
      p.bred = true;
      const kind = CROPS[p.crop].kind, known = c => s.found.includes(colorId(kind, c));
      const options = beside(s, i).map(j => pairOf(s, i, j)).filter(Boolean);
      if (!options.length) return;
      // a color she hasn't found comes first, counting one already waiting in a bed as found
      const waiting = c => s.plots.some(q => q && q.bloom && q.crop === colorId(kind, c));
      const color = options.find(c => !known(c) && !waiting(c));
      if (!color) { if (rng() < EXTRA_CHANCE) { p.extra = 1; done.push({ i, extra: true }); } return; }
      const id = colorId(kind, color), rare = color === 'rainbow', tries = (s.tries[id] || 0) + 1;
      if (tries < (rare ? RAINBOW_SURE : SURE) && rng() >= (rare ? RAINBOW_CHANCE : CHANCE)) { s.tries[id] = tries; return; }
      delete s.tries[id];
      p.was = CROPS[p.crop].color; p.crop = id; p.bloom = true;
      done.push({ i, id });
    });
    return done;
  }
  // bring every bed up to date, then let new blooms happen
  function ripen(s, now, rng) { s.plots.forEach(p => advance(p, now)); return breed(s, rng); }

  const ALBUM_REWARDS = { tulip: { item: 'crownarch', place: 'yard' }, rose: { outfit: 'rosegown' } };
  const albumCount = (s, kind) => colorsOf(s, kind).length;
  // Pick a ripe bed. A special bloom adds its color to the album and gives a vase of it.
  function pick(s, i) {
    const p = s.plots[i]; if (!p || !isRipe(p)) return null;
    const n = 1 + (p.extra || 0), v = value(p), id = p.crop, c = CROPS[id];
    for (let k = 0; k < n; k++) addToBasket(s, id, v);
    s.plots[i] = null;
    const isNew = !!p.bloom && !s.found.includes(id);
    if (isNew) {
      s.found.push(id); s.fresh.push(id);
      grant(s, { item: 'vase.' + id, place: 'room' });
      if (albumCount(s, c.kind) === Object.keys(COLORS).length) grant(s, ALBUM_REWARDS[c.kind]);
    }
    return { id, n, v, isNew, levels: gainXp(s, c.xp * n) };
  }
  // put a seed in an empty bed and pay for it
  function sow(s, i, id, now) {
    if (i >= s.open || s.plots[i] || !canSow(s, id) || s.coins < CROPS[id].cost) return false;
    s.coins -= CROPS[id].cost; s.plots[i] = newPlant(id, now);
    // the very first strawberries are nearly grown, so the first jam isn't a long wait
    if (s.tut && !s.friends.poppy.done && id === 'strawberry') s.plots[i].grown = CROPS[id].grow * 0.75;
    return true;
  }

  // the starting look of saves before version 5, and the one new games start with
  const OLD_LOOK = { skin: 1, hair: 'long', hairColor: 0, glasses: 'round', glassesColor: 0, outfit: 'sundress', outfitColor: 0, shoes: 'mary', shoesColor: 0, hat: 'bow', hatColor: 0 };
  const NEW_LOOK = { skin: 2, hair: 'curtain', hairColor: 0, glasses: 'round', glassesColor: 5, jewelry: 'both', jewelryColor: 0, outfit: 'blazer', outfitColor: 9, shoes: 'mary', shoesColor: 0, hat: 'bow', hatColor: 0 };

  // the mailbox. letters.js has the rules and the words; this is only what gets saved.
  const newMail = () => ({ day: 0, welcomed: false, inbox: [], waiting: [], sent: {}, history: [], said: {}, favors: {}, draft: null, seq: 0, suitcase: false });
  const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  const str = v => typeof v === 'string' ? v : '';
  const list = v => Array.isArray(v) ? v : Object.values(obj(v));
  const KEPT = ['story', 'card', 'animal', 'note', 'thanks', 'private'];
  const INSIDE = ['', 'coins', 'bouquet', 'bow'];
  // Reads whatever was saved and keeps every letter that can still be read.
  // A private letter is kept as long as its words are there, whatever else is wrong with it.
  function loadMail(saved) {
    const m = obj(saved), out = newMail(), ids = new Set();
    const unique = id => { let k = str(id) || 'x'; while (ids.has(k)) k += '_'; ids.add(k); return k; };
    const words = l => ({ from: str(l.from), text: str(l.text), inside: INSIDE.includes(l.inside) ? l.inside : '', h: str(l.h) });
    out.inbox = list(m.inbox).map(obj).map(l => {
      const kind = KEPT.includes(l.kind) ? l.kind : typeof l.text === 'string' ? 'private' : '';
      if (!kind || (kind === 'private' ? !str(l.text) : typeof l.key !== 'string')) return null;
      const base = { id: unique(l.id), kind, day: Number.isFinite(l.day) ? l.day : 0, read: !!l.read, fav: !!l.fav, taken: !!l.taken };
      if (kind === 'private') return { ...base, ...words(l) };
      return { ...base, key: l.key, who: str(l.who), reply: Number.isInteger(l.reply) ? l.reply : -1, ps: Array.isArray(l.ps) && typeof l.ps[0] === 'string' && Number.isInteger(l.ps[1]) ? [l.ps[0], l.ps[1]] : null, vars: obj(l.vars), gift: l.gift ? obj(l.gift) : null };
    }).filter(Boolean);
    out.waiting = list(m.waiting).map(obj).filter(l => str(l.text)).map(l => ({ id: unique(l.id), ...words(l), on: /^\d{4}-\d\d-\d\d$/.test(l.on) ? l.on : '', at: Number.isFinite(l.at) ? l.at : 0, via: l.via === 'code' ? 'code' : 'desk' }));
    out.day = Number.isFinite(m.day) ? m.day : 0;
    out.seq = Number.isFinite(m.seq) ? m.seq : 0;
    out.suitcase = !!m.suitcase;
    // letters that are here have certainly been sent, even if the record of it was lost
    out.welcomed = !!m.welcomed || out.inbox.some(l => l.key === 'welcome');
    for (const [k, v] of Object.entries(obj(m.sent))) if (Number.isFinite(v)) out.sent[k] = v;
    for (const l of out.inbox) if (l.key && !(l.key in out.sent)) out.sent[l.key] = l.day;
    out.history = list(m.history).filter(k => typeof k === 'string').slice(-12);
    for (const [who, q] of Object.entries(obj(m.said))) out.said[who] = list(q).filter(x => Array.isArray(x) && typeof x[0] === 'string' && Number.isInteger(x[1]));
    for (const [k, v] of Object.entries(obj(m.favors))) out.favors[k] = { done: Number.isFinite(obj(v).done) ? v.done : 0, thanked: !!obj(v).thanked };
    if (m.draft && typeof m.draft === 'object') { const d = m.draft; out.draft = { id: str(d.id), from: str(d.from), text: str(d.text), mode: d.mode === 'date' ? 'date' : 'next', date: str(d.date), inside: INSIDE.includes(d.inside) ? d.inside : '' }; }
    return out;
  }

  function newGame() {
    return {
      v: 7, mail: newMail(), name: '', farm: '', coins: 150, xp: 0, seen: 1, sound: true, lastSeed: 'strawberry',
      open: START_PLOTS, plots: Array(MAX_PLOTS).fill(null), basket: {}, animals: [newAnimal('bunny')],
      friends: { poppy: newFriend(), waffles: newFriend() }, found: [], tries: {}, fresh: [], made: {}, design: {}, cooking: null, tut: true,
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
  function convertXp(xp, from, to) {
    let l = 0; while (l < from.length && xp >= from[l]) l++;
    const span = l < to.length ? to[l] - to[l - 1] : Infinity;
    const extra = l < from.length ? (xp - from[l - 1]) / (from[l] - from[l - 1]) * span : Math.min(xp - from[l - 1], span - 1);
    return to[l - 1] + Math.floor(extra);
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
      out.xp = convertXp(Math.max(0, +s.xp || 0), OLD_LEVELS, V5_LEVELS);
      out.seen = V5_LEVELS.filter(x => out.xp >= x).length;
      if (!CROPS[out.lastSeed] || CROPS[out.lastSeed].level > out.seen) out.lastSeed = 'radish';
    }
    // v5 has a new starting character: everyone gets the blazer, and only a look nobody has changed is replaced
    if (s.v < 5) {
      const look = { ...OLD_LOOK, ...s.look };
      const untouched = Object.keys(OLD_LOOK).every(k => look[k] === OLD_LOOK[k]);
      out.look = untouched ? { ...NEW_LOOK } : { ...look, jewelry: 'none', jewelryColor: 0 };
      if (!out.owned.includes('blazer')) out.owned = [...out.owned, 'blazer'];
    }
    // v6 has the caf\u00e9 and neighbors in place of market orders, faster crops and flower colors
    if (s.v < 6) {
      // a plant stays just as far along under its new grow time
      out.plots = out.plots.map(p => p && { ...p, grown: Math.min(CROPS[p.crop].grow, p.grown * CROPS[p.crop].grow / (OLD_GROW[p.crop] * MIN)), bred: p.grown >= OLD_GROW[p.crop] * MIN });
      delete out.orders;
      out.tut = false; // someone who already farms needs no showing around
      // levels got steeper again: the same level, and the same way towards the next
      out.xp = convertXp(Math.max(0, +out.xp || 0), V5_LEVELS, LEVELS);
    }
    for (const who in NEIGHBORS) out.friends[who] = Object.assign(newFriend(), (s.friends || {})[who]);
    // closed in the middle of cooking: the ingredients go back
    if (out.cooking) cancelCook(out);
    // v7 has the mailbox
    out.mail = loadMail(s.mail);
    out.v = 7;
    return out;
  }

  root.Game = { MIN, HOUR, CROPS, KINDS, OLD_GROW, FLOWERS, COLORS, SEED_COLORS, MIXED, colorId, kindOfCrop, mix, LEVELS, LEVEL_PAY, SHOP, gainXp, unlocks,
    ANIMALS, HOMES, GIFTS, FEED_COST, PET_EVERY, MAX_HEARTS, MAX_PLOTS, START_PLOTS, PLOT_PRICES, MIN_HEALTH, DRY_AFTER,
    newPlant, advance, isRipe, progress, stage, timeLeft, value, levelOf, levelProgress, newAnimal, giftReady, giftLeft, giftValue, addToBasket,
    count, has, take, takeAll, putBack, worth, RECIPES, STAR_BONUS, QUICK_AFTER, QUICK_STARS, TREAT_MARKUP, sellOf, treatBase, treatValue, knows, missing, canCook, startCook, cancelCook, finishCook, fillStars,
    NEIGHBORS, HEARTS, REWARDS, WISH_WAIT, WISH_BONUS, WISH_PTS, LOVE_PTS, CHAT_PTS, GIFT_XP, grant, heartDue, claimHeart, around, makeWish, visit, reward, canGive, give, swapWish, chat,
    CHANCE, SURE, RAINBOW_CHANCE, RAINBOW_SURE, EXTRA_CHANCE, colorsOf, canSow, beside, pairOf, pairs, breed, ripen, ALBUM_REWARDS, albumCount, pick, sow, newGame, loadGame, newMail, loadMail };
  if (typeof module !== 'undefined') module.exports = root.Game;
})(typeof window !== 'undefined' ? window : globalThis);
