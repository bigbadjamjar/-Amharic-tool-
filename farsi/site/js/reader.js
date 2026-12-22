/* ---------- reading stories ----------
   Stories (data/stories.js) live on the Learn tab (Units · Stories · Culture), and are also linked from the
   end of the unit they go with. Tap any word to see what it means and how it sounds; play one line or the whole
   story; a short quiz at the end, whose best score is kept like any test's (S.best["st-" + id]).
   The culture notes are Learn › Culture (iran.js); a unit's "Read more" links to them.
   The rest of the state lives in RD, not in S, and isn't saved. Uses app.js helpers (S, esc, fmt, mini,
   wordList, render, save, shuffle, LMAP) at call time. */
const RD_DEF = () => ({view:null, id:null, from:null, w:null, en:false, ans:{}, ord:null, playing:-1, tok:0});
let RD = RD_DEF();
const STMAP = {}; STORIES.forEach(s => STMAP[s.id] = s);
const RD_PUNCT = /[،؛؟?!.,;:«»"“”]/g;
const rdKey = w => w.replace(RD_PUNCT, "");
// The words of a line, each with its own transcription and the punctuation that follows it.
function rdWords(line){
  const am = line[0].split(/\s+/).filter(Boolean), rom = line[1].replace(/[?!.,;:]/g, " ").split(/\s+/).filter(Boolean);
  return am.map((w, j) => ({key: rdKey(w), shown: w.replace(/^[«"“]+/, "").replace(/[،؛؟?!.,;:»"”]+$/, ""), pre: (w.match(/^[«"“]+/) || [""])[0], post: (w.match(/[،؛؟?!.,;:»"”]+$/) || [""])[0], rom: rom[j] || ""}));
}
// a story shows on the Learn tab
const rdFocus = () => S.mode==="course" && RD.view==="story";
const rdHere = tok => tok===RD.tok && rdFocus();
function rdStop(){ if(RD.playing>=0){ RD.tok++; stopAm(); RD.playing = -1; } }
function rdLeave(){ rdStop(); RD.view = null; RD.id = null; RD.w = null; }
function rdOpen(view, id, from){ rdStop(); const en = RD.en; RD = RD_DEF(); RD.en = en; RD.view = view; RD.id = id; RD.from = from; if(view==="story") rdShuffle(); }
// the quiz answers come in a new order each time (in the data the right one is often first)
function rdShuffle(){ const s = STMAP[RD.id]; RD.ord = s ? s.qs.map(q => shuffle(q[1].map((_, j) => j))) : null; }
const stBestId = s => "st-"+s.id;
const stChip = s => { const b = S.best[stBestId(s)]; return b!=null ? `<span class="best"><strong>${b}/${s.qs.length}</strong>best</span>` : `<span class="best untried">not tried</span>`; };

/* Learn › Stories: every story, easiest first, with its best quiz score */
function rdStoryList(){
  return `<div class="stack">${STORIES.map(s => `<button class="topic" data-act="rd-story" data-v="${s.id}" data-from="list"><b><span class="lnum">${s.after}</span>${esc(s.title)}</b><small>After unit ${s.after} · ${s.lines.length} lines · ${s.qs.length} questions · ${esc(s.intro)}</small>${stChip(s)}</button>`).join("")}</div>`;
}
/* End of a unit's notes: the story and culture notes that go with it */
function rdUnitLinks(n){
  const st = STORIES.filter(s => s.after===n), cu = CULTURE.filter(c => c.units.includes(n));
  if(!st.length && !cu.length) return "";
  return `<h3>Read more</h3><div class="stack rdfill rdmore" style="--c:${Math.min(st.length+cu.length,3)}">`+
    st.map(s => `<button class="topic" data-act="rd-story" data-v="${s.id}" data-from="unit"><b>📖 Story and quiz: ${esc(s.title)}</b><small>${esc(s.intro)} Tap any word for its meaning.</small></button>`).join("")+
    cu.map(c => `<button class="topic" data-act="eth-note" data-v="${c.id}"><b>${c.icon} Culture: ${esc(c.title)}</b><small>${esc(c.intro)}</small></button>`).join("")+`</div>`;
}

function rdBack(){
  const back = RD.from==="unit" && S.lesson ? `‹ Unit ${S.lesson}` : "‹ All stories";
  return `<button class="back" data-act="rd-back">${back}</button>`;
}
function rdHTML(){
  if(RD.view==="stories") return `<h2>Stories</h2><p class="lead">Short stories that grow with the course, easiest first. Tap any word for its meaning, listen to the whole story, then answer a short quiz. Your best score is kept.</p>`+rdStoryList();
  if(RD.view==="story") return rdStoryHTML(STMAP[RD.id]);
  return "";
}

// The word you tapped, on a card at the bottom of the screen, so the story itself doesn't move.
function rdWordCard(s){
  if(!RD.w) return "";
  const [li, j] = RD.w.split(":").map(Number), w = s.lines[li] && rdWords(s.lines[li])[j]; if(!w) return "";
  return `<div class="stword norom-auto" role="status"><div class="stwhead"><span class="am">${esc(w.shown)}</span>${sayBtn(w.key)}<button class="stx" data-act="rd-w" data-v="" aria-label="Close">×</button></div><span class="rom">${esc(w.rom)}</span><span class="en">${esc(STWORDS[w.key] || "")}</span></div>`;
}
// A word tapped low on the screen would be behind the card: bring its line just above it.
function rdWordSeen(){
  const c = document.querySelector(".stword"), b = document.querySelector('.stw[aria-pressed="true"]'); if(!c || !b) return;
  const d = b.closest(".stl").getBoundingClientRect().bottom + 8 - c.getBoundingClientRect().top;
  if(d>0) window.scrollBy({top:d, behavior:"smooth"});
}

function rdStoryHTML(s){
  if(!s) return "";
  const all = RD.playing>=0, i = STORIES.indexOf(s), next = STORIES[i+1];
  let h = rdBack() + `<h2>${esc(s.title)}</h2><p class="rdam"><span class="am nosay">${esc(s.am)}</span>${sayBtn(s.am)} <span class="rom">${esc(s.rom||"")}</span></p>
    <p class="lead">After unit ${s.after}. ${esc(s.intro)}</p>
    <div class="dbar"><button class="btn ${all?"":"primary"}" data-act="${all?"rd-stop":"rd-all"}">${all?"■ Stop":"▶ Read it to me"}</button><span class="dtog"><button class="link" data-act="rd-en">${RD.en?"Hide English":"Show English"}</button>${glossBtn()}</span></div>
    <p class="count rdhint">Tap any word to see what it means.</p>
    <div class="story norom-auto">`;
  s.lines.forEach((line, li) => {
    const ws = rdWords(line);
    h += `<div class="stl ${RD.playing===li?"now":""}"><div class="stam">${ws.map((w, j) => `${esc(w.pre)}<button class="stw" data-act="rd-w" data-v="${li}:${j}" aria-pressed="${RD.w===li+":"+j}">${esc(w.shown)}</button>${esc(w.post)}`).join(" ")}${canSay(line[0])?`<button class="say" data-act="rd-say" data-v="${li}" aria-label="Listen to this line" title="Listen">▶</button>`:""}</div>
      <span class="rom">${esc(line[1])}</span>${RD.en?`<span class="en">${esc(line[2])}</span>`:""}${glossHTML(line[0],line[1])}`;
    h += `</div>`;
  });
  if(!RD.ord) rdShuffle();
  h += `</div><div class="bar sthead"><h3>Quiz: did you follow it?</h3>${stChip(s)}</div><div class="stqs">`;
  s.qs.forEach(([q, opts, a], qi) => {
    const got = RD.ans[qi], ord = RD.ord[qi] || opts.map((_, j) => j);
    h += `<div class="stq"><p><b>${qi+1}.</b> ${esc(q)}</p><div class="stopts">${ord.map(j => `<button class="opt ${got!=null&&j===a?"right":got===j?"wrong":""}" data-act="rd-ans" data-v="${qi}:${j}" ${got!=null?"disabled":""}>${esc(opts[j])}</button>`).join("")}</div></div>`;
  });
  h += `</div>`;
  const done = Object.keys(RD.ans).length===s.qs.length, right = s.qs.filter((q, qi) => RD.ans[qi]===q[2]).length;
  if(done) h += `<p class="fb ${right===s.qs.length?"good":""}">${right} of ${s.qs.length} right.${right===s.qs.length?" Well done!":" Read it again and try once more?"}${RD.record?" A new best score for this story.":""}</p>`;
  h += `<div class="rdnext">${done?`<button class="btn" data-act="rd-again">Try the quiz again</button>`:""}${next?`<button class="btn primary" data-act="rd-story" data-v="${next.id}" data-from="${RD.from==="unit"?"list":RD.from||"list"}">Next story: ${esc(next.title)} ›</button>`:""}</div>`;
  return h + rdWordCard(s);
}

// When the last question is answered: keep the best score, and count it towards today's practice.
function rdScore(){
  const s = STMAP[RD.id]; if(!s || Object.keys(RD.ans).length<s.qs.length) return;
  const right = s.qs.filter((q, qi) => RD.ans[qi]===q[2]).length, k = stBestId(s), b = S.best[k];
  RD.record = b!=null && right>b;
  if(b==null || right>b) S.best[k] = right;
  if(typeof srsActivity==="function" && S.srs) srsActivity(S.srs);
  save();
}
function rdPlayAll(from){
  const s = STMAP[RD.id], tok = RD.tok;
  if(!s || from>=s.lines.length){ RD.playing = -1; render(); return; }
  RD.playing = from; render();
  const el = document.querySelector(".stl.now"); if(el && el.scrollIntoView) el.scrollIntoView({block:"nearest", behavior:"smooth"});
  playAm(s.lines[from][0], 0, null, () => { if(rdHere(tok)) setTimeout(() => { if(rdHere(tok)) rdPlayAll(from+1); }, 450); });
}

// Clicks on data-act="rd-…". Returns true if it has rendered already.
function rdAct(a, v, b){
  const from = b && b.dataset.from;
  if(a==="rd-story"){   // a story opens on the Learn tab, wherever it was chosen
    S.mode = "course"; S.quiz = null; if(typeof gmStop==="function") gmStop();
    rdOpen("story", v, from==="unit" ? "unit" : "list"); window.scrollTo(0,0); return false;
  }
  if(a==="rd-back"){
    const f = RD.from;
    if(f==="unit" && S.lesson){ rdLeave(); S.mode = "course"; S.lview = "notes"; }   // back to the unit, or to the list of stories
    else rdOpen("stories", null, "list");
    window.scrollTo(0,0); return false;
  }
  if(a==="rd-en"){ RD.en = !RD.en; return false; }
  if(a==="rd-w"){ RD.w = !v || RD.w===v ? null : v; const s = STMAP[RD.id]; if(RD.w && s){ const w = rdWords(s.lines[+v.split(":")[0]])[+v.split(":")[1]]; if(w && canSay(w.key)) playAm(w.key); } render(); rdWordSeen(); return true; }
  if(a==="rd-say"){ rdStop(); playAm(STMAP[RD.id].lines[+v][0]); render(); return true; }
  if(a==="rd-all"){ rdStop(); rdPlayAll(0); return true; }
  if(a==="rd-stop"){ rdStop(); return false; }
  if(a==="rd-ans"){ const [q, j] = v.split(":").map(Number); if(RD.ans[q]==null){ RD.ans[q] = j; rdScore(); } return false; }
  if(a==="rd-again"){ RD.ans = {}; RD.record = false; rdShuffle(); return false; }
  return false;
}
