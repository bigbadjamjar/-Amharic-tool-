/* ---------- the Persian alphabet ----------
   32 letters, written right to left. Most letters join to the letter after them and change shape
   with their place in the word; seven (ا د ذ ر ز ژ و) never join to the letter after them.
   FID: one entry per letter.
     ch: the letter · name/nameRom: its name · snd: the sound, as the transcription writes it
     join: false for the seven that don't join forwards
     say: the clip that says the letter's name, when it isn't filed under the letter itself. Only و needs it:
       و is also the word "and" (va), so the clip و is that word and the letter's name is the clip واو
     ex: an example word [Persian, transcription, English]
     group: letters that share a shape (dots apart) have the same group number, for the chart and for
       picking look-alike wrong answers
   Short vowels a, e, o are not normally written; long ā, i, u are written with ا, ی, و. */
const FID = [
 {ch:"ا",name:"الف",nameRom:"alef",snd:"ā",join:false,group:1,ex:["آب","āb","water"],note:"Long ā, written آ at the start of a word. At the start of a word ا also carries a short vowel: اسم esm, او u."},
 {ch:"ب",name:"ب",nameRom:"be",snd:"b",group:2,ex:["بابا","bābā","dad"]},
 {ch:"پ",name:"پ",nameRom:"pe",snd:"p",group:2,ex:["پدر","pedar","father"]},
 {ch:"ت",name:"ت",nameRom:"te",snd:"t",group:2,ex:["تو","to","you"]},
 {ch:"ث",name:"ث",nameRom:"se",snd:"s",group:2,ex:["مثل","mesl","like, as"],note:"One of three letters for s. Mostly in words from Arabic."},
 {ch:"ج",name:"جیم",nameRom:"jim",snd:"j",group:3,ex:["جوان","javān","young"]},
 {ch:"چ",name:"چ",nameRom:"che",snd:"ch",group:3,ex:["چای","chāy","tea"]},
 {ch:"ح",name:"ح",nameRom:"he-ye jimi",snd:"h",group:3,ex:["حال","hāl","state, health"],note:"One of two letters for h (the other is ه). Mostly in words from Arabic."},
 {ch:"خ",name:"خ",nameRom:"khe",snd:"kh",group:3,ex:["خوب","khub","good"]},
 {ch:"د",name:"دال",nameRom:"dāl",snd:"d",join:false,group:4,ex:["دست","dast","hand"]},
 {ch:"ذ",name:"ذال",nameRom:"zāl",snd:"z",join:false,group:4,ex:["غذا","ghazā","food"],note:"One of four letters for z."},
 {ch:"ر",name:"ر",nameRom:"re",snd:"r",join:false,group:5,ex:["روز","ruz","day"]},
 {ch:"ز",name:"ز",nameRom:"ze",snd:"z",join:false,group:5,ex:["زن","zan","woman"]},
 {ch:"ژ",name:"ژ",nameRom:"zhe",snd:"zh",join:false,group:5,ex:["ژاپن","zhāpon","Japan"],note:"The s in “pleasure”."},
 {ch:"س",name:"سین",nameRom:"sin",snd:"s",group:6,ex:["سلام","salām","hello"]},
 {ch:"ش",name:"شین",nameRom:"shin",snd:"sh",group:6,ex:["شب","shab","night"]},
 {ch:"ص",name:"صاد",nameRom:"sād",snd:"s",group:7,ex:["صبح","sobh","morning"]},
 {ch:"ض",name:"ضاد",nameRom:"zād",snd:"z",group:7,ex:["ضعیف","za'if","weak"]},
 {ch:"ط",name:"طا",nameRom:"tā",snd:"t",group:8,ex:["طلا","talā","gold"],note:"One of two letters for t."},
 {ch:"ظ",name:"ظا",nameRom:"zā",snd:"z",group:8,ex:["ظهر","zohr","noon"]},
 {ch:"ع",name:"عین",nameRom:"eyn",snd:"'",group:9,ex:["عکس","aks","photo"],note:"A catch in the throat, like the break in “uh-oh”. At the start of a word you hardly hear it."},
 {ch:"غ",name:"غین",nameRom:"gheyn",snd:"gh",group:9,ex:["غذا","ghazā","food"],note:"Sounds the same as ق: a g made far back in the throat."},
 {ch:"ف",name:"ف",nameRom:"fe",snd:"f",group:10,ex:["فردا","fardā","tomorrow"]},
 {ch:"ق",name:"قاف",nameRom:"ghāf",snd:"gh",group:10,ex:["قند","ghand","sugar lump"]},
 {ch:"ک",name:"کاف",nameRom:"kāf",snd:"k",group:11,ex:["کتاب","ketāb","book"]},
 {ch:"گ",name:"گاف",nameRom:"gāf",snd:"g",group:11,ex:["گربه","gorbe","cat"]},
 {ch:"ل",name:"لام",nameRom:"lām",snd:"l",group:12,ex:["لطفاً","lotfan","please"]},
 {ch:"م",name:"میم",nameRom:"mim",snd:"m",group:13,ex:["مادر","mādar","mother"]},
 {ch:"ن",name:"نون",nameRom:"nun",snd:"n",group:14,ex:["نان","nān","bread"]},
 {ch:"و",say:"واو",name:"واو",nameRom:"vāv",snd:"v",join:false,group:15,ex:["وقت","vaqt","time"],note:"v as a consonant; also the long vowel u (خوب khub) and sometimes o (تو to). After خ it is often silent: خواهر khāhar."},
 {ch:"ه",name:"ه",nameRom:"he-ye do-cheshm",snd:"h",group:16,ex:["هفت","haft","seven"],note:"h, but at the end of a word usually the vowel e: خانه khāne. Its name means “two-eyed h”, from its middle shape ـهـ."},
 {ch:"ی",name:"ی",nameRom:"ye",snd:"y",group:17,ex:["یک","yek","one"],note:"y as a consonant, and the long vowel i (سیب sib). At the end of a word it has no dots: ی."}
];
FID.forEach((f,i)=>{ if(f.join===undefined) f.join=true; if(!f.say) f.say=f.ch; f.key=i; });
// What to play for a letter on its own (its name).
const letterSay = ch => { const f = FID.find(x=>x.ch===ch); return f ? f.say : ch; };

// The four shapes of a letter: on its own, at the end, in the middle, at the start of a word.
// A letter that doesn't join forwards has only two (its middle shape is its end shape).
const ZWJ = "\u200d";
const letterForms = f => f.join ? [f.ch, ZWJ+f.ch, ZWJ+f.ch+ZWJ, f.ch+ZWJ] : [f.ch, ZWJ+f.ch, ZWJ+f.ch, f.ch];
const FORM_NAMES = ["On its own","At the end","In the middle","At the start"];

// The vowel marks, written only in children's books, the Quran, poetry and dictionaries.
const MARKS = [
  {ch:"َ",name:"zebar",snd:"a",ex:["بَد","bad","bad"]},
  {ch:"ِ",name:"zir",snd:"e",ex:["دِل","del","heart"]},
  {ch:"ُ",name:"pish",snd:"o",ex:["گُل","gol","flower"]},
  {ch:"ّ",name:"tashdid",snd:"(doubled)",ex:["بچّه","bachche","child"]},
  {ch:"ْ",name:"sokun",snd:"(no vowel)",ex:["مَرْد","mard","man"]}
];

// The on-screen keyboard, in the layout of a standard Persian keyboard.
const KB_ROWS = [
  ["ض","ص","ث","ق","ف","غ","ع","ه","خ","ح","ج","چ"],
  ["ش","س","ی","ب","ل","ا","ت","ن","م","ک","گ"],
  ["ظ","ط","ز","ر","ذ","د","پ","و","ژ","آ"]
];
const KB_SND = {"آ":"ā"}; FID.forEach(f=>{ KB_SND[f.ch]=f.snd==="ā"?"ā/a":f.snd; });

// Compatibility with the shared app code: every letter is its own "row" of look-alikes (group), with one "order".
FID.forEach(f=>{ f.row=f.group; f.ord=0; });
// Typed answers: Arabic-keyboard variants count as the Persian letter (ي ی, ك ک, ة ه, أ إ ا).
const CAN = {"ي":"ی","ى":"ی","ك":"ک","ة":"ه","ۀ":"ه","أ":"ا","إ":"ا","ؤ":"و","٠":"۰","١":"۱","٢":"۲","٣":"۳","٤":"۴","٥":"۵","٦":"۶","٧":"۷","٨":"۸","٩":"۹"};
