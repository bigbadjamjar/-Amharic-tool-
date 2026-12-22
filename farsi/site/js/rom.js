/* ---------- transcription for any Persian on the page ----------
   Most Persian in the app comes with its own transcription. Some does not: words inside notes and
   headings, the person column of verb tables, search results, the verb list. So that the Transcription
   switch covers everything, autoRom() runs after each render and adds a .rom after any Persian that
   has none.
   The transcription is looked up word by word in ROMW, which is built from every Persian/transcription
   pair already in the data, so loose words read the same as they do elsewhere in the app. A word the
   data never transcribes falls back to romGuess(), a rough letter-by-letter reading (Persian doesn't
   write its short vowels, so a guess can only be rough). */

const FA_L = "\\u0621-\\u064A\\u067E\\u0686\\u0698\\u06A9\\u06AF\\u06CC";
const ETH_RE = new RegExp("[" + FA_L + "]");              // Persian letters (digits and marks are left out)
const ETH_RUN = new RegExp("[" + FA_L + "](?:[" + FA_L + "\\u064B-\\u0652\\u200c\\s\\-]*[" + FA_L + "])?", "g");
const ROM_PUNCT = {"،":",","؛":";","؟":"?","«":"“","»":"”"};
const ROM_SCHOLARLY = /[äəšñčǧžṭṣ̣]/;

const ROMF = {"آ":"ā","ء":"'","ئ":"'","أ":"a","ؤ":"'","ة":"e"};
FID.forEach(f => { ROMF[f.ch] = f.snd; });
// Letter by letter: consonants as they sound, ا و ی as long vowels inside a word, final ه as -e.
function romGuess(word){
  const ch = Array.from(word.replace(/\u200c/g, "")), out = [];
  ch.forEach((x, i) => {
    const first = i === 0, last = i === ch.length - 1;
    if (x === "ا") { out.push(first ? "a" : "ā"); return; }
    if (x === "و") { out.push(first ? "v" : (last && ch.length > 2 ? "u" : /[aeiouā]$/.test(out.join("")) ? "v" : "u")); return; }
    if (x === "ی") { out.push(first ? "y" : "i"); return; }
    if (x === "ه" && last && i > 0) { out.push("e"); return; }
    if (ROMF[x] !== undefined) { out.push(ROMF[x]); return; }
    out.push(ROM_PUNCT[x] !== undefined ? ROM_PUNCT[x] : /[\u064B-\u0652]/.test(x) ? "" : x);
  });
  return out.join("");
}

// Every word the data transcribes: fidel word -> transcription (the most common one if they differ).
const ROMW = (() => {
  const count = {};
  const clean = s => s.replace(/[?!.,;:"“”‘’()…،؛؟«»]/g, "").trim();
  const pair = (am, rom) => {
    if (typeof am !== "string" || typeof rom !== "string" || !ETH_RE.test(am) || ETH_RE.test(rom) || !/[a-z]/i.test(rom)) return;
    if (ROM_SCHOLARLY.test(rom) && typeof modern === "function") rom = modern(rom);
    const a = clean(am).split(/\s+/).filter(Boolean), r = clean(rom).split(/\s+/).filter(Boolean);
    const add = (k, v) => { const c = count[k] = count[k] || {}; c[v] = (c[v] || 0) + 1; };
    if (a.length > 1) add(a.join(" "), r.join(" "));
    if (a.length === r.length) a.forEach((w, i) => add(w, r[i]));
  };
  const seen = new Set();
  const walk = (x, depth) => {
    if (!x || typeof x !== "object" || depth > 7 || seen.has(x)) return;
    seen.add(x);
    if (Array.isArray(x)) {
      for (let i = 0; i + 1 < x.length; i++) pair(x[i], x[i + 1]);
      x.forEach(y => walk(y, depth + 1));
      return;
    }
    if (typeof x.am === "string") pair(x.am, x.rom);
    if (Array.isArray(x.am) && Array.isArray(x.rom)) x.am.forEach((a, i) => pair(a, x.rom[i]));
    Object.values(x).forEach(y => walk(y, depth + 1));
  };
  const src = [];
  try { src.push(LESSONS, EXTRA, SENT, PR, POLITE, T, PARTS, DIALOGUES, VLIST, Object.values(SPOKEN)); } catch (e) {}
  ["BVERBS", "BOBJ", "BTIME", "BWHEN_MORE"].forEach(n => { try { src.push(eval(n)); } catch (e) {} });
  src.forEach(s => walk(s, 0));
  const out = {};
  for (const k in count) out[k] = Object.entries(count[k]).sort((a, b) => b[1] - a[1])[0][0];
  return out;
})();

// Transcription of a piece of Persian text (Latin and digits inside it are kept as they are).
function romOf(s){
  s = String(s).normalize("NFC");
  const whole = s.replace(/[?!.,;:"“”()…،؛؟«»]/g, "").trim();
  // (only when the punctuation is all at the ends: "خوبم، ممنون" has a comma inside, so it goes word by word)
  if (ROMW[whole] && s.includes(whole)) return s.replace(whole, ROMW[whole]).replace(/[،؛؟«»]/g, c => ROM_PUNCT[c]);
  return s.split(/(\s+)/).map(tok => {
    if (!ETH_RE.test(tok)) return tok;
    const m = tok.match(/^([«]?)([^\s،؛؟«»!.,:]+)(.*)$/);
    if (m && ROMW[m[2]]) return m[1].replace(/«/, "“") + ROMW[m[2]] + m[3].replace(/[،؛؟«»]/g, c => ROM_PUNCT[c] || c);
    return romGuess(tok);
  }).join("");
}

// After each render: give every piece of Persian that has no transcription one.
// Left alone: the fidel chart, keyboards and typing boxes (the letters are what you practise), quiz
// questions and answer choices (their transcription appears once you answer), number symbols, and
// anything inside .norom-auto.
const ROM_SKIP = ".chart,.lgrid,.lforms,.krow,.keys,.forms,.kbd:not(.done),.tin,input,textarea,select,.rom,.say,.sbtns,.q,.opt,.tiles,.tile,.built,.slots,.peek,.wlicon,.ticon,.ncard .sym,.norom-auto,header";
function romHasNext(el){
  let n = el.nextSibling;
  while (n && ((n.nodeType === 3 && !n.nodeValue.trim()) || (n.nodeType === 1 && n.matches(".say,.sbtns,.mic,br")))) n = n.nextSibling;
  return !!(n && n.nodeType === 1 && n.classList.contains("rom"));
}
function autoRom(root){
  if (!root) return;
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = [];
  let t; while ((t = tw.nextNode())) if (ETH_RE.test(t.nodeValue)) nodes.push(t);
  nodes.forEach(node => {
    const el = node.parentElement;
    if (!el || el.closest(ROM_SKIP)) return;
    const am = el.closest(".am");
    if (am) {
      // an .am already followed by its transcription, or the first Amharic of a block that is (dialogue lines)
      if (am.querySelector(".rom") || romHasNext(am)) return;
      const blk = am.parentElement;
      if (blk && blk.querySelector(".am") === am && romHasNext(blk)) return;
      if (am.textContent.trim() !== node.nodeValue.trim() && am.firstChild !== node) return;   // one per .am
      const r = document.createElement("span");
      r.className = "rom"; r.textContent = romOf(am.textContent.replace(/▶/g, "").trim());
      am.after(" ", r);
      return;
    }
    // loose Persian inside English text: wrap each run as Persian plus transcription
    const txt = node.nodeValue, frag = document.createDocumentFragment();
    let last = 0, done = false;
    txt.replace(ETH_RUN, (run, at) => {
      if (!ETH_RE.test(run)) return run;                 // numerals and marks only: leave as they are
      frag.append(txt.slice(last, at));
      const a = document.createElement("span"); a.className = "am nosay"; a.textContent = run;   // no ▶ here, as before
      const r = document.createElement("span"); r.className = "rom"; r.textContent = romOf(run);
      frag.append(a, " ", r);
      last = at + run.length; done = true;
      return run;
    });
    if (!done) return;
    frag.append(txt.slice(last));
    node.replaceWith(frag);
  });
}
