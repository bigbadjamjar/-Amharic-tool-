/* ---------- pronouns and reference sets ----------
   Persian has six persons. {او|u} is both “he” and “she”, and {شما|shomā} is both the plural “you”
   and the polite “you” to one person. */
const PR = [
  {am:"من",rom:"man",en:"I"},
  {am:"تو",rom:"to",en:"you (one friend)",short:"you (sg)"},
  {am:"او",rom:"u",en:"he, she",short:"he/she"},
  {am:"ما",rom:"mā",en:"we"},
  {am:"شما",rom:"shomā",en:"you (plural, or polite)",short:"you (pl)"},
  {am:"آنها",rom:"ānhā",en:"they"}
];
const POLITE = [
  {am:"ایشان",rom:"ishān",en:"he / she (respect)"},
  {am:"این",rom:"in",en:"this; he, she (pointing)"}
];
const NP = PR.length;   // number of persons in every table
const subj = i => PR[i].short || PR[i].en;
const E1 = w => Array(NP).fill(w);
const BE = ["am","are","is","are","are","are"];
const WAS = ["was","were","was","were","were","were"];

/* A table either lists its six forms (am, rom, en), or says gen:[verb, tense] and is filled in from
   the verb engine (engine.js) once it has loaded, so the forms always match the Verbs tab.
   pre: words put in front of every form (باید “must”). */
const T = {
  be:{title:"To be: the short endings",ex:"shown on خوب (khub), fine",full:true,
    am:["خوبم","خوبی","خوب است","خوبیم","خوبید","خوبند"],
    rom:["khubam","khubi","khub ast","khubim","khubid","khuband"],
    en:["I am fine","you are fine","he/she is fine","we are fine","you are fine","they are fine"]},
  hast:{title:"هستم hastam, I am",ex:"the full verb “to be”",
    am:["هستم","هستی","هست","هستیم","هستید","هستند"],
    rom:["hastam","hasti","hast","hastim","hastid","hastand"],en:BE},
  nist:{title:"نیستم nistam, I am not",ex:"negative of “to be”",
    am:["نیستم","نیستی","نیست","نیستیم","نیستید","نیستند"],
    rom:["nistam","nisti","nist","nistim","nistid","nistand"],en:BE.map(x=>x+" not")},
  was:{title:"بودم budam, I was",ex:"past of “to be”",
    am:["بودم","بودی","بود","بودیم","بودید","بودند"],
    rom:["budam","budi","bud","budim","budid","budand"],en:WAS},
  have:{title:"دارم dāram, I have",ex:"no می‌ on this verb",
    am:["دارم","داری","دارد","داریم","دارید","دارند"],
    rom:["dāram","dāri","dārad","dārim","dārid","dārand"],en:["have","have","has","have","have","have"]},
  nothave:{title:"ندارم nadāram, I don't have",ex:"negative of “to have”",
    am:["ندارم","نداری","ندارد","نداریم","ندارید","ندارند"],
    rom:["nadāram","nadāri","nadārad","nadārim","nadārid","nadārand"],en:["do not have","do not have","does not have","do not have","do not have","do not have"]},
  poss:{title:"My, your, his…",ex:"shown on کتاب (ketāb), book",full:true,
    am:["کتابم","کتابت","کتابش","کتابمان","کتابتان","کتابشان"],
    rom:["ketābam","ketābat","ketābash","ketābemān","ketābetān","ketābeshān"],
    en:["my book","your book","his/her book","our book","your book (pl)","their book"]},
  possV:{title:"After a vowel",ex:"shown on خانه (khāne), house",full:true,
    am:["خانه‌ام","خانه‌ات","خانه‌اش","خانه‌مان","خانه‌تان","خانه‌شان"],
    rom:["khāne-am","khāne-at","khāne-ash","khāne-mān","khāne-tān","khāne-shān"],
    en:["my house","your house","his/her house","our house","your house (pl)","their house"]},
  ezafe:{title:"کتاب من ketāb-e man, my book",ex:"the ezāfe with a pronoun",full:true,
    am:["کتاب من","کتاب تو","کتاب او","کتاب ما","کتاب شما","کتاب آنها"],
    rom:["ketāb-e man","ketāb-e to","ketāb-e u","ketāb-e mā","ketāb-e shomā","ketāb-e ānhā"],
    en:["my book","your book","his/her book","our book","your book (pl)","their book"]},
  want:{title:"می‌خواهم mikhāham, I want",ex:"present of خواستن",gen:["خواستن","pres"]},
  presRaftan:{title:"می‌روم miravam, I go",ex:"present of رفتن",gen:["رفتن","pres"]},
  presKhordan:{title:"می‌خورم mikhoram, I eat",ex:"present of خوردن",gen:["خوردن","pres"]},
  pastRaftan:{title:"رفتم raftam, I went",ex:"past of رفتن",gen:["رفتن","past"]},
  pastDidan:{title:"دیدم didam, I saw",ex:"past of دیدن",gen:["دیدن","past"]},
  cmdRaftan:{title:"برو boro, go!",ex:"commands and “let…”",gen:["رفتن","cmd"]},
  subjRaftan:{title:"بروم beravam, (that) I go",ex:"the subjunctive",gen:["رفتن","subj"]},
  must:{title:"باید بروم bāyad beravam, I must go",ex:"باید + subjunctive",gen:["رفتن","subj"],pre:["باید","bāyad"],full:true,
    en:["I must go","you must go","he/she must go","we must go","you must go","they must go"]},
  can:{title:"می‌توانم mitavānam, I can",ex:"present of توانستن",gen:["توانستن","pres"]},
  progRaftan:{title:"دارم می‌روم dāram miravam, I'm going",ex:"right now",gen:["رفتن","prog"]},
  impfRaftan:{title:"می‌رفتم miraftam, I used to go",ex:"past continuous",gen:["رفتن","impf"]},
  perfRaftan:{title:"رفته‌ام rafte-am, I have gone",ex:"present perfect",gen:["رفتن","perf"]}
};

/* Parts of a verb, shown in the Verbs tab and in some notes. */
const PL = ["Infinitive","Past stem","Present stem","Past participle"];
const PARTS = {};
