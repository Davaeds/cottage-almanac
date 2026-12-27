// Cottage almanac. Everything she writes lives in one plain object, saved on her phone.
// state = { v, items[], meds[], hobbies[], books[], people[], recipes[], days{'YYYY-MM-DD':{…}}, set{} }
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
const DOW = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/* ---------- saving ---------- */
const fresh = () => ({ v: 1, items: [], meds: [], hobbies: HOBBIES.map(t => ({ id: uid(), t })), books: [], people: [], recipes: [], days: {}, next: {}, set: { name: '', cups: 8, hide: [], backed: '', later: '' } });
function clean(o) {
  if (!o || o.v !== 1 || !Array.isArray(o.items) || !Array.isArray(o.meds) || typeof o.days !== 'object' || !o.days) return null;
  const f = fresh();
  return { ...f, ...o, hobbies: Array.isArray(o.hobbies) ? o.hobbies : f.hobbies, books: Array.isArray(o.books) ? o.books : [], people: Array.isArray(o.people) ? o.people : [], recipes: Array.isArray(o.recipes) ? o.recipes : [], next: o.next || {}, set: { ...f.set, ...o.set } };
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
  catch { toast('This could not be saved on your phone. Save a copy from Settings.'); }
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
const before = (it, d) => ({ weekly: plus(d, -7), monthly: plus(d.slice(0, 7) + '-01', -1), yearly: `${+d.slice(0, 4) - 1}-12-31` })[it.list];
// Which turn of a chore belongs on day d: k = where its tick is kept, w = when it was due, v = the tick.
// A missed turn stays on today's list until it is ticked, skipped, or its next turn arrives.
function turn(it, d) {
  const k = period(it, d), w = due(it, d), v = it.done?.[k];
  if (d === now && w > d && !v && before(it, d)) {
    const q = before(it, d), pk = period(it, q), pw = due(it, q), pv = it.done?.[pk];
    if (pw >= it.made && (!pv || pv === d)) return { k: pk, w: pw, v: pv };
  }
  return { k, w, v };
}
const isDone = v => !!v && v !== 'skip';
const doneOn = (it, d) => isDone(turn(it, d).v);
const late = (it, d) => { const t = turn(it, d); return d === now && !!t.w && t.w < d && (it.list === 'once' || t.w >= it.made) && !t.v; };
const anytime = it => it.list !== 'once' && it.list !== 'daily' && !due(it, now);
// Dated chores for day d. "Any day" chores are grouped separately on today's card.
const chores = d => state.items.filter(it => alive(it, d) && !(d === now && anytime(it)) && (turn(it, d).w === d || turn(it, d).v === d || late(it, d)));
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
// Each tick keeps its own copy of the name, note and time, so later edits never rewrite the past.
// Days: meds{'id|slot': {n, o, s, t, set}} for regular doses, extra[{id, n, o, t, set}] for as-needed ones.
function doses(d) {
  const log = D(d).meds || {};
  const plan = meds(d).flatMap(m => m.slots.filter(s => s !== 'As needed').map(s => ({ k: m.id + '|' + s, s, n: m.name, o: m.note })));
  const rows = plan.map(x => log[x.k] ? { ...x, ...log[x.k], on: true } : x);
  for (const k in log) if (!plan.some(x => x.k === k)) rows.push({ k, ...log[k], on: true });
  return rows;
}
const allMeds = d => { const l = doses(d); return l.length > 0 && l.every(x => x.on); };
const hm = t => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${p2(m)} ${h < 12 ? 'AM' : 'PM'}`; };
const when = x => (x.t ? (x.set ? 'Taken at ' : 'Ticked at ') + hm(x.t) : '');
const clock = () => { const d = new Date(); return p2(d.getHours()) + ':' + p2(d.getMinutes()); };

/* ---------- drawing ---------- */
const X = '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M6 6 22 22"/><path d="M22 6 6 22"/></svg>';
const CUP = () => '<img src="art/teacup.png" alt="">';
let just = '';
const tick = (a, on, text, { sub = '', i = '', off = false, more = '' } = {}) => `<li class="row"><button class="tick ${just === a + i ? 'new' : ''}" role="checkbox" aria-checked="${!!on}" data-a="${a}" data-i="${esc(i)}" ${off ? 'disabled' : ''}><span class="cloth">${X}</span><span class="t"><b>${esc(text)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span></button>${more}</li>`;
const moreBtn = (a, i, what) => `<button class="more" data-a="${a}" data-i="${esc(i)}" aria-label="Edit ${esc(what)}">Edit</button>`;
const card = (title, body, side = '') => `<section class="card"><header><h2>${title}</h2>${side}${FLOURISH}</header>${body}</section>`;

function season(d) { const m = +d.slice(5, 7); return m === 12 || m < 3 ? 'winter' : m < 6 ? 'spring' : m < 9 ? 'summer' : 'autumn'; }
// A painting at the head of the page, fading into the paper, with the heading written under it.
const flakes = Array.from({ length: 16 }, (_, i) => `<i style="left:${(i * 37) % 100}%;--s:${3 + (i * 7) % 4}px;--t:${9 + (i * 5) % 8}s;--d:-${(i * 13) % 17}s"></i>`).join('');
const plate = (img, title, sub = '') => `<header class="plate ${img}"><button class="shut" data-a="shut">Close book</button><div class="pic"><img src="art/${img}.jpg" alt="">${img === 'winter' ? `<div class="snow" aria-hidden="true">${flakes}</div>` : ''}</div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</header>`;
const FLOURISH = '<svg class="flourish" viewBox="0 0 240 24" aria-hidden="true"><path d="M6 15c14-14 28 8 43-2s24-7 34 0 14 3 21-1M234 15c-14-14-28 8-43-2s-24-7-34 0-14 3-21-1M28 13c-2-6 2-9 6-9 0 5-2 8-6 9M62 9c0 6 4 9 9 8-1-5-4-8-9-8M212 13c2-6-2-9-6-9 0 5 2 8 6 9M178 9c0 6-4 9-9 8 1-5 4-8 9-8"/><path class="gold" d="M120 2l2.600 7.400L130 12l-7.400 2.600L120 22l-2.600-7.400L110 12l7.400-2.600z"/></svg>';

const NAV = [['today', 'Today'], ['cal', 'Calendar'], ['lists', 'Lists'], ['parlor', 'Pastimes'], ['cup', 'Settings']];
let tab = 'today', list = 'daily', now = today(), day = now, month = now.slice(0, 7);

const PARTS = { meds: 'Medicine', water: 'Water', move: 'Exercise', bible: 'Bible study', read: 'Reading', joy: 'Creative time', notes: 'Notes' };
const shown = k => !state.set.hide.includes(k);

const fold = (k, label, body) => `<details class="fold" id="${k}" ${open.has(k) ? 'open' : ''}><summary>${esc(label)}</summary><div class="in">${body}</div></details>`;

const choreRow = (it, d) => tick('do', doneOn(it, d), it.title, { i: it.id, off: d > now && it.list === 'daily', sub: late(it, d) ? 'Still waiting from ' + say(turn(it, d).w, { weekday: 'short', month: 'short', day: 'numeric' }) : anytime(it) || it.list === 'daily' ? '' : it.list === 'once' ? 'Just once' : LISTS[it.list], more: moreBtn('item', it.id, it.title) });
function choreCard(d) {
  const l = chores(d), n = l.filter(it => doneOn(it, d)).length;
  const loose = k => d === now ? state.items.filter(it => it.list === k && alive(it, now) && anytime(it) && (!turn(it, now).v || turn(it, now).v === now)) : [];
  const [wk, mo, yr] = ['weekly', 'monthly', 'yearly'].map(loose), rows = x => `<ul>${x.map(it => choreRow(it, d)).join('')}</ul>`;
  const left = x => { const m = x.filter(it => !doneOn(it, now)).length; return m ? `${m} to do` : 'all done'; };
  const foldRows = (id, t, x) => x.length ? `<details class="fold" id="${id}" ${open.has(id) ? 'open' : ''}><summary>${t}: ${left(x)}</summary>${rows(x)}</details>` : '';
  const none = !state.items.some(it => !it.ended) ? 'Your list is empty. Add a chore of your own, or pick some ready-made ones.' : d === now ? 'Nothing set for today.' : 'Nothing on the list for this day.';
  return card('To do', `${l.length ? rows(l) : `<p class="in note">${none}</p>`}${state.items.some(it => !it.ended) ? '' : '<div class="in"><div class="btns"><button class="btn go" data-a="tab" data-i="lists">See ready-made chores</button></div></div>'}${wk.length ? `<p class="sub line">Sometime this week</p>${rows(wk)}` : ''}${foldRows('fmonth', 'Sometime this month', mo)}${foldRows('fyear', 'Sometime this year', yr)}<button class="add" data-a="new" data-i="once">Add something to do</button>`, (d === now && tab === 'today' ? `<img class="perch ${visitor()}" src="art/${visitor()}.png" alt="">` : '') + (l.length && d <= now ? `<small>${n} of ${l.length} done</small>` : ''));
}
// Until 4 in the morning, evening and bedtime doses still belong to the night before.
const NIGHT = ['Evening', 'Bedtime'];
const smallHours = () => hour() < 4;
const lastNight = () => smallHours() ? doses(plus(now, -1)).filter(x => NIGHT.includes(x.s)) : [];
const early = x => smallHours() && NIGHT.includes(x.s) && !x.on;
// A dose whose part of the day has gone by without a tick. The app says so and nothing more.
const PASSED = { Morning: 12, Midday: 16, Evening: 21, Bedtime: 24 };
const overdue = (x, d) => !x.on && (d < now || (d === now && hour() >= PASSED[x.s]));
function medStatus() {
  const l = doses(now), left = l.filter(x => !x.on), gone = left.filter(x => overdue(x, now)).length, extra = D(now).extra || [];
  if (lastNight().some(x => !x.on)) return ['check last night', false, true];
  if (l.length) return gone ? [`${gone} not ticked`, false, true] : left.length ? [`${left.length} to take`, false, true] : ['all ticked', true, false];
  if (extra.length) return [`${extra.length} taken today`, true, false];
  return [meds(now).length ? 'as needed' : 'none added', false, false];
}
function medsCard(d) {
  const all = doses(d), need = meds(d).filter(m => m.slots.includes('As needed')), extra = D(d).extra || [];
  const body = SLOTS.map(s => { const l = all.filter(x => x.s === s); return l.length ? `<p class="sub">${s}</p><ul>${l.map(x => tick('med', x.on, x.n, { i: x.k, off: d === now && early(x), sub: [x.o, x.on ? when(x) : d === now && early(x) ? 'For tonight' : overdue(x, d) ? 'Not ticked' : ''].filter(Boolean).join('. '), more: moreBtn('editmed', x.k, x.n) })).join('')}</ul>` : ''; }).join('');
  const night = d === now ? lastNight() : [];
  const before = night.length ? `<div class="night"><p class="sub">Last night, ${say(plus(now, -1), { weekday: 'long' })}</p><ul>${night.map(x => tick('mednight', x.on, x.n, { i: x.k, sub: [x.s, x.o, x.on ? when(x) : ''].filter(Boolean).join('. ') })).join('')}</ul></div>` : '';
  const asked = need.length || extra.length ? `<p class="sub">As needed</p><ul>${need.map(m => `<li class="row prn"><div class="tick"><span class="t"><b>${esc(m.name)}</b>${m.note ? `<small>${esc(m.note)}</small>` : ''}</span></div><button class="btn took" data-a="took" data-i="${esc(m.id)}">I took one</button>${moreBtn('editmed', m.id + '|', m.name)}</li>`).join('')}${extra.map(x => `<li class="row took1"><div class="tick"><span class="cloth" aria-hidden="true">${X}</span><span class="t"><b>${esc(x.n)}</b><small>${esc(when(x) || 'Taken this day')}</small></span></div>${moreBtn('editextra', x.id, x.n + ' dose')}</li>`).join('')}</ul>` : '';
  return card('Medicine', before + (body + asked || '<p class="in note">Add each medicine once and it shows up here every day to tick off.</p>') + '<button class="add" data-a="newmed">Add a medicine</button>');
}
function waterCard(d) {
  const n = D(d).water || 0, g = +state.set.cups || 8;
  return card('Water', `<div class="in"><div class="cups">${Array.from({ length: Math.max(g, n) }, (_, i) => `<button class="cup" data-a="water" data-i="${i + 1}" aria-pressed="${i < n}" aria-label="${i + 1} ${i ? 'cups' : 'cup'}">${CUP(i < n)}</button>`).join('')}</div><div class="btns"><button class="btn" data-a="water" data-i="${n + 1}">One more cup</button>${n ? `<button class="btn text" data-a="water" data-i="${n - 1}">Take one back</button>` : ''}</div></div>`, `<small>${n} of ${g} cups</small>`);
}
const MOVES = ['Walk', 'Stretching', 'Gardening', 'Dancing', 'Housework', 'Something else'];
function moveCard(d) {
  const m = D(d).move || {};
  return card('Exercise', `<ul>${tick('move', m.done, 'I moved my body today')}</ul>${fold('fmove', [m.kinds?.join(', '), m.mins && m.mins + ' minutes'].filter(Boolean).join(', ') || 'Add what kind, and how long', `<div class="chips">${MOVES.map(k => `<button class="chip" data-a="kind" data-i="${k}" aria-pressed="${!!m.kinds?.includes(k)}">${k}</button>`).join('')}</div><div class="chips">${['10', '20', '30', '45'].map(n => `<button class="chip" data-a="mins" data-i="${n}" aria-pressed="${m.mins === n}">${n} min</button>`).join('')}</div><label>Or type the minutes<input id="mins" inputmode="numeric" maxlength="4" data-s="move.mins" value="${esc(m.mins)}"></label>${m.done ? '' : '<p class="note">Tick the box above when you are done.</p>'}`)}`);
}
function bibleCard(d) {
  const b = D(d).bible || {};
  const last = Object.keys(state.days).filter(k => k < d && state.days[k].bible?.ref).sort().pop();
  return card('Bible study', `<ul>${tick('bible', b.done, 'Spent time in the Word')}</ul>${last && !b.ref ? `<p class="note" style="padding:0 14px 6px">Last time: ${esc(state.days[last].bible.ref)}</p>` : ''}${fold('fbible', b.ref || (b.note ? 'My notes' : 'Write down what I read'), `<label>What I read<input id="ref" maxlength="120" data-s="bible.ref" value="${esc(b.ref)}" placeholder="Psalm 23"></label><label>What stayed with me<textarea id="bnote" data-s="bible.note">${esc(b.note)}</textarea></label>${b.done ? '' : '<p class="note">Tick the box above when you are done.</p>'}`)}`);
}
// Each list has a bookmark that only moves forward, so nothing shows twice until the list is used up.
const nextOf = k => { state.next[k] = (state.next[k] ?? 0) + 1; return state.next[k] - 1; };
function joyOf(d) {
  const j = D(d).joy;
  if (j?.t) return j.t;
  const h = state.hobbies; if (!h.length) return '';
  if (d !== now) return h[dayNo(d) % h.length].t;
  const t = h[nextOf('joy') % h.length].t;
  (edit(d).joy ??= {}).t = t; save();
  return t;
}
function joyCard(d) {
  const j = D(d).joy || {}, t = joyOf(d);
  return card('Creative time', `${t ? `<ul>${tick('joy', j.done, t)}</ul>` : '<p class="in note">Your hobby list is empty. Add a few hobbies under Pastimes.</p>'}<div class="in"><div class="btns">${t && !j.done ? '<button class="btn" data-a="swapjoy">Another idea</button>' : ''}<button class="btn" data-a="ownjoy">I did something else</button></div></div>`);
}
const notesCard = d => card('Notes', `<div class="in"><label>Anything to remember about ${d === now ? 'today' : 'this day'}<textarea id="note" data-s="note">${esc(D(d).note)}</textarea></label></div>`);
function dayCards(d) {
  const who = peopleOn(d), hearts = who.length ? `<section class="soon">${who.map(x => `<p>${esc(whose(x))}</p>`).join('')}</section>` : '';
  if (d > now) return hearts + choreCard(d);
  const P = { meds: medsCard, water: waterCard, move: moveCard, bible: bibleCard, read: d === now ? readCard : () => card('Finished reading', `<ul>${state.books.filter(b => b.done && b.on === d).map(b => `<li class="in">${esc(b.title)}</li>`).join('')}</ul>`), joy: joyCard, notes: notesCard };
  return hearts + choreCard(d) + Object.keys(P).filter(k => shown(k) && (k !== 'read' || d === now || state.books.some(b => b.done && b.on === d))).map(k => `<div id="c-${k}" class="part">${P[k](d)}</div>`).join('') + sealCard(d);
}
const reading = () => state.books.filter(b => !b.done || b.on === now);
const readCard = () => bookCard('Reading', reading(), `<div class="in"><label>Pages read today<input id="read" data-s="read" inputmode="numeric" maxlength="4" value="${D(now).read || ''}"></label></div>`);
const bookCard = (title, l, extra = '') => card(title, `<ul>${l.map(b => tick('book', b.done, b.title, { i: b.id, sub: [b.who, b.done ? 'Finished' : b.page ? 'On page ' + b.page : ''].filter(Boolean).join('. '), more: moreBtn('editbook', b.id, b.title) }) + (b.done ? '' : `<li class="btns pages"><span>I read</span>${[1, 5, 10].map(n => `<button class="chip" data-a="pages" data-i="${esc(b.id)}|${n}">${n}</button>`).join('')}<span>pages</span></li>`)).join('') || `<li class="in note">${state.books.length ? 'What will you read next? ' : ''}Write down the book you are reading and the page you stopped on. Tick it when you finish the book.</li>`}</ul><button class="add" data-a="newbook">Add a book</button>${extra}`);
// The shelf: six old things she touches to log the day. Water, exercise and Bible log on the tap.
// Medicine, reading and creative time open a slip first, so nothing is marked by mistake.
const quiet = d => !!D(d).quiet;
const LOGS = { water: 1, move: 1, bible: 1 };
let drawer = null;
const waiting = () => shown('meds') && medStatus()[2];
const drawn = () => drawer ?? (waiting() ? 'meds' : '');
function shelf() {
  const t = D(now), med = medStatus(), cups = +state.set.cups || 8, n = t.water || 0, rd = t.read || 0;
  const S = {
    meds: ['Medicine', 'bottle', med[0], med[1]],
    water: ['Water', 'pitcher', `${n} of ${cups}`, n >= cups],
    move: ['Exercise', 'boots', t.move?.done ? 'done' : 'tap when done', t.move?.done],
    bible: ['Bible', 'bible', t.bible?.done ? 'done' : 'tap when done', t.bible?.done],
    read: ['Reading', 'books', rd ? `${rd} ${rd === 1 ? 'page' : 'pages'}` : 'add pages', rd > 0],
    joy: ['Creative', 'spools', t.joy?.done ? 'done' : 'see the idea', t.joy?.done],
  };
  const k = Object.keys(S).filter(x => shown(x) && (!quiet(now) || x === 'meds' || x === 'water')), o = drawn();
  if (!k.length) return '';
  const thing = x => {
    const [name, img, text, ok] = S[x], src = `src="art/${img}.png" alt=""`;
    const pic = x === 'water' ? `<img class="pale" ${src}><img class="full" ${src} style="--lvl:${Math.min(100, 8 + n / cups * 92) * (n > 0)}%">` : `<img ${src}>`;
    return `<button class="thing ${ok ? 'ok' : ''} ${just === 'touch' + x ? 'pop' : ''} ${x === 'meds' && med[2] ? 'due' : ''}" data-a="touch" data-i="${x}" aria-expanded="${o === x}"><span class="obj">${pic}</span><b>${name}</b><small>${text}</small></button>`;
  };
  const P = { meds: medsCard, water: waterCard, move: moveCard, bible: bibleCard, read: readCard, joy: joyCard };
  return `<div class="shelf">${k.map(thing).join('')}</div>${k.includes(o) ? `<div class="drawer">${P[o](now)}<button class="btn text away" data-a="touch" data-i="">Put away</button></div>` : ''}`;
}
const ribbon = () => `<button class="ribbon" data-a="quiet" data-i="" aria-pressed="${quiet(now)}">${quiet(now) ? 'End quiet day' : 'Quiet day'}</button>`;
const restCard = card('A quiet day', '<p class="in">Your chores are tucked away. Rest up. They will be here when you are ready.</p>');

/* ---------- birthdays and anniversaries: people[{id, n, k, md}] ---------- */
const KINDS = { birthday: 'Birthday', anniversary: 'Anniversary', other: 'Special day' };
const onYear = (x, y) => { const [m, d] = x.md.split('-').map(Number); return `${y}-${p2(m)}-${p2(Math.min(d, lastDay(y, m)))}`; };
const nextTime = x => { const y = +now.slice(0, 4), d = onYear(x, y); return d >= now ? d : onYear(x, y + 1); };
const peopleOn = d => state.people.filter(x => onYear(x, +d.slice(0, 4)) === d);
const whose = x => x.k === 'other' ? x.n : `${/^(our|my)\b/i.test(x.n) ? x.n : x.n + '’s'} ${KINDS[x.k].toLowerCase()}`;
function soonCard() {
  const l = state.people.map(x => ({ x, d: nextTime(x) })).filter(o => dayNo(o.d) - dayNo(now) <= 14).sort((p, q) => p.d < q.d ? -1 : 1);
  const far = d => { const n = dayNo(d) - dayNo(now); return n === 0 ? 'today!' : n === 1 ? 'tomorrow' : n < 7 ? say(d, { weekday: 'long' }) : `in ${n} days`; };
  return l.length ? `<section class="soon"><b>Coming up</b>${l.map(o => `<p>${esc(whose(o.x))}, <em>${far(o.d)}</em></p>`).join('')}</section>` : '';
}
const peopleCard = () => card('Birthdays', `<ul>${[...state.people].sort((p, q) => nextTime(p) < nextTime(q) ? -1 : 1).map(x => `<li class="row"><div class="tick"><span class="heart" aria-hidden="true">♥</span><span class="t"><b>${esc(x.n)}</b><small>${KINDS[x.k]}, ${say(nextTime(x), { month: 'long', day: 'numeric' })}</small></span></div>${moreBtn('editperson', x.id, x.n)}</li>`).join('') || '<li class="in note">Birthdays, anniversaries and other days to remember. They come back every year, and Today mentions them two weeks ahead.</li>'}</ul><button class="add" data-a="newperson">Add a special day</button>`);

/* ---------- her own words from this date before ---------- */
function thenCard() {
  const md = now.slice(4), y = +now.slice(0, 4), words = d => { const t = D(d), l = []; if (t.note?.trim()) l.push(t.note.trim()); if (t.bible?.ref) l.push('Read ' + t.bible.ref + (t.bible.note ? ': ' + t.bible.note : '')); else if (t.bible?.note) l.push(t.bible.note); if (t.joy?.done && t.joy.t) l.push('Made time for: ' + t.joy.t); return l; };
  const back = Array.from({ length: 30 }, (_, i) => [y - i - 1 + md, i ? `${i + 1} years ago` : 'A year ago']);
  const [cy, cm, cd] = now.split('-').map(Number), pm = new Date(cy, cm - 2, 1);
  if (cd <= lastDay(pm.getFullYear(), pm.getMonth() + 1)) back.push([iso(new Date(cy, cm - 2, cd)), 'A month ago']);
  const hit = back.map(([d, t]) => [t, words(d)]).filter(x => x[1].length).slice(0, 2);
  return hit.length ? card('On this day', `<div class="in">${hit.map(([t, l]) => `<div class="then"><small>${t}</small>${l.map(w => `<p>${esc(w)}</p>`).join('')}</div>`).join('')}</div>`) : '';
}

/* ---------- recipe box: recipes[{id, t, who, ing, how}] ---------- */
const recipeCard = () => { const l = [...state.recipes].sort((p, q) => p.t.localeCompare(q.t)); return card('Recipe box', `${l.length > 8 ? '<div class="in"><label>Find a recipe<input id="findrecipe" type="search"></label></div>' : ''}${l.length ? `<div class="box">${l.map(x => `<button data-a="recipe" data-i="${esc(x.id)}"><b>${esc(x.t)}</b>${x.who ? `<small>from ${esc(x.who)}</small>` : ''}</button>`).join('')}</div>` : '<p class="in note">Write down the recipes worth keeping, one card each.</p>'}<button class="add" data-a="newrecipe">Add a recipe</button>`); };

/* ---------- library card: finished books and the day she finished ---------- */
const libraryCard = () => { const l = state.books.filter(b => b.done).sort((p, q) => (q.on || '') > (p.on || '') ? 1 : -1); return card('Library card', l.length ? `<div class="lib"><p>${owner() ? esc(owner()) : 'Reader'}<small>${l.length} ${l.length === 1 ? 'book' : 'books'} finished</small></p>${l.map(b => `<button data-a="editbook" data-i="${esc(b.id)}"><span>${esc(b.title)}${b.who ? `<small>${esc(b.who)}</small>` : ''}</span><i>${b.on ? say(b.on, { month: 'short', day: 'numeric', year: 'numeric' }) : ''}</i></button>`).join('')}</div>` : '<p class="in note">When you finish a book, it gets a line here with the date stamped beside it.</p>'); };

const missing = d => { const n = shown('meds') ? doses(d).filter(x => !x.on).length : 0; return n ? `Medicine has ${n} not ticked.` : ''; };
// She presses the seal herself, whenever the day feels finished.
const sealCard = d => `<section class="sealing"><button class="seal ${just === 'seal' ? 'press' : ''}" role="checkbox" aria-checked="${!!D(d).seal}" data-a="seal" data-i=""><img src="art/seal.png" alt=""><span>${D(d).seal ? 'Sealed' : d === now ? 'Seal the day' : 'Seal this day'}<small>${missing(d) || (D(d).seal ? 'A good day, put away.' : 'Press the wax when you feel finished.')}</small></span></button></section>`;

const installed = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const preview = () => !!window.claude || self !== top;
function banner() {
  if (damaged) return card('Your book could not be read', '<p class="in">The saved pages looked damaged, so they were set aside, not erased. If you have a saved copy, open Settings and bring it back.</p>');
  if (preview()) return `<p class="card in">This is a try-it copy. Tick and type anything, but don't keep real records here.</p>`;
  if (!installed()) return card('Put this on your Home Screen first', '<div class="in"><p>In Safari, tap the Share button, then Add to Home Screen, then Add. Open the journal from its new picture and start writing there.</p><p class="note">The Home Screen copy keeps its own pages, so anything written here in Safari will not follow you over.</p></div>');
  if (state.items.length + state.meds.length && Object.keys(state.days).length >= 7 && (!state.set.backed || dayNo(now) - dayNo(state.set.backed) >= 30) && now >= (state.set.later || '')) return card('Time to save a copy', '<div class="in"><p>Your pages live only on this phone. Tap Save a copy, choose Save to Files, then Save. If the phone is ever lost, that copy brings everything back.</p><div class="btns"><button class="btn go" data-a="backup">Save a copy</button><button class="btn" data-a="later">Ask me next week</button></div></div>');
  return '';
}
const hour = () => new Date().getHours();
// One line above the month, so a tapped day answers at once even on a small screen.
function slip() {
  const l = chores(day), n = l.filter(it => doneOn(it, day)).length;
  const m = day <= now && shown('meds') ? doses(day) : [], left = m.filter(x => !x.on).length;
  const what = left ? `${left} of ${m.length} doses not ticked` : !l.length ? (m.length ? 'medicine all ticked' : 'nothing set') : day > now ? `${l.length} planned` : `${n} of ${l.length} done`;
  return `<button class="slip" data-a="seeday"><b>${say(day, { weekday: 'short', month: 'short', day: 'numeric' })}</b>, ${what}. <u>See the day</u></button>`;
}
const owner = () => state.set.name || document.body.dataset.owner || '';
const V = {
  today: () => `${plate(season(now), say(now, { weekday: 'long' }), say(now, { month: 'long', day: 'numeric' }) + (owner() ? `<br>Good ${hour() < 12 ? 'morning' : hour() < 17 ? 'afternoon' : 'evening'}, ${esc(owner())}` : ''))}${ribbon()}<main>${banner()}${soonCard()}${shelf()}${quiet(now) ? restCard : choreCard(now)}${shown('notes') ? notesCard(now) : ''}${thenCard()}${sealCard(now)}</main>`,

  cal: () => {
    const [y, m] = month.split('-').map(Number), first = new Date(y, m - 1, 1).getDay(), n = lastDay(y, m);
    const cells = Array.from({ length: n }, (_, i) => {
      const d = `${month}-${p2(i + 1)}`, l = chores(d), dated = l.filter(it => it.list !== 'daily').length;
      const all = d <= now && l.length > 0 && l.every(it => doneOn(it, d));
      return `<button class="day ${d === now ? 'now' : ''} ${d === day ? 'on' : ''}" ${i ? '' : `style="grid-column:${first + 1}"`} data-a="day" data-i="${d}" aria-pressed="${d === day}" aria-label="${say(d, { month: 'long', day: 'numeric' })}${dated ? `, ${dated} planned` : ''}${all ? ', all chores done' : ''}${D(d).seal ? ', sealed' : ''}${peopleOn(d).map(x => ', ' + esc(whose(x))).join('')}">${i + 1}${D(d).seal ? '<img src="art/seal.png" alt="">' : all ? X : ''}${peopleOn(d).length ? '<em>♥</em>' : ''}<i>${'<u></u>'.repeat(Math.min(dated, 3))}</i></button>`;
    }).join('');
    const S = [['meds', 'Medicine', '#6d4a68', allMeds], ['water', 'Water', '#3f6b87', d => (D(d).water || 0) >= (+state.set.cups || 8)], ['move', 'Exercise', '#55703f', d => D(d).move?.done], ['bible', 'Bible study', '#9a6b1c', d => D(d).bible?.done], ['joy', 'Creative time', '#a23b34', d => D(d).joy?.done]].filter(s => shown(s[0]));
    const samp = S.map(([, name, col, f]) => { const hits = Array.from({ length: n }, (_, i) => i).filter(i => f(`${month}-${p2(i + 1)}`)); return `<span>${name}<small>${hits.length} ${hits.length === 1 ? 'day' : 'days'}</small></span><svg viewBox="0 0 ${n * 10} 14" role="img" aria-label="${name}: ${hits.length} days">${Array.from({ length: n }, (_, i) => hits.includes(i) ? `<path d="M${i * 10 + 2} 4l6 6m0-6-6 6" stroke="${col}" stroke-width="2.200" stroke-linecap="round"/>` : `<circle cx="${i * 10 + 5}" cy="7" r="1.1" fill="#8a7746"/>`).join('')}</svg>`; }).join('') + `<svg viewBox="0 0 ${n * 10} 14" aria-hidden="true">${[1, 10, 20, n].map(x => `<text x="${x === 1 ? 1 : x === n ? n * 10 : x * 10 - 5}" y="11" font-size="13" fill="#6a5641" text-anchor="${x === 1 ? 'start' : x === n ? 'end' : 'middle'}">${x}</text>`).join('')}</svg>`;
    return `${plate('calendar', 'Calendar')}<main><section class="card"><div class="month"><button data-a="month" data-i="-1" aria-label="Month before">‹</button><h2>${MON[m - 1]} ${y}</h2><button data-a="month" data-i="1" aria-label="Month after">›</button></div>${slip()}<div class="grid">${DOW.map(w => `<span>${w.slice(0, 3)}</span>`).join('')}${cells}</div><div class="key"><span><img src="art/seal.png" alt=""> sealed</span><span>${X} chores done</span><span><u></u> planned</span></div><button class="add" data-a="newperson">Add a birthday or special day</button></section>
<h2 id="dayname">${say(day, { weekday: 'long', month: 'long', day: 'numeric' })}</h2>${dayCards(day)}
${peopleCard()}
${month !== now.slice(0, 7) || day !== now ? '<div class="btns back"><button class="btn" data-a="nowday">Back to today</button></div>' : ''}
${S.length ? card(`${MON[m - 1]} at a glance`, `<div class="in"><p class="note">One mark for each day you did it. Gaps are fine.</p><div class="samp">${samp}</div></div>`) : ''}</main>`;
  },

  lists: () => {
    const l = state.items.filter(it => it.list === list && alive(it, now)), left = IDEAS[list].filter(t => !l.some(it => it.title === t));
    return `${plate('lists', 'Lists')}<main><div class="tabs" role="tablist">${Object.entries(LISTS).map(([k, t]) => `<button role="tab" aria-selected="${k === list}" data-a="list" data-i="${k}">${t}</button>`).join('')}</div>
<section class="card"><ul>${l.map(it => tick('donow', doneOn(it, now), it.title, { i: it.id, sub: whenText(it), more: moreBtn('item', it.id, it.title) })).join('') || '<li class="in note">Nothing here yet. Add your own, or tap an idea below.</li>'}</ul><button class="add" data-a="new" data-i="${list}">Add to the ${list} list</button></section>
${left.length ? card('Borrow an idea', `<div class="in"><p class="note">Tap one to put it on your ${list} list.</p><div class="chips">${left.map(t => `<button class="chip" data-a="idea" data-i="${esc(t)}">${esc(t)}</button>`).join('')}</div></div>`) : ''}</main>`;
  },

  parlor: () => {
    const g = play(), fresh1 = k => { if (g[k + 'n'] == null) { g[k + 'n'] = nextOf(k); save(); } return g[k + 'n']; };
    const r = RIDDLES[fresh1('r') % RIDDLES.length], t = TEASERS[fresh1('t') % TEASERS.length], sc = (fresh1('s'), scramble()), ws = (fresh1('w'), search()), sd = (fresh1('d'), sudoku());
    const again = k => `<button class="btn" data-a="another" data-i="${k}">Another one</button>`, sp = g.sp || [];
    const qa = (k, q, on) => `<p class="say">${esc(q[0])}</p>${on ? `<p class="ans">${esc(q[1])}</p>` : ''}<div class="btns">${on ? '' : `<button class="btn go" data-a="reveal" data-i="${k}">Show the answer</button>`}${again(k)}</div>`;
    const found = g.ws || [], hit = new Set(found.flat());
    const word = c => c.map(i => ws.grid[i]).join(''), got = new Set(found.map(word).flatMap(w => [w, [...w].reverse().join('')]));
    const vals = g.sd || {};
    return `${plate('puzzles', 'Pastimes')}<main>${joyCard(now)}
${bookCard('My books', reading())}
${libraryCard()}
${recipeCard()}
${card("Today's riddle", `<div class="in">${qa('r', r, g.ro)}</div><ul>${tick('play', g.riddle, 'Did the riddle', { i: 'riddle' })}</ul>`)}
${card('Brain teaser', `<div class="in">${qa('t', t, g.to)}</div><ul>${tick('play', g.teaser, 'Did the brain teaser', { i: 'teaser' })}</ul>`)}
${card('Mixed-up word', `<div class="in"><p>Tap the letters in order.</p><div class="spell" aria-live="polite">${sp.map(i => sc.mixed[i]).join('') || '&nbsp;'}</div><div class="tiles">${[...sc.mixed].map((c, i) => `<button data-a="letter" data-i="${i}" ${sp.includes(i) ? 'disabled' : ''}>${c}</button>`).join('')}</div>${g.so ? `<p class="ans">${sc.word}</p>` : ''}<div class="btns">${sp.length ? '<button class="btn" data-a="unletter">Take one back</button>' : ''}${g.so ? '' : '<button class="btn" data-a="reveal" data-i="s">Show the word</button>'}${again('s')}</div></div><ul>${tick('play', g.scramble, 'Did the mixed-up word', { i: 'scramble' })}</ul>`)}
<details class="card" id="dws" ${open.has('dws') ? 'open' : ''}><summary>Word search</summary><div class="in"><p>${ws.theme}. Tap the first letter of a word, then its last.</p><div class="ws">${ws.grid.map((c, i) => `<button data-a="ws" data-i="${i}" class="${hit.has(i) ? 'hit' : ''} ${pick === i ? 'sel' : ''}" aria-label="${c}, row ${Math.floor(i / 8) + 1}, column ${i % 8 + 1}">${c}</button>`).join('')}</div><div class="words2">${ws.words.map(w => got.has(w) ? `<s>${w}</s>` : `<span>${w}</span>`).join('')}</div><div class="btns">${again('w')}</div></div><ul>${tick('play', g.search, 'Did the word search', { i: 'search' })}</ul></details>
<details class="card" id="dsd" ${open.has('dsd') ? 'open' : ''}><summary>Sudoku</summary><div class="in"><p>Tap a square, then a number.</p><div class="sd">${sd.start.map((v, i) => `<button data-a="cell" data-i="${i}" class="${v ? 'given' : ''} ${cell === i ? 'sel' : ''} ${wrong && vals[i] && +vals[i] !== sd.answer[i] ? 'wrong' : ''}" aria-label="Row ${Math.floor(i / 9) + 1}, column ${i % 9 + 1}, ${v || vals[i] || 'empty'}">${v || esc(vals[i] || '')}</button>`).join('')}</div><div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(v => `<button data-a="num" data-i="${v}">${v}</button>`).join('')}<button data-a="num" data-i="0">Erase</button></div><div class="btns"><button class="btn" data-a="checksd">Check my numbers</button>${again('d')}</div></div><ul>${tick('play', g.sudoku, 'Did the sudoku', { i: 'sudoku' })}</ul></details>
<details class="card" id="dhob" ${open.has('dhob') ? 'open' : ''}><summary>My hobby ideas</summary><div class="in"><p class="note">Each day draws one of these for your creative time. Tap one to change or remove it.</p><div class="chips">${state.hobbies.map(h => `<button class="chip" data-a="edithob" data-i="${esc(h.id)}">${esc(h.t)}</button>`).join('')}</div></div><button class="add" data-a="newhob">Add a hobby</button></details></main>`;
  },

  cup: () => `${plate('rabbits', 'Settings')}<main>${card('Make it yours', `<div class="in"><label>Your name on the cover<input id="name" maxlength="30" data-g="name" value="${esc(owner())}"></label><label>Cups of water a day<select id="cups" data-g="cups">${[4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => `<option ${n === +state.set.cups ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>`)}
${card('Inside the cover', `<div class="in"><p class="note">A page at the front of the book, for a few words from someone who loves you.</p><label>The words<textarea id="ded" data-g="ded" maxlength="600">${esc(state.set.ded)}</textarea></label><label>Signed<input id="dedby" data-g="dedby" maxlength="60" value="${esc(state.set.dedby)}"></label><div class="btns"><button class="btn" data-a="seeded">See the page</button></div></div>`)}
${card('What each day shows', `<p class="in note">Untick anything you don\'t want to see.</p><ul class="plain">${Object.entries(PARTS).map(([k, t]) => tick('part', shown(k), t, { i: k })).join('')}</ul>`)}
${card('Keep a copy', `<div class="in"><p>Your pages stay on this phone and are not sent anywhere. Save a copy now and then in case the phone is lost.</p><div class="btns">${preview() ? '' : '<button class="btn go" data-a="backup">Save a copy</button>'}<button class="btn" data-a="copytext">Copy to paste in Notes</button><button class="btn" data-a="restore">Bring back a copy</button></div><p class="note">${state.set.backed ? 'Last saved ' + say(state.set.backed, { month: 'long', day: 'numeric', year: 'numeric' }) : 'No copy saved yet.'}</p></div>`)}
${preview() || installed() ? '' : card('On your Home Screen', '<p class="in">In Safari, tap the Share button, then Add to Home Screen, then Add.</p>')}</main>`,
};
const IDEAS = {
  daily: ['Make the bed', 'Wash the dishes', 'Wipe the counters', 'Sweep the kitchen', 'One load of laundry', 'Water the plants', 'Ten-minute tidy', 'Plan supper'],
  weekly: ['Change the sheets', 'Clean the bathrooms', 'Mop the floors', 'Vacuum', 'Dust', 'Clean out the fridge', 'Grocery shopping', 'Take out the trash'],
  monthly: ['Wipe down the oven', 'Wash the windows', 'Dust the ceiling fans', 'Tidy the pantry', 'Clean the washing machine', 'Check the smoke alarms', 'Change the air filter', 'Pay the bills'],
  yearly: ['Spring cleaning', 'Clean the gutters', 'Sort the closets', 'Turn the mattress', 'Service the furnace', 'Plant the garden', 'Deep clean the carpets', 'Write the Christmas cards'],
};
let pick = null, cell = null, wrong = false, open = new Set(), memo = {};
const play = () => (edit(now).play ??= {});
const scramble = () => memo['s' + play().sn] ??= makeScramble(play().sn);
const search = () => memo['w' + play().wn] ??= makeSearch(play().wn);
const sudoku = () => memo['d' + play().dn] ??= makeSudoku(play().dn);

// A small painted visitor at the foot of each page. Today's changes with the season.
const visitor = () => ({ today: { winter: 'bird', spring: 'rabbit', summer: 'butterfly', autumn: 'hedgehog' }[season(now)], cal: 'heather', lists: 'hedgehog', parlor: 'bird', cup: 'rabbit' })[tab];
const spot = {};
function draw(top) {
  const f = document.activeElement?.dataset, y = scrollY;
  $('app').innerHTML = V[tab]() + (f => `<img class="visitor ${f}" src="art/${f}.png" alt="">`)(tab === 'today' ? 'heather' : visitor());
  $('nav').innerHTML = NAV.map(([k, t]) => `<button class="t-${k}" data-a="tab" data-i="${k}" ${k === tab ? 'aria-current="page"' : ''}><img src="art/cam-${k}.jpg" alt=""><span>${t}</span></button>`).join('');
  just = '';
  if (f?.a) [...document.querySelectorAll('[data-a]')].find(e => e.dataset.a === f.a && e.dataset.i === f.i)?.focus({ preventScroll: true });
  scrollTo(0, top === true ? 0 : top ?? y);
}
// Turning a page: only when she moves to a different tab.
function turnPage() {
  const b = $('app'); b.classList.remove('turn'); void b.offsetWidth; b.classList.add('turn');
}
let tt, undo, brief;
// brief: the Undo is only good until the next change.
function toast(msg, back, once) {
  undo = back; brief = once; clearTimeout(tt);
  $('toast').innerHTML = `<span>${esc(msg)}</span>${back ? '<button data-a="undo">Undo</button>' : ''}`;
  $('toast').hidden = false;
  tt = setTimeout(() => ($('toast').hidden = true), back ? 8000 : 2600);
}

/* ---------- the slide-up sheet ---------- */
let onSave, dirty = false;
function sheet(title, body, fn, del) {
  onSave = fn; dirty = false;
  $('sheet').innerHTML = `<form method="dialog"><div class="bar"><button class="btn text" type="button" data-a="close">Cancel</button><button class="btn go" value="ok">Save</button></div><h2 tabindex="-1" autofocus>${title}</h2>${body}<div class="btns">${del ? `<button class="btn bad" type="button" data-a="${del[0]}" data-i="${esc(del[1])}">${del[2] || 'Remove'}</button>` : ''}</div></form>`;
  if (!$('sheet').open) $('sheet').showModal();
  $('sheet').scrollTop = 0;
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
  sheet(it ? 'Change this' : 'Something to do', `<label>What is it?<input id="ftitle" maxlength="120" required value="${esc(it?.title)}" enterkeyhint="done"></label><fieldset><legend>How often?</legend>${chipsOf('list', [['daily', 'Every day'], ['weekly', 'Every week'], ['monthly', 'Every month'], ['yearly', 'Every year'], ['once', 'Just once']], [k])}</fieldset><div id="when">${whenFields(k, draft)}</div>${it && it.list !== 'once' ? `<div class="btns"><button type="button" class="btn text" data-a="shift" data-i="-1" data-id="${esc(it.id)}">Move up</button><button type="button" class="btn text" data-a="shift" data-i="1" data-id="${esc(it.id)}">Move down</button>${late(it, now) ? `<button type="button" class="btn" data-a="skip" data-i="${esc(it.id)}">Skip this time</button>` : ''}</div>` : ''}`, () => {
    const title = $('ftitle').value.trim(), l = chosen('list')[0];
    if (!title) return;
    const n = { title, list: l, day: null, date: '' };
    if (l === 'weekly') { const v = chosen('day')[0]; n.day = v ? +v : null; }
    if (l === 'monthly') n.day = +$('fday').value || null;
    if (l === 'yearly' && $('fmon').value) { const mm = +$('fmon').value; n.date = `${p2(mm)}-${p2(Math.min(+$('fdd').value, lastDay(2024, mm)))}`; }
    if (l === 'once') { n.date = $('fdate').value; if (!n.date) return; }
    const moved = it && (it.list !== l || it.day !== n.day || (it.date || '') !== n.date);
    if (it && moved && it.list !== 'once' && it.made < now) {
      // Close the old chore and start a new one, so past days keep their ticks.
      const k = period(it, now), done = it.list === l && it.done?.[k] ? { [k]: it.done[k] } : {};
      it.ended = now;
      state.items.splice(state.items.indexOf(it) + 1, 0, { id: uid(), made: now, ...n, done });
    } else if (it) { if (it.list !== l) it.done = {}; Object.assign(it, n); }
    else state.items.push({ id: uid(), made: tab === 'cal' && day < now ? day : now, done: {}, ...n });
    save(); draw();
    if (!it) toast(`Added “${title}”`);
  }, it && ['delitem', it.id]);
}
function medSheet(m, k) {
  const d = here(), x = k && D(d).meds?.[k];
  sheet(m ? 'Change medicine' : 'Add a medicine', `${x ? `<label>Time I took it<input type="time" id="ftime" value="${esc(x.t)}"></label>` : ''}${m ? '<p class="note">Changes count from today on. Past days stay as they were.</p>' : ''}<label>Name<input id="fname" maxlength="80" required value="${esc(m?.name)}"></label><label>Amount or note, as your label says<input id="fnote" maxlength="120" value="${esc(m?.note)}"></label><fieldset><legend>When? Pick as many as you need.</legend>${chipsOf('slots', SLOTS.map(s => [s, s]), m?.slots || ['Morning'])}</fieldset>${m && Object.keys(D(now).meds || {}).some(q => q.split('|')[0] === m.id) ? `<fieldset><legend>Doses already ticked today</legend>${chipsOf('fix', [['', 'Leave as written'], ['1', 'Change them too']], [''])}</fieldset>` : ''}<p class="note">This is a place to write down what you took. It does not remind you or check doses.</p>`, () => {
    if (x && $('ftime').value !== x.t) { x.t = $('ftime').value; x.set = true; }
    const n = { name: $('fname').value.trim(), note: $('fnote').value.trim(), slots: chosen('slots') };
    if (!n.name) return;
    if (!n.slots.length) n.slots = ['Morning'];
    if (m && chosen('fix')[0]) for (const [q, v] of Object.entries(D(now).meds || {})) if (q.split('|')[0] === m.id) { v.n = n.name; v.o = n.note; }
    if (!m) state.meds.push({ id: uid(), made: tab === 'cal' && day < now ? day : now, ...n });
    else if (n.name !== m.name || n.note !== m.note || n.slots.join() !== m.slots.join()) {
      if (m.made < now) {
        const id = uid(), log = D(now).meds || {};
        m.ended = now;
        state.meds.splice(state.meds.indexOf(m) + 1, 0, { id, made: now, ...n });
        for (const s of n.slots) if (log[m.id + '|' + s]) { log[id + '|' + s] = log[m.id + '|' + s]; delete log[m.id + '|' + s]; }
      } else Object.assign(m, n);
    }
    save(); draw();
  }, m && !m.ended && ['delmed', m.id]);
}
// One dose already written down: change its time, or take it off.
function doseSheet(x, d, del) {
  sheet(esc(x.n), `<label>Time I took it<input type="time" id="ftime" value="${esc(x.t)}"></label>`, () => { x.t = $('ftime').value; x.set = true; save(); draw(); }, del);
}
function bookSheet(b) {
  sheet(b ? 'Change book' : 'Add a book', `<label>Title<input id="fname" maxlength="120" required value="${esc(b?.title)}"></label><label>Who wrote it<input id="fwho" maxlength="80" value="${esc(b?.who)}"></label><label>Page I am on<input id="fpage" inputmode="numeric" maxlength="5" value="${esc(b?.page)}"></label>${b?.done ? `<div class="btns"><button type="button" class="btn" data-a="unfinish" data-i="${esc(b.id)}">I am still reading this</button></div>` : ''}`, () => {
    const n = { title: $('fname').value.trim(), who: $('fwho').value.trim(), page: $('fpage').value.trim() };
    if (!n.title) return;
    if (b) Object.assign(b, n); else state.books.push({ id: uid(), done: false, ...n });
    save(); draw();
  }, b && ['delbook', b.id]);
}
function personSheet(x) {
  const [mm, dd] = (x?.md || `${now.slice(5, 7)}-${now.slice(8)}`).split('-').map(Number);
  sheet(x ? 'Change this day' : 'A special day', `<label>Whose day is it?<input id="fname" maxlength="60" required value="${esc(x?.n)}"></label><fieldset><legend>What is it?</legend>${chipsOf('kind', Object.entries(KINDS), [x?.k || 'birthday'])}</fieldset><label>Month<select id="fmon">${MON.map((m, i) => `<option value="${i + 1}" ${mm === i + 1 ? 'selected' : ''}>${m}</option>`).join('')}</select></label><label>Day<select id="fdd">${Array.from({ length: 31 }, (_, i) => `<option ${dd === i + 1 ? 'selected' : ''}>${i + 1}</option>`).join('')}</select></label>`, () => {
    const n = $('fname').value.trim(), m = +$('fmon').value; if (!n) return;
    const v = { n, k: chosen('kind')[0] || 'birthday', md: `${p2(m)}-${p2(Math.min(+$('fdd').value, lastDay(2024, m)))}` };
    if (x) Object.assign(x, v); else state.people.push({ id: uid(), ...v });
    save(); draw();
  }, x && ['delperson', x.id]);
}
function recipeSheet(x) {
  sheet(x ? 'Change recipe' : 'New recipe', `<label>What is it called?<input id="fname" maxlength="80" required value="${esc(x?.t)}"></label><label>Whose recipe?<input id="fwho" maxlength="60" value="${esc(x?.who)}"></label><label>What goes in, one to a line<textarea id="fing" class="tall">${esc(x?.ing)}</textarea></label><label>How to make it<textarea id="fhow" class="tall">${esc(x?.how)}</textarea></label>`, () => {
    const t = $('fname').value.trim(); if (!t) return;
    const v = { t, who: $('fwho').value.trim(), ing: $('fing').value.trim(), how: $('fhow').value.trim() };
    if (x) Object.assign(x, v); else state.recipes.push({ id: uid(), ...v });
    save(); draw();
  }, x && ['delrecipe', x.id]);
}
// A recipe held up to read while she cooks.
function showRecipe(x) {
  onSave = () => {};
  $('sheet').innerHTML = `<form method="dialog"><div class="bar"><button class="btn text" type="button" data-a="close">Put away</button><button class="btn" type="button" data-a="editrecipe" data-i="${esc(x.id)}">Edit</button></div><article class="recipe"><h2 tabindex="-1" autofocus>${esc(x.t)}</h2>${x.who ? `<p class="from">from ${esc(x.who)}</p>` : ''}${x.ing ? `<ul>${x.ing.split('\n').filter(l => l.trim()).map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}${x.how ? `<p class="how">${esc(x.how)}</p>` : ''}</article></form>`;
  if (!$('sheet').open) $('sheet').showModal();
}
function hobSheet(h) {
  sheet(h ? 'Change this idea' : 'Add a hobby', `<label>What do you enjoy?<input id="fname" maxlength="100" required value="${esc(h?.t)}"></label>`, () => {
    const t = $('fname').value.trim(); if (!t) return;
    if (h) h.t = t; else state.hobbies.push({ id: uid(), t });
    save(); draw();
  }, h && ['delhob', h.id]);
}
// Removing always offers Undo, and Undo puts back only the thing removed.
function remove(msg, back) {
  save(); $('sheet').close(); draw();
  toast(msg, () => { back(); save(); draw(); });
}
function takeOut(l, x) {
  const i = l.indexOf(x); l.splice(i, 1);
  return () => l.splice(Math.min(i, l.length), 0, x);
}

/* ---------- backup ---------- */
const bookText = () => JSON.stringify(state);
async function backup() {
  const name = `journal-${now}.json`, file = new File([bookText()], name, { type: 'application/json' });
  try {
    if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] });
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); }
    state.set.backed = now; save(); draw(); toast('Copy saved.');
  } catch (e) { if (e.name !== 'AbortError') toast('That did not work. Try Copy to paste in Notes instead.'); }
}
function restoreSheet() {
  sheet('Bring back a copy', `<p>This replaces everything in the journal now with the saved copy.</p><label>Choose the saved file<input type="file" id="ffile" accept=".json,application/json"></label><label>Or paste the copied text<textarea id="fpaste"></textarea></label>`, async () => {
    const f = $('ffile').files[0], raw = f ? await f.text() : $('fpaste').value;
    let o = null; try { o = clean(JSON.parse(raw)); } catch {}
    if (!o) return toast('That does not look like a saved journal. Nothing was changed.');
    const before = JSON.stringify(state);
    state = o; damaged = false; save(); draw(true);
    toast('Your pages are back.', () => { state = JSON.parse(before); save(); draw(); }, true);
  });
}

/* ---------- every tap ---------- */
const here = () => (tab === 'cal' ? day : now);
function flip(it, d) {
  const t = turn(it, d); it.done ??= {};
  if (isDone(t.v)) delete it.done[t.k]; else it.done[t.k] = d;
}
// Ticking a dose keeps the slip open and says what was written. A second tap within a moment is a slip of the finger.
let lastDose = ['', 0];
function markDose(i, d) {
  const quick = lastDose[0] === i + d && Date.now() - lastDose[1] < 700;
  lastDose = [i + d, Date.now()];
  if (quick) return 1;
  const log = (edit(d).meds ??= {}), was = log[i], redo = () => { save(); draw(); };
  if (tab === 'today') drawer = 'meds';
  if (was) { delete log[i]; toast(`${was.n} is no longer ticked`, () => { log[i] = was; redo(); }); return; }
  const x = doses(d).find(y => y.k === i), live = d === now || smallHours() && d === plus(now, -1);
  log[i] = { n: x.n, o: x.o, s: x.s, t: live ? clock() : '' };
  toast(`${x.n} ticked${live ? ' at ' + hm(clock()) : ''}`, () => { delete log[i]; redo(); });
}
// A plain yes or no question, on its own slip.
let onYes;
function ask(title, text, yes, fn) {
  onYes = fn; onSave = () => {};
  $('sheet').innerHTML = `<form method="dialog"><h2 tabindex="-1" autofocus>${title}</h2><p>${esc(text)}</p><div class="btns"><button class="btn" type="button" data-a="close">No</button><button class="btn go" type="button" data-a="yes">${yes}</button></div></form>`;
  if (!$('sheet').open) $('sheet').showModal();
}
const find = (l, id) => state[l].find(x => x.id === id);
const ACT = {
  tab: i => { const moved = tab !== i; spot[tab] = scrollY; tab = i; $('toast').hidden = true; if (i === 'cal' && moved) { day = now; month = now.slice(0, 7); } draw(moved && i !== 'cal' ? spot[i] || 0 : true); if (moved) turnPage(); return 1; },
  do: i => flip(find('items', i), here()), donow: i => flip(find('items', i), now),
  new: i => { itemSheet(null, i); return 1; }, item: i => { itemSheet(find('items', i), find('items', i).list); return 1; },
  idea: i => { state.items.push({ id: uid(), title: i, list, day: null, date: '', made: now, done: {} }); toast(`Added “${i}”`); },
  shift: (i, b) => { const it = find('items', b.dataset.id), same = state.items.filter(x => x.list === it.list && alive(x, now)), o = same[same.indexOf(it) + +i]; if (o) { const a = state.items.indexOf(it), c = state.items.indexOf(o); state.items[a] = o; state.items[c] = it; toast('Moved ' + (i < 0 ? 'up' : 'down')); } },
  delitem: i => { const it = find('items', i), kept = it.list !== 'once' && Object.keys(it.done || {}).length; const back = kept ? (it.ended = now, () => delete it.ended) : takeOut(state.items, it); remove(`Removed “${it.title}”`, back); return 1; },
  skip: i => { const it = find('items', i), t = turn(it, now); (it.done ??= {})[t.k] = 'skip'; remove('Skipped this time', () => delete it.done[t.k]); return 1; },
  med: i => markDose(i, here()), mednight: i => markDose(i, plus(now, -1)),
  took: i => {
    const d = here(), m = find('meds', i), l = (edit(d).extra ??= []);
    const write = () => {
      const x = { id: uid(), n: m.name, o: m.note, t: d === now ? clock() : '', at: Date.now() };
      (edit(d).extra ??= []).push(x); drawer = 'meds'; save(); draw();
      toast(`Wrote down ${m.name}${x.t ? ' at ' + hm(x.t) : ''}`, () => { const e = D(d).extra; e.splice(e.indexOf(x), 1); save(); draw(); });
    };
    const same = l.filter(x => x.n === m.name).pop();
    if (same?.at && Date.now() - same.at < 3e5) ask('Write down another?', `${m.name} was written down just now, at ${hm(same.t || clock())}.`, 'Yes, I took another', write);
    else write();
    return 1;
  },
  newmed: () => { medSheet(); return 1; },
  editmed: i => { const m = find('meds', i.split('|')[0]), x = D(here()).meds?.[i]; if (m && !m.ended) medSheet(m, i); else if (x) doseSheet(x, here()); else toast('This medicine was changed or removed later.'); return 1; },
  editextra: i => { doseSheet(D(here()).extra.find(x => x.id === i), here(), ['delextra', i, 'Take this one off']); return 1; },
  delextra: i => { const l = D(here()).extra, x = l.find(y => y.id === i); remove(`Took off ${x.n}`, takeOut(l, x)); return 1; },
  delmed: i => { const m = find('meds', i); m.ended = now; remove(`Removed “${m.name}”`, () => delete m.ended); return 1; },
  water: i => { const d = edit(here()), n = +i; d.water = n === d.water ? n - 1 : n; },
  move: () => { const m = (edit(here()).move ??= {}); m.done = !m.done; },
  kind: i => { const m = (edit(here()).move ??= {}); m.kinds = m.kinds?.includes(i) ? m.kinds.filter(x => x !== i) : [...(m.kinds || []), i]; },
  bible: () => { const b = (edit(here()).bible ??= {}); b.done = !b.done; },
  joy: () => { const d = here(), t = joyOf(d), j = (edit(d).joy ??= {}); j.done = !j.done; j.t = t; },
  swapjoy: () => { const d = here(), h = state.hobbies; let t = joyOf(d), n = 0; const was = t; while (t === was && n++ < h.length) t = h[nextOf('joy') % h.length].t; edit(d).joy = { t }; },
  ownjoy: () => { const d = here(); sheet('What did you do?', '<label>What I did<input id="fname" maxlength="100" required></label>', () => { const t = $('fname').value.trim(); if (t) { edit(d).joy = { t, done: true }; save(); draw(); } }); return 1; },
  list: i => { list = i; },
  day: i => { day = i; }, seeday: () => { $('dayname').scrollIntoView({ block: 'start', behavior: 'smooth' }); return 1; },
  month: i => { const [y, m] = month.split('-').map(Number); month = iso(new Date(y, m - 1 + +i, 1)).slice(0, 7); day = month === now.slice(0, 7) ? now : month + '-01'; },
  nowday: () => { day = now; month = now.slice(0, 7); },
  reveal: i => { play()[i + 'o'] = true; }, another: i => { const g = play(); g[i + 'n'] = nextOf(i); g[i + 'o'] = false; if (i === 's') g.sp = []; if (i === 'w') { g.ws = []; pick = null; } if (i === 'd') { g.sd = {}; cell = null; wrong = false; } },
  letter: i => { const g = play(), s = scramble(); g.sp = [...(g.sp || []), +i]; if (g.sp.length === s.mixed.length) { const w = g.sp.map(x => s.mixed[x]).join(''); if (w === s.word) toast(`${s.word}. You got it!`); else { toast('Not the word I was thinking of. Try again.'); g.sp = []; } } },
  unletter: () => { play().sp.pop(); }, later: () => { state.set.later = plus(now, 7); },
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
  touch: i => {
    $('toast').hidden = true;
    if (!i || (i !== 'water' && drawn() === i && (!LOGS[i] || D(now)[i]?.done))) { drawer = ''; draw(); return 1; }
    if (i === 'water') { const d = edit(now); d.water = (d.water || 0) + 1; toast(`Cup ${d.water}`, () => { d.water--; save(); draw(); }, true); }
    else if (LOGS[i] && !D(now)[i]?.done) { const o = (edit(now)[i] ??= {}); o.done = true; toast(i === 'move' ? 'Exercise done' : 'Bible study done', () => { o.done = false; save(); draw(); }); }
    if (i === 'move' || i === 'bible') open.add('f' + i);
    drawer = i; just = 'touch' + i;
  },
  seal: () => { const d = edit(here()); d.seal = !d.seal; if (d.seal) just = 'seal'; },
  quiet: () => { const d = edit(now); d.quiet = !d.quiet; drawer = null; },
  newperson: () => { personSheet(); return 1; }, editperson: i => { personSheet(find('people', i)); return 1; },
  delperson: i => { const x = find('people', i); remove(`Removed “${x.n}”`, takeOut(state.people, x)); return 1; },
  newrecipe: () => { recipeSheet(); return 1; }, recipe: i => { showRecipe(find('recipes', i)); return 1; }, editrecipe: i => { recipeSheet(find('recipes', i)); return 1; },
  delrecipe: i => { const x = find('recipes', i); remove(`Removed “${x.t}”`, takeOut(state.recipes, x)); return 1; },
  unfinish: i => { const b = find('books', i); b.done = false; b.on = ''; $('sheet').close(); },
  seeded: () => { if (state.set.ded?.trim()) showWords(); else toast('Write the words first.'); return 1; },
  turn: () => { $('words').classList.add('open'); state.set.dedseen = state.set.ded; state.set.dedday = now; save(); setTimeout(() => { $('words').hidden = true; $('words').classList.remove('open'); }, 700); return 1; },
  pages: i => {
    const [id, n] = i.split('|'), b = find('books', id), d = edit(now), was = [b.page, d.read];
    b.page = String((+b.page || 0) + +n); d.read = (d.read || 0) + +n;
    toast(`${n} pages. Now on page ${b.page}.`, () => { [b.page, d.read] = was; save(); draw(); }, true);
  },
  mins: i => { const m = (edit(here()).move ??= {}); m.mins = m.mins === i ? '' : i; },
  book: i => { const b = find('books', i); b.done = !b.done; b.on = b.done ? now : ''; }, newbook: () => { bookSheet(); return 1; }, editbook: i => { bookSheet(find('books', i)); return 1; },
  delbook: i => { const b = find('books', i); remove(`Removed “${b.title}”`, takeOut(state.books, b)); return 1; },
  newhob: () => { hobSheet(); return 1; }, edithob: i => { hobSheet(find('hobbies', i)); return 1; },
  delhob: i => { remove('Removed from your hobbies', takeOut(state.hobbies, find('hobbies', i))); return 1; },
  part: i => {
    const h = state.set.hide, flip = () => { state.set.hide = h.includes(i) ? h.filter(x => x !== i) : [...h, i]; save(); draw(); };
    if (i === 'meds' && shown('meds') && meds(now).length) ask('Hide medicine?', 'It will not show on Today, even when a dose has not been ticked. Your list is kept.', 'Hide it', flip); else flip();
    return 1;
  },
  backup: () => { backup(); return 1; }, restore: () => { restoreSheet(); return 1; },
  copytext: () => { navigator.clipboard.writeText(bookText()).then(() => { state.set.backed = now; save(); draw(); toast('Copied. Paste it into a note to keep it.'); }, () => toast('Copying was not allowed here.')); return 1; },
  shut: () => { closeBook(); return 1; },
  yes: () => { $('sheet').close(); onYes(); return 1; },
  undo: () => { $('toast').hidden = true; undo?.(); return 1; }, close: (i, b) => { if (dirty && b.textContent === 'Cancel') { b.textContent = 'Throw away what I wrote?'; dirty = false; } else $('sheet').close(); return 1; },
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
  if (b.getAttribute('role') === 'checkbox' && a !== 'seal') just = a + i;
  // An action returns 1 when it has already dealt with saving and drawing.
  if (brief && a !== 'undo') { $('toast').hidden = true; brief = false; }
  if (ACT[a](i, b) !== 1) { save(); draw(); }
});
$('sheet').addEventListener('input', e => {
  dirty = true;
  if (e.target.id === 'fmon' && $('fdd') && e.target.value) { const n = lastDay(2024, +e.target.value), v = Math.min(+$('fdd').value, n); $('fdd').innerHTML = Array.from({ length: n }, (_, i) => `<option ${v === i + 1 ? 'selected' : ''}>${i + 1}</option>`).join(''); }
});
$('sheet').addEventListener('submit', e => {
  e.preventDefault();
  const blank = [...$('sheet').querySelectorAll('[required]')].find(x => !x.value.trim());
  if (blank) { blank.value = ''; blank.reportValidity(); return; }
  const f = onSave; $('sheet').dataset.ok = 1; f(); $('sheet').close(); });
// Writing is saved as she types, without redrawing the page under her.
document.addEventListener('input', e => {
  if (e.target.id === 'findrecipe') { const q = e.target.value.trim().toLowerCase(); for (const b of document.querySelectorAll('.box button')) b.hidden = !b.textContent.toLowerCase().includes(q); return; }
  const { s, g } = e.target.dataset;
  if (g) { state.set[g] = g === 'cups' ? +e.target.value : e.target.value; save(); }
  if (!s) return;
  if (brief) { $('toast').hidden = true; brief = false; }
  const [k, f] = s.split('.'), d = edit(here());
  if (f) (d[k] ??= {})[f] = e.target.value; else d[k] = k === 'read' ? parseInt(e.target.value, 10) || 0 : e.target.value;
  if (s === 'bible.ref') e.target.closest('details').querySelector('summary').textContent = e.target.value || 'Write down what I read';
  save();
});
document.addEventListener('toggle', e => { if (e.target.id) e.target.open ? open.add(e.target.id) : open.delete(e.target.id); }, true);
// Turn the page when the date changes, even if the app was left open overnight.
function rollover() {
  const t = today(); if (t === now) return false;
  if (day === now) { day = t; month = t.slice(0, 7); }
  now = t; drawer = null; pick = cell = null; wrong = false; memo = {};
  return true;
}
// Checked when she comes back, when a slip closes, and twice a minute. An open slip is left alone until it closes.
const newDay = () => { if (!document.hidden && !$('sheet').open && rollover()) { draw(true); toast('It is a new day. Yesterday is in the Calendar.'); } };
document.addEventListener('visibilitychange', newDay);
$('sheet').addEventListener('close', newDay);
let hourWas = new Date().getHours();
setInterval(() => { newDay(); const h = new Date().getHours(); if (h !== hourWas && !$('sheet').open && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) { hourWas = h; draw(); } }, 3e4);
addEventListener('storage', e => { if (e.key === KEY && e.newValue) { state = load(); if (!$('sheet').open) draw(); } });

history.scrollRestoration = 'manual';
draw(true);
// The cover opens by itself once a day, or sooner with a tap. Closed by hand, it waits for a tap.
let shut;
function closeBook() {
  const c = $('cover');
  clearTimeout(shut);
  $('covername').textContent = owner() ? `${owner()}'s` : 'My';
  c.classList.remove('open'); c.hidden = false; $('toast').hidden = true;
}
// The words inside the cover: shown once when new, and whenever she opens the book by hand.
function showWords() {
  $('words').innerHTML = `<div><img src="art/cover.jpg" alt=""><p>${esc(state.set.ded)}</p>${state.set.dedby ? `<p class="by">${esc(state.set.dedby)}</p>` : ''}<button class="btn go" data-a="turn">Turn the page</button></div>`;
  $('words').hidden = false;
}
function openBook(byHand) {
  const c = $('cover');
  if (c.hidden || c.classList.contains('open')) return;
  if (state.set.ded?.trim() && ((byHand && state.set.opened === now && state.set.dedday !== now) || state.set.dedseen !== state.set.ded)) showWords();
  c.classList.add('open'); state.set.opened = now; save();
  clearTimeout(shut); shut = setTimeout(() => { c.hidden = true; c.classList.remove('open'); }, 900);
}
$('cover').addEventListener('click', () => openBook(true));
if (state.set.opened !== now) { closeBook(); shut = setTimeout(() => openBook(false), 2200); }
if (!preview()) {
  navigator.storage?.persist?.().catch(() => {});
  navigator.serviceWorker?.register('sw.js').catch(() => {});
}
}
