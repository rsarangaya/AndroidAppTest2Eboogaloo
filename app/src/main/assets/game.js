// Game rules and data. No drawing or DOM in here, so it can be tested in Node.
(function (root) {
  const MIN = 60e3, HOUR = 60 * MIN;

  // grow: time to ripen when watered. Radish seeds are free so nobody can get stuck.
  const CROPS = {
    radish:     { name: 'Radish',     grow: 1 * MIN,   cost: 0,  sell: 5,   xp: 1,  level: 1 },
    strawberry: { name: 'Strawberry', grow: 5 * MIN,   cost: 5,  sell: 16,  xp: 2,  level: 1 },
    tulip:      { name: 'Tulip',      grow: 15 * MIN,  cost: 10, sell: 32,  xp: 4,  level: 1 },
    carrot:     { name: 'Carrot',     grow: 30 * MIN,  cost: 15, sell: 50,  xp: 6,  level: 2 },
    blueberry:  { name: 'Blueberry',  grow: 1 * HOUR,  cost: 25, sell: 82,  xp: 9,  level: 3 },
    lavender:   { name: 'Lavender',   grow: 2 * HOUR,  cost: 40, sell: 135, xp: 13, level: 4 },
    rose:       { name: 'Rose',       grow: 4 * HOUR,  cost: 60, sell: 210, xp: 18, level: 5 },
    pumpkin:    { name: 'Pumpkin',    grow: 8 * HOUR,  cost: 90, sell: 330, xp: 26, level: 6 },
  };
  const LEVELS = [0, 12, 40, 90, 170, 280, 430, 620, 860, 1150];

  const ANIMALS = {
    bunny:   { name: 'Bunny',   call: 'Mochi',   price: 0,   every: 30 * MIN, gift: 'clover', sell: 14 },
    chicken: { name: 'Chicken', call: 'Biscuit', price: 60,  every: 20 * MIN, gift: 'egg',    sell: 12 },
    cat:     { name: 'Cat',     call: 'Latte',   price: 120, every: 45 * MIN, gift: 'shell',  sell: 22 },
    cow:     { name: 'Cow',     call: 'Peony',   price: 220, every: 1 * HOUR, gift: 'milk',   sell: 34 },
    sheep:   { name: 'Sheep',   call: 'Taffy',   price: 350, every: 2 * HOUR, gift: 'wool',   sell: 60 },
  };
  // where each animal's own little house goes when it arrives
  const HOMES = { bunny: { id: 'hutch', x: 58, y: 446 }, chicken: { id: 'coop', x: 334, y: 456 } };
  const GIFTS = { clover: 'Lucky clover', egg: 'Egg', shell: 'Seashell', milk: 'Strawberry milk', wool: 'Pink wool' };
  const FEED_COST = 2, PET_EVERY = 1 * HOUR, MAX_HEARTS = 5;

  const START_PLOTS = 6, MAX_PLOTS = 12;
  const PLOT_PRICES = [60, 90, 130, 180, 240, 300];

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

  function newGame() {
    return {
      v: 3, name: '', farm: '', coins: 60, xp: 0, sound: true, lastSeed: 'radish',
      open: START_PLOTS, plots: Array(MAX_PLOTS).fill(null), basket: {}, animals: [newAnimal('bunny')],
      look: { skin: 1, hair: 'long', hairColor: 0, glasses: 'round', glassesColor: 0, outfit: 'sundress', outfitColor: 0, shoes: 'mary', shoesColor: 0, hat: 'bow', hatColor: 0 },
      owned: ['sundress', 'overalls', 'mary', 'bow'],
      room: { wall: 'stripes', floor: 'oak', walls: ['stripes'], floors: ['oak'], store: {}, items: [
        { id: 'window', x: 285, y: 330 }, { id: 'rugRound', x: 215, y: 660 }, { id: 'bed', x: 105, y: 570 }, { id: 'plant', x: 340, y: 515 } ] },
      field: { barn: 0, store: {}, items: [
        { id: 'hay', x: 226, y: 366 }, { id: 'hay', x: 262, y: 378 }, { id: 'can', x: 22, y: 360 }, { id: 'can', x: 38, y: 368 }, { id: 'trough', x: 238, y: 416 }, { id: 'barrow', x: 350, y: 520 }, { ...HOMES.bunny } ] },
      yard: { paint: 0, store: {}, items: [
        { id: 'cherry', x: 330, y: 418 }, { id: 'fence', x: 296, y: 440 }, { id: 'fence', x: 366, y: 440 }, { id: 'mailbox', x: 236, y: 462 }, { id: 'flowers', x: 60, y: 500 } ] },
    };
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
    out.v = 3;
    return out;
  }

  root.Game = { MIN, HOUR, CROPS, LEVELS, ANIMALS, HOMES, GIFTS, FEED_COST, PET_EVERY, MAX_HEARTS, MAX_PLOTS, START_PLOTS, PLOT_PRICES, MIN_HEALTH,
    newPlant, advance, isRipe, progress, stage, timeLeft, value, levelOf, levelProgress, newAnimal, giftReady, giftLeft, giftValue, addToBasket, newGame, loadGame };
  if (typeof module !== 'undefined') module.exports = root.Game;
})(typeof window !== 'undefined' ? window : globalThis);
