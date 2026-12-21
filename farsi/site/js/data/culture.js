/* ---------- culture notes ----------
   Notes on Iran, its people and everyday life, shown in the Culture tab (js/iran.js, which also
   sorts them into groups). units: the course units a note goes with (may be empty). facts: optional
   [label, value] pairs shown as a small table.
   p: paragraphs. {Persian|transcription} marks a Persian example, as in the course notes.
   phrases: [Persian, transcription, English, note?]. A note marks one a native speaker should look at.
   Written for this app. The audio run reads every Persian string in this file. */
const CULTURE = [
{"id":"country","units":[2],"icon":"🗺️","title":"Iran at a glance","intro":"A big, old, mountainous country with about 90 million people.",
 "facts":[["Capital","Tehran, تهران"],["People","about 90 million"],["Language","Persian (Farsi), plus Azerbaijani, Kurdish, Gilaki, Luri, Baluchi, Arabic and more"],["Currency","the rial; prices are said in tomans (10 rials)"],["Weekend","Friday (and often Thursday afternoon)"]],
 "p":[
  "Iran is about seven times the size of the UK. Most of the middle is high desert, ringed by mountains: the Alborz in the north, between Tehran and the green Caspian coast, and the Zagros in the west. Summers are hot and dry, and winters in Tehran can be snowy.",
  "Persian is called {فارسی|fārsi} in Persian, so English speakers say both Persian and Farsi. It is also spoken in Afghanistan (as Dari) and Tajikistan (as Tajik, written in Cyrillic). About half of Iranians grow up with another language at home as well.",
  "Iranians call their country {ایران|irān} and themselves {ایرانی|irāni}. Many don't like being called Arabs: Persian is an Indo-European language, a distant cousin of English, though it borrowed many words and its script from Arabic."],
 "phrases":[
  ["ایران","irān","Iran"],
  ["ایرانی","irāni","Iranian"],
  ["فارسی","fārsi","Persian (the language)"],
  ["زبان مادری","zabān-e mādari","mother tongue"]]},

{"id":"cities","units":[6,18],"icon":"🏙️","title":"Cities worth knowing","intro":"Tehran, Isfahan, Shiraz, Tabriz, Mashhad, Yazd.",
 "p":[
  "{تهران|tehrān} is the capital, a huge, busy city at the foot of the Alborz mountains. Rich north Tehran is higher and cooler than the south. {اصفهان|esfahān} has the great Naghsh-e Jahan square and old bridges over the river; people say {اصفهان نصف جهان|esfahān nesf-e jahān} “Isfahan is half the world”.",
  "{شیراز|shirāz} is the city of poets, gardens and roses, near the ruins of Persepolis, {تخت جمشید|takht-e jamshid}. {تبریز|tabriz} in the north-west has one of the oldest covered bazaars in the world; its people speak Azerbaijani Turkish. {مشهد|mashhad} in the north-east is the holiest city in Iran, and {یزد|yazd} is a desert city of mud-brick houses and wind towers."],
 "phrases":[
  ["اصفهان نصف جهان","esfahān nesf-e jahān","Isfahan is half the world"],
  ["کجا را دیده‌ای؟","kojā rā dide-i?","where have you been? (what places have you seen?)"],
  ["شهر قشنگی است","shahr-e ghashangi ast","it's a beautiful city"]]},

{"id":"history","units":[],"icon":"🏛️","title":"A very long history","intro":"From Cyrus the Great to the Islamic Republic.",
 "p":[
  "Iranians are proud of a history that goes back thousands of years. Cyrus the Great, {کوروش|kurosh}, founded the Persian Empire in the 6th century BC; Darius built Persepolis. Alexander the Great burned it, and later empires came and went: the Parthians, the Sasanians, then the Arab conquest in the 7th century, which brought Islam.",
  "Persian survived, and in the 10th and 11th centuries the poet Ferdowsi wrote the {شاهنامه|shāhnāme}, the Book of Kings, a long poem of old legends that is still loved today. The Safavids made Shia Islam the state religion around 1500. The 1979 revolution ended the monarchy and made Iran an Islamic Republic.",
  "Politics is a sensitive subject. With people you don't know well, it's kinder to ask about food, family, travel and poetry, and let them bring politics up if they want to."],
 "phrases":[
  ["تاریخ","tārikh","history; date"],
  ["قدیمی","ghadimi","old (of things)"],
  ["خیلی جالب است","kheyli jāleb ast","it's very interesting"]]},

{"id":"language","units":[1,2],"icon":"✍️","title":"Written and spoken Persian","intro":"Why people don't talk the way books are written.",
 "p":[
  "Persian has a written style, used in books, the news and this course, and a spoken style, used by everyone at home and in the street. The grammar is the same, but many common words are shortened: {است|ast} “is” becomes {ـه|-e}, {می‌روم|miravam} “I go” becomes {می‌رم|miram}, and {نان|nān} “bread” becomes {نون|nun}.",
  "The course teaches the written forms, because they are what you read, and they are always understood. The notes show the spoken forms as you go. Listen to Iranians and you'll soon hear the pattern: a long ā before n often turns into u, and endings get clipped.",
  "Persian uses the Arabic script, with four extra letters (پ چ ژ گ). It is written right to left, but numbers are written left to right."],
 "phrases":[
  ["خوبی؟","khubi?","how are you? (spoken, to a friend)"],
  ["چه خبر؟","che khabar?","what's new?"],
  ["هیچی","hichi","nothing much"]]},

{"id":"nowruz","units":[13],"icon":"🌱","title":"Nowruz, the Persian New Year","intro":"The biggest festival of the year, at the first moment of spring.",
 "p":[
  "{نوروز|nowruz} “new day” is the New Year, at the spring equinox, about 21 March. It is older than Islam and is celebrated by Iranians of every faith, and in Afghanistan, Central Asia and among Kurds too. Schools and many offices close for about two weeks.",
  "Before it comes spring cleaning, {خانه‌تکانی|khāne-tekāni} “shaking the house”, and on the last Tuesday evening, people jump over bonfires at {چهارشنبه‌سوری|chahārshanbe-suri}. Families set out a {هفت‌سین|haft-sin}: seven things whose names start with the letter س, like {سبزه|sabze} sprouted wheat, {سیب|sib} an apple and {سکه|sekke} a coin.",
  "During Nowruz everyone visits relatives, starting with the oldest, and children get money as presents, {عیدی|eydi}. On the 13th day, {سیزده‌به‌در|sizdah-be-dar}, families go out for a picnic and throw the sabze into running water."],
 "phrases":[
  ["نوروز مبارک!","nowruz mobārak!","happy Nowruz!"],
  ["عید شما مبارک!","eyd-e shomā mobārak!","happy holiday to you!"],
  ["سال نو مبارک!","sāl-e no mobārak!","happy new year!"],
  ["صد سال به این سال‌ها!","sad sāl be in sālhā!","may you have a hundred more years like this!"]]},

{"id":"yalda","units":[17],"icon":"🍉","title":"Yalda and other days","intro":"The longest night, Muharram and Ramadan.",
 "p":[
  "{شب یلدا|shab-e yaldā} is the longest night of the year, around 21 December. Families stay up late together at the grandparents' house, eating watermelon and pomegranates and reading the poems of Hafez.",
  "The Islamic calendar moves about eleven days earlier each year. In the month of Muharram, on {عاشورا|āshurā}, Shia Muslims mourn the death of Imam Hossein; it is a solemn day, not a party. In the fasting month of Ramadan, {ماه رمضان|māh-e ramazān}, it is polite not to eat or drink in public during the day.",
  "Christian Armenians and Assyrians, Zoroastrians and Jews also live in Iran and keep their own festivals."],
 "phrases":[
  ["یلدا مبارک!","yaldā mobārak!","happy Yalda!"],
  ["تسلیت می‌گویم","tasliyat miguyam","my condolences"],
  ["قبول باشد","ghabul bāshad","may (your prayer or fast) be accepted"]]},

{"id":"calendar","units":[9],"icon":"📅","title":"The Persian calendar","intro":"A solar year that starts in spring, and a week that starts on Saturday.",
 "p":[
  "Iran uses its own solar calendar. The year starts at Nowruz, and the months have Persian names, many from old Zoroastrian gods: {فروردین|farvardin}, {اردیبهشت|ordibehesht}, {خرداد|khordād}… The first six months have 31 days, the next five have 30, and the last, {اسفند|esfand}, has 29 or 30. The years are counted from 622 AD, so 2026 is mostly 1405.",
  "The week starts on Saturday, {شنبه|shanbe}, and the days are counted from it: {یکشنبه|yekshanbe} “one-Saturday” is Sunday, {دوشنبه|doshanbe} Monday, and so on to {پنجشنبه|panjshanbe} Thursday. Friday, {جمعه|jom'e}, is the weekend.",
  "Dates are said day first, with the ezafe: {بیست و پنج اسفند|bist-o panj-e esfand}. Religious holidays follow the Islamic moon calendar, and official papers sometimes give the Western date too."],
 "phrases":[
  ["امروز چندم است؟","emruz chandom ast?","what's the date today?"],
  ["امسال","emsāl","this year"],
  ["پارسال","pārsāl","last year"],
  ["سال دیگر","sāl-e digar","next year"]]},

{"id":"time","units":[8],"icon":"🕰️","title":"Time, and being on time","intro":"Clocks, the working day, and the long lunch.",
 "p":[
  "Telling the time in Persian is straightforward: {ساعت|sā'at} and a number, with {و نیم|-o nim} for half past and {و ربع|-o rob'} for quarter past. Offices often start early, around 7 or 8, and many close in the early afternoon.",
  "Lunch, {ناهار|nāhār}, is the big meal, often at 1 or 2, and dinner, {شام|shām}, can be late, at 9 or 10. Visitors usually arrive a little after the time they were given; being exactly on time for dinner at someone's home can catch your hosts still cooking."],
 "phrases":[
  ["ساعت چند است؟","sā'at chand ast?","what time is it?"],
  ["دیر کردم، ببخشید","dir kardam, bebakhshid","sorry I'm late"],
  ["عجله نکن","ajale nakon","don't hurry, take your time"]]},

{"id":"food","units":[7],"icon":"🍚","title":"Persian food","intro":"Rice, stews, herbs and the crispy bottom of the pot.",
 "p":[
  "Persian food is built around rice, {برنج|berenj}, cooked so that each grain is separate, often with saffron on top. The crispy layer at the bottom of the pot, {ته‌دیگ|tahdig}, is the best part, and people compete for it.",
  "Rice comes with a stew, {خورش|khoresh}: {قورمه‌سبزی|ghorme-sabzi} with herbs, kidney beans and dried lime, or {فسنجان|fesenjān} with walnuts and pomegranate. Or with kebab, {کباب|kabāb}, grilled with tomatoes. Fresh herbs, {سبزی|sabzi}, yoghurt and flatbread are on almost every table.",
  "Before eating, a host says {بفرمایید|befarmāyid} “please, go ahead”. Afterwards you thank the cook with {دستتان درد نکند|dastetān dard nakonad} “may your hands not hurt”, and they answer {نوش جان|nush-e jān} “enjoy it”."],
 "phrases":[
  ["خیلی خوشمزه است!","kheyli khoshmaze ast!","it's really delicious!"],
  ["دستتان درد نکند","dastetān dard nakonad","thank you (for the food, the work)"],
  ["نوش جان","nush-e jān","enjoy it, you're welcome"],
  ["سیر شدم","sir shodam","I'm full"]]},

{"id":"tea","units":[7],"icon":"🍵","title":"Tea","intro":"Black tea, all day, with a sugar lump between the teeth.",
 "p":[
  "Iranians drink black tea, {چای|chāy}, all day long, strong and in small glasses so you can see the colour. It's brewed in a teapot on top of a kettle or samovar, {سماور|samāvar}, and offered to every guest the moment they sit down.",
  "Many people don't put sugar in the glass: they hold a sugar lump, {قند|ghand}, in their teeth and drink the tea through it, or eat a date or some {نبات|nabāt}, saffron rock sugar. Tea houses, {چای‌خانه|chāykhāne}, often serve a water pipe, {قلیان|ghalyān}, as well."],
 "phrases":[
  ["چای می‌خورید؟","chāy mikhorid?","would you like some tea?"],
  ["یک چای دیگر","yek chāy-e digar","another tea"],
  ["کم‌رنگ، لطفاً","kamrang, lotfan","weak, please"],
  ["پررنگ","porrang","strong"]]},

{"id":"market","units":[11],"icon":"🛍️","title":"The bazaar and money","intro":"Covered bazaars, bargaining, and tomans versus rials.",
 "p":[
  "Every old Iranian city has a covered bazaar, {بازار|bāzār}, a maze of vaulted lanes with a street for each trade: carpets, spices, copper, gold. Prices for food are usually fixed, but for carpets and crafts people bargain politely and slowly, often over tea.",
  "Money is confusing at first. The official currency is the rial, {ریال|riyāl}, but people say prices in tomans, {تومان|tomān}: one toman is ten rials, so a price tag of 500,000 rials is said as fifty thousand tomans. A plan to take four zeros off the currency has been passed, but for now people still count in tomans, and often drop the thousand: {پنجاه تومان|panjāh tomān} can mean 50,000 tomans.",
  "Foreign bank cards don't work in Iran, so visitors carry cash or a local card. Locals pay for almost everything by bank card, {کارت|kārt}."],
 "phrases":[
  ["چند است؟","chand ast?","how much is it?"],
  ["تومان یا ریال؟","tomān yā riyāl?","tomans or rials?"],
  ["گران است","gerān ast","it's expensive"],
  ["تخفیف بدهید","takhfif bedahid","give me a discount"]]},

{"id":"guest","units":[16],"icon":"🏠","title":"Being a guest","intro":"Shoes off, fruit on the table, and the best of everything for you.",
 "p":[
  "Hospitality is a point of honour. A guest is given the best seat, tea straight away, then a bowl of fruit, nuts and sweets, and often a big meal. Take your shoes off at the door, and bring a small present: flowers, sweets, {شیرینی|shirini}, or fruit.",
  "Your hosts will keep offering more food. It's polite to accept a second helping, and to leave a little on the plate at the end, to show you were given plenty. When you leave, they may walk you to the door, or even to the street."],
 "phrases":[
  ["مزاحم نمی‌شوم","mozāhem nemishavam","I won't trouble you (I'd better not stay)"],
  ["قدم رنجه فرمودید","ghadam ranje farmudid","thank you for coming (very polite)","Very formal; check how often it's used."],
  ["خیلی زحمت کشیدید","kheyli zahmat keshidid","you went to so much trouble"]]},

{"id":"taarof","units":[11,16],"icon":"🙇","title":"Taarof","intro":"The art of polite refusal, and how to tell what people really mean.",
 "p":[
  "{تعارف|ta'ārof} is the Iranian etiquette of politeness: offering and refusing, praising the other person and making yourself small. A host offers food; the guest refuses; the host insists; the guest accepts. A shopkeeper says {قابل ندارد|ghābel nadārad} “it's not worthy of you”, as if the goods were free, but expects to be paid.",
  "Two people at a door can spend a minute saying {بفرمایید|befarmāyid} “after you”. It isn't fake: it's a way of showing respect. The skill is knowing when an offer is real. If it's offered three times, it usually is.",
  "Iranians know foreigners find it hard, and will often say {تعارف نکن|ta'ārof nakon} “don't be polite, really”. You can say {تعارف نمی‌کنم|ta'ārof nemikonam} “I'm not just being polite” when you mean it."],
 "phrases":[
  ["تعارف نکنید","ta'ārof nakonid","don't stand on ceremony (help yourself)"],
  ["قابل ندارد","ghābel nadārad","it's nothing (it's not worthy of you)"],
  ["اختیار دارید","ekhtiyār dārid","not at all, you're too kind (reply to praise)"],
  ["شما لطف دارید","shomā lotf dārid","you're very kind"]]},

{"id":"greet","units":[1],"icon":"🤝","title":"Greetings","intro":"Salam, handshakes, and greeting the oldest first.",
 "p":[
  "{سلام|salām} works for everyone, at any time. People then ask about your health, {حال شما چطور است؟|hāl-e shomā chetor ast?}, and often about your family. The younger person, or the one arriving, says salām first.",
  "Men shake hands with men, and friends kiss on the cheeks, two or three times. Between men and women, wait to see if the other person offers their hand; some religious people don't shake hands with the other sex, and putting your right hand on your heart is a warm greeting instead.",
  "To someone who is working, say {خسته نباشید|khaste nabāshid} “may you not be tired”, the most Iranian of greetings. They answer {سلامت باشید|salāmat bāshid} “may you be healthy”."],
 "phrases":[
  ["سلام علیکم","salām aleykom","hello (more formal, also religious)"],
  ["خسته نباشید","khaste nabāshid","greeting to someone working"],
  ["سلامت باشید","salāmat bāshid","the reply"],
  ["به خانواده سلام برسانید","be khānevāde salām beresānid","say hello to your family"]]},

{"id":"family","units":[3,4],"icon":"👨‍👩‍👧","title":"Family","intro":"Four kinds of uncle, and why parents come first.",
 "p":[
  "Family is at the centre of life. Grown-up children often live with their parents until they marry, and look after them when they are old. Weekends and holidays mean big family gatherings.",
  "Persian has a different word for each uncle and aunt: {عمو|amu} your father's brother, {دایی|dāyi} your mother's brother, {عمه|amme} your father's sister, {خاله|khāle} your mother's sister. Cousins are named after them: {دخترخاله|dokhtar-khāle} is your mother's sister's daughter.",
  "Older people are spoken to with {شما|shomā}, and often called {خاله|khāle} “auntie” or {عمو|amu} “uncle” even by children who aren't related. Meeting a partner's parents for the first time is a big moment: dress smartly, bring flowers or sweets, and be ready for lots of questions and lots of food."],
 "phrases":[
  ["خانواده‌ی شما چطورند؟","khānevāde-ye shomā chetorand?","how is your family?"],
  ["مادرتان را خیلی دوست دارم","mādaretān rā kheyli dust dāram","I really like your mother"],
  ["خدا حفظشان کند","khodā hefzeshān konad","God keep them"]]},

{"id":"names","units":[2],"icon":"🪪","title":"Names and titles","intro":"Agha, Khanom, and names from poetry.",
 "p":[
  "Iranians have a first name and a family name. To be polite, use {آقای|āghā-ye} “Mr” or {خانم|khānom} “Mrs, Ms” with the family name: {آقای کریمی|āghā-ye karimi}. Friends use first names, and {جان|jān} “dear” after a name is warm: {علی جان|ali jān}.",
  "Many names come from the Shahnameh and old Persia ({رستم|rostam}, {کوروش|kurosh}, {شیرین|shirin}), from nature ({نسترن|nastaran} wild rose, {ستاره|setāre} star), or from Islam ({محمد|mohammad}, {علی|ali}, {فاطمه|fāteme}, {زهرا|zahrā}). Doctors and engineers are often called by their title: {آقای دکتر|āghā-ye doktor}, {خانم مهندس|khānom mohandes}."],
 "phrases":[
  ["آقا","āghā","Mr; sir"],
  ["خانم","khānom","Mrs, Ms; madam"],
  ["جان","jān","dear (after a name)"],
  ["اسم شما چه معنی‌ای دارد؟","esm-e shomā che ma'ni-i dārad?","what does your name mean?"]]},

{"id":"poetry","units":[19],"icon":"📜","title":"Poetry","intro":"Hafez, Rumi, Saadi and Ferdowsi, quoted every day.",
 "p":[
  "Iranians love poetry, and lines by the great poets turn up in everyday talk. The most loved is Hafez, {حافظ|hāfez}, from Shiraz. Many homes keep a copy of his poems, and people open it at random to tell their fortune, {فال حافظ|fāl-e hāfez}, especially on Yalda night.",
  "Rumi, called {مولانا|molānā} in Iran, wrote mystical poems about love. Saadi wrote that all people are limbs of one body; his lines are written at the United Nations. Ferdowsi wrote the Shahnameh. Learning one short poem by heart is a lovely gift to an Iranian family."],
 "phrases":[
  ["شعر","she'r","poem, poetry"],
  ["شاعر","shā'er","poet"],
  ["بنی آدم اعضای یکدیگرند","bani ādam a'zā-ye yekdigarand","the children of Adam are limbs of one another (Saadi)"]]},

{"id":"music","units":[17],"icon":"🎶","title":"Music","intro":"Classical music, pop from LA, and dancing at weddings.",
 "p":[
  "Persian classical music is played on instruments like the {تار|tār} and {سه‌تار|setār} (lutes), the {سنتور|santur} (a hammered dulcimer) and the {تنبک|tombak} drum, often with poems by Hafez or Rumi sung over it.",
  "Pop music is everywhere too. Much of it was made by Iranians abroad, in Los Angeles, since 1979, and singers like Googoosh are loved by every generation. At weddings, {عروسی|arusi}, everyone dances, and the party goes on long into the night."],
 "phrases":[
  ["موسیقی","musighi","music"],
  ["آهنگ","āhang","song, tune"],
  ["برقصیم!","beraghsim!","let's dance!"]]},

{"id":"film","units":[9],"icon":"🎬","title":"Iranian film","intro":"Kiarostami, Farhadi, and a great place to start listening.",
 "p":[
  "Iranian cinema is admired around the world. Abbas Kiarostami made quiet, beautiful films about ordinary people; Asghar Farhadi won two Oscars, for A Separation, {جدایی نادر از سیمین|jodāyi-ye nāder az simin}, and The Salesman.",
  "Films are a great way to hear real, spoken Persian. Try them with English subtitles first, then with Persian subtitles, and listen for the spoken forms: {می‌رم|miram} for {می‌روم|miravam}, {نمی‌دونم|nemidunam} for {نمی‌دانم|nemidānam}."],
 "phrases":[
  ["فیلم","film","film"],
  ["سینما","sinamā","cinema"],
  ["زیرنویس","zirnevis","subtitles"]]},

{"id":"proverbs","units":[],"icon":"💬","title":"Proverbs","intro":"A few sayings you'll hear all the time.",
 "p":[
  "Persian is full of proverbs, {ضرب‌المثل|zarbolmasal}, and using one at the right moment always gets a smile.",
  "{قطره قطره جمع گردد، وانگهی دریا شود|ghatre ghatre jam' gardad, vāngahi daryā shavad} “drop by drop it gathers, and then becomes a sea”: little by little, as with learning a language. {کار نیکو کردن از پر کردن است|kār-e niku kardan az por kardan ast} “doing a thing well comes from doing it a lot”: practice makes perfect."],
 "phrases":[
  ["قطره قطره جمع گردد، وانگهی دریا شود","ghatre ghatre jam' gardad, vāngahi daryā shavad","drop by drop, a sea (little by little)"],
  ["کار نیکو کردن از پر کردن است","kār-e niku kardan az por kardan ast","practice makes perfect"],
  ["دوری و دوستی","duri-yo dusti","distance and friendship (keep a little distance to stay friends)"],
  ["هر چه پیش آید خوش آید","har che pish āyad khosh āyad","whatever comes is welcome (let's see what happens)"]]}
];
