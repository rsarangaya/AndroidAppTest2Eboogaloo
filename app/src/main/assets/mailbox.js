// The mailbox screens: opening letters, kept letters, postcards, letter codes and the hidden writing desk.
(function () {
  const { S, G, A, IC, $, now, esc, price, play, toast, shower, rise, petals, coinsFrom, toCafe, mid, calm, save, flush, hud, nav, sheet, draw, SHEETS, ACT, hooks } = UI;
  const M = Mail, W = MailArt;
  const fresh = () => M.unread(S).length;
  const dateOf = (day, long) => new Date(day * 864e5).toLocaleDateString('en-US', { month: long ? 'long' : 'short', day: 'numeric', timeZone: 'UTC' });
  const writtenTo = () => S.name || 'friend';
  const arg = () => UI.state().sheetArg, open = () => UI.state().sheetName;

  /* ---------- on the farm and in the garden ---------- */
  const post = () => `<rect x="-26" y="-80" width="56" height="86" fill="#fff" fill-opacity="0"/>${W.mailbox(fresh())}`;
  UI.postSvg = () => { const n = fresh(); return `<g id="post" class="tap" data-act="sheet" data-v="mail" role="button" aria-label="Mailbox${n ? `, ${n} new` : ''}" transform="translate(26,512)">${post()}</g>`; };
  UI.peek = () => fresh() ? W.peek() : '';
  function refreshBox() {
    const g = $('post'), n = fresh(); if (g) { g.innerHTML = post(); g.setAttribute('aria-label', 'Mailbox' + (n ? `, ${n} new` : '')); }
    if (UI.state().screen === 'yard') draw();
  }
  // called on the clock: mail only comes when nothing else is going on, and only ever changes the mailbox
  UI.mail = () => {
    const st = UI.state();
    if (st.sheetName || st.edit || st.pressing || document.hidden || S.cooking || UI.pending()) return;
    const day = S.mail.day, got = M.deliver(S, now());
    if (got.length) { flush(); refreshBox(); toast(got.length > 1 ? 'The mail is here!' : 'A letter has arrived!'); }
    else if (S.mail.day !== day) save();
  };

  /* ---------- a letter on its paper ---------- */
  const faceOf = l => l.kind === 'animal' ? A.thumb.animal(l.who) : l.who === 'juniper' ? W.gooseFace() : G.NEIGHBORS[l.who] ? Friends.face(l.who) : '';
  const nameOfLetter = (l, c) => l.kind === 'private' ? (c.from ? 'From ' + c.from : 'A letter for you') : l.kind === 'thanks' ? 'A thank-you from ' + c.from : 'From ' + c.from;
  function paper(l, c, unfold) {
    const kind = W.styleOf(l), priv = kind === 'private';
    return `<article class="paper p-${kind} ${unfold ? 'unfold' : ''}">${priv ? W.satin() : ''}${W.trim(kind)}
      ${l.kind === 'card' ? `<figure class="pcard">${W.scene(c.n)}<figcaption>${esc(c.place)}</figcaption></figure>` : ''}
      ${l.key === 'welcome' ? `<div class="hello">${W.juniper('excited')}</div>` : ''}
      <div class="words" dir="auto">${esc(c.text)}</div>
      ${c.sign ? `<div class="sign">${!priv && faceOf(l) ? `<span class="face">${faceOf(l)}</span>` : ''}<span dir="auto">${esc(c.sign)}</span>${l.kind === 'animal' ? `<svg class="pawmark" viewBox="-16 -16 32 30" aria-hidden="true">${A.E(0, 4, 8, 6.5, '#A8795C')}${[[-9, -4], [-3.2, -9], [3.2, -9], [9, -4]].map(([x, y]) => A.E(x, y, 3.4, 4.3, '#A8795C')).join('')}</svg>` : ''}</div>` : ''}
      ${c.ps ? `<div class="ps">P.S. ${esc(c.ps)}</div>` : ''}
      ${c.favor ? `<div class="favor ${c.favor.done ? 'done' : ''}"><b>${esc(c.favor.text)}</b><span>${c.favor.done ? '&#10003; Done!' : 'Little favor, not done yet'}</span></div>` : ''}
      ${kind === 'animal' ? '<i class="bite"></i><i class="bite two"></i><i class="bite three"></i>' : ''}</article>`;
  }
  // what came inside, lying under the letter until she takes it
  function inside(l, c, still) {
    const g = c.gift; if (!g) return '';
    if (g.hint) return `<div class="dock"><div class="slip">${A.thumb.head('tulip', 'lilac')}<p>${esc(g.hint)}</p></div></div>`;
    const [pic, label] = g.coins ? [IC.coin, `${g.coins} coins`] : g.crop ? [G.CROPS[g.crop] ? A.thumb.crop(g.crop) : A.thumb.good(g.crop), UI.amount(g.crop, g.n || 1)] : [A.thumb.item(g.item), A.ITEMS[g.item].name];
    const where = g.coins ? 'Added to your coins' : g.crop ? 'In your basket' : g.item === 'birdhouse' ? 'Waiting in the garden tray' : 'Waiting in the house tray';
    return `<div class="dock ${still ? 'still' : ''}">${l.taken ? `<div class="gotit"><span class="pic">${pic}</span><span>${esc(label)}<small>${where}</small></span></div>`
      : `<button class="present ${still ? '' : 'drop'}" data-act="${still ? 'previewGift' : 'takeGift'}"><span class="pic">${pic}</span><span>${esc(label)}<small>Tap to take</small></span></button>`}</div>`;
  }
  const replies = (l, c) => !c.replies.length ? '' : l.reply >= 0 ? `<p class="said">You wrote back: <b>${esc(c.replies[l.reply] || '')}</b></p>`
    : `<div class="replies"><h3>Write back</h3>${c.replies.map((t, i) => `<button class="btn plain" data-act="reply" data-v="${i}">${esc(t)}</button>`).join('')}</div>`;
  function hangButton(c) {
    const item = 'postcard.' + c.n;
    return S.room.store[item] ? `<button class="btn plain hang" data-act="hang" data-v="${item}">Hang it at home</button>` : `<p class="said">It is on your wall.</p>`;
  }
  function envelope(l, c) {
    const kind = W.styleOf(l);
    return `<div class="env-stage"><div class="env p-${kind}"><div class="layer back">${W.envBack(kind)}</div><div class="layer lifted">${W.envFlap(kind)}</div><div class="layer sheetlet"></div>
      <div class="layer front">${W.envFront(kind)}<svg class="stamped" viewBox="0 0 300 200" aria-hidden="true">${W.stamp(kind)}</svg><span class="to" dir="auto">To ${esc(writtenTo())}</span></div>
      <div class="layer flap">${W.envFlap(kind)}</div><button class="env-seal" data-act="breakSeal" aria-label="Break the seal">${W.seal(kind)}</button></div>
      <h3 class="env-from" dir="auto">${esc(nameOfLetter(l, c))}</h3><p class="tap-on">Tap the seal</p></div>`;
  }
  SHEETS.letter = a => {
    const l = M.find(S, a.id), c = l && M.read(S, l);
    if (!c) return ['Your mail', '<p class="note">That letter can\'t be shown.</p>', false];
    if (a.sealed) return ['A letter', envelope(l, c), false, 'reading sealed'];
    const unfold = a.unfold; a.unfold = false;
    return [l.kind === 'private' ? 'For you' : l.kind === 'card' ? 'A postcard' : 'A letter', paper(l, c, unfold) + (l.kind === 'card' ? hangButton(c) : '') + replies(l, c) + inside(l, c), false, `reading p-${W.styleOf(l)}`];
  };
  // a private letter gets falling petals and a short soft tune
  const welcomeIn = l => { if (l && l.kind === 'private') { play('love'); shower(); } };
  ACT.openMail = id => {
    const l = M.find(S, id); if (!l) return;
    play('tap'); sheet('letter', { id, sealed: !l.read });
    if (l.read && l.kind === 'private') play('love');
  };
  ACT.breakSeal = () => {
    const a = arg(), env = document.querySelector('.env'); if (!a || !a.sealed || !env || env.classList.contains('opening')) return;
    env.classList.add('opening'); document.querySelector('.env-stage .tap-on').textContent = '';
    play('plant'); const [x, y] = mid(document.querySelector('.env-seal')); petals(x, y, 10);
    const l = M.open(S, a.id); flush(); refreshBox();
    setTimeout(() => {
      if (open() !== 'letter' || arg() !== a) return; // she closed it meanwhile
      sheet('letter', { id: a.id, unfold: true }); welcomeIn(l);
    }, calm.matches ? 0 : 1150);
  };
  ACT.takeGift = (v, el) => {
    const a = arg(), at = mid(el), gift = M.take(S, a.id); if (!gift) return;
    flush(); sheet('letter', a); play('coin'); hud(); nav();
    if (gift.coins) { coinsFrom(at); rise(at[0], at[1] - 30, IC.coin + '+' + gift.coins); }
    else { petals(at[0], at[1], 10); if (gift.crop) toCafe(G.CROPS[gift.crop] ? A.thumb.crop(gift.crop) : A.thumb.good(gift.crop), at, 2); }
  };
  ACT.previewGift = () => toast('They can take it when it arrives');
  ACT.reply = i => { const a = arg(); if (!M.reply(S, a.id, +i)) return; flush(); play('pet'); const l = M.find(S, a.id); sheet('letter', a); toast(l.who === 'juniper' || l.who === 'post' ? 'Your answer is in the post' : `Your answer is on its way to ${M.WRITERS[l.who].name}`); };
  ACT.hang = item => { ACT.go('home'); ACT.edit(); ACT.add(item); };

  /* ---------- the mailbox ---------- */
  let codeText = '', codeSays = '';
  const snippet = c => c.text.replace(/\s+/g, ' ').trim();
  function keptRow(l) {
    const c = M.read(S, l); if (!c) return '';
    const who = l.kind === 'private' ? c.from || 'A private letter' : c.from;
    return `<div class="kept" data-id="${esc(l.id)}"><button class="go" data-act="openMail" data-v="${esc(l.id)}">${W.mini(W.styleOf(l))}<span class="mid"><b dir="auto">${l.kind === 'private' ? IC.heart : ''}<span>${esc(who)}</span></b><small dir="auto">${esc(l.kind === 'card' ? c.place : snippet(c))}</small></span><small class="when">${dateOf(l.day)}</small></button>
      <button class="fav ${l.fav ? 'on' : ''}" data-act="fav" data-v="${esc(l.id)}" aria-pressed="${l.fav}" aria-label="Favorite">${l.fav ? IC.heart : IC.heart0}</button></div>`;
  }
  SHEETS.mail = () => {
    const all = S.mail.inbox, news = M.unread(S).slice().reverse().sort((a, b) => (b.kind === 'private') - (a.kind === 'private'));
    // newest first, with the hearted ones kept at the top
    const kept = all.filter(l => l.read).reverse().sort((a, b) => b.fav - a.fav || b.day - a.day);
    const cards = M.cardsHeld(S);
    const envs = news.map(l => { const c = M.read(S, l); return c ? `<button class="envrow p-${W.styleOf(l)}" data-act="openMail" data-v="${esc(l.id)}">${W.mini(W.styleOf(l))}<span class="mid"><b dir="auto">${esc(nameOfLetter(l, c))}</b><small>Tap to open</small></span><i class="new">New</i></button>` : ''; }).join('');
    return ['Your mail', `${envs || `<p class="note center">${all.length ? 'No new letters today.' : 'No letters yet.'}</p>`}
      ${cards.length ? `<button class="setlink" data-act="sheet" data-v="postcards"><span class="fan">${cards.slice(-3).map(n => W.scene(n)).join('')}</span><span class="mid"><b>Postcards</b><small>${cards.length} of ${M.CARDS.length}</small></span></button>` : ''}
      ${kept.length ? `<h3>Kept letters</h3>${kept.map(keptRow).join('')}` : ''}
      <div class="codebox"><label for="code">Got a letter code?</label><textarea id="code" rows="2" placeholder="Paste it here" autocomplete="off" autocapitalize="off" spellcheck="false">${esc(codeText)}</textarea>
      <p id="codemsg" class="codemsg" role="status">${esc(codeSays)}</p><button class="btn" data-act="redeem">Open the code</button></div>`, false, 'mailbox'];
  };
  ACT.fav = id => { const l = M.find(S, id); if (!l) return; l.fav = !l.fav; flush(); play('tap'); sheet('mail'); };
  ACT.redeem = () => {
    codeText = $('code').value;
    const r = codeText.trim() ? M.redeem(S, codeText, now()) : { error: 'Paste a code first.' };
    codeSays = r.error || { arrived: 'It\'s here! Look at the top.', waiting: 'Your letter is on its way.', have: 'You already have this letter.' }[r.status];
    if (!r.error) { codeText = ''; flush(); refreshBox(); play('level'); } else play('no');
    sheet('mail');
    if (r.status === 'arrived') document.querySelector('#sheet .body').scrollTop = 0; else $('codemsg').scrollIntoView({ block: 'nearest' });
  };

  /* ---------- the postcard set ---------- */
  SHEETS.postcards = () => {
    const held = M.cardsHeld(S);
    return ['Postcards', `<p class="note">From Juniper: ${held.length} of ${M.CARDS.length}. ${S.mail.suitcase ? 'The set is complete, and the suitcase is yours.' : 'All twelve bring a surprise.'}</p>
      <div class="cardset">${M.CARDS.map(c => { const l = S.mail.inbox.find(x => x.key === c.key && x.read); return l ? `<button class="slot got" data-act="openMail" data-v="${esc(l.id)}">${W.scene(c.n)}<span>${esc(c.place)}</span></button>` : `<div class="slot"><div class="blank">?</div><span>Not here yet</span></div>`; }).join('')}</div>`, false, 'postcards'];
  };

  /* ---------- the writing desk, hidden behind the Settings title ---------- */
  const today = () => M.isoOf(M.mailDay(now()));
  const blank = () => ({ id: '', from: '', text: '', mode: 'next', date: today(), inside: '' });
  const draft = () => ({ ...blank(), ...S.mail.draft });
  const formOf = d => ({ id: d.id, from: d.from, text: d.text, on: d.mode === 'date' ? d.date : '', inside: d.inside });
  const INSIDE = [['', 'Nothing'], ['coins', '100 coins'], ['bouquet', 'A bouquet'], ['bow', 'A big bow']];
  function keep(change) {
    const d = { ...draft(), ...change };
    S.mail.draft = d.from || d.text || d.inside || d.mode === 'date' || d.id ? d : null;
    save();
  }
  const count = t => `${M.length(t)} / ${M.MAX_TEXT}`;
  const chips = (act, list, on) => `<div class="chips">${list.map(([v, t]) => `<button class="chip ${v === on ? 'on' : ''}" data-act="${act}" data-v="${v}" aria-pressed="${v === on}">${t}</button>`).join('')}</div>`;
  function datePicks(d) {
    const [y, m, day] = (M.dayOf(d.date) === null ? today() : d.date).split('-').map(Number), first = +today().slice(0, 4);
    const select = (id, label, list, on) => `<select id="${id}" aria-label="${label}">${list.map(([v, t]) => `<option value="${v}" ${v === on ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
    const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => [a + i, a + i]);
    return `<div class="dates" ${d.mode === 'date' ? '' : 'hidden'}>${select('dm', 'Month', Array.from({ length: 12 }, (_, i) => [i + 1, new Date(Date.UTC(2000, i, 1)).toLocaleDateString('en-US', { month: 'long', timeZone: 'UTC' })]), m)}
      ${select('dd', 'Day', range(1, 31), day)}${select('dy', 'Year', range(Math.min(y, first), Math.max(y, first + 5)), y)}</div>`;
  }
  SHEETS.desk = () => {
    const d = draft(), n = S.mail.waiting.length;
    return ['Writing desk', `${n ? `<button class="btn plain small waitlink" data-act="sheet" data-v="waiting">Waiting letters (${n})</button>` : ''}
      <label for="df">From</label><input id="df" autocomplete="off" placeholder="A name or nickname" value="${esc(d.from)}">
      <label for="dt" class="split">Letter <span id="dcount" class="${M.length(d.text) > M.MAX_TEXT ? 'over' : ''}">${count(d.text)}</span></label><textarea id="dt" rows="7" placeholder="Write your letter here" dir="auto">${esc(d.text)}</textarea>
      <label>When</label>${chips('when', [['next', 'Next mail'], ['date', 'On a date']], d.mode)}${datePicks(d)}
      <label>Inside</label>${chips('inside', INSIDE, d.inside)}
      <p id="derr" class="codemsg" role="alert"></p>
      <div class="acts deskacts"><button class="btn plain small" data-act="preview">Preview</button><button class="btn plain small" data-act="copyCode">Copy code</button><button class="btn small" data-act="saveLetter">${d.id ? 'Save changes' : 'Save'}</button></div>`, false, 'desk'];
  };
  document.addEventListener('input', e => {
    if (e.target.id === 'df') keep({ from: e.target.value });
    else if (e.target.id === 'dt') { keep({ text: e.target.value }); $('dcount').textContent = count(e.target.value); $('dcount').className = M.length(e.target.value) > M.MAX_TEXT ? 'over' : ''; $('derr').textContent = ''; }
    else if (e.target.id === 'code') codeText = e.target.value;
  });
  document.addEventListener('change', e => {
    if (!['dm', 'dd', 'dy'].includes(e.target.id)) return;
    const y = +$('dy').value, m = +$('dm').value, d = Math.min(+$('dd').value, new Date(Date.UTC(y, m, 0)).getUTCDate()); // no 30th of February
    $('dd').value = d; keep({ date: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}` });
  });
  // chips change in place, so the keyboard and the place she had scrolled to stay put
  const choose = (act, v) => document.querySelectorAll(`#sheet [data-act="${act}"]`).forEach(b => { b.classList.toggle('on', b.dataset.v === v); b.setAttribute('aria-pressed', b.dataset.v === v); });
  ACT.when = v => { play('tap'); choose('when', v); document.querySelector('.dates').hidden = v !== 'date'; keep({ mode: v, date: draft().date }); if (v === 'date') document.querySelector('.dates').scrollIntoView({ block: 'nearest' }); };
  ACT.inside = v => { play('tap'); choose('inside', v); keep({ inside: v }); };
  function ready() {
    const f = formOf(draft()), error = M.problem(f);
    if (error) { play('no'); $('derr').textContent = error; $('derr').scrollIntoView({ block: 'nearest' }); return null; }
    return f;
  }
  ACT.saveLetter = () => {
    const f = ready(); if (!f) return;
    const { letter, error } = M.write(S, f, now()); if (error) return;
    S.mail.draft = null; flush(); play('level');
    const day = letter.on ? M.dayOf(letter.on) : null;
    sheet('waiting');
    toast(day !== null && day > M.mailDay(now()) ? `Saved. It will arrive on ${dateOf(day, true)}.` : 'Saved. It arrives when you close this.');
  };
  ACT.preview = () => { if (ready()) { play('tap'); document.activeElement.blur(); sheet('preview'); } };
  SHEETS.preview = () => {
    const d = draft(), l = { kind: 'private', from: d.from.trim(), text: d.text, inside: d.inside, taken: false }, c = M.read(S, l), kind = 'private';
    return ['Preview', `<p class="note center">This is what they will see.</p><div class="env-stage small"><div class="env p-${kind}"><div class="layer back">${W.envBack(kind)}</div><div class="layer front">${W.envFront(kind)}<svg class="stamped" viewBox="0 0 300 200" aria-hidden="true">${W.stamp(kind)}</svg><span class="to" dir="auto">To ${esc(writtenTo())}</span></div><div class="layer flap">${W.envFlap(kind)}</div><div class="env-seal">${W.seal(kind)}</div></div><h3 class="env-from" dir="auto">${esc(nameOfLetter(l, c))}</h3></div>
      ${paper(l, c)}${inside(l, c, true)}<div class="acts"><button class="btn" data-act="sheet" data-v="desk">Back to the desk</button></div>`, false, 'reading p-private'];
  };

  /* ---------- waiting letters: listed by date, with the words covered ---------- */
  const whenText = w => w.on && M.dayOf(w.on) > M.mailDay(now()) ? 'Arrives ' + dateOf(M.dayOf(w.on), true) + (w.on.slice(0, 4) === today().slice(0, 4) ? '' : ', ' + w.on.slice(0, 4)) : 'Next mail';
  SHEETS.waiting = () => {
    const list = S.mail.waiting.slice().sort((a, b) => a.on.localeCompare(b.on) || a.at - b.at);
    return ['Waiting letters', `${list.map(w => `<div class="waitrow" data-id="${esc(w.id)}"><b>${whenText(w)}</b>
      ${w.via === 'code' ? '<small>Came by code</small>' : `<button class="cover" data-act="uncover" data-v="${esc(w.id)}">Tap to show the words</button>`}
      <div class="acts">${w.via === 'code' ? '' : `<button class="btn plain small" data-act="editLetter" data-v="${esc(w.id)}">Edit</button><button class="btn plain small" data-act="copyWaiting" data-v="${esc(w.id)}">Copy code</button>`}<button class="btn plain small" data-act="dropLetter" data-v="${esc(w.id)}">Delete</button></div></div>`).join('') || '<p class="note center">Nothing is waiting.</p>'}
      <div class="acts"><button class="btn" data-act="sheet" data-v="desk">Back to the desk</button></div>`, false, 'waiting'];
  };
  const waiting = id => S.mail.waiting.find(w => w.id === id);
  ACT.uncover = (id, el) => { const w = waiting(id); if (!w) return; const d = document.createElement('div'); d.className = 'uncovered'; d.dir = 'auto'; d.textContent = w.text + (w.from ? `\n\nFrom: ${w.from}` : ''); el.replaceWith(d); };
  // things that can't be taken back ask for a second tap
  const sure = (el, say) => { if (el.dataset.sure) return true; el.dataset.sure = 1; el.textContent = say; el.classList.add('warn'); play('tap'); return false; };
  ACT.editLetter = (id, el) => {
    const w = waiting(id), d = S.mail.draft; if (!w) return;
    if (d && d.id !== id && d.text.trim() && !sure(el, 'Drop your draft?')) return;
    S.mail.draft = { id, from: w.from, text: w.text, mode: w.on ? 'date' : 'next', date: w.on || today(), inside: w.inside }; flush(); play('tap'); sheet('desk');
  };
  ACT.dropLetter = (id, el) => {
    if (!sure(el, 'Tap again to delete')) return;
    M.remove(S, id); if (S.mail.draft && S.mail.draft.id === id) S.mail.draft.id = ''; flush(); sheet('waiting');
  };

  /* ---------- letter codes ---------- */
  ACT.copyCode = () => {
    const f = ready(); if (!f) return;
    // the draft keeps its id, so sending it twice is one letter
    if (!f.id) { f.id = M.newId(); keep({ id: f.id }); flush(); }
    document.activeElement.blur(); sheet('code', { code: M.encode(f), back: 'desk' }); ACT.copy();
  };
  ACT.copyWaiting = id => { const w = waiting(id); if (!w) return; sheet('code', { code: M.encode(w), back: 'waiting' }); ACT.copy(); };
  SHEETS.code = a => ['Letter code', `<p class="note">Send this in a message. It is pasted into the mailbox, under "Got a letter code?"</p>
    <textarea id="codeout" readonly rows="6" spellcheck="false">${esc(a.code)}</textarea>
    <p class="codemsg" id="copied" role="status">To copy by hand, press and hold the code.</p>
    <div class="acts"><button class="btn plain" data-act="sheet" data-v="${a.back}">Back</button><button class="btn" data-act="copy">Copy code</button></div>`, false, 'codescreen'];
  // the app copies through Android; a browser may or may not allow it, so the code is also left selected
  ACT.copy = () => {
    const box = $('codeout'); if (!box) return;
    const done = ok => { if ($('copied')) $('copied').textContent = ok ? 'Copied! Paste it into a message.' : 'Press and hold the code to copy it.'; };
    box.focus({ preventScroll: true }); box.select(); box.setSelectionRange(0, box.value.length);
    const byHand = () => { let ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* the hint covers this */ } done(ok); };
    try {
      if (window.Android && window.Android.copy) done(window.Android.copy(box.value));
      else if (navigator.clipboard) navigator.clipboard.writeText(box.value).then(() => done(true), byHand);
      else byHand();
    } catch (e) { byHand(); }
  };

  /* ---------- moving around ---------- */
  const UP = { letter: 'mail', postcards: 'mail', preview: 'desk', waiting: 'desk', desk: 'settings' };
  const up = () => { const n = open(); if (n === 'code') return arg().back; return UP[n]; };
  const close = ACT.close;
  // a letter closes back to the mail, the desk's pages back to the desk
  ACT.close = () => { const n = open(); if (n === 'desk' || !up()) return close(); play('tap'); sheet(up()); };
  const back = UI.back;
  UI.back = () => { if (up()) { play('tap'); sheet(up()); return true; } return back ? back() : false; };
  hooks.push(() => { if (open() !== 'mail') codeSays = ''; });

  /* ---------- holding the Settings title for three seconds opens the desk ---------- */
  let hold, from, swallow = 0, held = false;
  const stop = () => { clearTimeout(hold); hold = 0; };
  document.addEventListener('pointerdown', e => {
    stop(); held = false;
    if (open() !== 'settings' || !e.target.closest('#sheet h2')) return;
    from = [e.clientX, e.clientY];
    hold = setTimeout(() => {
      if (open() !== 'settings') return;
      held = true; S.name = $('nm').value.trim() || S.name; S.farm = $('fm').value.trim() || S.farm; save(); hud(); play('pet'); sheet('desk');
    }, 3000);
  });
  document.addEventListener('pointermove', e => { if (hold && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 24) stop(); });
  for (const t of ['pointerup', 'pointercancel']) document.addEventListener(t, e => { stop(); if (held) { swallow = e.timeStamp; held = false; } });
  // the finger coming up after that must not press anything on the desk
  document.addEventListener('click', e => { if (swallow && e.timeStamp - swallow < 400) { e.stopPropagation(); e.preventDefault(); } swallow = 0; }, true);
  document.addEventListener('contextmenu', e => { if (e.target.closest('#sheet h2')) e.preventDefault(); });

  /* ---------- the keyboard: keep what is being typed in view ---------- */
  const reveal = () => { const e = document.activeElement; if (e && e.closest && e.closest('#sheet') && /INPUT|TEXTAREA/.test(e.tagName) && !e.readOnly) e.scrollIntoView({ block: 'nearest' }); };
  document.addEventListener('focusin', () => setTimeout(reveal, 300));
  addEventListener('resize', () => setTimeout(reveal, 150));
})();
