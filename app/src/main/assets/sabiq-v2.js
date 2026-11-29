/* SABIQ v1.2: Doa Harian, Digital Tasbih, Asmaul Husna, Ramadan Mode, Masjid & Mushola.
   Dimuat setelah skrip utama index.html dan memakai S, save, calc, fm, dk, PR, NAT, dll. dari sana. */
(function () {
  'use strict';
  const V2 = window.V2 = {};
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const p2 = n => String(n).padStart(2, '0');
  const plain = s => String(s || '').normalize('NFD').replace(/[̀-ًͯ-ٰٟۖ-ۭـ]/g, '').toLowerCase();
  const I = (d, x) => `<svg class="ic${x ? ' ' + x : ''}" viewBox="0 0 24 24">${d}</svg>`;
  const P = {
    back: '<path d="M15 6l-6 6 6 6"/>', chev: '<path d="M9 6l6 6-6 6"/>', search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.7 1-5.9L3.5 9.7l5.9-.8z"/>',
    play: '<path d="M7 4.5v15l12-7.5z"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>', copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5v-2a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/>',
    reset: '<path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5"/>', cyc: '<path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"/>',
    snd: '<path d="M11 5L6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>', mut: '<path d="M11 5L6 9H3v6h3l5 4zM16 9l5 6M21 9l-5 6"/>',
    vib: '<rect x="8" y="4" width="8" height="16" rx="1.5"/><path d="M4.5 9v6M19.5 9v6M2 11v2M22 11v2"/>',
    pal: '<path d="M12 3a9 9 0 1 0 0 18c1.1 0 2-.9 2-2 0-.6-.2-1-.5-1.4-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.4A3.6 3.6 0 0 0 21 8.7C21 5.4 17 3 12 3z"/><circle cx="7.5" cy="11" r=".8"/><circle cx="10" cy="7" r=".8"/><circle cx="15" cy="7" r=".8"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    loc: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3"/>', nav: '<path d="M4 12l16-8-8 16-2-6z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    mosque: '<path d="M4 21V13a8 8 0 0 1 16 0v8M2 21h20M12 2v3M9 21v-5a3 3 0 0 1 6 0v5"/>', musho: '<path d="M5 21V12l7-6 7 6v9M3 21h18M10 21v-5h4v5"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>', beads: '<circle cx="12" cy="5" r="2"/><circle cx="18" cy="9" r="2"/><circle cx="18" cy="16" r="2"/><circle cx="12" cy="20" r="2"/><circle cx="6" cy="16" r="2"/><circle cx="6" cy="9" r="2"/>',
    book: '<path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h10M9 8h5"/>',
    asma: '<path d="M12 2l2.6 5.4 5.4-2.6-2.6 5.4L22 12l-5.6 1.8 2.6 5.4-5.4-2.6L12 22l-1.8-5.4-5.4 2.6 2.6-5.4L2 12l5.6-1.8L5 4.8l5.4 2.6z"/>',
    share: '<path d="M12 3v12M7 8l5-5 5 5M5 13v6a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-6"/>'
  };
  const CHV = I(P.chev);

  // ---------- util ----------
  let toastT = null;
  function toast(msg, act) {
    const t = $('toast'); if (!t) return;
    t.innerHTML = `<span>${esc(msg)}</span>${act ? `<button data-a="v2" data-v="toastact">${esc(act.label)}</button>` : ''}`;
    t._act = act && act.fn; t.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), act ? 6000 : 3200);
  }
  V2.toast = toast;
  let sT = null;
  function persistLocal() { try { localStorage.setItem('sabiq', JSON.stringify(S)); } catch (e) {} }
  function saveSoon() { persistLocal(); clearTimeout(sT); sT = setTimeout(() => { try { save(); } catch (e) {} }, 500); }
  addEventListener('pagehide', persistLocal);
  const dnow = () => { const n = new Date(); return { y: n.getFullYear(), m: n.getMonth() + 1, d: n.getDate() }; };
  const fmtD = (t, o) => new Date(t.y, t.m - 1, t.d).toLocaleDateString('id-ID', o || { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const fmtNum = (x, n) => x.toFixed(n == null ? 1 : n).replace('.', ',');
  function copyText(txt) {
    const done = () => toast('Tersalin ke papan klip');
    const fb = () => { try { const a = document.createElement('textarea'); a.value = txt; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); const ok = document.execCommand('copy'); a.remove(); ok ? done() : toast('Gagal menyalin'); } catch (e) { toast('Gagal menyalin'); } };
    try { navigator.clipboard.writeText(txt).then(done, fb); } catch (e) { fb(); }
  }
  function openExt(url) {
    if (NAT) { try { AndroidBridge.openUrl(url); return; } catch (e) {} }
    window.open(url, '_blank', 'noopener');
  }

  // cache offline (Cache API): ubin peta dan audio qari yang pernah dibuka tetap tersedia tanpa internet
  async function cached(cn, url, max) {
    if (!window.caches) return null;
    try {
      const c = await caches.open(cn), hit = await c.match(url);
      if (hit) return URL.createObjectURL(await hit.blob());
      const r = await fetch(url, { mode: 'cors' });
      if (!r.ok) return null;
      await c.put(url, r.clone());
      if (max && Math.random() < 0.05) { const ks = await c.keys(); for (let i = 0; i < ks.length - max; i++) await c.delete(ks[i]); }
      return URL.createObjectURL(await r.blob());
    } catch (e) { return null; }
  }

  // ---------- state ----------
  const TP = [
    { id: 'p0', n: 'Subhanallah', ar: 'سُبْحَانَ اللَّهِ', m: 'Maha Suci Allah', t: 33 },
    { id: 'p1', n: 'Alhamdulillah', ar: 'الْحَمْدُ لِلَّهِ', m: 'Segala puji bagi Allah', t: 33 },
    { id: 'p2', n: 'Allahu Akbar', ar: 'اللَّهُ أَكْبَرُ', m: 'Allah Maha Besar', t: 33 },
    { id: 'p3', n: 'Laa ilaaha illallah', ar: 'لَا إِلَٰهَ إِلَّا اللَّهُ', m: 'Tiada tuhan selain Allah', t: 100 },
    { id: 'p4', n: 'Astaghfirullah', ar: 'أَسْتَغْفِرُ اللَّهَ', m: 'Aku memohon ampun kepada Allah', t: 100 },
    { id: 'p5', n: 'Shalawat Nabi', ar: 'اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ', m: 'Ya Allah, limpahkan salawat kepada Muhammad', t: 100 },
    { id: 'p6', n: 'Subhanallahi wa bihamdihi', ar: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', m: 'Maha Suci Allah dan segala puji bagi-Nya', t: 100 },
    { id: 'p7', n: 'La haula wa la quwwata illa billah', ar: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', m: 'Tiada daya dan kekuatan kecuali dengan pertolongan Allah', t: 100 }
  ];
  V2.norm = function () {
    const v = S.v2 = S.v2 || {};
    v.fav = v.fav || {}; v.fav.doa = v.fav.doa || {}; v.fav.asma = v.fav.asma || {};
    v.fs = v.fs || 34; v.mode = v.mode || 'driving';
    const r = S.rm = S.rm || {};
    if (r.auto === undefined) r.auto = true;
    r.method = Astro.METHODS[r.method] ? r.method : 'kemenag';
    r.corr = r.corr || {}; r.fired = r.fired || {};
    r.sahur = r.sahur !== false; r.imsak = r.imsak !== false; r.buka = r.buka !== false; r.sahurMin = r.sahurMin || 30;
    const t = S.tsb = S.tsb || {};
    if (!t.c) { // migrasi dari tasbih lama {n,t}
      const n = +t.n || 0, tg = +t.t || 33;
      Object.keys(t).forEach(k => delete t[k]);
      t.c = { p0: n }; t.tg = { p0: tg };
    }
    t.tg = t.tg || {}; t.cu = t.cu || []; t.h = t.h || {}; t.nm = t.nm || {};
    t.cur = t.cur || 'p0'; if (t.snd === undefined) t.snd = true; if (t.hap === undefined) t.hap = true; t.ac = t.ac || 'zamrud';
  };

  // ---------- navigasi sub-halaman ----------
  const SUB = { kiblat: 'p4', tasbih: 'p5', doa: 'p6', asma: 'p7', masjid: 'p8', ramadan: 'p9' };
  let curSub = null;
  const INIT = {};
  function closeSheets() { document.querySelectorAll('.sheet.on').forEach(x => x.classList.remove('on')); }
  V2.open = function (name) {
    if (!SUB[name]) return;
    closeSheets(); stopAud();
    if (name !== 'kiblat' && typeof cmpOn !== 'undefined' && cmpOn) cmpOff();
    document.querySelectorAll('.pg,nav button').forEach(x => x.classList.remove('on'));
    $(SUB[name]).classList.add('on');
    const nb = document.querySelector('nav button[data-v="2"]'); nb && nb.classList.add('on');
    curSub = name; scrollTo(0, 0);
    try { INIT[name] && INIT[name](); } catch (e) { console.error(e); }
  };
  V2.hub = function () {
    closeSheets(); stopAud();
    if (typeof cmpOn !== 'undefined' && cmpOn) cmpOff();
    document.querySelectorAll('.pg,nav button').forEach(x => x.classList.remove('on'));
    $('p2').classList.add('on');
    const nb = document.querySelector('nav button[data-v="2"]'); nb && nb.classList.add('on');
    curSub = null; hubR(); scrollTo(0, 0);
  };
  V2.back = function () {
    const sh = document.querySelector('.sheet.on');
    if (sh) { sh.classList.remove('on'); return true; }
    if (curSub) { V2.hub(); return true; }
    const on = document.querySelector('nav button.on');
    if (on && on.dataset.v !== '0') { document.querySelector('nav button[data-v="0"]').click(); return true; }
    return false;
  };
  const head = (title, sub, right) => `<div class="shd"><button class="bk" data-a="v2" data-v="hub" aria-label="Kembali">${I(P.back)}</button><div><h1>${title}</h1>${sub ? `<small>${sub}</small>` : ''}</div>${right || ''}</div>`;

  // ---------- hub ----------
  function hubR() {
    const el = $('hub'); if (!el) return;
    const t = S.tsb, d = tsbCur(), n = t.c[d.id] || 0, tg = tsbTarget(d);
    const rm = rmInfo(), nf = Object.keys(S.v2.fav.doa).length;
    const rmSub = rm ? (rm.active ? `Hari ke-${rm.day} dari ${rm.days} · imsak ${fm(calc(new Date()).subuh - 10)}` : `${rm.hy} H · mulai ${fmtD(rm.start, { day: 'numeric', month: 'short', year: 'numeric' })} (${rm.until} hari lagi)`) : 'Jadwal imsak dan berbuka';
    const rows = [
      ['ramadan', P.moon, 'Ramadan', rmSub, rm && rm.active && S.rm.auto ? '<span class="on-b">Aktif</span>' : ''],
      ['tasbih', P.beads, 'Digital Tasbih', `${esc(d.n)} · ${n}/${tg}`],
      ['doa', P.book, 'Doa Harian', `${window.DOA.length} doa${nf ? ' · ' + nf + ' tersimpan' : ''}`],
      ['asma', P.asma, 'Asmaul Husna', `99 nama Allah${Object.keys(S.v2.fav.asma).length ? ' · ' + Object.keys(S.v2.fav.asma).length + ' tersimpan' : ''}`],
      ['masjid', P.mosque, 'Masjid & Mushola', 'Terdekat dari lokasi Anda'],
      ['kiblat', P.compass, 'Arah kiblat', `${Math.round(qib())}° dari utara`]
    ];
    el.innerHTML = rows.map(r => `<button class="rl" data-a="v2" data-v="open:${r[0]}"><span class="ib">${I(r[1])}</span><span><b>${r[2]}</b><small>${r[3]}</small></span>${r[4] || CHV}</button>`).join('');
  }

  // =====================================================================
  //  DIGITAL TASBIH
  // =====================================================================
  const SEGS = { a: '3,0 19,0 16.4,3.6 5.6,3.6', b: '22,2 18.4,5.4 18.4,16.4 20.2,18.4 22,16.6', c: '22,21.4 20.2,19.6 18.4,21.6 18.4,32.6 22,36', d: '3,38 19,38 16.4,34.4 5.6,34.4', e: '0,21.4 1.8,19.6 3.6,21.6 3.6,32.6 0,36', f: '0,2 3.6,5.4 3.6,16.4 1.8,18.4 0,16.6', g: '4.2,19 6.4,16.4 15.6,16.4 17.8,19 15.6,21.6 6.4,21.6' };
  const DIG = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg'];
  function lcdSVG(n) {
    const s = String(n % 1000000).padStart(6, '0'), first = Math.min(s.search(/[1-9]/) < 0 ? 5 : s.search(/[1-9]/), 5);
    let h = '<svg viewBox="0 0 154 38" role="img" aria-label="Hitungan ' + n + '">';
    for (let i = 0; i < 6; i++) {
      const on = i >= first ? DIG[+s[i]] : '';
      h += `<g transform="translate(${i * 26.4} 0)">` + Object.keys(SEGS).map(k => `<polygon class="sg${on.includes(k) ? ' on' : ''}" points="${SEGS[k]}"/>`).join('') + '</g>';
    }
    return h + '</svg>';
  }
  const tsbAll = () => TP.concat(S.tsb.cu);
  function tsbCur() { return tsbAll().find(x => x.id === S.tsb.cur) || TP[0]; }
  const tsbTarget = d => Math.max(1, +(S.tsb.tg[d.id] || d.t) || 33);
  const RING = 2 * Math.PI * 46;
  function tsbMarkup() {
    return `<div class="tbw" id="tbw" data-ac="${S.tsb.ac}">
<div class="tb-top"><b id="tbN"></b><div class="tb-ar" id="tbA"></div><small id="tbS"></small><div class="tb-bar"><i id="tbP"></i></div></div>
<div class="tb-dev" id="tbD">
<svg class="bd" viewBox="0 0 300 384" aria-hidden="true"><path d="M150 6C222 6 290 36 292 114C294 170 274 206 272 262C268 336 224 378 150 378C76 378 32 336 28 262C26 206 6 170 8 114C10 36 78 6 150 6Z" fill="var(--tbD)" stroke="var(--tbA)" stroke-width="12" stroke-linejoin="round"/></svg>
<div class="tb-lcd" id="tbL"></div>
<button class="tb-mini l" data-a="v2" data-v="tsbreset" aria-label="Atur ulang hitungan">${I(P.reset)}</button>
<button class="tb-mini r" data-a="v2" data-v="tsbnext" aria-label="Dzikir berikutnya">${I(P.cyc)}</button>
<button class="tb-main" id="tbM" aria-label="Hitung dzikir"><svg class="rg" viewBox="0 0 100 100" aria-hidden="true"><circle class="tk" cx="50" cy="50" r="46"/><circle class="pg2" id="tbR" cx="50" cy="50" r="46" stroke-dasharray="${RING}" stroke-dashoffset="${RING}"/></svg><span class="cap"></span></button>
</div>
<div class="tb-st"><span><b id="tbRd">0</b>putaran</span><span><b id="tbTd">0</b>hari ini</span></div>
<div class="tb-ctl">
<button id="tbSn" data-a="v2" data-v="tsbsnd" aria-label="Suara"></button><button id="tbHp" data-a="v2" data-v="tsbhap" aria-label="Getar"></button>
<button class="lst" data-a="v2" data-v="tsblist">Daftar</button>
<button data-a="v2" data-v="tsbac" aria-label="Warna">${I(P.pal)}</button><button data-a="v2" data-v="tsbth" aria-label="Tema terang atau gelap">${I(P.moon)}</button></div></div>`;
  }
  INIT.tasbih = function () {
    const el = $('p5');
    el.innerHTML = head('Digital Tasbih', 'Hitung dzikir dengan satu ketukan') + tsbMarkup();
    const b = $('tbM');
    b.onpointerdown = e => { e.preventDefault(); b.classList.add('dn'); tsbTap(); };
    b.onpointerup = b.onpointerleave = b.onpointercancel = () => b.classList.remove('dn');
    b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) tsbTap(); } };
    b.onclick = e => e.preventDefault();
    tsbDraw();
  };
  function tsbDraw() {
    if (!$('tbN')) return;
    const T = S.tsb, d = tsbCur(), n = T.c[d.id] || 0, tg = tsbTarget(d), r = n % tg, full = n > 0 && r === 0;
    const p = full ? 1 : r / tg, day = T.h[dk(new Date())] || {}, td = Object.keys(day).reduce((a, k) => a + day[k], 0);
    $('tbN').textContent = d.n; $('tbA').textContent = d.ar || ''; $('tbA').style.display = d.ar ? '' : 'none';
    $('tbS').textContent = `Target ${tg} · ${full ? tg : r}/${tg}`;
    $('tbP').style.width = p * 100 + '%'; $('tbR').setAttribute('stroke-dashoffset', RING * (1 - p));
    $('tbL').innerHTML = lcdSVG(n); $('tbRd').textContent = Math.floor(n / tg); $('tbTd').textContent = td;
    $('tbw').dataset.ac = T.ac;
    $('tbSn').innerHTML = I(T.snd ? P.snd : P.mut); $('tbSn').classList.toggle('on', T.snd);
    $('tbHp').innerHTML = I(P.vib); $('tbHp').classList.toggle('on', T.hap);
  }
  V2.tsbDraw = tsbDraw;
  let AC = null;
  function tone(f, d, v, at) {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
      const o = AC.createOscillator(), g = AC.createGain(), t0 = AC.currentTime + (at || 0);
      o.type = 'sine'; o.frequency.value = f; o.connect(g); g.connect(AC.destination);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
      o.start(t0); o.stop(t0 + d + 0.02);
    } catch (e) {}
  }
  function hapt(ms, pat) {
    if (!S.tsb.hap) return;
    if (NAT) { try { AndroidBridge.haptic(ms); return; } catch (e) {} }
    try { navigator.vibrate(pat || ms); } catch (e) {}
  }
  function tsbLog(d, k) {
    const T = S.tsb, day = dk(new Date());
    T.h[day] = T.h[day] || {}; T.h[day][d.id] = Math.max(0, (T.h[day][d.id] || 0) + k); T.nm[d.id] = d.n;
    if (T.h[day][d.id] === 0) delete T.h[day][d.id];
    if (!Object.keys(T.h[day]).length) delete T.h[day];
    const keys = Object.keys(T.h).sort(); while (keys.length > 400) delete T.h[keys.shift()];
  }
  function tsbTap() {
    const T = S.tsb, d = tsbCur(), tg = tsbTarget(d);
    T.c[d.id] = (T.c[d.id] || 0) + 1; tsbLog(d, 1);
    const hit = T.c[d.id] % tg === 0;
    if (hit) { hapt(180, [110, 70, 190]); if (T.snd) { tone(660, .25, .12); tone(880, .4, .12, .14); } }
    else { hapt(22); if (T.snd) tone(1040, .045, .06); }
    tsbDraw();
    const m = $('tbM'), l = $('tbL'), dv = $('tbD');
    m.classList.remove('pl'); void m.offsetWidth; m.classList.add('pl'); l.classList.remove('bump'); void l.offsetWidth; l.classList.add('bump');
    if (hit) { dv.classList.add('hit'); m.classList.add('hit'); setTimeout(() => { dv.classList.remove('hit'); m.classList.remove('hit'); }, 900); toast(`${d.n}: target ${tg} tercapai`); }
    saveSoon();
  }
  function tsbSel(id) {
    S.tsb.cur = id; saveSoon();
    if (curSub === 'tasbih') tsbDraw(); closeSheets();
  }
  let tsbTab = 'preset', tsbErr = '', tsbArm = '';
  function tsbSheet() {
    const sh = $('shT'), T = S.tsb, cur = T.cur;
    const tabs = [['preset', 'Preset'], ['kustom', 'Kustom'], ['riwayat', 'Riwayat']];
    let body = '';
    const row = d => `<button class="zi${d.id === cur ? ' on' : ''}" data-a="v2" data-v="tsbsel:${d.id}"><b>${esc(d.n)}</b>${d.ar ? `<span class="ar">${esc(d.ar)}</span>` : '<span></span>'}<small>Target ${tsbTarget(d)}</small></button>`;
    if (tsbTab === 'preset') body = TP.map(row).join('');
    else if (tsbTab === 'kustom') {
      const d = tsbCur();
      body = `<div class="fld"><label>Target ${esc(d.n)}</label><div style="display:flex;gap:8px"><input class="sin" id="tgIn" type="number" inputmode="numeric" min="1" max="99999" value="${tsbTarget(d)}"><button class="mini" data-a="v2" data-v="tsbtg" style="flex:none">Simpan</button></div></div><div class="pill-row srl" style="margin:0 -18px 14px;padding-bottom:4px">${[33, 99, 100, 313, 1000].map(n => `<button class="pill${tsbTarget(d) === n ? ' on' : ''}" data-a="v2" data-v="tsbtgn:${n}">${n}</button>`).join('')}</div>
<div class="lbl" style="margin-top:6px">Dzikir kustom</div>
${T.cu.length ? T.cu.map(c => `<div class="zi${c.id === cur ? ' on' : ''}" style="grid-template-columns:1fr auto"><button data-a="v2" data-v="tsbsel:${c.id}" style="text-align:left"><b>${esc(c.n)}</b><small style="display:block">Target ${tsbTarget(c)} · ${T.c[c.id] || 0} hitungan</small></button><button class="mini${tsbArm === c.id ? ' dz' : ''}" data-a="v2" data-v="tsbdel:${c.id}">${tsbArm === c.id ? 'Yakin?' : 'Hapus'}</button></div>`).join('') : '<p class="note">Belum ada dzikir kustom.</p>'}
<div class="lbl">Tambah dzikir</div>
<div class="fld"><label>Nama / bacaan latin</label><input class="sin" id="cuN" maxlength="40" placeholder="Contoh: Hasbunallah" autocomplete="off"></div>
<div class="fld"><label>Tulisan Arab (opsional)</label><input class="sin ar" id="cuA" maxlength="80" dir="rtl" autocomplete="off"></div>
<div class="fld"><label>Target</label><input class="sin" id="cuT" type="number" inputmode="numeric" min="1" max="99999" value="33"></div>
${tsbErr ? `<div class="err">${esc(tsbErr)}</div>` : ''}<button class="btn f" data-a="v2" data-v="tsbadd">Tambah dan pakai</button>`;
    } else {
      const days = Object.keys(T.h).sort().reverse(), sum = o => Object.keys(o).reduce((a, k) => a + o[k], 0), all = days.reduce((a, k) => a + sum(T.h[k]), 0);
      const now = new Date(), wk = [];
      for (let i = 6; i >= 0; i--) { const x = new Date(now); x.setDate(x.getDate() - i); wk.push([['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'][x.getDay()], sum(T.h[dk(x)] || {})]); }
      const mx = Math.max(1, ...wk.map(w => w[1])), today = sum(T.h[dk(now)] || {});
      body = `<div class="hs"><div><b>${today}</b><small>Hari ini</small></div><div><b>${wk.reduce((a, w) => a + w[1], 0)}</b><small>7 hari</small></div><div><b>${all}</b><small>Total</small></div></div>
<div class="bars" role="img" aria-label="Grafik dzikir 7 hari terakhir">${wk.map(w => `<div class="${w[1] ? '' : 'z'}"><i style="height:${Math.max(3, Math.round(w[1] / mx * 70))}px"></i>${w[0]}</div>`).join('')}</div>
${days.length ? days.slice(0, 30).map(k => { const o = T.h[k], dt = new Date(k + 'T00:00:00'); return `<div class="hd"><div><span>${dt.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' })}</span><span>${sum(o)}</span></div><small>${Object.keys(o).map(i => esc(T.nm[i] || i) + ' ' + o[i]).join(' · ')}</small></div>`; }).join('') : '<p class="empty">Riwayat muncul setelah Anda mulai berdzikir.</p>'}
${days.length ? `<button class="btn dg sm" style="margin-top:16px" data-a="v2" data-v="tsbclr">${tsbArm === 'clr' ? 'Ketuk lagi untuk menghapus semua riwayat' : 'Hapus riwayat'}</button>` : ''}`;
    }
    sh.innerHTML = `<div class="sc"><div class="grab"></div><h3>Daftar dzikir</h3><div class="seg tabs">${tabs.map(t => `<button class="${tsbTab === t[0] ? 'on' : ''}" data-a="v2" data-v="tsbtab:${t[0]}">${t[1]}</button>`).join('')}</div><div class="lv">${body}</div></div>`;
    sh.classList.add('on');
  }
  function tsbNext() {
    const all = tsbAll(), i = all.findIndex(x => x.id === S.tsb.cur); S.tsb.cur = all[(i + 1) % all.length].id; saveSoon(); tsbDraw(); hapt(15);
  }
  let lastReset = null;
  function tsbReset() {
    const d = tsbCur(), T = S.tsb, was = T.c[d.id] || 0;
    if (!was) { toast('Hitungan sudah nol'); return; }
    T.c[d.id] = 0; lastReset = { id: d.id, n: was }; saveSoon(); tsbDraw(); hapt(40);
    toast(`${d.n} diatur ulang`, { label: 'Urungkan', fn: () => { if (lastReset) { S.tsb.c[lastReset.id] = lastReset.n; lastReset = null; saveSoon(); tsbDraw(); } } });
  }

  // =====================================================================
  //  DOA HARIAN
  // =====================================================================
  const dq = { q: '', cat: 'all', open: -1 };
  let AUD = null, playing = -1, pSeq = 0;
  function stopAud() {
    pSeq++; try { AUD && AUD.pause(); } catch (e) {} AUD = null;
    if (NAT) { try { AndroidBridge.stopSpeak(); } catch (e) {} }
    try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) {}
    if (playing !== -1) { playing = -1; if ($('p6') && $('p6').classList.contains('on')) doaMark(); }
  }
  function doaMark() {
    document.querySelectorAll('#dlist .dx [data-v^="doaplay:"]').forEach(b => {
      const on = +b.dataset.v.split(':')[1] === playing;
      b.classList.toggle('on', on); b.innerHTML = I(on ? P.stop : P.play) + (on ? 'Berhenti' : 'Dengarkan');
    });
  }
  const pad3 = x => String(x).padStart(3, '0');
  function doaPlay(i) {
    if (playing === i) { stopAud(); return; }
    stopAud(); const d = window.DOA[i], my = ++pSeq; playing = i; doaMark();
    if (d.q) {
      const urls = d.q.map(r => { const [s, a] = r.split(':'); return `https://everyayah.com/data/Alafasy_128kbps/${pad3(s)}${pad3(a)}.mp3`; });
      let k = 0;
      const next = () => {
        if (my !== pSeq) return;
        const a = AUD = new Audio();
        cached('sabiq-audio', urls[k], 120).then(u => { if (my !== pSeq) return; a.src = u || urls[k]; a.play().catch(() => { if (my !== pSeq) return; stopAud(); toast('Audio belum tersimpan dan tidak ada internet.'); }); });
        a.onended = () => { if (my !== pSeq) return; k++; k < urls.length ? next() : stopAud(); };
        a.onerror = () => { if (my !== pSeq) return; stopAud(); toast('Audio tidak dapat dimuat. Periksa koneksi internet.'); };
      };
      next(); return;
    }
    if (NAT) { try { AndroidBridge.speak(d.a); } catch (e) { stopAud(); toast('Suara perangkat tidak tersedia.'); } return; }
    if (!window.speechSynthesis) { stopAud(); toast('Peramban ini tidak mendukung suara.'); return; }
    const vs = speechSynthesis.getVoices(), v = vs.find(x => /^ar/i.test(x.lang));
    if (vs.length && !v) { stopAud(); toast('Perangkat tidak memiliki suara bahasa Arab.'); return; }
    const u = new SpeechSynthesisUtterance(d.a); u.lang = 'ar-SA'; u.rate = .85; if (v) u.voice = v;
    u.onend = () => { if (my === pSeq) stopAud(); }; u.onerror = () => { if (my === pSeq) { stopAud(); toast('Suara Arab gagal diputar.'); } };
    speechSynthesis.speak(u);
  }
  window.nativeTts = function (st) {
    if (st === 'done') { stopAud(); return; }
    stopAud();
    if (st === 'nolang') toast('Suara Arab belum terpasang di perangkat.', { label: 'Pengaturan', fn: () => { try { AndroidBridge.ttsSettings(); } catch (e) {} } });
    else toast('Suara perangkat gagal diputar.');
  };
  INIT.doa = function () {
    $('p6').innerHTML = head('Doa Harian', `${window.DOA.length} doa dengan sumber`) +
      `<div class="srch">${I(P.search)}<input class="sin" id="dq" placeholder="Cari doa, bacaan, atau arti" autocomplete="off" value="${esc(dq.q)}"></div><div class="srl" id="dcat"></div>
<div class="fz"><span>Ukuran Arab</span><button data-a="v2" data-v="fs:-2" aria-label="Perkecil">A−</button><button data-a="v2" data-v="fs:2" aria-label="Perbesar">A+</button></div><div id="dlist"></div>`;
    $('dq').oninput = e => { dq.q = e.target.value; dq.open = -1; doaList(); };
    doaList();
  };
  function doaList() {
    const cats = [['all', 'Semua'], ['fav', 'Tersimpan']].concat(window.DOA_CAT);
    $('dcat').innerHTML = cats.map(c => `<button class="pill${dq.cat === c[0] ? ' on' : ''}" data-a="v2" data-v="dcat:${c[0]}">${c[1]}</button>`).join('');
    const q = plain(dq.q).trim(), fav = S.v2.fav.doa, cn = Object.fromEntries(window.DOA_CAT);
    const items = window.DOA.map((d, i) => [d, i]).filter(([d]) => (dq.cat === 'all' || (dq.cat === 'fav' ? fav[d.t] : d.k === dq.cat)) && (!q || plain(d.t + ' ' + d.l + ' ' + d.i + ' ' + d.a + ' ' + cn[d.k]).includes(q)));
    $('dlist').style.setProperty('--fs', S.v2.fs + 'px');
    $('dlist').innerHTML = items.length ? items.map(([d, i], n) => {
      const o = dq.open === i, f = fav[d.t];
      return `<div class="dc${o ? ' open' : ''}"><button class="dh" data-a="v2" data-v="dopen:${i}" aria-expanded="${o}"><span class="dn">${i + 1}</span><span><b>${esc(d.t)}${f ? I(P.star, 'fv') : ''}</b><small>${esc(cn[d.k])}</small></span>${CHV}</button>
${o ? `<div class="db"><div class="da" lang="ar">${esc(d.a)}</div><p class="dl">${esc(d.l)}</p><p class="di">${esc(d.i)}</p><p class="ds">Sumber: ${esc(d.s)}</p>
<div class="dx"><button data-a="v2" data-v="doaplay:${i}">${I(P.play)}Dengarkan</button><button class="${f ? 'on' : ''}" data-a="v2" data-v="dfav:${i}">${I(P.star, 'f')}${f ? 'Tersimpan' : 'Simpan'}</button><button data-a="v2" data-v="dcopy:${i}">${I(P.copy)}Salin</button></div>
<div class="dn2">Audio: ${d.q ? 'bacaan qari Mishari Alafasy (butuh internet)' : 'suara Arab dari perangkat'}</div></div>` : ''}</div>`;
    }).join('') : `<div class="empty">${dq.cat === 'fav' ? 'Belum ada doa tersimpan. Buka sebuah doa lalu ketuk Simpan.' : 'Doa tidak ditemukan. Coba kata lain.'}</div>`;
    doaMark();
  }

  // =====================================================================
  //  ASMAUL HUSNA
  // =====================================================================
  const aq = { q: '', fav: false, open: -1 };
  INIT.asma = function () {
    const n = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 864e5) % 99, a = window.ASMA[n];
    $('p7').innerHTML = head('Asmaul Husna', '99 nama Allah') +
      `<div class="card asd"><div class="k">Nama hari ini · ${n + 1}</div><div class="ar" lang="ar">${esc(a[0])}</div><b>${esc(a[1])}</b><p>${esc(a[2])}</p></div>
<div class="srch">${I(P.search)}<input class="sin" id="aqi" placeholder="Cari nama, arti, atau nomor" autocomplete="off" value="${esc(aq.q)}"></div>
<div class="srl" id="afl"></div><div id="al"></div>`;
    $('aqi').oninput = e => { aq.q = e.target.value; aq.open = -1; asmaList(); };
    asmaList();
  };
  function asmaList() {
    const fav = S.v2.fav.asma, q = plain(aq.q).trim();
    $('afl').innerHTML = [[false, 'Semua'], [true, 'Tersimpan']].map(c => `<button class="pill${aq.fav === c[0] ? ' on' : ''}" data-a="v2" data-v="afav:${c[0] ? 1 : 0}">${c[1]}</button>`).join('');
    const items = window.ASMA.map((a, i) => [a, i]).filter(([a, i]) => (!aq.fav || fav[i + 1]) && (!q || plain((i + 1) + ' ' + a[1] + ' ' + a[2] + ' ' + a[3]).includes(q) || a[0].includes(aq.q.trim())));
    $('al').innerHTML = items.length ? items.map(([a, i]) => {
      const o = aq.open === i, f = fav[i + 1];
      return `<div class="dc${o ? ' open' : ''}"><button class="ah2" data-a="v2" data-v="aopen:${i}" aria-expanded="${o}"><span class="dn">${i + 1}</span><span><b style="display:block;font-weight:600">${esc(a[1])}${f ? I(P.star, 'fv') : ''}</b><small style="color:var(--mute);font-size:12px">${esc(a[2])}</small></span><span class="ar" lang="ar">${esc(a[0])}</span></button>
${o ? `<div class="db"><p class="di" style="margin-top:2px">${esc(a[3])}</p><div class="dx" style="grid-template-columns:1fr 1fr"><button class="${f ? 'on' : ''}" data-a="v2" data-v="afv:${i}">${I(P.star, 'f')}${f ? 'Tersimpan' : 'Simpan'}</button><button data-a="v2" data-v="acopy:${i}">${I(P.copy)}Salin</button></div></div>` : ''}</div>`;
    }).join('') : `<div class="empty">${aq.fav ? 'Belum ada nama tersimpan. Buka sebuah nama lalu ketuk Simpan.' : 'Nama tidak ditemukan.'}</div>`;
  }

  // =====================================================================
  //  RAMADAN
  // =====================================================================
  const rmMemo = {};
  function rmInfo(date) {
    const t = date ? { y: date.getFullYear(), m: date.getMonth() + 1, d: date.getDate() } : dnow(), r = S.rm, { lat, lng } = S.set;
    const k = [Astro.key(t), r.method, lat.toFixed(2), lng.toFixed(2), JSON.stringify(r.corr)].join('|');
    if (rmMemo[k] !== undefined) return rmMemo[k];
    let v = null; try { v = Astro.current(t, r.method, lat, lng, r.corr); } catch (e) { console.error(e); }
    if (Object.keys(rmMemo).length > 40) Object.keys(rmMemo).forEach(x => delete rmMemo[x]);
    return rmMemo[k] = v;
  }
  const rmOn = date => { const i = rmInfo(date); return !!(S.rm.auto && i && i.active); };
  const imsakOf = T => T.subuh - 10;
  function rmFmtHM(ms) { return new Date(ms).toLocaleString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); }
  V2.hijri = function (now, hj) {
    const i = rmOn(now) ? rmInfo(now) : null;
    return i ? `${i.day} Ramadan ${i.hy} H` : hj;
  };
  V2.pname = (p, d) => (p[0] === 'maghrib' && S.rm.buka && rmOn(d)) ? 'Maghrib · Berbuka' : p[1];
  V2.alarms = function (d, T, out) {
    if (!S.rm.auto || !rmOn(d)) return;
    const base = d.getTime(), r = S.rm, now = Date.now();
    const add = (k, n, min, b) => { const ts = base + Math.floor(min) * 60000; if (ts > now) out.push({ k, n, t: ts, m: 'note', b }); };
    const im = imsakOf(T);
    if (r.sahur) add('sahur', 'Waktunya sahur', im - r.sahurMin, `Imsak pukul ${fm(im)}. Segera sahur.`);
    if (r.imsak) add('imsak', 'Waktu imsak', im, `Imsak telah tiba. Subuh pukul ${fm(T.subuh)}.`);
    if (r.buka && !(S.set.on && !S.set.mute.maghrib)) add('berbuka', 'Waktu berbuka', T.maghrib, `Maghrib pukul ${fm(T.maghrib)}. Selamat berbuka puasa.`);
  };
  function rmNext(now) {
    const T = calc(now), m = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60, im = imsakOf(T);
    if (m < im) return { n: 'Imsak', t: im - m };
    if (m < T.maghrib) return { n: 'Berbuka', t: T.maghrib - m };
    const tm = new Date(now); tm.setDate(tm.getDate() + 1);
    if (rmOn(tm)) return { n: 'Imsak besok', t: 1440 - m + imsakOf(calc(tm)) };
    return null;
  }
  const hms = min => { const s = Math.max(0, Math.round(min * 60)); return p2(Math.floor(s / 3600)) + ':' + p2(Math.floor(s % 3600 / 60)) + ':' + p2(s % 60); };
  function rmHomeHTML() {
    if (!S.rm || !S.rm.auto) return '';
    const i = rmInfo(); if (!i) return '';
    const now = new Date();
    if (i.active) {
      const T = calc(now), nx = rmNext(now);
      return `<div class="rmc" role="button" tabindex="0" data-a="v2" data-v="open:ramadan"><div class="rk">Ramadan ${i.hy} H · Hari ke-${i.day} dari ${i.days}</div>
${nx ? `<div class="rt" id="rmt">${nx.n === 'Berbuka' ? 'Berbuka dalam' : nx.n === 'Imsak' ? 'Imsak dalam' : 'Imsak besok dalam'}</div><div class="rcd" id="rmcd">${hms(nx.t)}</div>` : `<div class="rt" id="rmt">Hari terakhir Ramadan</div><div class="rcd" id="rmcd">—</div>`}
<div class="rcol"><div><small>Imsak</small><b>${fm(imsakOf(T))}</b></div><div><small>Subuh</small><b>${fm(T.subuh)}</b></div><div><small>Berbuka</small><b>${fm(T.maghrib)}</b></div></div><div class="rbar"><i style="width:${Math.round(i.day / i.days * 100)}%"></i></div></div>`;
    }
    if (i.until <= 45) return `<button class="rmn" data-a="v2" data-v="open:ramadan"><span><b>Ramadan ${i.hy} H dalam ${i.until} hari</b><small>${fmtD(i.start)} · ${esc(S.set.city === 'GPS' ? 'lokasi Anda' : S.set.city)}</small></span>${CHV}</button>`;
    return '';
  }
  V2.afterRender = function () {
    const el = $('rmh'); if (el) { const h = rmHomeHTML(); if (el._h !== h) { el._h = h; el.innerHTML = h; } }
    if ($('p2').classList.contains('on')) hubR();
    if (curSub === 'ramadan') rmPage();
  };
  let tickLast = 0;
  V2.tick = function (n, T) {
    const s = n.getTime();
    if (s - tickLast < 900) return; tickLast = s;
    const cd = $('rmcd');
    if (cd && S.rm.auto) { const nx = rmNext(n); if (nx) { cd.textContent = hms(nx.t); } }
    if (NAT || !S.rm.auto || !rmOn(n)) return;
    const m = n.getHours() * 60 + n.getMinutes(), td = dk(n), r = S.rm, im = imsakOf(T);
    const fire = (id, on, at, title, body) => {
      const key = td + id; if (!on || r.fired[key] || m < Math.floor(at) || m >= Math.floor(at) + 3) return;
      Object.keys(r.fired).forEach(x => { if (!x.startsWith(td)) delete r.fired[x]; }); r.fired[key] = 1; saveSoon();
      toast(`${title}: ${body}`); tone(660, .4, .15); tone(880, .5, .15, .25);
      try { if (Notification.permission === 'granted') new Notification('SABIQ · ' + title, { body }); } catch (e) {}
    };
    fire('sahur', r.sahur, im - r.sahurMin, 'Waktunya sahur', `imsak pukul ${fm(im)}`);
    fire('imsak', r.imsak, im, 'Waktu imsak', `subuh pukul ${fm(T.subuh)}`);
    fire('buka', r.buka && !S.set.on, T.maghrib, 'Waktu berbuka', 'selamat berbuka puasa');
  };
  function rmPage() {
    const el = $('p9'); if (!el) return;
    const r = S.rm, now = new Date(), i = rmInfo(now), city = S.set.city === 'GPS' ? 'Lokasi Anda' : S.set.city;
    const scroll = window.scrollY;
    let h = head('Ramadan', `${esc(city)} · metode ${r.method === 'kemenag' ? 'Kemenag RI' : r.method === 'wujud' ? 'Wujudul hilal' : 'Umm al-Qura'}`);
    if (!i) { el.innerHTML = h + '<div class="empty">Tanggal Ramadan tidak dapat dihitung untuk lokasi ini. Pilih lokasi lain di pengaturan.</div>'; return; }
    const raw = i.raw, c = i.corr, ev = raw.startEve, evs = raw.syawalEve;
    const mFor = e => e && e.alt != null ? `Sore ${fmtD(e.date, { day: 'numeric', month: 'long' })}: tinggi hilal ${fmtNum(e.alt, 2)}°, elongasi ${fmtNum(e.elong, 2)}°, ijtimak ${e.conj ? rmFmtHM(e.conj) : '—'}.` : '';
    const stat = i.active ? `Hari ke-${i.day}` : (i.until <= 1 ? 'Dimulai besok' : `${i.until} hari lagi`);
    h += `<div class="card rh"><div class="rk">Ramadan ${i.hy} H</div><div class="big">${i.active ? stat : stat}</div><p>${i.active ? `dari ${i.days} hari${r.auto ? ' · Mode Ramadan aktif otomatis' : ''}` : 'Mode Ramadan aktif otomatis saat 1 Ramadan tiba'}</p>
<div class="dts"><div><small>1 Ramadan</small><b>${fmtD(i.start, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</b></div><div><small>1 Syawal</small><b>${fmtD(Astro.addDays(i.end, 1), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</b></div></div></div>`;
    if (i.active) {
      const T = calc(now), nx = rmNext(now);
      h += `<div class="card rh" style="margin-top:12px"><div class="rt" style="margin:0" id="rmt">${nx ? (nx.n === 'Berbuka' ? 'Berbuka dalam' : nx.n === 'Imsak' ? 'Imsak dalam' : 'Imsak besok dalam') : 'Hari terakhir'}</div><div class="rcd" id="rmcd">${nx ? hms(nx.t) : '—'}</div>
<div class="rcol"><div><small>Imsak</small><b>${fm(imsakOf(T))}</b></div><div><small>Subuh</small><b>${fm(T.subuh)}</b></div><div><small>Berbuka</small><b>${fm(T.maghrib)}</b></div></div></div>`;
    }
    h += `<div class="lbl">Jadwal Ramadan · ${esc(city)}</div><div class="cal"><div class="cr h"><span>Hr</span><span>Tanggal</span><span>Imsak</span><span>Subuh</span><span>Buka</span><span>Isya</span></div>`;
    for (let k = 0; k < i.days; k++) {
      const t = Astro.addDays(i.start, k), dt = new Date(t.y, t.m - 1, t.d), T = calc(dt), isT = Astro.key(t) === Astro.key(dnow());
      h += `<div class="cr${isT ? ' t' : ''}${k + 1 >= 21 ? ' l' : ''}"><span class="n">${k + 1}</span><span>${dt.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' })}</span><span>${fm(imsakOf(T))}</span><span>${fm(T.subuh)}</span><span>${fm(T.maghrib)}</span><span>${fm(T.isya)}</span></div>`;
    }
    h += `</div><span class="note" style="margin-top:8px">Titik emas menandai 10 hari terakhir. Jadwal mengikuti lokasi di pengaturan; imsak = Subuh − 10 menit, berbuka = Maghrib.</span>`;
    h += `<div class="lbl">Penentuan awal Ramadan</div><div class="box">${Object.keys(Astro.METHODS).map(k => `<button class="mth${r.method === k ? ' on' : ''}" data-a="v2" data-v="rmmeth:${k}"><span class="rdo"></span><span><b>${k === 'kemenag' ? 'Kemenag RI (MABIMS)' : k === 'wujud' ? 'Wujudul hilal' : 'Umm al-Qura'}</b><small>${k === 'kemenag' ? 'Hilal terlihat bila tinggi ≥ 3° dan elongasi ≥ 6,4° saat Matahari terbenam di lokasi Anda.' : k === 'wujud' ? 'Awal bulan bila ijtimak terjadi sebelum Matahari terbenam dan bulan di atas ufuk.' : 'Kalender resmi Arab Saudi (tabel Umm al-Qura bawaan perangkat).'}</small></span></button>`).join('')}</div>`;
    h += `<span class="note" style="margin-top:8px">${r.method === 'umqura' ? 'Berdasarkan tabel Umm al-Qura.' : esc(mFor(ev) || '')}${raw.istikmal ? ' Hilal belum memenuhi kriteria, bulan digenapkan 30 hari (istikmal).' : ''} Hasil hisab ini dapat berbeda satu hari dari penetapan pemerintah (sidang isbat); gunakan koreksi di bawah bila perlu.</span>`;
    h += `<div class="lbl">Koreksi manual · ${i.hy} H</div><div class="box"><div class="r2"><span><b>Awal Ramadan</b><small>${fmtD(i.start, { weekday: 'short', day: 'numeric', month: 'short' })}${c.s ? ` (hisab: ${fmtD(raw.start, { day: 'numeric', month: 'short' })})` : ''}</small></span><div class="stp"><button data-a="v2" data-v="rmcorr:s:-1" aria-label="Mundur sehari">−</button><output>${c.s > 0 ? '+' : ''}${c.s} hari</output><button data-a="v2" data-v="rmcorr:s:1" aria-label="Maju sehari">+</button></div></div>
<div class="r2"><span><b>1 Syawal</b><small>${fmtD(Astro.addDays(i.end, 1), { weekday: 'short', day: 'numeric', month: 'short' })}${c.e ? ` (hisab: ${fmtD(Astro.addDays(raw.end, 1), { day: 'numeric', month: 'short' })})` : ''}</small></span><div class="stp"><button data-a="v2" data-v="rmcorr:e:-1" aria-label="Mundur sehari">−</button><output>${c.e > 0 ? '+' : ''}${c.e} hari</output><button data-a="v2" data-v="rmcorr:e:1" aria-label="Maju sehari">+</button></div></div>
${c.s || c.e ? `<div class="r2 wr"><button class="mini" data-a="v2" data-v="rmcorr:reset">Kembalikan ke hasil hisab</button></div>` : ''}</div>`;
    const sw = (v, on) => `<button class="sw${on ? ' on' : ''}" role="switch" aria-checked="${on}" data-a="v2" data-v="${v}"><i></i></button>`;
    h += `<div class="lbl">Pengaturan Ramadan</div><div class="box"><div class="r2"><span><b>Mode Ramadan otomatis</b><small>Kartu Ramadan, hari Hijriah, dan pengingat aktif sendiri sesuai tanggal</small></span>${sw('rmsw:auto', r.auto)}</div>
<div class="r2"><span><b>Pengingat sahur</b><small>${r.sahurMin} menit sebelum imsak</small></span>${sw('rmsw:sahur', r.sahur)}</div>
<div class="r2 wr">${[15, 30, 45, 60].map(n => `<button class="pill${r.sahurMin === n ? ' on' : ''}" data-a="v2" data-v="rmmin:${n}">${n} mnt</button>`).join('')}</div>
<div class="r2"><span><b>Pengingat imsak</b></span>${sw('rmsw:imsak', r.imsak)}</div>
<div class="r2"><span><b>Pengingat berbuka</b><small>${S.set.on && !S.set.mute.maghrib ? 'Adzan Maghrib sudah menandai waktu berbuka' : 'Notifikasi saat Maghrib'}</small></span>${sw('rmsw:buka', r.buka)}</div></div>
<span class="note" style="margin-top:8px">${NAT ? 'Pengingat berbunyi otomatis walau aplikasi ditutup. Pastikan izin notifikasi aktif di menu Atur.' : 'Di peramban, pengingat hanya berbunyi saat tab SABIQ terbuka.'}</span>`;
    el.innerHTML = h; scrollTo(0, scroll);
  }
  INIT.ramadan = rmPage;

  // =====================================================================
  //  MASJID & MUSHOLA
  // =====================================================================
  const MJ = { pos: null, src: '', acc: 0, label: '', rad: 2000, loaded: 0, type: 'all', sort: 'dist', named: true, q: '', items: [], sel: null, loading: false, err: '', cached: 0, limit: 40, area: [], areaLoading: false, locErr: '', map: null, trunc: false, started: false };
  const OVP = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
  const MJ_KEY = 'sabiq_mj';
  const hav = (a, b, c, d) => { const R = 6371000, r = Math.PI / 180, x = (c - a) * r, y = (d - b) * r, h = Math.sin(x / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(y / 2) ** 2; return 2 * R * Math.asin(Math.min(1, Math.sqrt(h))); };
  const fDist = m => m < 1000 ? Math.max(10, Math.round(m / 10) * 10) + ' m' : fmtNum(m / 1000, 1) + ' km';
  const isMush = (n, t) => /\b(mushol+a|musol+a|mushalla|musalla|musala|surau|langgar|prayer room|ruang ibadah)\b/i.test(n || '') || t.amenity === 'prayer_room';
  function addrOf(t) {
    const a = [];
    if (t['addr:street']) a.push(t['addr:street'] + (t['addr:housenumber'] ? ' No. ' + t['addr:housenumber'] : ''));
    else if (t['addr:full']) a.push(t['addr:full']);
    ['addr:subdistrict', 'addr:village', 'addr:suburb', 'addr:district', 'addr:city', 'addr:town'].forEach(k => { if (t[k] && !a.includes(t[k])) a.push(t[k]); });
    if (t['addr:postcode']) a.push(t['addr:postcode']);
    return a.join(', ');
  }
  function mjParse(els) {
    const out = [], seen = {};
    for (const e of els) {
      const lat = e.lat != null ? e.lat : e.center && e.center.lat, lng = e.lon != null ? e.lon : e.center && e.center.lon;
      if (lat == null || lng == null) continue;
      const id = e.type[0] + e.id; if (seen[id]) continue; seen[id] = 1;
      const t = e.tags || {}, name = (t.name || t['name:id'] || t['name:en'] || '').trim();
      out.push({ id, lat, lng, name, mush: isMush(name, t), addr: addrOf(t), hours: t.opening_hours || '', phone: t.phone || t['contact:phone'] || '' });
    }
    return out;
  }
  async function ovp(q) {
    let lastErr = null;
    for (const url of OVP) {
      const ac = new AbortController(), to = setTimeout(() => ac.abort(), 28000);
      try {
        const r = await fetch(url, { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, signal: ac.signal });
        clearTimeout(to);
        if (!r.ok) { lastErr = new Error('HTTP ' + r.status); continue; }
        const j = await r.json();
        if (j.remark && /error|timed out|too many/i.test(j.remark) && !(j.elements && j.elements.length)) { lastErr = new Error(j.remark); continue; }
        return j.elements || [];
      } catch (e) { clearTimeout(to); lastErr = e; }
    }
    throw lastErr || new Error('gagal');
  }
  const cKey = (la, ln, r) => la.toFixed(2) + ',' + ln.toFixed(2) + ',' + r;
  const cGet = k => { try { return (JSON.parse(localStorage.getItem(MJ_KEY)) || {})[k] || null; } catch (e) { return null; } };
  function cSet(k, v) { try { const o = JSON.parse(localStorage.getItem(MJ_KEY)) || {}; o[k] = v; const ks = Object.keys(o).sort((a, b) => o[a].ts - o[b].ts); while (ks.length > 8) delete o[ks.shift()]; localStorage.setItem(MJ_KEY, JSON.stringify(o)); } catch (e) {} }
  async function mjLoad(force) {
    if (!MJ.pos) return;
    const { lat, lng } = MJ.pos, rad = MJ.rad, k = cKey(lat, lng, rad), c = cGet(k);
    if (c && !force) { MJ.items = c.items; MJ.loaded = rad; MJ.cached = c.ts; MJ.trunc = !!c.trunc; MJ.err = ''; if (Date.now() - c.ts < 6 * 36e5) { mjR(); return; } }
    MJ.loading = true; MJ.err = ''; mjR();
    const q = `[out:json][timeout:25];(nwr["amenity"="place_of_worship"]["religion"="muslim"](around:${rad},${lat},${lng});nwr["building"="mosque"](around:${rad},${lat},${lng}););out center tags 600;`;
    try {
      const els = await ovp(q); if (!MJ.pos || MJ.pos.lat !== lat || MJ.pos.lng !== lng) return;
      MJ.items = mjParse(els); MJ.loaded = rad; MJ.cached = 0; MJ.trunc = els.length >= 600;
      cSet(k, { ts: Date.now(), items: MJ.items, trunc: MJ.trunc });
    } catch (e) {
      MJ.err = (c ? 'Tidak dapat memperbarui data. Menampilkan data tersimpan.' : 'Tidak dapat memuat data masjid. Periksa koneksi internet lalu coba lagi.');
      if (!c) { MJ.items = []; MJ.loaded = 0; }
    }
    MJ.loading = false; mjR();
  }
  function mjLocate() {
    MJ.locErr = ''; MJ.locating = true; mjR();
    const fallback = why => {
      MJ.locating = false; MJ.locErr = why;
      const l = S.v2.mj;
      if (!MJ.pos) { const p = l && l.lat != null ? l : { lat: S.set.lat, lng: S.set.lng, src: 'city' }; setPos(p.lat, p.lng, p.src === 'gps' ? 'last' : 'city', 0); }
      else mjR();
    };
    if (!navigator.geolocation) { fallback('GPS tidak didukung di perangkat ini.'); return; }
    navigator.geolocation.getCurrentPosition(p => {
      MJ.locating = false; MJ.locErr = '';
      S.v2.mj = { lat: p.coords.latitude, lng: p.coords.longitude, src: 'gps', ts: Date.now() }; saveSoon();
      setPos(p.coords.latitude, p.coords.longitude, 'gps', p.coords.accuracy);
    }, er => fallback(er && er.code === 1 ? 'Izin lokasi ditolak. Aktifkan izin lokasi untuk SABIQ.' : er && er.code === 3 ? 'Waktu pencarian lokasi habis. Pastikan GPS menyala.' : 'Lokasi tidak dapat ditentukan.'), { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
  }
  function setPos(lat, lng, src, acc, label) {
    MJ.pos = { lat, lng }; MJ.src = src; MJ.acc = acc || 0; MJ.label = label || ''; MJ.sel = null; MJ.items = []; MJ.loaded = 0; MJ.limit = 40;
    if (MJ.map) MJ.map.focus(lat, lng, MJ.rad);
    mjLoad();
  }
  INIT.masjid = function () {
    $('p8').innerHTML = head('Masjid & Mushola', 'Terdekat dari lokasi Anda', `<button class="ghost" data-a="v2" data-v="mjloc" aria-label="Deteksi lokasi">${I(P.loc)}</button>`) +
      `<div id="mjbar"></div><div class="mm" id="mm"><div class="tiles" id="mmt"></div><div class="mks" id="mmk"></div><div class="mz"><button data-a="v2" data-v="mz:1" aria-label="Perbesar">+</button><button data-a="v2" data-v="mz:-1" aria-label="Perkecil">−</button><button data-a="v2" data-v="mzme" aria-label="Ke lokasi saya">${I(P.loc)}</button></div><div class="mmsg" id="mmsg"></div><div class="att">© <a href="https://www.openstreetmap.org/copyright" data-a="v2" data-v="osm">OpenStreetMap</a></div></div>
<div class="srch">${I(P.search)}<input class="sin" id="mjq" placeholder="Cari nama masjid atau alamat" autocomplete="off" value="${esc(MJ.q)}"></div><div id="mjfl"></div><div id="mjl"></div>`;
    MJ.map = new MiniMap($('mm'));
    $('mjq').oninput = e => { MJ.q = e.target.value; MJ.limit = 40; clearTimeout(MJ._qt); MJ._qt = setTimeout(mjList, 120); };
    if (MJ.pos) { MJ.map.focus(MJ.pos.lat, MJ.pos.lng, MJ.rad); mjR(); } else { MJ.started = true; mjLocate(); }
  };
  function mjFiltered() {
    if (!MJ.pos) return [];
    const q = plain(MJ.q).trim();
    return MJ.items.map(x => { x.d = hav(MJ.pos.lat, MJ.pos.lng, x.lat, x.lng); return x; })
      .filter(x => x.d <= MJ.rad && (MJ.type === 'all' || (MJ.type === 'mush') === x.mush) && (!MJ.named || x.name) && (!q || plain(x.name + ' ' + x.addr).includes(q)))
      .sort(MJ.sort === 'name' ? (a, b) => (a.name || '~').localeCompare(b.name || '~', 'id') || a.d - b.d : (a, b) => a.d - b.d);
  }
  function mjR() {
    if (curSub !== 'masjid' || !$('mjbar')) return;
    const posTxt = !MJ.pos ? 'Mencari lokasi…' : MJ.src === 'gps' ? `Lokasi Anda (GPS${MJ.acc ? ' ±' + Math.round(MJ.acc) + ' m' : ''})` : MJ.src === 'search' ? esc(MJ.label || 'Area pilihan') : MJ.src === 'last' ? 'Lokasi terakhir tersimpan' : 'Lokasi jadwal: ' + esc(S.set.city === 'GPS' ? 'Lokasi saya' : S.set.city);
    $('mjbar').innerHTML = `<div class="mj-bar"><span><b>${MJ.locating ? '<span class="sp2"></span>Mendeteksi lokasi…' : posTxt}</b><small>${MJ.pos ? MJ.pos.lat.toFixed(4) + ', ' + MJ.pos.lng.toFixed(4) : 'Izinkan akses lokasi bila diminta'}</small></span><button class="mini" data-a="v2" data-v="mjloc">Deteksi</button></div>${MJ.locErr ? `<div class="ban">${esc(MJ.locErr)}${MJ.src === 'city' || MJ.src === 'last' ? ' Memakai lokasi cadangan.' : ''}<button data-a="v2" data-v="mjloc">Coba lagi</button></div>` : ''}`;
    $('mjfl').innerHTML = `<div class="fr">${[['all', 'Semua'], ['masjid', 'Masjid'], ['mush', 'Mushola']].map(c => `<button class="pill${MJ.type === c[0] ? ' on' : ''}" data-a="v2" data-v="mjtype:${c[0]}">${c[1]}</button>`).join('')}<span style="flex:none;width:1px;background:var(--ln)"></span>${[1000, 2000, 5000, 10000].map(r => `<button class="pill${MJ.rad === r ? ' on' : ''}" data-a="v2" data-v="mjrad:${r}">${r / 1000} km</button>`).join('')}<span style="flex:none;width:1px;background:var(--ln)"></span><button class="pill${MJ.sort === 'dist' ? ' on' : ''}" data-a="v2" data-v="mjsort:dist">Terdekat</button><button class="pill${MJ.sort === 'name' ? ' on' : ''}" data-a="v2" data-v="mjsort:name">A–Z</button><button class="pill${MJ.named ? '' : ' on'}" data-a="v2" data-v="mjnamed">Tanpa nama</button></div>`;
    mjList();
  }
  function mjList() {
    const el = $('mjl'); if (!el) return;
    const list = mjFiltered(), show = list.slice(0, MJ.limit);
    let h = '';
    if (MJ.loading) h += `<div class="empty"><span class="sp2"></span>Memuat masjid dan mushola sekitar…</div>`;
    if (MJ.err) h += `<div class="ban">${esc(MJ.err)}<button data-a="v2" data-v="mjretry">Coba lagi</button></div>`;
    if (MJ.cached && !MJ.loading) h += `<span class="note">Data tersimpan ${new Date(MJ.cached).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}.</span>`;
    if (!MJ.loading && !MJ.err || list.length) {
      if (list.length) h += `<span class="note">${list.length} tempat dalam radius ${MJ.rad / 1000} km, data OpenStreetMap.${MJ.trunc ? ' Hasil dibatasi 600 tempat; perkecil radius.' : ''}</span>`;
      else if (!MJ.loading && MJ.pos && !MJ.err) h += `<div class="empty">Tidak ada tempat yang cocok. Perbesar radius, ubah filter, atau aktifkan "Tanpa nama".</div>`;
    }
    h += show.map(x => {
      const o = MJ.sel === x.id, nm = x.name || (x.mush ? 'Mushola tanpa nama' : 'Masjid tanpa nama');
      return `<div class="mi${o ? ' sel' : ''}" id="mi-${x.id}"><button class="mh" data-a="v2" data-v="mjsel:${x.id}"><span class="mt${x.mush ? ' m' : ''}">${I(x.mush ? P.musho : P.mosque)}</span><span><b>${esc(nm)}</b><small>${x.mush ? 'Mushola' : 'Masjid'}${x.addr ? ' · ' + esc(x.addr) : ''}</small></span><span class="dist">${fDist(x.d)}</span></button>
${o ? mjDetail(x) : ''}</div>`;
    }).join('');
    if (list.length > show.length) h += `<button class="more" data-a="v2" data-v="mjmore">Tampilkan lebih banyak (${list.length - show.length})</button>`;
    const q = MJ.q.trim();
    if (q.length >= 3) {
      h += `<button class="more" data-a="v2" data-v="mjarea" style="border-top:1px solid var(--ln)">Cari "${esc(q)}" sebagai area atau kota</button>`;
      if (MJ.areaLoading) h += `<div class="empty"><span class="sp2"></span>Mencari area…</div>`;
      else if (MJ.area && MJ.area.q === q) h += MJ.area.err ? `<div class="ban">${esc(MJ.area.err)}</div>` : MJ.area.res.map((a, i) => `<button class="zi" style="grid-template-columns:1fr" data-a="v2" data-v="mjgo:${i}"><b>${esc(a.display_name.split(',').slice(0, 2).join(','))}</b><small>${esc(a.display_name)}</small></button>`).join('');
    }
    el.innerHTML = h;
    if (MJ.map) MJ.map.setMarkers(list.slice(0, 150));
  }
  const MODES = [['walking', 'Jalan'], ['two-wheeler', 'Motor'], ['driving', 'Mobil']];
  function mjDetail(x) {
    const ad = x.addr || x.rev;
    return `<div class="md"><p><span>Alamat</span>${ad ? esc(ad) : x.revErr ? 'Alamat belum tercatat di OpenStreetMap.' : '<span class="sp2"></span>Memuat alamat…'}</p><p><span>Koordinat</span>${x.lat.toFixed(5)}, ${x.lng.toFixed(5)} · ${fDist(x.d)} dari lokasi Anda</p>${x.hours ? `<p><span>Jam buka</span>${esc(x.hours)}</p>` : ''}${x.phone ? `<p><span>Telepon</span>${esc(x.phone)}</p>` : ''}
<div class="seg">${MODES.map(m => `<button class="${S.v2.mode === m[0] ? 'on' : ''}" data-a="v2" data-v="mjmode:${m[0]}">${m[1]}</button>`).join('')}</div>
<div class="two"><button class="btn f" data-a="v2" data-v="mjnav:${x.id}">Navigasi</button><button class="btn" data-a="v2" data-v="mjmap:${x.id}">Buka di Maps</button></div></div>`;
  }
  async function mjRev(x) {
    if (x.addr || x.rev || x.revBusy) return; x.revBusy = true;
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&accept-language=id&lat=${x.lat}&lon=${x.lng}`);
      if (!r.ok) throw 0; const j = await r.json(); const a = j.address || {};
      const parts = [a.road && (a.road + (a.house_number ? ' No. ' + a.house_number : '')), a.neighbourhood || a.quarter, a.village || a.suburb, a.city_district || a.county, a.city || a.town || a.municipality || a.regency, a.state, a.postcode].filter(Boolean);
      x.rev = parts.length ? parts.join(', ') : (j.display_name || ''); if (!x.rev) x.revErr = 1;
    } catch (e) { x.revErr = 1; }
    x.revBusy = false; if (MJ.sel === x.id) mjList();
  }
  function mjSelect(id, fromMap) {
    MJ.sel = MJ.sel === id && !fromMap ? null : id;
    const x = MJ.items.find(i => i.id === id);
    mjList();
    if (MJ.sel && x) {
      MJ.map && MJ.map.panTo(x.lat, x.lng);
      mjRev(x);
      if (fromMap) { const e = $('mi-' + id); e && e.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    }
  }
  async function mjGeocode() {
    const q = MJ.q.trim(); if (q.length < 3) return;
    MJ.areaLoading = true; mjList();
    try {
      const r = await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&accept-language=id&q=' + encodeURIComponent(q));
      if (!r.ok) throw 0; const res = await r.json();
      MJ.area = res.length ? { q, res } : { q, res: [], err: 'Area tidak ditemukan.' };
    } catch (e) { MJ.area = { q, res: [], err: 'Pencarian area gagal. Periksa koneksi internet.' }; }
    MJ.areaLoading = false; mjList();
  }

  // ---- peta mini: ubin OpenStreetMap + penanda, tanpa pustaka luar ----
  function MiniMap(el) {
    const self = this, T = $('mmt'), K = $('mmk');
    let z = 15, lat = -6.2, lng = 106.8, w = 300, h = 300, fails = 0, oks = 0;
    const tiles = {}, ptr = {}, wrap = x => { const n = 2 ** Math.floor(z); return ((x % n) + n) % n; };
    const proj = (la, ln, zz) => { const s = 256 * 2 ** zz, sn = Math.sin(la * Math.PI / 180); return { x: (ln + 180) / 360 * s, y: (0.5 - Math.log((1 + sn) / (1 - sn)) / (4 * Math.PI)) * s }; };
    const unproj = (x, y, zz) => { const s = 256 * 2 ** zz; return { lng: x / s * 360 - 180, lat: Math.atan(Math.sinh(Math.PI * (1 - 2 * y / s))) * 180 / Math.PI }; };
    let markers = [], mEls = {};
    function size() { const r = el.getBoundingClientRect(); w = r.width || 300; h = r.height || 300; }
    function render() {
      size(); const c = proj(lat, lng, z), x0 = c.x - w / 2, y0 = c.y - h / 2, n = 2 ** z;
      const tx0 = Math.floor(x0 / 256), tx1 = Math.floor((x0 + w) / 256), ty0 = Math.max(0, Math.floor(y0 / 256)), ty1 = Math.min(n - 1, Math.floor((y0 + h) / 256)), need = {};
      for (let tx = tx0; tx <= tx1; tx++) for (let ty = ty0; ty <= ty1; ty++) {
        const k = z + '/' + wrap(tx) + '/' + ty + '@' + tx; need[k] = 1;
        let im = tiles[k];
        if (!im) {
          im = tiles[k] = document.createElement('img'); im.alt = ''; im.draggable = false; im.decoding = 'async';
          im.onload = () => { oks++; im.classList.add('ld'); msg(''); }; im.onerror = () => { fails++; if (!oks && fails > 3) msg('Peta area ini belum tersimpan dan tidak ada internet. Daftar masjid tetap tersedia.'); };
          T.appendChild(im); const tu = `https://tile.openstreetmap.org/${z}/${wrap(tx)}/${ty}.png`; cached('sabiq-tiles', tu, 700).then(u => { if (im.isConnected) im.src = u || tu; });
        }
        im.style.left = Math.round(tx * 256 - x0) + 'px'; im.style.top = Math.round(ty * 256 - y0) + 'px';
      }
      Object.keys(tiles).forEach(k => { if (!need[k]) { const u = tiles[k].src; tiles[k].remove(); delete tiles[k]; if (u.startsWith('blob:')) URL.revokeObjectURL(u); } });
      place();
    }
    const msg = t => { const m = $('mmsg'); if (m) { m.textContent = t; m.classList.toggle('on', !!t); } };
    const scr = (la, ln) => { const c = proj(lat, lng, z), p = proj(la, ln, z); let dx = p.x - c.x; const full = 256 * 2 ** z; if (dx > full / 2) dx -= full; if (dx < -full / 2) dx += full; return { x: dx + w / 2, y: p.y - c.y + h / 2 }; };
    function place() {
      let h2 = '';
      if (MJ.pos) {
        const p = scr(MJ.pos.lat, MJ.pos.lng), mpp = 156543.03 * Math.cos(MJ.pos.lat * Math.PI / 180) / 2 ** z, rr = Math.min(400, (MJ.acc || 0) / mpp);
        h2 += `<div class="me" style="transform:translate(${p.x}px,${p.y}px)">${rr > 12 ? `<u style="width:${rr * 2}px;height:${rr * 2}px"></u>` : ''}<i></i></div>`;
      }
      K.querySelectorAll('.mk').forEach(e => e.remove());
      K.querySelectorAll('.me').forEach(e => e.remove());
      K.insertAdjacentHTML('beforeend', h2);
      const f = document.createDocumentFragment();
      markers.forEach(m => {
        const p = scr(m.lat, m.lng); if (p.x < -20 || p.y < -20 || p.x > w + 20 || p.y > h + 20) return;
        const b = document.createElement('button'); b.className = 'mk' + (m.mush ? ' m' : '') + (MJ.sel === m.id ? ' sel' : ''); b.style.transform = `translate(${p.x}px,${p.y}px)`; b.dataset.a = 'v2'; b.dataset.v = 'mkpick:' + m.id; b.setAttribute('aria-label', m.name || 'Tempat ibadah'); b.innerHTML = '<i></i>'; f.appendChild(b);
      });
      K.appendChild(f);
    }
    let raf = 0; const soon = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); }); };
    this.setMarkers = ms => { markers = ms; soon(); };
    this.focus = (la, ln, rad) => {
      lat = la; lng = ln; size();
      const need = Math.log2(156543.03 * Math.cos(la * Math.PI / 180) * Math.min(w, h) / (rad * 2.3)); z = Math.max(11, Math.min(18, Math.floor(need))); render();
    };
    this.panTo = (la, ln) => { lat = la; lng = ln; soon(); };
    this.zoom = d => { const nz = Math.max(3, Math.min(19, z + d)); if (nz !== z) { z = nz; render(); } };
    this.center = () => { if (MJ.pos) { lat = MJ.pos.lat; lng = MJ.pos.lng; soon(); } };
    // gestur: geser, cubit, roda, ketuk ganda
    let drag = null, pinch = 0, moved = false;
    el.addEventListener('pointerdown', e => { if (e.target.closest('.mz,.att')) return; ptr[e.pointerId] = e; const ks = Object.keys(ptr); if (ks.length === 1) { drag = { x: e.clientX, y: e.clientY, cap: false }; moved = false; } else if (ks.length === 2) { pinch = Math.hypot(ptr[ks[0]].clientX - ptr[ks[1]].clientX, ptr[ks[0]].clientY - ptr[ks[1]].clientY); } });
    el.addEventListener('pointermove', e => {
      if (!ptr[e.pointerId]) return; ptr[e.pointerId] = e; const ks = Object.keys(ptr);
      if (ks.length === 2) { const d = Math.hypot(ptr[ks[0]].clientX - ptr[ks[1]].clientX, ptr[ks[0]].clientY - ptr[ks[1]].clientY); if (pinch && d / pinch > 1.5) { self.zoom(1); pinch = d; } else if (pinch && d / pinch < 0.66) { self.zoom(-1); pinch = d; } return; }
      if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.cap && Math.hypot(dx, dy) > 5) { drag.cap = true; try { el.setPointerCapture(e.pointerId); } catch (x) {} }
      if (drag.cap) { moved = true; const c = proj(lat, lng, z), q = unproj(c.x - dx, c.y - dy, z); lat = Math.max(-85, Math.min(85, q.lat)); lng = q.lng; drag.x = e.clientX; drag.y = e.clientY; soon(); }
    });
    const up = e => { delete ptr[e.pointerId]; if (!Object.keys(ptr).length) { drag = null; pinch = 0; } };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { e.preventDefault(); self.zoom(e.deltaY < 0 ? 1 : -1); }, { passive: false });
    el.addEventListener('dblclick', () => self.zoom(1));
    if (window.ResizeObserver) new ResizeObserver(() => { if ($('mm') === el) soon(); }).observe(el);
    this.moved = () => moved;
  }

  // =====================================================================
  //  event
  // =====================================================================
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-a="v2"]');
    if (e.target.id === 'shT') { $('shT').classList.remove('on'); return; }
    if (!t) { const tb = e.target.closest('nav [data-a="tab"]'); if (tb) { curSub = null; closeSheets(); stopAud(); if (tb.dataset.v === '2') hubR(); } return; }
    const [c, ...rest] = (t.dataset.v || '').split(':'), a = rest.join(':');
    switch (c) {
      case 'toastact': { const tt = $('toast'); tt.classList.remove('on'); tt._act && tt._act(); break; }
      case 'hub': V2.hub(); break;
      case 'open': V2.open(a); break;
      case 'osm': e.preventDefault(); openExt('https://www.openstreetmap.org/copyright'); break;
      // tasbih
      case 'tsbreset': tsbReset(); break;
      case 'tsbnext': tsbNext(); break;
      case 'tsbsnd': S.tsb.snd = !S.tsb.snd; saveSoon(); tsbDraw(); break;
      case 'tsbhap': S.tsb.hap = !S.tsb.hap; saveSoon(); tsbDraw(); if (S.tsb.hap) hapt(30); break;
      case 'tsbac': { const l = ['zamrud', 'emas', 'safir', 'mawar']; S.tsb.ac = l[(l.indexOf(S.tsb.ac) + 1) % l.length]; saveSoon(); tsbDraw(); break; }
      case 'tsbth': S.set.theme = (S.set.theme === 'light') ? 'night' : 'light'; save(); render(); if (typeof rs === 'function') rs(); break;
      case 'tsblist': tsbTab = 'preset'; tsbErr = ''; tsbArm = ''; tsbSheet(); break;
      case 'tsbtab': tsbTab = a; tsbErr = ''; tsbArm = ''; tsbSheet(); break;
      case 'tsbsel': tsbSel(a); break;
      case 'tsbtg': case 'tsbtgn': {
        const v = c === 'tsbtgn' ? +a : Math.floor(+($('tgIn').value));
        if (!(v >= 1 && v <= 99999)) { toast('Target harus 1 sampai 99999'); break; }
        S.tsb.tg[tsbCur().id] = v; saveSoon(); tsbDraw(); tsbSheet(); break;
      }
      case 'tsbadd': {
        const n = $('cuN').value.trim(), ar = $('cuA').value.trim(), tg = Math.floor(+$('cuT').value);
        if (!n) tsbErr = 'Nama dzikir wajib diisi.'; else if (!(tg >= 1 && tg <= 99999)) tsbErr = 'Target harus 1 sampai 99999.';
        else if (tsbAll().some(x => x.n.toLowerCase() === n.toLowerCase())) tsbErr = 'Nama dzikir sudah ada.';
        else { const id = 'c' + Date.now().toString(36); S.tsb.cu.push({ id, n, ar, t: tg }); S.tsb.cur = id; tsbErr = ''; saveSoon(); tsbDraw(); closeSheets(); toast(`${n} ditambahkan`); break; }
        tsbSheet(); break;
      }
      case 'tsbdel': {
        if (tsbArm !== a) { tsbArm = a; tsbSheet(); setTimeout(() => { if (tsbArm === a) { tsbArm = ''; if ($('shT').classList.contains('on')) tsbSheet(); } }, 3000); break; }
        tsbArm = ''; S.tsb.cu = S.tsb.cu.filter(x => x.id !== a); delete S.tsb.c[a]; delete S.tsb.tg[a]; if (S.tsb.cur === a) S.tsb.cur = 'p0';
        saveSoon(); tsbDraw(); tsbSheet(); break;
      }
      case 'tsbclr': {
        if (tsbArm !== 'clr') { tsbArm = 'clr'; tsbSheet(); setTimeout(() => { if (tsbArm === 'clr') { tsbArm = ''; if ($('shT').classList.contains('on')) tsbSheet(); } }, 3500); break; }
        tsbArm = ''; S.tsb.h = {}; saveSoon(); tsbDraw(); tsbSheet(); break;
      }
      // doa
      case 'dcat': dq.cat = a; dq.open = -1; doaList(); break;
      case 'dopen': { const i = +a; stopAud(); dq.open = dq.open === i ? -1 : i; doaList(); if (dq.open === i) { const el = document.querySelectorAll('#dlist .dc.open')[0]; el && el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } break; }
      case 'doaplay': doaPlay(+a); break;
      case 'dfav': { const d = window.DOA[+a]; S.v2.fav.doa[d.t] ? delete S.v2.fav.doa[d.t] : S.v2.fav.doa[d.t] = 1; saveSoon(); doaList(); break; }
      case 'dcopy': { const d = window.DOA[+a]; copyText(`${d.t}\n\n${d.a}\n\n${d.l}\n\n${d.i}\n\nSumber: ${d.s}`); break; }
      case 'fs': S.v2.fs = Math.max(24, Math.min(54, S.v2.fs + +a)); saveSoon(); $('dlist').style.setProperty('--fs', S.v2.fs + 'px'); break;
      // asma
      case 'afav': aq.fav = a === '1'; aq.open = -1; asmaList(); break;
      case 'aopen': aq.open = aq.open === +a ? -1 : +a; asmaList(); break;
      case 'afv': { const k = +a + 1; S.v2.fav.asma[k] ? delete S.v2.fav.asma[k] : S.v2.fav.asma[k] = 1; saveSoon(); asmaList(); break; }
      case 'acopy': { const x = window.ASMA[+a]; copyText(`${+a + 1}. ${x[0]} (${x[1]}) - ${x[2]}\n${x[3]}`); break; }
      // ramadan
      case 'rmmeth': S.rm.method = a; save(); rmPage(); render(); break;
      case 'rmcorr': {
        const i = rmInfo(); if (!i) break;
        if (a === 'reset') delete S.rm.corr[i.hy];
        else { const [k, d] = a.split(':'), c = S.rm.corr[i.hy] = S.rm.corr[i.hy] || { s: 0, e: 0 }; c[k] = Math.max(-3, Math.min(3, (c[k] || 0) + +d)); if (!c.s && !c.e) delete S.rm.corr[i.hy]; }
        save(); rmPage(); render(); break;
      }
      case 'rmsw': {
        S.rm[a] = !S.rm[a]; if (S.rm[a] && a !== 'auto') { if (NAT) { try { AndroidBridge.requestPermissions(); } catch (x) {} } else { try { Notification.requestPermission(); } catch (x) {} } }
        save(); rmPage(); render(); break;
      }
      case 'rmmin': S.rm.sahurMin = +a; save(); rmPage(); break;
      // masjid
      case 'mjloc': mjLocate(); break;
      case 'mjretry': mjLoad(true); break;
      case 'mjtype': MJ.type = a; MJ.limit = 40; mjR(); break;
      case 'mjrad': { MJ.rad = +a; MJ.limit = 40; MJ.map && MJ.pos && MJ.map.focus(MJ.pos.lat, MJ.pos.lng, MJ.rad); if (MJ.loaded < MJ.rad) mjLoad(); else mjR(); break; }
      case 'mjsort': MJ.sort = a; mjR(); break;
      case 'mjnamed': MJ.named = !MJ.named; MJ.limit = 40; mjR(); break;
      case 'mjmore': MJ.limit += 40; mjList(); break;
      case 'mjsel': mjSelect(a, false); break;
      case 'mkpick': if (MJ.map && MJ.map.moved()) break; mjSelect(a, true); break;
      case 'mjmode': S.v2.mode = a; saveSoon(); mjList(); break;
      case 'mjnav': { const x = MJ.items.find(i => i.id === a); if (!x) break; if (NAT) { try { AndroidBridge.openMaps(x.lat, x.lng, S.v2.mode); break; } catch (z) {} } openExt(`https://www.google.com/maps/dir/?api=1&destination=${x.lat},${x.lng}&travelmode=${S.v2.mode}`); break; }
      case 'mjmap': { const x = MJ.items.find(i => i.id === a); if (x) openExt(`https://www.google.com/maps/search/?api=1&query=${x.lat},${x.lng}`); break; }
      case 'mz': MJ.map && MJ.map.zoom(+a); break;
      case 'mzme': MJ.map && MJ.map.center(); break;
      case 'mjarea': mjGeocode(); break;
      case 'mjgo': { const r = MJ.area && MJ.area.res && MJ.area.res[+a]; if (r) { MJ.q = ''; const q = $('mjq'); if (q) q.value = ''; MJ.area = []; setPos(+r.lat, +r.lon, 'search', 0, r.display_name.split(',').slice(0, 2).join(',')); } break; }
    }
  });
  document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('rmc')) { e.preventDefault(); V2.open('ramadan'); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopAud(); });

  // ---------- integrasi dengan skrip utama ----------
  V2.settingsHTML = function () {
    const i = rmInfo(), s = S.rm;
    return `<div class="lbl">Ramadan</div><div class="box"><button class="r2" data-a="v2" data-v="open:ramadan"><span><b>Ramadan Mode</b><small>${!s.auto ? 'Nonaktif' : i && i.active ? 'Aktif · hari ke-' + i.day : i ? 'Otomatis · mulai ' + fmtD(i.start, { day: 'numeric', month: 'short', year: 'numeric' }) : 'Otomatis'}</small></span>${CHV}</button></div>`;
  };
  V2.all = function () {
    V2.norm(); hubR();
    const lg = $('logo'); if (lg && !lg.src) lg.src = 'logo-mark.png';
    if (curSub === 'tasbih') tsbDraw(); if (curSub === 'ramadan') rmPage(); if (curSub === 'doa') doaList(); if (curSub === 'asma') asmaList();
    V2.afterRender();
  };
  V2.norm();
})();
