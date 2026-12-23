// The mailbox: every letter's words, when mail comes, and letter codes. No DOM, so it can be tested in Node.
// {name} becomes the player's name; other {words} are filled in from what she has done when the letter arrives.
(function (root) {
  const G = root.Game || require('./game.js');

  /* ---------- who writes ---------- */
  const WRITERS = {
    poppy:   { name: 'Poppy', sign: 'Yours in petals, Poppy' },
    waffles: { name: 'Waffles', sign: 'Sleepily, Waffles' },
    juniper: { name: 'Juniper', sign: 'Honk! Juniper' },
    post:    { name: 'Ribbon Lane Post', sign: 'Sincerely, Ribbon Lane Post' },
    bunny:   { name: 'your bunny' }, chicken: { name: 'your chicken' }, cat: { name: 'your cat' }, cow: { name: 'your cow' }, sheep: { name: 'your sheep' },
  };

  // r: replies as [what she can say, how the writer mentions it in their next letter]
  const story = (who, n, after, text, more = {}) => ({ key: who + n, kind: 'story', who, after, text, ...more });

  /* ---------- Poppy and Waffles: `after` is the heart scene each letter follows ---------- */
  const NEIGHBOR_LETTERS = [
    story('poppy', 1, 1, 'Dear {name}, I wrote this on a seed packet first, then copied it onto real paper so you would think I am organized. Yesterday a snail read my price sign very slowly and left. I have decided it was overwhelmed by the value. How are your garden beds?', {
      r: [['Thriving!', 'Thriving, you said. I told my tulips about your beds. Now they are competitive.'], ['A bit thirsty.', 'You said thirsty. I have been worrying at a professional level. Please water them, then wave.']] }),
    story('poppy', 2, 1, '{name}, a serious business question. I want a hat that says "florist" and not "startled haystack." Would you wear the straw hat for me? I will study it from a respectful distance and then copy it completely. This is called research.', {
      favor: { text: 'Wear the straw hat', wear: ['hat', 'straw'] },
      r: [['Copy away.', 'You said copy away, so I did. My first try was a tea cozy. It is a brave look.'], ['Bows are better.', 'You are loyal to bows. I tied one on the cart. The cart is thrilled.']] }),
    story('poppy', 3, 2, 'A real shop bell arrived! For a door I do not own. I hung it on the cart, and now it rings at every bump. By noon I had said "welcome!" to a puddle, a bicycle and a goose. Nobody bought anything. The goose asked for bread.', {
      gift: { crop: 'tulip', n: 3 },
      r: [['Ring it for me.', 'I rang the bell for you at lunch, three times. Waffles woke up and ordered a cake.'], ['Be nice to puddles.', 'I apologized to the puddle, as advised. It had dried up. I said it anyway.']] }),
    story('poppy', 4, 2, 'My sign is still a blank board. I keep staring at it and it keeps winning. Could you put up a farm sign, outside the cottage or by the barn? I would like to look at one that got finished. For courage, you understand. Nothing dramatic.', {
      favor: { text: 'Put up a farm sign', item: 'sign' },
      r: [['Signs are easy.', 'Easy, you said. I held the brush for a whole hour to prove you right. Nearly.'], ['Yours will be lovely.', 'You said "lovely." I am keeping that word in my apron pocket with the twine.']] }),
    story('poppy', 5, 3, 'I sold a bouquet to a stranger. A STRANGER. Not a relative, not a bee. They asked if I made it myself and I said "yes" so loudly that they took a step back. Then I gave them a free sprig to apologize. Is this how shops work?', {
      gift: { coins: 30 },
      r: [['Great shop.', 'A great shop, you said. I wrote that on the cart in chalk. It rained. I wrote it again.'], ['Charge for sprigs.', 'I charged for a sprig today. Then I gave the coin back. Baby steps.']] }),
    story('poppy', 6, 4, 'The market ladies are judging flower crowns this week, silently, which is the cruelest way. If you are seen wearing one of mine, people will think I am very busy. Would you wear a flower crown? I am not above a little theater.', {
      favor: { text: 'Wear the flower crown', wear: ['hat', 'crown'] },
      r: [['I love theater.', 'You love theater, so I rehearsed my sales speech on a scarecrow. It was deeply moved.'], ['You are busy.', 'You said I am already busy. So I counted: two customers and a wasp. Busy!']] }),
    story('poppy', 7, 5, 'The bank wrote to me. It had a stamp on it, so I read it standing up, then sitting down, then from behind the big fern. The shop loan is real. I am a person with paperwork now, {name}. I do not recognize myself at all.', {
      gift: { hint: true },
      r: [['So proud!', 'You said proud, and I cried on the paperwork. The bank will simply have to cope.'], ['Breathe, Poppy.', 'I breathed, like you said. Several times. Overdid it. Sat down in a flowerpot.']] }),
    story('poppy', 8, 6, 'Opening week is coming and my feet hurt already, in advance. Could you put a bench in your garden? When the shop gets loud, I want to know there is one quiet seat in the world saved for me. No need to paint my name on it. Unless you want to.', {
      favor: { text: 'Put a bench in your garden', item: 'bench' } }),
    story('waffles', 1, 1, 'Hello. I sat down to write you something important and then a pie needed me. The pie is fine now. It is in me. Anyway, I found one of Grandma\'s spoons behind the flour. It has a little bite mark. Possibly mine.', {
      gift: { coins: 20 },
      r: [['Save the spoon.', 'I saved the spoon, like you said. It is under my hat. The hat is somewhere.'], ['How was the pie?', 'You asked about the pie. It was peach. I had a second one so I could answer properly.']] }),
    story('waffles', 2, 1, 'I sleep better when somebody round is keeping watch. Could you put a teddy bear in your house? He can do some napping for you while you work. I have asked him about it. He did not say no, which for a teddy bear is a lot.', {
      favor: { text: 'Put a teddy bear in your house', item: 'bear' },
      r: [['He can stay.', 'You let the bear stay. He says you run a very restful house.'], ['Who watches you?', 'You asked who watches me. Mostly the oven timer. It is strict but fair.']] }),
    story('waffles', 3, 2, 'I tried to write a recipe down before it left my head. I got as far as "butter," then a drawing of a cloud, then a damp spot. Grandma\'s notes had clouds too, I am almost sure. We might be onto something. Or it was drool.', {
      gift: { crop: 'strawberry', n: 4 },
      r: [['Try cloud cake.', 'I made the cloud cake you suggested. It floated off the tray. Still looking for it.'], ['Nap, then write.', 'Nap first, you said. Your best idea yet. I am following it very thoroughly.']] }),
    story('waffles', 4, 2, 'I walked home the long way last night. By which I mean I was lost. Could you put a lamp in your garden? If I can see one glowing thing, I can steer by it. Otherwise I end up in the duck pond again.', {
      favor: { text: 'Put a lamp in your garden', item: 'lamppost' },
      r: [['I will light it.', 'You said you would light the way. I got misty into the batter. It came out very moist.'], ['Again?!', 'Yes, again. You asked. The ducks know me now. One of them saves me a spot.']] }),
    story('waffles', 5, 3, 'Those muffins smell like a kitchen with a yellow radio and one squeaky floorboard. I had forgotten the floorboard. I stood very still for a long time, {name}. Then it was evening. Then I ate a muffin, out of respect.', {
      gift: { crop: 'blueberry', n: 3 },
      r: [['Tell me more.', 'You asked for more. The radio only got the weather. Grandma danced to it anyway.'], ['Muffins forever.', 'Muffins forever, you said. I have baked enough to test that. Bring a wheelbarrow.']] }),
    story('waffles', 6, 4, 'I usually eat standing over the sink like a large raccoon. I would like to do better. Could you set a tea table in your house? I want to see what a proper one looks like before I invite myself to it.', {
      favor: { text: 'Set a tea table in your house', item: 'teatable' },
      r: [['Come over.', 'You said come over. I did, in my head. I ate all your imaginary scones.'], ['Sinks are fine.', 'You defended the sink. Thank you. I have never felt so understood, or so damp.']] }),
    story('waffles', 7, 5, 'I am holding a very serious meeting about pajamas. So far I am the only member and I keep dozing through the minutes. Would you wear your cozy pajamas? With two of us it counts as a club, and clubs get snacks.', {
      favor: { text: 'Wear the cozy pajamas', wear: ['outfit', 'pajama'] },
      r: [['I will join.', 'You joined the club. I made badges out of pie crust. Yours lasted until Tuesday.'], ['What snacks?', 'You asked about snacks. Cinnamon toast. The club rules are very firm: crumbs are allowed.']] }),
    story('waffles', 8, 6, 'Page two of my new book is about toast. Do not laugh. Grandma said to begin with what you can do with your eyes shut, and I have practiced that a lot. Page one still has your name on it. The toast knows its place.'),
  ];

  /* ---------- Juniper's postcards, in the order of the pictures in mailart.js ---------- */
  const card = (n, place, text, more = {}) => ({ key: 'card' + n, kind: 'card', who: 'juniper', n, place, text, ...more });
  const CARDS = [
    card(0, 'The Lavender Coast', 'Greetings from the Lavender Coast! Everything is purple and smells like a very calm drawer. I meant to go north. The sea disagreed. A crab sold me half a sandwich and then took it back. I have complained to a different crab.', {
      r: [['Poor sandwich.', 'You mourned the sandwich with me. I felt it from very far away. Thank you.'], ['Stay safe!', 'You said to stay safe, so I wore a bucket for an entire afternoon.']] }),
    card(1, 'Pawsbury, Town of Cats', 'Pawsbury is a town of cats. The mayor is a cat. The deputy mayor is the same cat in a different hat. I asked for directions and they all stared slightly to the left of me for an hour. Lunch was sardines. Excellent sardines.', {
      r: [['Pet one for me.', 'I petted a cat for you. It allowed this for one second, which is a town record.'], ['Trust no mayor.', 'You warned me about the mayor. Too late. I am now the deputy deputy.']] }),
    card(2, 'Dumpling Harbor', 'Dumpling Harbor! Boats, steam, and nineteen kinds of dumpling. I ate one of each to compare them, then a twentieth for science. A walrus captain hired me as his weather goose. I promised rain. It was sunny all week. We parted as friends.', {
      gift: { coins: 25 },
      r: [['Save me one.', 'You asked me to save you a dumpling. I tried. I want you to know how hard I tried.'], ['Weather goose!', 'You liked my weather job. I still forecast. Today: a strong chance of snacks.']] }),
    card(3, 'Snowbell Mountain', 'I am on top of Snowbell Mountain by mistake. I was following a delicious looking cloud. The view is enormous and my feet are two orange icicles. A goat made me cocoa and would not take money, only gossip. I told her about your farm.', {
      r: [['Wear socks!', 'You said socks. I now own two. They are for different sizes of foot, neither of them mine.'], ['What gossip?', 'You asked what I told the goat. Only the nice parts. The goat cried a little.']] }),
    card(4, 'The Lantern River', 'At night the Lantern River lights up and everyone sends a wish on a paper boat. I wished for pastry. My boat sailed straight to a pastry stall, so either wishes work or I was steering it with my foot. A goose has secrets.', {
      gift: { hint: true },
      r: [['I see you.', 'You saw through me. It was the foot. Please tell no one on the river.'], ['Wishes work.', 'You believe in wishes, so I made one for you. I cannot say what. It might be bread.']] }),
    card(5, 'Sunflower Flats', 'Sunflower Flats: ten thousand flowers all facing one way, and me marching confidently the other. By sunset I had crossed the whole field twice. The farmers clapped. One gave me seeds for effort, which I ate, for effort.', {
      r: [['Follow flowers.', 'I followed the flowers, as you advised. They do not go anywhere. Lovely stroll.'], ['Bravo!', 'You said bravo. I have been bowing at strangers ever since.']] }),
    card(6, 'Umbrella City', 'It rains in Umbrella City every afternoon at exactly half past three, and the whole town blooms with umbrellas. I did not need one, being waterproof, but I wanted to belong. Mine has frogs on it. I have never felt so official.', {
      gift: { crop: 'carrot', n: 2 },
      r: [['Frogs suit you.', 'You said frogs suit me. A frog agreed, then asked to move in.'], ['Splash a puddle.', 'I splashed a puddle for you. It splashed a lawyer. We are talking it over.']] }),
    card(7, 'The Cloud Tea Terraces', 'Greetings from the Cloud Tea Terraces, so high up that your tea steams into other people\'s tea. I was asked to sip quietly and managed nearly four seconds. The biscuits are shaped like leaves and they vanish like leaves too.', {
      r: [['Four seconds!', 'You were impressed by my four seconds. I have since reached five. Training is hard.'], ['Bring biscuits.', 'You asked for biscuits. I packed some, then checked on them with my mouth.']] }),
    card(8, 'Shell Cove', 'Shell Cove has a shell so big you can stand inside and hear your own honk for a full minute. I tested this often. The lifeguard, a patient tortoise, asked me to stop. He asked very slowly, so I fit in six more.', {
      gift: { coins: 30 },
      r: [['Honk for me.', 'I honked once for you. It is still echoing. The tortoise sends regards, slowly.'], ['Poor tortoise.', 'You took the tortoise\'s side. So did I, eventually. We play checkers now.']] }),
    card(9, 'Balloon Valley', 'I took a balloon in Balloon Valley to finally see which way I have been going. Answer: all of them. From up here every farm looks like a quilt, and one patch had a pink barn. I waved. If that was not you, somebody got waved at.', {
      r: [['I waved back.', 'You waved back! I knew that dot looked friendly.'], ['Not my barn.', 'Not your barn, you say. Then I owe a stranger an explanation and possibly a sandwich.']] }),
    card(10, 'Mushroom Wood', 'In Mushroom Wood the mushrooms are taller than Waffles and nearly as soft. I slept under a spotted one and woke with a hedgehog on my back. We have agreed it was an accident. We have also agreed to split the berries.', {
      r: [['Say hi, hedgehog.', 'The hedgehog says hi back. He is shy, so he said it into a leaf.'], ['Share fairly.', 'You said share fairly. We did: one for the hedgehog, one for me, one more for me.']] }),
    card(11, 'Moonglow Pond', 'Last card of the set! Moonglow Pond is where the sky lies down for a rest. I sat very still, for me. I have seen cats and crabs and cocoa goats, and the place I think about most has your mailbox in front of it. Is there bread yet?'),
  ];

  /* ---------- one note from each kind of animal she has ---------- */
  const animal = (kind, text, gift) => ({ key: kind, kind: 'animal', who: kind, text, gift });
  const ANIMAL_LETTERS = [
    animal('bunny', 'I nibbled the corner. Sorry. Not very sorry. It was a good corner. Radish?', { crop: 'radish', n: 3 }),
    animal('chicken', 'Bok. I sat on this letter so it would arrive warm. You are welcome.', { crop: 'egg', n: 1 }),
    animal('cat', 'I did not write this. It fell off a table. I helped it fall. I love you. Tuna.', { crop: 'shell', n: 1 }),
    animal('cow', 'Moo. A nice one. I started chewing this, then thought of you, and stopped halfway.', { crop: 'milk', n: 1 }),
    animal('sheep', 'I am extra fluffy today. Come and look. Bring nothing. Bring snacks.', { crop: 'wool', n: 1 }),
  ];

  /* ---------- notes about what she has really done ---------- */
  // if(s) says whether it is true of her right now; vars(s) is what gets written into it
  const note = (id, when, text, vars = () => ({})) => ({ key: 'note-' + id, kind: 'note', who: 'post', if: when, text, vars });
  const treats = s => Object.keys(G.RECIPES).filter(k => s.made[k] > 0).sort((a, b) => s.made[b] - s.made[a]);
  const CLOSET = {
    outfit: { blazer: 'blush blazer', sundress: 'sundress', overalls: 'overalls', pajama: 'cozy pajamas', cardigan: 'cardigan set', berry: 'strawberry dress', sailor: 'sailor dress', coquette: 'ribbon dress', gown: 'tulle gown', florist: 'florist dress', sweater: 'cozy bear sweater', rosegown: 'rose gown' },
    hat: { bow: 'big bow', straw: 'straw hat', beret: 'beret', crown: 'flower crown', ears: 'bunny ears', tiara: 'tiara', clips: 'daisy hair clips', fox: 'fox ears', bear: 'bear ears' },
  };
  const START_ROOM = G.newGame().room.items.length, START_YARD = G.newGame().yard.items.length;
  const petted = s => [...s.animals].sort((a, b) => b.hearts - a.hearts)[0];
  const NOTES = [
    note('outfit', s => !!CLOSET.outfit[s.look.outfit], 'Our window clerk saw your {outfit} going past and stamped the wrong envelope twice. We are not complaining. We are noting it. If you plan to look that put together again, please give the office a little warning.', s => ({ outfit: CLOSET.outfit[s.look.outfit] })),
    note('farm', s => !!s.farm, 'Our sorting table had a vote on the best address to say out loud. "{farm}" won, four to one. The one was our newest clerk, who lives on Damp Corner and is very sensitive about it. Please do not gloat in his direction.', s => ({ farm: s.farm })),
    note('treat', s => treats(s).length > 0, 'A parcel smelling strongly of {treat} passed through this office. It was not ours. We sniffed it in a strictly professional manner. For future reference, there is a desk drawer here with room for exactly one more of those.', s => ({ treat: G.RECIPES[treats(s)[0]].name.toLowerCase() })),
    note('hat', s => !!CLOSET.hat[s.look.hat], 'Lost property: one glove, half a kite, and a very high opinion of your {hat}. The first two may be collected on weekdays. The third was left by our window clerk, who refuses to take it back.', s => ({ hat: CLOSET.hat[s.look.hat] })),
    note('room', s => s.room.items.length > START_ROOM || s.room.wall !== 'stripes' || s.room.floor !== 'oak', 'Our carrier delivered to your door and peeked, which carriers are told not to do. That room has been arranged with real intention. The carrier wishes it known that their own room contains one chair and a boot. They are now reconsidering.'),
    note('color', s => s.found.length > 0, 'OFFICIAL NOTICE. This office has heard of a {color} {kind} growing on your farm. Staff have been going to look at it one at a time, so the counter is never empty. Staff have not been coming back. Please send ours home.', s => { const [kind, color] = s.found[s.found.length - 1].split('.'); return { kind, color }; }),
    note('garden', s => s.yard.items.length > START_YARD, 'The path past your garden now takes our carrier eleven minutes longer. The cause is stopping to look. We considered a blindfold, but there are ponds in this neighborhood. Carry on as you are. We will change the timetable.'),
    note('beds', s => s.open > G.START_PLOTS, 'Our carrier reports {beds} garden beds under cultivation at your address, having counted them three times to be sure and once more for pleasure. This office has one window box containing a single onion. The onion has been told about you. It is trying harder.', s => ({ beds: s.open })),
    note('pet', s => s.animals.some(a => a.hearts >= 2), 'Mail addressed to {pet} has gone up this month. All of it is from {pet}. We have explained that one cannot post a letter to oneself and then be surprised. The explanation was eaten. Kindly have a word.', s => ({ pet: petted(s).name })),
    note('level', s => G.levelOf(s.xp) >= 5, 'Our records show you have reached farm level {level}. To mark the occasion, the staff stood up. The counter clerk, who was already standing, sat down and stood up again so as not to be left out. No further action is required of you.', s => ({ level: G.levelOf(s.xp) })),
    note('hearts', s => s.friends.poppy.seen + s.friends.waffles.seen >= 3, 'Poppy and Waffles mention you at our counter roughly every visit. Yesterday it was twice before the stamp was even licked. We never repeat what customers say. It was all very nice. We have said too much already.'),
    note('coins', s => s.coins >= 500, 'Word at the sorting table is that someone on your farm has over {coins} coins. We wish to state that this office cannot be bought. We also wish to state that the kettle is broken, and that these two facts are unrelated. Mostly.', s => ({ coins: Math.floor(s.coins / 100) * 100 })),
  ];

  const WELCOME = { key: 'welcome', kind: 'story', who: 'juniper', gift: { coins: 20 },
    text: 'Hello, {name}! I am Juniper, a goose who travels. I carried this to your new mailbox myself and only got lost twice. There will be letters now, about one a day, and postcards from wherever I end up. Also, is there any bread?',
    r: [['Welcome, Juniper!', 'You said welcome. Hardly anyone says welcome to a goose. I stood in it for a while.'], ['That bread is mine.', 'I respect your position on the bread. I have not stopped thinking about it.']] };

  /* ---------- thank-yous for little favors, which come the next day with a present ---------- */
  const THANKS = {
    poppy2: ['I saw the hat! I have sketched it from three angles, one of them from behind a barrel. Mine is on order. Here is something for holding still while I stared.', { coins: 80 }],
    poppy4: ['A finished sign, standing up, being a sign! I looked at it until my knees went stiff. Then I went home and painted one letter of mine. A very good P.', { coins: 70 }],
    poppy6: ['You wore the crown and two people asked who made it. Two! I pretended to think about the answer. Take this, my little theater partner, with a bow from the whole cast.', { coins: 150 }],
    poppy8: ['My bench. I mean your bench. I mean the bench. I will sit on it in my mind whenever someone asks me the price of peonies. Hang this wreath somewhere soft.', { item: 'wreath' }],
    waffles2: ['I hear the bear has settled in. I asked for a report and received silence, which is excellent news. I picked you strawberries while I was mostly awake.', { crop: 'strawberry', n: 6 }],
    waffles4: ['I saw your lamp! I walked straight home without meeting a single duck. To celebrate I built a tiny house for a bird, so somebody else can find their way too.', { item: 'birdhouse' }],
    waffles6: ['A real tea table. I studied it very closely. The cups go ON the table. All this time! Here are some coins I found under my own, which is a stool.', { coins: 60 }],
    waffles7: ['The pajama club has two members and a quorum. The first motion was a nap. It passed. The second was that you deserve blueberries. I was awake for that one.', { crop: 'blueberry', n: 4 }],
  };

  /* ---------- the planned order, so that the kinds of letter take turns ---------- */
  const ORDER = ('card0 poppy1 note-outfit bunny card1 waffles1 note-farm poppy2 card2 chicken note-treat waffles2 card3 poppy3 note-hat cat card4 waffles3 note-room poppy4 ' +
    'card5 cow note-color waffles4 card6 poppy5 note-garden sheep card7 waffles5 note-beds poppy6 card8 note-pet waffles6 card9 poppy7 note-level waffles7 card10 note-hearts poppy8 card11 waffles8 note-coins').split(' ');
  const ALL = Object.fromEntries([WELCOME, ...NEIGHBOR_LETTERS, ...CARDS, ...ANIMAL_LETTERS, ...NOTES].map(l => [l.key, l]));
  const CAP = 2, APART = 4, CLOCK_SLIP = 30, MAX_TEXT = 800, MAX_FROM = 40, MAX_CODE = 20000, REPLY_PTS = 5;

  /* ---------- days: mail days begin at five in the morning, local time ---------- */
  // counted from calendar fields, so a 23 or 25 hour day is still one day
  const dayNumber = (y, m, d) => Math.round(Date.UTC(y, m - 1, d) / 864e5);
  function mailDay(now) {
    const t = new Date(now), day = dayNumber(t.getFullYear(), t.getMonth() + 1, t.getDate());
    return t.getHours() < 5 ? day - 1 : day;
  }
  const isoOf = day => new Date(day * 864e5).toISOString().slice(0, 10);
  // 'YYYY-MM-DD' of a real date to its day number, or null
  function dayOf(iso) {
    const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(iso || ''); if (!m) return null;
    const day = dayNumber(+m[1], +m[2], +m[3]);
    return +m[1] >= 2000 && isoOf(day) === iso ? day : null;
  }

  /* ---------- favors ---------- */
  const has = (place, id) => place.items.some(i => i.id === id);
  const favorDone = (s, f) => f.wear ? s.look[f.wear[0]] === f.wear[1] : has(s.room, f.item) || has(s.yard, f.item) || has(s.field, f.item);
  // only ask for things she can get now, or already has
  function canAsk(s, f) {
    const tab = f.wear ? f.wear[0] : 'item', id = f.wear ? f.wear[1] : f.item;
    if (f.wear ? s.owned.includes(id) : has(s.room, id) || has(s.yard, id) || has(s.field, id) || s.room.store[id] || s.yard.store[id] || s.field.store[id]) return true;
    return !!G.SHOP[tab][id] && G.SHOP[tab][id].level <= G.levelOf(s.xp);
  }
  // notice favors that are done. Returns true if anything changed
  function check(s, now) {
    let changed = false;
    for (const [key, f] of Object.entries(s.mail.favors)) {
      if (f.done || !ALL[key] || !ALL[key].favor || !favorDone(s, ALL[key].favor)) continue;
      f.done = mailDay(now); changed = true;
    }
    return changed;
  }

  /* ---------- delivering ---------- */
  const everyday = l => l.kind !== 'private' && l.kind !== 'thanks';
  const unread = s => s.mail.inbox.filter(l => !l.read);
  function eligible(s, t) {
    if (t.kind === 'story') return s.friends[t.who] ? s.friends[t.who].seen >= t.after && (!t.favor || canAsk(s, t.favor)) : true;
    if (t.kind === 'animal') return s.animals.some(a => a.kind === t.who);
    return t.kind !== 'note' || t.if(s);
  }
  // the next everyday letter: the first in the plan that can be sent, from someone else than last time if possible.
  // Once the written ones run out, notes come round again, the longest unseen first and never one seen lately.
  function pick(s) {
    const m = s.mail, last = ALL[m.history[m.history.length - 1]];
    const fresh = ORDER.map(k => ALL[k]).filter(t => !(t.key in m.sent) && eligible(s, t));
    if (fresh.length) return fresh.find(t => !last || t.who !== last.who) || fresh[0];
    const lately = m.history.slice(-APART);
    return NOTES.filter(t => eligible(s, t) && !lately.includes(t.key)).sort((a, b) => (m.sent[a.key] || 0) - (m.sent[b.key] || 0))[0] || null;
  }
  // a mix she hasn't found yet, for the little slip of paper
  function hint(s) {
    for (const kind of G.FLOWERS) for (const [a, b] of [['pink', 'yellow'], ['pink', 'sky'], ['yellow', 'sky'], ['pink', 'lilac']]) {
      const c = G.mix(a, b); if (!s.found.includes(G.colorId(kind, c))) return `Try ${a} and ${b} ${kind}s side by side. I hear they make ${c}.`;
    }
    return null;
  }
  function post(s, t, today) {
    const m = s.mail, l = { id: `${t.key}#${++m.seq}`, key: t.key, kind: t.kind, who: t.who, day: today, read: false, fav: false, taken: false, reply: -1, ps: null, vars: {}, gift: t.gift ? { ...t.gift } : null };
    if (t.vars) l.vars = t.vars(s);
    if (t.kind === 'animal') l.vars = { pet: s.animals.find(a => a.kind === t.who).name };
    if (l.gift && l.gift.hint) { const text = hint(s); l.gift = text ? { hint: text } : { coins: 25 }; }
    // the writer's next letter remembers what she answered
    if (m.said[t.who] && m.said[t.who].length) l.ps = m.said[t.who].shift();
    m.inbox.push(l);
    m.sent[t.key] = today;
    m.history.push(t.key); if (m.history.length > 12) m.history.shift();
    if (t.favor && !m.favors[t.key]) m.favors[t.key] = { done: 0, thanked: false };
    return l;
  }
  // private letters whose day has come. They don't count towards the two-letter limit
  function deliverPrivate(s, now) {
    const today = mailDay(now), m = s.mail;
    const due = m.waiting.filter(w => !w.on || dayOf(w.on) === null || dayOf(w.on) <= today).sort((a, b) => (a.on || '').localeCompare(b.on || '') || a.at - b.at);
    const got = due.map(w => ({ id: w.id, kind: 'private', day: today, read: false, fav: false, taken: false, from: w.from, text: w.text, inside: w.inside, h: w.h }));
    m.waiting = m.waiting.filter(w => !due.includes(w));
    m.inbox.push(...got);
    // if she was still changing one of these, what she typed stays, as a new letter
    if (m.draft && due.some(w => w.id === m.draft.id)) m.draft.id = '';
    return got;
  }
  // everything that should be in the box by now. Returns the new arrivals; nothing comes during the first guided session
  function deliver(s, now) {
    const m = s.mail; if (s.tut || !s.farm) return [];
    const today = mailDay(now), out = deliverPrivate(s, now);
    check(s, now);
    for (const [key, f] of Object.entries(m.favors)) {
      if (f.done - today > CLOCK_SLIP) f.done = today;
      if (f.thanked || !f.done || today <= f.done || !THANKS[key]) continue;
      f.thanked = true;
      const [, gift] = THANKS[key], who = ALL[key].who;
      const l = { id: `thanks-${key}#${++m.seq}`, key: 'thanks-' + key, kind: 'thanks', who, day: today, read: false, fav: false, taken: false, reply: -1, ps: m.said[who] && m.said[who].length ? m.said[who].shift() : null, vars: {}, gift: { ...gift } };
      m.inbox.push(l); m.sent[l.key] = today; out.push(l);
    }
    if (!m.welcomed) { m.welcomed = true; m.day = today; out.push(post(s, WELCOME, today)); }
    // a clock that was once far ahead must not silence the mailbox for months
    else if (m.day - today > CLOCK_SLIP) m.day = today;
    else if (today > m.day) {
      m.day = today;
      if (m.inbox.filter(l => !l.read && everyday(l)).length < CAP) { const t = pick(s); if (t) out.push(post(s, t, today)); }
    }
    // a favor may have been done before it was ever asked
    check(s, now);
    return out;
  }

  /* ---------- reading ---------- */
  const find = (s, id) => s.mail.inbox.find(l => l.id === id);
  const fill = (s, l, text) => text.replace(/\{(\w+)\}/g, (all, k) => k === 'name' ? s.name || 'friend' : l.vars && l.vars[k] !== undefined ? String(l.vars[k]) : all);
  // what a letter says, as plain text. Returns null for a letter this version doesn't know
  function read(s, l) {
    if (l.kind === 'private') return { title: l.from, from: l.from, text: l.text, sign: l.from, gift: GIFTS_INSIDE[l.inside] || null, replies: [] };
    const thanks = l.kind === 'thanks' ? THANKS[l.key.slice(7)] : null, t = l.kind === 'thanks' ? null : ALL[l.key];
    if (!thanks && !t) return null;
    const w = WRITERS[l.who] || WRITERS.post;
    let ps = '';
    if (l.ps && ALL[l.ps[0]] && ALL[l.ps[0]].r && ALL[l.ps[0]].r[l.ps[1]]) ps = ALL[l.ps[0]].r[l.ps[1]][1];
    const pet = l.kind === 'animal' ? l.vars.pet || w.name : '';
    const favor = t && t.favor ? { text: t.favor.text, done: !!(s.mail.favors[l.key] || {}).done } : null;
    return { title: pet || w.name, from: pet || w.name, text: thanks ? thanks[0] : fill(s, l, t.text), sign: pet || w.sign, ps, favor, gift: l.gift, place: t && t.place, n: t && t.n,
      replies: t && t.r ? t.r.map(x => x[0]) : [] };
  }
  const GIFTS_INSIDE = { coins: { coins: 100 }, bouquet: { item: 'giftbouquet' }, bow: { item: 'bigbow' } };
  const PLACE_OF = { birdhouse: 'yard' };
  const owns = (s, place, id) => !!s[place].store[id] || has(s[place], id);
  const cardsHeld = s => CARDS.filter(c => s.mail.inbox.some(l => l.key === c.key && l.read)).map(c => c.n);
  // she breaks the seal. A postcard can go on the wall from now on, and the twelfth brings the suitcase
  function open(s, id) {
    const l = find(s, id); if (!l || l.read) return l;
    l.read = true;
    if (l.kind === 'card' && ALL[l.key]) {
      const item = 'postcard.' + ALL[l.key].n;
      if (!owns(s, 'room', item)) s.room.store[item] = 1;
      if (!s.mail.suitcase && cardsHeld(s).length === CARDS.length) { s.mail.suitcase = true; l.gift = { item: 'suitcase' }; }
    }
    return l;
  }
  // take what came inside, once
  function take(s, id) {
    const l = find(s, id); if (!l || l.taken) return null;
    const c = read(s, l), gift = c && c.gift; if (!gift || gift.hint) return null;
    l.taken = true;
    if (gift.coins) s.coins += Math.max(0, Math.min(200, gift.coins | 0));
    else if (gift.crop) for (let i = 0; i < Math.min(10, gift.n || 1); i++) G.addToBasket(s, gift.crop, G.sellOf(gift.crop));
    else if (gift.item) { const place = PLACE_OF[gift.item] || 'room'; s[place].store[gift.item] = (s[place].store[gift.item] || 0) + 1; }
    return gift;
  }
  // answer once; the writer mentions it next time, and neighbors grow a little closer
  function reply(s, id, i) {
    const l = find(s, id); if (!l || l.kind === 'private' || l.reply !== -1) return false;
    const t = ALL[l.key]; if (!t || !t.r || !t.r[i]) return false;
    l.reply = i; (s.mail.said[l.who] = s.mail.said[l.who] || []).push([l.key, i]);
    if (s.friends[l.who]) s.friends[l.who].pts += REPLY_PTS;
    return true;
  }

  /* ---------- private letters and their codes ---------- */
  const INSIDE = ['', 'coins', 'bouquet', 'bow'];
  const length = t => [...t].length; // an emoji counts once
  const newId = () => Array.from({ length: 12 }, () => Math.floor(Math.random() * 36).toString(36)).join('');
  const clean = t => String(t).replace(/\r\n?/g, '\n');
  // what is wrong with a letter, or ''
  function problem(f) {
    if (!f.text || !f.text.trim()) return 'Write something first.';
    if (length(f.text) > MAX_TEXT) return `The letter is ${length(f.text) - MAX_TEXT} characters too long.`;
    if (length(f.from || '') > MAX_FROM) return 'The name under From is too long.';
    if (f.on && dayOf(f.on) === null) return 'Pick a real date.';
    return '';
  }
  const bytes = t => new TextEncoder().encode(t);
  function crc(list) {
    let c = -1;
    for (const b of list) { c ^= b; for (let k = 0; k < 8; k++) c = c >>> 1 ^ (c & 1 ? 0xEDB88320 : 0); }
    return ((c ^ -1) >>> 0).toString(16).padStart(8, '0');
  }
  // only hides the words from a casual glance. Anyone who wants to can read a code
  function cover(list, seed) {
    let x = parseInt(seed, 16) || 1;
    return Uint8Array.from(list, b => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return b ^ (x >>> 24); });
  }
  const payload = f => JSON.stringify({ i: f.id, f: f.from || '', t: f.text, d: f.on || '', g: f.inside || '' });
  const hashOf = f => crc(bytes(payload(f)));
  function encode(f) {
    const data = bytes(payload(f)), sum = crc(data);
    const b64 = btoa(String.fromCharCode(...cover(data, sum))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return `RF1.${b64}.${sum}`;
  }
  // { letter } or { error }. Never throws
  function decode(code) {
    const bad = { error: 'That code doesn\'t look right. Copy the whole message and try again.' };
    if (typeof code !== 'string') return bad;
    if (code.length > MAX_CODE) return { error: 'That is too long to be a letter code.' };
    // messaging apps like to wrap lines and slip in spaces
    const tidy = code.replace(/[\s\u00AD\u200B-\u200F\u2060\uFEFF]/g, '').replace(/^["'“‘<]+|["'”’>]+$/g, '');
    const m = /^RF1\.([A-Za-z0-9_-]+)\.([0-9a-f]{8})$/.exec(tidy); if (!m) return bad;
    try {
      const raw = atob(m[1].replace(/-/g, '+').replace(/_/g, '/'));
      const data = cover(Uint8Array.from(raw, c => c.charCodeAt(0)), m[2]);
      if (crc(data) !== m[2]) return bad;
      const o = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(data));
      if (!o || typeof o !== 'object' || Array.isArray(o) || Object.keys(o).sort().join() !== 'd,f,g,i,t') return bad;
      if (!['i', 'f', 't', 'd', 'g'].every(k => typeof o[k] === 'string')) return bad;
      if (!/^[a-z0-9]{6,32}$/.test(o.i) || !INSIDE.includes(o.g)) return bad;
      const letter = { id: o.i, from: o.f, text: o.t, on: o.d, inside: o.g };
      return problem(letter) ? bad : { letter };
    } catch (e) { return bad; }
  }
  const form = f => ({ id: f.id || newId(), from: clean(f.from || '').trim(), text: clean(f.text || ''), on: f.on || '', inside: INSIDE.includes(f.inside) ? f.inside : '' });
  // save a letter written at the desk; with the id of a waiting one, change that one
  function write(s, f, now) {
    const l = form(f), error = problem(l); if (error) return { error };
    const m = s.mail;
    // an id that has already arrived belongs to her now, so this becomes a new letter
    if (m.inbox.some(x => x.id === l.id)) l.id = newId();
    const w = { ...l, h: hashOf(l), at: now, via: 'desk' }, i = m.waiting.findIndex(x => x.id === l.id);
    if (i < 0) m.waiting.push(w); else m.waiting[i] = w;
    return { letter: w };
  }
  const remove = (s, id) => { const n = s.mail.waiting.length; s.mail.waiting = s.mail.waiting.filter(w => w.id !== id); return n !== s.mail.waiting.length; };
  // a pasted code. status: 'arrived', 'waiting' or 'have'
  function redeem(s, code, now) {
    const got = decode(code); if (got.error) return got;
    const m = s.mail, l = got.letter, h = hashOf(l);
    if (m.inbox.some(x => x.h === h) || m.waiting.some(x => x.h === h)) return { status: 'have' };
    let id = l.id; while (m.inbox.some(x => x.id === id)) id += 'x';
    const w = { ...l, id, h, at: now, via: 'code' }, i = m.waiting.findIndex(x => x.id === id);
    if (i < 0) m.waiting.push(w); else m.waiting[i] = w;
    const arrived = !s.tut && s.farm ? deliverPrivate(s, now) : [];
    return { status: arrived.some(x => x.id === id) ? 'arrived' : 'waiting', id };
  }

  root.Mail = { WRITERS, WELCOME, NEIGHBOR_LETTERS, CARDS, ANIMAL_LETTERS, NOTES, THANKS, ORDER, ALL, CAP, APART, MAX_TEXT, MAX_FROM, REPLY_PTS, CLOSET,
    mailDay, dayOf, isoOf, eligible, canAsk, favorDone, check, pick, deliver, deliverPrivate, unread, find, read, open, take, reply, cardsHeld,
    length, newId, problem, encode, decode, write, remove, redeem };
  if (typeof module !== 'undefined') module.exports = root.Mail;
})(typeof window !== 'undefined' ? window : globalThis);
