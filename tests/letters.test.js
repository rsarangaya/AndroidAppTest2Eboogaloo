const { test } = require('node:test');
const assert = require('node:assert');
const G = require('../app/src/main/assets/game.js');
const M = require('../app/src/main/assets/letters.js');

// local time, whatever zone the tests run in
const at = (month, day, hour = 10, minute = 0, year = 2026) => new Date(year, month - 1, day, hour, minute).getTime();
function farm(changes = {}) {
  const s = Object.assign(G.newGame(), { tut: false, name: 'Robin', farm: 'Rose Farm' }, changes);
  s.friends.poppy.done = s.friends.waffles.done = 1;
  return s;
}
const open = (s, l) => M.open(s, l.id);
const readAll = s => s.mail.inbox.forEach(l => M.open(s, l.id));
const inZone = (zone, f) => { const was = process.env.TZ; process.env.TZ = zone; try { f(); } finally { if (was === undefined) delete process.env.TZ; else process.env.TZ = was; } };

/* ---------- days ---------- */
test('a mail day begins at five in the morning, local time', () => {
  for (const zone of ['UTC', 'America/New_York', 'Pacific/Auckland']) inZone(zone, () => {
    assert.equal(M.mailDay(at(6, 2, 4, 59)), M.mailDay(at(6, 1, 12)));
    assert.equal(M.mailDay(at(6, 2, 5, 0)), M.mailDay(at(6, 1, 12)) + 1);
  });
});
test('daylight saving makes no day longer or shorter', () => {
  for (const [zone, month, day] of [['America/New_York', 3, 8], ['America/New_York', 11, 1], ['Europe/London', 3, 29], ['Europe/London', 10, 25], ['Australia/Lord_Howe', 4, 5]]) inZone(zone, () => {
    const s = farm(), days = [-1, 0, 1, 2].map(d => M.mailDay(at(month, day + d, 5)));
    assert.deepEqual(days.map(d => d - days[0]), [0, 1, 2, 3], zone);
    for (let d = -1; d <= 2; d++) {
      assert.equal(M.mailDay(at(month, day + d, 4, 59)), M.mailDay(at(month, day + d, 5)) - 1, zone);
      assert.equal(M.deliver(s, at(month, day + d, 5)).length, 1, `${zone} ${day + d}`); readAll(s);
      assert.equal(M.deliver(s, at(month, day + d, 23)).length, 0);
    }
  });
});

/* ---------- what arrives, and how often ---------- */
test('nothing comes before the guided session is over, then the welcome comes first and at once', () => {
  const s = farm({ tut: true });
  assert.deepEqual(M.deliver(s, at(6, 1)), []);
  s.tut = false;
  assert.deepEqual(M.deliver(s, at(6, 1)).map(l => l.key), ['welcome']);
  assert.deepEqual(M.deliver(s, at(6, 1, 23)), []);
  assert.deepEqual(M.deliver(Object.assign(G.newGame(), { tut: false }), at(6, 1)), [], 'and not before she has a farm');
});
test('one letter for a new day, never more than two waiting, and days away cost nothing', () => {
  const s = farm();
  M.deliver(s, at(6, 1));
  assert.equal(M.deliver(s, at(6, 2)).length, 1);
  assert.equal(M.deliver(s, at(6, 3)).length, 0, 'two are waiting');
  assert.equal(M.unread(s).length, M.CAP);
  open(s, s.mail.inbox[0]);
  assert.equal(M.deliver(s, at(6, 3, 18)).length, 0, 'that day has been used');
  assert.equal(M.deliver(s, at(6, 4)).length, 1);
  readAll(s);
  assert.equal(M.deliver(s, at(6, 30)).length, 1, 'several days bring one');
});
test('a clock turned back repeats nothing and skips nothing; one that was far ahead does not silence the mailbox', () => {
  const s = farm();
  M.deliver(s, at(6, 10)); readAll(s);
  const [second] = M.deliver(s, at(6, 11)); readAll(s);
  assert.deepEqual(M.deliver(s, at(6, 5)), []);
  assert.deepEqual(M.deliver(s, at(6, 11)), [], 'coming back to the same day');
  const [third] = M.deliver(s, at(6, 12)); readAll(s);
  assert.notEqual(third.key, second.key);
  assert.equal(M.deliver(s, at(6, 12, 10, 0, 2031)).length, 1); readAll(s);
  assert.deepEqual(M.deliver(s, at(6, 13)), [], 'she sets it right again');
  assert.equal(M.deliver(s, at(6, 14)).length, 1, 'and mail goes on the next day');
});
test('the planned order: kinds take turns, nothing repeats until it is all written, then notes come round well apart', () => {
  const s = farm({ xp: G.LEVELS[11], coins: 900 });
  s.friends.poppy.seen = s.friends.waffles.seen = 6;
  s.animals = Object.keys(G.ANIMALS).map(k => G.newAnimal(k)); s.animals[0].hearts = 3;
  s.open = G.START_PLOTS + 2; s.made = { [Object.keys(G.RECIPES)[0]]: 1 }; s.found = ['tulip.lilac']; s.room.floor = 'other';
  s.yard.items.push({ id: 'bench', x: 0, y: 0 });
  const keys = [];
  for (let d = 0; d < 90; d++) { for (const l of M.deliver(s, at(6, 1 + d))) if (l.kind !== 'thanks') keys.push(l.key); readAll(s); }
  const written = keys.slice(0, M.ORDER.length + 1);
  assert.equal(new Set(written).size, written.length, 'no repeats');
  assert.deepEqual(new Set(written), new Set(['welcome', ...M.ORDER]), 'all of them');
  for (let i = 1; i < written.length; i++) assert.notEqual(M.ALL[written[i]].who, M.ALL[written[i - 1]].who, `${written[i - 1]} then ${written[i]}`);
  const cards = written.filter(k => k.startsWith('card'));
  assert.deepEqual(cards, M.CARDS.map(c => c.key));
  const later = keys.slice(M.ORDER.length + 1);
  assert.ok(later.length > 20);
  later.forEach((k, i) => { assert.ok(k.startsWith('note-')); assert.ok(!keys.slice(keys.length - later.length + i - M.APART, keys.length - later.length + i).includes(k), `${k} too soon`); });
});
test('neighbor letters wait for their heart scenes, animal letters for the animal, notes for something real', () => {
  const s = farm();
  const sent = () => { for (let d = 0; d < 40; d++) { M.deliver(s, at(7, 1 + d)); readAll(s); } return Object.keys(s.mail.sent); };
  let keys = sent();
  assert.ok(!keys.some(k => /^(poppy|waffles)\d/.test(k)), 'no scenes seen');
  assert.deepEqual(keys.filter(k => M.ANIMAL_LETTERS.some(a => a.key === k)), ['bunny']);
  assert.ok(!keys.includes('note-hat') || M.CLOSET.hat[s.look.hat]);
  assert.ok(!keys.includes('note-color') && !keys.includes('note-treat') && !keys.includes('note-coins'));
  s.friends.poppy.seen = 1; s.animals.push(G.newAnimal('cat'));
  keys = Object.keys((M.deliver(s, at(9, 1)), readAll(s), M.deliver(s, at(9, 2)), readAll(s), s.mail).sent);
  assert.ok(keys.includes('poppy1') && keys.includes('cat'));
  assert.ok(!keys.includes('poppy3') && !keys.includes('waffles1'));
});
test('a favor is only asked when it can be got', () => {
  const s = farm();
  for (const l of M.NEIGHBOR_LETTERS.filter(x => x.favor)) {
    const f = l.favor, tab = f.wear ? f.wear[0] : 'item', id = f.wear ? f.wear[1] : f.item, thing = G.SHOP[tab][id];
    assert.ok(thing, id);
    if (s.owned.includes(id)) continue;
    s.xp = thing.level > 1 ? G.LEVELS[thing.level - 1] - 1 : 0;
    if (thing.level > 1) assert.equal(M.canAsk(s, f), false, id);
    s.xp = G.LEVELS[thing.level - 1];
    assert.equal(M.canAsk(s, f), true, id);
  }
});

/* ---------- favors, thank-yous and replies ---------- */
// puts one particular letter in the box
function sendOnly(s, key, now) {
  s.mail.welcomed = true; s.mail.day = M.mailDay(now) - 1;
  for (const k of M.ORDER) if (k !== key) s.mail.sent[k] = 1;
  const [l] = M.deliver(s, now); assert.equal(l && l.key, key); return l;
}
test('a favor is noticed whenever it is done, thanked once, the next day, with a present', () => {
  for (const letter of M.NEIGHBOR_LETTERS.filter(x => x.favor)) {
    const s = farm({ xp: G.LEVELS[11] }); s.friends.poppy.seen = s.friends.waffles.seen = 6;
    const l = sendOnly(s, letter.key, at(6, 1)), f = letter.favor;
    assert.equal(M.read(s, l).favor.done, false);
    if (f.wear) s.look[f.wear[0]] = f.wear[1]; else s.yard.items.push({ id: f.item, x: 0, y: 0 });
    assert.equal(M.check(s, at(6, 1, 11)), true);
    if (f.wear) s.look[f.wear[0]] = 'other'; // she may change again straight away
    assert.equal(M.read(s, l).favor.done, true, letter.key);
    assert.deepEqual(M.deliver(s, at(6, 1, 20)), [], 'not the same day');
    const thanks = M.deliver(s, at(6, 2)).filter(x => x.kind === 'thanks');
    assert.equal(thanks.length, 1, letter.key);
    const c = M.read(s, thanks[0]); assert.ok(c.gift && c.text);
    assert.equal(M.deliver(s, at(6, 3)).filter(x => x.kind === 'thanks').length, 0);
  }
});
test('a favor done before the letter came counts', () => {
  const s = farm(); s.friends.poppy.seen = 1; s.look.hat = 'straw'; s.owned.push('straw'); s.xp = G.LEVELS[11];
  const l = sendOnly(s, 'poppy2', at(6, 1));
  assert.equal(M.read(s, l).favor.done, true);
  assert.equal(M.deliver(s, at(6, 2)).filter(x => x.kind === 'thanks').length, 1);
});
test('thank-yous come even when two letters are already waiting', () => {
  const s = farm({ xp: G.LEVELS[11] }); s.friends.poppy.seen = 1;
  sendOnly(s, 'poppy2', at(6, 1));
  s.mail.inbox.push({ ...s.mail.inbox[0], id: 'other' });
  s.look.hat = 'straw'; M.check(s, at(6, 1));
  assert.deepEqual(M.deliver(s, at(6, 2)).map(x => x.kind), ['thanks']);
});
test('a reply is kept, mentioned in that writer’s next letter, and brings neighbors closer once', () => {
  const s = farm(); s.friends.poppy.seen = 2;
  const first = sendOnly(s, 'poppy1', at(6, 1));
  const pts = s.friends.poppy.pts;
  assert.equal(M.reply(s, first.id, 7), false);
  assert.equal(M.reply(s, first.id, 1), true);
  assert.equal(M.reply(s, first.id, 0), false, 'once');
  assert.equal(s.friends.poppy.pts, pts + M.REPLY_PTS);
  assert.equal(first.reply, 1);
  delete s.mail.sent.poppy3; s.friends.poppy.seen = 2;
  const next = M.deliver(s, at(6, 2))[0];
  assert.equal(next.who, 'poppy');
  assert.equal(M.read(s, next).ps, M.ALL.poppy1.r[1][1]);
  delete s.mail.sent.poppy4; readAll(s);
  assert.equal(M.read(s, M.deliver(s, at(6, 3))[0]).ps, '', 'only once');
});

/* ---------- presents ---------- */
test('what comes inside is taken exactly once', () => {
  const s = farm(); const [w] = M.deliver(s, at(6, 1)), coins = s.coins;
  M.open(s, w.id);
  assert.ok(M.take(s, w.id)); assert.equal(M.take(s, w.id), null); assert.equal(s.coins, coins + 20);
  s.mail.inbox.push({ id: 'a', key: 'bunny', kind: 'animal', who: 'bunny', vars: { pet: 'Mochi' }, taken: false, gift: { crop: 'radish', n: 3 } });
  M.take(s, 'a'); M.take(s, 'a'); assert.equal(G.count(s, 'radish'), 3);
  s.mail.inbox.push({ id: 'b', kind: 'private', from: '', text: 'x', inside: 'bouquet', taken: false });
  M.take(s, 'b'); M.take(s, 'b'); assert.equal(s.room.store.giftbouquet, 1);
  s.mail.inbox.push({ id: 'c', key: 'thanks-waffles4', kind: 'thanks', who: 'waffles', vars: {}, taken: false, gift: { item: 'birdhouse' } });
  M.take(s, 'c'); assert.equal(s.yard.store.birdhouse, 1);
});
test('each postcard can be hung once it is read, and the twelfth brings the suitcase', () => {
  const s = farm(); s.mail.welcomed = true;
  M.CARDS.forEach((c, i) => s.mail.inbox.push({ id: 'c' + i, key: c.key, kind: 'card', who: 'juniper', read: false, taken: false, vars: {}, gift: null }));
  for (let i = 0; i < 12; i++) {
    const l = M.open(s, 'c' + i); M.open(s, 'c' + i);
    assert.equal(s.room.store['postcard.' + i], 1);
    assert.equal(!!(l.gift && l.gift.item === 'suitcase'), i === 11);
  }
  assert.equal(M.cardsHeld(s).length, 12);
  assert.ok(M.take(s, 'c11')); assert.equal(s.room.store.suitcase, 1); assert.equal(M.take(s, 'c11'), null);
});

/* ---------- private letters ---------- */
const form = (changes = {}) => ({ id: '', from: 'A friend', text: 'Hello there', on: '', inside: '', ...changes });
const privates = s => s.mail.inbox.filter(l => l.kind === 'private');
test('a private letter arrives on its day, once, on top of the day’s letter and past the two-letter limit', () => {
  const s = farm(); M.deliver(s, at(6, 1)); M.deliver(s, at(6, 2));
  const now = at(6, 2, 12);
  M.write(s, form({ text: 'today', on: '2026-06-02' }), now); M.write(s, form({ text: 'past', on: '2026-01-01' }), now);
  M.write(s, form({ text: 'later', on: '2026-06-05' }), now); M.write(s, form({ text: 'whenever' }), now);
  assert.equal(privates(s).length, 0, 'writing delivers nothing');
  assert.deepEqual(M.deliver(s, now).map(l => l.text).sort(), ['past', 'today', 'whenever']);
  assert.equal(M.unread(s).length, 5);
  assert.deepEqual(M.deliver(s, at(6, 4, 23)), []);
  assert.deepEqual(M.deliver(s, at(6, 5, 4, 59)), [], 'never early');
  assert.deepEqual(M.deliver(s, at(6, 5, 5)).map(l => l.text), ['later']);
  assert.deepEqual(M.deliver(s, at(6, 6)).filter(l => l.kind === 'private'), []);
  assert.equal(privates(s).length, 4); assert.equal(s.mail.waiting.length, 0);
});
test('a day missed delivers as soon as she plays, and never during the guided session', () => {
  const s = farm({ tut: true }); M.write(s, form({ on: '2026-06-02' }), at(6, 1));
  assert.deepEqual(M.deliver(s, at(8, 1)), []); assert.equal(s.mail.waiting.length, 1);
  s.tut = false;
  assert.equal(M.deliver(s, at(8, 1)).filter(l => l.kind === 'private').length, 1);
});
test('a waiting letter can be changed or deleted, and a delivered one cannot come back', () => {
  const s = farm(), now = at(6, 1);
  const { letter } = M.write(s, form({ on: '2026-07-01' }), now);
  M.write(s, form({ id: letter.id, text: 'changed', on: '2026-07-02' }), now);
  assert.equal(s.mail.waiting.length, 1); assert.equal(s.mail.waiting[0].text, 'changed');
  M.remove(s, letter.id); assert.equal(s.mail.waiting.length, 0);
  const kept = M.write(s, form(), now).letter; M.deliver(s, now);
  const again = M.write(s, form({ id: kept.id, text: 'second thoughts' }), now).letter;
  M.deliver(s, now);
  assert.deepEqual(privates(s).map(l => l.text).sort(), ['Hello there', 'second thoughts']);
  assert.notEqual(again.id, kept.id, 'the delivered one is left alone');
});
test('a letter being changed when its day comes is not lost', () => {
  const s = farm(), now = at(6, 1);
  const { letter } = M.write(s, form(), now);
  s.mail.draft = { id: letter.id, from: '', text: 'half typed', mode: 'next', date: '', inside: '' };
  M.deliver(s, now);
  assert.equal(s.mail.draft.text, 'half typed'); assert.equal(s.mail.draft.id, '');
});
test('a private letter shows only what was typed', () => {
  const s = farm(); M.write(s, form({ from: '', text: '{name} <b>\nsecond' }), at(6, 1)); M.deliver(s, at(6, 1));
  const c = M.read(s, privates(s)[0]);
  assert.equal(c.text, '{name} <b>\nsecond'); assert.equal(c.from, ''); assert.equal(c.sign, ''); assert.deepEqual(c.replies, []);
});
test('a form has to have words, within the length, and a real date', () => {
  assert.ok(M.problem(form({ text: '  \n ' })));
  assert.ok(M.problem(form({ text: 'x'.repeat(M.MAX_TEXT + 1) })));
  assert.equal(M.problem(form({ text: '🌷'.repeat(M.MAX_TEXT) })), '', 'an emoji is one character');
  assert.ok(M.problem(form({ on: '2026-02-30' })));
  const s = farm(); assert.ok(M.write(s, form({ text: '' }), at(6, 1)).error); assert.equal(s.mail.waiting.length, 0);
});

/* ---------- letter codes ---------- */
const WORDS = [
  'Hello 🌷👩‍🌾\n\nSecond line\twith a tab', '"Quotes" \'and\' `ticks` \\ backslash', '<script>alert(1)</script> & <img src=x>', 'Привет · こんにちは · مرحبا · 안녕 · ‏עברית',
  'x'.repeat(M.MAX_TEXT), '🎂'.repeat(M.MAX_TEXT), '中'.repeat(M.MAX_TEXT),
];
test('a code carries the letter there and back exactly', () => {
  for (const text of WORDS) for (const [on, inside] of [['', ''], ['2027-01-31', 'coins']]) {
    const f = form({ id: M.newId(), from: 'Ünï 💌', text, on, inside }), code = M.encode(f);
    assert.match(code, /^RF1\.[A-Za-z0-9_-]+\.[0-9a-f]{8}$/);
    assert.ok(!code.includes(text.slice(0, 20)), 'not readable at a glance');
    const got = M.decode(code).letter;
    assert.deepEqual({ from: got.from, text: got.text, on: got.on, inside: got.inside }, { from: f.from, text, on, inside });
    // messaging apps wrap, indent and quote
    const messy = '  “' + code.replace(/(.{7})/g, '$1\n ') + '​”\r\n';
    assert.equal(M.decode(messy).letter.text, text);
  }
});
test('a damaged or made-up code is refused and changes nothing', () => {
  const good = M.encode(form({ id: M.newId() })), [head, body, sum] = good.split('.');
  const flip = (s, i) => s.slice(0, i) + (s[i] === 'A' ? 'B' : 'A') + s.slice(i + 1);
  const bad = ['', 'hello', 'RF1.', 'RF1..', 'RF2.' + body + '.' + sum, body + '.' + sum, good.slice(0, -3), good.slice(0, good.length / 2), good + 'AA',
    `${head}.${flip(body, 3)}.${sum}`, `${head}.${flip(body, body.length - 3)}.${sum}`, `${head}.${body}.00000000`, 'RF1.' + 'A'.repeat(100000) + '.00000000', null, 12];
  const s = farm(), before = JSON.stringify(s);
  for (const code of bad) {
    const r = M.redeem(s, code, at(6, 1));
    assert.ok(r.error, String(code).slice(0, 40)); assert.equal(JSON.stringify(s), before);
  }
});
test('a code with unexpected fields, wrong types or gifts that are not on the list is refused', () => {
  const zlib = require('zlib');
  // the same scramble the game uses, so that made-up contents arrive with a matching checksum
  const codeOf = value => {
    const data = Buffer.from(JSON.stringify(value)), sum = zlib.crc32(data).toString(16).padStart(8, '0');
    let x = parseInt(sum, 16) || 1;
    const body = Buffer.from(data.map(b => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return b ^ (x >>> 24); })).toString('base64url');
    return `RF1.${body}.${sum}`;
  };
  const ok = { i: 'abcdefabcdef', f: 'me', t: 'hi', d: '', g: '' };
  assert.equal(M.decode(codeOf(ok)).letter.text, 'hi', 'the forger works');
  for (const change of [{ extra: 1 }, { coins: 1e9 }, { g: 'suitcase' }, { g: { coins: 1e9 } }, { g: 1 }, { t: 5 }, { t: '' }, { t: ['a'] }, { t: 'x'.repeat(801) }, { f: null }, { f: 'x'.repeat(41) }, { d: 'tomorrow' }, { d: '2026-13-01' }, { i: '' }, { i: 7 }]) assert.ok(M.decode(codeOf({ ...ok, ...change })).error, JSON.stringify(change));
  for (const value of [null, [], 'text', 5, { i: 'abcdefabcdef' }]) assert.ok(M.decode(codeOf(value)).error, JSON.stringify(value));
});
test('the same code delivers once, whenever it is pasted', () => {
  const s = farm(), code = M.encode(form({ id: M.newId() })), later = M.encode(form({ id: M.newId(), text: 'later', on: '2026-06-09' }));
  assert.equal(M.redeem(s, code, at(6, 1)).status, 'arrived');
  assert.equal(M.redeem(s, code, at(6, 1)).status, 'have');
  assert.equal(M.redeem(s, code, at(8, 1)).status, 'have');
  assert.equal(M.redeem(s, later, at(6, 1)).status, 'waiting');
  assert.equal(M.redeem(s, later, at(6, 2)).status, 'have');
  assert.equal(privates(s).length, 1); assert.equal(s.mail.waiting.length, 1);
  assert.equal(M.deliver(s, at(6, 9)).filter(l => l.kind === 'private').length, 1);
  assert.equal(M.redeem(s, later, at(6, 9)).status, 'have');
  // and it survives a save and load
  const back = G.loadGame(JSON.stringify(s), at(6, 10));
  assert.equal(M.redeem(back, code, at(6, 10)).status, 'have');
});

/* ---------- saving ---------- */
test('a version 6 save gains a mailbox and loses nothing', () => {
  const old = farm({ coins: 812, xp: 300 }); old.v = 6; delete old.mail;
  const s = G.loadGame(JSON.stringify(old), at(6, 1));
  assert.equal(s.v, 7); assert.deepEqual(s.mail, G.newMail());
  for (const k of Object.keys(old).filter(k => k !== 'v' && k !== 'savedAt')) assert.deepEqual(s[k], old[k], k);
});
test('mail survives saving and loading unchanged', () => {
  const s = farm(); s.friends.poppy.seen = 2;
  for (let d = 1; d < 6; d++) { M.deliver(s, at(6, d)); const l = M.unread(s)[0]; M.open(s, l.id); M.reply(s, l.id, 0); }
  M.write(s, form({ on: '2027-01-01', text: WORDS[0], inside: 'bow' }), at(6, 6));
  s.mail.draft = { id: '', from: 'x', text: 'half', mode: 'date', date: '2026-07-01', inside: 'coins' };
  assert.deepEqual(G.loadGame(JSON.stringify(s), at(6, 6)).mail, JSON.parse(JSON.stringify(s.mail)));
});
test('damaged mail keeps every letter that can be read', () => {
  const s = farm(); M.deliver(s, at(6, 1));
  const m = s.mail;
  m.inbox.push(null, 'junk', 7, {}, { kind: 'story' }, { id: m.inbox[0].id, kind: 'private', text: 'same id' }, { kind: '??', text: 'kind lost' }, { id: 'z', kind: 'private', text: 'bad extras', day: 'x', inside: 'gold', from: 9 });
  m.waiting = { one: { text: 'was a list', on: 'soon' }, two: null };
  m.sent = null; m.history = 'x'; m.said = { poppy: 'x' }; m.favors = 5; m.day = 'x'; m.draft = 'x';
  const back = G.loadGame(JSON.stringify(s), at(6, 2)).mail;
  assert.deepEqual(back.inbox.filter(l => l.kind === 'private').map(l => l.text), ['same id', 'kind lost', 'bad extras']);
  assert.equal(new Set(back.inbox.map(l => l.id)).size, back.inbox.length);
  assert.equal(back.inbox[0].key, 'welcome'); assert.equal(back.welcomed, true); assert.ok(back.sent.welcome);
  assert.equal(back.waiting[0].text, 'was a list'); assert.equal(back.waiting[0].on, '');
  for (const bad of [null, 5, 'mail', []]) assert.deepEqual(G.loadGame(JSON.stringify({ ...s, mail: bad }), at(6, 2)).mail, G.newMail());
});

/* ---------- the writing ---------- */
const everyText = () => [M.WELCOME, ...M.NEIGHBOR_LETTERS, ...M.CARDS, ...M.NOTES].map(l => [l.key, l.text]).concat(Object.entries(M.THANKS).map(([k, v]) => ['thanks-' + k, v[0]]));
test('there are enough letters, they are short enough to enjoy, and none assumes who is reading', () => {
  assert.equal(M.NEIGHBOR_LETTERS.filter(l => l.who === 'poppy').length, 8);
  assert.equal(M.NEIGHBOR_LETTERS.filter(l => l.who === 'waffles').length, 8);
  assert.equal(M.NEIGHBOR_LETTERS.filter(l => l.favor).length, 8);
  assert.equal(M.CARDS.length, 12); assert.equal(M.NOTES.length, 12); assert.equal(M.ANIMAL_LETTERS.length, 5);
  const gendered = /\b(girl|boy|she|her|hers|he|him|his|lady|ma'?am|sir|miss|mister|queen|king|gal|dude)\b/i;
  for (const [key, text] of everyText()) {
    const words = text.split(/\s+/).length;
    assert.ok(words >= 25 && words <= 70, `${key}: ${words} words`);
    assert.ok(!/\b(girl|ma'?am|sir|miss|queen|king|gal|dude)\b/i.test(text), key);
  }
  for (const a of M.ANIMAL_LETTERS) assert.ok(a.text.split(/\s+/).length <= 25 && !gendered.test(a.text), a.key);
  const all = everyText().map(x => x[1]);
  assert.equal(new Set(all).size, all.length);
});
test('every letter can be read with its blanks filled, and every present is real', () => {
  const s = farm(); s.animals = Object.keys(G.ANIMALS).map(k => G.newAnimal(k)); s.found = ['tulip.lilac']; s.made = { [Object.keys(G.RECIPES)[0]]: 1 }; s.look.outfit = 'blazer';
  for (const t of Object.values(M.ALL)) {
    const l = { id: t.key, key: t.key, kind: t.kind, who: t.who, ps: null, vars: t.vars ? t.vars(s) : t.kind === 'animal' ? { pet: 'Mochi' } : {}, gift: t.gift || null };
    const c = M.read(s, l);
    assert.ok(c.text && !/[{}]|undefined/.test(c.text), t.key);
    for (const r of t.r || []) assert.ok(r[0] && r[1]);
  }
  globalThis.window = globalThis; globalThis.Game = G; globalThis.Mail = M;
  require('../app/src/main/assets/art.js'); require('../app/src/main/assets/mailart.js');
  const { Art, MailArt } = globalThis;
  for (const g of [...Object.values(M.ALL).map(l => l.gift), ...Object.values(M.THANKS).map(v => v[1])].filter(Boolean)) {
    if (g.item) assert.ok(Art.ITEMS[g.item], g.item);
    if (g.crop) assert.ok(G.sellOf(g.crop) > 0, g.crop);
  }
  for (const id of ['suitcase', 'giftbouquet', 'bigbow', 'wreath', 'birdhouse', ...M.CARDS.map(c => 'postcard.' + c.n)]) {
    assert.ok(Art.ITEMS[id] && Art.ITEMS[id].gift, id); assert.ok(!/undefined|NaN/.test(Art.ITEMS[id].art()), id);
  }
  assert.equal(new Set(M.CARDS.map(c => MailArt.scene(c.n))).size, 12);
  for (const c of M.CARDS) assert.ok(!/undefined|NaN/.test(MailArt.scene(c.n)), c.key);
});
