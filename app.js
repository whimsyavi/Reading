// My Reading Tracker: Home, Library, Book details, Reading progress, Goals,
// plus ideas (highlights and lessons), daily review, Up next, year in review, file backup,
// Standalone phone version: everything is saved on this device (localStorage, covers in IndexedDB) and works offline.
{
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => ymd(new Date());
const parseD = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const addDays = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return ymd(d); };
const LOC = () => ({dmy: 'en-GB', mdy: 'en-US'})[P.dateFmt];
const fmtD = s => { if (!s) return '—'; if (P.dateFmt === 'iso') return String(s).slice(0, 10); return parseD(s).toLocaleDateString(LOC(), {day: 'numeric', month: 'short', year: 'numeric'}); };
const fmtShort = s => P.dateFmt === 'iso' ? String(s).slice(5, 10) : parseD(s).toLocaleDateString(LOC(), {day: 'numeric', month: 'short'});
const fmtTime = hm => { const [h, m] = String(hm || '20:00').split(':').map(Number); const d = new Date(2000, 0, 1, h || 0, m || 0); return d.toLocaleTimeString(P.clock === '24' ? 'en-GB' : P.clock === '12' ? 'en-US' : undefined, {hour: 'numeric', minute: '2-digit'}); };
const newId = p => p + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const num = v => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
const int = v => Math.max(0, Math.round(num(v)));
const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
const fmtMin = m => { m = Math.round(m); if (m < 60) return m + ' min'; const h = Math.floor(m / 60), r = m % 60; return h + ' h' + (r ? ' ' + r + ' min' : ''); };

const STATUS = {reading: 'Currently reading', want: 'Want to read', completed: 'Completed', hold: 'On hold', dropped: 'Dropped'};
const STATUS_ORDER = ['reading', 'want', 'completed', 'hold', 'dropped'];
const FORMATS = ['Physical', 'eBook', 'Audiobook'];
const COLORS = ['#5b2a86', '#d9442a', '#1d6f8a', '#b7791f', '#3d4a5c', '#b83a6b', '#2f6b4f', '#3b3f9e', '#8a4b2a', '#0f766e'];
const DEFAULT_GOALS = {annual: {}, monthly: 2, weeklyPages: 150, dailyPages: 20, dailyMinutes: 30, challenges: []};
const NOTIFY = {daily: true, time: '20:00', goal: true, streak: true, monthly: true, incomplete: true, challenge: true};
const DEFAULT_PROFILE = {name: '', bio: '', photoId: '', genres: '', defaultFormat: 'Physical', dateFmt: 'system', weekStart: 'mon', clock: 'system', theme: 'system', notify: NOTIFY};
const JOURNAL_CATS = {general: 'General thoughts', learning: 'Key learnings', reflection: 'Personal reflections', question: 'Questions and doubts', action: 'Actionable ideas', passage: 'Favourite passages'};
const TOPICS = ['Productivity', 'Psychology', 'Business', 'Finance', 'Leadership', 'Personal development', 'Creativity', 'Philosophy'];
const SUMMARY_PARTS = [['overview', 'Book overview', 'What the book is about, in your words'], ['concepts', 'Main concepts', 'The key ideas and terms'], ['learnings', 'Important learnings', 'Lessons worth keeping'], ['favourites', 'Favourite ideas', 'Ideas you liked most'], ['applications', 'Practical applications', 'Actionable takeaways: what you will do differently'], ['conclusions', 'Personal conclusions', 'Your opinion and where you landed']];
const PRIORITY = {high: 'High', medium: 'Medium', low: 'Low'};
const PURCHASE = {none: 'Not buying', tobuy: 'To buy', ordered: 'Ordered', have: 'Have it'};

const ICON = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  library: '<path d="M4 4h4v16H4zM10 4h4v16h-4zM16.5 4.5l3.6-.9 3.4 15.6-3.6.8z"/>',
  stats: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  notes: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
  profile: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  grid: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
  listv: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  filter: '<path d="M3 5h18M6 12h12M10 19h4"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  play: '<path d="M7 4v16l13-8z"/>',
  pause: '<path d="M7 4h3v16H7zM14 4h3v16h-3z"/>',
  stop: '<path d="M6 6h12v12H6z"/>',
  chev: '<path d="m9 5 7 7-7 7"/>',
  up: '<path d="m6 15 6-6 6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  share: '<path d="M12 3v12M7 8l5-5 5 5M5 14v6h14v-6"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0"/>'
};
const ic = (n, cls = 'i') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"/></svg>';

// ---------- state ----------
let docs = new Map();
let B = [], S = [], G = {...DEFAULT_GOALS}, T = null, byId = new Map(), I = [], Q = [], SUG = null;
let L = [], W = [], J = [], CH = [], SUM = new Map(), K = [], COL = [], P = {...DEFAULT_PROFILE};
let sampleFn = null, canSearch = false, canImages = false, dl = null;
let ready = false, local = false, col = null, assets = null, loadNote = '', uid = '';
const pref = (() => { try { return JSON.parse(localStorage.getItem('mrt-prefs') || '{}'); } catch { return {}; } })();
const savePref = () => { try { localStorage.setItem('mrt-prefs', JSON.stringify(pref)); } catch {} };
if (pref.theme) P = {...P, theme: pref.theme};
const ui = {tab: 'home', book: null, concept: null, coll: null, q: '', status: pref.status || 'all', sort: pref.sort || 'added', layout: pref.layout || 'grid', genre: '', author: '', format: '', nq: '', ntype: 'all', nsec: pref.nsec || 'ideas', jcat: 'all', topic: '', stype: 'all', sbook: '', nbook: '', wf: 'all', hv: 'sessions', hbook: '', histN: 60, statv: pref.statv || 'year', calDay: '', rev: 0, year: '', mood: '', busy: '', sugMsg: ''};

function rebuild() {
  B = []; S = []; G = {...DEFAULT_GOALS}; T = null; I = []; Q = []; SUG = null;
  J = []; CH = []; SUM = new Map(); K = []; COL = []; P = {...DEFAULT_PROFILE, theme: pref.theme || 'system'};
  for (const [id, v] of docs) {
    if (!v) continue;
    if (v.kind === 'book') B.push({...v, id});
    else if (v.kind === 'session') S.push({...v, id});
    else if (v.kind === 'idea') I.push({...v, id});
    else if (v.kind === 'journal') J.push({...v, id});
    else if (v.kind === 'chapter') CH.push({...v, id});
    else if (v.kind === 'summary') SUM.set(v.bookId, {...v, id});
    else if (v.kind === 'concept') K.push({...v, id});
    else if (v.kind === 'collection') COL.push({...v, id});
    else if (id === 'profile') P = {...DEFAULT_PROFILE, ...v, notify: {...NOTIFY, ...(v.notify || {})}};
    else if (id === 'queue') Q = Array.isArray(v.ids) ? v.ids.map(String) : [];
    else if (id === 'suggest') SUG = v;
    else if (id === 'goals') G = {...DEFAULT_GOALS, ...v, annual: {...(v.annual || {})}, challenges: [...(v.challenges || [])]};
    else if (id === 'timer') T = v;
  }
  S.sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt || 0) - (a.createdAt || 0));
  byId = new Map(B.map(b => [b.id, b]));
  L = B.filter(b => !b.wish); W = B.filter(b => b.wish);
  if (T && !byId.has(T.bookId)) T = null;
  Q = [...new Set(Q)].filter(id => byId.has(id) && !byId.get(id).wish);
  I = I.filter(x => byId.has(x.bookId)).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  J = J.filter(x => !x.bookId || byId.has(x.bookId)).sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')) || (b.createdAt || 0) - (a.createdAt || 0));
  CH = CH.filter(x => byId.has(x.bookId)).sort((a, b) => chNum(a) - chNum(b) || (a.createdAt || 0) - (b.createdAt || 0));
  for (const [k] of SUM) if (!byId.has(k)) SUM.delete(k);
  K.sort((a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0));
  COL.sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
  if (P.theme !== pref.theme) { pref.theme = P.theme; savePref(); }
  { const canon = new Map(); for (const g of [...GENRES, ...(Array.isArray(P.genreList) ? P.genreList : [])]) { const t = tidyGenre(g); if (t && !canon.has(gkey(t))) canon.set(gkey(t), t); } for (const b of B) if (b.genre) { const k = gkey(b.genre); if (!canon.has(k)) canon.set(k, tidyGenre(b.genre)); b.genre = canon.get(k); } }
}
const chNum = c => { const m = String(c.chapter || '').match(/\d+/); return m ? +m[0] : 9999; };
const listOf = s => String(s || '').split(',').map(t => t.trim()).filter(Boolean);
function applyTheme() { const r = document.documentElement; if (P.theme === 'light' || P.theme === 'dark') r.dataset.theme = P.theme; else delete r.dataset.theme; }
applyTheme();
const strip = o => { const c = {...o}; delete c.id; return c; };

// ---------- storage ----------
const LS = 'mrt-data-v1';
const lsLoad = () => { try { return JSON.parse(localStorage.getItem(LS) || '{}'); } catch { return {}; } };
const lsSave = () => { try { localStorage.setItem(LS, JSON.stringify(Object.fromEntries(docs))); } catch { toast("This device couldn't save that change."); } };
const queue = {};
const errMsg = e => e && e.code === 'quota_exceeded' ? 'Storage is full, so that change was not saved.' : "That change didn't save. Please try again.";
// offline: a copy of the library on this device, and an outbox of changes that couldn't reach the server yet
const OB = () => 'mrt-outbox-' + uid, MIR = () => 'mrt-mirror-' + uid;
const lsGet = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
let outbox = {}, offlineView = false, flushing = false;
const pendingCount = () => Object.keys(outbox).length;
function saveMirror() { if (uid) lsSet(MIR(), Object.fromEntries(docs)); }
function toOutbox(id, data) { outbox[id] = data; lsSet(OB(), outbox); }
async function flushOutbox() {
  if (flushing || local || !col || !pendingCount()) return;
  flushing = true;
  try {
    for (const [id, data] of Object.entries(outbox)) {
      try { await (data === null ? col.doc(id).delete() : col.doc(id).set(data)); delete outbox[id]; lsSet(OB(), outbox); }
      catch (e) { if (!e || e.code === 'unavailable' || e.code === 'timeout') break; delete outbox[id]; lsSet(OB(), outbox); toast(errMsg(e)); }
    }
  } finally { flushing = false; }
  if (!pendingCount()) render();
}
addEventListener('online', () => { flushOutbox(); render(); });
addEventListener('offline', () => render());
setInterval(() => { if (pendingCount() && navigator.onLine !== false) flushOutbox(); }, 30000);
function write(id, data) {
  if (data === null) docs.delete(id); else docs.set(id, data);
  rebuild(); render();
  if (local) { lsSave(); return Promise.resolve(); }
  saveMirror();
  if (!col || (navigator.onLine === false) || pendingCount()) { toOutbox(id, data); if (navigator.onLine !== false) flushOutbox(); render(); return Promise.resolve(); }
  const run = () => (data === null ? col.doc(id).delete() : col.doc(id).set(data)).catch(e => {
    if (e && e.code === 'unavailable') return new Promise(r => setTimeout(r, 600 + Math.random() * 800)).then(() => data === null ? col.doc(id).delete() : col.doc(id).set(data));
    throw e;
  }).catch(e => {
    if (!e || e.code === 'unavailable' || e.code === 'timeout') { toOutbox(id, data); toast('Saved on this device. It will sync when the connection is back.'); render(); }
    else toast(errMsg(e));
  });
  return (queue[id] = (queue[id] || Promise.resolve()).then(run));
}
const put = (id, data) => write(id, data);
const del = id => write(id, null);


// ---------- this phone's file store (cover and profile photos) ----------
const FILES = new Map();
let idbP = null;
const idbOpen = () => idbP || (idbP = new Promise((res, rej) => { const r = indexedDB.open('mrt-files', 1); r.onupgradeneeded = () => r.result.createObjectStore('files'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }));
const idbTx = (mode, fn) => idbOpen().then(db => new Promise((res, rej) => { const tx = db.transaction('files', mode); fn(tx.objectStore('files')); tx.oncomplete = () => res(); tx.onerror = tx.onabort = () => rej(tx.error || new Error('storage')); }));
const blobToUrl = blob => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = () => rej(r.error); r.readAsDataURL(blob); });
const blobSrc = id => FILES.get(id) || '';
async function loadFiles() {
  if (!window.indexedDB) return;
  try { await idbTx('readonly', st => { const c = st.openCursor(); c.onsuccess = () => { const k = c.result; if (k) { if (typeof k.value === 'string') FILES.set(String(k.key), k.value); k.continue(); } }; }); assets = fileStore; }
  catch { assets = null; }
}
async function saveFileLocal(id, url) { await idbTx('readwrite', st => st.put(url, id)); FILES.set(id, url); }
const fileStore = {
  upload: async blob => { const url = await blobToUrl(blob); const id = newId('f'); try { await saveFileLocal(id, url); } catch { throw new Error('this phone has no room left for photos'); } return {id}; },
  delete: async id => { FILES.delete(id); try { await idbTx('readwrite', st => st.delete(id)); } catch {} }
};
const MIME = {json: 'application/json', csv: 'text/csv', txt: 'text/plain', ics: 'text/calendar'};
// Save a file: the share screen on phones (Save to Files, iCloud Drive, AirDrop), or a normal download.
dl = {save: ({filename, data}) => {
  const type = MIME[filename.split('.').pop()] || 'application/octet-stream';
  const file = new File([data], filename, {type});
  if (navigator.canShare && navigator.share) {
    let ok = false; try { ok = navigator.canShare({files: [file]}); } catch {}
    if (ok) return navigator.share({files: [file], title: filename}).catch(e => { throw (e && e.name === 'AbortError') ? {code: 'declined'} : e; });
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = filename; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  return Promise.resolve();
}};

// ---------- metrics ----------
const pages = b => int(b.pages);
const cur = b => Math.min(int(b.currentPage), pages(b) || Infinity);
const pct = b => b.status === 'completed' ? 100 : pages(b) ? Math.min(100, Math.round(cur(b) / pages(b) * 100)) : 0;
const pagesDone = b => b.status === 'want' ? 0 : b.status === 'completed' ? (pages(b) || cur(b)) : cur(b);
const sessionsOf = id => S.filter(s => s.bookId === id);
const ideasOf = id => I.filter(x => x.bookId === id);
const inRange = (d, a, z) => d >= a && d <= z;
const pagesIn = (a, z) => S.reduce((t, s) => t + (inRange(s.date, a, z) ? int(s.pages) : 0), 0);
const minutesIn = (a, z) => S.reduce((t, s) => t + (inRange(s.date, a, z) ? num(s.minutes) : 0), 0);
const completedIn = (a, z) => B.filter(b => b.status === 'completed' && b.endDate && inRange(b.endDate, a, z));
const year = () => String(new Date().getFullYear());
const monthStart = () => today().slice(0, 8) + '01';
const monthEnd = () => { const d = new Date(); return ymd(new Date(d.getFullYear(), d.getMonth() + 1, 0)); };
const weekStart = () => { const d = new Date(); d.setDate(d.getDate() - (P.weekStart === 'sun' ? d.getDay() : (d.getDay() + 6) % 7)); return ymd(d); };
function longestStreak() {
  const days = [...activeDays()].sort(); let best = 0, run = 0, prev = '', end = '';
  for (const d of days) { run = prev && addDays(prev, 1) === d ? run + 1 : 1; if (run > best) { best = run; end = d; } prev = d; }
  return {n: best, end};
}
const activeDays = () => { const set = new Set(); for (const s of S) if (int(s.pages) > 0 || num(s.minutes) > 0) set.add(s.date); return set; };
function streak() {
  const set = activeDays(); let d = today(), n = 0;
  if (!set.has(d)) d = addDays(d, -1);
  while (set.has(d)) { n++; d = addDays(d, -1); }
  return n;
}
function speed(bookId) { // pages per hour from timed sessions
  const ss = (bookId ? sessionsOf(bookId) : S).filter(s => num(s.minutes) > 0 && int(s.pages) > 0);
  const p = ss.reduce((t, s) => t + int(s.pages), 0), m = ss.reduce((t, s) => t + num(s.minutes), 0);
  return m >= 5 ? p / m * 60 : 0;
}
function finishEstimate(b) {
  if (b.status !== 'reading' || !pages(b)) return '';
  const left = pages(b) - cur(b); if (left <= 0) return '';
  const sp = speed(b.id) || speed();
  const since = addDays(today(), -13);
  const daily = sessionsOf(b.id).filter(s => s.date >= since).reduce((t, s) => t + int(s.pages), 0) / 14;
  const parts = [plural(left, 'page') + ' left'];
  if (sp) parts.push('about ' + fmtMin(left / sp * 60) + ' of reading');
  if (daily >= 1) parts.push('on pace to finish around ' + fmtShort(addDays(today(), Math.ceil(left / daily))));
  return parts.join(', ');
}
const annualTarget = y => int(G.annual[y || year()]);
const lastActivity = id => { const s = sessionsOf(id)[0]; return s ? s.date + String(s.createdAt || 0).padStart(15, '0') : ''; };
const readingNow = () => B.filter(b => b.status === 'reading').sort((a, b) => lastActivity(b.id).localeCompare(lastActivity(a.id)) || (b.updatedAt || 0) - (a.updatedAt || 0));

// ---------- covers ----------
const hash = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
function cover(b, extra = '') {
  const c = COLORS[hash(b.title + b.author) % COLORS.length];
  const src = b.coverId && blobSrc(b.coverId);
  const inner = src ? `<img src="${esc(src)}" alt="" loading="lazy">`
    : `<div class="gen"><b>${esc(b.title || 'Untitled')}</b><span>${esc(b.author || '')}</span></div>`;
  return `<div class="cover" style="--c:${c}" ${extra}>${inner}</div>`;
}

// ---------- rendering ----------
const TABS = [['home', 'Home'], ['library', 'Library'], ['stats', 'Statistics'], ['notes', 'Notes'], ['profile', 'Profile']];
const EXTRA = {goals: 'profile', upnext: 'home', wishlist: 'library', history: 'stats', preferences: 'profile'};
const fromHash = () => { const h = location.hash.slice(1); return TABS.some(t => t[0] === h) || EXTRA[h] ? h : 'home'; };

function render() {
  const tab = ui.tab;
  $('#tabs').innerHTML = TABS.map(([k, l]) => `<a href="#${k}" ${(tab === k || EXTRA[tab] === k) && !ui.book ? 'aria-current="page"' : ''}>${ic(k)}<span>${l}</span></a>`).join('');
  const v = $('#view');
  if (!ready) { v.innerHTML = `<div class="band"><div class="wrap"><h1>My Reading Tracker</h1><p class="mute">${esc(loadNote || 'Opening your library…')}</p></div></div>`; return; }
  if (ui.book && !byId.has(ui.book)) ui.book = null;
  if (ui.concept && !K.some(k => k.id === ui.concept)) ui.concept = null;
  if (ui.coll && !COL.some(c => c.id === ui.coll)) ui.coll = null;
  applyTheme();
  const focusId = document.activeElement && document.activeElement.id, selS = focusId && document.activeElement.selectionStart;
  v.innerHTML = ui.book ? viewBook(byId.get(ui.book)) : ui.concept ? viewConcept(K.find(k => k.id === ui.concept)) : ui.coll ? viewCollection(COL.find(c => c.id === ui.coll)) : (VIEWS[tab] || VIEWS.home)();
  if (focusId && ['q', 'nq', 'wq'].includes(focusId)) { const el = document.getElementById(focusId); if (el) { el.focus({preventScroll: true}); try { el.setSelectionRange(selS, selS); } catch {} } }
  document.querySelectorAll('.calwrap').forEach(e => { e.scrollLeft = e.scrollWidth; });
  if (quRestore) { const qi = document.getElementById('quPage'); if (qi) { qi.value = quRestore; quRestore = ''; } }
  $('#fab').hidden = !!(ui.book || ui.concept || ui.coll) || !(tab === 'home' || tab === 'library');
  renderTimer();
}

function noteLine() {
  const off = !local && navigator.onLine === false, n = pendingCount();
  const sync = off ? `You're offline. ${offlineView ? 'This is the copy of your library saved on this device. ' : ''}Changes you make are kept on this device${n ? ` (${plural(n, 'change')} waiting)` : ''} and sync when you're back online.`
    : n ? `${plural(n, 'change')} saved on this device ${n === 1 ? 'is' : 'are'} waiting to sync.` : '';
  return (loadNote ? `<p class="note">${esc(loadNote)}</p>` : '') + (sync ? `<p class="note" role="status">${esc(sync)}</p>` : '');
}

function viewHome() {
  const y = year(), now = readingNow(), tgt = annualTarget(y), done = completedIn(y + '-01-01', y + '-12-31').length;
  const totalPages = B.reduce((t, b) => t + pagesDone(b), 0), mins = S.reduce((t, s) => t + num(s.minutes), 0), st = streak();
  const lead = now[0];
  const hello = new Date().toLocaleDateString(LOC(), {weekday: 'long', day: 'numeric', month: 'long'});
  let hero;
  if (!L.length) hero = `<div class="empty card" style="margin-top:18px;color:var(--ink)">
      <div class="stack3">${COLORS.slice(0, 7).map((c, i) => `<i style="background:${c};height:${70 + (i * 37) % 50}px"></i>`).join('')}</div>
      <h2>Start your library</h2><p class="mute">Add the book you're reading now, then log a session or start the timer. Everything stays private to you.</p>
      <button class="btn" data-act="addBook" type="button">Add your first book</button></div>`;
  else if (lead) hero = `<div class="hero">${cover(lead)}<div>
      <p class="mute small" style="margin:0">Continue reading</p>
      <h2 style="margin:4px 0 2px">${esc(lead.title)}</h2>
      <p class="mute small" style="margin:0 0 10px">${esc(lead.author || '')}</p>
      <div class="bar"><i style="width:${pct(lead)}%"></i></div>
      <p class="small" style="margin:6px 0 12px">Page ${cur(lead)}${pages(lead) ? ' of ' + pages(lead) + ' · ' + pct(lead) + '%' : ''}</p>
      <div class="row wrapf"><button class="btn sm" type="button" data-act="timerStart" data-id="${lead.id}">${ic('play')}Start timer</button>
      <button class="btn sm ghost" type="button" data-act="open" data-id="${lead.id}">Details</button></div></div></div>
      ${quickUpdate(lead)}`;
  else if (Q.length) { const nx = byId.get(Q[0]); hero = `<div class="card row" style="margin-top:18px;color:var(--ink);gap:14px;align-items:center"><div style="width:64px;font-size:9px">${cover(nx)}</div><div class="grow"><p class="mute small" style="margin:0">Nothing in progress. Up next:</p><h3 style="margin:2px 0 10px">${esc(nx.title)}</h3><button class="btn sm" type="button" data-act="startReading" data-id="${nx.id}">Start reading</button></div></div>`; }
  else hero = `<div class="card" style="margin-top:18px;color:var(--ink)"><h3>Nothing in progress</h3><p class="mute small">Pick a book from your library and choose Start reading.</p><a class="btn sm" href="#library">Open library</a></div>`;

  // daily nudge
  const td = today(), tp = pagesIn(td, td), tm = minutesIn(td, td);
  let nudge = '';
  if (B.length && (G.dailyPages || G.dailyMinutes)) {
    const leftP = Math.max(0, int(G.dailyPages) - tp), leftM = Math.max(0, int(G.dailyMinutes) - tm);
    nudge = (G.dailyPages && leftP === 0) || (G.dailyMinutes && leftM === 0)
      ? `<p class="note" style="margin-top:14px;background:light-dark(#dff3e8,#123224)">You've met today's reading target. Nice work.</p>`
      : `<p class="note" style="margin-top:14px">Today: ${plural(tp, 'page')} and ${fmtMin(tm)} so far. ${[G.dailyPages ? plural(leftP, 'more page') : '', G.dailyMinutes ? fmtMin(leftM) + ' more' : ''].filter(Boolean).join(' or ')} meets your daily target.</p>`;
  }
  // 14-day strip
  const days = []; for (let i = 13; i >= 0; i--) days.push(addDays(td, -i));
  const dayVal = d => S.reduce((t, s) => t + (s.date === d ? int(s.pages) + num(s.minutes) : 0), 0);
  const stripHtml = days.map(d => { const v = dayVal(d); const l = v === 0 ? '' : v < 15 ? 'l1' : v < 45 ? 'l2' : 'l3'; return `<div class="${l} ${d === td ? 'today' : ''}" title="${fmtShort(d)}"></div>`; }).join('');

  const recent = S.slice(0, 5).map(s => { const b = byId.get(s.bookId); return b ? `<button class="item" type="button" data-act="open" data-id="${b.id}">${cover(b)}<div class="grow"><div class="t">${esc(b.title)}</div><div class="s">${fmtShort(s.date)} · ${s.source === 'update' ? 'Moved to page ' + int(s.endPage) : plural(int(s.pages), 'page') + (num(s.minutes) ? ' in ' + fmtMin(s.minutes) : '')}</div></div></button>` : ''; }).join('');
  const finished = B.filter(b => b.status === 'completed').sort((a, b) => (b.endDate || '').localeCompare(a.endDate || '')).slice(0, 4);

  return `<div class="band"><div class="wrap">
    <p class="mute small" style="margin:0">${esc(hello)}${P.name ? ' · Hi, ' + esc(P.name.split(' ')[0]) : ''}</p><h1>My Reading Tracker</h1>${hero}${nudge && `<div style="color:var(--ink)">${nudge}</div>`}
  </div></div>
  <div class="wrap">${noteLine()}${remindersHtml()}
    ${B.length ? `<div class="sec quick" role="group" aria-label="Quick actions">
      <button class="qa" type="button" data-act="quickSession">${ic('play')}<span>Log reading</span></button>
      <button class="qa" type="button" data-act="journal">${ic('edit')}<span>Journal</span></button>
      <button class="qa" type="button" data-act="idea">${ic('notes')}<span>Highlight</span></button>
      <button class="qa" type="button" data-act="addBook">${ic('plus')}<span>Add a book</span></button></div>` : ''}
    <div class="sec"><div class="tiles">
      <div class="tile"><b>${L.length}</b><span>Books in library</span></div>
      <div class="tile"><b>${L.filter(b => b.status === 'reading').length}</b><span>Reading now</span></div>
      <div class="tile"><b>${L.filter(b => b.status === 'completed').length}</b><span>Completed</span></div>
      <a class="tile" href="#wishlist" style="text-decoration:none;color:inherit"><b>${W.length}</b><span>In wishlist</span></a>
      <div class="tile"><b>${totalPages.toLocaleString()}</b><span>Pages read</span></div>
      <div class="tile"><b>${(mins / 60).toFixed(mins && mins < 600 ? 1 : 0)}</b><span>Hours reading</span></div>
      <div class="tile"><b>${st}</b><span>Day streak</span></div>
      <div class="tile"><b>${Math.round(speed()) || '—'}</b><span>Pages an hour</span></div>
    </div></div>
    <div class="sec"><div class="card"><div class="row between"><h3>${y} reading goal</h3><a class="link" href="#goals">${tgt ? 'All goals' : 'Set a goal'}</a></div>
      <div class="row" style="gap:16px;margin-top:6px"><div class="ring" style="--p:${tgt ? Math.min(100, done / tgt * 100) : 0}"><div><div><b>${done}</b><br><span>${tgt ? 'of ' + tgt + ' books' : done === 1 ? 'book' : 'books'}</span></div></div></div>
      <div class="grow small">${tgt ? (done >= tgt ? 'Goal reached. Every book from here is a bonus.' : `${plural(tgt - done, 'book')} to go. ${paceLine(done, tgt)}`) : 'Set how many books you want to finish this year and your progress shows here.'}</div></div>
      <p class="small mute" style="margin:16px 0 6px">Last 14 days</p><div class="strip">${stripHtml}</div>
    </div></div>
    ${I.length || K.length ? `<div class="sec">${reviewCard()}</div>` : B.length ? `<div class="sec"><div class="card"><h3>Daily idea review</h3><p class="small mute" style="margin:6px 0 10px">Save a highlight or a lesson from a book, and one comes back here each day so it sticks.</p><button class="btn sm ghost" type="button" data-act="idea">Save your first idea</button></div></div>` : ''}
    ${Q.length ? `<div class="sec"><div class="row between"><h2>Up next</h2><a class="link" href="#upnext">Manage</a></div><div class="carousel">${Q.slice(0, 8).map((id, i) => upMini(byId.get(id), i)).join('')}</div></div>` : ''}
    ${now.length > 1 ? `<div class="sec"><div class="row between"><h2>Currently reading</h2><span class="mute small">${now.length} books</span></div><div class="carousel">${now.map(miniCard).join('')}</div></div>` : ''}
    ${recent ? `<div class="sec"><div class="row between"><h2>Recent activity</h2><a class="link" href="#history">Reading history</a></div><div class="list">${recent}</div></div>` : ''}
    ${finished.length ? `<div class="sec"><div class="row between"><h2>Recently completed</h2><button class="link" type="button" data-act="libFilter" data-v="completed">See all</button></div><div class="carousel">${finished.map(miniCard).join('')}</div></div>` : ''}
  </div>`;
}
function paceLine(done, tgt) {
  const d = new Date(), start = new Date(d.getFullYear(), 0, 1), end = new Date(d.getFullYear() + 1, 0, 1);
  const expected = tgt * (d - start) / (end - start);
  const diff = done - expected;
  return diff >= 0.5 ? `You're ${diff >= 1.5 ? Math.floor(diff) + ' books' : 'a little'} ahead of pace.` : diff <= -0.5 ? `You're ${-diff >= 1.5 ? Math.ceil(-diff) + ' books' : 'a little'} behind pace.` : "You're right on pace.";
}
function miniCard(b) {
  return `<button class="mini" type="button" data-act="open" data-id="${b.id}">${cover(b)}<div class="t">${esc(b.title)}</div>${b.status === 'reading' ? `<div class="bar"><i style="width:${pct(b)}%"></i></div>` : b.rating ? `<div class="small mute">${'★'.repeat(int(b.rating))}</div>` : ''}</button>`;
}


function quickUpdate(b) {
  const c = cur(b), steps = [5, 10, 20].filter(n => !pages(b) || c + n <= pages(b));
  return `<form class="qu" data-id="${b.id}" autocomplete="off"><label for="quPage">Where did you stop?</label>
    <div class="row"><input id="quPage" name="page" type="number" inputmode="numeric" min="0" ${pages(b) ? `max="${pages(b)}"` : ''} value="${c || ''}" placeholder="Page" aria-label="Page you stopped on">
    <button class="btn sm" type="submit">Save page</button></div>
    ${steps.length ? `<div class="row wrapf" style="gap:6px;margin-top:8px">${steps.map(n => `<button class="chip sm" type="button" data-act="quStep" data-n="${n}">+${n}</button>`).join('')}</div>` : ''}
    <p class="small" id="quMsg" role="status" style="margin:6px 0 0"></p></form>`;
}
const IDEA_TYPES = {highlight: 'Highlight', quote: 'Quote', lesson: 'Lesson', note: 'Note'};
function dailyIdea() {
  const pool = [...I, ...K].sort((a, b) => String(a.id).localeCompare(String(b.id)));
  if (!pool.length) return null;
  return pool[(hash(today()) + ui.rev) % pool.length];
}
function reviewCard() {
  const x = dailyIdea(); if (!x) return '';
  if (x.kind === 'concept') return `<div class="card review"><div class="row between"><h3>Today's idea to revisit</h3><span class="pill">Learning${x.topic ? ' · ' + esc(x.topic) : ''}</span></div>
    <blockquote class="prose" style="font-size:17px"><b>${esc(x.title)}</b>${x.text ? '<br><span style="font:400 16px/1.5 var(--sans)">' + esc(x.text.length > 320 ? x.text.slice(0, 320) + '…' : x.text) + '</span>' : ''}</blockquote>
    <div class="row wrapf" style="margin-top:12px;gap:8px"><button class="btn sm ghost" type="button" data-act="openConcept" data-id="${x.id}">Open</button>
      <button class="btn sm ghost" type="button" data-act="revisit" data-id="${x.id}">Revisited</button>
      ${I.length + K.length > 1 ? `<button class="btn sm ghost" type="button" data-act="nextIdea">Show another</button>` : ''}</div></div>`;
  const b = byId.get(x.bookId);
  return `<div class="card review"><div class="row between"><h3>Today's idea to revisit</h3><span class="pill">${esc(IDEA_TYPES[x.type] || 'Note')}</span></div>
    <blockquote class="prose">${esc(x.text)}</blockquote>
    ${x.thoughts ? `<p class="small prose" style="margin:0 0 8px"><b>Your thoughts:</b> ${esc(x.thoughts)}</p>` : ''}
    <p class="small mute" style="margin:0">${esc(b ? b.title : '')}${b && b.author ? ' · ' + esc(b.author) : ''}${ideaRef(x)}</p>
    <div class="row wrapf" style="margin-top:12px;gap:8px">
      <button class="btn sm ghost" type="button" data-act="ideaFav" data-id="${x.id}" aria-pressed="${!!x.fav}">${x.fav ? '★ Favourite' : '☆ Favourite'}</button>
      ${I.length + K.length > 1 ? `<button class="btn sm ghost" type="button" data-act="nextIdea">Show another</button>` : ''}
      <button class="btn sm ghost" type="button" data-act="shareIdea" data-id="${x.id}">${ic('share')}Copy</button></div></div>`;
}
const ideaRef = x => (x.chapter ? ' · ' + esc(x.chapter) : '') + (x.page ? ' · page ' + esc(x.page) : '') + (x.topic ? ' · ' + esc(x.topic) : '') + listOf(x.tag).map(t => ' · #' + esc(t)).join('');
function ideaRow(x, showBook = true) {
  const b = byId.get(x.bookId);
  const ref = ideaRef(x);
  return `<div class="idea"><div class="row between" style="align-items:flex-start"><span class="pill">${esc(IDEA_TYPES[x.type] || 'Note')}</span>
      <div class="row" style="gap:4px"><button class="iconbtn sm ${x.fav ? 'on' : ''}" type="button" data-act="ideaFav" data-id="${x.id}" aria-label="${x.fav ? 'Remove from favourites' : 'Mark as favourite'}" aria-pressed="${!!x.fav}">${x.fav ? '★' : '☆'}</button>
      <button class="iconbtn sm" type="button" data-act="shareIdea" data-id="${x.id}" aria-label="Share or copy">${ic('share')}</button>
      <button class="iconbtn sm" type="button" data-act="idea" data-iid="${x.id}" aria-label="Edit">${ic('edit')}</button></div></div>
    <p class="prose" style="margin:8px 0 6px">${esc(x.text)}</p>
    ${x.thoughts ? `<p class="small prose mute" style="margin:0 0 6px"><b>Your interpretation:</b> ${esc(x.thoughts)}</p>` : ''}
    <p class="small mute" style="margin:0">${showBook && b ? `<button class="link inline" type="button" data-act="open" data-id="${b.id}">${esc(b.title)}</button>` : ''}${showBook ? ref : ref.replace(/^ · /, '')}</p></div>`;
}
function upMini(b, i) {
  return `<button class="mini" type="button" data-act="open" data-id="${b.id}"><div style="position:relative">${cover(b)}<span class="qn">${i + 1}</span></div><div class="t">${esc(b.title)}</div><div class="small mute" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(b.author || '')}</div></button>`;
}

// ----- library -----
function filtered() {
  const q = ui.q.trim().toLowerCase();
  let list = L.filter(b => (ui.status === 'all' || b.status === ui.status)
    && (!q || (b.title || '').toLowerCase().includes(q) || (b.author || '').toLowerCase().includes(q))
    && (!ui.genre || b.genre === ui.genre) && (!ui.author || b.author === ui.author) && (!ui.format || b.format === ui.format));
  const by = {title: (a, b) => (a.title || '').localeCompare(b.title || ''), author: (a, b) => (a.author || '').localeCompare(b.author || '') || (a.title || '').localeCompare(b.title || ''),
    added: (a, b) => (b.addedAt || 0) - (a.addedAt || 0), rating: (a, b) => int(b.rating) - int(a.rating) || (a.title || '').localeCompare(b.title || ''), progress: (a, b) => pct(b) - pct(a)};
  return list.sort(by[ui.sort] || by.added);
}
function viewLibrary() {
  const counts = {all: L.length}; for (const k of STATUS_ORDER) counts[k] = L.filter(b => b.status === k).length;
  const nf = [ui.genre, ui.author, ui.format].filter(Boolean).length;
  return `<div class="band"><div class="wrap"><div class="row between wrapf"><h1>My Library</h1><div class="row wrapf" style="gap:8px"><a class="btn sm ghost" href="#upnext">Up next${Q.length ? ' (' + Q.length + ')' : ''}</a><a class="btn sm ghost" href="#wishlist">Wishlist${W.length ? ' (' + W.length + ')' : ''}</a></div></div>
    <div class="search" style="margin-top:14px">${ic('search')}<input id="q" type="search" placeholder="Search by title or author" value="${esc(ui.q)}" autocomplete="off" aria-label="Search by title or author"></div></div></div>
  <div class="wrap">${noteLine()}
    <div class="chips" role="group" aria-label="Status">${['all', ...STATUS_ORDER].map(k => `<button class="chip" type="button" data-act="libFilter" data-v="${k}" aria-pressed="${ui.status === k}">${k === 'all' ? 'All books' : STATUS[k]}<small>${counts[k]}</small></button>`).join('')}</div>
    <div class="toolbar"><select id="sort" aria-label="Sort books">${[['added', 'Recently added'], ['title', 'Title'], ['author', 'Author'], ['rating', 'Rating'], ['progress', 'Progress']].map(([k, l]) => `<option value="${k}" ${ui.sort === k ? 'selected' : ''}>Sort: ${l}</option>`).join('')}</select>
      <button class="btn sm line" type="button" data-act="filters">${ic('filter')}Filter${nf ? ' (' + nf + ')' : ''}</button>
      <div class="seg" role="group" aria-label="Layout"><button type="button" data-act="layout" data-v="grid" aria-pressed="${ui.layout === 'grid'}" aria-label="Grid view">${ic('grid')}</button><button type="button" data-act="layout" data-v="list" aria-pressed="${ui.layout === 'list'}" aria-label="List view">${ic('listv')}</button></div></div>
    <div id="libRes">${libResults()}</div>
  </div>`;
}
function libResults() {
  const list = filtered();
  const body = !L.length ? `<div class="empty"><h2>Your shelves are empty</h2><p class="mute">Add books you own, are reading or want to read.</p><button class="btn" type="button" data-act="addBook">Add a book</button></div>`
    : !list.length ? `<div class="empty"><h3>No books match</h3><p class="mute">Try another search or clear the filters.</p><button class="btn ghost" type="button" data-act="clearFilters">Clear filters</button></div>`
    : ui.layout === 'grid' ? `<div class="grid">${list.map(b => `<button class="mini" type="button" data-act="open" data-id="${b.id}">${cover(b)}<div class="t">${esc(b.title)}</div><div class="small mute" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(b.author || '')}</div>${b.status === 'reading' ? `<div class="bar"><i style="width:${pct(b)}%"></i></div>` : ''}</button>`).join('')}</div>`
    : `<div class="list">${list.map(b => `<button class="item" type="button" data-act="open" data-id="${b.id}">${cover(b)}<div class="grow"><div class="t">${esc(b.title)}</div><div class="s">${esc(b.author || 'Unknown author')}${b.format ? ' · ' + esc(b.format) : ''}</div>
        <div class="row" style="margin-top:6px"><span class="pill ${b.status}">${STATUS[b.status]}</span>${b.status === 'reading' ? `<span class="small mute">${pct(b)}%</span>` : b.rating ? `<span class="small" style="color:#f2a516">${'★'.repeat(int(b.rating))}</span>` : ''}</div></div></button>`).join('')}</div>`;
  return `<p class="small mute" style="margin:0 0 12px">${plural(list.length, 'book')}</p>${body}`;
}

// ----- book details -----
function viewBook(b) {
  const ss = sessionsOf(b.id), mins = ss.reduce((t, s) => t + num(s.minutes), 0), sp = speed(b.id), est = finishEstimate(b);
  const st = b.status;
  if (b.wish) return viewWishBook(b);
  const actions = st === 'reading'
    ? `<button class="btn" type="button" data-act="timerStart" data-id="${b.id}">${ic('play')}Start timer</button>
       <button class="btn ghost" type="button" data-act="pageUpdate" data-id="${b.id}">Update page</button>
       <button class="btn ghost" type="button" data-act="session" data-id="${b.id}">Log a session</button>
       <button class="btn ghost" type="button" data-act="complete" data-id="${b.id}">Mark completed</button>`
    : st === 'completed'
    ? `<button class="btn ghost" type="button" data-act="review" data-id="${b.id}">${b.review ? 'Edit review' : 'Write a review'}</button>
       <button class="btn ghost" type="button" data-act="reread" data-id="${b.id}">Read again</button>
       <button class="btn ghost" type="button" data-act="summary" data-id="${b.id}">${SUM.has(b.id) ? 'Edit summary' : 'Write a summary'}</button>
       <button class="btn ghost" type="button" data-act="shareBook" data-id="${b.id}">${ic('share')}Copy to share</button>`
    : `<button class="btn" type="button" data-act="startReading" data-id="${b.id}">${st === 'want' ? 'Start reading' : 'Resume reading'}</button>
       <button class="btn ghost" type="button" data-act="queueToggle" data-id="${b.id}">${Q.includes(b.id) ? `In Up next (#${Q.indexOf(b.id) + 1})` : 'Add to Up next'}</button>
       <button class="btn ghost" type="button" data-act="session" data-id="${b.id}">Log a session</button>`;
  const facts = [['Total pages', pages(b) || '—'], ['Current page', b.status === 'want' ? '—' : cur(b)], ['Started', fmtD(b.startDate)], ['Completed', fmtD(b.endDate)],
    ['Time read', mins ? fmtMin(mins) : '—'], ['Reading speed', sp ? Math.round(sp) + ' pages/hour' : '—'], ['Format', b.format || '—'], ['Language', b.language || '—'],
    ['Category', b.category || '—'], ['Publisher', b.publisher || '—'], ['Published', b.year || '—'], ['ISBN', b.isbn || '—'], ['Purchased', fmtD(b.purchaseDate)], ['Price', b.price || '—'], ...(b.recommendedBy ? [['Recommended by', b.recommendedBy]] : [])];
  return `<div class="band"><div class="wrap">
    <div class="row between"><button class="iconbtn" type="button" data-act="back" aria-label="Back">${ic('back')}</button><button class="iconbtn" type="button" data-act="editBook" data-id="${b.id}" aria-label="Edit book">${ic('edit')}</button></div>
    <div class="dhero">${cover(b)}<div>
      <span class="pill ${st}" style="background:rgba(255,255,255,.16);color:#fff">${STATUS[st]}</span>
      <h1 style="font-size:28px;margin:10px 0 4px;overflow-wrap:anywhere">${esc(b.title)}</h1>
      <p class="mute" style="margin:0">${esc(b.author || 'Unknown author')}${b.genre ? ' · ' + esc(b.genre) : ''}</p>
      ${st !== 'want' ? `<div class="bar" style="margin-top:14px"><i style="width:${pct(b)}%"></i></div><p class="small" style="margin:6px 0 0">${pct(b)}% · page ${cur(b)}${pages(b) ? ' of ' + pages(b) : ''}</p>` : ''}
      ${est ? `<p class="small mute" style="margin:6px 0 0">${esc(est)}</p>` : ''}
    </div></div>
    <div class="actions">${actions}</div>
  </div></div>
  <div class="wrap">${noteLine()}
    <div class="sec"><label class="fld" style="margin:0"><span>Reading status</span><select id="statusSel" data-id="${b.id}">${STATUS_ORDER.map(k => `<option value="${k}" ${k === st ? 'selected' : ''}>${STATUS[k]}</option>`).join('')}</select></label></div>
    <div class="sec"><div class="row between"><h3>Your rating</h3>${b.rating ? `<button class="link" type="button" data-act="rate" data-id="${b.id}" data-v="0">Clear</button>` : ''}</div>
      <div class="stars" role="group" aria-label="Rating">${[1, 2, 3, 4, 5].map(n => `<button type="button" class="${n <= int(b.rating) ? 'on' : ''}" data-act="rate" data-id="${b.id}" data-v="${n}" aria-label="${n} star${n > 1 ? 's' : ''}">${STAR}</button>`).join('')}</div>
      ${b.review ? `<div class="note prose" style="margin-top:10px">${esc(b.review)}</div>` : ''}
      ${st !== 'completed' ? `<button class="link" type="button" data-act="review" data-id="${b.id}">${b.review ? 'Edit review' : 'Write a review'}</button>` : ''}</div>
    ${b.whyRead ? `<div class="sec"><h3 style="margin-bottom:8px">Why you saved it</h3><p class="note prose" style="margin:0">${esc(b.whyRead)}</p></div>` : ''}
    ${b.description ? `<div class="sec"><h3 style="margin-bottom:8px">About this book</h3><p class="prose" style="margin:0">${esc(b.description)}</p></div>` : ''}
    <div class="sec"><h3 style="margin-bottom:10px">Details</h3><div class="facts">${facts.map(([k, v]) => `<div><span>${k}</span><b>${esc(v)}</b></div>`).join('')}</div></div>
    <div class="sec"><div class="row between"><h3>Reading history</h3><button class="link" type="button" data-act="session" data-id="${b.id}">Add session</button></div>
      ${ss.length ? `<div>${ss.map(s => `<div class="sess"><div><b>${fmtD(s.date)}</b><div class="small mute">${s.source === 'update' ? `Page updated ${int(s.startPage)} → ${int(s.endPage)}` : `Pages ${int(s.startPage)}–${int(s.endPage)} · ${plural(int(s.pages), 'page')}${num(s.minutes) ? ' · ' + fmtMin(s.minutes) : ''}`}</div></div>
        <button class="btn sm line" type="button" data-act="editSession" data-id="${s.id}">Edit</button>${s.notes ? `<div class="n prose">${esc(s.notes)}</div>` : ''}</div>`).join('')}</div>` : `<p class="mute small">No sessions yet. Start the timer or log one by hand, and they'll appear here.</p>`}</div>
    <div class="sec"><div class="row between"><h3>Highlights and quotes</h3><div class="row" style="gap:14px">${ideasOf(b.id).length > 1 ? `<button class="link" type="button" data-act="notesFor" data-id="${b.id}">Search them</button>` : ''}<button class="link" type="button" data-act="idea" data-id="${b.id}">Add</button></div></div>
      ${ideasOf(b.id).length ? ideasOf(b.id).map(x => ideaRow(x, false)).join('') : `<p class="mute small">Save passages, quotes and lessons from this book. They come back in your daily review on Home.</p>`}</div>
    ${bookNotesHtml(b)}
    <div class="sec"><div class="row between"><h3>Journal</h3><button class="link" type="button" data-act="journal" data-id="${b.id}">New entry</button></div>
      ${J.filter(j => j.bookId === b.id).length ? J.filter(j => j.bookId === b.id).map(j => journalRow(j, false)).join('') : `<p class="mute small">Write down observations, questions and lessons as you read.</p>`}</div>
    ${K.filter(k => (k.books || []).includes(b.id)).length ? `<div class="sec"><h3 style="margin-bottom:6px">In your knowledge base</h3><div class="list">${K.filter(k => (k.books || []).includes(b.id)).map(conceptRow).join('')}</div></div>` : ''}
    <div class="sec" style="margin-bottom:24px"><button class="btn danger full" type="button" data-act="deleteBook" data-id="${b.id}">Delete this book</button></div>
  </div>`;
}
function bookNotesHtml(b) {
  const sm = SUM.get(b.id), chs = CH.filter(c => c.bookId === b.id);
  const filled = sm ? SUMMARY_PARTS.filter(([k]) => sm[k]) : [];
  return `<div class="sec" id="bnotes"><div class="row between"><h3>Summary</h3><button class="link" type="button" data-act="summary" data-id="${b.id}">${filled.length ? 'Edit' : 'Write one'}</button></div>
      ${filled.length ? `<div class="card" style="padding:4px 16px">${filled.map(([k, l]) => `<div class="idea"><b class="small">${l}</b><p class="prose small" style="margin:4px 0 0">${esc(sm[k])}</p></div>`).join('')}</div>`
        : `<p class="mute small">Use the six-part structure: overview, main concepts, important learnings, favourite ideas, practical applications and your conclusions.</p>`}</div>
    <div class="sec"><div class="row between"><h3>Chapter notes</h3><button class="link" type="button" data-act="chapter" data-id="${b.id}">Add chapter</button></div>
      ${chs.length ? chs.map(chapterRow).join('') : `<p class="mute small">Keep notes chapter by chapter, with a takeaway for each.</p>`}</div>`;
}
function chapterRow(c) {
  return `<div class="idea"><div class="row between" style="align-items:flex-start"><b>${esc(c.chapter || 'Chapter')}</b><button class="iconbtn sm" type="button" data-act="chapter" data-cid="${c.id}" aria-label="Edit chapter note">${ic('edit')}</button></div>
    ${c.text ? `<p class="prose small" style="margin:6px 0 0">${esc(c.text)}</p>` : ''}${c.takeaway ? `<p class="small prose" style="margin:6px 0 0"><b>Takeaway:</b> ${esc(c.takeaway)}</p>` : ''}</div>`;
}

// ----- goals -----
function viewGoals() {
  const y = year(), tgt = annualTarget(y), done = completedIn(y + '-01-01', y + '-12-31');
  const mDone = completedIn(monthStart(), monthEnd()).length, ws = weekStart(), td = today();
  const wPages = pagesIn(ws, td), dPages = pagesIn(td, td), dMin = minutesIn(td, td);
  const line = (label, have, want, unit) => { const p = want ? Math.min(100, Math.round(have / want * 100)) : 0; return `<div><div class="row between"><b>${label}</b><span class="small ${want && have >= want ? '' : 'mute'}">${want ? `${have.toLocaleString()} of ${want.toLocaleString()} ${unit} · ${p}%` : 'Not set'}</span></div><div class="bar" style="margin-top:6px"><i style="width:${p}%"></i></div></div>`; };
  // monthly history (last 12 months)
  const months = []; const d = new Date(); d.setDate(1);
  for (let i = 11; i >= 0; i--) { const m = new Date(d.getFullYear(), d.getMonth() - i, 1); const a = ymd(m), z = ymd(new Date(m.getFullYear(), m.getMonth() + 1, 0)); months.push({label: m.toLocaleDateString(undefined, {month: 'narrow'}), n: completedIn(a, z).length}); }
  const maxM = Math.max(1, int(G.monthly), ...months.map(m => m.n));
  const years = [...new Set([...B.filter(b => b.status === 'completed' && b.endDate).map(b => b.endDate.slice(0, 4)), ...Object.keys(G.annual)])].filter(v => v < y).sort().reverse();
  // milestones
  const sorted = B.filter(b => b.status === 'completed' && b.endDate).sort((a, b) => a.endDate.localeCompare(b.endDate));
  const yearSorted = done.slice().sort((a, b) => a.endDate.localeCompare(b.endDate));
  const miles = [];
  if (tgt) for (const p of [25, 50, 75, 100]) { const k = Math.max(1, Math.ceil(tgt * p / 100)); const hit = yearSorted[k - 1]; miles.push({t: `${p}% of your ${y} goal`, s: hit ? 'Reached ' + fmtD(hit.endDate) + ' with ' + hit.title : `${plural(k - yearSorted.length, 'book')} to go`, done: !!hit, b: p + '%'}); }
  for (const k of [1, 5, 10, 25, 50, 100]) { const hit = sorted[k - 1]; miles.push({t: k === 1 ? 'First book completed' : k + ' books completed', s: hit ? 'Reached ' + fmtD(hit.endDate) + ' with ' + hit.title : plural(k - sorted.length, 'book') + ' to go', done: !!hit, b: k}); if (!hit) break; }
  const totalPages = B.reduce((t, b) => t + pagesDone(b), 0);
  for (const k of [1000, 5000, 10000, 25000]) { miles.push({t: k.toLocaleString() + ' pages read', s: totalPages >= k ? 'Reached' : (k - totalPages).toLocaleString() + ' pages to go', done: totalPages >= k, b: k >= 1000 ? k / 1000 + 'k' : k}); if (totalPages < k) break; }

  return `<div class="band"><div class="wrap"><div class="row between"><button class="iconbtn" type="button" data-act="back" aria-label="Back">${ic('back')}</button><button class="btn sm ghost" type="button" data-act="goalsEdit">Edit goals</button></div>
    <h1 style="margin-top:14px">Reading goals</h1>
    <div class="row" style="gap:18px;margin-top:16px"><div class="ring" style="--p:${tgt ? Math.min(100, done.length / tgt * 100) : 0}"><div><div><b>${done.length}</b><br><span>${tgt ? 'of ' + tgt : 'books'}</span></div></div></div>
    <div><h3>${y} goal</h3><p class="mute small" style="margin:4px 0 0">${tgt ? (done.length >= tgt ? 'Reached. Well done.' : paceLine(done.length, tgt)) : 'No yearly goal set yet.'}</p></div></div>
  </div></div>
  <div class="wrap">${noteLine()}
    <div class="sec card gl">
      ${line(`Books in ${new Date().toLocaleDateString(undefined, {month: 'long'})}`, mDone, int(G.monthly), 'books')}
      ${line('Pages this week', wPages, int(G.weeklyPages), 'pages')}
      ${line('Pages today', dPages, int(G.dailyPages), 'pages')}
      ${line('Minutes today', Math.round(dMin), int(G.dailyMinutes), 'minutes')}
    </div>
    <div class="sec"><div class="row between"><h2>Challenges</h2><button class="link" type="button" data-act="challenge">New challenge</button></div>
      ${G.challenges.length ? `<div class="card gl">${G.challenges.map(c => { const have = chProgress(c), p = Math.min(100, Math.round(have / Math.max(1, int(c.target)) * 100)); return `<div><div class="row between"><b>${esc(c.name)}</b><button class="link" type="button" data-act="challenge" data-id="${esc(c.id)}">Edit</button></div><div class="small mute">${fmtD(c.start)} to ${fmtD(c.end)} · ${Math.round(have).toLocaleString()} of ${int(c.target).toLocaleString()} ${esc(c.metric)} · ${p}%${p >= 100 ? ' · done' : c.end < today() ? ' · ended' : ''}</div><div class="bar" style="margin-top:6px"><i style="width:${p}%"></i></div></div>`; }).join('')}</div>`
        : `<p class="mute small">Make your own, like 10 books by summer, 3,000 pages in a quarter or 20 hours in January.</p>`}</div>
    <div class="sec"><h2 style="margin-bottom:12px">Books completed by month</h2><div class="card"><div class="months">${months.map(m => `<div><span>${m.n || ''}</span><i class="${G.monthly && m.n >= G.monthly ? 'hit' : ''}" style="height:${m.n / maxM * 80}%"></i><span>${m.label}</span></div>`).join('')}</div>
      <p class="small mute" style="margin:10px 0 0">${G.monthly ? `Coral months met your target of ${plural(int(G.monthly), 'book')}.` : 'Set a monthly target to see which months met it.'}</p></div></div>
    ${years.length ? `<div class="sec"><h2 style="margin-bottom:8px">Past years</h2><div class="list">${years.map(yy => { const n = completedIn(yy + '-01-01', yy + '-12-31').length, t = int(G.annual[yy]); return `<div class="item"><div class="grow"><div class="t">${yy}</div><div class="s">${plural(n, 'book')} completed${t ? ' of ' + t + (n >= t ? ', goal met' : '') : ''}</div></div></div>`; }).join('')}</div></div>` : ''}
    <div class="sec" style="margin-bottom:24px"><h2 style="margin-bottom:8px">Milestones</h2><div>${miles.map(m => `<div class="mile ${m.done ? 'done' : ''}"><div class="dot">${esc(m.b)}</div><div class="grow"><div style="font-weight:600">${esc(m.t)}</div><div class="small mute">${esc(m.s)}</div></div>${m.done ? `<button class="iconbtn sm" type="button" data-act="shareMile" data-v="${esc('Reading milestone: ' + m.t + '. ' + m.s + '.')}" aria-label="Share this milestone">${ic('share')}</button>` : ''}</div>`).join('')}</div></div>
  </div>`;
}
function chProgress(c) {
  if (c.metric === 'books') return completedIn(c.start, c.end).length;
  if (c.metric === 'pages') return pagesIn(c.start, c.end);
  if (c.metric === 'hours') return minutesIn(c.start, c.end) / 60;
  return minutesIn(c.start, c.end);
}

// ----- statistics: year in review -----
function yearsWithData() {
  const ys = new Set([year()]);
  for (const s of S) if (s.date) ys.add(s.date.slice(0, 4));
  for (const b of B) { if (b.endDate) ys.add(b.endDate.slice(0, 4)); if (b.startDate) ys.add(b.startDate.slice(0, 4)); }
  return [...ys].filter(y => /^\d{4}$/.test(y)).sort().reverse();
}
function yearReview(y) {
  const a = y + '-01-01', z = y + '-12-31';
  const done = completedIn(a, z);
  const sessBooks = new Set(S.filter(s => inRange(s.date, a, z)).map(s => s.bookId));
  const touched = B.filter(b => sessBooks.has(b.id) || done.includes(b));
  let pg = pagesIn(a, z);
  for (const b of done) if (!sessionsOf(b.id).length) pg += pages(b);
  const mins = minutesIn(a, z);
  const days = new Set(S.filter(s => inRange(s.date, a, z) && (int(s.pages) > 0 || num(s.minutes) > 0)).map(s => s.date)).size;
  const gc = {}; for (const b of (done.length ? done : touched)) { const g = (b.genre || '').trim(); if (g) gc[g] = (gc[g] || 0) + 1; }
  const genres = Object.entries(gc).sort((p, q) => q[1] - p[1] || p[0].localeCompare(q[0])).slice(0, 5);
  const best = done.filter(b => int(b.rating) > 0).sort((p, q) => int(q.rating) - int(p.rating) || (q.endDate || '').localeCompare(p.endDate || '')).slice(0, 5);
  const ac = {}; for (const b of done) if (b.author) ac[b.author] = (ac[b.author] || 0) + 1;
  const topAuthor = Object.entries(ac).sort((p, q) => q[1] - p[1])[0];
  const longest = done.filter(pages).sort((p, q) => pages(q) - pages(p))[0];
  const spans = done.filter(b => b.startDate && b.endDate).map(b => ({b, d: Math.round((parseD(b.endDate) - parseD(b.startDate)) / 864e5) + 1}));
  const quickest = spans.slice().sort((p, q) => p.d - q.d)[0];
  const avgDays = spans.length ? Math.round(spans.reduce((t, x) => t + x.d, 0) / spans.length) : 0;
  const months = []; for (let m = 0; m < 12; m++) { const ma = y + '-' + pad(m + 1) + '-01', mz = ymd(new Date(+y, m + 1, 0)); months.push({label: new Date(+y, m, 1).toLocaleDateString(undefined, {month: 'narrow'}), n: completedIn(ma, mz).length, p: pagesIn(ma, mz)}); }
  const ideas = I.filter(x => x.createdAt && ymd(new Date(x.createdAt)).slice(0, 4) === y).length;
  return {done, pg, mins, days, genres, best, topAuthor, longest, quickest, avgDays, months, ideas, target: annualTarget(y)};
}
const statTabs = () => `<div class="segtabs" role="group" aria-label="Statistics view">${[['year', 'Year in review'], ['all', 'All time'], ['history', 'History']].map(([k, l]) => k === 'history' ? `<a href="#history">${l}</a>` : `<button type="button" data-act="statv" data-v="${k}" aria-pressed="${ui.statv === k}">${l}</button>`).join('')}</div>`;
function viewStats() {
  if (ui.statv === 'all') return viewAllTime();
  const ys = yearsWithData(); if (!ys.includes(ui.year)) ui.year = ys[0];
  const y = ui.year, r = yearReview(y), isNow = y === year();
  const maxP = Math.max(1, ...r.months.map(m => m.p)), maxG = Math.max(1, ...r.genres.map(g => g[1]));
  const allMins = S.reduce((t, s) => t + num(s.minutes), 0);
  const empty = !r.done.length && !r.pg && !r.mins;
  return `<div class="band"><div class="wrap">${statTabs()}
    <div class="row between wrapf" style="margin-top:14px"><p class="mute small" style="margin:0">Year in review</p>
      <label class="row small" style="gap:6px">Year <select id="yearSel" class="ysel">${ys.map(v => `<option ${v === y ? 'selected' : ''}>${v}</option>`).join('')}</select></label></div>
    <h1 style="margin-top:6px">Your ${esc(y)} in reading${isNow ? ' so far' : ''}</h1>
    <div class="big">
      <div><b>${r.done.length}</b><span>${r.done.length === 1 ? 'book' : 'books'} finished${r.target ? ' of ' + r.target : ''}</span></div>
      <div><b>${r.pg.toLocaleString()}</b><span>pages read</span></div>
      <div><b>${r.mins >= 60 ? Math.round(r.mins / 60) : (r.mins / 60).toFixed(1)}</b><span>hours reading</span></div>
      <div><b>${r.days}</b><span>reading days</span></div>
    </div>
  </div></div>
  <div class="wrap">${noteLine()}
    ${empty ? `<div class="sec card"><h3>Nothing logged for ${esc(y)} yet</h3><p class="small mute" style="margin:6px 0 0">Finish a book or log a session and this review fills in.</p></div>` : `
    <div class="sec"><h2 style="margin-bottom:10px">Month by month</h2><div class="card"><div class="months">${r.months.map((m, i) => `<div data-tip="${esc(new Date(+y, i, 1).toLocaleDateString(LOC(), {month: 'long'}))}: ${plural(m.p, 'page')}, ${plural(m.n, 'book')} finished"><span>${m.n || ''}</span><i class="${m.n ? 'hit' : ''}" style="height:${m.p / maxP * 80}%"></i><span>${m.label}</span></div>`).join('')}</div>
      <p class="small mute" style="margin:10px 0 0">Bar height is pages read. The number above a bar is books finished that month. Tap a bar for its numbers.</p>
      ${tableView(['Month', 'Pages', 'Books finished'], r.months.map((m, i) => [new Date(+y, i, 1).toLocaleDateString(LOC(), {month: 'short'}), m.p.toLocaleString(), m.n]))}</div></div>
    <div class="sec"><h2 style="margin-bottom:10px">Reading calendar</h2><div class="card">${calendarHtml(y + '-01-01', isNow ? today() : y + '-12-31')}</div></div>
    <div class="sec"><h2 style="margin-bottom:10px">Top genres</h2>${r.genres.length ? `<div class="card hbars">${r.genres.map(([g, n]) => `<div><div class="row between small"><b>${esc(g)}</b><span class="mute">${plural(n, 'book')}</span></div><div class="bar"><i style="width:${n / maxG * 100}%"></i></div></div>`).join('')}</div>` : `<p class="small mute">Add a genre to your books to see this.</p>`}</div>
    <div class="sec"><h2 style="margin-bottom:4px">Best-rated reads</h2>${r.best.length ? `<div class="list">${r.best.map(b => `<button class="item" type="button" data-act="open" data-id="${b.id}">${cover(b)}<div class="grow"><div class="t">${esc(b.title)}</div><div class="s">${esc(b.author || '')}</div></div><span style="color:#f2a516;white-space:nowrap">${'★'.repeat(int(b.rating))}</span></button>`).join('')}</div>` : `<p class="small mute">Rate the books you finish and your favourites show here.</p>`}</div>
    <div class="sec"><h2 style="margin-bottom:10px">Highlights of the year</h2><div class="facts">
      <div><span>Longest book</span><b>${r.longest ? esc(r.longest.title) + ' · ' + pages(r.longest) + ' pages' : '—'}</b></div>
      <div><span>Quickest finish</span><b>${r.quickest ? esc(r.quickest.b.title) + ' · ' + plural(r.quickest.d, 'day') : '—'}</b></div>
      <div><span>Most-read author</span><b>${r.topAuthor && r.topAuthor[1] > 1 ? esc(r.topAuthor[0]) + ' · ' + plural(r.topAuthor[1], 'book') : '—'}</b></div>
      <div><span>Average time to finish</span><b>${r.avgDays ? plural(r.avgDays, 'day') : '—'}</b></div>
      <div><span>Ideas saved</span><b>${r.ideas}</b></div>
      <div><span>Average pages a reading day</span><b>${r.days ? Math.round(r.pg / r.days) : '—'}</b></div>
    </div></div>
    ${goalTrendHtml(y)}
    <div class="sec"><button class="btn ghost full" type="button" data-act="copyYear">${ic('share')}Copy my ${esc(y)} summary</button></div>`}
    <div class="sec" style="margin-bottom:24px"><h2 style="margin-bottom:10px">All time</h2><div class="tiles"><div class="tile"><b>${B.reduce((t, b) => t + pagesDone(b), 0).toLocaleString()}</b><span>Pages read</span></div><div class="tile"><b>${fmtMin(allMins)}</b><span>Time logged</span></div><div class="tile"><b>${activeDays().size}</b><span>Reading days</span></div><div class="tile"><b>${streak()}</b><span>Day streak</span></div></div></div>
  </div>`;
}
function yearSummary(y) {
  const r = yearReview(y);
  const lines = [`My ${y} in reading`, `${plural(r.done.length, 'book')} finished, ${r.pg.toLocaleString()} pages, ${fmtMin(r.mins)} of reading over ${plural(r.days, 'day')}.`];
  if (r.genres.length) lines.push('Top genres: ' + r.genres.slice(0, 3).map(g => g[0]).join(', ') + '.');
  if (r.best.length) lines.push('Best reads: ' + r.best.slice(0, 3).map(b => `${b.title}${b.author ? ' by ' + b.author : ''} (${int(b.rating)}/5)`).join('; ') + '.');
  return lines.join('\n');
}

// ----- notes and ideas -----
function noteResults() {
  if (!B.length) return `<div class="empty"><h3>Add a book first</h3><p class="mute">Notes belong to books, so start by adding one to your library.</p><button class="btn" type="button" data-act="addBook">Add a book</button></div>`;
  if (ui.nq.trim()) return searchResults();
  const sec = ui.nsec;
  const tabs = `<div class="segtabs light" role="group" aria-label="Notes section">${[['ideas', 'Highlights'], ['journal', 'Journal'], ['booknotes', 'Book notes'], ['knowledge', 'Knowledge']].map(([k, l]) => `<button type="button" data-act="nsec" data-v="${k}" aria-pressed="${sec === k}">${l}</button>`).join('')}</div>`;
  let body = '';
  if (sec === 'journal') {
    const list = J.filter(j => ui.jcat === 'all' || j.category === ui.jcat);
    body = `<div class="chips" role="group" aria-label="Journal category">${[['all', 'All'], ...Object.entries(JOURNAL_CATS)].map(([k, l]) => `<button class="chip" type="button" data-act="jcat" data-v="${k}" aria-pressed="${ui.jcat === k}">${l}<small>${k === 'all' ? J.length : J.filter(j => j.category === k).length}</small></button>`).join('')}</div>
      <div class="row between" style="margin-top:6px"><span class="small mute">${plural(list.length, 'entry').replace('entrys', 'entries')}</span><button class="btn sm" type="button" data-act="journal">${ic('plus')}New entry</button></div>
      ${list.length ? list.map(j => journalRow(j)).join('') : `<div class="empty"><p class="mute">${J.length ? 'No entries in this category yet.' : 'Your reading journal is empty. Write what you noticed, learned or want to ask, and link it to a book.'}</p></div>`}`;
  } else if (sec === 'booknotes') {
    const books = B.filter(b => SUM.has(b.id) || CH.some(c => c.bookId === b.id)).sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    body = `<div class="row between" style="margin-top:14px"><span class="small mute">${plural(books.length, 'book')} with notes</span><div class="row" style="gap:8px"><button class="btn sm ghost" type="button" data-act="chapter">${ic('plus')}Chapter note</button><button class="btn sm" type="button" data-act="summary">${ic('plus')}Summary</button></div></div>
      ${books.length ? `<div class="list">${books.map(b => { const n = CH.filter(c => c.bookId === b.id).length, sm = SUM.get(b.id); const parts = sm ? SUMMARY_PARTS.filter(([k]) => sm[k]).length : 0; return `<button class="item" type="button" data-act="openNotes" data-id="${b.id}">${cover(b)}<div class="grow"><div class="t">${esc(b.title)}</div><div class="s">${[parts ? `Summary, ${parts} of 6 parts` : '', n ? plural(n, 'chapter note') : ''].filter(Boolean).join(' · ')}</div></div>${ic('chev')}</button>`; }).join('')}</div>`
        : `<div class="empty"><p class="mute">Write chapter-by-chapter notes or a structured summary for any book. Open a book and use Summary or Add chapter, or start here.</p></div>`}`;
  } else if (sec === 'knowledge') body = knowledgeHtml();
  else {
    const chips = [['all', 'All'], ['fav', 'Favourites'], ...Object.entries(IDEA_TYPES).map(([k, v]) => [k, v + 's'])];
    const list = I.filter(x => (ui.ntype === 'all' || (ui.ntype === 'fav' ? x.fav : x.type === ui.ntype)) && (!ui.nbook || x.bookId === ui.nbook));
    const withNotes = S.filter(s => s.notes).slice(0, 10);
    const ib = [...new Set(I.map(x => x.bookId))].map(id => byId.get(id)).filter(Boolean).sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    body = `${I.length || K.length ? `<div class="sec">${reviewCard()}</div>` : ''}
      <div class="chips" role="group" aria-label="Show">${chips.map(([k, l]) => `<button class="chip" type="button" data-act="ntype" data-v="${k}" aria-pressed="${ui.ntype === k}">${l}</button>`).join('')}</div>
      ${ib.length > 1 ? `<div class="toolbar"><select id="nbook" aria-label="Book">${[['', 'All books'], ...ib.map(b => [b.id, b.title])].map(([v, l]) => `<option value="${esc(v)}" ${v === ui.nbook ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select><button class="btn sm" type="button" data-act="idea" data-id="${esc(ui.nbook)}">${ic('plus')}Add</button></div>` : ''}
      ${!I.length ? `<div class="empty"><h3>Nothing saved yet</h3><p class="mute">Save a passage you liked or a lesson you want to keep. One comes back on Home each day.</p><button class="btn" type="button" data-act="idea">Save a highlight</button></div>`
        : list.length ? `<p class="small mute" style="margin:4px 0 0">${plural(list.length, 'item')}</p>${list.map(x => ideaRow(x)).join('')}` : `<p class="mute" style="padding:16px 0">Nothing matches.</p>`}
      ${withNotes.length ? `<div class="sec"><h2 style="margin-bottom:6px">Session notes</h2>${withNotes.map(s => { const b = byId.get(s.bookId); return b ? `<button class="item" type="button" data-act="open" data-id="${b.id}"><div class="grow"><div class="t">${esc(b.title)} · ${fmtShort(s.date)}</div><div class="s prose">${esc(s.notes)}</div></div></button>` : ''; }).join('')}</div>` : ''}`;
  }
  return tabs + body + '<div style="height:24px"></div>';
}
function viewNotes() {
  return `<div class="band"><div class="wrap"><div class="row between"><h1>Notes</h1><button class="btn sm" type="button" data-act="addNote">${ic('plus')}Add</button></div>
    <p class="mute" style="margin:8px 0 12px">Highlights, journal, book notes and your knowledge base.</p>
    <div class="search">${ic('search')}<input id="nq" type="search" placeholder="Search everything you've saved" value="${esc(ui.nq)}" autocomplete="off" aria-label="Search books, notes, highlights, journal and summaries"></div></div></div>
  <div class="wrap">${noteLine()}<div id="noteRes">${noteResults()}</div></div>`;
}

// ----- advanced search -----
const SEARCH_TYPES = [['all', 'Everything'], ['book', 'Books'], ['idea', 'Highlights'], ['journal', 'Journal'], ['chapter', 'Chapter notes'], ['summary', 'Summaries'], ['concept', 'Learnings'], ['session', 'Session notes']];
function searchResults() {
  const words = ui.nq.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const hit = parts => { const h = parts.map(v => String(v || '')).join(' \n ').toLowerCase(); return words.every(w => h.includes(w)); };
  const bt = id => { const b = byId.get(id); return b ? [b.title, b.author] : []; };
  const okBook = id => !ui.sbook || id === ui.sbook;
  const groups = {
    book: B.filter(b => okBook(b.id) && hit([b.title, b.author, b.genre, b.category, b.description, b.review, b.whyRead, b.recommendedBy, b.isbn, b.publisher])),
    idea: I.filter(x => okBook(x.bookId) && hit([x.text, x.thoughts, x.tag, x.topic, x.chapter, ...bt(x.bookId)])),
    journal: J.filter(j => okBook(j.bookId) && hit([j.title, j.text, j.tags, JOURNAL_CATS[j.category], ...bt(j.bookId)])),
    chapter: CH.filter(c => okBook(c.bookId) && hit([c.chapter, c.text, c.takeaway, ...bt(c.bookId)])),
    summary: [...SUM.values()].filter(sm => okBook(sm.bookId) && hit([...SUMMARY_PARTS.map(([k]) => sm[k]), ...bt(sm.bookId)])),
    concept: K.filter(k => (!ui.sbook || (k.books || []).includes(ui.sbook)) && hit([k.title, k.text, k.topic, k.tags, ...(k.books || []).flatMap(bt)])),
    session: S.filter(s => s.notes && okBook(s.bookId) && hit([s.notes, ...bt(s.bookId)]))
  };
  const row = {
    book: b => `<button class="item" type="button" data-act="open" data-id="${b.id}">${cover(b)}<div class="grow"><div class="t">${esc(b.title)}</div><div class="s">${esc(b.author || '')}${b.wish ? ' · in wishlist' : ' · ' + STATUS[b.status]}</div></div></button>`,
    idea: x => ideaRow(x), journal: j => journalRow(j), concept: conceptRow,
    chapter: c => `<button class="item" type="button" data-act="openNotes" data-id="${c.bookId}"><div class="grow"><div class="t">${esc(c.chapter || 'Chapter')} · ${esc((byId.get(c.bookId) || {}).title || '')}</div><div class="s prose">${esc(snip(c.text || c.takeaway, words))}</div></div></button>`,
    summary: sm => `<button class="item" type="button" data-act="openNotes" data-id="${sm.bookId}"><div class="grow"><div class="t">Summary · ${esc((byId.get(sm.bookId) || {}).title || '')}</div><div class="s prose">${esc(snip(SUMMARY_PARTS.map(([k]) => sm[k]).filter(Boolean).join(' · '), words))}</div></div></button>`,
    session: s => `<button class="item" type="button" data-act="open" data-id="${s.bookId}"><div class="grow"><div class="t">${esc((byId.get(s.bookId) || {}).title || '')} · ${fmtShort(s.date)}</div><div class="s prose">${esc(snip(s.notes, words))}</div></div></button>`
  };
  const total = Object.values(groups).reduce((t, g) => t + g.length, 0);
  const shown = SEARCH_TYPES.slice(1).filter(([k]) => (ui.stype === 'all' || ui.stype === k) && groups[k].length);
  return `<div class="chips" role="group" aria-label="Search in">${SEARCH_TYPES.map(([k, l]) => `<button class="chip" type="button" data-act="stype" data-v="${k}" aria-pressed="${ui.stype === k}">${l}<small>${k === 'all' ? total : groups[k].length}</small></button>`).join('')}</div>
    <div class="toolbar"><select id="sbook" aria-label="Limit to a book">${[['', 'All books'], ...B.slice().sort((a, b) => (a.title || '').localeCompare(b.title || '')).map(b => [b.id, b.title])].map(([v, l]) => `<option value="${esc(v)}" ${v === ui.sbook ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></div>
    ${shown.length ? shown.map(([k, l]) => `<div class="sec" style="margin-top:16px"><h3 style="margin-bottom:4px">${l} <span class="small mute">${groups[k].length}</span></h3>${k === 'book' || k === 'chapter' || k === 'summary' || k === 'session' || k === 'concept' ? `<div class="list">${groups[k].slice(0, 30).map(row[k]).join('')}</div>` : groups[k].slice(0, 30).map(row[k]).join('')}${groups[k].length > 30 ? `<p class="small mute">Showing the first 30. Add another word to narrow it down.</p>` : ''}</div>`).join('')
      : `<p class="mute" style="padding:16px 0">Nothing matches “${esc(ui.nq.trim())}”. Try fewer or different words.</p>`}<div style="height:24px"></div>`;
}
function snip(text, words) {
  const t = String(text || '').replace(/\s+/g, ' ');
  const i = words.length ? t.toLowerCase().indexOf(words[0]) : -1;
  if (t.length <= 160) return t;
  const a = Math.max(0, i - 50);
  return (a ? '…' : '') + t.slice(a, a + 160) + '…';
}

// ----- journal -----
function journalRow(j, showBook = true) {
  const b = byId.get(j.bookId);
  return `<div class="idea"><div class="row between" style="align-items:flex-start"><div><span class="pill">${esc(JOURNAL_CATS[j.category] || 'General thoughts')}</span> <span class="small mute">${fmtD(j.date)}</span></div>
      <button class="iconbtn sm" type="button" data-act="journal" data-jid="${j.id}" aria-label="Edit entry">${ic('edit')}</button></div>
    ${j.title ? `<h3 style="margin:8px 0 0;font-size:17px">${esc(j.title)}</h3>` : ''}
    <p class="prose" style="margin:8px 0 6px">${esc(j.text)}</p>
    <p class="small mute" style="margin:0">${showBook && b ? `<button class="link inline" type="button" data-act="open" data-id="${b.id}">${esc(b.title)}</button>` : ''}${listOf(j.tags).map((t, i) => (i || (showBook && b) ? ' · ' : '') + '#' + esc(t)).join('')}</p></div>`;
}

// ----- knowledge base -----
function conceptRow(k) {
  const bs = (k.books || []).map(id => byId.get(id)).filter(Boolean);
  return `<button class="item" type="button" data-act="openConcept" data-id="${k.id}"><div class="grow"><div class="t">${esc(k.title)}</div><div class="s">${[k.topic, bs.length ? bs.map(b => b.title).join(', ') : 'Not tied to a book', (k.ideas || []).length ? plural(k.ideas.length, 'linked highlight') : ''].filter(Boolean).map(esc).join(' · ')}</div></div>${ic('chev')}</button>`;
}
const allTopics = () => [...new Set([...TOPICS, ...K.map(k => k.topic), ...I.map(x => x.topic)].filter(Boolean))];
function knowledgeHtml() {
  const tp = ui.topic;
  const ks = K.filter(k => !tp || k.topic === tp);
  const ideas = tp ? I.filter(x => x.topic === tp || listOf(x.tag).some(t => t.toLowerCase() === tp.toLowerCase())) : [];
  const count = t => K.filter(k => k.topic === t).length + I.filter(x => x.topic === t).length;
  return `<div class="chips" role="group" aria-label="Topic">${[['', 'All topics'], ...allTopics().map(t => [t, t])].map(([k, l]) => `<button class="chip" type="button" data-act="topic" data-v="${esc(k)}" aria-pressed="${tp === k}">${esc(l)}${k ? `<small>${count(k)}</small>` : ''}</button>`).join('')}</div>
    <div class="sec" style="margin-top:12px"><div class="row between"><h2>Collections</h2><button class="link" type="button" data-act="collection">New collection</button></div>
      ${COL.length ? `<div class="list">${COL.map(c => `<button class="item" type="button" data-act="openColl" data-id="${c.id}"><div class="grow"><div class="t">${esc(c.name)}</div><div class="s">${plural((c.items || []).filter(collItem).length, 'item')}${c.description ? ' · ' + esc(c.description) : ''}</div></div>${ic('chev')}</button>`).join('')}</div>`
        : `<p class="small mute">Group learnings and highlights into your own collections, like “Ideas for my team” or “Money habits”.</p>`}</div>
    <div class="sec"><div class="row between"><h2>Learnings${tp ? ' in ' + esc(tp) : ''}</h2><button class="btn sm" type="button" data-act="concept">${ic('plus')}New</button></div>
      ${ks.length ? `<div class="list">${ks.map(conceptRow).join('')}</div>` : `<p class="small mute">A learning is an idea you want to keep in your own words. Link it to the books and highlights it came from, and to related learnings from other books. It can also stand alone.</p>`}</div>
    ${ideas.length ? `<div class="sec"><h2 style="margin-bottom:4px">Highlights tagged ${esc(tp)}</h2>${ideas.map(x => ideaRow(x)).join('')}</div>` : ''}`;
}
const collItem = id => String(id).startsWith('i-') ? I.some(x => x.id === id) : K.some(k => k.id === id);
function relatedOf(k) { return K.filter(o => o.id !== k.id && ((k.related || []).includes(o.id) || (o.related || []).includes(k.id))); }
function viewConcept(k) {
  const bs = (k.books || []).map(id => byId.get(id)).filter(Boolean), ideas = (k.ideas || []).map(id => I.find(x => x.id === id)).filter(Boolean), rel = relatedOf(k), cols = COL.filter(c => (c.items || []).includes(k.id));
  return `<div class="band"><div class="wrap"><div class="row between"><button class="iconbtn" type="button" data-act="back" aria-label="Back">${ic('back')}</button><div class="row" style="gap:8px"><button class="iconbtn" type="button" data-act="shareConcept" data-id="${k.id}" aria-label="Share or copy">${ic('share')}</button><button class="iconbtn" type="button" data-act="concept" data-kid="${k.id}" aria-label="Edit learning">${ic('edit')}</button></div></div>
    <p class="mute small" style="margin:14px 0 4px">Learning${k.topic ? ' · ' + esc(k.topic) : ''}</p><h1 style="font-size:28px;overflow-wrap:anywhere">${esc(k.title)}</h1></div></div>
  <div class="wrap">${noteLine()}
    ${k.text ? `<div class="sec"><p class="prose" style="margin:0">${esc(k.text)}</p></div>` : ''}
    ${listOf(k.tags).length ? `<p class="small mute">${listOf(k.tags).map(t => '#' + esc(t)).join(' ')}</p>` : ''}
    <p class="small mute">Saved ${fmtD(ymd(new Date(k.createdAt || Date.now())))}${k.revisits ? ` · revisited ${plural(int(k.revisits), 'time')}, last on ${fmtD(ymd(new Date(k.revisitedAt)))}` : ''}</p>
    <button class="btn sm ghost" type="button" data-act="revisit" data-id="${k.id}">Mark as revisited</button>
    <div class="sec"><h3 style="margin-bottom:6px">From books</h3>${bs.length ? `<div class="list">${bs.map(b => `<button class="item" type="button" data-act="open" data-id="${b.id}">${cover(b)}<div class="grow"><div class="t">${esc(b.title)}</div><div class="s">${esc(b.author || '')}</div></div></button>`).join('')}</div>` : `<p class="small mute">Not tied to a book. Edit it to link books.</p>`}</div>
    ${ideas.length ? `<div class="sec"><h3 style="margin-bottom:4px">Linked highlights</h3>${ideas.map(x => ideaRow(x)).join('')}</div>` : ''}
    <div class="sec"><h3 style="margin-bottom:6px">Related learnings</h3>${rel.length ? `<div class="list">${rel.map(conceptRow).join('')}</div>` : `<p class="small mute">Connect this to learnings from other books by editing it.</p>`}</div>
    <div class="sec" style="margin-bottom:24px"><h3 style="margin-bottom:6px">Collections</h3>${cols.length ? `<div class="row wrapf" style="gap:8px">${cols.map(c => `<button class="chip" type="button" data-act="openColl" data-id="${c.id}">${esc(c.name)}</button>`).join('')}</div>` : `<p class="small mute">Not in a collection yet.</p>`}</div>
  </div>`;
}
function viewCollection(c) {
  const items = (c.items || []).filter(collItem);
  return `<div class="band"><div class="wrap"><div class="row between"><button class="iconbtn" type="button" data-act="back" aria-label="Back">${ic('back')}</button><div class="row" style="gap:8px"><button class="btn sm ghost" type="button" data-act="collAdd" data-id="${c.id}">${ic('plus')}Add items</button><button class="iconbtn" type="button" data-act="collection" data-id="${c.id}" aria-label="Edit collection">${ic('edit')}</button></div></div>
    <p class="mute small" style="margin:14px 0 4px">Collection</p><h1 style="font-size:28px;overflow-wrap:anywhere">${esc(c.name)}</h1>${c.description ? `<p class="mute" style="margin:6px 0 0">${esc(c.description)}</p>` : ''}</div></div>
  <div class="wrap">${noteLine()}
    ${items.length ? items.map(id => { const k = K.find(v => v.id === id); const body = k ? `<div class="list">${conceptRow(k)}</div>` : ideaRow(I.find(x => x.id === id)); return `<div style="position:relative">${body}<button class="link" type="button" data-act="collRemove" data-id="${c.id}" data-v="${id}" style="min-height:32px;padding:0">Remove from collection</button></div>`; }).join('')
      : `<div class="empty"><p class="mute">This collection is empty. Add learnings and highlights to it.</p><button class="btn" type="button" data-act="collAdd" data-id="${c.id}">Add items</button></div>`}
    <div style="height:24px"></div></div>`;
}

// ----- up next -----
function viewUpNext() {
  const cands = L.filter(b => !Q.includes(b.id) && (b.status === 'want' || b.status === 'hold'));
  return `<div class="band"><div class="wrap"><div class="row between"><button class="iconbtn" type="button" data-act="back" aria-label="Back">${ic('back')}</button>${cands.length ? `<button class="btn sm ghost" type="button" data-act="queueAdd">${ic('plus')}Add books</button>` : ''}</div>
    <h1 style="margin-top:14px">Up next</h1><p class="mute" style="margin:6px 0 0">The order you plan to read in. Starting a book takes it off this list.</p></div></div>
  <div class="wrap">${noteLine()}
    ${Q.length ? `<div class="list sec">${Q.map((id, i) => { const b = byId.get(id); return `<div class="item qrow"><span class="qn static">${i + 1}</span>${cover(b)}<button class="grow plain" type="button" data-act="open" data-id="${b.id}"><div class="t">${esc(b.title)}</div><div class="s">${esc(b.author || '')}${pages(b) ? ' · ' + pages(b) + ' pages' : ''}</div></button>
        <div class="row" style="gap:4px"><button class="iconbtn sm" type="button" data-act="qMove" data-id="${id}" data-v="-1" aria-label="Move up" ${i ? '' : 'disabled'}>${ic('up')}</button><button class="iconbtn sm" type="button" data-act="qMove" data-id="${id}" data-v="1" aria-label="Move down" ${i < Q.length - 1 ? '' : 'disabled'}>${ic('down')}</button><button class="iconbtn sm" type="button" data-act="queueToggle" data-id="${id}" aria-label="Remove from Up next">${ic('x')}</button></div></div>`; }).join('')}</div>
      <div class="sec"><button class="btn full" type="button" data-act="startReading" data-id="${Q[0]}">Start reading ${esc(byId.get(Q[0]).title)}</button></div>`
    : `<div class="empty"><h3>Nothing queued</h3><p class="mute">${cands.length ? 'Pick books from your Want to read list.' : 'Add books you want to read.'}</p><div class="row wrapf" style="justify-content:center">${cands.length ? `<button class="btn" type="button" data-act="queueAdd">Add books</button>` : `<button class="btn" type="button" data-act="addBook">Add a book</button>`}</div></div>`}
  </div>`;
}

// ----- suggestions -----
const inLibrary = (t, a) => { const k = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, ''); return B.find(b => k(b.title) === k(t) && (!a || !b.author || k(b.author) === k(a) || k(b.author).includes(k(a).slice(-5)))); };
function viewProfile() {
  const done = L.filter(b => b.status === 'completed').length, since = [...activeDays()].sort()[0];
  const photo = P.photoId && blobSrc(P.photoId) ? `<img src="${esc(blobSrc(P.photoId))}" alt="">` : `<span>${esc((P.name || 'Me').trim().slice(0, 1).toUpperCase())}</span>`;
  const row = (href, t, s, act) => act ? `<button class="item" type="button" data-act="${act}"><div class="grow"><div class="t">${t}</div><div class="s">${s}</div></div>${ic('chev')}</button>` : `<a class="item" href="#${href}" style="text-decoration:none"><div class="grow"><div class="t">${t}</div><div class="s">${s}</div></div>${ic('chev')}</a>`;
  return `<div class="band"><div class="wrap">
    <div class="row" style="gap:16px;align-items:center"><div class="avatar">${photo}</div><div class="grow"><h1 style="font-size:28px">${esc(P.name || 'Your profile')}</h1>
      <p class="mute small" style="margin:4px 0 0">${plural(done, 'book')} completed${since ? ' · reading log since ' + fmtD(since) : ''}</p></div></div>
    ${P.bio ? `<p style="margin:14px 0 0">${esc(P.bio)}</p>` : ''}
    ${listOf(P.genres).length ? `<div class="row wrapf" style="gap:6px;margin-top:12px">${listOf(P.genres).map(g => `<span class="pill" style="background:rgba(255,255,255,.16);color:#fff">${esc(g)}</span>`).join('')}</div>` : ''}
    <button class="btn sm ghost" type="button" data-act="profileEdit" style="margin-top:14px">${ic('edit')}Edit profile</button></div></div>
  <div class="wrap">${noteLine()}
    <div class="sec list card" style="padding:4px 16px">
      ${row('goals', 'Reading goals', 'Yearly, monthly, weekly and daily targets, plus challenges')}
      ${row('wishlist', 'Wishlist', W.length ? plural(W.length, 'book') + `${W.filter(b => b.purchase === 'tobuy').length ? ', ' + W.filter(b => b.purchase === 'tobuy').length + ' to buy' : ''}` : 'Books you want, why, and what to buy')}
      ${row('history', 'Reading history', S.length ? plural(S.length, 'session') + ' and every finished book' : 'Every session and finished book')}
      ${row('upnext', 'Up next', Q.length ? plural(Q.length, 'book') + ' in your reading order' : 'Plan the order of your next reads')}
      ${row('stats', 'Statistics', 'Year in review, all-time numbers and your reading calendar')}
    </div>
    <div class="sec list card" style="padding:4px 16px">
      ${row('preferences', 'Settings', 'Preferences, dates, theme, reminders and privacy')}
      ${row('', 'Back up or restore', 'Save a backup file, or restore from one', 'backup')}
      ${row('', 'Export', 'Your books as a spreadsheet, or your notes as text', 'exportSheet')}
    </div>
    <p class="small mute" style="margin-top:16px">${local ? 'Your data is saved on this phone only. Back up now and then to keep a copy.' : 'Your data is saved privately to your Claude account, so it is there on any device where you open this page signed in.'}</p>
    <p class="small mute" style="margin-bottom:24px">Tip: on iPhone, open this page in Safari, tap Share, then Add to Home Screen.</p>
  </div>`;
}

// ----- settings -----
function viewSettings() {
  const N = P.notify, tog = (k, l, s) => `<label class="check toggle"><input type="checkbox" data-notify="${k}" ${N[k] ? 'checked' : ''}><span><b>${l}</b><small class="mute">${s}</small></span></label>`;
  const selRow = (id, label, opts, v) => `<label class="fld"><span>${label}</span><select data-pref="${id}">${opts.map(([k, l]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`;
  const ex = parseD('2026-12-19');
  return `<div class="band"><div class="wrap"><div class="row between"><button class="iconbtn" type="button" data-act="back" aria-label="Back">${ic('back')}</button></div>
    <h1 style="margin-top:14px">Settings</h1><p class="mute" style="margin:6px 0 0">Changes save as you make them.</p></div></div>
  <div class="wrap">${noteLine()}
    <div class="sec"><h2>Reading preferences</h2>
      <label class="fld"><span>Preferred genres</span><input data-pref="genres" type="text" value="${esc(P.genres)}" placeholder="Business, Psychology, Fantasy" list="dlGenreP" autocomplete="off"></label>
      <datalist id="dlGenreP">${[...new Set([...opts('genre'), ...TOPICS])].map(v => `<option value="${esc(v)}">`).join('')}</datalist>
      <p class="small mute" style="margin:6px 0 0">Separate them with commas.</p>
      ${selRow('defaultFormat', 'Default format for new books', FORMATS.map(f => [f, f]), P.defaultFormat)}
      <div class="row between" style="margin-top:14px"><div><b>Reading targets</b><div class="small mute">${annualTarget() ? annualTarget() + ' books this year' : 'No yearly goal'} · ${G.dailyPages ? G.dailyPages + ' pages' : 'no page target'} and ${G.dailyMinutes ? G.dailyMinutes + ' minutes' : 'no time target'} a day</div></div><button class="btn sm ghost" type="button" data-act="goalsEdit">Edit</button></div>
    </div>
    <div class="sec"><h2>Date and time</h2>
      ${selRow('dateFmt', 'Date format', [['system', 'Phone setting'], ['dmy', 'Day first (' + ex.toLocaleDateString('en-GB', {day: 'numeric', month: 'short', year: 'numeric'}) + ')'], ['mdy', 'Month first (' + ex.toLocaleDateString('en-US', {day: 'numeric', month: 'short', year: 'numeric'}) + ')'], ['iso', 'Numbers (2026-12-19)']], P.dateFmt)}
      <div class="two">${selRow('weekStart', 'Week starts on', [['mon', 'Monday'], ['sun', 'Sunday']], P.weekStart)}${selRow('clock', 'Clock', [['system', 'Phone setting'], ['12', '12-hour'], ['24', '24-hour']], P.clock)}</div>
    </div>
    <div class="sec"><h2>Appearance</h2>
      <div class="fld"><span>Theme</span><div class="segf">${[['system', 'Match phone'], ['light', 'Light'], ['dark', 'Dark']].map(([k, l]) => `<label><input type="radio" name="theme" data-pref="theme" value="${k}" ${P.theme === k ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div></div>
    </div>
    <div class="sec"><h2>Reminders</h2>
      <p class="small mute" style="margin:6px 0 4px">These show at the top of Home when you open the page. A web page can't send phone notifications while it's closed, so for a nudge at a set time, add the daily reminder to your phone's calendar below.</p>
      <label class="fld dfld${N.time ? '' : ' empty'}"><span>Daily reminder time</span>${dateBox(`<input data-notify="time" type="time" value="${esc(N.time)}">`, N.time, 'Select a time')}</label>
      ${tog('daily', 'Daily reading reminder', 'After ' + fmtTime(N.time) + ', if you haven\'t met your daily target')}
      ${tog('streak', 'Streak reminder', 'When your streak ends today unless you read')}
      ${tog('goal', 'Goal reminder', 'When you fall behind pace on your yearly goal')}
      ${tog('monthly', 'Monthly summary', 'Last month\'s reading, in the first week of each month')}
      ${tog('incomplete', 'Unfinished session', 'When a timer is left running or paused')}
      ${tog('challenge', 'Challenge updates', 'When a challenge is ending soon or done')}
      ${dl ? `<button class="btn ghost full" type="button" data-act="icsReminder" style="margin-top:12px">${ic('bell')}Add daily reminder to my calendar</button><p class="small mute" style="margin:6px 0 0">Saves a calendar file that repeats every day at ${fmtTime(N.time)}. Open it on your phone to add it.</p>` : ''}
    </div>
    <div class="sec"><h2>Your data</h2><div class="list card" style="padding:4px 16px;margin-top:10px">
      <button class="item" type="button" data-act="backup"><div class="grow"><div class="t">Back up or restore</div><div class="s">Backup file or text</div></div>${ic('chev')}</button>
      <button class="item" type="button" data-act="exportSheet"><div class="grow"><div class="t">Export</div><div class="s">Books as a spreadsheet, notes as text</div></div>${ic('chev')}</button></div>
    </div>
    <div class="sec"><h2>Account and privacy</h2>
      <p class="small" style="margin:8px 0">${local ? 'Your books, notes and photos are saved only on this phone, in this app\'s own storage. Nothing is sent anywhere, and anyone else who opens this app starts with an empty one. Back up now and then so you have a copy if the phone is lost or reset.' : 'Your books and notes are saved in a private space tied to your Claude account. Only you can see them, and they appear on any device where you open this page signed in. A copy is kept in this browser so the page works when you lose connection.'}</p>
      <button class="btn danger full" type="button" data-act="wipe" style="margin:10px 0 24px">Delete all my reading data</button>
    </div>
  </div>`;
}

// ----- wishlist -----
const prioN = b => ({high: 0, medium: 1, low: 2})[b.priority || 'medium'] ?? 1;
function wishResults() {
  const q = (ui.wq || '').trim().toLowerCase();
  let list = W.filter(b => (ui.wf === 'all' || (ui.wf === 'buy' ? ['tobuy', 'ordered'].includes(b.purchase) : b.priority === ui.wf)) && (!ui.genre2 || b.genre === ui.genre2)
    && (!q || [b.title, b.author, b.whyRead, b.recommendedBy, b.genre].some(v => String(v || '').toLowerCase().includes(q))));
  list = list.sort((a, b) => prioN(a) - prioN(b) || (b.addedAt || 0) - (a.addedAt || 0));
  return list.length ? `<div class="list">${list.map(wishRow).join('')}</div>` : `<div class="empty"><p class="mute">${W.length ? 'Nothing matches.' : 'Keep books you want here, with why and who recommended them. Move one into your library when you get it.'}</p>${W.length ? '' : `<button class="btn" type="button" data-act="addWish">Add to wishlist</button>`}</div>`;
}
function wishRow(b) {
  return `<div class="item" style="align-items:flex-start">${cover(b)}<div class="grow"><button class="plain" type="button" data-act="open" data-id="${b.id}" style="display:block;width:100%"><div class="t">${esc(b.title)}</div><div class="s">${esc(b.author || 'Unknown author')}${b.genre ? ' · ' + esc(b.genre) : ''}</div></button>
    <div class="row wrapf" style="gap:6px;margin-top:6px"><span class="pill ${b.priority === 'high' ? 'reading' : ''}">${PRIORITY[b.priority || 'medium']} priority</span>${b.purchase && b.purchase !== 'none' ? `<span class="pill ${b.purchase === 'have' ? 'completed' : ''}">${PURCHASE[b.purchase]}</span>` : ''}</div>
    ${b.whyRead ? `<div class="s prose" style="margin-top:6px">${esc(b.whyRead)}</div>` : ''}${b.recommendedBy ? `<div class="s" style="margin-top:4px">Recommended by ${esc(b.recommendedBy)}</div>` : ''}
    <div class="row wrapf" style="gap:6px;margin-top:8px"><button class="btn sm" type="button" data-act="moveToLib" data-id="${b.id}">Move to library</button><button class="btn sm line" type="button" data-act="purchase" data-id="${b.id}">${b.purchase === 'tobuy' ? 'Mark ordered' : b.purchase === 'ordered' ? 'Mark bought' : b.purchase === 'have' ? 'Bought ✓' : 'Add to buy list'}</button></div></div></div>`;
}
function viewWishlist() {
  const buy = W.filter(b => ['tobuy', 'ordered'].includes(b.purchase)).length, gs = [...new Set(W.map(b => b.genre).filter(Boolean))].sort();
  return `<div class="band"><div class="wrap"><div class="row between"><button class="iconbtn" type="button" data-act="back" aria-label="Back">${ic('back')}</button><button class="btn sm ghost" type="button" data-act="addWish">${ic('plus')}Add</button></div>
    <h1 style="margin-top:14px">Wishlist</h1><p class="mute" style="margin:6px 0 0">${plural(W.length, 'book')}${buy ? ' · ' + buy + ' on your buy list' : ''}. They join your library when you move them.</p>
    ${W.length > 4 ? `<div class="search" style="margin-top:14px">${ic('search')}<input id="wq" type="search" placeholder="Search your wishlist" value="${esc(ui.wq || '')}" autocomplete="off" aria-label="Search your wishlist"></div>` : ''}</div></div>
  <div class="wrap">${noteLine()}
    <div class="chips" role="group" aria-label="Show">${[['all', 'All'], ['buy', 'Buy list'], ['high', 'High priority'], ['medium', 'Medium'], ['low', 'Low']].map(([k, l]) => `<button class="chip" type="button" data-act="wf" data-v="${k}" aria-pressed="${ui.wf === k}">${l}</button>`).join('')}</div>
    ${gs.length > 1 ? `<div class="toolbar"><select id="wgenre" aria-label="Genre">${[['', 'All genres'], ...gs.map(g => [g, g])].map(([v, l]) => `<option value="${esc(v)}" ${v === (ui.genre2 || '') ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></div>` : ''}
    <div id="wishRes">${wishResults()}</div>
  </div>`;
}
function viewWishBook(b) {
  const facts = [['Priority', PRIORITY[b.priority || 'medium']], ['Buying', PURCHASE[b.purchase || 'none']], ['Genre', b.genre || '—'], ['Pages', pages(b) || '—'], ['Format', b.format || '—'], ['Added', fmtD(ymd(new Date(b.addedAt || Date.now())))], ['Publisher', b.publisher || '—'], ['Published', b.year || '—'], ['ISBN', b.isbn || '—'], ['Price', b.price || '—']];
  return `<div class="band"><div class="wrap">
    <div class="row between"><button class="iconbtn" type="button" data-act="back" aria-label="Back">${ic('back')}</button><button class="iconbtn" type="button" data-act="editBook" data-id="${b.id}" aria-label="Edit">${ic('edit')}</button></div>
    <div class="dhero">${cover(b)}<div><span class="pill" style="background:rgba(255,255,255,.16);color:#fff">In your wishlist</span>
      <h1 style="font-size:28px;margin:10px 0 4px;overflow-wrap:anywhere">${esc(b.title)}</h1><p class="mute" style="margin:0">${esc(b.author || 'Unknown author')}</p></div></div>
    <div class="actions"><button class="btn" type="button" data-act="moveToLib" data-id="${b.id}">Move to library</button><button class="btn ghost" type="button" data-act="purchase" data-id="${b.id}">${b.purchase === 'tobuy' ? 'Mark ordered' : b.purchase === 'ordered' ? 'Mark bought' : b.purchase === 'have' ? 'Bought ✓' : 'Add to buy list'}</button></div>
  </div></div>
  <div class="wrap">${noteLine()}
    ${b.whyRead ? `<div class="sec"><h3 style="margin-bottom:8px">Why you want to read it</h3><p class="note prose" style="margin:0">${esc(b.whyRead)}</p></div>` : ''}
    ${b.recommendedBy ? `<div class="sec"><h3 style="margin-bottom:4px">Recommended by</h3><p style="margin:0">${esc(b.recommendedBy)}</p></div>` : ''}
    ${b.description ? `<div class="sec"><h3 style="margin-bottom:8px">About this book</h3><p class="prose" style="margin:0">${esc(b.description)}</p></div>` : ''}
    <div class="sec"><div class="facts">${facts.map(([k, v]) => `<div><span>${k}</span><b>${esc(v)}</b></div>`).join('')}</div></div>
    <div class="sec" style="margin-bottom:24px"><button class="btn danger full" type="button" data-act="deleteBook" data-id="${b.id}">Remove from wishlist</button></div>
  </div>`;
}

// ----- reading history -----
function viewHistory() {
  const books = L.filter(b => sessionsOf(b.id).length).sort((a, b) => (a.title || '').localeCompare(b.title || ''));
  const ss = S.filter(s => !ui.hbook || s.bookId === ui.hbook);
  let body = '';
  if (ui.hv === 'finished') {
    const fin = L.filter(b => b.status === 'completed' && b.endDate).sort((a, b) => b.endDate.localeCompare(a.endDate));
    const byY = {}; for (const b of fin) (byY[b.endDate.slice(0, 4)] = byY[b.endDate.slice(0, 4)] || []).push(b);
    body = fin.length ? Object.keys(byY).sort().reverse().map(y => `<div class="sec"><h2 style="margin-bottom:4px">${y} <span class="small mute">${plural(byY[y].length, 'book')}</span></h2><div class="list">${byY[y].map(b => { const d = b.startDate ? Math.round((parseD(b.endDate) - parseD(b.startDate)) / 864e5) + 1 : 0; return `<button class="item" type="button" data-act="open" data-id="${b.id}">${cover(b)}<div class="grow"><div class="t">${esc(b.title)}</div><div class="s">Finished ${fmtD(b.endDate)}${d ? ' · ' + plural(d, 'day') : ''}${pages(b) ? ' · ' + pages(b) + ' pages' : ''}</div></div>${b.rating ? `<span style="color:#f2a516;white-space:nowrap">${'★'.repeat(int(b.rating))}</span>` : ''}</button>`; }).join('')}</div></div>`).join('')
      : `<div class="empty"><p class="mute">Books you finish show here, year by year.</p></div>`;
  } else {
    const shown = ss.slice(0, ui.histN), groups = {};
    for (const s of shown) (groups[s.date.slice(0, 7)] = groups[s.date.slice(0, 7)] || []).push(s);
    body = `${books.length > 1 ? `<div class="toolbar"><select id="hbook" aria-label="Book">${[['', 'All books'], ...books.map(b => [b.id, b.title])].map(([v, l]) => `<option value="${esc(v)}" ${v === ui.hbook ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select><button class="btn sm" type="button" data-act="quickSession">${ic('plus')}Add</button></div>` : ''}
      <p class="small mute" style="margin:6px 0 0">${plural(ss.length, 'session')} · ${ss.reduce((t, s) => t + int(s.pages), 0).toLocaleString()} pages · ${fmtMin(ss.reduce((t, s) => t + num(s.minutes), 0))}. Tap Edit to fix any past record.</p>
      ${shown.length ? Object.keys(groups).map(m => `<div class="sec" style="margin-top:18px"><h3 style="margin-bottom:2px">${parseD(m + '-01').toLocaleDateString(LOC(), {month: 'long', year: 'numeric'})} <span class="small mute">${plural(groups[m].reduce((t, s) => t + int(s.pages), 0), 'page')}</span></h3>${groups[m].map(s => { const b = byId.get(s.bookId); return `<div class="sess"><div><b>${fmtD(s.date)} · ${esc(b ? b.title : '')}</b><div class="small mute">${s.source === 'update' ? `Page updated ${int(s.startPage)} → ${int(s.endPage)}` : `Pages ${int(s.startPage)}–${int(s.endPage)} · ${plural(int(s.pages), 'page')}${num(s.minutes) ? ' · ' + fmtMin(s.minutes) : ''}`}</div></div><button class="btn sm line" type="button" data-act="editSession" data-id="${s.id}">Edit</button>${s.notes ? `<div class="n prose">${esc(s.notes)}</div>` : ''}</div>`; }).join('')}</div>`).join('')
        : `<div class="empty"><p class="mute">No sessions yet. Start the timer or log reading, and every session is kept here.</p></div>`}
      ${ss.length > ui.histN ? `<button class="btn ghost full" type="button" data-act="histMore" style="margin-top:12px">Show older sessions</button>` : ''}`;
  }
  return `<div class="band"><div class="wrap"><div class="row between"><button class="iconbtn" type="button" data-act="back" aria-label="Back">${ic('back')}</button></div>
    <h1 style="margin-top:14px">Reading history</h1>
    <div class="segtabs" role="group" aria-label="History view" style="margin-top:14px">${[['sessions', 'Sessions'], ['finished', 'Finished books']].map(([k, l]) => `<button type="button" data-act="hv" data-v="${k}" aria-pressed="${ui.hv === k}">${l}</button>`).join('')}</div></div></div>
  <div class="wrap">${noteLine()}${body}<div style="height:24px"></div></div>`;
}

// ----- statistics: all time -----
function tableView(head, rows) {
  return `<details class="tv"><summary>Show as table</summary><div style="overflow-x:auto"><table><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;
}
function vbars(items, unit) { // [{label, v, tip, hit}]
  const max = Math.max(1, ...items.map(x => x.v));
  return `<div class="months" style="grid-template-columns:repeat(${items.length},minmax(0,1fr))">${items.map(x => `<div data-tip="${esc(x.tip || x.label + ': ' + x.v.toLocaleString() + ' ' + unit)}"><span>${x.top ?? ''}</span><i class="${x.hit ? 'hit' : ''}" style="height:${x.v / max * 80}%"></i><span>${esc(x.label)}</span></div>`).join('')}</div>`;
}
function hbars(items, unit) { const max = Math.max(1, ...items.map(x => x[1])); return `<div class="hbars">${items.map(([l, n, extra]) => `<div data-tip="${esc(l)}: ${esc(extra || n.toLocaleString() + ' ' + unit)}"><div class="row between small"><b>${esc(l)}</b><span class="mute">${esc(extra || n.toLocaleString() + ' ' + unit)}</span></div><div class="bar"><i style="width:${n / max * 100}%"></i></div></div>`).join('')}</div>`; }
function calendarHtml(a, z) {
  const val = {}; for (const s of S) if (inRange(s.date, a, z)) val[s.date] = (val[s.date] || 0) + int(s.pages) + num(s.minutes);
  const sun = P.weekStart === 'sun';
  let d = a; const back = sun ? parseD(a).getDay() : (parseD(a).getDay() + 6) % 7; d = addDays(a, -back);
  const cols = []; let col = [];
  while (d <= z) { col.push(d); if (col.length === 7) { cols.push(col); col = []; } d = addDays(d, 1); }
  if (col.length) cols.push(col);
  const lv = v => !v ? '' : v < 15 ? 'l1' : v < 45 ? 'l2' : 'l3';
  const dn = sun ? ['S', 'M', 'T', 'W', 'T', 'F', 'S'] : ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const sel = ui.calDay && inRange(ui.calDay, a, z) ? ui.calDay : '';
  const selS = sel ? S.filter(s => s.date === sel) : [];
  return `<div class="calwrap"><div class="cal-days">${dn.map((x, i) => `<span>${i % 2 ? '' : x}</span>`).join('')}</div><div class="cal" style="grid-template-columns:repeat(${cols.length},14px)">${cols.map(c => c.map(x => x < a || x > z ? '<i class="out"></i>' : `<button type="button" class="${lv(val[x])} ${x === today() ? 'today' : ''} ${x === sel ? 'sel' : ''}" data-act="calDay" data-v="${x}" aria-label="${fmtD(x)}: ${val[x] ? 'read' : 'no reading'}"></button>`).join('')).join('')}</div></div>
    <div class="row between small mute" style="margin-top:8px"><span>${activeDaysIn(a, z)} reading days</span><span class="legend">Less <i></i><i class="l1"></i><i class="l2"></i><i class="l3"></i> More</span></div>
    ${sel ? `<p class="small" style="margin:8px 0 0"><b>${fmtD(sel)}:</b> ${selS.length ? selS.map(s => `${esc((byId.get(s.bookId) || {}).title || '')}, ${plural(int(s.pages), 'page')}${num(s.minutes) ? ' in ' + fmtMin(s.minutes) : ''}`).join('; ') : 'no reading logged.'}</p>` : `<p class="small mute" style="margin:8px 0 0">Tap a day to see what you read.</p>`}`;
}
const activeDaysIn = (a, z) => [...activeDays()].filter(d => inRange(d, a, z)).length;
function goalTrendHtml(y) {
  const t = int(G.monthly); if (!t) return '';
  const months = []; const now = today().slice(0, 7);
  for (let m = 0; m < 12; m++) { const k = y + '-' + pad(m + 1); if (k > now) break; const n = completedIn(k + '-01', ymd(new Date(+y, m + 1, 0))).length; months.push({label: new Date(+y, m, 1).toLocaleDateString(LOC(), {month: 'narrow'}), v: n, top: n >= t ? '✓' : '', hit: n >= t, tip: new Date(+y, m, 1).toLocaleDateString(LOC(), {month: 'long'}) + ': ' + plural(n, 'book') + ' of ' + t}); }
  if (!months.length) return '';
  const met = months.filter(m => m.hit).length;
  return `<div class="sec"><h2 style="margin-bottom:10px">Monthly goal</h2><div class="card">${vbars(months, 'books')}<p class="small mute" style="margin:10px 0 0">You met your target of ${plural(t, 'book')} a month in ${met} of ${plural(months.length, 'month')}. Coral bars with a tick met it.</p></div></div>`;
}
function viewAllTime() {
  const done = L.filter(b => b.status === 'completed'), pagesAll = B.reduce((t, b) => t + pagesDone(b), 0), minsAll = S.reduce((t, s) => t + num(s.minutes), 0);
  const first = [...activeDays()].sort()[0] || (S.length ? S[S.length - 1].date : '');
  const spanDays = first ? Math.max(1, Math.round((parseD(today()) - parseD(first)) / 864e5) + 1) : 0;
  const spans = done.filter(b => b.startDate && b.endDate).map(b => Math.round((parseD(b.endDate) - parseD(b.startDate)) / 864e5) + 1);
  const avgFin = spans.length ? Math.round(spans.reduce((t, x) => t + x, 0) / spans.length) : 0;
  const ls = longestStreak(), d30 = activeDaysIn(addDays(today(), -29), today()), d90 = activeDaysIn(addDays(today(), -89), today());
  // last 12 months
  const m12 = []; const base = new Date(); base.setDate(1);
  for (let i = 11; i >= 0; i--) { const m = new Date(base.getFullYear(), base.getMonth() - i, 1); const a = ymd(m), z = ymd(new Date(m.getFullYear(), m.getMonth() + 1, 0)); m12.push({m, label: m.toLocaleDateString(LOC(), {month: 'narrow'}), long: m.toLocaleDateString(LOC(), {month: 'short', year: 'numeric'}), p: pagesIn(a, z), n: completedIn(a, z).length, min: minutesIn(a, z)}); }
  const yrs = [...new Set(done.filter(b => b.endDate).map(b => b.endDate.slice(0, 4)).concat(Object.keys(G.annual)))].sort();
  const gc = {}; for (const b of done) { const g = (b.genre || '').trim(); if (g) gc[g] = (gc[g] || 0) + 1; }
  let genres = Object.entries(gc).sort((p, q) => q[1] - p[1] || p[0].localeCompare(q[0]));
  if (genres.length > 7) genres = [...genres.slice(0, 6), ['Other', genres.slice(6).reduce((t, g) => t + g[1], 0)]];
  const best = done.filter(b => int(b.rating) > 0).sort((p, q) => int(q.rating) - int(p.rating) || (q.endDate || '').localeCompare(p.endDate || '')).slice(0, 5);
  const wdNames = []; for (let i = 0; i < 7; i++) wdNames.push(new Date(2024, 0, 1 + i).toLocaleDateString(LOC(), {weekday: 'short'})); // 2024-01-01 is a Monday
  const wd = [0, 0, 0, 0, 0, 0, 0], wdp = [0, 0, 0, 0, 0, 0, 0];
  for (const s of S) { const i = (parseD(s.date).getDay() + 6) % 7; wd[i] += num(s.minutes); wdp[i] += int(s.pages); }
  const order = P.weekStart === 'sun' ? [6, 0, 1, 2, 3, 4, 5] : [0, 1, 2, 3, 4, 5, 6];
  const useMin = wd.some(Boolean);
  const tod = {Morning: 0, Afternoon: 0, Evening: 0, Night: 0}; let todN = 0;
  for (const s of S) if (s.startedAt && num(s.minutes) > 0) { const h = new Date(s.startedAt).getHours(); tod[h >= 5 && h < 12 ? 'Morning' : h < 17 && h >= 12 ? 'Afternoon' : h >= 17 && h < 22 ? 'Evening' : 'Night'] += num(s.minutes); todN++; }
  const insights = readingInsights({wd, wdp, wdNames, tod, todN, m12, done, ls});
  const tile = (v, l) => `<div class="tile"><b>${v}</b><span>${l}</span></div>`;
  return `<div class="band"><div class="wrap">${statTabs()}
    <h1 style="margin-top:14px">All-time reading</h1>${first ? `<p class="mute small" style="margin:6px 0 0">Since your first logged day, ${fmtD(first)}</p>` : ''}
    <div class="big"><div><b>${done.length}</b><span>books read</span></div><div><b>${pagesAll.toLocaleString()}</b><span>pages read</span></div><div><b>${minsAll >= 60 ? Math.round(minsAll / 60).toLocaleString() : (minsAll / 60).toFixed(1)}</b><span>hours reading</span></div><div><b>${ls.n}</b><span>longest streak, days</span></div></div>
  </div></div>
  <div class="wrap">${noteLine()}
    <div class="sec"><h2 style="margin-bottom:10px">Averages and habits</h2><div class="tiles">
      ${tile(spanDays ? Math.round(pagesIn(first, today()) / spanDays) : '—', 'Pages a day')}${tile(spanDays ? fmtMin(minsAll / spanDays) : '—', 'Reading time a day')}
      ${tile(avgFin ? plural(avgFin, 'day') : '—', 'To finish a book')}${tile(Math.round(speed()) || '—', 'Pages an hour')}
      ${tile(streak(), 'Current streak')}${tile(activeDays().size, 'Reading days')}
      ${tile(Math.round(d30 / 30 * 100) + '%', 'Days read, last 30')}${tile(Math.round(d90 / 90 * 100) + '%', 'Days read, last 90')}
    </div><p class="small mute" style="margin:8px 0 0">Daily averages count every calendar day since your first logged day, including days off.</p></div>
    ${insights.length ? `<div class="sec"><h2 style="margin-bottom:8px">Insights</h2><div class="card"><ul class="ins">${insights.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div></div>` : ''}
    <div class="sec"><h2 style="margin-bottom:10px">Last 26 weeks</h2><div class="card">${calendarHtml(addDays(today(), -181), today())}</div></div>
    <div class="sec"><h2 style="margin-bottom:10px">Pages read, last 12 months</h2><div class="card">${vbars(m12.map(x => ({label: x.label, v: x.p, tip: x.long + ': ' + x.p.toLocaleString() + ' pages'})), 'pages')}
      ${tableView(['Month', 'Pages', 'Books finished', 'Time'], m12.map(x => [x.long, x.p.toLocaleString(), x.n, fmtMin(x.min)]))}</div></div>
    <div class="sec"><h2 style="margin-bottom:10px">Books finished, last 12 months</h2><div class="card">${vbars(m12.map(x => ({label: x.label, v: x.n, top: x.n || '', hit: G.monthly && x.n >= G.monthly, tip: x.long + ': ' + plural(x.n, 'book')})), 'books')}
      ${G.monthly ? `<p class="small mute" style="margin:10px 0 0">Coral months met your target of ${plural(int(G.monthly), 'book')}.</p>` : ''}</div></div>
    ${yrs.length ? `<div class="sec"><h2 style="margin-bottom:10px">Books by year and goals</h2><div class="card">${hbars(yrs.map(y => { const n = completedIn(y + '-01-01', y + '-12-31').length, t = int(G.annual[y]); return [y, n, `${plural(n, 'book')}${t ? ' of ' + t + (n >= t ? ', goal met' : '') : ''}`]; }), 'books')}</div></div>` : ''}
    <div class="sec"><h2 style="margin-bottom:10px">Genres you finish</h2>${genres.length ? `<div class="card">${hbars(genres.map(([g, n]) => [g, n, plural(n, 'book') + ' · ' + Math.round(n / done.length * 100) + '%']), 'books')}</div>` : `<p class="small mute">Add a genre to your books to see this.</p>`}</div>
    <div class="sec"><h2 style="margin-bottom:10px">When you read</h2><div class="card">
      <p class="small mute" style="margin:0 0 8px">${useMin ? 'Minutes' : 'Pages'} by day of the week</p>${vbars(order.map(i => ({label: wdNames[i].slice(0, 2), v: useMin ? Math.round(wd[i]) : wdp[i], tip: wdNames[i] + ': ' + (useMin ? fmtMin(wd[i]) : plural(wdp[i], 'page'))})), useMin ? 'minutes' : 'pages')}
      ${todN >= 3 ? `<p class="small mute" style="margin:16px 0 8px">Timed reading by time of day</p>${hbars(Object.entries(tod).map(([k, v]) => [k, Math.round(v), fmtMin(v)]), 'min')}` : `<p class="small mute" style="margin:12px 0 0">Use the timer a few times to see which time of day you read most.</p>`}
    </div></div>
    <div class="sec"><h2 style="margin-bottom:4px">Highest rated</h2>${best.length ? `<div class="list">${best.map(b => `<button class="item" type="button" data-act="open" data-id="${b.id}">${cover(b)}<div class="grow"><div class="t">${esc(b.title)}</div><div class="s">${esc(b.author || '')}</div></div><span style="color:#f2a516;white-space:nowrap">${'★'.repeat(int(b.rating))}</span></button>`).join('')}</div>` : `<p class="small mute">Rate the books you finish to see your favourites.</p>`}</div>
    <div class="sec" style="margin-bottom:24px"><a class="btn ghost full" href="#history">Open reading history</a></div>
  </div>`;
}
function readingInsights({wdp, wdNames, tod, todN, m12, done, ls}) {
  const out = [];
  const tot = wdp.reduce((t, x) => t + x, 0);
  if (tot > 0) { const i = wdp.indexOf(Math.max(...wdp)); out.push(`${wdNames[i]} is your biggest reading day, with ${Math.round(wdp[i] / tot * 100)}% of your pages.`); }
  if (todN >= 3) { const k = Object.entries(tod).sort((a, b) => b[1] - a[1])[0]; out.push(`You read most in the ${k[0].toLowerCase()}.`); }
  const timed = S.filter(s => num(s.minutes) > 0); if (timed.length >= 3) out.push(`Your sessions last ${fmtMin(timed.reduce((t, s) => t + num(s.minutes), 0) / timed.length)} on average.`);
  const a = m12[11], b = m12[10];
  if (a && b && (a.p || b.p)) { const diff = a.p - b.p; out.push(diff === 0 ? `You've read the same number of pages this month as last month so far.` : diff > 0 ? `You've read ${diff.toLocaleString()} more pages this month than last month.` : `You've read ${(-diff).toLocaleString()} fewer pages this month than last month so far.`); }
  const dropped = L.filter(x => x.status === 'dropped').length; if (done.length + dropped >= 3) out.push(`You finish ${Math.round(done.length / (done.length + dropped) * 100)}% of the books you start and don't put on hold.`);
  if (ls.n >= 2) out.push(`Your longest streak was ${ls.n} days, ending ${fmtD(ls.end)}.`);
  const rated = done.filter(x => int(x.rating)); if (rated.length >= 3) { const gr = {}; for (const x of rated) if (x.genre) { gr[x.genre] = gr[x.genre] || [0, 0]; gr[x.genre][0] += int(x.rating); gr[x.genre][1]++; } const top = Object.entries(gr).filter(([, v]) => v[1] >= 2).sort((p, q) => q[1][0] / q[1][1] - p[1][0] / p[1][1])[0]; if (top) out.push(`${top[0]} is your best-rated genre, averaging ${(top[1][0] / top[1][1]).toFixed(1)} stars.`); }
  if (I.length + K.length) out.push(`You've saved ${plural(I.length, 'highlight')}, ${plural(J.length, 'journal entry').replace('entrys', 'entries')} and ${plural(K.length, 'learning')}.`);
  return out;
}

// ----- reminders (shown in the page) -----
const dismissed = k => (pref.dismiss || {})[k] === today();
function reminderList() {
  if (!L.length) return [];
  const N = P.notify, out = [], td = today(), now = new Date();
  const hm = pad(now.getHours()) + ':' + pad(now.getMinutes());
  if (N.incomplete && T) { const h = elapsed() / 36e5, b = byId.get(T.bookId); if (T.pausedAt || h >= 2) out.push({k: 'timer', t: `Your timer for “${b ? b.title : ''}” is still ${T.pausedAt ? 'paused' : 'running'} (${clock(elapsed())}). Stop it to save the session, or discard it.`, a: ['timerStop', 'Save session']}); }
  if (N.daily && (G.dailyPages || G.dailyMinutes) && hm >= (N.time || '20:00')) {
    const tp = pagesIn(td, td), tm = minutesIn(td, td);
    if (!((G.dailyPages && tp >= G.dailyPages) || (G.dailyMinutes && tm >= G.dailyMinutes))) out.push({k: 'daily', t: `It's past ${fmtTime(N.time)} and today's reading target isn't met yet: ${[G.dailyPages ? plural(Math.max(0, G.dailyPages - tp), 'more page') : '', G.dailyMinutes ? fmtMin(Math.max(0, G.dailyMinutes - tm)) + ' more' : ''].filter(Boolean).join(' or ')}.`, a: readingNow()[0] ? ['timerStart', 'Start timer', readingNow()[0].id] : null});
  }
  const st = streak(), set = activeDays();
  if (N.streak && st >= 2 && !set.has(td)) out.push({k: 'streak', t: `You're on a ${st}-day streak. Read a little today to keep it going.`});
  const y = year(), tgt = annualTarget(y);
  if (N.goal && tgt) { const doneN = completedIn(y + '-01-01', y + '-12-31').length, s0 = new Date(now.getFullYear(), 0, 1), e0 = new Date(now.getFullYear() + 1, 0, 1), exp = tgt * (now - s0) / (e0 - s0); if (doneN < tgt && exp - doneN >= 1) out.push({k: 'goal', t: `You're ${plural(Math.floor(exp - doneN), 'book')} behind pace for your ${y} goal of ${tgt}.`, a: ['go', 'See goals', 'goals']}); }
  if (N.monthly && now.getDate() <= 7) {
    const lm = new Date(now.getFullYear(), now.getMonth() - 1, 1), a = ymd(lm), z = ymd(new Date(lm.getFullYear(), lm.getMonth() + 1, 0));
    const p = pagesIn(a, z), n = completedIn(a, z).length, m = minutesIn(a, z);
    if (p || n || m) out.push({k: 'monthly-' + a.slice(0, 7), t: `Your ${lm.toLocaleDateString(LOC(), {month: 'long'})}: ${plural(n, 'book')} finished, ${p.toLocaleString()} pages${m ? ', ' + fmtMin(m) + ' of reading' : ''} over ${plural(activeDaysIn(a, z), 'day')}.`, a: ['go', 'See stats', 'stats'], keep: true});
  }
  if (N.challenge) for (const c of G.challenges) {
    if (c.end < td || c.start > td) continue;
    const have = chProgress(c), left = Math.round((parseD(c.end) - parseD(td)) / 864e5);
    if (have >= int(c.target)) out.push({k: 'ch-done-' + c.id, t: `Challenge complete: “${c.name}”. Well done.`, keep: true});
    else if (left <= 7) out.push({k: 'ch-' + c.id, t: `${left ? plural(left, 'day') + ' left' : 'Last day'} on “${c.name}”: ${Math.round(have).toLocaleString()} of ${int(c.target).toLocaleString()} ${c.metric}.`, a: ['go', 'See challenge', 'goals']});
  }
  return out.filter(r => !(r.keep ? (pref.seen || {})[r.k] : dismissed(r.k)));
}
function remindersHtml() {
  const rs = reminderList(); if (!rs.length) return '';
  return `<div class="sec rem" role="region" aria-label="Reminders">${rs.map(r => `<div class="card remc"><div class="row" style="gap:10px;align-items:flex-start">${ic('bell')}<p class="grow small" style="margin:0">${esc(r.t)}</p><button class="iconbtn sm" type="button" data-act="dismiss" data-v="${esc(r.k)}" data-keep="${r.keep ? 1 : ''}" aria-label="Dismiss">${ic('x')}</button></div>${r.a ? `<button class="btn sm ghost" type="button" data-act="${r.a[0]}" data-id="${esc(r.a[2] || '')}" style="margin-top:8px">${esc(r.a[1])}</button>` : ''}</div>`).join('')}</div>`;
}

const VIEWS = {home: viewHome, library: viewLibrary, stats: viewStats, notes: viewNotes, profile: viewProfile, goals: viewGoals, upnext: viewUpNext, wishlist: viewWishlist, history: viewHistory, preferences: viewSettings};

// ---------- timer ----------
const elapsed = () => T ? (T.pausedAt || Date.now()) - T.startedAt - num(T.pausedMs) : 0;
const clock = ms => { const s = Math.max(0, Math.floor(ms / 1000)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ':' + pad(m) : m) + ':' + pad(s % 60); };
function renderTimer() {
  const el = $('#timer');
  document.body.classList.toggle('timing', !!T);
  if (!T) { el.innerHTML = ''; return; }
  const b = byId.get(T.bookId);
  el.innerHTML = `<div class="timerbar" role="region" aria-label="Reading timer"><div class="grow"><div class="t">${T.pausedAt ? 'Paused' : 'Reading'} · ${esc(b ? b.title : '')}</div><div class="clock" id="clock">${clock(elapsed())}</div></div>
    <button class="btn sm ghost" type="button" data-act="${T.pausedAt ? 'timerResume' : 'timerPause'}" aria-label="${T.pausedAt ? 'Resume' : 'Pause'}">${ic(T.pausedAt ? 'play' : 'pause')}</button>
    <button class="btn sm" type="button" data-act="timerStop">${ic('stop')}Stop</button></div>`;
}
setInterval(() => { const c = document.getElementById('clock'); if (c && T) c.textContent = clock(elapsed()); }, 1000);

// ---------- sheets ----------
let sheetClose = null;
const KEEP = {};
function sheet(html, onSubmit, opts = {}) {
  closeSheet();
  const root = $('#sheetRoot');
  root.innerHTML = `<div class="scrim"><form class="sheet" novalidate role="dialog" aria-modal="true"><div class="grab"></div>${html}<p class="err" id="ferr" role="alert"></p>
    <div class="foot">${opts.extra || ''}<button class="btn ghost" type="button" data-sheet="cancel">Cancel</button><button class="btn" type="submit">${opts.ok || 'Save'}</button></div></form></div>`;
  const form = root.querySelector('form'), scrim = root.querySelector('.scrim');
  const lastFocus = document.activeElement;
  sheetClose = () => { root.innerHTML = ''; sheetClose = null; document.body.style.overflow = ''; lastFocus && lastFocus.focus && lastFocus.focus({preventScroll: true}); };
  document.body.style.overflow = 'hidden';
  scrim.addEventListener('click', e => { if (e.target === scrim) closeSheet(); });
  form.addEventListener('click', e => { const t = e.target.closest('[data-sheet]'); if (!t) return; if (t.dataset.sheet === 'cancel') closeSheet(); else opts.onAction && opts.onAction(t.dataset.sheet, form); });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(form));
    const err = await onSubmit(fd, form);
    if (err === KEEP) return;
    if (err) { $('#ferr').textContent = err; return; }
    closeSheet();
  });
  opts.init && opts.init(form);
  const first = form.querySelector('input:not([type=hidden]):not([type=file]):not([type=radio]),select,textarea');
  if (first && opts.focus !== false) setTimeout(() => first.focus({preventScroll: true}), 60);
}
function closeSheet() { sheetClose && sheetClose(); }
const PH = {title: 'Book title', author: "Author's name", pages: 'e.g. 320', currentPage: 'e.g. 45', page: 'e.g. 120', startPage: 'e.g. 1', endPage: 'e.g. 30', minutes: 'e.g. 25',
  price: 'e.g. 499', year: 'e.g. 2024', publisher: 'Publisher name', isbn: '10 or 13 digits', language: 'e.g. English', category: 'e.g. Personal development',
  recommendedBy: 'Who suggested it', name: 'Your name', chapter: 'e.g. Chapter 3', tag: 'e.g. habits, focus', tags: 'e.g. habits, focus', target: 'e.g. 12',
  monthly: 'e.g. 2', weeklyPages: 'e.g. 150', dailyPages: 'e.g. 20', dailyMinutes: 'e.g. 30', annual: 'e.g. 24', genres: 'e.g. Business, Psychology'};
const phFor = (label, name, type) => type === 'date' ? 'Select a date' : type === 'time' ? 'Select a time' : PH[name] || (type === 'number' ? 'e.g. 10' : 'Type ' + String(label).replace(/\s*\(optional\)/i, '').toLowerCase());
const dateBox = (input, val, ph) => `${input}<span class="ph" aria-hidden="true">${esc(ph)}</span>`;
const fld = (label, name, val = '', type = 'text', attrs = '') => {
  const ph = (attrs.match(/placeholder="([^"]*)"/) || [])[1] || phFor(label, name, type);
  const input = `<input name="${name}" type="${type}" value="${esc(val)}" ${/placeholder=/.test(attrs) ? attrs : attrs + ` placeholder="${esc(ph)}"`}>`;
  const dt = type === 'date' || type === 'time';
  return `<label class="fld${dt ? ' dfld' + (val ? '' : ' empty') : ''}"><span>${label}</span>${dt ? dateBox(input, val, ph) : input}</label>`;
};
const area = (label, name, val = '', attrs = '') => `<label class="fld"><span>${label}</span><textarea name="${name}" ${/placeholder=/.test(attrs) ? attrs : attrs + ` placeholder="${esc(name === 'description' ? 'What the book is about' : 'Write here')}"`}>${esc(val)}</textarea></label>`;
const sel = (label, name, opts, val) => `<label class="fld"><span>${label}</span><select name="${name}">${opts.some(([v]) => v === val) ? '' : `<option value="" selected disabled>Choose ${esc(String(label).toLowerCase())}</option>`}${opts.map(([v, l]) => `<option value="${esc(v)}" ${v === val ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`;
const confirmSheet = (title, text, ok, fn) => sheet(`<h2>${title}</h2><p>${text}</p>`, () => { fn(); }, {ok, focus: false});
const opts = key => [...new Set(B.map(b => b[key]).filter(Boolean))].sort();

// shrink a picked photo to a small JPEG
async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image(); img.src = url; await img.decode();
    const s = Math.min(1, 720 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return await new Promise(r => c.toBlob(r, 'image/jpeg', 0.84));
  } finally { URL.revokeObjectURL(url); }
}

function bookForm(id, o = {}) {
  const b = id ? byId.get(id) : {status: 'want', format: P.defaultFormat || 'Physical', addedAt: Date.now(), wish: !!o.wish, priority: 'medium', purchase: 'none'};
  const wish = !!b.wish;
  let coverId = b.coverId || '', pending = null;
  const status = b.status || 'want';
  const html = `<h2>${id ? (wish ? 'Edit wishlist book' : 'Edit book') : wish ? 'Add to wishlist' : 'Add a book'}</h2>
    <div class="coverpick fld"><div id="cv">${cover(b)}</div><div>
      ${assets ? `<div class="row wrapf" style="gap:6px"><label class="btn sm ghost" style="cursor:pointer">Choose cover photo<input id="coverFile" type="file" accept="image/*" hidden></label><label class="btn sm ghost" style="cursor:pointer">${ic('camera')}Take photo<input id="coverCam" type="file" accept="image/*" capture="environment" hidden></label></div>
      <button class="link" type="button" data-sheet="rmCover" id="rmCover" ${coverId ? '' : 'hidden'}>Remove cover</button>` : `<p class="small mute" style="margin:0">A cover is drawn from the title. Photo covers can't be saved in this browser.</p>`}</div></div>
    ${fld('Title', 'title', b.title, 'text', 'required autocomplete="off"')}
    ${fld('Author', 'author', b.author, 'text', 'list="dlAuthor" autocomplete="off"')}
    ${wish ? `<div class="fld"><span>Priority</span><div class="segf">${Object.entries(PRIORITY).map(([k, l]) => `<label><input type="radio" name="priority" value="${k}" ${k === (b.priority || 'medium') ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div></div>
      ${area('Why you want to read it', 'whyRead', b.whyRead, 'placeholder="What drew you to it"')}
      ${fld('Recommended by', 'recommendedBy', b.recommendedBy, 'text', 'placeholder="A friend, a podcast, a review" autocomplete="off"')}
      ${sel('Buying', 'purchase', Object.entries(PURCHASE), b.purchase || 'none')}
      <div class="fld"><span>Format you want</span><div class="segf">${FORMATS.map(f => `<label><input type="radio" name="format" value="${f}" ${f === (b.format || 'Physical') ? 'checked' : ''}><span>${f}</span></label>`).join('')}</div></div>
      <div class="two">${fld('Total pages', 'pages', b.pages || '', 'number', 'inputmode="numeric" min="0"')}${fld('Price', 'price', b.price, 'text', 'inputmode="decimal"')}</div>`
    : `<div class="fld"><span>Reading status</span><div class="segf">${STATUS_ORDER.map(k => `<label><input type="radio" name="status" value="${k}" ${k === status ? 'checked' : ''}><span>${STATUS[k]}</span></label>`).join('')}</div></div>
    <div class="fld"><span>Format</span><div class="segf">${FORMATS.map(f => `<label><input type="radio" name="format" value="${f}" ${f === (b.format || 'Physical') ? 'checked' : ''}><span>${f}</span></label>`).join('')}</div></div>
    <div class="two">${fld('Total pages', 'pages', b.pages || '', 'number', 'inputmode="numeric" min="0"')}${fld('Current page', 'currentPage', b.currentPage || '', 'number', 'inputmode="numeric" min="0"')}</div>
    <div class="two">${fld('Started', 'startDate', b.startDate || '', 'date')}${fld('Completed', 'endDate', b.endDate || '', 'date')}</div>`}
    ${genreField(b.genre)}
    <details class="more"><summary>More details</summary>
      ${fld('Category', 'category', b.category, 'text', 'list="dlCat" autocomplete="off"')}
      <div class="two">${fld('Language', 'language', b.language, 'text', 'list="dlLang" autocomplete="off"')}${fld('Publication year', 'year', b.year, 'number', 'inputmode="numeric"')}</div>
      ${fld('Publisher', 'publisher', b.publisher)}
      ${fld('ISBN', 'isbn', b.isbn, 'text', 'inputmode="numeric" autocomplete="off"')}
      ${wish ? '' : `<div class="two">${fld('Purchase date', 'purchaseDate', b.purchaseDate || '', 'date')}${fld('Price', 'price', b.price, 'text', 'inputmode="decimal"')}</div>
      ${fld('Recommended by', 'recommendedBy', b.recommendedBy, 'text', 'autocomplete="off"')}`}
      ${area('Description', 'description', b.description)}
    </details>
    <datalist id="dlAuthor">${opts('author').map(v => `<option value="${esc(v)}">`).join('')}</datalist>
    <datalist id="dlCat">${opts('category').map(v => `<option value="${esc(v)}">`).join('')}</datalist>
    <datalist id="dlLang">${[...new Set([...opts('language'), 'English'])].map(v => `<option value="${esc(v)}">`).join('')}</datalist>`;
  sheet(html, async fd => {
    const title = (fd.title || '').trim(); if (!title) return 'Please add a title.';
    const pg = int(fd.pages); let cp = wish ? 0 : int(fd.currentPage);
    if (fd.pages !== '' && num(fd.pages) < 0) return 'Total pages cannot be negative.';
    if (pg && cp > pg) return `Current page can't be more than the book's ${pg} pages.`;
    if (fd.genreSel === '__new' && !(fd.genreNew || '').trim()) return 'Type the new genre, or choose one from the list.';
    const genre = genreFrom(fd);
    const st = wish ? 'want' : fd.status || 'want';
    let start = wish ? '' : fd.startDate || '', end = wish ? '' : fd.endDate || '';
    if (st === 'completed') { end = end || today(); if (pg) cp = pg; }
    if (st === 'reading' && !start) start = today();
    if (start && end && end < start) return 'The completion date is before the start date.';
    const dup = !id && inLibrary(title, (fd.author || '').trim());
    if (dup && !o.dupOk) { o.dupOk = true; return `“${dup.title}” is already ${dup.wish ? 'in your wishlist' : 'in your library'}. Tap ${wish ? 'Add' : 'Add book'} again to add it anyway.`; }
    if (pending) {
      try { const r = await assets.upload(pending); if (b.coverId && b.coverId !== r.id) assets.delete(b.coverId).catch(() => {}); coverId = r.id; }
      catch (e) { return (e && e.message) ? 'The cover could not be saved: ' + e.message : 'The cover could not be saved. Please try again.'; }
    } else if (!coverId && b.coverId && assets) assets.delete(b.coverId).catch(() => {});
    const t = s => (s || '').trim();
    const data = {...strip(b), kind: 'book', title, author: t(fd.author), status: st, format: fd.format || 'Physical', pages: pg, currentPage: cp,
      startDate: start, endDate: st === 'completed' || end ? end : '', genre, category: t(fd.category), language: t(fd.language),
      year: t(fd.year), publisher: t(fd.publisher), isbn: t(fd.isbn), purchaseDate: wish ? b.purchaseDate || '' : fd.purchaseDate || '', price: t(fd.price),
      description: t(fd.description), coverId, addedAt: b.addedAt || Date.now(), updatedAt: Date.now(), rating: int(b.rating), review: b.review || ''};
    if ('recommendedBy' in fd) data.recommendedBy = t(fd.recommendedBy);
    if (wish) Object.assign(data, {wish: true, priority: PRIORITY[fd.priority] ? fd.priority : 'medium', whyRead: t(fd.whyRead), purchase: PURCHASE[fd.purchase] ? fd.purchase : 'none'});
    const nid = id || newId('b');
    put(nid, data);
    if (!id) toast(wish ? `Added “${title}” to your wishlist.` : `Added “${title}”.`, 'Open', () => openBook(nid));
  }, {
    ok: id ? 'Save' : wish ? 'Add' : 'Add book', focus: !id,
    init: f => {
      const showCover = blob => { const u = URL.createObjectURL(blob); f.querySelector('#cv').innerHTML = `<div class="cover"><img src="${u}" alt=""></div>`; const rm = f.querySelector('#rmCover'); if (rm) rm.hidden = false; };
      for (const sel of ['#coverFile', '#coverCam']) {
        const file = f.querySelector(sel);
        file && file.addEventListener('change', async () => {
          const fl = file.files[0]; if (!fl) return;
          try { pending = await shrink(fl); showCover(pending); }
          catch { $('#ferr').textContent = "That photo couldn't be read. Try another one."; }
          file.value = '';
        });
      }
    },
    onAction: (a, f) => { if (a === 'rmCover') { pending = null; coverId = ''; f.querySelector('#cv').innerHTML = cover({title: f.elements.title.value, author: f.elements.author.value}); f.querySelector('#rmCover').hidden = true; } }
  });
}

function afterProgress(bookId) {
  const b = byId.get(bookId);
  if (b && pages(b) && cur(b) >= pages(b) && b.status !== 'completed') setTimeout(() => completeSheet(bookId, true), 250);
}

function updateBook(id, changes) {
  const b = byId.get(id); if (!b) return;
  put(id, {...strip(b), ...changes, updatedAt: Date.now()});
  if (['reading', 'completed', 'dropped'].includes(changes.status) && Q.includes(id)) put('queue', {kind: 'queue', ids: Q.filter(q => q !== id)});
}

function startReadingSheet(id) {
  const b = byId.get(id);
  sheet(`<h2>${b.status === 'want' ? 'Start reading' : 'Resume reading'}</h2><p class="mute small" style="margin:0">${esc(b.title)}</p>
    <div class="two">${fld('Start date', 'startDate', b.startDate || today(), 'date')}${fld('Current page', 'currentPage', cur(b) || 0, 'number', 'inputmode="numeric" min="0"')}</div>`, fd => {
    const cp = int(fd.currentPage); if (pages(b) && cp > pages(b)) return `Current page can't be more than ${pages(b)}.`;
    updateBook(id, {status: 'reading', startDate: fd.startDate || today(), currentPage: cp, endDate: ''});
    toast(`“${b.title}” is now in Currently reading.`);
  }, {ok: 'Start reading'});
}

function logPage(id, raw) {
  const b = byId.get(id); if (!b) return 'That book is no longer in your library.';
  if (raw === '' || raw == null) return 'Enter a page number.';
  const old = cur(b), p = int(raw);
  if (pages(b) && p > pages(b)) return `This book has ${pages(b)} pages, so the page can't be higher than that.`;
  if (p > old) put(newId('s'), {kind: 'session', bookId: id, date: today(), startPage: old, endPage: p, pages: p - old, minutes: 0, notes: '', source: 'update', createdAt: Date.now()});
  updateBook(id, {currentPage: p, status: b.status === 'want' || b.status === 'hold' ? 'reading' : b.status, startDate: b.startDate || today()});
  afterProgress(id);
  return '';
}
function pageUpdateSheet(id) {
  const b = byId.get(id), old = cur(b);
  sheet(`<h2>Update page</h2><p class="mute small" style="margin:0">${esc(b.title)} · you're on page ${old}${pages(b) ? ' of ' + pages(b) : ''}</p>
    ${fld('Page you are on now', 'page', old || '', 'number', 'inputmode="numeric" min="0"')}`, fd => logPage(id, fd.page), {ok: 'Save page'});
}

function sessionSheet(bookId, sid, prefill = {}) {
  const s = sid ? S.find(x => x.id === sid) : null;
  const bid = s ? s.bookId : bookId;
  const b = byId.get(bid);
  const v = s || {date: today(), startPage: cur(b), endPage: '', minutes: '', notes: '', ...prefill};
  const fromTimer = !!prefill.fromTimer;
  sheet(`<h2>${s ? 'Edit session' : fromTimer ? 'Save this session' : 'Log a reading session'}</h2><p class="mute small" style="margin:0">${esc(b.title)}${pages(b) ? ' · ' + pages(b) + ' pages' : ''}</p>
    ${fld('Date', 'date', v.date, 'date')}
    <div class="two">${fld('Start page', 'startPage', v.startPage, 'number', 'inputmode="numeric" min="0"')}${fld('End page', 'endPage', v.endPage, 'number', 'inputmode="numeric" min="0"')}</div>
    <p class="small mute" id="pr" style="margin:8px 0 0"></p>
    ${fld('Minutes read', 'minutes', v.minutes, 'number', 'inputmode="numeric" min="0"')}
    ${area('Session notes', 'notes', v.notes, 'placeholder="A thought, a lesson, a line worth remembering"')}`, fd => {
    if (!fd.date) return 'Pick a date.';
    if (fd.endPage === '') return 'Enter the page you finished on.';
    const sp = int(fd.startPage), ep = int(fd.endPage);
    if (ep < sp) return 'The end page is before the start page.';
    if (pages(b) && ep > pages(b)) return `This book has ${pages(b)} pages, so the end page can't be higher.`;
    const data = {kind: 'session', bookId: bid, date: fd.date, startPage: sp, endPage: ep, pages: ep - sp, minutes: Math.round(num(fd.minutes)), notes: (fd.notes || '').trim(), source: s ? (s.source === 'update' ? 'manual' : s.source) : fromTimer ? 'timer' : 'manual', createdAt: s ? s.createdAt : Date.now()};
    if (s && s.startedAt) data.startedAt = s.startedAt; else if (fromTimer && prefill.startedAt) data.startedAt = prefill.startedAt;
    put(sid || newId('s'), data);
    if (fromTimer) del('timer');
    const ch = {};
    if (ep > cur(b)) ch.currentPage = ep;
    if (b.status === 'want' || b.status === 'hold') ch.status = 'reading';
    if (!b.startDate || fd.date < b.startDate) ch.startDate = fd.date;
    if (Object.keys(ch).length) updateBook(bid, ch);
    afterProgress(bid);
  }, {
    ok: 'Save session',
    extra: s ? `<button class="btn danger" type="button" data-sheet="delS">Delete</button>` : fromTimer ? `<button class="btn danger" type="button" data-sheet="discard">Discard</button>` : '',
    focus: !s,
    init: f => { const upd = () => { const E = f.elements, d = int(E.endPage.value) - int(E.startPage.value); f.querySelector('#pr').textContent = E.endPage.value !== '' && d >= 0 ? plural(d, 'page') + ' read' : ''; }; f.addEventListener('input', upd); upd(); if (fromTimer) setTimeout(() => f.elements.endPage.focus(), 60); },
    onAction: a => {
      if (a === 'delS') confirmSheet('Delete this session?', `This removes the ${fmtD(s.date)} session (${plural(int(s.pages), 'page')}${num(s.minutes) ? ', ' + fmtMin(s.minutes) : ''}) from your history and totals. Your current page stays as it is, and you can change it with Update page.`, 'Delete', () => del(sid));
      if (a === 'discard') confirmSheet('Discard this timer?', 'The time on the timer will not be saved.', 'Discard', () => del('timer'));
    }
  });
}

function completeSheet(id, reached) {
  const b = byId.get(id);
  let rating = int(b.rating);
  sheet(`<h2>${reached ? 'You reached the last page' : 'Mark as completed'}</h2><p class="mute small" style="margin:0">${esc(b.title)}${reached ? ' · mark it completed?' : ''}</p>
    ${fld('Completion date', 'endDate', b.endDate || today(), 'date')}
    <div class="fld"><span>Your rating</span><div class="stars" id="rs">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-sheet="r${n}" aria-label="${n} star${n > 1 ? 's' : ''}" class="${n <= rating ? 'on' : ''}">${STAR}</button>`).join('')}</div></div>
    ${area('Your review', 'review', b.review, 'placeholder="What stayed with you? Would you recommend it?"')}`, fd => {
    const end = fd.endDate || today();
    if (b.startDate && end < b.startDate) return 'The completion date is before the start date.';
    updateBook(id, {status: 'completed', endDate: end, currentPage: pages(b) || cur(b), rating, review: (fd.review || '').trim(), startDate: b.startDate || end});
    const y = end.slice(0, 4), n = completedIn(y + '-01-01', y + '-12-31').length, t = annualTarget(y);
    const msg = t ? `Book ${n} of ${t} for ${y}. Well done.` : `Completed. Well done.`, nx = Q.find(q => q !== id);
    if (nx) toast(`${msg} Up next: ${byId.get(nx).title}.`, 'Start it', () => startReadingSheet(nx)); else toast(msg);
  }, {ok: 'Mark completed', focus: false, onAction: (a, f) => { if (a[0] === 'r') { rating = int(a.slice(1)); f.querySelectorAll('#rs button').forEach((el, i) => el.classList.toggle('on', i < rating)); } }});
}

function reviewSheet(id) {
  const b = byId.get(id);
  sheet(`<h2>Your review</h2><p class="mute small" style="margin:0">${esc(b.title)}</p>${area('Review', 'review', b.review, 'placeholder="What stayed with you? Would you recommend it?"')}`, fd => { updateBook(id, {review: (fd.review || '').trim()}); });
}

function filterSheet() {
  sheet(`<h2>Filter books</h2>
    ${sel('Genre', 'genre', [['', 'Any genre'], ...[...new Map(opts('genre').map(v => [gkey(v), sameGenre(v)])).values()].sort().map(v => [v, v])], ui.genre)}
    ${sel('Author', 'author', [['', 'Any author'], ...opts('author').map(v => [v, v])], ui.author)}
    ${sel('Format', 'format', [['', 'Any format'], ...FORMATS.map(v => [v, v])], ui.format)}`, fd => { ui.genre = fd.genre; ui.author = fd.author; ui.format = fd.format; render(); },
  {ok: 'Show books', focus: false, extra: `<button class="btn ghost" type="button" data-sheet="clear">Clear</button>`, onAction: a => { if (a === 'clear') { ui.genre = ui.author = ui.format = ''; closeSheet(); render(); } }});
}

function goalsSheet() {
  const y = year(), ny = String(+y + 1);
  sheet(`<h2>Edit goals</h2><p class="mute small" style="margin:0">Leave a box empty to switch that goal off.</p>
    <div class="two">${fld(`Books to finish in ${y}`, 'annual', annualTarget(y) || '', 'number', 'inputmode="numeric" min="0"')}${fld(`Books to finish in ${ny}`, 'annualNext', annualTarget(ny) || '', 'number', 'inputmode="numeric" min="0"')}</div>
    <div class="two">${fld('Books a month', 'monthly', G.monthly || '', 'number', 'inputmode="numeric" min="0"')}${fld('Pages a week', 'weeklyPages', G.weeklyPages || '', 'number', 'inputmode="numeric" min="0"')}</div>
    <div class="two">${fld('Pages a day', 'dailyPages', G.dailyPages || '', 'number', 'inputmode="numeric" min="0"')}${fld('Minutes a day', 'dailyMinutes', G.dailyMinutes || '', 'number', 'inputmode="numeric" min="0"')}</div>`, fd => {
    const g = {...G, kind: 'goals', annual: {...G.annual, [y]: int(fd.annual)}, monthly: int(fd.monthly), weeklyPages: int(fd.weeklyPages), dailyPages: int(fd.dailyPages), dailyMinutes: int(fd.dailyMinutes)};
    g.annual[ny] = int(fd.annualNext);
    if (!g.annual[y]) delete g.annual[y];
    if (!g.annual[ny]) delete g.annual[ny];
    put('goals', g);
  });
}

function challengeSheet(cid) {
  const c = cid ? G.challenges.find(x => x.id === cid) : {name: '', metric: 'books', target: '', start: today(), end: addDays(today(), 30)};
  sheet(`<h2>${cid ? 'Edit challenge' : 'New challenge'}</h2>
    ${fld('Name', 'name', c.name, 'text', 'placeholder="Summer of classics"')}
    <div class="two">${fld('Target', 'target', c.target, 'number', 'inputmode="numeric" min="1"')}${sel('Measure', 'metric', [['books', 'Books completed'], ['pages', 'Pages read'], ['minutes', 'Minutes read'], ['hours', 'Hours read']], c.metric)}</div>
    <div class="two">${fld('Starts', 'start', c.start, 'date')}${fld('Ends', 'end', c.end, 'date')}</div>`, fd => {
    const name = (fd.name || '').trim(); if (!name) return 'Give the challenge a name.';
    if (int(fd.target) < 1) return 'Set a target of at least 1.';
    if (!fd.start || !fd.end || fd.end < fd.start) return 'Check the dates: the end must be on or after the start.';
    const nc = {id: cid || newId('c'), name, metric: fd.metric, target: int(fd.target), start: fd.start, end: fd.end};
    const list = cid ? G.challenges.map(x => x.id === cid ? nc : x) : [...G.challenges, nc];
    put('goals', {...G, kind: 'goals', challenges: list});
  }, {extra: cid ? `<button class="btn danger" type="button" data-sheet="delC">Delete</button>` : '', onAction: a => { if (a === 'delC') confirmSheet('Delete this challenge?', `“${esc(c.name)}” will be removed. Your books and sessions are not affected.`, 'Delete', () => put('goals', {...G, kind: 'goals', challenges: G.challenges.filter(x => x.id !== cid)})); }});
}

function deleteBookSheet(id) {
  const b = byId.get(id), ss = sessionsOf(id), ii = ideasOf(id), jj = J.filter(j => j.bookId === id), cc = CH.filter(c => c.bookId === id), sm = SUM.get(id), kk = K.filter(k => (k.books || []).includes(id));
  const p = ss.reduce((t, s) => t + int(s.pages), 0), m = ss.reduce((t, s) => t + num(s.minutes), 0);
  const parts = [ss.length ? `its ${plural(ss.length, 'reading session')} (${p.toLocaleString()} pages${m ? ', ' + fmtMin(m) : ''} of history)` : '', ii.length ? plural(ii.length, 'highlight') : '', jj.length ? plural(jj.length, 'journal entry').replace('entrys', 'entries') : '', cc.length ? plural(cc.length, 'chapter note') : '', sm ? 'its summary' : '', b.review || b.rating ? 'your rating and review' : '', b.coverId ? 'its cover photo' : ''].filter(Boolean);
  const list = parts.length > 1 ? parts.slice(0, -1).join(', ') + ' and ' + parts[parts.length - 1] : parts[0];
  confirmSheet(b.wish ? 'Remove from wishlist?' : 'Delete this book?', b.wish ? `“${esc(b.title)}” will be removed from your wishlist. This can't be undone.` : `This permanently removes “${esc(b.title)}”${list ? ', along with ' + esc(list) : ''}. Your totals, streak and goal progress will no longer count it.${kk.length ? ` ${plural(kk.length, 'learning')} in your knowledge base stay${kk.length === 1 ? 's' : ''}, without the link to this book.` : ''} This can't be undone.`, b.wish ? 'Remove' : 'Delete book', () => {
    if (T && T.bookId === id) del('timer');
    for (const s of ss) del(s.id);
    for (const x of ii) { unlinkIdea(x.id); del(x.id); }
    for (const x of [...jj, ...cc]) del(x.id);
    if (sm) del(sm.id);
    for (const k of K.filter(k => (k.books || []).includes(id))) put(k.id, {...strip(k), books: k.books.filter(x => x !== id)});
    if (Q.includes(id)) put('queue', {kind: 'queue', ids: Q.filter(q => q !== id)});
    if (b.coverId && assets) assets.delete(b.coverId).catch(() => {});
    ui.book = null; del(id); toast(b.wish ? `Removed “${b.title}”.` : `Deleted “${b.title}”.`);
  });
}

function backupData() {
  const files = {};
  for (const v of docs.values()) for (const k of ['coverId', 'photoId']) if (v && v[k] && FILES.has(v[k])) files[v[k]] = FILES.get(v[k]);
  return JSON.stringify({app: 'my-reading-tracker', version: 3, exported: new Date().toISOString(), docs: Object.fromEntries(docs), files});
}
const RESTORE_KINDS = ['book', 'session', 'goals', 'timer', 'idea', 'queue', 'suggest', 'journal', 'chapter', 'summary', 'concept', 'collection', 'profile'];
function restoreText(text) {
  let parsed; try { parsed = JSON.parse(String(text || '').trim()); } catch { return "That isn't a backup from this app."; }
  if (!parsed || parsed.app !== 'my-reading-tracker' || !parsed.docs || typeof parsed.docs !== 'object') return "That isn't a backup from this app.";
  const entries = Object.entries(parsed.docs).filter(([k, v]) => /^[A-Za-z0-9_.~:@+-]{1,120}$/.test(k) && v && typeof v === 'object' && RESTORE_KINDS.includes(v.kind || (k === 'goals' ? 'goals' : k === 'profile' ? 'profile' : '')));
  if (!entries.length) return 'That backup has nothing to restore.';
  const nb = entries.filter(([, v]) => v.kind === 'book').length, ni = entries.filter(([, v]) => ['idea', 'journal', 'chapter', 'summary', 'concept'].includes(v.kind)).length;
  confirmSheet('Restore this backup?', `This adds or replaces ${plural(entries.length, 'record')} from the backup (${plural(nb, 'book')}${ni ? ', ' + plural(ni, 'note') : ''}). Books you added since the backup stay.`, 'Restore', async () => {
    const files = parsed.files && typeof parsed.files === 'object' ? Object.entries(parsed.files).filter(([k, v]) => /^[A-Za-z0-9_.~:@+-]{1,120}$/.test(k) && typeof v === 'string' && /^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(v)) : [];
    for (const [k, v] of files) { try { await saveFileLocal(k, v); } catch {} }
    for (const [k, v] of entries) put(k, {...v, kind: v.kind || (k === 'profile' ? 'profile' : 'goals')}); toast('Backup restored.'); });
  return KEEP;
}
function backupSheet() {
  sheet(`<h2>Back up or restore</h2><p class="small mute" style="margin:0">Your backup holds ${plural(B.length, 'book')}, ${plural(S.length, 'session')}, ${plural(I.length, 'highlight')}, ${plural(J.length, 'journal entry').replace('entrys', 'entries')}, ${plural(CH.length + SUM.size, 'book note')}, ${plural(K.length, 'learning')}, your goals and settings. It includes your cover photos.</p><p class="small mute" style="margin:8px 0 0">Everything lives only on this phone, so save a backup to Files or iCloud Drive now and then.</p>
    ${dl ? `<button class="btn full" type="button" data-sheet="file" style="margin-top:14px">Save backup file</button>` : ''}
    <button class="btn ghost full" type="button" data-sheet="copy" style="margin-top:10px">Copy backup as text</button>
    <h3 style="margin-top:22px">Restore</h3>
    <label class="btn ghost full" style="margin-top:10px;cursor:pointer">Choose a backup file<input id="bkFile" type="file" accept=".json,.txt,application/json,text/plain" hidden></label>
    ${area('Or paste a backup', 'paste', '', 'placeholder="Paste backup text here"')}`, fd => restoreText(fd.paste), {
    ok: 'Restore pasted text', focus: false,
    init: f => { const inp = f.querySelector('#bkFile'); inp.addEventListener('change', async () => { const fl = inp.files[0]; if (!fl) return; let txt = ''; try { txt = await fl.text(); } catch { $('#ferr').textContent = "That file couldn't be read."; return; } const r = restoreText(txt); if (r && r !== KEEP) $('#ferr').textContent = r; inp.value = ''; }); },
    onAction: async a => {
      if (a === 'copy') { try { await navigator.clipboard.writeText(backupData()); toast('Backup copied.'); } catch { toast("Copying isn't allowed here. Save a backup file instead."); } }
      if (a === 'file') {
        try { await dl.save({filename: `reading-tracker-backup-${today()}.json`, data: backupData()}); toast('Backup file saved.'); }
        catch (e) { const c = e && e.code; toast(c === 'declined' ? 'Backup file not saved.' : c === 'rate_limited' ? 'Please wait a moment, then try again.' : c === 'host_unavailable' ? "This app can't save files. Open the page in a browser, or copy the backup instead." : "The file couldn't be saved here. Copy the backup instead."); }
      }
    }});
}

function ideaSheet(bookId, iid) {
  if (!B.length) return toast('Add a book first.');
  const x = iid ? I.find(v => v.id === iid) : {type: 'highlight', bookId: bookId || defaultBook(), text: '', page: '', chapter: '', tag: '', topic: '', thoughts: '', fav: false};
  if (!x) return;
  const tags = [...new Set(I.flatMap(v => listOf(v.tag)))];
  sheet(`<h2>${iid ? 'Edit highlight' : 'Save a highlight'}</h2>
    ${sel('Book', 'bookId', bookOptions(), x.bookId)}
    <div class="fld"><span>Type</span><div class="segf">${Object.entries(IDEA_TYPES).map(([k, l]) => `<label><input type="radio" name="type" value="${k}" ${k === x.type ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div></div>
    ${area('Text', 'text', x.text, 'placeholder="The passage, quote or lesson"')}
    <div class="two">${fld('Page', 'page', x.page, 'text', 'inputmode="numeric" autocomplete="off"')}${fld('Chapter', 'chapter', x.chapter, 'text', 'autocomplete="off"')}</div>
    ${area('Your interpretation (optional)', 'thoughts', x.thoughts, 'placeholder="What it means to you, or how you will use it"')}
    <div class="two"><label class="fld"><span>Topic</span><input name="topic" value="${esc(x.topic)}" list="dlTopicI" autocomplete="off" placeholder="Productivity"></label>${fld('Tags', 'tag', x.tag, 'text', 'list="dlTag" autocomplete="off" placeholder="habits, work"')}</div>
    <label class="check"><input type="checkbox" name="fav" ${x.fav ? 'checked' : ''}><span>Favourite</span></label>
    ${!iid ? `<label class="check"><input type="checkbox" name="toKb"><span>Also save as a learning in my knowledge base</span></label>` : ''}
    <datalist id="dlTag">${tags.map(v => `<option value="${esc(v)}">`).join('')}</datalist><datalist id="dlTopicI">${allTopics().map(v => `<option value="${esc(v)}">`).join('')}</datalist>`, fd => {
    const text = (fd.text || '').trim(); if (!text) return 'Add the text you want to keep.';
    if (!byId.has(fd.bookId)) return 'Pick a book.';
    const nid = iid || newId('i'), topic = (fd.topic || '').trim().slice(0, 60);
    put(nid, {kind: 'idea', bookId: fd.bookId, type: IDEA_TYPES[fd.type] ? fd.type : 'note', text: text.slice(0, 4000), page: (fd.page || '').trim().slice(0, 40), chapter: (fd.chapter || '').trim().slice(0, 120), tag: listOf(fd.tag).join(', ').slice(0, 200), topic, thoughts: (fd.thoughts || '').trim().slice(0, 4000), fav: fd.fav === 'on', createdAt: x.createdAt || Date.now(), updatedAt: Date.now()});
    if (fd.toKb === 'on') setTimeout(() => conceptSheet(null, {title: text.length > 80 ? text.slice(0, 80) + '…' : text, text: (fd.thoughts || '').trim(), topic, books: [fd.bookId], ideas: [nid]}), 60);
    else if (!iid) toast(I.length === 1 ? 'Saved. It will come back in your daily review on Home.' : 'Saved.');
  }, {ok: iid ? 'Save' : 'Save highlight', focus: false,
    init: f => setTimeout(() => f.elements.text.focus({preventScroll: true}), 60),
    extra: iid ? `<button class="btn danger" type="button" data-sheet="delI">Delete</button>` : '',
    onAction: a => { if (a === 'delI') confirmSheet('Delete this highlight?', 'It will be removed from your notes, daily review, and any learning or collection it is linked to. This can\u2019t be undone.', 'Delete', () => { unlinkIdea(iid); del(iid); }); }});
}
function unlinkIdea(iid) {
  for (const k of K) if ((k.ideas || []).includes(iid)) put(k.id, {...strip(k), ideas: k.ideas.filter(x => x !== iid)});
  for (const c of COL) if ((c.items || []).includes(iid)) put(c.id, {...strip(c), items: c.items.filter(x => x !== iid)});
}
function setQueue(ids) { put('queue', {kind: 'queue', ids}); }
function queueAddSheet() {
  const cands = L.filter(b => !Q.includes(b.id) && (b.status === 'want' || b.status === 'hold')).sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0));
  if (!cands.length) return toast('Every Want to read book is already in Up next.');
  sheet(`<h2>Add to Up next</h2><p class="small mute" style="margin:0">Books from Want to read and On hold. They join the end of the list.</p>
    <div class="picks">${cands.map(b => `<label class="check"><input type="checkbox" name="q" value="${b.id}"><span>${esc(b.title)}${b.author ? ` <small class="mute">${esc(b.author)}</small>` : ''}</span></label>`).join('')}</div>`, (fd, form) => {
    const ids = [...form.querySelectorAll('input[name=q]:checked')].map(e => e.value);
    if (!ids.length) return 'Tick at least one book.';
    setQueue([...Q, ...ids]); toast(`Added ${plural(ids.length, 'book')} to Up next.`);
  }, {ok: 'Add', focus: false});
}

// ---------- journal, book notes, knowledge ----------
const bookOptions = (blank) => [...(blank ? [['', blank]] : []), ...B.slice().sort((a, b) => (a.title || '').localeCompare(b.title || '')).map(b => [b.id, b.title + (b.wish ? ' (wishlist)' : '')])];
const defaultBook = () => (readingNow()[0] || L.slice().sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0] || B[0] || {}).id || '';
function journalSheet(bookId, jid) {
  const j = jid ? J.find(x => x.id === jid) : {bookId: bookId ?? defaultBook(), date: today(), category: 'general', title: '', text: '', tags: ''};
  if (!j) return;
  sheet(`<h2>${jid ? 'Edit journal entry' : 'New journal entry'}</h2>
    ${sel('Book', 'bookId', bookOptions('Not about one book'), j.bookId || '')}
    <div class="two">${fld('Date', 'date', j.date || today(), 'date')}${sel('Category', 'category', Object.entries(JOURNAL_CATS), j.category || 'general')}</div>
    ${fld('Title (optional)', 'title', j.title, 'text', 'autocomplete="off"')}
    ${area('Entry', 'text', j.text, 'placeholder="What you noticed, learned, or want to ask" style="min-height:150px"')}
    ${fld('Tags', 'tags', j.tags, 'text', 'placeholder="habits, chapter 3" autocomplete="off"')}`, fd => {
    const text = (fd.text || '').trim(); if (!text) return 'Write something first.';
    if (!fd.date) return 'Pick a date.';
    if (fd.bookId && !byId.has(fd.bookId)) return 'Pick a book.';
    put(jid || newId('j'), {kind: 'journal', bookId: fd.bookId || '', date: fd.date, category: JOURNAL_CATS[fd.category] ? fd.category : 'general', title: (fd.title || '').trim().slice(0, 200), text: text.slice(0, 20000), tags: listOf(fd.tags).join(', ').slice(0, 300), createdAt: j.createdAt || Date.now(), updatedAt: Date.now()});
    if (!jid) toast('Journal entry saved.');
  }, {ok: 'Save entry', focus: false, init: f => setTimeout(() => f.elements.text.focus({preventScroll: true}), 60),
    extra: jid ? `<button class="btn danger" type="button" data-sheet="del">Delete</button>` : '',
    onAction: a => { if (a === 'del') confirmSheet('Delete this journal entry?', 'It will be removed from your journal. This can\u2019t be undone.', 'Delete', () => del(jid)); }});
}
function chapterSheet(bookId, cid) {
  const c = cid ? CH.find(x => x.id === cid) : {bookId: bookId || defaultBook(), chapter: '', text: '', takeaway: ''};
  if (!c) return;
  const nextN = c.bookId ? CH.filter(x => x.bookId === c.bookId).length + 1 : 1;
  sheet(`<h2>${cid ? 'Edit chapter note' : 'Chapter note'}</h2>
    ${cid || bookId ? `<p class="mute small" style="margin:0">${esc((byId.get(c.bookId) || {}).title || '')}</p><input type="hidden" name="bookId" value="${esc(c.bookId)}">` : sel('Book', 'bookId', bookOptions(), c.bookId)}
    ${fld('Chapter', 'chapter', c.chapter || (cid ? '' : 'Chapter ' + nextN), 'text', 'autocomplete="off"')}
    ${area('Notes', 'text', c.text, 'placeholder="Key points, concepts and anything worth remembering" style="min-height:150px"')}
    ${area('Takeaway (optional)', 'takeaway', c.takeaway, 'placeholder="One thing to do or remember from this chapter"')}`, fd => {
    const text = (fd.text || '').trim(), tk = (fd.takeaway || '').trim();
    if (!text && !tk) return 'Write a note or a takeaway.';
    if (!byId.has(fd.bookId)) return 'Pick a book.';
    put(cid || newId('ch'), {kind: 'chapter', bookId: fd.bookId, chapter: (fd.chapter || '').trim().slice(0, 120) || 'Chapter', text: text.slice(0, 20000), takeaway: tk.slice(0, 4000), createdAt: c.createdAt || Date.now(), updatedAt: Date.now()});
    if (!cid) toast('Chapter note saved.');
  }, {focus: false, init: f => setTimeout(() => f.elements.text.focus({preventScroll: true}), 60),
    extra: cid ? `<button class="btn danger" type="button" data-sheet="del">Delete</button>` : '',
    onAction: a => { if (a === 'del') confirmSheet('Delete this chapter note?', 'It will be removed from the book. This can\u2019t be undone.', 'Delete', () => del(cid)); }});
}
function pickBookSheet(title, list, fn) {
  if (!list.length) return toast('Add a book first.');
  if (list.length === 1) return fn(list[0].id);
  sheet(`<h2>${title}</h2>${sel('Book', 'bookId', list.map(b => [b.id, b.title]), list[0].id)}`, fd => { setTimeout(() => fn(fd.bookId), 30); }, {ok: 'Next', focus: false});
}
function summarySheet(bookId) {
  if (!bookId) return pickBookSheet('Which book?', [...readingNow(), ...L.filter(b => b.status !== 'reading').sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))], summarySheet);
  const b = byId.get(bookId), sm = SUM.get(bookId) || {};
  sheet(`<h2>Book summary</h2><p class="mute small" style="margin:0">${esc(b.title)} · fill in any parts you like</p>
    ${SUMMARY_PARTS.map(([k, l, ph]) => area(l, k, sm[k], `placeholder="${esc(ph)}"`)).join('')}
    <p class="small mute" style="margin:12px 0 0">Your overall review is kept with your rating on the book page.</p>`, fd => {
    const data = {kind: 'summary', bookId, createdAt: sm.createdAt || Date.now(), updatedAt: Date.now()};
    let any = false; for (const [k] of SUMMARY_PARTS) { data[k] = (fd[k] || '').trim().slice(0, 20000); if (data[k]) any = true; }
    const sid = sm.id || 'sum-' + bookId;
    if (!any) { if (sm.id) del(sid); return; }
    put(sid, data); toast('Summary saved.');
  }, {focus: false});
}
function conceptSheet(kid, pre = {}) {
  const k = kid ? K.find(x => x.id === kid) : {title: '', text: '', topic: '', tags: '', books: [], ideas: [], related: [], ...pre};
  if (!k) return;
  const inCols = COL.filter(c => (c.items || []).includes(kid)).map(c => c.id);
  const picks = (name, items, chosen, empty) => items.length ? `<div class="picks scrollpick">${items.map(([v, l, s]) => `<label class="check"><input type="checkbox" name="${name}" value="${esc(v)}" ${chosen.includes(v) ? 'checked' : ''}><span>${esc(l)}${s ? ` <small class="mute">${esc(s)}</small>` : ''}</span></label>`).join('')}</div>` : `<p class="small mute">${empty}</p>`;
  const ideaOpts = I.map(x => [x.id, x.text.length > 90 ? x.text.slice(0, 90) + '…' : x.text, (byId.get(x.bookId) || {}).title]);
  sheet(`<h2>${kid ? 'Edit learning' : 'New learning'}</h2>
    ${fld('Learning', 'title', k.title, 'text', 'placeholder="Small habits compound" autocomplete="off"')}
    ${area('In your own words', 'text', k.text, 'placeholder="What it means and how you use it"')}
    <div class="two"><label class="fld"><span>Topic</span><input name="topic" value="${esc(k.topic)}" list="dlTopic" autocomplete="off" placeholder="Productivity"></label>${fld('Tags', 'tags', k.tags, 'text', 'autocomplete="off"')}</div>
    <datalist id="dlTopic">${allTopics().map(v => `<option value="${esc(v)}">`).join('')}</datalist>
    <details class="more" ${(k.books || []).length ? 'open' : ''}><summary>From books</summary>${picks('books', bookOptions(), k.books || [], 'No books yet.')}</details>
    <details class="more" ${(k.ideas || []).length ? 'open' : ''}><summary>Linked highlights</summary>${picks('ideas', ideaOpts, k.ideas || [], 'Save highlights from your books to link them here.')}</details>
    <details class="more" ${(k.related || []).length ? 'open' : ''}><summary>Related learnings</summary>${picks('related', K.filter(o => o.id !== kid).map(o => [o.id, o.title, o.topic]), k.related || [], 'Your other learnings will show here to connect.')}</details>
    ${COL.length ? `<details class="more" ${inCols.length ? 'open' : ''}><summary>Collections</summary>${picks('cols', COL.map(c => [c.id, c.name]), inCols, '')}</details>` : ''}`, (fd, form) => {
    const title = (fd.title || '').trim(); if (!title) return 'Name the learning.';
    const got = n => [...form.querySelectorAll(`input[name=${n}]:checked`)].map(e => e.value);
    const ideas = got('ideas'), books = [...new Set([...got('books'), ...ideas.map(i => (I.find(x => x.id === i) || {}).bookId).filter(Boolean)])];
    const nid = kid || newId('k');
    put(nid, {kind: 'concept', title: title.slice(0, 200), text: (fd.text || '').trim().slice(0, 20000), topic: (fd.topic || '').trim().slice(0, 60), tags: listOf(fd.tags).join(', ').slice(0, 300), books, ideas, related: got('related'), revisits: int(k.revisits), revisitedAt: k.revisitedAt || 0, createdAt: k.createdAt || Date.now(), updatedAt: Date.now()});
    const want = got('cols');
    for (const c of COL) { const has = (c.items || []).includes(nid), w = want.includes(c.id); if (has !== w) put(c.id, {...strip(c), kind: 'collection', items: w ? [...(c.items || []), nid] : (c.items || []).filter(x => x !== nid), updatedAt: Date.now()}); }
    if (!kid) toast('Learning saved.', 'Open', () => openConcept(nid));
  }, {focus: !kid, extra: kid ? `<button class="btn danger" type="button" data-sheet="del">Delete</button>` : '',
    onAction: a => { if (a === 'del') confirmSheet('Delete this learning?', 'It will be removed from your knowledge base and any collections. The books and highlights it links to stay.', 'Delete', () => { for (const c of COL) if ((c.items || []).includes(kid)) put(c.id, {...strip(c), kind: 'collection', items: c.items.filter(x => x !== kid)}); for (const o of K) if ((o.related || []).includes(kid)) put(o.id, {...strip(o), related: o.related.filter(x => x !== kid)}); ui.concept = null; del(kid); }); }});
}
function collectionSheet(id) {
  const c = id ? COL.find(x => x.id === id) : {name: '', description: '', items: []};
  sheet(`<h2>${id ? 'Edit collection' : 'New collection'}</h2>${fld('Name', 'name', c.name, 'text', 'placeholder="Ideas for my team" autocomplete="off"')}${fld('Description (optional)', 'description', c.description, 'text', 'autocomplete="off"')}`, fd => {
    const name = (fd.name || '').trim(); if (!name) return 'Give it a name.';
    const nid = id || newId('col');
    put(nid, {kind: 'collection', name: name.slice(0, 120), description: (fd.description || '').trim().slice(0, 300), items: c.items || [], createdAt: c.createdAt || Date.now(), updatedAt: Date.now()});
    if (!id) setTimeout(() => { ui.coll = nid; render(); scrollTo(0, 0); }, 30);
  }, {extra: id ? `<button class="btn danger" type="button" data-sheet="del">Delete</button>` : '',
    onAction: a => { if (a === 'del') confirmSheet('Delete this collection?', 'Only the collection goes. The learnings and highlights in it stay.', 'Delete', () => { ui.coll = null; del(id); }); }});
}
function collAddSheet(id) {
  const c = COL.find(x => x.id === id); if (!c) return;
  const have = c.items || [];
  const ks = K.filter(k => !have.includes(k.id)), is = I.filter(x => !have.includes(x.id));
  if (!ks.length && !is.length) return toast('Everything you have saved is already in this collection.');
  sheet(`<h2>Add to ${esc(c.name)}</h2>
    ${ks.length ? `<h3 style="margin-top:12px">Learnings</h3><div class="picks">${ks.map(k => `<label class="check"><input type="checkbox" name="it" value="${k.id}"><span>${esc(k.title)}${k.topic ? ` <small class="mute">${esc(k.topic)}</small>` : ''}</span></label>`).join('')}</div>` : ''}
    ${is.length ? `<h3 style="margin-top:16px">Highlights</h3><div class="picks">${is.map(x => `<label class="check"><input type="checkbox" name="it" value="${x.id}"><span>${esc(x.text.length > 100 ? x.text.slice(0, 100) + '…' : x.text)} <small class="mute">${esc((byId.get(x.bookId) || {}).title || '')}</small></span></label>`).join('')}</div>` : ''}`, (fd, form) => {
    const ids = [...form.querySelectorAll('input[name=it]:checked')].map(e => e.value);
    if (!ids.length) return 'Tick at least one item.';
    put(id, {...strip(c), kind: 'collection', items: [...have, ...ids], updatedAt: Date.now()}); toast(`Added ${plural(ids.length, 'item')}.`);
  }, {ok: 'Add', focus: false});
}
function moveToLibSheet(id) {
  const b = byId.get(id);
  sheet(`<h2>Move to your library</h2><p class="mute small" style="margin:0">${esc(b.title)}</p>
    <div class="fld"><span>Reading status</span><div class="segf">${[['want', 'Want to read'], ['reading', 'Start reading now']].map(([k, l], i) => `<label><input type="radio" name="status" value="${k}" ${!i ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div></div>
    <div class="fld"><span>Format</span><div class="segf">${FORMATS.map(f => `<label><input type="radio" name="format" value="${f}" ${f === (b.format || P.defaultFormat || 'Physical') ? 'checked' : ''}><span>${f}</span></label>`).join('')}</div></div>
    <div class="two">${fld('Purchase date', 'purchaseDate', b.purchaseDate || (b.purchase === 'have' || b.purchase === 'ordered' ? today() : ''), 'date')}${fld('Price', 'price', b.price, 'text', 'inputmode="decimal"')}</div>
    <label class="check"><input type="checkbox" name="queue"><span>Also add to Up next</span></label>`, fd => {
    const reading = fd.status === 'reading';
    updateBook(id, {wish: false, status: reading ? 'reading' : 'want', startDate: reading ? today() : '', format: fd.format || b.format, purchaseDate: fd.purchaseDate || '', price: (fd.price || '').trim(), purchase: b.purchase === 'none' ? 'none' : 'have', addedAt: Date.now(), movedAt: Date.now()});
    if (fd.queue === 'on' && !reading) setTimeout(() => setQueue([...Q.filter(q => q !== id), id]), 30);
    toast(`“${b.title}” is in your library${reading ? ' and Currently reading' : ''}.`, 'Open', () => openBook(id));
  }, {ok: 'Move', focus: false});
}
function cyclePurchase(id) {
  const b = byId.get(id); if (!b) return;
  const next = {none: 'tobuy', tobuy: 'ordered', ordered: 'have', have: 'none'}[b.purchase || 'none'];
  updateBook(id, {purchase: next}); toast(next === 'none' ? 'Taken off your buy list.' : `Marked ${PURCHASE[next].toLowerCase()}.`);
}
function profileSheet() {
  let photoId = P.photoId || '', pending = null;
  sheet(`<h2>Edit profile</h2>
    ${assets ? `<div class="coverpick fld"><div class="avatar sm" id="av">${photoId && blobSrc(photoId) ? `<img src="${esc(blobSrc(photoId))}" alt="">` : `<span>${esc((P.name || 'Me').slice(0, 1).toUpperCase())}</span>`}</div><div><label class="btn sm ghost" style="cursor:pointer">Choose photo<input id="pf" type="file" accept="image/*" hidden></label> <button class="link" type="button" data-sheet="rm" ${photoId ? '' : 'hidden'} id="pfrm">Remove</button></div></div>` : ''}
    ${fld('Name', 'name', P.name, 'text', 'autocomplete="name"')}
    ${area('About you (optional)', 'bio', P.bio, 'placeholder="What you like to read, and why"')}
    ${fld('Preferred genres', 'genres', P.genres, 'text', 'placeholder="Business, Psychology" autocomplete="off"')}`, async fd => {
    if (pending) { try { const r = await assets.upload(pending); if (P.photoId && P.photoId !== r.id) assets.delete(P.photoId).catch(() => {}); photoId = r.id; } catch { return "The photo couldn't be saved. Please try again."; } }
    else if (!photoId && P.photoId && assets) assets.delete(P.photoId).catch(() => {});
    saveProfile({name: (fd.name || '').trim().slice(0, 80), bio: (fd.bio || '').trim().slice(0, 600), genres: listOf(fd.genres).join(', ').slice(0, 300), photoId});
  }, {focus: false,
    init: f => { const i = f.querySelector('#pf'); i && i.addEventListener('change', async () => { const fl = i.files[0]; if (!fl) return; try { pending = await shrink(fl); f.querySelector('#av').innerHTML = `<img src="${URL.createObjectURL(pending)}" alt="">`; f.querySelector('#pfrm').hidden = false; } catch { $('#ferr').textContent = "That photo couldn't be read."; } }); },
    onAction: (a, f) => { if (a === 'rm') { pending = null; photoId = ''; f.querySelector('#av').innerHTML = '<span>' + esc((P.name || 'Me').slice(0, 1).toUpperCase()) + '</span>'; f.querySelector('#pfrm').hidden = true; } }});
}
function saveProfile(ch) { const v = {...P, ...ch, kind: 'profile', updatedAt: Date.now()}; if (ch.theme) { pref.theme = ch.theme; savePref(); } put('profile', v); }
function addNoteSheet() {
  if (!B.length) return toast('Add a book first.');
  const opt = (k, t, s) => `<button class="item" type="button" data-sheet="${k}" style="padding:12px 0"><div class="grow"><div class="t">${t}</div><div class="s">${s}</div></div>${ic('chev')}</button>`;
  sheet(`<h2>Add to your notes</h2><div class="list">
    ${opt('idea', 'Highlight or quote', 'A passage, quote or lesson from a book')}
    ${opt('journal', 'Journal entry', 'Thoughts, questions and reflections')}
    ${opt('chapter', 'Chapter note', 'Notes on one chapter of a book')}
    ${opt('summary', 'Book summary', 'Overview, concepts, learnings and conclusions')}
    ${opt('concept', 'Learning', 'An idea in your own words, linked across books')}</div>`, () => {}, {ok: 'Close', focus: false,
    onAction: a => { closeSheet(); setTimeout(() => ({idea: () => ideaSheet(), journal: () => journalSheet(), chapter: () => chapterSheet(), summary: () => summarySheet(), concept: () => conceptSheet()})[a](), 30); }});
}
function quickSessionSheet() {
  const list = [...readingNow(), ...L.filter(b => b.status === 'hold' || b.status === 'want')];
  if (!list.length) return toast('Start a book first, then log reading for it.');
  pickBookSheet('Log reading for…', list, id => sessionSheet(id));
}

// ---------- sharing, export, calendar reminder, delete all ----------
async function shareText(text, done) {
  if (navigator.share) { try { await navigator.share({text}); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(text); toast(done || 'Copied, ready to paste.'); } catch { toast("Sharing and copying aren't allowed here."); }
}
const ideaText = x => { const b = byId.get(x.bookId); return `“${x.text}”\n${b ? '— ' + b.title + (b.author ? ', ' + b.author : '') : ''}${x.page ? ', page ' + x.page : ''}`; };
const csvCell = v => { const s = String(v ?? ''); return /[",\n\r]/.test(s) || /^[=+\-@]/.test(s) ? '"' + (/^[=+\-@]/.test(s) ? "'" : '') + s.replace(/"/g, '""') + '"' : s; };
function booksCsv() {
  const cols = [['title', 'Title'], ['author', 'Author'], ['status', 'Status'], ['format', 'Format'], ['pages', 'Pages'], ['currentPage', 'Current page'], ['startDate', 'Started'], ['endDate', 'Completed'], ['rating', 'Rating'], ['genre', 'Genre'], ['category', 'Category'], ['language', 'Language'], ['year', 'Published'], ['publisher', 'Publisher'], ['isbn', 'ISBN'], ['purchaseDate', 'Purchase date'], ['price', 'Price'], ['recommendedBy', 'Recommended by'], ['review', 'Review']];
  const rows = B.slice().sort((a, b) => (a.title || '').localeCompare(b.title || '')).map(b => [...cols.map(([k]) => k === 'status' ? (b.wish ? 'Wishlist' : STATUS[b.status]) : b[k]), Math.round(sessionsOf(b.id).reduce((t, s) => t + num(s.minutes), 0))]);
  return '\ufeff' + [[...cols.map(c => c[1]), 'Minutes read'], ...rows].map(r => r.map(csvCell).join(',')).join('\r\n');
}
function notesText() {
  const out = ['My Reading Tracker notes', 'Exported ' + fmtD(today()), ''];
  for (const b of B.slice().sort((a, c) => (a.title || '').localeCompare(c.title || ''))) {
    const ii = ideasOf(b.id), jj = J.filter(j => j.bookId === b.id), cc = CH.filter(c => c.bookId === b.id), sm = SUM.get(b.id);
    if (!ii.length && !jj.length && !cc.length && !sm && !b.review) continue;
    out.push('# ' + b.title + (b.author ? ' by ' + b.author : ''), '');
    if (b.review) out.push('## Review', b.review, '');
    if (sm) { out.push('## Summary'); for (const [k, l] of SUMMARY_PARTS) if (sm[k]) out.push(l + ': ' + sm[k]); out.push(''); }
    if (cc.length) { out.push('## Chapter notes'); for (const c of cc) out.push('### ' + c.chapter, c.text, c.takeaway ? 'Takeaway: ' + c.takeaway : '', ''); }
    if (ii.length) { out.push('## Highlights and quotes'); for (const x of ii) out.push('- ' + x.text + (x.page ? ' (page ' + x.page + ')' : '') + (x.thoughts ? '\n  ' + x.thoughts : '')); out.push(''); }
    if (jj.length) { out.push('## Journal'); for (const j of jj) out.push(fmtD(j.date) + ' · ' + (JOURNAL_CATS[j.category] || '') + (j.title ? ' · ' + j.title : ''), j.text, ''); }
  }
  const gen = J.filter(j => !j.bookId);
  if (gen.length) { out.push('# Journal (not tied to a book)', ''); for (const j of gen) out.push(fmtD(j.date) + (j.title ? ' · ' + j.title : ''), j.text, ''); }
  if (K.length) { out.push('# Knowledge base', ''); for (const k of K) out.push('## ' + k.title + (k.topic ? ' (' + k.topic + ')' : ''), k.text || '', (k.books || []).map(id => (byId.get(id) || {}).title).filter(Boolean).length ? 'From: ' + (k.books || []).map(id => (byId.get(id) || {}).title).filter(Boolean).join(', ') : '', ''); }
  return out.join('\n').replace(/\n{3,}/g, '\n\n');
}
async function saveFile(filename, data, what) {
  if (dl) { try { await dl.save({filename, data}); toast(what + ' saved.'); return; } catch (e) { const c = e && e.code; if (c === 'declined') return toast(what + ' not saved.'); if (c === 'rate_limited') return toast('Please wait a moment, then try again.'); } }
  try { await navigator.clipboard.writeText(data); toast("Files can't be saved here, so it was copied instead."); } catch { toast("Files can't be saved or copied here."); }
}
function exportSheet() {
  sheet(`<h2>Export</h2><p class="small mute" style="margin:0">Files you can open in other apps. For a full copy you can restore later, use Back up instead.</p>
    <button class="btn full" type="button" data-sheet="csv" style="margin-top:14px">Books spreadsheet (CSV)</button>
    <button class="btn ghost full" type="button" data-sheet="notes" style="margin-top:10px">Notes, highlights and journal (text)</button>`, () => {}, {ok: 'Done', focus: false,
    onAction: a => { if (a === 'csv') saveFile(`my-books-${today()}.csv`, booksCsv(), 'Spreadsheet'); if (a === 'notes') saveFile(`my-reading-notes-${today()}.txt`, notesText(), 'Notes file'); }});
}
function icsReminder() {
  const [h, m] = String(P.notify.time || '20:00').split(':').map(Number), d = new Date(); d.setDate(d.getDate() + (d.getHours() * 60 + d.getMinutes() >= h * 60 + m ? 1 : 0));
  const dt = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(h || 0)}${pad(m || 0)}00`, now = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const goal = [G.dailyPages ? plural(int(G.dailyPages), 'page') : '', G.dailyMinutes ? G.dailyMinutes + ' minutes' : ''].filter(Boolean).join(' or ');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//My Reading Tracker//EN', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', 'UID:reading-reminder-' + Date.now() + '@my-reading-tracker', 'DTSTAMP:' + now, 'DTSTART:' + dt, 'DURATION:PT15M', 'RRULE:FREQ=DAILY', 'SUMMARY:Time to read', 'DESCRIPTION:' + (goal ? 'Daily target: ' + goal + '. ' : '') + 'Open My Reading Tracker to log it.', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Time to read', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  saveFile('reading-reminder.ics', ics, 'Calendar reminder');
}
function wipeSheet() {
  const n = docs.size;
  confirmSheet('Delete all your reading data?', `This permanently removes everything in this tracker: ${plural(B.length, 'book')}, ${plural(S.length, 'session')}, ${plural(I.length, 'highlight')}, ${plural(J.length, 'journal entry').replace('entrys', 'entries')}, ${plural(CH.length + SUM.size, 'book note')}, ${plural(K.length, 'learning')}, your goals and settings (${plural(n, 'record')} in all). Save a backup first if you might want it back. This can't be undone.`, 'Delete everything', () => {
    if (assets) for (const b of B) if (b.coverId) assets.delete(b.coverId).catch(() => {});
    if (assets && P.photoId) assets.delete(P.photoId).catch(() => {});
    ui.book = ui.concept = ui.coll = null;
    for (const id of [...docs.keys()]) del(id);
    toast('All reading data deleted.');
  });
}

// ---------- genres ----------
const GENRES = ['Fiction', 'Non-fiction', 'Literary fiction', 'Classics', 'Mystery', 'Thriller', 'Crime', 'True crime', 'Romance', 'Fantasy', 'Science fiction', 'Horror',
  'Historical fiction', 'Young adult', "Children's", 'Graphic novel', 'Poetry', 'Short stories', 'Drama', 'Humour', 'Mythology', 'Biography', 'Autobiography', 'Memoir',
  'History', 'Politics', 'Science', 'Technology', 'Business', 'Economics', 'Finance', 'Investing', 'Leadership', 'Marketing', 'Self-help', 'Personal development',
  'Productivity', 'Psychology', 'Philosophy', 'Spirituality', 'Religion', 'Health and fitness', 'Cooking', 'Travel', 'Art and design', 'Education', 'Parenting', 'Sports', 'Essays'];
const gkey = s => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
const tidyGenre = s => { const t = String(s || '').trim().replace(/\s+/g, ' ').slice(0, 60); return t ? t[0].toUpperCase() + t.slice(1) : ''; };
function genreList() {
  const seen = new Map();
  for (const g of [...GENRES, ...(Array.isArray(P.genreList) ? P.genreList : []), ...B.map(b => b.genre), ...listOf(P.genres)]) { const t = tidyGenre(g); if (t && !seen.has(gkey(t))) seen.set(gkey(t), t); }
  return [...seen.values()].sort((a, b) => a.localeCompare(b));
}
const sameGenre = g => genreList().find(x => gkey(x) === gkey(g)) || tidyGenre(g);
function genreField(val) {
  const list = genreList(), cur = val ? sameGenre(val) : '';
  return `<label class="fld"><span>Genre</span><select name="genreSel" data-genre-sel>
    <option value="" ${cur ? '' : 'selected'}>Choose a genre</option>${list.map(g => `<option value="${esc(g)}" ${g === cur ? 'selected' : ''}>${esc(g)}</option>`).join('')}<option value="__new">+ Type a new genre</option></select></label>
    <label class="fld" data-genre-new hidden><span>New genre</span><input name="genreNew" type="text" maxlength="60" autocomplete="off" placeholder="e.g. Indian history"></label>`;
}
function genreFrom(fd) {
  if (fd.genreSel !== '__new') return fd.genreSel || '';
  const g = sameGenre(fd.genreNew);
  if (g && !genreList().some(x => gkey(x) === gkey(g))) saveProfile({genreList: [...(Array.isArray(P.genreList) ? P.genreList : []), g].slice(-200)});
  return g;
}
document.addEventListener('change', e => {
  const s = e.target.closest && e.target.closest('[data-genre-sel]'); if (!s) return;
  const box = s.form && s.form.querySelector('[data-genre-new]'); if (!box) return;
  box.hidden = s.value !== '__new'; if (!box.hidden) box.querySelector('input').focus();
});

// ---------- toast ----------
let toastT;
function toast(msg, actLabel, fn) {
  clearTimeout(toastT);
  const r = $('#toastRoot');
  r.innerHTML = `<div class="toast" role="status"><span></span>${actLabel ? `<button type="button">${esc(actLabel)}</button>` : ''}</div>`;
  r.querySelector('span').textContent = msg;
  if (actLabel) r.querySelector('button').onclick = () => { r.innerHTML = ''; fn(); };
  toastT = setTimeout(() => { r.innerHTML = ''; }, 4500);
}

// ---------- actions ----------
function openBook(id, anchor) { ui.book = id; ui.concept = ui.coll = null; if (ui.tab === 'goals' || ui.tab === 'preferences') { history.replaceState(null, '', '#library'); ui.tab = 'library'; } render(); if (anchor) { const el = document.getElementById(anchor); if (el) { el.scrollIntoView(); return; } } scrollTo(0, 0); }
function openConcept(id) { ui.concept = id; ui.book = ui.coll = null; if (ui.tab !== 'notes') { history.replaceState(null, '', '#notes'); ui.tab = 'notes'; } render(); scrollTo(0, 0); }
function needReady() { if (!ready) { toast('Your library is still opening.'); return false; } return true; }
const ACT = {
  addBook: () => needReady() && bookForm(),
  addWish: () => needReady() && bookForm(null, {wish: true}),
  editBook: d => bookForm(d.id),
  open: d => openBook(d.id),
  openNotes: d => openBook(d.id, 'bnotes'),
  openConcept: d => openConcept(d.id),
  openColl: d => { ui.coll = d.id; ui.book = ui.concept = null; if (ui.tab !== 'notes') { history.replaceState(null, '', '#notes'); ui.tab = 'notes'; } render(); scrollTo(0, 0); },
  back: () => { if (ui.book || ui.concept || ui.coll) { ui.book = ui.concept = ui.coll = null; render(); scrollTo(0, 0); } else location.hash = prevTab && !EXTRA[prevTab] && prevTab !== ui.tab ? prevTab : EXTRA[ui.tab] || 'home'; },
  go: d => { location.hash = d.id; },
  libFilter: d => { ui.status = d.v; pref.status = d.v; savePref(); if (ui.tab !== 'library') location.hash = 'library'; else render(); },
  layout: d => { ui.layout = d.v; pref.layout = d.v; savePref(); render(); },
  filters: () => filterSheet(),
  clearFilters: () => { ui.q = ''; ui.status = 'all'; ui.genre = ui.author = ui.format = ''; pref.status = 'all'; savePref(); render(); },
  startReading: d => startReadingSheet(d.id),
  reread: d => { const b = byId.get(d.id); confirmSheet('Read it again?', `“${esc(b.title)}” moves back to Currently reading from page 0. Your earlier sessions, rating and review stay, and the old completion date is cleared.`, 'Start again', () => updateBook(d.id, {status: 'reading', currentPage: 0, startDate: today(), endDate: ''})); },
  pageUpdate: d => pageUpdateSheet(d.id),
  session: d => sessionSheet(d.id),
  quickSession: () => needReady() && quickSessionSheet(),
  editSession: d => sessionSheet(null, d.id),
  complete: d => completeSheet(d.id),
  review: d => reviewSheet(d.id),
  rate: d => updateBook(d.id, {rating: int(d.v)}),
  deleteBook: d => deleteBookSheet(d.id),
  goalsEdit: () => goalsSheet(),
  challenge: d => challengeSheet(d.id),
  backup: () => backupSheet(),
  exportSheet: () => exportSheet(),
  icsReminder: () => icsReminder(),
  wipe: () => wipeSheet(),
  profileEdit: () => profileSheet(),
  quStep: d => { const i = $('#quPage'), f = i && i.closest('.qu'), b = f && byId.get(f.dataset.id); if (!b) return; let v = int(i.value || cur(b)) + int(d.n); if (pages(b)) v = Math.min(v, pages(b)); i.value = v; },
  idea: d => needReady() && ideaSheet(d.id, d.iid),
  journal: d => needReady() && (B.length ? journalSheet(d.id, d.jid) : toast('Add a book first.')),
  chapter: d => needReady() && (B.length ? chapterSheet(d.id, d.cid) : toast('Add a book first.')),
  summary: d => needReady() && summarySheet(d.id),
  concept: d => needReady() && conceptSheet(d.kid),
  collection: d => collectionSheet(d.id),
  collAdd: d => collAddSheet(d.id),
  collRemove: d => { const c = COL.find(x => x.id === d.id); if (c) put(c.id, {...strip(c), items: (c.items || []).filter(x => x !== d.v), updatedAt: Date.now()}); },
  addNote: () => needReady() && addNoteSheet(),
  notesFor: d => { ui.nsec = 'ideas'; ui.nbook = d.id; ui.ntype = 'all'; ui.book = null; location.hash = 'notes'; render(); },
  ideaFav: d => { const x = I.find(v => v.id === d.id); if (x) put(x.id, {...strip(x), fav: !x.fav, updatedAt: Date.now()}); },
  nextIdea: () => { ui.rev++; render(); },
  copyIdea: d => ACT.shareIdea(d),
  shareIdea: d => { const x = I.find(v => v.id === d.id); if (x) shareText(ideaText(x), 'Quote copied, ready to paste.'); },
  shareConcept: d => { const k = K.find(v => v.id === d.id); if (k) shareText(`${k.title}${k.text ? '\n\n' + k.text : ''}${(k.books || []).length ? '\n\nFrom ' + k.books.map(id => (byId.get(id) || {}).title).filter(Boolean).join(', ') : ''}`); },
  shareBook: d => { const b = byId.get(d.id); if (b) shareText(`I finished ${b.title}${b.author ? ' by ' + b.author : ''}${b.endDate ? ' on ' + fmtD(b.endDate) : ''}${int(b.rating) ? ' and rated it ' + int(b.rating) + '/5' : ''}.${b.review ? '\n\n' + b.review : ''}`); },
  shareMile: d => shareText(d.v),
  revisit: d => { const k = K.find(v => v.id === d.id); if (k) { put(k.id, {...strip(k), revisits: int(k.revisits) + 1, revisitedAt: Date.now()}); toast('Marked as revisited.'); } },
  ntype: d => { ui.ntype = d.v; render(); },
  nsec: d => { ui.nsec = d.v; pref.nsec = d.v; savePref(); render(); },
  jcat: d => { ui.jcat = d.v; render(); },
  topic: d => { ui.topic = d.v; render(); },
  stype: d => { ui.stype = d.v; render(); },
  wf: d => { ui.wf = d.v; render(); },
  hv: d => { ui.hv = d.v; render(); },
  histMore: () => { ui.histN += 100; render(); },
  statv: d => { ui.statv = d.v; pref.statv = d.v; savePref(); render(); },
  calDay: d => { ui.calDay = ui.calDay === d.v ? '' : d.v; render(); },
  moveToLib: d => moveToLibSheet(d.id),
  purchase: d => cyclePurchase(d.id),
  dismiss: d => { if (d.keep) { pref.seen = {...(pref.seen || {}), [d.v]: 1}; } else pref.dismiss = {...Object.fromEntries(Object.entries(pref.dismiss || {}).filter(([, v]) => v === today())), [d.v]: today()}; savePref(); render(); },
  queueToggle: d => { if (Q.includes(d.id)) { setQueue(Q.filter(q => q !== d.id)); toast('Removed from Up next.'); } else { setQueue([...Q, d.id]); toast(`Added to Up next at number ${Q.length}.`); } },
  queueAdd: () => queueAddSheet(),
  qMove: d => { const i = Q.indexOf(d.id), j = i + (d.v === '-1' ? -1 : 1); if (i < 0 || j < 0 || j >= Q.length) return; const n = Q.slice(); [n[i], n[j]] = [n[j], n[i]]; setQueue(n); },
  copyYear: () => shareText(yearSummary(ui.year), 'Summary copied.'),
  timerStart: d => {
    if (T) { if (T.bookId === d.id) return toast('The timer is already running for this book.'); return toast('Stop the current timer first.'); }
    const b = byId.get(d.id); if (!b) return;
    put('timer', {kind: 'timer', bookId: d.id, startedAt: Date.now(), startPage: cur(b), pausedAt: 0, pausedMs: 0});
    if (b.status !== 'reading') updateBook(d.id, {status: 'reading', startDate: b.startDate || today(), endDate: ''});
  },
  timerPause: () => T && put('timer', {...T, pausedAt: Date.now()}),
  timerResume: () => T && put('timer', {...T, pausedMs: num(T.pausedMs) + (Date.now() - T.pausedAt), pausedAt: 0}),
  timerStop: () => {
    if (!T) return;
    const ms = elapsed(), t = {...T};
    if (!t.pausedAt) put('timer', {...t, pausedAt: Date.now()});
    sessionSheet(t.bookId, null, {date: ymd(new Date(t.startedAt)), startPage: int(t.startPage), minutes: Math.max(1, Math.round(ms / 60000)), fromTimer: true, startedAt: int(t.startedAt)});
  }
};
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act]');
  if (t && !t.closest('#sheetRoot')) { const fn = ACT[t.dataset.act]; if (fn) { e.preventDefault(); fn(t.dataset); } return; }
  const nav = e.target.closest('nav.tabs a, a[href^="#"]');
  if (nav && nav.getAttribute('href') === location.hash && (ui.book || ui.concept || ui.coll)) { e.preventDefault(); ui.book = ui.concept = ui.coll = null; closeSheet(); render(); scrollTo(0, 0); return; }
  const tip = e.target.closest('[data-tip]'); if (tip && !tip.closest('#sheetRoot')) toast(tip.dataset.tip);
});
const syncEmpty = t => { const w = t && t.closest && t.closest('.dfld'); if (w) w.classList.toggle('empty', !t.value); };
document.addEventListener('change', e => syncEmpty(e.target));
document.addEventListener('input', e => {
  syncEmpty(e.target);
  if (e.target.id === 'q') { ui.q = e.target.value; const r = $('#libRes'); if (r) r.innerHTML = libResults(); }
  if (e.target.id === 'nq') { ui.nq = e.target.value; const r = $('#noteRes'); if (r) r.innerHTML = noteResults(); }
  if (e.target.id === 'wq') { ui.wq = e.target.value; const r = $('#wishRes'); if (r) r.innerHTML = wishResults(); }
  if (e.target.id === 'mood') ui.mood = e.target.value;
});
document.addEventListener('submit', e => {
  const f = e.target; if (f.closest('#sheetRoot')) return;
  if (f.classList.contains('qu')) {
    e.preventDefault();
    const id = f.dataset.id, b = byId.get(id), old = b ? cur(b) : 0, raw = f.elements.page.value, err = logPage(id, raw);
    if (err) { const m = $('#quMsg'); if (m) m.textContent = err; return; }
    const p = int(raw); toast(p > old ? `Page ${p} saved. ${plural(p - old, 'page')} added to today.` : `Page ${p} saved.`);
  }
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.closest && el.closest('#sheetRoot')) return;
  if (el.id === 'yearSel') { ui.year = el.value; render(); }
  if (el.id === 'sort') { ui.sort = el.value; pref.sort = ui.sort; savePref(); render(); }
  if (el.id === 'nbook') { ui.nbook = el.value; render(); }
  if (el.id === 'sbook') { ui.sbook = el.value; const r = $('#noteRes'); if (r) r.innerHTML = noteResults(); }
  if (el.id === 'hbook') { ui.hbook = el.value; render(); }
  if (el.id === 'wgenre') { ui.genre2 = el.value; render(); }
  if (el.dataset && el.dataset.pref) {
    const k = el.dataset.pref, v = el.value;
    if (k === 'genres') saveProfile({genres: listOf(v).join(', ').slice(0, 300)});
    else if ({defaultFormat: FORMATS, dateFmt: ['system', 'dmy', 'mdy', 'iso'], weekStart: ['mon', 'sun'], clock: ['system', '12', '24'], theme: ['system', 'light', 'dark']}[k].includes(v)) { saveProfile({[k]: v}); toast('Saved.'); }
  }
  if (el.dataset && el.dataset.notify) {
    const k = el.dataset.notify, v = k === 'time' ? (/^\d\d:\d\d$/.test(el.value) ? el.value : '20:00') : el.checked;
    saveProfile({notify: {...P.notify, [k]: v}}); toast('Saved.');
  }
  if (el.id === 'statusSel') {
    const id = el.dataset.id, v = el.value, b = byId.get(id);
    if (v === 'completed') { el.value = b.status; completeSheet(id); return; }
    if (v === 'reading') updateBook(id, {status: v, startDate: b.startDate || today(), endDate: b.status === 'completed' ? '' : b.endDate || ''});
    else updateBook(id, {status: v});
    toast(`Moved to ${STATUS[v]}.`);
  }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
let prevTab = 'home';
addEventListener('hashchange', () => { prevTab = ui.tab; ui.tab = fromHash(); ui.book = ui.concept = ui.coll = null; closeSheet(); render(); scrollTo(0, 0); });

let quRestore = '';
// ---------- start ----------
ui.tab = fromHash();
render();
(async () => {
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch {}
  await loadFiles();
  local = true; loadNote = '';
  docs = new Map(Object.entries(lsLoad())); ready = true; rebuild(); render();
})();
{
  const ptr = $('#ptr'), NEED = 80; let y0 = null, dy = 0, busy = false;
  const blocked = () => !!document.querySelector('#sheetRoot .scrim');
  const show = (d, spin) => { const t = Math.min(d, 110); ptr.style.opacity = Math.min(1, d / NEED); ptr.style.transform = `translateY(${t * 0.6 - 20}px) rotate(${spin ? 0 : d * 3}deg)`; };
  addEventListener('touchstart', e => { if (busy || e.touches.length !== 1 || scrollY > 0 || blocked()) { y0 = null; return; } y0 = e.touches[0].clientY; dy = 0; }, {passive: true});
  addEventListener('touchmove', e => { if (y0 === null) return; dy = e.touches[0].clientY - y0; if (dy <= 0 || scrollY > 0) { ptr.style.opacity = 0; return; } show(dy); }, {passive: true});
  addEventListener('touchend', async () => {
    if (y0 === null) return; y0 = null;
    if (dy < NEED) { ptr.style.opacity = 0; ptr.style.transform = ''; return; }
    busy = true; ptr.classList.add('spin'); show(NEED, true);
    try {
      const reg = 'serviceWorker' in navigator && await navigator.serviceWorker.getRegistration();
      if (reg && navigator.onLine) {
        const changed = new Promise(r => navigator.serviceWorker.addEventListener('controllerchange', r, {once: true}));
        await Promise.race([reg.update().then(() => reg.installing || reg.waiting ? changed : null), new Promise(r => setTimeout(r, 4000))]);
      }
    } catch {}
    location.reload();
  });
}
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').then(reg => {
    reg.addEventListener('updatefound', () => {
      const nw = reg.installing; if (!nw || !navigator.serviceWorker.controller) return;
      nw.addEventListener('statechange', () => { if (nw.state === 'activated') toast('A new version of the app is ready.', 'Open it', () => location.reload()); });
    });
  }).catch(() => {});
}
}
