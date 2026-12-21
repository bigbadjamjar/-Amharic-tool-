/* ---------- everyday drills: telling the time, prices, dates ----------
   A guide for each topic (with a few things to try), drawn at the end of the matching note in
   Learn › Culture, and short tests in the "Everyday Persian" section of the Test tab, which use the
   normal quiz screen. The words are in data/everyday.js.
   Uses app.js helpers (S, mk, pick, ri, shuffle, esc, numWord, numParts, faDigits, mini, tItem, wordList) at call time. */

/* ----- the Persian (solar hijri) calendar -----
   The year starts at the spring equinox (Nowruz, about 21 March). Months 1 to 6 have 31 days,
   7 to 11 have 30, and Esfand has 29 (30 in a leap year). The leap years follow the 33-year
   cycle used by the jalaali algorithm, through the Julian day number, so dates are exact. */
const gToJdn = (y, m, d) => { const a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
  return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045; };
function jdnToG(j){
  const a = j + 32044, b = Math.floor((4 * a + 3) / 146097), c = a - Math.floor(146097 * b / 4),
        d = Math.floor((4 * c + 3) / 1461), e = c - Math.floor(1461 * d / 4), m = Math.floor((5 * e + 2) / 153);
  return [100 * b + d - 4800 + Math.floor(m / 10), m + 3 - 12 * Math.floor(m / 10), e - Math.floor((153 * m + 2) / 5) + 1];
}
const JBREAKS = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];
const jdiv = (a, b) => ~~(a / b), jmod = (a, b) => a - ~~(a / b) * b;
function jalCal(jy){
  let gy = jy + 621, leapJ = -14, jp = JBREAKS[0], jump = 0, n;
  for(let i = 1; i < JBREAKS.length; i++){ const jm = JBREAKS[i]; jump = jm - jp; if(jy < jm) break; leapJ += jdiv(jump, 33) * 8 + jdiv(jmod(jump, 33), 4); jp = jm; }
  n = jy - jp;
  leapJ += jdiv(n, 33) * 8 + jdiv(jmod(n, 33) + 3, 4);
  if(jmod(jump, 33) === 4 && jump - n === 4) leapJ++;
  const leapG = jdiv(gy, 4) - jdiv((jdiv(gy, 100) + 1) * 3, 4) - 150, march = 20 + leapJ - leapG;
  if(jump - n < 6) n = n - jump + jdiv(jump + 4, 33) * 33;
  let leap = jmod(jmod(n + 1, 33) - 1, 4); if(leap === -1) leap = 4;
  return { leap, gy, march };
}
const eToJdn = (y, m, d) => { const r = jalCal(y); return gToJdn(r.gy, 3, r.march) + (m - 1) * 31 - jdiv(m, 7) * (m - 7) + d - 1; };
function jdnToE(j){
  const gy = jdnToG(j)[0]; let jy = gy - 621; const r = jalCal(jy); let k = j - gToJdn(gy, 3, r.march);
  if(k >= 0){ if(k <= 185) return [jy, 1 + jdiv(k, 31), jmod(k, 31) + 1]; k -= 186; }
  else { jy--; k += 179; if(r.leap === 1) k++; }
  return [jy, 7 + jdiv(k, 30), jmod(k, 30) + 1];
}
const gToE = (y, m, d) => jdnToE(gToJdn(y, m, d));
const eToG = (y, m, d) => jdnToG(eToJdn(y, m, d));
const weekday = j => (j + 1) % 7;   // 0 = Sunday
const etMonthDays = (y, m) => m <= 6 ? 31 : m <= 11 ? 30 : (jalCal(y).leap === 0 ? 30 : 29);
const G_MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const gStr = (y, m, d, noYear) => `${d} ${G_MONTHS[m-1]}${noYear ? "" : " " + y}`;
const gShort = (m, d) => `${d} ${G_MONTHS[m-1].slice(0,3)}`;
// Persian dates are written day, month, year: ۲۵ اسفند ۱۴۰۴
const eStr = (y, m, d) => `${faDigits(d)} ${EV.months[m-1][0]}${y ? " " + faDigits(y) : ""}`;
const eRom = (y, m, d) => `${d} ${EV.months[m-1][1]}${y ? " " + y : ""}`;
const todayJdn = () => { const t = new Date(); return gToJdn(t.getFullYear(), t.getMonth() + 1, t.getDate()); };
// The ezafe "-e" (after a vowel "-ye") that joins a word to the next: bist-o panj-e esfand
const ez = r => /[aeiouā]$/.test(r) ? r + "-ye" : r + "-e";
// How a date is said: the day as a number word, then the month (the year, if wanted, in words too)
const eSaid = (y, m, d) => numParts(d).concat([EV.months[m-1][0]]).concat(y ? numParts(y) : []);
const eSaidRom = (y, m, d) => ez(numWord(d)[1]) + " " + (y ? ez(EV.months[m-1][1]) + " " + numWord(y)[1] : EV.months[m-1][1]);

/* ----- the clock -----
   Iran uses the 24-hour clock for timetables, but in speech people use 12 hours and add the part of
   the day: ساعت سه بعدازظهر "three in the afternoon". Times here are on the hour, quarter past,
   half past or quarter to; "Minutes" also has five-minute steps. */
const DR_MINS = [0, 15, 30, 45];
const h12 = h => h % 12 || 12;
const dayPart = h => EV.parts.find(p => h >= p[3] && h <= p[4]);
const wTime = (h, m) => `${h % 12 || 12}:${String(m).padStart(2,"0")} ${h < 12 ? "am" : "pm"}`;
const eClock = (h, m) => `${faDigits(h)}:${faDigits(String(m).padStart(2,"0"))}`;
// The Persian for a time: {parts: pieces to say, rom}. "Quarter to" and "… to" name the coming hour.
function etTime(h, m, noPart){
  const p = dayPart(h), H = numWord(h12(h)), H1 = numWord(h12(h + 1));
  let parts, rom;
  if(m === 0){ parts = [EV.hourWord[0], H[0]]; rom = ez(EV.hourWord[1]) + " " + H[1]; }
  else if(m === 15){ parts = [EV.hourWord[0], H[0], EV.quarterPast[0]]; rom = ez(EV.hourWord[1]) + " " + H[1] + "-o rob'"; }
  else if(m === 30){ parts = [EV.hourWord[0], H[0], EV.halfPast[0]]; rom = ez(EV.hourWord[1]) + " " + H[1] + "-o nim"; }
  else if(m === 45){ parts = [EV.hourWord[0], EV.quarterTo[0], H1[0]]; rom = EV.hourWord[1] + " yek rob' be " + H1[1]; }
  else if(m < 30){ const M = numWord(m); parts = [EV.hourWord[0], H[0], EV.and[0]].concat(numParts(m), [EV.minute[0]]); rom = ez(EV.hourWord[1]) + " " + H[1] + "-o " + M[1] + " " + EV.minute[1]; }
  else { const M = numWord(60 - m); parts = [EV.hourWord[0]].concat(numParts(60 - m), [EV.minute[0], EV.to[0], H1[0]]); rom = EV.hourWord[1] + " " + M[1] + " " + EV.minute[1] + " be " + H1[1]; }
  if(!noPart){ parts.push(p[0]); rom = ez(rom) + " " + p[1]; }
  return { parts, rom, part: p };
}
const etSay = (h, m) => etTime(h, m).parts.join(" ");
// The 24-hour number said as if it were the spoken time (the mistake to avoid): "ساعت پانزده"
function etWrongNumber(h, m){
  if(h <= 12 || m !== 0) return null;
  const W = numWord(h); return { l: [EV.hourWord[0], W[0], dayPart(h)[0]].join(" "), r: ez(EV.hourWord[1]) + " " + ez(W[1]) + " " + dayPart(h)[1] };
}
function clockSVG(h, m, size){
  size = size || 120;
  const hr = ((h % 12) + m / 60) * 30, mn = m * 6, nums = [];
  for(let i = 1; i <= 12; i++){ const a = i * 30 * Math.PI / 180; nums.push(`<text x="${50 + 37 * Math.sin(a)}" y="${50 - 37 * Math.cos(a) + 4}">${faDigits(i)}</text>`); }
  return `<svg class="clock" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="${wTime(h, m)}"><circle cx="50" cy="50" r="47"/>${nums.join("")}
    <line class="hh" x1="50" y1="50" x2="${50 + 24 * Math.sin(hr * Math.PI / 180)}" y2="${50 - 24 * Math.cos(hr * Math.PI / 180)}"/>
    <line class="mh" x1="50" y1="50" x2="${50 + 33 * Math.sin(mn * Math.PI / 180)}" y2="${50 - 33 * Math.cos(mn * Math.PI / 180)}"/><circle class="pin" cx="50" cy="50" r="3"/></svg>`;
}

/* ----- prices, in tomans ----- */
const priceRound = n => n >= 1000000 ? Math.round(n / 100000) * 100000 : n >= 100000 ? Math.round(n / 10000) * 10000 : Math.round(n / 1000) * 1000;
function priceFor(item){ const lo = item[3], hi = item[4]; return priceRound(lo + Math.random() * (hi - lo)); }
function priceSay(n){
  const w = numWord(n);
  return { parts: numParts(n).concat([EV.toman[0]]), rom: w[1] + " " + EV.toman[1] };
}
const priceStr = n => n.toLocaleString("en") + " tomans";
function priceNear(n){
  const out = [n * 10, Math.round(n / 10), n + 1000, n - 1000, n + 5000, n - 5000, n + 10000, n - 10000, n * 2, Math.round(n / 2), n + 100000, n - 100000];
  return out.map(priceRound).filter(x => x > 0 && x < 1e9 && x !== n);
}

/* ----- playing a phrase made of pieces -----
   A time or price has no clip of its own, so its pieces are played one after another. A piece with no
   clip is split into words; anything still without a clip is spoken by the browser, if it can. */
function drPieces(parts){
  const out = [];
  parts.forEach(p => { if(clipFor(p) || !/\s/.test(p)) out.push(p); else out.push(...drPieces(p.split(/\s+/))); });
  return out;
}
const drCanSay = parts => !!amVoice || drPieces(parts).every(p => clipFor(p));
let drTok = 0;
function drPlay(parts){
  const list = drPieces(parts).filter(p => clipFor(p) || amVoice), tok = ++drTok;
  if(!list.length) return;
  let i = 0;
  const next = () => { if(tok !== drTok || i >= list.length) return; playAm(list[i++], null, null, next); };
  next();
}
const drSayBtn = (parts, label) => parts && drCanSay(parts)
  ? `<button class="say ${label ? "drsay" : ""}" data-act="dr-say" data-v="${esc(parts.join("|"))}" aria-label="Listen" title="Listen">▶${label ? " " + esc(label) : ""}</button>` : "";

/* ----- questions ----- */
const drQ = (q, parts, ansParts, bigRom) => Object.assign(q, { parts: parts || null, ansParts: ansParts || null, bigRom: bigRom || null });
// 1. Read the time: clock time to Persian, or Persian to clock time
function qTime(){
  const h = ri(24), m = pick(DR_MINS), t = etTime(h, m), said = t.parts.join(" ");
  const alt = [], add = (hh, mm) => { hh = (hh + 24) % 24; const x = etTime(hh, mm); if(x.parts.join(" ") !== said) alt.push({ l: x.parts.join(" "), r: x.rom }); };
  [1, -1, 12, 6, 2].forEach(d => add(h + d, m)); DR_MINS.forEach(mm => add(h, mm));
  const wrongNum = etWrongNumber(h, m);
  if(ri(2)){
    const wr = (wrongNum ? [wrongNum, wrongNum] : []).concat(alt);
    return Object.assign(drQ(mk("Telling the time", wTime(h, m), false, "How do you say this time in Persian?", { l: said, r: t.rom }, wr, true), null, t.parts), { clock: [h, m] });
  }
  const wr = [12, 6, 1, -1, 2].map(d => ({ l: wTime((h + d + 24) % 24, m) })).concat(DR_MINS.filter(x => x !== m).map(x => ({ l: wTime(h, x) })));
  return drQ(mk("Telling the time", said, true, "What time is this?", { l: wTime(h, m) }, wr, false), t.parts, null, t.rom);
}
// 2. Minutes: five-minute steps, "ten past", "twenty to"
function qMins(){
  const h = ri(24), m = 5 * (1 + ri(11)), t = etTime(h, m, true), said = t.parts.join(" ");
  const tm = (hh, mm) => `${h12(hh)}:${String(mm).padStart(2, "0")}`;
  const cand = [[h, 60 - m], [h + 1, m], [h - 1, m], [h, (m + 10) % 60 || 5], [h, Math.abs(m - 10) || 55], [h + 1, 60 - m]].map(([a, b]) => [(a + 24) % 24, b]).filter(([a, b]) => tm(a, b) !== tm(h, m));
  if(ri(2)) return drQ(mk("Minutes", tm(h, m), false, "How do you say this time in Persian?", { l: said, r: t.rom }, cand.map(([a, b]) => { const x = etTime(a, b, true); return { l: x.parts.join(" "), r: x.rom }; }), true), null, t.parts);
  return drQ(mk("Minutes", said, true, "What time is this?", { l: tm(h, m) }, cand.map(([a, b]) => ({ l: tm(a, b) })), false), t.parts, null, t.rom);
}
// 3. Prices: digits to Persian, Persian to digits, or "how much is…?"
function qPrice(){
  const it = pick(EV.items), n = priceFor(it), ps = priceSay(n), said = ps.parts.join(" ");
  const near = priceNear(n), r = ri(3);
  if(r === 0) return drQ(mk("Prices", priceStr(n), false, "Choose the Persian", { l: said, r: ps.rom }, near.map(x => { const s = priceSay(x); return { l: s.parts.join(" "), r: s.rom }; }), true), null, ps.parts);
  if(r === 1) return drQ(mk("Prices", said, true, "How much is that?", { l: priceStr(n) }, near.map(x => ({ l: priceStr(x) })), false), ps.parts, null, ps.rom);
  const line = [it[0], ...ps.parts, "است"];
  return drQ(mk("At the shop", line.join(" "), true, `How much is ${it[2]}?`, { l: priceStr(n) }, near.map(x => ({ l: priceStr(x) })), false), line, null, `${it[1]} ${ps.rom} ast`);
}
// 4. Shopping phrases
function qShop(){
  const w = pick(EV.shop), others = EV.shop.filter(x => x !== w);
  if(ri(2)) return drQ(mk("Shopping phrases", w[0], true, "What does this mean?", { l: w[2] }, others.map(x => ({ l: x[2] })), false), [w[0]], null, w[1]);
  return drQ(mk("Shopping phrases", w[2], false, "Choose the Persian", { l: w[0], r: w[1] }, others.map(x => ({ l: x[0], r: x[1] })), true), null, [w[0]]);
}
// 5. Days of the week and the months
function qDays(){
  const r = ri(5);
  if(r < 2){
    const i = ri(7), d = EV.days[i], o = EV.days.filter(x => x !== d);
    if(r === 0) return tag(drQ(mk("Days of the week", d[0], true, "Which day is this?", { l: d[2] }, o.map(x => ({ l: x[2] })), false), [d[0]], null, d[1]), "w:" + d[0]);
    const nx = EV.days[(i + 1) % 7];
    return drQ(mk("Days of the week", d[0], true, "Which day comes next?", { l: nx[0], r: nx[1] }, o.filter(x => x !== nx).map(x => ({ l: x[0], r: x[1] })), true), [d[0]], [nx[0]], d[1]);
  }
  const i = ri(12), mo = EV.months[i], o = EV.months.filter(x => x !== mo);
  if(r === 2){ const nx = EV.months[(i + 1) % 12];
    return drQ(mk("Months", mo[0], true, "Which month comes next?", { l: nx[0], r: nx[1] }, o.filter(x => x !== nx).map(x => ({ l: x[0], r: x[1] })), true), [mo[0]], [nx[0]], mo[1]); }
  const ord = n => n + (n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th");
  if(r === 3) return drQ(mk("Months", `The ${ord(i + 1)} month`, false, "of the Persian year is…", { l: mo[0], r: mo[1] }, o.map(x => ({ l: x[0], r: x[1] })), true), null, [mo[0]]);
  const y = jdnToE(todayJdn())[0], span = m => { const [, gm, gd] = eToG(y, m + 1, 1), [, em, ed] = eToG(y, m + 1, etMonthDays(y, m + 1)); return `${gShort(gm, gd)} – ${gShort(em, ed)}`; };
  return drQ(mk("Months", mo[0], true, "When is this month in the Western calendar?", { l: span(i) }, EV.months.map((_, k) => k).filter(k => k !== i).map(k => ({ l: span(k) })), false), [mo[0]], null, mo[1]);
}
// 6. Persian dates: convert either way, the year, or the date of a holiday
function qDate(){
  const tj = todayJdn(), r = ri(7);
  if(r === 0){
    const hd = pick(EV.holidays), o = EV.holidays.filter(x => x !== hd);
    const wr = o.map(x => ({ l: eStr(0, x[3], x[4]), r: eRom(0, x[3], x[4]) })).concat([[hd[3], hd[4] + 10 > 29 ? hd[4] - 10 : hd[4] + 10], [hd[3] % 12 + 1, hd[4]]].map(([m, d]) => ({ l: eStr(0, m, d), r: eRom(0, m, d) })));
    return drQ(mk("Holidays", `${hd[0]}`, true, `${hd[2]}: when is it?`, { l: eStr(0, hd[3], hd[4]), r: eRom(0, hd[3], hd[4]) }, wr, true), [hd[0]], eSaid(0, hd[3], hd[4]), hd[1]);
  }
  if(r === 1){
    const [ey] = jdnToE(tj), [gy] = jdnToG(tj);
    return drQ(mk("The Persian year", gStr(...jdnToG(tj)), false, "What year is it in Iran?", { l: String(ey) }, [ey + 1, ey - 1, ey + 10, gy - 622, gy - 579].filter(x => x !== ey).map(x => ({ l: String(x) })), false), null, numParts(ey));
  }
  const j = tj - 400 + ri(800), [y, m, d] = jdnToE(j), [gy, gm, gd] = jdnToG(j);
  const nearE = [[y, m % 12 + 1, d], [y, m === 1 ? 12 : m - 1, d], [y + 1, m, d], [y - 1, m, d], [y, m, d <= 19 ? d + 10 : d - 10]].filter(([a, b, c]) => c <= etMonthDays(a, b));
  if(r <= 3) return drQ(mk("Persian dates", gStr(gy, gm, gd), false, "What is this date in the Persian calendar?", { l: eStr(y, m, d), r: eRom(y, m, d) }, nearE.map(([a, b, c]) => ({ l: eStr(a, b, c), r: eRom(a, b, c) })), true), null, eSaid(0, m, d));
  const nearG = nearE.map(([a, b, c]) => { const g = eToG(a, b, c); return { l: gStr(g[0], g[1], g[2]) }; });
  return drQ(mk("Persian dates", eStr(y, m, d), true, "What is this date in the Western calendar?", { l: gStr(gy, gm, gd) }, nearG, false), eSaid(0, m, d), null, eSaidRom(0, m, d));
}
const DR_TESTS = {
  "dr-time":  ["Telling the time", "Say times the Persian way, and understand them when you hear them", qTime],
  "dr-clock": ["Minutes", "Ten past, twenty to: times in five-minute steps", qMins],
  "dr-price": ["Prices", "Say and understand prices in tomans", qPrice],
  "dr-shop":  ["Shopping phrases", "Ask the price, bargain and pay", qShop],
  "dr-days":  ["Days and months", "The days of the week and the 12 Persian months", qDays],
  "dr-date":  ["Persian dates", "Change dates between the calendars, and know the holidays", qDate]
};
function drTopic(id){ const t = DR_TESTS[id]; return t && { name: t[0], desc: t[1], gen: t[2] }; }

/* ----- the guides (shown in Learn › Culture) ----- */
const drState = () => S.dr || (S.dr = { h: null, m: 0, date: "", seed: 1 });
const drLine = (parts, rom, cls) => `<span class="drline ${cls || ""}"><span class="am nosay norom-auto">${esc(parts.join(" "))}</span>${drSayBtn(parts)}${rom ? `<span class="rom">${esc(rom)}</span>` : ""}</span>`;
const drWords = list => wordList(list.map(w => [w[0], w[1], w[2]]), true);

function drTimePage(){
  const D = drState(); if(D.h === null){ const t = new Date(); D.h = t.getHours(); D.m = DR_MINS[Math.floor(t.getMinutes() / 15)]; }
  const t = etTime(D.h, D.m);
  const rows = [8, 12, 15, 18, 21, 0].map(h => { const x = etTime(h, 0);
    return `<div class="row drrow"><span>${wTime(h, 0)} · ${String(h).padStart(2, "0")}:00</span><span class="form">${drLine(x.parts, x.rom)}</span></div>`; }).join("");
  return `<div class="note drtry"><h4>Try any time</h4>
      <div class="drpick"><select id="dr-h" class="sel" aria-label="Hour">${Array.from({ length: 24 }, (_, h) => `<option value="${h}" ${h === D.h ? "selected" : ""}>${h % 12 || 12} ${h < 12 ? "am" : "pm"}</option>`).join("")}</select>
      <select id="dr-m" class="sel" aria-label="Minutes">${DR_MINS.map(m => `<option value="${m}" ${m === D.m ? "selected" : ""}>:${String(m).padStart(2, "0")}</option>`).join("")}</select>
      <button class="link" data-act="dr-now">Now</button></div>
      <div class="drclock">${clockSVG(D.h, D.m, 112)}<div><p class="count">${wTime(D.h, D.m)} is</p><p class="drbig norom-auto">${eClock(D.h, D.m)} <small>in Persian digits</small></p>${drLine(t.parts, t.rom, "big")}${glossHTML(t.parts.join(" "), null)}</div></div></div>
    <div class="note"><h4>The hour</h4><p>{ساعت چند است؟|sā'at chand ast?} What time is it? Answer with {ساعت|sā'at} and the number: {ساعت سه|sā'at-e se} three o'clock. Timetables use the 24-hour clock, but in speech people count to twelve and add the part of the day.</p></div>
    <div class="note"><h4>Morning, noon, afternoon, evening</h4><p>{صبح|sobh} morning · {ظهر|zohr} noon · {بعدازظهر|ba'dazzohr} afternoon · {عصر|asr} late afternoon · {شب|shab} evening and night.</p>
      <p>{ساعت هفت صبح|sā'at-e haft-e sobh} is 7 am, {ساعت دو بعدازظهر|sā'at-e do-ye ba'dazzohr} is 2 pm, {ساعت ده شب|sā'at-e dah-e shab} is 10 pm.</p></div>
    <div class="note"><h4>Half past, quarter past, quarter to</h4>
      <p>{و نیم|-o nim} “and a half”: {ساعت سه و نیم|sā'at-e se-o nim} 3:30. {و ربع|-o rob'} “and a quarter”: {ساعت سه و ربع|sā'at-e se-o rob'} 3:15.</p>
      <p>For a quarter to, say “a quarter to” the coming hour: {ساعت یک ربع به چهار|sā'at yek rob' be chahār} is 3:45.</p>
      <p>Other minutes use {دقیقه|daghighe} “minute”: {ساعت سه و ده دقیقه|sā'at-e se-o dah daghighe} ten past three, {ساعت ده دقیقه به چهار|sā'at dah daghighe be chahār} ten to four.</p></div>
    <h3>Some hours</h3><div class="tbl wl2">${rows}</div>
    <h3>Useful words</h3>${drWords(EV.timeWords)}`;
}
function drMoneyPage(){
  const D = drState(), rnd = (s => () => (s = (s * 9301 + 49297) % 233280) / 233280)(D.seed * 7919);
  const board = EV.items.map(it => { const n = priceRound(it[3] + rnd() * (it[4] - it[3])), ps = priceSay(n);
    return `<div class="row drprice"><span class="form">${drLine([it[0]], it[1])}<small class="en">${esc(it[2])}</small></span><span class="drp">${priceStr(n)}</span>${drLine(ps.parts, ps.rom)}</div>`; }).join("");
  return `<p class="count">Prices here are only rough examples; in Iran they change very quickly. The number words are in Learn › Alphabet, under Numbers.</p>
    <div class="bar"><h3 style="margin:0">Price board</h3><button class="link" data-act="dr-reprice">New prices</button></div>
    <div class="tbl drboard">${board}</div>
    <h3>Shopping phrases</h3>${drWords(EV.shop)}`;
}
function drDatesPage(){
  const D = drState(), tj = todayJdn(), [ey, em, ed] = jdnToE(tj), wd = EV.days[weekday(tj)];
  const said = [wd[0]].concat(eSaid(0, em, ed)), saidRom = wd[1] + " " + eSaidRom(0, em, ed);
  let conv = "";
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(D.date || "");
  if(m){ const j = gToJdn(+m[1], +m[2], +m[3]), [y, mo, d] = jdnToE(j), w = EV.days[weekday(j)];
    conv = `<p class="drbig norom-auto">${esc(eStr(y, mo, d))}</p>${drLine([w[0]].concat(eSaid(0, mo, d)), w[1] + " " + eSaidRom(0, mo, d))}`; }
  const months = EV.months.map((mo, i) => { const [, gm, gd] = eToG(ey, i + 1, 1);
    return `<div class="row drrow"><span class="lnum">${i + 1}</span><span class="form">${drLine([mo[0]], mo[1])}</span><span class="en">from ${gShort(gm, gd)} · ${etMonthDays(ey, i + 1)} days</span></div>`; }).join("");
  const hols = EV.holidays.map(hd => { const g = eToG(ey, hd[3], hd[4]);
    return `<div class="row drhol"><span class="form">${drLine([hd[0]], hd[1])}<small class="en">${esc(hd[2])}</small></span><span class="en">${drLine(eSaid(0, hd[3], hd[4]), eSaidRom(0, hd[3], hd[4]))}<small>${gShort(g[1], g[2])}</small></span></div>`; }).join("");
  return `<div class="note drtoday"><h4>Today</h4><p class="count">${new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })} is</p>
      <p class="drbig norom-auto">${esc(wd[0])}، ${esc(eStr(ey, em, ed))}</p>${drLine(said, saidRom)}</div>
    <div class="note drtry"><h4>Change a date</h4><div class="drpick"><input id="dr-date" class="sel" type="date" value="${esc(D.date || "")}" aria-label="A Western date"></div>${conv || `<p class="count">Pick a Western date to see it in the Persian calendar.</p>`}</div>
    <h3>The months this year (${ey})</h3><div class="tbl wl2">${months}</div>
    <h3>Days of the week</h3><p class="count">The Persian week starts on Saturday, شنبه shanbe; Friday, جمعه jom'e, is the weekend.</p>${drWords(EV.days)}
    <h3>Holidays with a fixed date</h3><div class="tbl wl2">${hols}</div>
    <h3>Useful words</h3>${drWords(EV.dateWords)}`;
}
const DR_GUIDES = [
  { tab: "time",  name: "Telling the time",       note: "time",     page: () => drTimePage(),  tests: ["dr-time", "dr-clock"] },
  { tab: "money", name: "Money and prices",       note: "market",   page: () => drMoneyPage(), tests: ["dr-price", "dr-shop"] },
  { tab: "dates", name: "Dates and the calendar", note: "calendar", page: () => drDatesPage(), tests: ["dr-days", "dr-date"] }
];
const drGuideFor = noteId => DR_GUIDES.find(g => g.note === noteId);
// drawn inside a Culture note (iran.js), after its phrases
const drGuideHTML = g => `<div class="drguide">${fmtNotes(g.page())}</div><h3>Test yourself</h3>${tStack(g.tests)}`;
function drMenu(){
  return DR_GUIDES.map(g => `<div class="bar"><h3 style="margin:0">${g.name}</h3><button class="link" data-act="eth-note" data-v="${g.note}">How it works ›</button></div>${tStack(g.tests)}`).join("")
    + `<p class="count" style="margin-top:16px">The explanations, clock and calendar converters are in Learn › Culture.</p>`;
}
// notes above write Persian examples as {Persian|transcription}, like the course
const fmtNotes = h => h.replace(/\{([^|}]+)\|([^}]*)\}/g, (_, a, r) => /^[\u0600-\u06FF\u200c\s]+$/.test(a) && drCanSay([a.replace(/[؟،]/g, "")])
  ? `<span class="am nosay">${a}</span>${drSayBtn([a.replace(/[؟،]/g, "")])} <span class="rom">${r}</span>` : `<span class="am">${a}</span> <span class="rom">${r}</span>`);

// clicks and changes from these pages; returns true when it has drawn the screen itself
function drAct(a, v){
  const D = drState();
  if(a === "dr-say"){ drPlay(String(v).split("|")); return true; }
  if(a === "dr-now"){ const t = new Date(); D.h = t.getHours(); D.m = DR_MINS[Math.floor(t.getMinutes() / 15)]; return false; }
  if(a === "dr-reprice"){ D.seed++; return false; }
  return false;
}
function drChange(id, val){
  const D = drState();
  if(id === "dr-h") D.h = +val;
  else if(id === "dr-m") D.m = +val;
  else if(id === "dr-date") D.date = val;
}
