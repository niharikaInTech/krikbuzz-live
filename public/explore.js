// Series, players and match pages. All data comes from our server, never straight from the provider
async function cric(name, params = {}) {
  const path = `cric/${name}?${new URLSearchParams(params)}`;
  try { const d = await api(path); if (d.error) throw Error(d.error); try { store(path, d.data); } catch {} return d.data; }
  catch (e) { const saved = store(path); if (saved) return saved; throw e; }   // offline copy
}
const button = (parent, text, fn) => { const b = el('button', text, parent); b.onclick = fn; return b; };
const tap = (row, fn) => { row.tabIndex = 0; row.role = 'button'; row.style.cursor = 'pointer'; row.onclick = fn; row.onkeydown = e => { if (e.key === 'Enter') fn(); }; };
// Load something into a box, showing loading, empty and error states
async function fill(box, load, draw) {
  box.replaceChildren(); const wait = el('p', 'Loading…', box);
  try { const d = await load(); box.replaceChildren(); if (!d || (Array.isArray(d) && !d.length)) el('p', 'Nothing found.', box); else draw(d, box); }
  catch (e) { wait.textContent = e.message; }
}
function sheet(title, tabs) {
  $('cardBody').replaceChildren(); el('h2', title);
  const bar = el('div', ''), box = el('div', ''); bar.className = 'chips';
  Object.entries(tabs).forEach(([label, [load, draw]], i) => {
    const open = () => { bar.querySelectorAll('button').forEach(x => x.ariaPressed = x === b); const inner = el('div', '', box); box.replaceChildren(inner); fill(inner, load, draw); };
    const b = button(bar, label, open); if (!i) open();
  });
  if (!$('card').open) $('card').showModal();
}
const rows = (box, items, text, fn) => items.forEach(x => { const r = el('li', text(x), box); r.style.whiteSpace = 'pre-line'; if (fn) tap(r, () => fn(x)); });
const squads = (d, box) => d.forEach(t => { el('h2', t.teamName, box); rows(box, t.players || [], p => `${p.name}\n${p.role || p.country || ''}`, openPlayer); });
const matchText = m => `${m.name || `${m.t1} vs ${m.t2}`}\n${m.t1s || ''} ${m.t2s || ''}\n${m.status || m.date || ''}`;

function openMatch(m) {
  const id = { id:m.id };
  sheet(m.name || `${m.t1} vs ${m.t2}`, {
    Info: [() => cric('match_info', id), (d, box) => rows(box, [d.status, d.venue, d.date, d.matchType?.toUpperCase(), d.tossWinner && `Toss: ${d.tossWinner}, chose to ${d.tossChoice}`].filter(Boolean), x => x)],
    Scorecard: [() => cric('match_scorecard', id), (d, box) => (d.scorecard || []).forEach(i => {
      const add = (head, list) => { table(head, list); box.append($('cardBody').lastChild); };
      el('h2', i.inning, box);
      add(['Batter','R','B','4s','6s'], (i.batting || []).map(b => [b.batsman?.name, b.r, b.b, b['4s'], b['6s']]));
      add(['Bowler','O','M','R','W'], (i.bowling || []).map(b => [b.bowler?.name, b.o, b.m, b.r, b.w])); })],
    Squads: [() => cric('match_squad', id), squads],
    Points: [() => cric('match_points', id), (d, box) => rows(box, d.totals || [], p => `${p.name}: ${p.points}`)]
  });
}
function openSeries(s) {
  const id = { id:s.id };
  sheet(s.name, {
    Matches: [async () => (await cric('series_info', id)).matchList, (d, box) => rows(box, d, matchText, openMatch)],
    Table: [() => cric('series_points', id), (d, box) => { table(['Team','P','W','L','NR'], d.map(t => [t.teamname, t.matches, t.wins, t.loss, t.nr])); box.append($('cardBody').lastChild); }],
    Squads: [() => cric('series_squad', id), squads]
  });
}
function openPlayer(p) {
  sheet(p.name, { Profile: [() => cric('players_info', { id:p.id }), (d, box) => {
    rows(box, [d.country, d.role, d.battingStyle, d.bowlingStyle, d.placeOfBirth].filter(Boolean), x => x);
    rows(box, d.stats || [], s => `${s.matchtype} ${s.fn} · ${s.stat}: ${s.value}`);
  }] });
}

// New pages
for (const [page, label, title, endpoint, text, open] of [
  ['series', 'Series', 'Series', 'series', s => `${s.name}\n${s.startDate} to ${s.endDate}`, openSeries],
  ['players', 'Players', 'Players', 'players', p => `${p.name}\n${p.country || ''}`, openPlayer]]) {
  const sec = document.createElement('section'); sec.id = page + 'Page'; sec.hidden = true; $('auth').before(sec);
  el('h2', title, sec);
  const row = el('div', '', sec); row.className = 'row';
  const input = el('input', '', row); input.placeholder = 'Search ' + label.toLowerCase(); input.ariaLabel = input.placeholder;
  const list = el('ul', '', sec);
  const search = () => fill(list, () => cric(endpoint, input.value ? { search:input.value } : {}), (d, box) => rows(box, d, text, open));
  button(row, 'Search', search); input.onkeydown = e => { if (e.key === 'Enter') search(); };
  IDS.push(sec.id); PAGES[page] = [label, sec.id];
  const tab = button(document.querySelector('nav'), label, () => { location.hash = page; if (!list.children.length) search(); });
  tab.dataset.page = page;
}
for (const [label, endpoint] of [['Fixtures','matches'], ['Quick scores','cricScore']])
  button($('filters'), label, () => fill($('all'), () => cric(endpoint), (d, box) => rows(box, d, matchText, openMatch)));
show();
