/* SABIQ astro: posisi Matahari & Bulan (Meeus, Astronomical Algorithms bab 25 & 47) dan
   penentuan awal/akhir Ramadan per lokasi pengguna.
   Semua hitungan berjalan lokal di perangkat (tanpa internet). */
(function (g) {
  'use strict';
  const R = Math.PI / 180, DAY = 864e5;
  const sin = x => Math.sin(x * R), cos = x => Math.cos(x * R);
  const norm = x => ((x % 360) + 360) % 360;
  const jd = ms => ms / DAY + 2440587.5;

  // ---- Matahari (longitude tampak, deklinasi, RA) ----
  function sunEcl(J) {
    const T = (J - 2451545) / 36525;
    const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
    const M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
    const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * sin(M) + (0.019993 - 0.000101 * T) * sin(2 * M) + 0.000289 * sin(3 * M);
    const om = 125.04 - 1934.136 * T;
    return norm(L0 + C - 0.00569 - 0.00478 * sin(om));
  }
  function obliq(J) {
    const T = (J - 2451545) / 36525;
    return 23.439291 - 0.0130042 * T + 0.00256 * cos(125.04 - 1934.136 * T);
  }
  // ---- Bulan: deret utama Meeus bab 47 ----
  // [D, M, M', F, Σl (1e-6 derajat)]
  const TL = [[0,0,1,0,6288774],[2,0,-1,0,1274027],[2,0,0,0,658314],[0,0,2,0,213618],[0,1,0,0,-185116],[0,0,0,2,-114332],[2,0,-2,0,58793],[2,-1,-1,0,57066],[2,0,1,0,53322],[2,-1,0,0,45758],[0,1,-1,0,-40923],[1,0,0,0,-34720],[0,1,1,0,-30383],[2,0,0,-2,15327],[0,0,1,2,-12528],[0,0,1,-2,10980],[4,0,-1,0,10675],[0,0,3,0,10034],[4,0,-2,0,8548],[2,1,-1,0,-7888],[2,1,0,0,-6766],[1,0,-1,0,-5163],[1,1,0,0,4987],[2,-1,1,0,4036],[2,0,2,0,3994],[4,0,0,0,3861],[2,0,-3,0,3665],[0,1,-2,0,-2689],[2,0,-1,2,-2602],[2,-1,-2,0,2390],[1,0,1,0,-2348],[2,-2,0,0,2236],[0,1,2,0,-2120],[0,2,0,0,-2069],[2,-2,-1,0,2048],[2,0,1,-2,-1773],[2,0,0,2,-1595],[4,-1,-1,0,1215],[0,0,2,2,-1110],[3,0,-1,0,-892],[2,1,1,0,-810],[4,-1,-2,0,759],[0,2,-1,0,-713],[2,2,-1,0,-700],[2,1,-2,0,691],[2,-1,0,-2,596],[4,0,1,0,549],[0,0,4,0,537],[4,-1,0,0,520],[1,0,-2,0,-487],[2,1,0,-2,-399],[0,0,2,-2,-381],[1,1,1,0,351],[3,0,-2,0,-340],[4,0,-3,0,330],[2,-1,2,0,327],[0,2,1,0,-323],[1,1,-1,0,299],[2,0,3,0,294]];
  const TB = [[0,0,0,1,5128122],[0,0,1,1,280602],[0,0,1,-1,277693],[2,0,0,-1,173237],[2,0,-1,1,55413],[2,0,-1,-1,46271],[2,0,0,1,32573],[0,0,2,1,17198],[2,0,1,-1,9266],[0,0,2,-1,8822],[2,-1,0,-1,8216],[2,0,-2,-1,4324],[2,0,1,1,4200],[2,1,0,-1,-3359],[2,-1,-1,1,2463],[2,-1,0,1,2211],[2,-1,-1,-1,2065],[0,1,-1,-1,-1870],[4,0,-1,-1,1828],[0,1,0,1,-1794],[0,0,0,3,-1749],[0,1,-1,1,-1565],[1,0,0,1,-1491],[0,1,1,1,-1475],[0,1,1,-1,-1410],[0,1,0,-1,-1344],[1,0,0,-1,-1335],[0,0,3,1,1107],[4,0,0,-1,1021],[4,0,-1,1,833]];
  function moonEcl(J) {
    const T = (J - 2451545) / 36525;
    const Lp = norm(218.3164477 + 481267.88123421 * T - 0.0015786 * T * T);
    const D = norm(297.8501921 + 445267.1114034 * T - 0.0018819 * T * T);
    const M = norm(357.5291092 + 35999.0502909 * T - 0.0001536 * T * T);
    const Mp = norm(134.9633964 + 477198.8675055 * T + 0.0087414 * T * T);
    const F = norm(93.272095 + 483202.0175233 * T - 0.0036539 * T * T);
    const A1 = norm(119.75 + 131.849 * T), A2 = norm(53.09 + 479264.29 * T), A3 = norm(313.45 + 481266.484 * T);
    const E = 1 - 0.002516 * T - 0.0000074 * T * T;
    let sl = 0, sb = 0;
    for (const t of TL) { const e = t[1] === 0 ? 1 : Math.abs(t[1]) === 1 ? E : E * E; sl += t[4] * e * sin(t[0] * D + t[1] * M + t[2] * Mp + t[3] * F); }
    for (const t of TB) { const e = t[1] === 0 ? 1 : Math.abs(t[1]) === 1 ? E : E * E; sb += t[4] * e * sin(t[0] * D + t[1] * M + t[2] * Mp + t[3] * F); }
    sl += 3958 * sin(A1) + 1962 * sin(Lp - F) + 318 * sin(A2);
    sb += -2235 * sin(Lp) + 382 * sin(A3) + 175 * sin(A1 - F) + 175 * sin(A1 + F) + 127 * sin(Lp - Mp) - 115 * sin(Lp + Mp);
    const om = 125.04 - 1934.136 * T;
    return { lon: norm(Lp + sl / 1e6 - 0.00478 * sin(om)), lat: sb / 1e6 };
  }
  function eclToEq(lon, lat, eps) {
    const ra = norm(Math.atan2(sin(lon) * cos(eps) - Math.tan(lat * R) * sin(eps), cos(lon)) / R);
    const dec = Math.asin(sin(lat) * cos(eps) + cos(lat) * sin(eps) * sin(lon)) / R;
    return { ra, dec };
  }
  function gst(J) {
    const T = (J - 2451545) / 36525;
    return norm(280.46061837 + 360.98564736629 * (J - 2451545) + 0.000387933 * T * T);
  }
  function altOf(eq, J, lat, lng) {
    const H = norm(gst(J) + lng - eq.ra);
    return Math.asin(sin(lat) * sin(eq.dec) + cos(lat) * cos(eq.dec) * cos(H)) / R;
  }
  function sunAlt(ms, lat, lng) {
    const J = jd(ms), e = obliq(J);
    return altOf(eclToEq(sunEcl(J), 0, e), J, lat, lng);
  }
  function moonAlt(ms, lat, lng) {
    const J = jd(ms), e = obliq(J), m = moonEcl(J);
    return altOf(eclToEq(m.lon, m.lat, e), J, lat, lng);
  }
  const wrap180 = x => { x = norm(x); return x > 180 ? x - 360 : x; };
  // selisih longitude ekliptika Bulan - Matahari (-180..180); 0 = konjungsi
  const elonSigned = ms => { const J = jd(ms); return wrap180(moonEcl(J).lon - sunEcl(J)); };
  function elongation(ms) {
    const J = jd(ms), m = moonEcl(J);
    return Math.acos(cos(m.lat) * cos(m.lon - sunEcl(J))) / R;
  }
  // konjungsi (ijtimak) terdekat dari perkiraan ms
  function conjunction(msGuess) {
    let a = msGuess - 20 * 36e5, b = msGuess + 20 * 36e5;
    let fa = elonSigned(a), fb = elonSigned(b);
    if (fa > 0 || fb < 0) { // perluas bila perlu
      a = msGuess - 40 * 36e5; b = msGuess + 40 * 36e5; fa = elonSigned(a); fb = elonSigned(b);
      if (fa > 0 || fb < 0) return null;
    }
    for (let i = 0; i < 50; i++) { const c = (a + b) / 2; if (elonSigned(c) < 0) a = c; else b = c; }
    return (a + b) / 2;
  }
  // waktu terbenam Matahari (pusat piringan −0,833°) pada tanggal sipil y-m-d di lokasi
  function sunset(y, m, d, lat, lng) {
    const noon = Date.UTC(y, m - 1, d, 12) - lng / 15 * 36e5;
    let a = noon, b = noon + 14 * 36e5;
    if (sunAlt(a, lat, lng) < -0.833 || sunAlt(b, lat, lng) > -0.833) return null; // lintang ekstrem
    for (let i = 0; i < 45; i++) { const c = (a + b) / 2; if (sunAlt(c, lat, lng) > -0.833) a = c; else b = c; }
    return (a + b) / 2;
  }
  // ---- tanggal ----
  const addDays = (t, n) => { const x = new Date(Date.UTC(t.y, t.m - 1, t.d) + n * DAY); return { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate() }; };
  const dayNum = t => Math.round(Date.UTC(t.y, t.m - 1, t.d) / DAY);
  const diffDays = (a, b) => dayNum(a) - dayNum(b);
  const key = t => t.y + '-' + String(t.m).padStart(2, '0') + '-' + String(t.d).padStart(2, '0');
  // kalender Hijriah tabular: hanya untuk perkiraan awal jendela pencarian (selisih maks. ~2 hari)
  function tabular(hy, hm, hd) {
    const J = hd + Math.ceil(29.5 * (hm - 1)) + (hy - 1) * 354 + Math.floor((3 + 11 * hy) / 30) + 1948439.5 - 1;
    return fromJD(J);
  }
  function fromJD(J) {
    const z = Math.floor(J + 0.5), a = Math.floor((z - 1867216.25) / 36524.25), A = z + 1 + a - Math.floor(a / 4), B = A + 1524, C = Math.floor((B - 122.1) / 365.25), D = Math.floor(365.25 * C), E = Math.floor((B - D) / 30.6001);
    const d = B - D - Math.floor(30.6001 * E), m = E < 14 ? E - 1 : E - 13, y = m > 2 ? C - 4716 : C - 4715;
    return { y, m, d };
  }
  function hijriYearOf(t) { // perkiraan tahun Hijriah (tabular) untuk tanggal Masehi
    const J = Date.UTC(t.y, t.m - 1, t.d) / DAY + 2440587.5;
    return Math.floor((30 * (Math.floor(J - 1948439.5 + 0.5)) + 10646) / 10631);
  }
  // Umm al-Qura lewat Intl (tanpa internet); null bila tidak didukung
  let uqFmt = null;
  function uq(t) {
    try {
      uqFmt = uqFmt || new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' });
      const p = {}; uqFmt.formatToParts(new Date(Date.UTC(t.y, t.m - 1, t.d, 12))).forEach(x => p[x.type] = x.value);
      const r = { d: +p.day, m: +p.month, y: +p.year };
      return r.d && r.m && r.y ? r : null;
    } catch (e) { return null; }
  }
  // ---- kriteria rukyat/hisab pada sore tanggal t (kandidat 29 bulan Hijriah) ----
  function eveningData(t, lat, lng) {
    const ss = sunset(t.y, t.m, t.d, lat, lng);
    if (ss == null) return null;
    const after = elonSigned(ss) > 0;
    return { ss, after, alt: moonAlt(ss, lat, lng), elong: elongation(ss), conj: conjunction(ss) };
  }
  const CRIT = {
    kemenag: e => e.after && e.alt >= 3 && e.elong >= 6.4,
    wujud: e => e.after && e.alt > 0
  };
  const METHODS = {
    kemenag: 'Kemenag RI (MABIMS: tinggi bulan ≥ 3°, elongasi ≥ 6,4°)',
    wujud: 'Wujudul hilal (bulan di atas ufuk saat Matahari terbenam)',
    umqura: 'Umm al-Qura (Arab Saudi)'
  };
  // cari tanggal 1 bulan Hijriah ke-hm tahun hy; mengembalikan {date, eve} (eve = data sore 29 bulan sebelumnya)
  function monthStart(hy, hm, method, lat, lng) {
    const approx = tabular(hy, hm, 1);
    if (method === 'umqura') {
      for (let k = -4; k <= 4; k++) {
        const t = addDays(approx, k), h = uq(t);
        if (h && h.m === hm && h.d === 1) return { date: t, eve: null, src: 'umqura' };
      }
      method = 'wujud'; // Intl tidak ada: jatuh ke hisab
    }
    const crit = CRIT[method] || CRIT.kemenag;
    for (let k = -4; k <= 2; k++) {
      const ev = addDays(approx, k), e = eveningData(ev, lat, lng);
      if (e && crit(e)) return { date: addDays(ev, 1), eve: Object.assign({ date: ev }, e), src: method };
    }
    // istikmal: tidak ada sore yang memenuhi syarat dalam jendela pencarian
    const ev = addDays(approx, 2);
    return { date: addDays(ev, 1), eve: Object.assign({ date: ev }, eveningData(ev, lat, lng) || {}), src: method, istikmal: true };
  }
  const cache = {};
  function ramadan(hy, method, lat, lng) {
    const ck = [hy, method, lat.toFixed(2), lng.toFixed(2)].join('|');
    if (cache[ck]) return cache[ck];
    const s = monthStart(hy, 9, method, lat, lng), e = monthStart(hy, 10, method, lat, lng);
    let end = addDays(e.date, -1);
    const len = diffDays(end, s.date) + 1;
    if (len < 29) end = addDays(s.date, 28); else if (len > 30) end = addDays(s.date, 29);
    return (cache[ck] = { hy, method, start: s.date, end, startEve: s.eve, syawalEve: e.eve, istikmal: !!(s.istikmal || e.istikmal) });
  }
  // Ramadan yang sedang/akan berlangsung relatif terhadap tanggal t, termasuk koreksi manual
  // corr: {[hy]: {s: hari, e: hari}}
  function current(t, method, lat, lng, corr) {
    const h0 = hijriYearOf(t);
    for (let hy = h0 - 1; hy <= h0 + 1; hy++) {
      const r = ramadan(hy, method, lat, lng), c = (corr && corr[hy]) || {};
      const start = addDays(r.start, c.s || 0);
      let end = addDays(r.end, c.e || 0);
      if (diffDays(end, start) < 27) end = addDays(start, 27);
      if (diffDays(end, t) >= 0) {
        const out = { hy, method, raw: r, start, end, corr: { s: c.s || 0, e: c.e || 0 }, days: diffDays(end, start) + 1 };
        out.until = diffDays(start, t);        // >0: hari menuju 1 Ramadan
        out.active = out.until <= 0;
        out.day = out.active ? 1 - out.until : 0; // hari ke-n
        return out;
      }
    }
    return null;
  }
  g.Astro = { sunAlt, moonAlt, moonEcl, sunEcl, conjunction, elongation, sunset, eveningData, ramadan, current, monthStart, addDays, diffDays, key, uq, tabular, hijriYearOf, METHODS, jd };
})(typeof window !== 'undefined' ? window : globalThis);
