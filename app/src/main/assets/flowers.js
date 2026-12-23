// The seed picker, the flower album, the new color panel and how blooms and pairs look in the field.
(function () {
  const { S, G, A, IC, $, price, time, play, save, sheet, level, nameOf, SHEETS, ACT } = UI;
  const hex = id => G.COLORS[G.CROPS[id].color].hex;

  /* ---------- in the field ---------- */
  UI.bloomGlow = id => `<g class="glowbed"><rect x="-45" y="-39" width="90" height="78" rx="12" fill="${hex(id)}" opacity=".55"/><rect x="-45" y="-39" width="90" height="78" rx="12" fill="none" stroke="#FFFFFF" stroke-width="4"/><rect x="-45" y="-39" width="90" height="78" rx="12" fill="none" stroke="${hex(id)}" stroke-width="2"/></g>`;
  UI.bloomShine = id => `<g pointer-events="none">${[[-34, -30], [30, -38], [-6, -44], [40, 6], [-40, 14], [12, 8]].map(([x, y], k) => `<g transform="translate(${x},${y})"><path class="twinkle" style="animation-delay:${k * .27}s" d="M0,-9 L2.400,-2.400 9,0 2.400,2.400 0,9 -2.400,2.400 -9,0 -2.400,-2.400Z" fill="#FFFFFF" stroke="${hex(id)}" stroke-width="1.6"/></g>`).join('')}</g>`;
  // a little heart between two beds that could mix
  UI.pairSvg = plotPos => G.pairs(S).map(([i, j]) => {
    const [ax, ay] = plotPos(i), [bx, by] = plotPos(j);
    return `<g transform="translate(${(ax + bx) / 2},${(ay + by) / 2})" data-pair="${i}-${j}"><g class="beat">${A.C(0, 0, 12, '#FFFFFF', 'stroke="#F3A9BC" stroke-width="2"')}${A.heart(0, 0, 7, '#F0718F')}</g></g>`;
  }).join('');

  /* ---------- the seed picker ---------- */
  // whose wish this plant would help with, counting what goes into a treat they asked for
  const wantedBy = kind => Object.keys(G.NEIGHBORS).filter(w => {
    const wish = S.friends[w].wish; if (!wish) return false;
    return Object.entries(wish.want).some(([id, n]) => G.count(S, id) < n && (id === kind || G.RECIPES[id] && G.RECIPES[id].needs[kind] > G.count(S, kind)));
  });
  const badge = kind => { const w = wantedBy(kind); return w.length ? `<span class="badge">${w.map(x => Friends.face(x)).join('')}</span>` : ''; };
  let open = null; // the flower whose colors are showing
  SHEETS.seeds = () => {
    const l = level(), empty = S.plots.slice(0, S.open).filter(p => !p).length;
    const last = G.canSow(S, S.lastSeed) ? S.lastSeed : 'radish';
    if (open === undefined) open = null;
    const kind = open || (G.CROPS[last].kind && G.canSow(S, last) ? G.CROPS[last].kind : null);
    const grid = G.KINDS.map(id => {
      const c = G.CROPS[id];
      if (c.level > l) return `<div class="tile locked"><div class="pic">${A.thumb.crop(id)}</div>${c.name}<small>Level ${c.level}</small></div>`;
      const flower = G.FLOWERS.includes(id), on = flower ? kind === id : last === id;
      return `<button class="tile ${on ? 'on' : ''}" data-act="${flower ? 'flower' : 'seed'}" data-v="${id}">${badge(id)}<div class="pic">${A.thumb.crop(flower && G.CROPS[last].kind === id ? last : id)}</div>${c.name}<small>${time(c.grow)}</small>${flower ? '<span class="price">Colors</span>' : c.cost ? price(c.cost) : '<span class="price">Free</span>'}</button>`;
    }).join('');
    const row = kind ? `<div class="colors"><h3>${G.CROPS[kind].name} colors</h3><div class="swatches">${G.colorsOf(S, kind).map(color => { const id = G.colorId(kind, color); return `<button class="swatch ${last === id ? 'on' : ''}" data-act="seed" data-v="${id}" aria-label="${nameOf(id)}"><span class="pic">${A.thumb.head(kind, color)}</span>${G.COLORS[color].name}${price(G.CROPS[id].cost)}</button>`; }).join('')}</div>
      <p class="note">${S.found.some(id => id.startsWith(kind)) ? 'Two colors side by side can mix.' : 'Plant two colors side by side. Sometimes they mix!'}</p></div>` : '';
    return ['Plant something', `${row}<div class="grid">${grid}</div>${empty > 1 ? `<div class="acts fill"><button class="btn" data-act="seedAll">Fill ${empty} beds with ${nameOf(last).toLowerCase()} ${G.CROPS[last].cost ? price(G.CROPS[last].cost * empty) : ''}</button></div>` : ''}`];
  };
  ACT.flower = kind => { open = kind; play('tap'); sheet('seeds', UI.state().sheetArg); };
  const seed = ACT.seed;
  ACT.seed = id => { open = null; seed(id); };
  const close = ACT.close;
  ACT.close = () => { open = null; close(); };

  /* ---------- the album ---------- */
  const HINT = { peach: 'Pink + ?', lilac: 'Pink + ?', mint: 'Yellow + ?', berry: '? + Lilac', rainbow: '? + ?' };
  SHEETS.album = () => ['Flower album', G.FLOWERS.map(kind => {
    const have = G.colorsOf(S, kind), c = G.CROPS[kind], locked = c.level > level();
    const prize = G.ALBUM_REWARDS[kind], won = have.length === 8;
    const prizeName = prize.item ? A.ITEMS[prize.item].name : Avatar.CLOSET.outfit.items[prize.outfit][0];
    const prizePic = prize.item ? A.thumb.item(prize.item) : UI.wearPic('outfit', prize.outfit, S.look);
    return `<div class="album" data-album="${kind}"><h3>${c.name}s <small>${locked ? 'Level ' + c.level : have.length + ' of 8'}</small></h3><div class="spots">${Object.entries(G.COLORS).map(([color, d]) => have.includes(color) && !locked
      ? `<div class="spot got"><span class="pic">${A.thumb.head(kind, color)}</span>${d.name}</div>`
      : `<div class="spot"><span class="pic outline">${A.thumb.head(kind, color)}</span>${HINT[color] || d.name}</div>`).join('')}</div>
      <div class="prize ${won ? '' : 'locked'}"><span class="pic">${prizePic}</span><span>${won ? `You earned the ${prizeName.toLowerCase()}!` : `Find all 8 for the ${prizeName.toLowerCase()}`}</span></div></div>`;
  }).join('')];

  /* ---------- a new color ---------- */
  SHEETS.color = id => {
    const { kind, color } = G.CROPS[id], name = `${G.COLORS[color].name} ${kind}`;
    return ['New color!', `<div class="result newcolor"><div class="shine"></div><div class="big">${A.svg(-44, -92, 88, 96, A.crop(id, 3), 'th')}</div>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<i class="drift" style="left:${8 + i * 12}%;animation-delay:${i * -.45}s;background:${color === 'rainbow' ? Object.values(G.COLORS)[i].hex : G.COLORS[color].hex}"></i>`).join('')}</div>
      <h3 class="colorname">${name}</h3><p class="note center">${G.COLORS[color].name} seeds are in your seed bag now.</p>
      <div class="vase"><span class="pic">${A.thumb.item('vase.' + id)}</span><span>A vase of ${G.COLORS[color].name.toLowerCase()} ${kind}s is waiting in your house decor.</span></div>
      <div class="acts"><button class="btn" data-act="close">Lovely</button></div>`];
  };
})();
