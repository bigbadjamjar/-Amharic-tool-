// Writes docs/native-check.md: every practice sentence, with the doubtful ones first,
// so a native speaker can check them in one sitting.   node tools/native-check.mjs
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const ctx = vm.createContext({});
vm.runInContext(["course.js", "sentences.js", "dialogues.js", "stories.js", "culture.js", "spoken.js"].map(f => fs.readFileSync(path.join(root, "site/js/data", f), "utf8")).join("\n;\n") +
  ";globalThis.X={LESSONS,SENT,DIALOGUES,STORIES,CULTURE,SPOKEN};", ctx);
const { LESSONS, SENT, DIALOGUES, STORIES, CULTURE, SPOKEN } = ctx.X;
const title = n => LESSONS.find(l => l.n === n).title;
const row = s => `| ${s.l} | ${s.am} | ${s.rom} | ${s.en} | ${s.check || ""} |  |`;
const head = "| Unit | Persian | Transcription | English | Why it's flagged | OK? / correction |\n|---|---|---|---|---|---|";
const flagged = SENT.filter(s => s.check), rest = SENT.filter(s => !s.check);
let md = `# Sentences for a native speaker to check\n\n` +
  `All ${SENT.length} practice sentences in the course were written for this app and none has been checked yet. ` +
  `Please mark each one OK, or write the natural way to say it. ${flagged.length} have a specific doubt and are listed first.\n\n` +
  `## Specific doubts\n\n${head}\n${flagged.map(row).join("\n")}\n\n## Everything else, by unit\n`;
for (const l of LESSONS.filter(l => !l.review)) {
  const ss = rest.filter(s => s.l === l.n);
  if (ss.length) md += `\n### ${l.n}. ${title(l.n)}\n\n${head}\n${ss.map(row).join("\n")}\n`;
}
// Spoken forms (data/spoken.js): how each sentence and dialogue line is said in everyday speech.
{
  const sp = Object.entries(SPOKEN).filter(([w, v]) => v[0] !== w);
  const where = w => { const s = SENT.find(x => x.am === w); if (s) return `${s.l}`; const d = DIALOGUES.find(d => d.lines.some(l => l[1] === w)); const l = d.lines.find(l => l[1] === w); return `${d.l}, ${d.who[l[0]].name}`; };
  const en = w => (SENT.find(x => x.am === w) || {}).en || DIALOGUES.flatMap(d => d.lines).find(l => l[1] === w)[3];
  md += `\n## Spoken (everyday) forms\n\nThe app can show every sentence and dialogue line as it is written, as it is said in everyday Tehran speech, or both. ` +
    `These ${sp.length} spoken forms were written for the app and have not been checked. Please check that each is how people really say it, ` +
    `and that the informal spelling is one people would recognise. (The other ${Object.keys(SPOKEN).length - sp.length} are said just as they are written.)\n\n` +
    `| Unit | Written | Spoken | Transcription | English | OK? / correction |\n|---|---|---|---|---|---|\n` +
    sp.map(([w, v]) => `| ${where(w)} | ${w} | ${v[0]} | ${v[1]} | ${en(w)} |  |`).join("\n") + "\n";
}
// Dialogues: the flagged lines go with the other doubts, then each conversation in full.
const dl = DIALOGUES.flatMap(d => d.lines.map(([sp, am, rom, en, check]) => ({ d, who: d.who[sp], am, rom, en, check })));
const dflag = dl.filter(x => x.check);
const drow = x => `| ${x.who.name} (${x.who.g === "f" ? "woman" : "man"}) | ${x.am} | ${x.rom} | ${x.en} | ${x.check || ""} |  |`;
const dhead = "| Speaker | Persian | Transcription | English | Why it's flagged | OK? / correction |\n|---|---|---|---|---|---|";
md += `\n## Dialogues\n\nEach unit has a short conversation (${dl.length} lines in all). Please check that each line is natural for the speaker ` +
  `(the speaker's gender matters for “you” and the verb endings). ${dflag.length} lines have a specific doubt.\n\n### Dialogue lines with a specific doubt\n\n` +
  `| Unit | Speaker | Persian | Transcription | English | Why it's flagged | OK? / correction |\n|---|---|---|---|---|---|---|\n` +
  dflag.map(x => `| ${x.d.l} ${drow(x)}`).join("\n") + "\n";
for (const d of DIALOGUES) md += `\n### ${d.l}. ${d.title}\n\n${d.scene}\n\n${dhead}\n${dl.filter(x => x.d === d).map(drow).join("\n")}\n`;
// Reading stories: the flagged lines first, then each story in full.
const sl = STORIES.flatMap(s => s.lines.map(([am, rom, en, check]) => ({ s, am, rom, en, check })));
const sflag = sl.filter(x => x.check), shead = "| Persian | Transcription | English | Why it's flagged | OK? / correction |\n|---|---|---|---|---|---|";
const srow = x => `| ${x.am} | ${x.rom} | ${x.en} | ${x.check || ""} |  |`;
md += `\n## Reading stories\n\n${STORIES.length} short stories (${sl.length} lines). Please check each line reads naturally. ${sflag.length} lines have a specific doubt.\n\n` +
  `### Story lines with a specific doubt\n\n| Story | Persian | Transcription | English | Why it's flagged | OK? / correction |\n|---|---|---|---|---|---|\n` +
  sflag.map(x => `| ${x.s.title} ${srow(x)}`).join("\n") + "\n";
for (const s of STORIES) md += `\n### ${s.title} (${s.am}), after unit ${s.after}\n\n${s.intro}\n\n${shead}\n${sl.filter(x => x.s === s).map(srow).join("\n")}\n`;
// Culture notes: the Persian in the text and the useful phrases.
let cn = 0;
md += `\n## Culture notes\n\nThe Persian examples and phrases in the culture notes. Please check the spelling, the transcription and that the meaning given is right.\n`;
for (const c of CULTURE) {
  const ex = c.p.flatMap(p => [...p.matchAll(/\{([^|}]+)\|([^}]*)\}/g)].map(m => [m[1], m[2], "(in the text)"]));
  const rows = ex.concat(c.phrases); cn += rows.length;
  md += `\n### ${c.title}\n\n| Persian | Transcription | English | OK? / correction |\n|---|---|---|---|\n${rows.map(r => `| ${r[0]} | ${r[1]} | ${r[2]}${r[3] ? ` **(${r[3]})**` : ""} |  |`).join("\n")}\n`;
}
// Everyday drills (data/everyday.js): the words, and the patterns the app builds times, prices and dates from.
{
  const ev = vm.createContext({});
  vm.runInContext(fs.readFileSync(path.join(root, "site/js/data/everyday.js"), "utf8") + ";globalThis.EV=EV;", ev);
  const E = ev.EV, erow = (am, rom, en, why) => `| ${am} | ${rom} | ${en} | ${why || ""} |  |`;
  const ehead = "| Persian | Transcription | English | Why it's flagged | OK? / correction |\n|---|---|---|---|---|";
  md += `\n## Everyday drills: time, money and dates\n\nThe Test tab's “Everyday Persian” drills build whole phrases from these pieces ` +
    `(for example ساعت + hour + و نیم + part of the day). Please check the pieces and the patterns.\n\n### Patterns the app builds\n\n${ehead}\n` + [
      erow("ساعت نه صبح", "sā'at-e noh-e sobh", "9:00 am", "Part of the day after the hour."),
      erow("ساعت دو بعدازظهر", "sā'at-e do-ye ba'dazzohr", "2:00 pm", "بعدازظهر for 1 pm to 4 pm."),
      erow("ساعت شش عصر", "sā'at-e shesh-e asr", "6:00 pm", "عصر for 5 pm to 7 pm."),
      erow("ساعت هشت شب", "sā'at-e hasht-e shab", "8:00 pm", "شب for 8 pm onwards, and for midnight to 3 am."),
      erow("ساعت دوازده ظهر", "sā'at-e davāzdah-e zohr", "12:00 noon", ""),
      erow("ساعت سه و نیم بعدازظهر", "sā'at-e se-o nim-e ba'dazzohr", "3:30 pm", ""),
      erow("ساعت سه و ربع", "sā'at-e se-o rob'", "3:15", ""),
      erow("ساعت یک ربع به چهار", "sā'at yek rob' be chahār", "3:45", "Is ساعت natural before یک ربع به?"),
      erow("ساعت سه و ده دقیقه", "sā'at-e se-o dah daghighe", "3:10", ""),
      erow("ساعت ده دقیقه به چهار", "sā'at dah daghighe be chahār", "3:50", ""),
      erow("پنجاه هزار تومان", "panjāh hezār tomān", "50,000 tomans", "Prices are taught in tomans, as people say them, not rials."),
      erow("چای بیست هزار تومان است", "chāy bist hezār tomān ast", "Tea is 20,000 tomans", "In speech: چای بیست تومنه (dropping the thousands)."),
      erow("سیزده فروردین", "sizdah-e farvardin", "13 Farvardin", "Day then month.")
    ].join("\n") + "\n";
  const sec = (t, rows) => { md += `\n### ${t}\n\n${ehead}\n${rows.join("\n")}\n`; };
  sec("Telling the time", E.timeWords.map(w => erow(...w)).concat(E.parts.map(p => erow(p[0], p[1], p[2]))));
  sec("Money and shopping", E.shop.map(w => erow(...w)).concat(E.items.map(w => erow(w[0], w[1], w[2]))));
  sec("Dates and the calendar", E.dateWords.map(w => erow(...w)).concat(E.months.map((m, i) => erow(m[0], m[1], `month ${i + 1}`)), E.days.map(w => erow(...w)), E.holidays.map(h => erow(h[0], h[1], h[2]))));
}
fs.mkdirSync(path.join(root, "docs"), { recursive: true });
fs.writeFileSync(path.join(root, "docs/native-check.md"), md);
console.log(`docs/native-check.md: ${Object.keys(SPOKEN).length} spoken forms; ${SENT.length} sentences, ${flagged.length} flagged; ${dl.length} dialogue lines, ${dflag.length} flagged; ${sl.length} story lines, ${sflag.length} flagged; ${cn} culture phrases`);
