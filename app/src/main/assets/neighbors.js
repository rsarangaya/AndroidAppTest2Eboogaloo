// Talking to Poppy and Waffles, their heart scenes, wish tags on the farm and the first-day guide.
(function () {
  const { S, G, A, IC, $, price, time, play, toast, rise, petals, shower, sparkles, coinsFrom, mid, esc, save, hud, nav, sheet, draw, soon, levelled, nameOf, level, wearPic, SHEETS, ACT, SCREENS, hooks, plotPos } = UI;
  const nameIn = t => t.replace('{name}', esc(S.name || 'friend'));
  const day = () => new Date().toDateString();
  const hearts = f => `<div class="hearts big-h" role="img" aria-label="${f.seen} of 6 hearts">${G.HEARTS.map((at, i) => { const from = i ? G.HEARTS[i - 1] : 0, k = i < f.seen ? 1 : Math.max(0, Math.min(1, (f.pts - from) / (at - from))); return `<span class="hh">${IC.heart0}<span style="height:${Math.round(k * 100)}%">${IC.heart}</span></span>`; }).join('')}</div>`;
  const portrait = (who, mood) => `<div class="portrait ${who}">${Friends.portrait(who, mood)}</div>`;

  /* ---------- a chat ---------- */
  ACT.talk = who => {
    if (!S.friends[who].met && who === 'poppy') { play('tap'); return sheet('intro', 0); }
    const f = S.friends[who];
    play('tap'); f.met = true;
    const chatted = G.chat(S, who, day());
    const first = !f.done && f.wish;
    const g = first ? { mood: who === 'poppy' ? 'excited' : 'shy', text: Story.ASKS[who][0] } : Story.greet(S, who, new Date().getHours());
    g.text = g.text.replace('{name}', S.name || 'friend');
    save(); nav();
    sheet('talk', { who, ...g, chatted });
  };
  SHEETS.talk = ({ who, mood, text, chatted, thanks }) => {
    const f = S.friends[who], n = G.NEIGHBORS[who], w = f.wish;
    let box;
    if (thanks) box = `<div class="got-back">${price('+' + thanks.coins)}<span class="pts">${IC.heart}+${thanks.pts}</span><span class="pts">+${thanks.xp} XP</span></div><div class="acts"><button class="btn" data-act="close">Bye for now</button></div>`;
    else if (w) {
      const r = G.reward(S, who), ready = G.canGive(S, who);
      const want = Object.entries(w.want);
      const make = want.find(([id, k]) => G.RECIPES[id] && G.count(S, id) < k && G.canCook(S, id));
      const ask = f.done ? Story.ASKS[who][1 + f.done % (Story.ASKS[who].length - 1)] : '';
      box = `<div class="wish ${ready ? 'ok' : ''}">${ask ? `<p>${ask}</p>` : ''}<div class="wants">${want.map(([id, k]) => { const have = Math.min(k, G.count(S, id)); return `<div class="want ${have === k ? 'got' : ''}"><div class="pic">${A.thumb.any(id)}</div><b>${have}/${k}</b></div>`; }).join('')}<div class="reward">${price(r.coins)}<small>${r.loved ? 'A favorite! ' : ''}+${r.pts} ${IC.heart}</small></div></div>
        <p class="what">${want.map(([id, k]) => UI.amount(id, k)).join(' and ')}</p></div>
        <div class="acts">${f.done ? `<button class="btn plain small" data-act="swapWish" data-v="${who}">Something else?</button>` : ''}${make ? `<button class="btn" data-act="cook" data-v="${make[0]}">Make it now</button>` : `<button class="btn" data-act="give" data-v="${who}" ${ready ? '' : 'disabled'}>Give</button>`}</div>`;
    } else box = `<div class="wish away"><p>${n.name} will be back with a new wish ${f.at > UI.now() ? 'in ' + time(f.at - UI.now()) : 'soon'}.</p></div>`;
    return [n.name, `<div class="talk">${portrait(who, thanks ? 'excited' : G.canGive(S, who) ? (mood === 'happy' ? 'excited' : mood) : mood)}<div class="side">${hearts(f)}<small>${f.seen >= 6 ? 'Best friends' : 'Next heart brings a present'}</small>${chatted ? `<small class="chat">+${chatted} for stopping to chat</small>` : ''}</div></div>
      <div class="says">${esc(text)}</div>${box}`, false, 'talking'];
  };
  ACT.give = (who, el) => {
    const at = mid(el), r = G.give(S, who, UI.now()); if (!r) return;
    const loves = r.loved ? Story.LOVED[who] : Story.THANKS[who], [mood, text] = loves[Math.floor(Math.random() * loves.length)];
    play('coin'); if (r.levels) levelled(); hud(); nav(); draw(); save();
    sheet('talk', { who, mood, text, thanks: r });
    coinsFrom(at); rise(at[0], at[1] - 30, IC.coin + '+' + r.coins); petals(innerWidth / 2, innerHeight * .4, 14);
  };
  ACT.swapWish = who => { if (G.swapWish(S, who, UI.now())) { play('tap'); save(); nav(); hud(); draw(); sheet('talk', { who, mood: 'thoughtful', text: who === 'poppy' ? 'Hmm. Let me think of something. Back soon!' : 'Oh. I will think. Thinking makes me sleepy.' }); } };

  /* ---------- heart scenes and the first hello ---------- */
  const line = (who, mood, text, more) => `${portrait(who, mood)}<div class="says" aria-live="polite"><b>${G.NEIGHBORS[who].name}</b>${nameIn(text)}</div><p class="tap-on">${more}</p>`;
  SHEETS.intro = i => { const [mood, text] = Story.INTRO[i]; return ['Poppy', line('poppy', mood, text, i < Story.INTRO.length - 1 ? 'Tap to go on' : 'Tap to get started'), true, 'scene']; };
  const PRESENT = r => {
    if (r.recipe) return [G.RECIPES[r.recipe].name, Treats.thumb(r.recipe), 'New recipe'];
    if (r.item) return [A.ITEMS[r.item].name, A.thumb.item(r.item), r.place === 'room' ? 'For the house' : 'For the garden'];
    const tab = r.hat ? 'hat' : 'outfit', id = r.hat || r.outfit;
    return [Avatar.CLOSET[tab].items[id][0], wearPic(tab, id, S.look), 'For you'];
  };
  SHEETS.scene = ({ who, n, i }) => {
    const lines = Story.SCENES[who][n - 1];
    if (i < lines.length) return [`${G.NEIGHBORS[who].name}, heart ${n}`, `<div class="hearttag">${IC.heart} ${n}</div>` + line(who, lines[i][0], lines[i][1], 'Tap to go on'), true, 'scene'];
    const rewards = G.REWARDS[who][n - 1], wear = rewards.find(r => r.hat || r.outfit);
    return ['A present', `<div class="hearttag">${IC.heart} ${n}</div>${portrait(who, 'excited')}<h3 class="from">From ${G.NEIGHBORS[who].name}</h3><div class="unlocks presents">${rewards.map(r => { const [name, pic, kind] = PRESENT(r); return `<div class="tile"><div class="pic">${pic}</div>${name}<small>${kind}</small></div>`; }).join('')}</div>
      <div class="acts">${wear ? `<button class="btn plain" data-act="next">Later</button><button class="btn" data-act="wearGift" data-v="${wear.hat ? 'hat' : 'outfit'}:${wear.hat || wear.outfit}">Put it on</button>` : '<button class="btn" data-act="next">Thank you</button>'}</div>`, true, 'scene'];
  };
  // moves a conversation along; the last step closes it
  ACT.next = () => {
    const { sheetName: name, sheetArg: arg } = UI.state();
    play('tap');
    if (name === 'intro') {
      if (arg < Story.INTRO.length - 1) return sheet('intro', arg + 1);
      S.friends.poppy.met = true; save(); return sheet(null);
    }
    if (arg.i < Story.SCENES[arg.who][arg.n - 1].length) return sheet('scene', { ...arg, i: arg.i + 1 });
    if (arg.who === 'poppy') S.tut = false;
    save(); sheet(null); draw();
  };
  ACT.wearGift = v => {
    const [tab, id] = v.split(':'); S.look[tab] = id; save(); ACT.next(); draw();
    toast('Looking lovely'); petals(innerWidth / 2, innerHeight * .5, 14);
  };

  /* ---------- the top of each screen ---------- */
  const tag = who => {
    const w = S.friends[who].wish; if (!w) return '';
    const ready = G.canGive(S, who);
    return `<button class="pill wishtag ${ready ? 'ok' : ''}" data-act="go" data-v="cafe" aria-label="${G.NEIGHBORS[who].name}'s wish"><span class="face">${Friends.face(who)}</span>${Object.entries(w.want).map(([id, n]) => `<span class="it">${A.thumb.any(id)}<b>${Math.min(n, G.count(S, id))}/${n}</b></span>`).join('')}</button>`;
  };
  UI.hudExtra = screen => {
    if (screen === 'farm') return (S.tut ? '' : `<div id="wishes">${tag('poppy')}${tag('waffles')}</div>`) + (S.tut ? '' : `<button id="album" class="pill" data-act="sheet" data-v="album">${IC.book}Album</button>`);
    if (screen === 'cafe') return `<button id="door" class="pill" data-act="sheet" data-v="basket">${IC.basket}Basket</button><button id="deco" class="pill" data-act="sheet" data-v="recipes">${IC.book}Recipes</button>`;
    return '';
  };
  // a neighbor with something to say greets her the first time she looks in
  hooks.push(() => { const st = UI.state(); if (st.screen === 'cafe' && !st.sheetName && !st.edit && !S.friends.poppy.met && S.farm) sheet('intro', 0); });

  /* ---------- the guide: until Poppy's first heart, always point at the next step ---------- */
  function guide() {
    if (!S.tut || !S.farm) return null;
    const { screen } = UI.state(), f = S.friends.poppy;
    if (f.seen || S.cooking) return null;
    const toFarm = { text: 'Back to the farm', at: '#nav [data-v="farm"]' }, toCafe = text => ({ text, at: '#nav [data-v="cafe"]' });
    if (!f.met) return screen === 'cafe' ? null : toCafe('Someone is waiting at the café');
    if (f.done) return null;
    if (G.canGive(S, 'poppy')) return screen === 'cafe' ? { text: 'Give Poppy her jam', at: '[data-who="poppy"]' } : toCafe('Take the jam to Poppy');
    if (G.canCook(S, 'jam')) return screen === 'cafe' ? { text: 'Tap the mixer to make jam', at: '#mixer' } : toCafe('3 strawberries! Go to the café');
    if (screen !== 'farm') return toFarm;
    const beds = S.plots.slice(0, S.open), of = test => beds.findIndex(p => p && p.crop === 'strawberry' && test(p));
    const need = 3 - G.count(S, 'strawberry'), planted = beds.filter(p => p && p.crop === 'strawberry').length;
    const bed = i => ({ at: `[data-plot="${i}"]` });
    const ripe = of(G.isRipe);
    if (ripe >= 0) return { text: 'Tap the ripe strawberries to pick them', ...bed(ripe) };
    if (planted < need) {
      const empty = beds.indexOf(null);
      if (empty >= 0 && S.coins >= G.CROPS.strawberry.cost) return { text: `Plant ${need} strawberries for Poppy's jam`, ...bed(empty) };
      if (empty < 0) return { text: 'Pick something ripe to free up a bed' };
      return { text: 'Sell something from your basket to buy seeds' };
    }
    const dry = of(p => !G.isRipe(p) && p.water < .5);
    if (dry >= 0) return { text: 'Tap a thirsty plant to water it', ...bed(dry) };
    const soonest = Math.min(...beds.filter(p => p && p.crop === 'strawberry').map(G.timeLeft));
    return { text: `Growing! Ready in ${soonest < 60e3 ? 'under a minute' : time(soonest)}` };
  }
  // inside panels, the button to press glows
  const NUDGE = { seeds: '[data-act="seed"][data-v="strawberry"]', recipes: '.recipe[data-r="jam"] [data-act="cook"]', result: '[data-act="talk"]', talk: '[data-act="give"]:not([disabled]), [data-act="cook"], [data-act="close"].btn' };
  function point() {
    const tip = $('tip'), arrow = $('point'), st = UI.state(), step = st.edit ? null : guide();
    if (S.tut && st.sheetName && NUDGE[st.sheetName] && !S.friends.poppy.seen) document.querySelectorAll('#sheet :is(' + NUDGE[st.sheetName] + ')').forEach(e => e.classList.add('nudge'));
    const hide = !step || st.sheetName || S.cooking;
    tip.hidden = !!hide; arrow.hidden = !!hide || !step.at;
    if (hide) return;
    const html = `<span class="face">${Friends.face('poppy')}</span><span>${step.text}</span>`;
    if (tip.innerHTML !== html) tip.innerHTML = html;
    if (!step.at) return;
    const el = document.querySelector(step.at); if (!el) { arrow.hidden = true; return; }
    const r = el.getBoundingClientRect();
    arrow.style.left = r.left + r.width / 2 + 'px';
    arrow.style.top = r.top + Math.min(8, r.height * .1) + 'px';
  }
  let t; hooks.push(() => { point(); clearTimeout(t); t = setTimeout(point, 450); }); // once more after things slide into place
  addEventListener('resize', () => setTimeout(point, 200));
})();
