// Checks the data files and the verb engine without a browser:  node tests/run.mjs
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "site");
// Same order as the <script> tags in site/index.html, minus the browser-only files.
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const files = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1])
  .filter(f => f.startsWith("js/") && !/js\/(app|audio|profiles|offline|dialogue|recorder|progress|report)\.js$/.test(f));
const ctx = vm.createContext({ console });
// The numbers part of app.js (numWord, numParts), which the time and price drills use.
const appSrc = fs.readFileSync(path.join(root, "js/app.js"), "utf8");
const nums = appSrc.slice(appSrc.indexOf("/* ---------- numbers"), appSrc.indexOf("const NTESTS"));
vm.runInContext(files.map(f => fs.readFileSync(path.join(root, f), "utf8")).join("\n;\n") + "\n;" + nums +
  "\n;globalThis.X={romOf,enForm,DIALOGUES,VLIST,VRAW,T,PARTS,LESSONS,SENT,vforms,TENSES,EXTRA,FID,CAN,NP,numWord,BVERBS,bMakeVerbSentence,bCourseSentence,bOptions,findSearch,findIndex,srsEmpty,srsAnswer,srsActivity,srsDue,srsStreak,srsForecast,srsMigrate,srsClean,srsIndex,srsKeyOf,srsCount,goalClean,goalTick,goalStreak,goalOk,gToE,eToG,etTime,EV,GLOSS,GLOSSW,glossOf,glossOfWords,glWords,glKey,STORIES,CULTURE,SPOKEN,regSet,regW,bAnyPool,lsItems:typeof lsItems!=='undefined'?lsItems:null};", ctx);
const X = ctx.X;

let fails = 0, passes = 0;
const ok = (cond, msg) => { if (cond) passes++; else { fails++; console.log("FAIL " + msg); } };
const verb = head => X.VLIST.find(v => v.head === head);
const form = (head, tense, i) => { const v = verb(head); return v ? (i == null ? X.vforms(v)[tense] : X.vforms(v)[tense][i]).am : "(no verb " + head + ")"; };

// --- course data hangs together
const lessonNums = new Set(X.LESSONS.map(l => l.n));
for (const l of X.LESSONS) {
  for (const n of l.notes || []) {
    for (const t of n.tables || []) ok(X.T[t], `lesson ${l.n}: table "${t}" does not exist`);
    for (const p of n.parts || []) ok(X.PARTS[p] || p.endsWith("Stem"), `lesson ${l.n}: parts "${p}" do not exist`);
  }
  for (const r of l.review || []) ok(lessonNums.has(r), `lesson ${l.n} reviews missing lesson ${r}`);
  for (const w of l.vocab || []) ok(w.length >= 3 && w[0] && w[2], `lesson ${l.n}: bad vocab entry ${JSON.stringify(w)}`);
}
for (const s of X.SENT) ok(lessonNums.has(s.l) && s.am && s.en, `sentence has a bad lesson or is empty: ${JSON.stringify(s)}`);
for (const t of Object.values(X.T)) ok(t.am.length === X.NP && t.rom.length === X.NP && t.en.length === X.NP, `table "${t.title}" needs ${X.NP} forms`);
for (const [cat, words] of Object.entries(X.EXTRA)) for (const w of words) ok(w.length >= 3, `vocab ${cat}: bad entry ${JSON.stringify(w)}`);

// --- dialogues: one per unit, well formed, and readable as JSON by tools/make_audio.py
const dsrc = fs.readFileSync(path.join(root, "js/data/dialogues.js"), "utf8");
let djson = null; try { djson = JSON.parse(dsrc.slice(dsrc.indexOf("= [") + 2, dsrc.lastIndexOf("]") + 1)); } catch (e) { ok(false, `dialogues.js is not strict JSON: ${e.message}`); }
ok(djson && djson.length === X.DIALOGUES.length, "dialogues.js: JSON read and script disagree");
for (const l of X.LESSONS.filter(l => !l.review)) ok(X.DIALOGUES.some(d => d.l === l.n), `unit ${l.n} has no dialogue`);
for (const d of X.DIALOGUES) {
  ok(lessonNums.has(d.l) && d.title && d.scene, `dialogue for unit ${d.l}: bad unit, title or scene`);
  ok(["A", "B"].every(k => d.who[k] && d.who[k].name && /^[fm]$/.test(d.who[k].g)), `dialogue ${d.l}: each speaker needs a name and g "f" or "m"`);
  ok(d.lines.length >= 4 && d.lines.length <= 8, `dialogue ${d.l}: should have 4 to 8 lines`);
  for (const [sp, am, rom, en] of d.lines) {
    ok(d.who[sp] && am && rom && en, `dialogue ${d.l}: bad line ${JSON.stringify([sp, am])}`);
    ok(!/[A-Za-z]/.test(am), `dialogue ${d.l}: Latin letters in the Persian ${am}`);
  }
  ok(d.lines.some(x => x[0] === "A") && d.lines.some(x => x[0] === "B"), `dialogue ${d.l}: both speakers need lines`);
}

// --- spoken forms (data/spoken.js, js/register.js): one for every sentence and dialogue line, readable as JSON by tools/make_audio.py
{
  const ssrc = fs.readFileSync(path.join(root, "js/data/spoken.js"), "utf8");
  let sj = null; try { sj = JSON.parse(ssrc.slice(ssrc.indexOf("= {") + 2, ssrc.lastIndexOf("}") + 1)); } catch (e) { ok(false, `spoken.js is not strict JSON: ${e.message}`); }
  ok(sj && Object.keys(sj).length === Object.keys(X.SPOKEN).length, "spoken.js: JSON read and script disagree");
  const written = X.SENT.map(x => x.wam).concat(X.DIALOGUES.flatMap(d => d.lines.map(l => l.w[0])));
  for (const w of written) ok(X.SPOKEN[w], `no spoken form for "${w}" (add it to data/spoken.js)`);
  const known = new Set(written);
  for (const [k, v] of Object.entries(X.SPOKEN)) {
    ok(known.has(k), `spoken.js: "${k}" is not a course sentence or dialogue line (was the written form changed?)`);
    ok(Array.isArray(v) && v.length === 3 && v[0] && v[1] && v[2] && !/[A-Za-z]/.test(v[0]), `spoken.js: bad entry for "${k}"`);
    ok(v[2].split("|").length === X.glWords(v[0]).length, `spoken.js: word by word for "${v[0]}" needs ${X.glWords(v[0]).length} meanings`);
    ok(X.glWords(v[0]).length < 2 || X.glossOf(v[0]), `spoken.js: no word-by-word line for "${v[0]}"`);
    ok(v[1].split(/\s+/).length === v[0].split(/\s+/).length, `spoken.js: transcription of "${v[0]}" should have one word per Persian word`);
  }
  // the switch: tests use spoken forms for Spoken and Both, written for Written; progress keys stay written
  const s0 = X.SENT.find(x => x.sam !== x.wam), d0 = X.DIALOGUES[0].lines.find(l => l.s[0] !== l.w[0]);
  X.regSet("both");    ok(s0.am === s0.sam && d0[1] === d0.s[0] && d0[2] === d0.s[1], "switch Both: tests should use the spoken form");
  X.regSet("written"); ok(s0.am === s0.wam && s0.rom === s0.wrom && d0[1] === d0.w[0], "switch Written: tests should use the written form");
  X.regSet("spoken");  ok(s0.am === s0.sam && X.regW(s0) === s0.wam, "switch Spoken: progress key should stay the written form");
  ok(X.bAnyPool().some(t => t.am === "می‌خوام"), "switch Spoken: builder word pool should hold spoken words");
  ok(X.findSearch && X.findIndex().some(e => e.am === s0.sam) && X.findIndex().some(e => e.am === s0.wam), "search should find both the spoken and the written form");
  X.regSet("x");       ok(s0.am === s0.sam, "an unknown setting falls back to Both");
  X.regSet("written");  // the rest of the checks expect the written forms
}

// --- every verb conjugates in every tense, 6 persons each
for (const v of X.VLIST) {
  let f; try { f = X.vforms(v); } catch (e) { ok(false, `verb ${v.rom} throws: ${e.message}`); continue; }
  for (const [k] of X.TENSES) if (f[k]) ok(f[k].length === X.NP && f[k].every(x => x.am && !/undefined|null/.test(x.am + x.rom)), `verb ${v.rom} ${k} is incomplete`);
}

// --- standard forms of common verbs, including the irregular present stems and the be- prefix
const knownForms = [
  ["khordan", "pres", 0, "می\u200cخورم"], ["khordan", "past", 2, "خورد"], ["khordan", "pastNeg", 0, "نخوردم"],
  ["khordan", "subj", 0, "بخورم"], ["khordan", "perf", 2, "خورده است"], ["khordan", "fut", 0, "خواهم خورد"],
  ["khordan", "prog", 0, "دارم می\u200cخورم"], ["khordan", "impf", 0, "می\u200cخوردم"],
  ["raftan", "pres", 2, "می\u200cرود"], ["raftan", "cmd", 1, "برو"],
  ["āmadan", "pastNeg", 0, "نیامدم"], ["āmadan", "cmd", 1, "بیا"], ["āmadan", "pres", 0, "می\u200cآیم"],
  ["dāshtan", "pres", 0, "دارم"],            // no می- on داشتن
  ["budan", "pres", 0, "هستم"], ["budan", "presNeg", 2, "نیست"], ["budan", "subj", 0, "باشم"],
  ["kār kardan", "pres", 0, "کار می\u200cکنم"], ["kār kardan", "pastNeg", 0, "کار نکردم"],
  ["didan", "cmd", 1, "ببین"], ["bargashtan", "pres", 0, "برمی\u200cگردم"], ["bargashtan", "pastNeg", 0, "برنگشتم"],
];
for (const [h, t, i, want] of knownForms) {
  if (!verb(h)) { ok(false, `${h} is not in the verb list`); continue; }
  const got = form(h, t, i);
  ok(got === want, `${h} ${t}${i == null ? "" : "[" + i + "]"}: expected ${want}, got ${got}`);
}
// verbs are tagged with a real unit (or 99), and every verb a unit teaches is one the engine knows
const units = new Map(X.LESSONS.map(l => [l.n, l]));
for (const v of X.VRAW) ok(v[5] === 99 || (units.has(v[5]) && !units.get(v[5]).review), `verb ${v[0]} has unit ${v[5]}`);
const known = new Set(X.VLIST.map(v => v.am));
for (const l of X.LESSONS) for (const w of l.vocab || []) {
  const looksVerb = /^(be |[a-z]+$|[a-z]+, [a-z]+$|[a-z]+ [a-z]+$)/.test(w[2]) && X.VRAW.some(r => r[0] === w[0]);
  if (looksVerb) ok(X.VRAW.find(r => r[0] === w[0])[5] <= l.n, `unit ${l.n} teaches ${w[0]} but the verb list tags it later`);
}
// sentences belong to teaching units, and extra vocabulary does not repeat course words
for (const s of X.SENT) ok(!units.get(s.l)?.review, `sentence "${s.am}" is filed under a review unit`);
const courseWords = new Set(X.LESSONS.flatMap(l => (l.vocab || []).map(w => w[0])));
for (const [cat, words] of Object.entries(X.EXTRA)) for (const w of words) ok(!courseWords.has(w[0]), `extra vocab ${cat} repeats course word ${w[0]}`);

// --- sentence builder: every slot offers the right word once, plus 3 different wrong ones
for (const b of X.BVERBS) ok(verb(b[0]), `sentence builder uses ${b[0]}, which is not in the verb list`);
const checkSlots = (x, what) => {
  for (const w of x.words) {
    const o = X.bOptions(w), ams = o.map(y => y.am);
    ok(o.filter(y => y.ok).length === 1 && o.find(y => y.ok).am === w.am, `${what}: "${w.am}" is not offered exactly once as right`);
    ok(new Set(ams).size === ams.length, `${what}: repeated choices for "${w.am}"`);
    ok(o.length === 4, `${what}: only ${o.length} choices for "${w.am}"`);
  }
};
for (let n = 0; n < 400; n++) { const x = X.bMakeVerbSentence(); if (x) checkSlots(x, `made-up "${x.en}"`); }
// every setting still gives the right number of choices, with the right word once
for (const mode of ["forms", "mixed", "any"]) for (const n of [2, 3, 6]) for (const tenses of [["past"], ["pres", "presNeg"], undefined]) {
  const o = { mode, n, tenses, upto: n === 6 ? 0 : 8 };
  for (let k = 0; k < 30; k++) {
    const x = X.bMakeVerbSentence(o.upto || 99, tenses) || X.bMakeVerbSentence();
    for (const w of x.words) {
      const c = X.bOptions(w, o);
      ok(c.length === n && c.filter(y => y.ok).length === 1 && new Set(c.map(y => y.am)).size === n, `${mode}/${n}: bad choices for "${w.am}"`);
      // "same word" mode: every wrong verb choice is a form of the right verb
      if (mode === "forms" && w.d.k === "verb") {
        const all = new Set(Object.values(X.vforms(verb(w.d.h))).flat().map(y => y.am));
        ok(c.every(y => all.has(y.am)), `forms mode offered another verb for "${w.am}": ${c.map(y => y.am).join(" ")}`);
      }
    }
  }
}
for (const s of X.SENT) checkSlots(X.bCourseSentence(s), `course "${s.am}"`);

// --- profiles: old progress moves into a first profile, and backups survive the round trip
{
  const P = vm.createContext({ console, TextEncoder, TextDecoder, CompressionStream, DecompressionStream, Response, Blob, btoa, atob, Uint8Array });
  vm.runInContext(fs.readFileSync(path.join(root, "js/profiles.js"), "utf8") + "\n;globalThis.X={makeProfiles,memoryStore,backupToCode,readBackup};", P);
  const Y = P.X, st = Y.memoryStore();
  st.setItem("farsi-best", JSON.stringify({ L1: 9 })); st.setItem("farsi-rom", "0"); st.setItem("farsi-upto", "4");
  st.setItem("farsi-miss", JSON.stringify([{ k: "a", q: { big: "x" }, s: 0 }]));
  const pr = Y.makeProfiles(st), me = pr.cur();
  ok(pr.list().length === 1 && me && me.name === "Me", "old progress should become one profile called Me");
  const d = pr.load();
  ok(d.best.L1 === 9 && d.rom === false && d.upto === 4 && d.miss.length === 1 && d.kbhints === true, "old progress moved across wrongly: " + JSON.stringify(d));
  ok(Y.makeProfiles(st).list().length === 1, "migration should only happen once");
  const sam = pr.add("Sam"); pr.add("sam");
  ok(pr.list().map(p => p.name).join() === "Me,Sam,sam (2)", "names should be made unique: " + pr.list().map(p => p.name).join());
  ok(pr.cur().name === "sam (2)" && Object.keys(pr.load().best || {}).length === 0, "a new profile starts empty and becomes current");
  pr.use(me.id); pr.rename(me.id, "  Rob  "); ok(pr.cur().name === "Rob", "rename");
  const lg = pr.add("Christopher Robin"); ok(pr.cur().name.length <= 10 && pr.cur().name === "Christophe", "long names are cut to 10 letters: " + pr.cur().name);
  pr.add("Christopher"); ok(pr.cur().name === "Christ (2)", "a unique long name still fits 10 letters: " + pr.cur().name);
  pr.remove && pr.remove(pr.cur().id); pr.remove && pr.remove(lg);
  pr.save({ best: { L2: 7 } }, sam); ok(pr.load(me.id).best.L1 === 9 && pr.load(sam).best.L2 === 7, "profiles keep separate progress");
  const b = pr.backup(me.id);
  for (const code of [await Y.backupToCode(b), JSON.stringify(b)]) {
    const back = await Y.readBackup(code);
    ok(back.name === "Rob" && back.data.best.L1 === 9 && back.data.miss.length === 1, "backup round trip failed for " + code.slice(0, 6));
  }
  let msg = ""; try { await Y.readBackup("hello"); } catch (e) { msg = e.message; }
  ok(/doesn't look like a backup/.test(msg), "a bad code should give a plain error");
  pr.remove(sam); ok(pr.list().length === 2 && pr.load(sam).best === undefined, "remove deletes the profile's data");
  const fresh = Y.makeProfiles(Y.memoryStore()); ok(fresh.list().length === 0 && fresh.cur() === null, "a new device starts with no profiles");
}

// --- spaced repetition: boxes, due dates, streaks, and moving old progress across
{
  const D = 20000, st = X.srsEmpty();
  X.srsAnswer(st, "w:سلام", true, D); ok(st.it["w:سلام"][0] === 1 && st.it["w:سلام"][1] === D + 1, "a new item starts in box 1, due tomorrow");
  X.srsAnswer(st, "w:سلام", true, D); ok(st.it["w:سلام"][0] === 1, "a right answer before it's due doesn't move it up");
  const days = [D + 1, D + 4, D + 11, D + 25, D + 55];
  days.forEach(d => X.srsAnswer(st, "w:سلام", true, d));
  ok(st.it["w:سلام"][0] === 6 && st.it["w:سلام"][1] === D + 115, "right on each due day climbs to box 6: " + JSON.stringify(st.it["w:سلام"]));
  X.srsAnswer(st, "w:سلام", false, D + 120); ok(st.it["w:سلام"][0] === 4 && st.it["w:سلام"][1] === D + 121, "a wrong answer drops two boxes, due tomorrow");
  ok(X.srsDue(st, D + 121).length === 1 && X.srsDue(st, D + 120).length === 0, "due list");
  ok(X.srsForecast(st, 3, D + 120).join() === "0,1,0", "forecast");
  const a = X.srsEmpty(); [D - 3, D - 2, D - 1, D, D - 10, D - 9].forEach(d => X.srsActivity(a, d));
  const k = X.srsStreak(a, D); ok(k.now === 4 && k.best === 4 && k.today === 1, "streak counts days in a row: " + JSON.stringify(k));
  ok(X.srsStreak(a, D + 1).now === 4 && X.srsStreak(a, D + 2).now === 0, "streak survives until the end of the next day");
  // daily goal (goal.js)
  { const g = X.goalClean({}); ok(g.n === 10 && g.rest === true, "a new profile gets a goal of 10 with rest days on");
    ok(X.goalClean({ n: 7 }).n === 10 && X.goalClean({ n: 0 }).n === 0 && X.goalClean({ n: 30, rest: false }).rest === false, "goal settings are cleaned");
    const act = {}; const ans = (d, n) => { for (let i = 0; i < n; i++) { act[d] = (act[d] || 0) + 1; X.goalTick(g, act, d); } };
    ans(D - 5, 10); ans(D - 4, 12); ans(D - 3, 3); ans(D - 2, 10); ans(D - 1, 10);
    ok(g.met[D - 5] && !g.met[D - 3], "days that reach the goal are marked");
    let k = X.goalStreak(g, act, D); ok(k.now === 4 && k.rested && !k.reached && k.done === 0, "one short day is a rest day, and today doesn't break it: " + JSON.stringify(k));
    act[D] = 9; ok(X.goalTick(g, act, D) === false, "not reached at 9 of 10");
    act[D] = 10; ok(X.goalTick(g, act, D) === true && X.goalTick(g, act, D) === false, "reaching the goal is reported once");
    k = X.goalStreak(g, act, D); ok(k.now === 5 && k.reached, "today adds to the streak once reached");
    ok(X.goalStreak(g, act, D + 1).now === 5, "the streak waits until the end of the next day");
    ok(X.goalStreak(g, act, D + 2).now === 0 && X.goalStreak(g, act, D + 2).best === 5, "two days off in a week end it, best is kept");
    const g2 = X.goalClean({ met: g.met }), a2 = Object.assign({}, act); [D + 1, D + 2, D + 3, D + 5].forEach(d => { a2[d] = 10; X.goalTick(g2, a2, d); });
    ok(X.goalStreak(g2, a2, D + 5).now === 9, "another day off a week later is fine: " + JSON.stringify(X.goalStreak(g2, a2, D + 5)));
    const r = X.goalClean({ rest: false, met: g.met }); ok(X.goalStreak(r, act, D).now === 3, "without rest days a short day ends the streak");
    g.n = 50; ok(X.goalStreak(g, act, D).now === 5, "raising the goal keeps days already reached");
    const z = X.goalClean({ n: 0 }); ok(X.goalStreak(z, act, D).now === 6, "no goal: every day with an answer counts");
    ok(X.goalStreak(X.goalClean({}), {}, D).now === 0 && X.goalStreak(X.goalClean({}), {}, D).best === 0, "nothing yet, no streak"); }
  const ix = X.srsIndex(), u1 = X.LESSONS.find(l => l.n === 1).vocab[0];
  ok(ix["w:" + u1[0]] && ix["w:" + u1[0]].unit === 1, "index knows unit 1's words");
  ok(X.srsKeyOf({ type: "mc", big: u1[2], opts: [{ l: u1[0] }], ans: 0 }) === "w:" + u1[0], "old saved mistakes are matched to their word");
  const m = X.srsMigrate({ best: { L1: 9, L2: 4 }, miss: [{ k: "x", q: { type: "mc", big: u1[2], opts: [{ l: u1[0] }], ans: 0 } }], day: "2024-10-1" }, D);
  const u2 = X.LESSONS.find(l => l.n === 2).vocab[0];
  ok(m.it["w:" + u1[0]][0] === 1 && m.it["w:" + u1[0]][1] === D, "a saved mistake is due today after moving across");
  ok(m.it["w:" + u2[0]][0] === 1 && !m.it["w:" + X.LESSONS.find(l => l.n === 3).vocab[0][0]], "a weak unit starts in box 1, untested units stay new");
  const good = X.LESSONS.find(l => l.n === 1).vocab.filter(w => w[0] !== u1[0]).map(w => m.it["w:" + w[0]]);
  ok(good.every(r => r && r[0] === 2 && r[1] > D), "words from a well-scored unit start in box 2");
  ok(Object.keys(X.srsClean(JSON.parse(JSON.stringify(m))).it).length === Object.keys(m.it).length, "saved review data survives a save and load");
  ok(X.srsClean({ it: { bad: [9, 1], ok: [2, 5] } }).it.bad === undefined, "bad saved rows are dropped");
}
// --- search: finds things by English, Persian (Arabic-keyboard letters alike), transcription and verb forms
{
  const top = (q, n = 5) => X.findSearch(q, n).hits.map(e => e.am);
  ok(top("hello").includes("سلام"), "search: 'hello' should find سلام");
  ok(top("salam")[0] === "سلام", "search: transcription 'salam' should put سلام first: " + top("salam"));
  ok(top("خوبي").some(a => a.startsWith("خوبی")), "search: Arabic ي should match Persian ی");
  ok(X.findSearch("می\u200cخورم").hits.some(e => e.places.some(p => p.t === "verb")), "search: a verb form (می‌خورم) finds its verb");
  ok(X.findSearch("zzzzqq").hits.length === 0, "search: nonsense finds nothing");
  ok(X.findSearch("water", 500).hits.every(e => e.places.length), "search: every result has somewhere to go");
  const n = X.findIndex().length; ok(n > 700, `search index looks too small (${n})`);
}

// --- reading stories and culture notes: every word of a story can be tapped, units exist
{
  const rc = vm.createContext({});
  vm.runInContext(["stories.js", "culture.js"].map(f => fs.readFileSync(path.join(root, "js/data", f), "utf8")).join("\n;\n") + ";globalThis.R={STORIES,STWORDS,CULTURE};", rc);
  const { STORIES, STWORDS, CULTURE } = rc.R, P = /[؟،؛?!.,;:«»"“”]/g, ids = new Set();
  for (const s of STORIES) {
    ok(s.id && !ids.has(s.id) && s.title && s.am && s.rom && s.intro && lessonNums.has(s.after), `story ${s.id}: needs a unique id, title, Persian title, intro and a real unit`);
    ids.add(s.id);
    ok(s.lines.length >= 4 && s.lines.length <= 12, `story ${s.id}: should have 4 to 12 lines`);
    for (const [am, rom, en] of s.lines) {
      ok(am && rom && en && !/[A-Za-z]/.test(am), `story ${s.id}: bad line ${am}`);
      const a = am.replace(P, " ").split(/\s+/).filter(Boolean), r = rom.replace(/[?!.,;:]/g, " ").split(/\s+/).filter(Boolean);
      ok(a.length === r.length, `story ${s.id}: ${a.length} Persian words but ${r.length} in the transcription: ${am}`);
      for (const w of a) ok(STWORDS[w], `story ${s.id}: no meaning for the word ${w}`);
    }
    for (const [q, opts, a] of s.qs) ok(q && opts.length === 3 && opts[a], `story ${s.id}: bad question ${q}`);
  }
  for (const c of CULTURE) {
    ok(c.id && !ids.has(c.id + "-c") && c.title && c.intro && c.icon && c.p.length, `culture ${c.id}: needs id, title, intro, icon, text`);
    ids.add(c.id + "-c");
    ok(c.units.every(n => lessonNums.has(n)), `culture ${c.id}: links to a unit that doesn't exist`);
    ok(!c.facts || c.facts.every(f => f.length === 2 && f[0] && f[1]), `culture ${c.id}: facts should be [label, value] pairs`);
    for (const p of c.p) for (const m of p.matchAll(/\{([^|}]+)\|([^}]*)\}/g)) ok(m[2].trim() && !/[A-Za-z]/.test(m[1]), `culture ${c.id}: example ${m[0]} needs Persian and a transcription`);
    for (const [am, rom, en] of c.phrases) ok(am && rom && en && !/[A-Za-z]/.test(am), `culture ${c.id}: bad phrase ${am}`);
  }
}

// --- the Iran tab: every culture note is in exactly one group, and every group's notes exist
{
  const ec = vm.createContext({});
  vm.runInContext(["data/culture.js", "iran.js"].map(f => fs.readFileSync(path.join(root, "js", f), "utf8")).join("\n;\n") + ";globalThis.E={CULTURE,ETH_GROUPS};", ec);
  const { CULTURE, ETH_GROUPS } = ec.E, all = ETH_GROUPS.flatMap(g => g.ids);
  ok(all.length === new Set(all).size, "Iran tab: a note is in two groups");
  ok(all.every(id => CULTURE.some(c => c.id === id)), "Iran tab: a group names a note that doesn't exist");
  ok(CULTURE.every(c => all.includes(c.id)), "Iran tab: a culture note isn't in any group, so it can't be opened");
}

// --- everyday drills: the Persian (solar hijri) calendar and the clock
{
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  ok(same(X.gToE(2024, 3, 20), [1403, 1, 1]), "Nowruz 1403 is 20 March 2024: " + X.gToE(2024, 3, 20));
  ok(same(X.gToE(2025, 3, 21), [1404, 1, 1]), "Nowruz 1404 is 21 March 2025");
  ok(same(X.gToE(2026, 3, 21), [1405, 1, 1]), "Nowruz 1405 is 21 March 2026");
  ok(same(X.gToE(2026, 12, 21), [1405, 9, 30]), "21 December 2026 is 30 Azar 1405 (Yalda)");
  ok(same(X.eToG(1405, 9, 30), [2026, 12, 21]), "Persian to Western date");
  for (let d = 0; d < 800; d += 7) { const t = new Date(Date.UTC(2025, 0, 1 + d)), g = [t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()];
    ok(same(X.eToG(...X.gToE(...g)), g), "calendar round trip " + g.join("-")); }
  ok(X.etTime(9, 0).parts.join(" ") === "ساعت نه صبح", "9 am is ساعت نه صبح: " + X.etTime(9, 0).parts.join(" "));
  ok(X.etTime(15, 30).parts.join(" ") === "ساعت سه و نیم بعدازظهر", "3:30 pm: " + X.etTime(15, 30).parts.join(" "));
  ok(X.etTime(9, 45).parts.join(" ") === "ساعت یک ربع به ده صبح", "9:45 am names the coming hour: " + X.etTime(9, 45).parts.join(" "));
  ok(X.numWord(25)[0] === "بیست و پنج" && X.numWord(25)[1] === "bist-o panj", "25 is bist-o panj");
  ok(X.numWord(1405)[0] === "هزار و چهارصد و پنج", "1405: " + X.numWord(1405)[0]);
  ok(X.EV.months.length === 12 && X.EV.days.length === 7, "everyday word lists are complete");
}

// --- English meaning beside each verb form
{
  const en = (head, t, i) => X.enForm(verb(head), t, i).text;
  const byEn = (g, t, i) => X.enForm(X.VLIST.find(v => v.en === g), t, i).text;
  ok(en("khordan", "past", 0) === "I ate", "English past of eat: " + en("khordan", "past", 0));
  ok(en("khordan", "pres", 2) === "he/she eats / will eat", "English present of eat: " + en("khordan", "pres", 2));
  ok(en("raftan", "perf", 2) === "he/she has gone", "English has done: " + en("raftan", "perf", 2));
  for (const v of X.VLIST) for (const t of Object.keys(X.vforms(v))) if (Array.isArray(X.vforms(v)[t]))
    for (let i = 0; i < X.NP; i++) { const s = X.enForm(v, t, i).text; ok(s && !/[()]|undefined|  /.test(s.replace("(that) ","").replace(" (right now)","")), `English for ${v.en} ${t} ${i}: "${s}"`); }
}

// --- transcription of a sentence with a comma inside is not left in Persian letters
{ const r = X.romOf("خوبم، ممنون. شما چطورید؟"); ok(r && !/[\u0600-\u06FF]/.test(r), "romOf with inner punctuation: " + r); }

// --- word by word (data/gloss.js): one meaning for each word, and every sentence covered
{
  const SR = { cur: null };
  for (const [k, v] of Object.entries(X.GLOSS)) {
    const n = X.glWords(k).length, g = v.split("|");
    ok(n === g.length, `gloss for ${k}: ${n} Persian words but ${g.length} meanings ("${v}")`);
    ok(g.every(x => x.trim() && !/^\s|\s$/.test(x)), `gloss for ${k}: an empty meaning, or spaces round a | ("${v}")`);
  }
  // Sentences without a word-by-word line are listed, not failed, so new content can land first.
  const all = [];
  X.SENT.forEach(s => all.push(["sentences", s.am]));
  X.DIALOGUES.forEach(d => d.lines.forEach(l => all.push([`dialogue ${d.l}`, l[1]])));
  X.STORIES.forEach(s => s.lines.forEach(l => all.push([`story ${s.id}`, l[0]])));
  X.CULTURE.forEach(c => (c.phrases || []).forEach(p => all.push([`culture ${c.id}`, p[0]])));
  ["timeWords", "shop", "dateWords"].forEach(k => X.EV[k].forEach(p => all.push([`everyday ${k}`, p[0]])));
  const missing = all.filter(([, am]) => X.glWords(am).length > 1 && !X.glossOf(am));
  if (missing.length) console.log(`note: ${missing.length} sentences have no word-by-word meanings yet (data/gloss.js):\n  ` + missing.map(([w, am]) => `${w}: ${am}`).join("\n  "));
  const used = new Set(all.map(([, am]) => X.glKey(am)));
  const spare = Object.keys(X.GLOSS).filter(k => !used.has(X.glKey(k)));
  if (spare.length) console.log(`note: ${spare.length} entries in data/gloss.js match no sentence (edited or removed?):\n  ` + spare.join("\n  "));
  { const k = Object.keys(X.GLOSS).find(k => X.glWords(k).length > 2); ok(X.glossOf(k + "؟") && X.glossOf(k + "؟").length === X.glWords(k).length, "glossOf ignores punctuation"); }
  ok(X.glossOf("سلام") === null, "one word: no word-by-word line");
  // every time the Everyday drills can say, and the made-up sentences of the sentence builder
  for (let h = 0; h < 24; h++) for (const m of [0, 15, 30, 45]) { const t = X.etTime(h, m); ok(X.glossOf(t.parts.join(" ")), `no word-by-word for the time ${t.parts.join(" ")}`); }
  for (let k = 0; k < 300; k++) { const x = X.bMakeVerbSentence(); if (!x || x.words.length < 2) continue; const g = X.glossOfWords(x.words);
    ok(g && g.length === x.words.length, `no word-by-word for the made-up sentence ${x.words.map(w => w.am).join(" ")}`); }
}

// --- audio: a line with only a male-voice clip (a man's dialogue line) still gets a play button everywhere
{
  const actx = vm.createContext({ window: { AUDIO_FILES: { "سلام": "clips/سلام.mp3" }, AUDIO_MALE: { "خوبم ممنون": "clips/m/خوبم ممنون.mp3", "سلام": "clips/m/سلام.mp3" } } });
  vm.runInContext(fs.readFileSync(path.join(root, "js/audio.js"), "utf8") + "\n;globalThis.A={clipFor,canSay};", actx);
  const A = actx.A;
  ok(A.canSay("خوبم، ممنون."), "male-only clip: canSay should be true (search results, cards and tests show ▶)");
  ok(A.clipFor("خوبم ممنون") === "clips/m/خوبم ممنون.mp3", "male-only clip: female lookup falls back to the male clip");
  ok(A.clipFor("سلام", "m") === "clips/m/سلام.mp3" && A.clipFor("سلام") === "clips/سلام.mp3", "each voice prefers its own clip");
  ok(!A.canSay("آب"), "no clip: no button");
}
// --- audio: و is both a letter (vāv) and the word "and" (va), so each has its own clip
{
  const W = {}; vm.runInContext(fs.readFileSync(path.join(root, "audio/manifest.js"), "utf8"), vm.createContext({ window: W }));
  const actx = vm.createContext({}); vm.runInContext(fs.readFileSync(path.join(root, "js/data/alphabet.js"), "utf8") + "\n;globalThis.A={FID,letterSay};", actx);
  const { FID, letterSay } = actx.A;
  ok(letterSay("و") === "واو" && letterSay("ب") === "ب", "letterSay: و says its name, other letters use their own clip");
  FID.forEach(f => ok(W.AUDIO_FILES[f.say], "letter " + f.ch + " has a clip of its name"));
  ok(W.AUDIO_FILES["و"], "the word و (and) has a clip");
}

// --- audio: a replaced clip gets a new address, so a phone's saved old copy is not played
{
  const actx = vm.createContext({ window: {} });
  vm.runInContext(fs.readFileSync(path.join(root, "js/audio.js"), "utf8") + "\n;globalThis.A={clipURL};", actx);
  ok(actx.A.clipURL("clips/ب.mp3?3f9a1c") === "audio/clips/" + encodeURIComponent("ب") + ".mp3?v=3f9a1c", "clipURL adds ?v=: " + actx.A.clipURL("clips/ب.mp3?3f9a1c"));
  ok(actx.A.clipURL("clips/m/سلام.mp3") === "audio/clips/m/" + encodeURIComponent("سلام") + ".mp3", "clipURL without a fingerprint");
  const man = fs.readFileSync(path.join(root, "audio/manifest.js"), "utf8");
  ok(!/clips\//.test(man) || /"[^"]+": "clips\/[^"]+\?[0-9a-f]{6}"/.test(man), "manifest clips carry a fingerprint (run tools/audio_manifest.py)");
}
// --- optional account (cloud.js): two copies of a profile combine without losing progress
{
  const cctx = vm.createContext({});
  vm.runInContext(fs.readFileSync(path.join(root, "js/cloud.js"), "utf8") + "\n;globalThis.C={cloudMerge,cloudOn,clHasProgress};", cctx);
  const { cloudMerge, cloudOn, clHasProgress } = cctx.C;
  ok(!cloudOn(), "cloudOn is false outside a browser");
  const phone = { rom: false, rate: 0.75, best: { u1: 8, u2: 5 }, miss: [{ k: "a", q: {} }],
    srs: { v: 1, it: { "w:سلام": [3, 120, 5, 0, 110], "w:آب": [1, 101, 1, 1, 100] }, act: { 100: 4, 110: 6 } },
    goal: { n: 10, rest: true, met: { 100: 1 } }, games: { src: "words", best: { m: 30 } } };
  const laptop = { rom: true, rate: 1, best: { u1: 6, u3: 9 }, miss: [],
    srs: { v: 1, it: { "w:سلام": [2, 115, 3, 0, 105], "w:آب": [2, 105, 2, 1, 102], "l:ب": [1, 112, 1, 0, 111] }, act: { 100: 2, 111: 3 } },
    goal: { n: 20, rest: false, met: { 111: 1 } }, games: { src: "letters", best: { m: 25, s: 12 } } };
  const m = cloudMerge(phone, 2000, laptop, 1000);   // the phone changed last
  ok(m.rom === false && m.rate === 0.75 && m.miss.length === 1 && m.goal.n === 10 && m.games.src === "words", "settings and mistakes come from the side changed last");
  ok(m.best.u1 === 8 && m.best.u2 === 5 && m.best.u3 === 9, "best scores keep the higher of each: " + JSON.stringify(m.best));
  ok(m.srs.it["w:سلام"][0] === 3 && m.srs.it["w:آب"][0] === 2 && m.srs.it["l:ب"], "each word from the side that saw it last: " + JSON.stringify(m.srs.it));
  ok(m.srs.act[100] === 4 && m.srs.act[110] === 6 && m.srs.act[111] === 3, "answers per day keep the bigger count");
  ok(m.goal.met[100] && m.goal.met[111], "goal days from both sides");
  ok(m.games.best.m === 30 && m.games.best.s === 12, "game best scores keep the higher");
  const m2 = cloudMerge(phone, 1000, laptop, 2000);
  ok(m2.rom === true && m2.miss.length === 0 && m2.best.u1 === 8, "the other way round: laptop settings, still the best scores");
  ok(JSON.stringify(phone.best) === JSON.stringify({ u1: 8, u2: 5 }) && phone.srs.it["w:آب"][0] === 1, "merging changes neither copy");
  ok(JSON.stringify(cloudMerge({}, 0, laptop, 1).best) === JSON.stringify(laptop.best), "an empty profile takes the account's progress");
  ok(!clHasProgress({}) && clHasProgress(phone), "clHasProgress");
}

console.log(`${passes} checks passed, ${fails} failed (${X.VLIST.length} verbs, ${X.LESSONS.length} lessons, ${X.SENT.length} sentences)`);
process.exit(fails ? 1 : 0);
