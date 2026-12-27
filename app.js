// Cottage almanac. Everything she writes lives in one plain object, saved on her phone.
// state = { v, items[], meds[], hobbies[], books[], days{'YYYY-MM-DD':{…}}, set{} }
// Nothing is ever ticked by the app itself: every tick comes from a tap.
{
const KEY = 'cottage-almanac';
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* ---------- dates (always local; never toISOString) ---------- */
const p2 = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const at = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => iso(new Date());
const plus = (s, n) => { const d = at(s); d.setDate(d.getDate() + n); return iso(d); };
const lastDay = (y, m) => new Date(y, m, 0).getDate();
const dayNo = s => { const [y, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
const say = (s, o) => at(s).toLocaleDateString('en-US', o);
const clock = () => new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
const DOW = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/* ---------- saving ---------- */
const fresh = () => ({ v: 1, items: [], meds: [], hobbies: HOBBIES.map(t => ({ id: uid(), t })), books: [], days: {}, set: { name: '', cups: 8, hide: [], backed: '' } });
function clean(o) {
  if (!o || o.v !== 1 || !Array.isArray(o.items) || !Array.isArray(o.meds) || typeof o.days !== 'object' || !o.days) return null;
  const f = fresh();
  return { ...f, ...o, hobbies: Array.isArray(o.hobbies) ? o.hobbies : f.hobbies, books: Array.isArray(o.books) ? o.books : [], set: { ...f.set, ...o.set } };
}
let damaged = false;
function load() {
  let raw = null;
  try { raw = localStorage.getItem(KEY); } catch {}
  if (!raw) return fresh();
  let o = null;
  try { o = clean(JSON.parse(raw)); } catch {}
  if (o) return o;
  // Never overwrite something unreadable: set it aside first.
  damaged = true;
  try { localStorage.setItem(KEY + '-damaged-' + Date.now(), raw); } catch {}
  return fresh();
}
let state = load();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); }
  catch { toast('This could not be saved on your phone. Save a copy from Cupboard.'); }
}
const D = d => state.days[d] || {};
const edit = d => (state.days[d] ??= {});

/* ---------- when does a chore come up? ---------- */
const LISTS = { daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly', yearly: 'Yearly' };
const sunday = d => plus(d, -at(d).getDay());
const period = (it, d) => ({ daily: d, weekly: 'w' + sunday(d), monthly: d.slice(0, 7), yearly: d.slice(0, 4), once: 'once' })[it.list];
// The date this chore is due within the day, week, month or year containing d. '' means any time.
function due(it, d) {
  const [y, m] = d.split('-').map(Number);
  if (it.list === 'daily') return d;
  if (it.list === 'once') return it.date;
  if (it.list === 'weekly') return it.day == null ? '' : plus(sunday(d), it.day);
  if (it.list === 'monthly') return it.day == null ? '' : `${y}-${p2(m)}-${p2(Math.min(it.day, lastDay(y, m)))}`;
  if (!it.date) return '';
  const [mm, dd] = it.date.split('-').map(Number);
  return `${y}-${p2(mm)}-${p2(Math.min(dd, lastDay(y, mm)))}`;
}
const alive = (it, d) => (it.list === 'once' || it.made <= d) && (!it.ended || d < it.ended);
const doneOn = (it, d) => it.done?.[period(it, d)];
const late = (it, d) => { const w = due(it, d); return d === today() && w && w < d && (it.list === 'once' || w >= it.made) && !doneOn(it, d); };
function chores(d) {
  return state.items.filter(it => alive(it, d) && (due(it, d) === d || doneOn(it, d) === d || late(it, d)));
}
function whenText(it) {
  if (it.list === 'weekly') return it.day == null ? 'Any day' : DOW[it.day] + 's';
  if (it.list === 'monthly') return it.day == null ? 'Any day' : it.day > 28 ? `The ${nth(it.day)}, or the last day` : `The ${nth(it.day)}`;
  if (it.list === 'yearly') return it.date ? `${MON[+it.date.slice(0, 2) - 1]} ${+it.date.slice(3)}` : 'Any time';
  if (it.list === 'once') return say(it.date, { weekday: 'long', month: 'long', day: 'numeric' });
  return '';
}
const nth = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');

/* ---------- medicine ---------- */
const SLOTS = ['Morning', 'Midday', 'Evening', 'Bedtime', 'As needed'];
const meds = d => state.meds.filter(m => m.made <= d && (!m.ended || d < m.ended));
const doses = d => SLOTS.flatMap(s => meds(d).filter(m => m.slots.includes(s)).map(m => ({ m, s, k: m.id + '|' + s })));
const allMeds = d => { const n = doses(d).filter(x => x.s !== 'As needed'); return n.length > 0 && n.every(x => D(d).meds?.[x.k]); };

/* ---------- drawing ---------- */
const X = '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M6 6 22 22"/><path d="M22 6 6 22"/></svg>';
const DOTS = '<svg viewBox="0 0 22 22" fill="currentColor" aria-hidden="true"><circle cx="4" cy="11" r="2.2"/><circle cx="11" cy="11" r="2.2"/><circle cx="18" cy="11" r="2.2"/></svg>';
const CUP = '<svg viewBox="0 0 40 40" aria-hidden="true"><path class="tea" d="M6 11h23v9a10 10 0 0 1-10 10h-3A10 10 0 0 1 6 20z" stroke="#4d7f9e" stroke-width="2"/><path d="M29 14h3a4 4 0 0 1 0 9h-4M4 34h27" fill="none" stroke="#4d7f9e" stroke-width="2" stroke-linecap="round"/><circle cx="17.500" cy="19" r="3" fill="#cf7f92"/></svg>';
let just = '';
const tick = (a, on, text, { sub = '', i = '', off = false, more = '' } = {}) => `<li class="row"><button class="tick ${just === a + i ? 'new' : ''}" role="checkbox" aria-checked="${!!on}" data-a="${a}" data-i="${esc(i)}" ${off ? 'disabled' : ''}><span class="cloth">${X}</span><span class="t"><b>${esc(text)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span></button>${more}</li>`;
const moreBtn = (a, i, what) => `<button class="more" data-a="${a}" data-i="${esc(i)}" aria-label="Edit ${esc(what)}">${DOTS}</button>`;
const card = (title, body, side = '') => `<section class="card"><header><h2>${title}</h2>${side}</header>${body}</section>`;

function season(d) { const m = +d.slice(5, 7); return m === 12 || m < 3 ? 'winter' : m < 6 ? 'spring' : m < 9 ? 'summer' : 'autumn'; }
function scene(d) {
  const s = season(d);
  const c = { winter: ['#b9d3dc', '#f6e6d3', '#dfe9e4', '#f4f7f2', '#f7faf6'], spring: ['#a9d3e0', '#fbeed0', '#a7c99b', '#8dbb7c', '#79ab69'], summer: ['#8fc7dc', '#fbeab8', '#9cc487', '#7fb069', '#6a9d56'], autumn: ['#bcd0cd', '#f8ddb0', '#c9b878', '#b7a35c', '#a08f4c'] }[s];
  const leaf = { winter: '#5f8069', spring: '#6fa25f', summer: '#4f8a4d', autumn: '#c98134' }[s];
  const snow = s === 'winter';
  const bloom = (x, h, k) => `<path d="M${x} 214V${214 - h}" stroke="#4d7a4b" stroke-width="2.500"/>` + [0, 1, 2, 3].map(n => `<circle cx="${x + (n % 2 ? 3 : -2)}" cy="${214 - h + n * 9}" r="${4 + n * .8}" fill="${k}"/><circle cx="${x + (n % 2 ? 3 : -2)}" cy="${214 - h + n * 9}" r="1.500" fill="#fbeab8"/>`).join('');
  const flowers = snow ? '' : [[12, 44, '#b03357'], [30, 34, '#f3b9c2'], [52, 48, '#fff4e0'], [190, 36, '#cf7f92'], [366, 50, '#b03357'], [384, 38, '#f7d774']].map(f => bloom(...f)).join('');
  const flakes = snow ? [[30, 118], [66, 150], [110, 126], [150, 96], [178, 140], [204, 60], [226, 28], [350, 30], [372, 74], [318, 18], [270, 40], [140, 160]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.200" fill="#fff"/>`).join('') : '';
  return `<svg viewBox="0 0 390 218" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient><linearGradient id="th" x2="0" y2="1"><stop stop-color="#c79a55"/><stop offset="1" stop-color="#9c7038"/></linearGradient></defs>
<rect width="390" height="218" fill="url(#sky)"/>
<path d="M0 152q70-42 150-14t240-22v102H0z" fill="${c[2]}"/>
<path d="M0 178q100-34 210-12t180-10v62H0z" fill="${c[3]}"/>
<g><path d="M364 168v-40" stroke="#7b5b3c" stroke-width="7"/><circle cx="362" cy="112" r="26" fill="${leaf}"/><circle cx="382" cy="124" r="21" fill="${leaf}"/>${snow ? '<path d="M338 104a26 26 0 0 1 48-4q-22-8-48 4z" fill="#fff"/>' : ''}</g>
<path d="M307 74V48h17v34z" fill="#a9604d"/><path d="M304 44h23v7h-23z" fill="#8c4a3b"/>
<path d="M315 40q-9-9 1-16t0-17" fill="none" stroke="#fffdf5" stroke-width="5" stroke-linecap="round" opacity=".8"/>
<path d="M226 112h116v64H226z" fill="#fbf1da"/><path d="M322 112h20v64h-20z" fill="#e6d6b2"/>
<path d="M212 122q8-52 44-62 30-6 62 0 28 12 38 62-14 6-30-2-20 9-42 0-20 9-40 0-18 8-32 2z" fill="url(#th)"/>
<path d="M232 84q50-9 108 0M224 100q58-9 124 0" fill="none" stroke="#85602f" stroke-width="1.500" stroke-dasharray="7 5"/>
${snow ? '<path d="M217 104q9-36 39-45 30-6 62 0 24 11 34 45-16 7-28-3-22 10-40 1-20 9-38-1-14 8-29 3z" fill="#fff"/>' : ''}
<path d="M274 176v-32a13 13 0 0 1 26 0v32z" fill="#2f5a49"/><circle cx="295" cy="156" r="1.800" fill="#f7e3a1"/>
<circle cx="287" cy="146" r="5" fill="none" stroke="${snow ? '#8dbb7c' : '#f3b9c2'}" stroke-width="3.500"/>
${[238, 310].map(x => `<rect x="${x}" y="130" width="24" height="24" rx="2" fill="#f7d774"/><path d="M${x} 130h24q-1 9-10 11-2-6-2-11-1 6-3 11-8-2-9-11z" fill="#fff"/><path d="M${x + 12} 130v24M${x} 144h24" stroke="#8a6a3e" stroke-width="1.500"/><rect x="${x}" y="130" width="24" height="24" rx="2" fill="none" stroke="#8a6a3e" stroke-width="2"/><rect x="${x - 2}" y="154" width="28" height="6" fill="#a9604d"/>${snow ? '' : `<g fill="#cf7f92"><circle cx="${x + 3}" cy="152" r="3.500"/><circle cx="${x + 12}" cy="151" r="3.500"/><circle cx="${x + 21}" cy="152" r="3.500"/></g>`}`).join('')}

<path d="M0 200q90-14 200-8t190-6v32H0z" fill="${c[4]}"/><path d="M274 175h26q2 20 22 43h-66q18-22 18-43z" fill="#e2d3ae"/>
<path d="M66 196v-46M176 192v-46" stroke="#7b5b3c" stroke-width="4" stroke-linecap="round"/><path d="M66 152q55 12 110-4" fill="none" stroke="#7b5b3c" stroke-width="1.500"/>
<path d="M82 154q18 3 34 2v34H82z" fill="#fffdf5"/><path d="M82 154h11v12H82zM104 155h12v11h-12zM93 166h11v12H93zM82 178h11v12H82zM104 178h12v12h-12z" fill="#cf7f92"/><path d="M93 155h11v11H93zM93 178h11v12H93z" fill="#7fa9c0"/>
<path d="M130 156h20l-3 10 9 24h-32l9-24z" fill="#f7d774"/><path d="M133 166h14" stroke="#b03357" stroke-width="2.500"/>
${flowers}${flakes}</svg>`;
}

const NAV = [['today', 'Today', 'M4 13 14 4l10 9M7 11v13h14V11M12 24v-7h4v7'], ['cal', 'Calendar', 'M4 7h20v17H4zM4 12h20M9 4v5M19 4v5M9 17h2M17 17h2'], ['lists', 'Lists', 'M6 4h16v20H6zM10 10h8M10 14h8M10 18h5'], ['parlor', 'Parlor', 'M4 11h15v5a7 7 0 0 1-7 7h-1a7 7 0 0 1-7-7zM19 13h2a3 3 0 0 1 0 6h-3M9 7q-2-2 0-4M14 7q-2-2 0-4'], ['cup', 'Cupboard', 'M5 3h18v20H5zM14 3v20M11 12v3M17 12v3M7 23v2M21 23v2']];
let tab = 'today', list = 'daily', now = today(), day = now, month = now.slice(0, 7);

const PARTS = { meds: 'Medicine', water: 'Water', move: 'Exercise', bible: 'Bible study', joy: 'A little joy', notes: 'Notes' };
const shown = k => !state.set.hide.includes(k);

const fold = (k, label, filled, body) => `<details class="fold" id="${k}" ${open.has(k) || filled ? 'open' : ''}><summary>${label}</summary><div class="in">${body}</div></details>`;

function choreCard(d) {
  const l = chores(d), n = l.filter(it => doneOn(it, d)).length;
  const row = it => tick('do', doneOn(it, d), it.title, { i: it.id, off: d > now && it.list === 'daily', sub: late(it, d) ? 'Still waiting from ' + say(due(it, d), { weekday: 'short', month: 'short', day: 'numeric' }) : it.list === 'daily' ? '' : it.list === 'once' ? 'Just this day' : LISTS[it.list], more: moreBtn('item', it.id, it.title) });
  return card('To do', `<ul>${l.map(row).join('') || `<li class="in note">${state.items.length ? 'Nothing on the list for this day.' : 'Your list is empty. Add a chore of your own, or pick some from Lists.'}</li>`}</ul><button class="add" data-a="new" data-i="once">Add something to do</button>`, l.length ? `<small>${n} of ${l.length} done</small>` : '');
}
function medsCard(d) {
  const all = doses(d);
  const body = SLOTS.map(s => { const l = all.filter(x => x.s === s); return l.length ? `<p class="sub">${s}</p><ul>${l.map(x => { const t = D(d).meds?.[x.k]; return tick('med', t, x.m.name, { i: x.k, sub: [x.m.note, t && t !== true ? 'Taken ' + t : ''].filter(Boolean).join('. '), more: moreBtn('editmed', x.m.id, x.m.name) }); }).join('')}</ul>` : ''; }).join('');
  return card('Medicine', (body || '<p class="in note">Add each medicine once and it shows up here every day to tick off.</p>') + '<button class="add" data-a="newmed">Add a medicine</button>');
}
function waterCard(d) {
  const n = D(d).water || 0, g = +state.set.cups || 8;
  return card('Water', `<div class="in"><div class="cups">${Array.from({ length: Math.max(g, n) }, (_, i) => `<button class="cup" data-a="water" data-i="${i + 1}" aria-pressed="${i < n}" aria-label="${i + 1} ${i ? 'cups' : 'cup'}">${CUP}</button>`).join('')}</div><div class="btns"><button class="btn" data-a="water" data-i="${n + 1}">One more cup</button>${n ? `<button class="btn text" data-a="water" data-i="${n - 1}">Take one back</button>` : ''}</div></div>`, `<small>${n} of ${g} cups</small>`);
}
const MOVES = ['Walk', 'Stretching', 'Gardening', 'Dancing', 'Housework', 'Something else'];
function moveCard(d) {
  const m = D(d).move || {};
  return card('Exercise', `<ul>${tick('move', m.done, 'I moved my body today')}</ul>${fold('fmove', 'What kind, and how long', m.kinds?.length || m.mins, `<div class="chips">${MOVES.map(k => `<button class="chip" data-a="kind" data-i="${k}" aria-pressed="${!!m.kinds?.includes(k)}">${k}</button>`).join('')}</div><label>Minutes, if you like<input id="mins" inputmode="numeric" maxlength="4" data-s="move.mins" value="${esc(m.mins)}"></label>`)}`);
}
function bibleCard(d) {
  const b = D(d).bible || {};
  const last = Object.keys(state.days).filter(k => k < d && state.days[k].bible?.ref).sort().pop();
  return card('Bible study', `<ul>${tick('bible', b.done, 'Spent time in the Word')}</ul>${last && !b.ref ? `<p class="note" style="padding:0 14px 6px">Last time: ${esc(state.days[last].bible.ref)}</p>` : ''}${fold('fbible', 'Write down what I read', b.ref || b.note, `<label>What I read<input id="ref" maxlength="120" data-s="bible.ref" value="${esc(b.ref)}" placeholder="Psalm 23"></label><label>What stayed with me<textarea id="bnote" data-s="bible.note">${esc(b.note)}</textarea></label>`)}`);
}
function joyOf(d) {
  const j = D(d).joy;
  if (j?.t) return j.t;
  return state.hobbies.length ? state.hobbies[(dayNo(d) + (j?.skip || 0)) % state.hobbies.length].t : '';
}
function joyCard(d) {
  const j = D(d).joy || {}, t = joyOf(d);
  return card('A little joy', `${t ? `<ul>${tick('joy', j.done, t)}</ul>` : '<p class="in note">Your idea jar is empty. Add a few hobbies in the Parlor.</p>'}<div class="in"><div class="btns">${t && !j.done ? '<button class="btn" data-a="swapjoy">Another idea</button>' : ''}<button class="btn" data-a="ownjoy">I did something else</button></div></div>`);
}
const notesCard = d => card('Notes', `<div class="in"><label>Anything to remember about ${d === now ? 'today' : 'this day'}<textarea id="note" data-s="note">${esc(D(d).note)}</textarea></label></div>`);
function dayCards(d) {
  if (d > now) return choreCard(d);
  const P = { meds: medsCard, water: waterCard, move: moveCard, bible: bibleCard, joy: joyCard, notes: notesCard };
  return choreCard(d) + Object.keys(P).filter(shown).map(k => P[k](d)).join('');
}

const installed = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const preview = () => !!window.claude || self !== top;
function banner() {
  if (damaged) return card('Your book could not be read', '<p class="in">The saved pages looked damaged, so they were set aside, not erased. If you have a saved copy, open Cupboard and bring it back.</p>');
  if (preview()) return `<p class="card in">This is a try-it copy. Tick and type anything, but don't keep real records here.</p>`;
  if (!installed()) return card('Put this on your Home Screen first', '<div class="in"><p>In Safari, tap the Share button, then Add to Home Screen, then Add. Open the almanac from its new picture and start writing there.</p><p class="note">The Home Screen copy keeps its own pages, so anything written here in Safari will not follow you over.</p></div>');
  if (state.items.length + state.meds.length && Object.keys(state.days).length >= 7 && (!state.set.backed || dayNo(now) - dayNo(state.set.backed) >= 30)) return card('Time to save a copy', '<div class="in"><p>Your pages live only on this phone. A copy in Files means a lost phone does not lose them.</p><div class="btns"><button class="btn go" data-a="backup">Save a copy</button></div></div>');
  return '';
}
function waiting() {
  const l = ['weekly', 'monthly', 'yearly'].map(k => { const a = state.items.filter(it => it.list === k && alive(it, now)); return [k, a.filter(it => !doneOn(it, now)).length, a.length]; }).filter(x => x[2]);
  return l.length ? `<div class="btns">${l.map(([k, n]) => `<button class="btn" data-a="golist" data-i="${k}">This ${k.slice(0, -2)}: ${n ? n + ' to do' : 'all done'}</button>`).join('')}</div>` : '';
}

const V = {
  today: () => `<div class="scene">${scene(now)}<div class="words"><h1>${say(now, { weekday: 'long' })}</h1><p>${say(now, { month: 'long', day: 'numeric' })}</p>${state.set.name ? `<p>${esc(state.set.name)}'s almanac</p>` : ''}</div></div><div class="lace"></div><main>${banner()}${waiting()}${dayCards(now)}</main>`,

  cal: () => {
    const [y, m] = month.split('-').map(Number), first = new Date(y, m - 1, 1).getDay(), n = lastDay(y, m);
    const cells = Array.from({ length: n }, (_, i) => {
      const d = `${month}-${p2(i + 1)}`, l = chores(d), dated = l.filter(it => it.list !== 'daily').length;
      const all = d <= now && l.length > 0 && l.every(it => doneOn(it, d));
      return `<button class="day ${d === now ? 'now' : ''} ${d === day ? 'on' : ''}" ${i ? '' : `style="grid-column:${first + 1}"`} data-a="day" data-i="${d}" aria-pressed="${d === day}" aria-label="${say(d, { month: 'long', day: 'numeric' })}${dated ? `, ${dated} planned` : ''}${all ? ', all done' : ''}">${i + 1}${all ? X : ''}<i>${'<u></u>'.repeat(Math.min(dated, 3))}</i></button>`;
    }).join('');
    const S = [['meds', 'Medicine', '#7a5a9c', allMeds], ['water', 'Water', '#4d7f9e', d => (D(d).water || 0) >= (+state.set.cups || 8)], ['move', 'Exercise', '#4f8a4d', d => D(d).move?.done], ['bible', 'Bible study', '#a8781f', d => D(d).bible?.done], ['joy', 'A little joy', '#b03357', d => D(d).joy?.done]].filter(s => shown(s[0]));
    const samp = S.map(([, name, col, f]) => { const hits = Array.from({ length: n }, (_, i) => i).filter(i => f(`${month}-${p2(i + 1)}`)); return `<span>${name}</span><svg viewBox="0 0 ${n * 10} 14" role="img" aria-label="${name}: ${hits.length} days">${Array.from({ length: n }, (_, i) => hits.includes(i) ? `<path d="M${i * 10 + 2} 4l6 6m0-6-6 6" stroke="${col}" stroke-width="2.200" stroke-linecap="round"/>` : `<circle cx="${i * 10 + 5}" cy="7" r=".9" fill="#b9aa7c"/>`).join('')}</svg>`; }).join('');
    return `<div class="top"><h1>Calendar</h1></div><div class="lace"></div><main><section class="card"><div class="month"><button data-a="month" data-i="-1" aria-label="Month before">‹</button><h2>${MON[m - 1]} ${y}</h2><button data-a="month" data-i="1" aria-label="Month after">›</button></div><div class="grid">${DOW.map(w => `<span>${w.slice(0, 3)}</span>`).join('')}${cells}</div><div class="key"><span>${X} everything done</span><span><u></u> something planned</span></div></section>
${month !== now.slice(0, 7) || day !== now ? '<div class="btns"><button class="btn" data-a="nowday">Back to today</button></div>' : ''}
<h2 id="dayname">${say(day, { weekday: 'long', month: 'long', day: 'numeric' })}</h2>${dayCards(day)}
${S.length ? card(`${MON[m - 1]} sampler`, `<div class="in"><p class="note">One stitch for each day you did it. Gaps are fine.</p><div class="samp">${samp}</div></div>`) : ''}</main>`;
  },

  lists: () => {
    const l = state.items.filter(it => it.list === list && alive(it, now)), left = IDEAS[list].filter(t => !l.some(it => it.title === t));
    return `<div class="top"><h1>Lists</h1><p>Everything around the house, by how often it comes up.</p></div><div class="lace"></div><main><div class="tabs" role="tablist">${Object.entries(LISTS).map(([k, t]) => `<button role="tab" aria-selected="${k === list}" data-a="list" data-i="${k}">${t}</button>`).join('')}</div>
<section class="card"><ul>${l.map(it => tick('donow', doneOn(it, now), it.title, { i: it.id, sub: whenText(it), more: moreBtn('item', it.id, it.title) })).join('') || '<li class="in note">Nothing here yet. Add your own, or tap an idea below.</li>'}</ul><button class="add" data-a="new" data-i="${list}">Add to the ${list} list</button></section>
${left.length ? card('Ideas to borrow', `<div class="in"><p class="note">Tap one to put it on your ${list} list.</p><div class="chips">${left.map(t => `<button class="chip" data-a="idea" data-i="${esc(t)}">${esc(t)}</button>`).join('')}</div></div>`) : ''}</main>`;
  },

  parlor: () => {
    const g = D(now).play || {}, n = dayNo(now), r = RIDDLES[(n + (g.rs || 0)) % RIDDLES.length], t = TEASERS[(n + (g.ts || 0)) % TEASERS.length], sc = makeScramble(n), ws = search(), sd = sudoku();
    const qa = (k, q, on) => `<p class="say">${esc(q[0])}</p>${on ? `<p class="ans">${esc(q[1])}</p>` : ''}<div class="btns">${on ? '' : `<button class="btn go" data-a="reveal" data-i="${k}">Show the answer</button>`}<button class="btn" data-a="another" data-i="${k}">Another one</button></div>`;
    const found = g.ws || [], hit = new Set(found.flat());
    const word = c => c.map(i => ws.grid[i]).join(''), got = new Set(found.map(word).flatMap(w => [w, [...w].reverse().join('')]));
    const vals = g.sd || {};
    return `<div class="top"><h1>The parlor</h1><p>Sit down a while. New puzzles every morning.</p></div><div class="lace"></div><main>${joyCard(now)}
${card("Today's riddle", `<div class="in">${qa('r', r, g.ro)}</div><ul>${tick('play', g.riddle, 'Did the riddle', { i: 'riddle' })}</ul>`)}
${card('Brain teaser', `<div class="in">${qa('t', t, g.to)}</div><ul>${tick('play', g.teaser, 'Did the brain teaser', { i: 'teaser' })}</ul>`)}
${card('Mixed-up word', `<div class="in"><div class="tiles" aria-label="Letters: ${[...sc.mixed].join(' ')}">${[...sc.mixed].map(c => `<b>${c}</b>`).join('')}</div>${g.so ? `<p class="ans">${sc.word}</p>` : '<div class="btns"><button class="btn go" data-a="reveal" data-i="s">Show the word</button></div>'}</div><ul>${tick('play', g.scramble, 'Did the mixed-up word', { i: 'scramble' })}</ul>`)}
<details class="card" id="dws" ${open.has('dws') ? 'open' : ''}><summary>Word search</summary><div class="in"><p>${ws.theme}. Tap the first letter of a word, then its last.</p><div class="ws">${ws.grid.map((c, i) => `<button data-a="ws" data-i="${i}" class="${hit.has(i) ? 'hit' : ''} ${pick === i ? 'sel' : ''}" aria-label="${c}, row ${Math.floor(i / 8) + 1}, column ${i % 8 + 1}">${c}</button>`).join('')}</div><div class="words2">${ws.words.map(w => got.has(w) ? `<s>${w}</s>` : `<span>${w}</span>`).join('')}</div></div><ul>${tick('play', g.search, 'Did the word search', { i: 'search' })}</ul></details>
<details class="card" id="dsd" ${open.has('dsd') ? 'open' : ''}><summary>Sudoku</summary><div class="in"><p>Tap a square, then a number.</p><div class="sd">${sd.start.map((v, i) => `<button data-a="cell" data-i="${i}" class="${v ? 'given' : ''} ${cell === i ? 'sel' : ''} ${wrong && vals[i] && +vals[i] !== sd.answer[i] ? 'wrong' : ''}" aria-label="Row ${Math.floor(i / 9) + 1}, column ${i % 9 + 1}, ${v || vals[i] || 'empty'}">${v || esc(vals[i] || '')}</button>`).join('')}</div><div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(v => `<button data-a="num" data-i="${v}">${v}</button>`).join('')}<button data-a="num" data-i="0">Rub out</button></div><div class="btns"><button class="btn" data-a="checksd">Check my numbers</button></div></div><ul>${tick('play', g.sudoku, 'Did the sudoku', { i: 'sudoku' })}</ul></details>
${card('On the nightstand', `<ul>${state.books.map(b => tick('book', b.done, b.title, { i: b.id, sub: [b.who, b.done ? 'Finished' : b.page ? 'On page ' + b.page : ''].filter(Boolean).join('. '), more: moreBtn('editbook', b.id, b.title) })).join('') || '<li class="in note">Keep track of what you are reading and the page you stopped on.</li>'}</ul><button class="add" data-a="newbook">Add a book</button>`)}
${card('Idea jar', `<div class="in"><p class="note">Each day draws one of these as your little joy. Tap one to change or remove it.</p><div class="chips">${state.hobbies.map(h => `<button class="chip" data-a="edithob" data-i="${esc(h.id)}">${esc(h.t)}</button>`).join('')}</div></div><button class="add" data-a="newhob">Add a hobby</button>`)}</main>`;
  },

  cup: () => `<div class="top"><h1>Cupboard</h1><p>Make it yours, and keep it safe.</p></div><div class="lace"></div><main>${card('Make it yours', `<div class="in"><label>Your name on the cover<input id="name" maxlength="30" data-g="name" value="${esc(state.set.name)}"></label><label>Cups of water a day<select id="cups" data-g="cups">${[4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => `<option ${n === +state.set.cups ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>`)}
${card('What each day shows', `<ul>${Object.entries(PARTS).map(([k, t]) => tick('part', shown(k), t, { i: k })).join('')}</ul>`)}
${card('Keep a copy', `<div class="in"><p>Your pages stay on this phone and are not sent anywhere. Save a copy now and then in case the phone is lost.</p><div class="btns">${preview() ? '' : '<button class="btn go" data-a="backup">Save a copy</button>'}<button class="btn" data-a="copytext">Copy as text</button><button class="btn" data-a="restore">Bring back a copy</button></div><p class="note">${state.set.backed ? 'Last saved ' + say(state.set.backed, { month: 'long', day: 'numeric', year: 'numeric' }) : 'No copy saved yet.'}</p></div>`)}
${preview() || installed() ? '' : card('On your Home Screen', '<p class="in">In Safari, tap the Share button, then Add to Home Screen, then Add.</p>')}</main>`,
};
const IDEAS = {
  daily: ['Make the bed', 'Wash the dishes', 'Wipe the counters', 'Sweep the kitchen', 'One load of laundry', 'Water the plants', 'Ten-minute tidy', 'Plan supper'],
  weekly: ['Change the sheets', 'Clean the bathrooms', 'Mop the floors', 'Vacuum', 'Dust', 'Clean out the fridge', 'Grocery shopping', 'Take out the trash'],
  monthly: ['Wipe down the oven', 'Wash the windows', 'Dust the ceiling fans', 'Tidy the pantry', 'Clean the washing machine', 'Check the smoke alarms', 'Change the air filter', 'Pay the bills'],
  yearly: ['Spring cleaning', 'Clean the gutters', 'Sort the closets', 'Turn the mattress', 'Service the furnace', 'Plant the garden', 'Deep clean the carpets', 'Write the Christmas cards'],
};
let pick = null, cell = null, wrong = false, open = new Set(), memo = {};
const search = () => memo['w' + now] ??= makeSearch(dayNo(now));
const sudoku = () => memo['s' + now] ??= makeSudoku(dayNo(now));

function draw(top) {
  const f = document.activeElement?.dataset, y = scrollY;
  $('app').innerHTML = V[tab]();
  $('nav').innerHTML = NAV.map(([k, t, p]) => `<button data-a="tab" data-i="${k}" ${k === tab ? 'aria-current="page"' : ''}><svg viewBox="0 0 28 28" aria-hidden="true"><path d="${p}"/></svg>${t}</button>`).join('');
  just = '';
  if (f?.a) [...document.querySelectorAll('[data-a]')].find(e => e.dataset.a === f.a && e.dataset.i === f.i)?.focus({ preventScroll: true });
  scrollTo(0, top ? 0 : y);
}
let tt, undo;
function toast(msg, back) {
  undo = back; clearTimeout(tt);
  $('toast').innerHTML = `<span>${esc(msg)}</span>${back ? '<button data-a="undo">Undo</button>' : ''}`;
  $('toast').hidden = false;
  tt = setTimeout(() => ($('toast').hidden = true), back ? 8000 : 2600);
}

/* ---------- the slide-up sheet ---------- */
let onSave;
function sheet(title, body, fn, del) {
  onSave = fn;
  $('sheet').innerHTML = `<form method="dialog"><h2>${title}</h2>${body}<div class="btns"><button class="btn go" value="ok">Save</button><button class="btn" type="button" data-a="close">Cancel</button>${del ? `<button class="btn bad" type="button" data-a="${del[0]}" data-i="${esc(del[1])}">${del[2] || 'Remove'}</button>` : ''}</div></form>`;
  $('sheet').showModal();
}
const chipsOf = (name, opts, on) => `<div class="chips" data-chips="${name}">${opts.map(([v, t]) => `<button type="button" class="chip" data-a="opt" data-i="${v}" aria-pressed="${on.includes(String(v))}">${t}</button>`).join('')}</div>`;
const chosen = name => [...$('sheet').querySelectorAll(`[data-chips=${name}] [aria-pressed=true]`)].map(b => b.dataset.i);

function whenFields(k, it) {
  if (k === 'weekly') return `<fieldset><legend>Which day?</legend>${chipsOf('day', [['', 'Any day'], ...DOW.map((d, i) => [i, d.slice(0, 3)])], [String(it.day ?? '')])}</fieldset>`;
  if (k === 'monthly') return `<label>Which day of the month?<select id="fday"><option value="">Any day</option>${Array.from({ length: 31 }, (_, i) => `<option value="${i + 1}" ${it.day === i + 1 ? 'selected' : ''}>The ${nth(i + 1)}</option>`).join('')}</select></label>`;
  if (k === 'yearly') { const [mm, dd] = (it.md || '-').split('-').map(Number); return `<label>Month<select id="fmon"><option value="">Any time of year</option>${MON.map((m, i) => `<option value="${i + 1}" ${mm === i + 1 ? 'selected' : ''}>${m}</option>`).join('')}</select></label><label>Day<select id="fdd">${Array.from({ length: 31 }, (_, i) => `<option ${dd === i + 1 ? 'selected' : ''}>${i + 1}</option>`).join('')}</select></label>`; }
  if (k === 'once') return `<label>Which date?<input type="date" id="fdate" value="${esc(it.once || (tab === 'cal' ? day : now))}" required></label>`;
  return '';
}
let draft = {};
function itemSheet(it, k) {
  draft = it ? { day: it.day, md: it.list === 'yearly' ? it.date : '', once: it.list === 'once' ? it.date : '' } : {};
  sheet(it ? 'Change this' : 'Something to do', `<label>What is it?<input id="ftitle" maxlength="120" required value="${esc(it?.title)}" enterkeyhint="done"></label><fieldset><legend>How often?</legend>${chipsOf('list', [['daily', 'Every day'], ['weekly', 'Every week'], ['monthly', 'Every month'], ['yearly', 'Every year'], ['once', 'Just once']], [k])}</fieldset><div id="when">${whenFields(k, draft)}</div>${it && it.list !== 'once' ? `<div class="btns"><button type="button" class="btn text" data-a="shift" data-i="-1" data-id="${esc(it.id)}">Move up</button><button type="button" class="btn text" data-a="shift" data-i="1" data-id="${esc(it.id)}">Move down</button></div>` : ''}`, () => {
    const title = $('ftitle').value.trim(), l = chosen('list')[0];
    if (!title) return;
    const n = { title, list: l, day: null, date: '' };
    if (l === 'weekly') { const v = chosen('day')[0]; n.day = v ? +v : null; }
    if (l === 'monthly') n.day = +$('fday').value || null;
    if (l === 'yearly' && $('fmon').value) { const mm = +$('fmon').value; n.date = `${p2(mm)}-${p2(Math.min(+$('fdd').value, lastDay(2024, mm)))}`; }
    if (l === 'once') { n.date = $('fdate').value; if (!n.date) return; }
    if (it) { if (it.list !== l) { it.done = {}; it.made = now; } Object.assign(it, n); }
    else state.items.push({ id: uid(), made: now, done: {}, ...n });
    save(); draw();
    if (!it) toast(`Added “${title}”`);
  }, it && ['delitem', it.id]);
}
function medSheet(m) {
  sheet(m ? 'Change medicine' : 'Add a medicine', `<label>Name<input id="fname" maxlength="80" required value="${esc(m?.name)}"></label><label>Amount or note, as your label says<input id="fnote" maxlength="120" value="${esc(m?.note)}"></label><fieldset><legend>When? Pick as many as you need.</legend>${chipsOf('slots', SLOTS.map(s => [s, s]), m?.slots || ['Morning'])}</fieldset><p class="note">This is a place to write down what you took. It does not remind you or check doses.</p>`, () => {
    const n = { name: $('fname').value.trim(), note: $('fnote').value.trim(), slots: chosen('slots') };
    if (!n.name) return;
    if (!n.slots.length) n.slots = ['Morning'];
    if (m) Object.assign(m, n); else state.meds.push({ id: uid(), made: tab === 'cal' && day < now ? day : now, ...n });
    save(); draw();
  }, m && ['delmed', m.id]);
}
function bookSheet(b) {
  sheet(b ? 'Change book' : 'Add a book', `<label>Title<input id="fname" maxlength="120" required value="${esc(b?.title)}"></label><label>Who wrote it<input id="fwho" maxlength="80" value="${esc(b?.who)}"></label><label>Page I am on<input id="fpage" inputmode="numeric" maxlength="5" value="${esc(b?.page)}"></label>`, () => {
    const n = { title: $('fname').value.trim(), who: $('fwho').value.trim(), page: $('fpage').value.trim() };
    if (!n.title) return;
    if (b) Object.assign(b, n); else state.books.push({ id: uid(), done: false, ...n });
    save(); draw();
  }, b && ['delbook', b.id]);
}
function hobSheet(h) {
  sheet(h ? 'Change this idea' : 'Add a hobby', `<label>What do you enjoy?<input id="fname" maxlength="100" required value="${esc(h?.t)}"></label>`, () => {
    const t = $('fname').value.trim(); if (!t) return;
    if (h) h.t = t; else state.hobbies.push({ id: uid(), t });
    save(); draw();
  }, h && ['delhob', h.id]);
}
// Removing always offers Undo. The whole book is put back exactly as it was.
function remove(msg, fn) {
  const before = JSON.stringify(state);
  fn(); save(); $('sheet').close(); draw();
  toast(msg, () => { state = JSON.parse(before); save(); draw(); });
}

/* ---------- backup ---------- */
const bookText = () => JSON.stringify(state);
async function backup() {
  const name = `cottage-almanac-${now}.json`, file = new File([bookText()], name, { type: 'application/json' });
  try {
    if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] });
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); }
    state.set.backed = now; save(); draw(); toast('Copy saved.');
  } catch (e) { if (e.name !== 'AbortError') toast('That did not work. Try Copy as text.'); }
}
function restoreSheet() {
  sheet('Bring back a copy', `<p>This replaces everything in the almanac now with the saved copy.</p><label>Choose the saved file<input type="file" id="ffile" accept=".json,application/json"></label><label>Or paste the copied text<textarea id="fpaste"></textarea></label>`, async () => {
    const f = $('ffile').files[0], raw = f ? await f.text() : $('fpaste').value;
    let o = null; try { o = clean(JSON.parse(raw)); } catch {}
    if (!o) return toast('That does not look like a saved almanac. Nothing was changed.');
    const before = JSON.stringify(state);
    state = o; damaged = false; save(); draw(true);
    toast('Your pages are back.', () => { state = JSON.parse(before); save(); draw(); });
  });
}

/* ---------- every tap ---------- */
const here = () => (tab === 'cal' ? day : now);
function flip(it, d) {
  const k = period(it, d); it.done ??= {};
  if (it.done[k]) delete it.done[k]; else it.done[k] = d;
}
const find = (l, id) => state[l].find(x => x.id === id);
const play = () => (edit(now).play ??= {});
const ACT = {
  tab: i => { tab = i; $('toast').hidden = true; if (i === 'cal') { day = now; month = now.slice(0, 7); } draw(true); return 1; },
  do: i => flip(find('items', i), here()), donow: i => flip(find('items', i), now),
  new: i => { itemSheet(null, i); return 1; }, item: i => { itemSheet(find('items', i), find('items', i).list); return 1; },
  idea: i => { state.items.push({ id: uid(), title: i, list, day: null, date: '', made: now, done: {} }); toast(`Added “${i}”`); },
  shift: (i, b) => { const it = find('items', b.dataset.id), same = state.items.filter(x => x.list === it.list && alive(x, now)), o = same[same.indexOf(it) + +i]; if (o) { const a = state.items.indexOf(it), c = state.items.indexOf(o); state.items[a] = o; state.items[c] = it; toast('Moved ' + (i < 0 ? 'up' : 'down')); } },
  delitem: i => { const it = find('items', i); remove(`Removed “${it.title}”`, () => { if (Object.keys(it.done || {}).length && it.list !== 'once') it.ended = now; else state.items = state.items.filter(x => x !== it); }); return 1; },
  med: i => { const m = (edit(here()).meds ??= {}); if (m[i]) delete m[i]; else m[i] = here() === now ? clock() : true; },
  newmed: () => { medSheet(); return 1; }, editmed: i => { medSheet(find('meds', i)); return 1; },
  delmed: i => { const m = find('meds', i); remove(`Removed “${m.name}”`, () => { m.ended = now; }); return 1; },
  water: i => { const d = edit(here()), n = +i; d.water = n === d.water ? n - 1 : n; },
  move: () => { const m = (edit(here()).move ??= {}); m.done = !m.done; },
  kind: i => { const m = (edit(here()).move ??= {}); m.kinds = m.kinds?.includes(i) ? m.kinds.filter(x => x !== i) : [...(m.kinds || []), i]; },
  bible: () => { const b = (edit(here()).bible ??= {}); b.done = !b.done; },
  joy: () => { const d = here(), t = joyOf(d), j = (edit(d).joy ??= {}); j.done = !j.done; j.t = t; },
  swapjoy: () => { const j = (edit(here()).joy ??= {}); delete j.t; j.skip = (j.skip || 0) + 1; },
  ownjoy: () => { const d = here(); sheet('What did you do?', '<label>My little joy<input id="fname" maxlength="100" required></label>', () => { const t = $('fname').value.trim(); if (t) { edit(d).joy = { t, done: true }; save(); draw(); } }); return 1; },
  golist: i => { tab = 'lists'; list = i; draw(true); return 1; }, list: i => { list = i; },
  day: i => { day = i; draw(); $('dayname').scrollIntoView({ block: 'start' }); return 1; },
  month: i => { const [y, m] = month.split('-').map(Number); month = iso(new Date(y, m - 1 + +i, 1)).slice(0, 7); day = month === now.slice(0, 7) ? now : month + '-01'; },
  nowday: () => { day = now; month = now.slice(0, 7); },
  reveal: i => { play()[i + 'o'] = true; }, another: i => { const g = play(); g[i + 's'] = (g[i + 's'] || 0) + 1; g[i + 'o'] = false; },
  play: i => { const g = play(); g[i] = !g[i]; },
  ws: i => {
    i = +i; if (pick === null) { pick = i; return; }
    const line = pick === i ? null : lineBetween(pick, i); pick = null; if (!line) return;
    const s = search(), w = line.map(c => s.grid[c]).join(''), r = [...w].reverse().join(''), g = play();
    const hit = s.words.includes(w) || s.words.includes(r), seen = (g.ws || []).some(l => { const v = l.map(c => s.grid[c]).join(''); return v === w || v === r; });
    if (hit && !seen) g.ws = [...(g.ws || []), line]; else if (!hit) toast('Not one of the words. Try again.');
  },
  cell: i => { if (!sudoku().start[i]) cell = +i; },
  num: i => { if (cell === null) return toast('Tap an empty square first.'); const g = play(); g.sd ??= {}; if (+i) g.sd[cell] = +i; else delete g.sd[cell]; wrong = false; },
  checksd: () => { const s = sudoku(), v = play().sd || {}, bad = Object.keys(v).filter(k => +v[k] !== s.answer[k]).length; wrong = true; toast(bad ? `${bad} to look at again, marked in pink.` : s.start.every((x, k) => x || v[k]) ? 'All of it is right. Well done!' : 'Everything so far is right.'); },
  book: i => { const b = find('books', i); b.done = !b.done; }, newbook: () => { bookSheet(); return 1; }, editbook: i => { bookSheet(find('books', i)); return 1; },
  delbook: i => { const b = find('books', i); remove(`Removed “${b.title}”`, () => { state.books = state.books.filter(x => x !== b); }); return 1; },
  newhob: () => { hobSheet(); return 1; }, edithob: i => { hobSheet(find('hobbies', i)); return 1; },
  delhob: i => { remove('Removed from the jar', () => { state.hobbies = state.hobbies.filter(x => x.id !== i); }); return 1; },
  part: i => { const h = state.set.hide; state.set.hide = h.includes(i) ? h.filter(x => x !== i) : [...h, i]; },
  backup: () => { backup(); return 1; }, restore: () => { restoreSheet(); return 1; },
  copytext: () => { navigator.clipboard.writeText(bookText()).then(() => { state.set.backed = now; save(); draw(); toast('Copied. Paste it into a note to keep it.'); }, () => toast('Copying was not allowed here.')); return 1; },
  undo: () => { $('toast').hidden = true; undo?.(); return 1; }, close: () => { $('sheet').close(); return 1; },
  opt: (i, b) => {
    const box = b.parentElement, many = box.dataset.chips === 'slots';
    if (many) b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
    else for (const x of box.children) x.setAttribute('aria-pressed', x === b);
    if (box.dataset.chips === 'list') $('when').innerHTML = whenFields(i, draft);
    return 1;
  },
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (!b) return;
  const { a, i } = b.dataset;
  // Past midnight on a page left open: turn the page rather than tick the wrong day.
  if (!$('sheet').open && rollover()) { draw(true); toast('It is a new day. Yesterday is in the Calendar.'); return; }
  if (b.getAttribute('role') === 'checkbox') just = a + i;
  // An action returns 1 when it has already dealt with saving and drawing.
  if (ACT[a](i, b) !== 1) { save(); draw(); }
});
$('sheet').addEventListener('submit', e => { e.preventDefault(); const f = onSave; $('sheet').dataset.ok = 1; f(); $('sheet').close(); });
// Writing is saved as she types, without redrawing the page under her.
document.addEventListener('input', e => {
  const { s, g } = e.target.dataset;
  if (g) { state.set[g] = g === 'cups' ? +e.target.value : e.target.value; save(); }
  if (!s) return;
  const [k, f] = s.split('.'), d = edit(here());
  if (f) (d[k] ??= {})[f] = e.target.value; else d[k] = e.target.value;
  save();
});
document.addEventListener('toggle', e => { if (e.target.id) e.target.open ? open.add(e.target.id) : open.delete(e.target.id); }, true);
// Turn the page when the date changes, even if the app was left open overnight.
function rollover() {
  const t = today(); if (t === now) return false;
  if (day === now) { day = t; month = t.slice(0, 7); }
  now = t; pick = cell = null; wrong = false; memo = {};
  return true;
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && rollover() && !$('sheet').open) draw(true); });
addEventListener('storage', e => { if (e.key === KEY && e.newValue) { state = load(); if (!$('sheet').open) draw(); } });

draw(true);
if (!preview()) {
  navigator.storage?.persist?.().catch(() => {});
  navigator.serviceWorker?.register('sw.js').catch(() => {});
}
}
