/* ---------- spoken and written Persian ----------
   Everyday Persian is said quite differently from how it is written: می‌روم miravam "I go" is said
   می‌رم miram, خانه khāne "house" is خونه khune. The switch on the Sentences and Dialogue tabs (and in
   the sentence and listening tests) picks what the course sentences and dialogues show:
     spoken   only the spoken form
     written  only the written form
     both     the spoken form, with the written form under it (the default)
   The setting is saved in each profile.

   Tests, the sentence builder, listening and the dialogue's "take a part" use one form, so they follow
   the switch too: the spoken form for Spoken and Both, the written form for Written.
   To keep that simple, each sentence (SENT) and dialogue line keeps both forms, and the form in use is
   copied into the usual places (x.am / x.rom, line[1] / line[2]) whenever the switch changes:
     sentence  x.wam, x.wrom  written    x.sam, x.srom  spoken
     line      line.w = [Persian, transcription] written,   line.s = the same, spoken
   Progress (review boxes) is always kept under the written form, so switching loses nothing.
   Spoken forms are in data/spoken.js. Needs the data files; uses app.js helpers (esc, A, S) at call time. */

const REGS = [["spoken","Spoken"],["both","Both"],["written","Written"]];
let REG = "both";

(function regInit(){
  const sp = am => (typeof SPOKEN!=="undefined" && SPOKEN[am]) || null;
  SENT.forEach(x=>{ const s = sp(x.am); x.wam = x.am; x.wrom = x.rom; x.sam = s ? s[0] : x.am; x.srom = s ? s[1] : x.rom; });
  DIALOGUES.forEach(d=>d.lines.forEach(l=>{ const s = sp(l[1]); l.w = [l[1], l[2]]; l.s = s ? [s[0], s[1]] : [l[1], l[2]]; }));
})();

// Which form the tests use: spoken unless the switch says Written.
const regSpoken = () => REG!=="written";
function regSet(r){
  REG = REGS.some(x=>x[0]===r) ? r : "both";
  const s = regSpoken();
  SENT.forEach(x=>{ x.am = s ? x.sam : x.wam; x.rom = s ? x.srom : x.wrom; });
  DIALOGUES.forEach(d=>d.lines.forEach(l=>{ const f = s ? l.s : l.w; l[1] = f[0]; l[2] = f[1]; }));
  // lists built from the sentences are made again with the new forms
  if(typeof B_ANY!=="undefined") B_ANY = null;
  if(typeof DG!=="undefined" && DG){ DG.opts = null; DG.built = []; }
}
// The written form of a sentence (for progress keys): works for a SENT item or for plain Persian text.
const regW = x => typeof x==="string" ? x : (x.wam || x.am);

// The switch itself
const regBar = () => `<div class="regbar"><span class="count">Show</span>${mini("reg",REGS,REG)}</div>`;

// For tests, which use one form: Spoken or Written. (Both counts as Spoken, and picking Spoken keeps Both.)
const regTestMini = () => mini("reg", [[REG==="both"?"both":"spoken","Spoken"],["written","Written"]], regSpoken() ? (REG==="both"?"both":"spoken") : "written");

// One sentence or line as it should be shown: the spoken and/or written form, each with its transcription.
// sp, w: [Persian, transcription]. one(form, written): how to draw one form (default: Persian, then transcription).
function regLines(sp, w, one){
  one = one || regOne;
  if(REG==="written") return one(w, true);
  if(REG==="spoken" || sayKey(sp[0])===sayKey(w[0])) return one(sp, false);
  return one(sp, false) + `<span class="wr"><span class="wtag">Written</span>${one(w, true)}</span>`;
}
const regOne = f => `<span class="am">${esc(f[0])}</span>${f[1]?`<span class="rom">${esc(f[1])}</span>`:""}`;
// The form that is shown first (for its word-by-word line)
const regMain = (sp, w) => REG==="written" ? w : sp;
