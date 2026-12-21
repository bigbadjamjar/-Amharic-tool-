/* ---------- everyday Persian: telling the time, prices, dates ----------
   Words and set phrases for the "Everyday" drills on the Test tab (js/drills.js).
   Every Persian string is written out in full here so that tools/make_audio.py finds it
   and makes a clip for it. Longer phrases (a time, a price, a date) are played as a chain
   of these pieces, so each piece needs its own clip. */
const EV = {
  // Parts of the day: [Persian, transcription, English, from hour, to hour]
  parts: [
    ["شب", "shab", "at night", 0, 3],
    ["صبح", "sobh", "in the morning", 4, 11],
    ["ظهر", "zohr", "at noon", 12, 12],
    ["بعدازظهر", "ba'dazzohr", "in the afternoon", 13, 16],
    ["عصر", "asr", "in the late afternoon", 17, 19],
    ["شب", "shab", "in the evening", 20, 23]
  ],
  hourWord: ["ساعت", "sā'at"],
  quarterPast: ["و ربع", "-o rob'"],
  halfPast: ["و نیم", "-o nim"],
  quarterTo: ["یک ربع به", "yek rob' be"],
  and: ["و", "-o"],
  minute: ["دقیقه", "daghighe"],
  to: ["به", "be"],
  timeWords: [
    ["ساعت چند است؟", "sā'at chand ast?", "What time is it?"],
    ["ساعت", "sā'at", "hour; o'clock; a clock or watch"],
    ["دقیقه", "daghighe", "minute"],
    ["و نیم", "-o nim", "half past"],
    ["و ربع", "-o rob'", "quarter past"],
    ["یک ربع به", "yek rob' be", "quarter to"],
    ["ساعت چند؟", "sā'at-e chand?", "At what time?"],
    ["دقیقاً", "daghighan", "exactly"],
    ["حدوداً", "hododan", "about, roughly"]
  ],

  // Things to buy, with a price range in tomans (examples only: prices in Iran change very quickly)
  items: [
    ["یک چای", "yek chāy", "a tea", 20000, 60000],
    ["یک قهوه", "yek ghahve", "a coffee", 60000, 180000],
    ["یک نان سنگک", "yek nān-e sangak", "a sangak flatbread", 10000, 30000],
    ["یک بطری آب", "yek botri āb", "a bottle of water", 10000, 30000],
    ["یک کیلو سیب", "yek kilu sib", "a kilo of apples", 60000, 150000],
    ["یک کیلو گوجه", "yek kilu gowje", "a kilo of tomatoes", 40000, 120000],
    ["یک ساندویچ", "yek sāndevich", "a sandwich", 150000, 400000],
    ["یک بلیط مترو", "yek belit-e metro", "a metro ticket", 5000, 20000],
    ["یک کتاب", "yek ketāb", "a book", 200000, 900000],
    ["یک جفت کفش", "yek joft kafsh", "a pair of shoes", 1500000, 6000000]
  ],
  toman: ["تومان", "tomān"],
  // number words that prices, times and dates are built from (each needs its own clip)
  numberPieces: ["یک", "دو", "سه", "چهار", "پنج", "شش", "هفت", "هشت", "نه", "ده", "یازده", "دوازده", "سیزده", "چهارده", "پانزده",
    "شانزده", "هفده", "هجده", "نوزده", "بیست", "سی", "چهل", "پنجاه", "شصت", "هفتاد", "هشتاد", "نود", "صد", "دویست", "سیصد",
    "چهارصد", "پانصد", "ششصد", "هفتصد", "هشتصد", "نهصد", "هزار", "میلیون", "و"],
  shop: [
    ["چند است؟", "chand ast?", "How much is it?"],
    ["این چند است؟", "in chand ast?", "How much is this one?"],
    ["قیمتش چند است؟", "gheymatash chand ast?", "What's the price?"],
    ["گران است", "gerān ast", "It's expensive"],
    ["ارزان است", "arzān ast", "It's cheap"],
    ["تخفیف بدهید", "takhfif bedahid", "Give me a discount"],
    ["آخرش چند؟", "ākharash chand?", "What's your final price?"],
    ["کارت‌خوان دارید؟", "kārtkhān dārid?", "Do you take cards?"],
    ["بقیه‌ی پول", "baghiye-ye pul", "the change"],
    ["باشد، می‌خرم", "bāshad, mikharam", "OK, I'll buy it"],
    ["نه، ممنون", "na, mamnun", "No, thank you"],
    ["صورت‌حساب", "surathesāb", "the bill"]
  ],

  // The 12 months of the Persian (solar) calendar, in order
  months: [
    ["فروردین", "farvardin"], ["اردیبهشت", "ordibehesht"], ["خرداد", "khordād"], ["تیر", "tir"], ["مرداد", "mordād"], ["شهریور", "shahrivar"],
    ["مهر", "mehr"], ["آبان", "ābān"], ["آذر", "āzar"], ["دی", "dey"], ["بهمن", "bahman"], ["اسفند", "esfand"]
  ],
  // Days of the week, Sunday first (the same order as JavaScript's getDay()). The Persian week starts on Saturday.
  days: [
    ["یکشنبه", "yekshanbe", "Sunday"], ["دوشنبه", "doshanbe", "Monday"], ["سه‌شنبه", "seshanbe", "Tuesday"], ["چهارشنبه", "chahārshanbe", "Wednesday"],
    ["پنجشنبه", "panjshanbe", "Thursday"], ["جمعه", "jom'e", "Friday"], ["شنبه", "shanbe", "Saturday"]
  ],
  dateWords: [
    ["امروز چندم است؟", "emruz chandom ast?", "What's the date today?"],
    ["امروز چه روزی است؟", "emruz che ruzi ast?", "What day is it today?"],
    ["روز", "ruz", "day"],
    ["هفته", "hafte", "week"],
    ["ماه", "māh", "month; moon"],
    ["سال", "sāl", "year"],
    ["تاریخ", "tārikh", "date; history"],
    ["تولد", "tavallod", "birthday"],
    ["عید", "eyd", "holiday, festival"]
  ],
  // Fixed holidays: [Persian, transcription, English, month, day]
  holidays: [
    ["نوروز", "nowruz", "Nowruz (Persian New Year)", 1, 1],
    ["سیزده‌به‌در", "sizdah-be-dar", "Sizdah Bedar (picnic day, the end of Nowruz)", 1, 13],
    ["اول مهر", "avval-e mehr", "First day of school", 7, 1],
    ["شب یلدا", "shab-e yaldā", "Yalda (the longest night)", 9, 30]
  ]
};
