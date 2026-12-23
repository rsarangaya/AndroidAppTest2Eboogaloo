// What Poppy and Waffles say. No DOM here, so it can be tested in Node.
// A line is [mood, words]. {name} becomes the player's name and {pet} an animal's name.
(function (root) {
  // one scene for each heart, then what she is handed
  const SCENES = {
    poppy: [
      [['excited', 'That is the best jam I have had all week. Possibly all month. I licked the lid.'],
        ['happy', 'I run the flower cart down the lane. Well. It is mostly a cart.'],
        ['happy', 'Here, hair clips. I made them on a slow afternoon. I have a lot of slow afternoons.'],
        ['thoughtful', 'Oh, and plant two flower colors side by side. Sometimes they mix. I have seen it happen!']],
      [['thoughtful', 'Someone asked if my cart was a real flower shop. I said "nearly."'],
        ['shy', 'It is not nearly. A real shop has a door. And a little bell.'],
        ['happy', 'But a cart can go places a door cannot. Take one for your garden, {name}.']],
      [['shy', 'Can I tell you something silly? My flowers are only ordinary flowers.'],
        ['thoughtful', 'Pink ones, yellow ones. Anyone can grow those. Why would anyone come to a shop for them?'],
        ['happy', 'You do not think they are ordinary? Hm. You may be the first.'],
        ['excited', 'Then learn my bouquet. It is the one thing I am sure about.']],
      [['excited', 'I wore my florist dress to the bank today! To ask about a little shop.'],
        ['shy', 'Then I hid behind a potted fern until they closed.'],
        ['thoughtful', 'The fern was very supportive. I still have not asked.'],
        ['happy', 'I made a second dress. Wear it, so one of us looks brave.']],
      [['thoughtful', 'I keep thinking about your colors. A flower nobody has seen before...'],
        ['happy', 'People would stop walking. They would say "where did THAT come from?"'],
        ['excited', 'And I would say "a friend." I asked the bank. I ASKED THE BANK.'],
        ['happy', 'They said yes. So I planted you a butterfly garden. I had nervous energy.']],
      [['excited', 'Look! I painted the sign. It took eleven tries and one ruined apron.'],
        ['shy', 'It says "Poppy\'s," and underneath, very small, "and {name}."'],
        ['thoughtful', 'I was scared my flowers were not special. Then you kept showing up for them.'],
        ['happy', 'Fox ears, so we match. And a picture, so you remember who got me here.']],
    ],
    waffles: [
      [['sleepy', 'Mmm. Oh. I fell asleep on your counter. Sorry. It is a good counter.'],
        ['happy', 'My grandmother had a book of recipes. I lost it. I lose a lot of things.'],
        ['thoughtful', 'But that smell just reminded me... carrots. And she always hummed.'],
        ['excited', 'Carrot cake! I remember it! Write it down before I nap.']],
      [['happy', 'I found something of Grandma\'s. Not the book. It was in my other sock drawer.'],
        ['shy', 'Her honey pot. I talk to it sometimes. It is a good listener.'],
        ['happy', 'It would like your house better. My house has a lot of me in it.']],
      [['sleepy', 'I had a dream about her kitchen. There was blue everywhere.'],
        ['thoughtful', 'Blue on her apron, blue on the spoon, blue on me. I was very small.'],
        ['excited', 'Muffins! Blueberry muffins! I ate the batter and got in so much trouble.'],
        ['happy', 'It was worth it. Here is how she made them.']],
      [['thoughtful', 'On hot days she made something pink. With a straw.'],
        ['happy', 'I kept thinking soup. It was not soup. That was a hard week.'],
        ['excited', 'Strawberry shake! You helped me remember three whole things, {name}.']],
      [['shy', 'I knitted you something. I started it in spring and woke up in fall.'],
        ['happy', 'It is the sweater she made me, only your size. I think. I measured a chair.'],
        ['thoughtful', 'I used to think the recipes were gone with the book. Now they are just... here.']],
      [['happy', 'I got a new book. An empty one. I have not lost it for nine days.'],
        ['thoughtful', 'Grandma wrote a name on the first page of hers. Who the cooking was for.'],
        ['shy', 'So the first page of mine says {name}. In pen. No taking it back.'],
        ['excited', 'Bear ears! And a picture of us! I only blinked in three of them.']],
    ],
  };

  // the first hello, before her first wish
  const INTRO = [
    ['excited', 'Oh! Someone finally opened the café! I am Poppy. I sell flowers next door.'],
    ['shy', 'I skipped breakfast to come say hello. Would you make me a strawberry jam?'],
    ['happy', 'Grow three strawberries, then stir them up in here. I will wait very patiently. Ish.'],
  ];

  const hat = (...ids) => c => ids.includes(c.s.look.hat);
  const outfit = (...ids) => c => ids.includes(c.s.look.outfit);
  const hours = (a, b) => c => c.hour >= a && c.hour < b;
  const night = c => c.hour >= 20 || c.hour < 5;
  const loved = id => c => c.f.last === id;
  const pet = c => c.s.animals.length > 0;
  const newColor = kind => c => c.s.found.some(id => id.startsWith(kind));
  const GREETINGS = {
    poppy: [
      ['happy', 'Hi {name}! I sold one whole tulip today. To a bee. No money, but still.'],
      ['excited', 'Do you smell that? That is either spring or my apron.'],
      ['thoughtful', 'A daisy told me it wants to be a rose. I said we all have dreams.'],
      ['happy', 'I practiced my shop bell voice. Ding! Welcome! Too much?'],
      ['shy', 'I am not hovering. I am standing near your jam by coincidence.'],
      ['excited', 'Good morning! The flowers and I have been up for HOURS.', hours(5, 11)],
      ['happy', 'Evening light makes everything look expensive. Even my cart.', hours(17, 20)],
      ['thoughtful', 'It is late. My tulips are asleep. I tucked them in. Do not tell anyone.', night],
      ['excited', 'A {color} {kind}! I had to sit down. I am still a bit sat down.', c => c.s.found.length > 0],
      ['happy', 'People keep asking where the new colors come from. I look mysterious.', c => c.s.found.length > 1],
      ['excited', 'That rose color of yours is going in my window. When I have a window.', newColor('rose')],
      ['excited', 'You are wearing the clips! They have never looked so employed.', hat('clips')],
      ['happy', 'Fox ears! Hello, cousin.', hat('fox')],
      ['happy', 'A flower crown! You look like my best sales day.', hat('crown')],
      ['thoughtful', 'That hat is very good. I am being normal about it.', hat('straw', 'beret', 'tiara')],
      ['excited', 'The florist dress! We are a staff meeting now.', outfit('florist')],
      ['happy', 'Is that a new outfit? Spin. Just once. For business reasons.', outfit('gown', 'coquette', 'sailor', 'berry', 'rosegown')],
      ['happy', '{pet} sniffed my flowers and sneezed. I am taking it as a review.', pet],
      ['excited', 'I am still thinking about that posy. I gave it its own chair.', loved('posy')],
      ['excited', 'That bouquet! I cried a tiny amount. A professional amount.', loved('bouquet')],
    ],
    waffles: [
      ['sleepy', 'Mm? I was not asleep. I was resting both eyes at once.'],
      ['happy', 'Hi {name}. I came here for a reason. It will come back to me.'],
      ['thoughtful', 'Is it a spoon if you only use it for eating jam out of the jar?'],
      ['happy', 'I baked bread today. Then I found yesterday\'s bread. So, bread.'],
      ['shy', 'I put salt in a cake once. We do not talk about salt.'],
      ['sleepy', 'Morning. I think. My pillow has not agreed yet.', hours(5, 11)],
      ['happy', 'Afternoon is the best nap. Second best is all the other ones.', hours(12, 17)],
      ['sleepy', 'You are up late. I am up late by accident.', night],
      ['excited', 'A {color} {kind}? I thought I was dreaming. I checked. Twice.', c => c.s.found.length > 0],
      ['happy', 'Bear ears! You look very wise and a bit sleepy.', hat('bear')],
      ['excited', 'The sweater fits! The chair was a good guess.', outfit('sweater')],
      ['happy', 'Nice pajamas. Finally, someone who dresses for work.', outfit('pajama')],
      ['thoughtful', 'Your hat is nice. I would lose it in a day.', hat('straw', 'beret', 'crown', 'tiara')],
      ['happy', '{pet} sat on my foot. I live here now.', pet],
      ['happy', 'I dreamed about your jam. In the dream it was a lake.', loved('jam')],
      ['excited', 'That carrot cake. Grandma would have pretended not to be impressed.', loved('cake')],
      ['happy', 'I have muffin crumbs in my sweater. Saving them for later.', loved('muffins')],
      ['excited', 'That shake! I drank it so fast I woke up.', loved('shake')],
    ],
  };

  const THANKS = {
    poppy: [['excited', 'For me?! You are wonderful. I am telling the bees.'], ['happy', 'Perfect. You always get it just right.'], ['excited', 'Yes! My whole afternoon is saved.']],
    waffles: [['happy', 'Oh, thank you. I will try not to sit on it.'], ['excited', 'Smells so good I am nearly awake.'], ['shy', 'You remembered. I barely remembered.']],
  };
  const LOVED = {
    poppy: [['excited', 'My FAVORITE. Nobody look at me, I am having a moment.']],
    waffles: [['excited', 'Sweet things! The best kind of things. Thank you.']],
  };
  // what they say about a wish; the first one is for their very first
  const ASKS = {
    poppy: ['Strawberry jam, please! I will love you forever, or until lunch.', 'I have a craving and a plan. The plan is you.', 'Could you help? My window display is looking very empty.', 'I promised a customer. My first customer. No pressure.'],
    waffles: ['Two strawberries? I had some. I ate them asleep.', 'I wrote a shopping list and lost it. This is from memory.', 'I want to bake something. Could you spare these?', 'My tummy made a very specific request.'],
  };

  const pickFrom = (n, last, rng) => { let i = Math.floor(rng() * n); if (i === last) i = (i + 1) % n; return i; };
  // a greeting that fits right now, never the same one twice running; remembers it in the save
  function greet(s, who, hour, rng = Math.random) {
    const f = s.friends[who], c = { s, f, hour };
    const fits = GREETINGS[who].map((g, i) => ({ g, i })).filter(x => (!x.g[2] || x.g[2](c)) && x.i !== f.said);
    // lines that react to something come up more often than the everyday ones
    const bag = fits.flatMap(x => x.g[2] ? [x, x] : [x]);
    const { g, i } = bag[Math.floor(rng() * bag.length)];
    f.said = i;
    const found = s.found[s.found.length - 1], [kind, color] = found ? found.split('.') : [];
    const pets = s.animals, a = pets[Math.floor(rng() * pets.length)];
    return { mood: g[0], text: g[1].replace('{color}', color || '').replace('{kind}', kind || '').replace('{pet}', a ? a.name : '') };
  }

  root.Story = { SCENES, INTRO, GREETINGS, THANKS, LOVED, ASKS, greet, pickFrom };
  if (typeof module !== 'undefined') module.exports = root.Story;
})(typeof window !== 'undefined' ? window : globalThis);
