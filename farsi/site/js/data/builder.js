/* ---------- sentence builder: words for the made-up sentences ----------
   The builder makes short sentences of the shape  [who] [when] [what] [verb]
   (Persian puts the verb last, like Amharic) and asks the learner to build them one word at a time.
   The verb is conjugated by the engine (engine.js); everything else comes from here.
   None of these sentences have been checked by a native speaker yet.

   BVERBS: [verb (its transcription in verbs.js), English base, -s form, past, object set or ""]
   The English is only used to write the prompt, e.g. "She did not drink tea yesterday". */
const BVERBS = [
  ["khordan","eat","eats","ate","food"],
  ["nushidan","drink","drinks","drank","drink"],
  ["kharidan","buy","buys","bought","buy"],
  ["forukhtan","sell","sells","sold","sell"],
  ["khāndan","read","reads","read","read"],
  ["neveshtan","write","writes","wrote","write"],
  ["didan","see","sees","saw","see"],
  ["raftan","go","goes","went",""],
  ["āmadan","come","comes","came",""],
  ["kār kardan","work","works","worked",""],
  ["khābidan","sleep","sleeps","slept",""],
  ["bidār shodan","wake up","wakes up","woke up",""],
  ["bargashtan","come back","comes back","came back",""],
  ["residan","arrive","arrives","arrived",""]
];
// [Persian, transcription, English as it goes after the verb]. Objects take را rā when definite;
// these are all indefinite, so they don't.
const BOBJ = {
  food:[["نان","nān","bread"],["برنج","berenj","rice"],["گوشت","gusht","meat"],["میوه","mive","fruit"]],
  drink:[["چای","chāy","tea"],["قهوه","ghahve","coffee"],["آب","āb","water"],["شیر","shir","milk"]],
  buy:[["نان","nān","bread"],["میوه","mive","fruit"],["ماشین","māshin","a car"],["کتاب","ketāb","a book"]],
  sell:[["ماشین","māshin","a car"],["فرش","farsh","a carpet"],["خانه","khāne","a house"]],
  read:[["کتاب","ketāb","a book"],["روزنامه","ruznāme","a newspaper"],["نامه","nāme","a letter"]],
  write:[["نامه","nāme","a letter"],["کتاب","ketāb","a book"]],
  see:[["فیلم","film","a film"],["دوست","dust","a friend"]]
};
// time words: [Persian, transcription, English, which tenses it goes with]
const BTIME = [
  ["دیروز","diruz","yesterday","past pastNeg"],
  ["امروز","emruz","today","past pastNeg"],
  ["فردا","fardā","tomorrow","pres presNeg"],
  ["همیشه","hamishe","always","pres"]
];
// extra wrong answers for the "what" and "when" slots, so there are always enough to choose from
const BWHEN_MORE = [["الان","alān","now"],["شب","shab","at night"],["صبح","sobh","in the morning"]];
