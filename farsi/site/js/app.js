/* ---------- verbs: look up, flashcards, questions ---------- */
const TNAME={}; TENSES.forEach(t=>TNAME[t[0]]=t[1]);
const inLesson=(v,L)=>L==="all"||v.lesson===+L||!!(LMAP[+L].review&&LMAP[+L].review.includes(v.lesson));
const vTenses=v=>TENSES.filter(t=>vforms(v)[t[0]]);
const vMatch=()=>{
  const q=S.v.q.trim().toLowerCase(), L=S.v.lesson;
  return VLIST.map((v,i)=>[v,i]).filter(([v])=>inLesson(v,L)&&(!q||v.en.toLowerCase().includes(q)||v.am.includes(q)||modern(v.rom).includes(q)));
};
const lessonSelect=(id,val)=>`<select id="${id}" class="sel" aria-label="Unit"><option value="all">All units</option>`+
  LESSONS.filter(l=>VLIST.some(v=>inLesson(v,l.n))).map(l=>`<option value="${l.n}" ${String(val)===String(l.n)?"selected":""}>Unit ${l.n}${l.review?" (review)":""}</option>`).join("")+`</select>`;
function vListHTML(){
  const m=vMatch(), show=m.slice(0,60);
  if(!m.length) return `<p class="count">No verbs match.</p>`;
  return `<div class="vgrid" data-keepscroll="vgrid">`+show.map(([v,i])=>`<button class="vitem" data-act="vsel" data-v="${i}" aria-pressed="${i===S.v.sel}"><span class="am">${esc(v.am)}</span><small>${esc(v.en)}</small></button>`).join("")+`</div>`+
    (m.length>show.length?`<p class="count">Showing 60 of ${m.length}. Search or pick a unit to narrow the list.</p>`:"");
}
function vPanel(){
  const v=VLIST[S.v.sel], f=vforms(v), av=vTenses(v); if(!f[S.v.tense])S.v.tense=av[0][0];
  const t=S.v.tense, info=TENSES.find(x=>x[0]===t);
  let h=`<div class="note" id="vpanel"><h4><span class="am" style="font-size:1.5rem">${esc(v.am)}</span> <span class="rom">${esc(modern(v.rom))}</span></h4>
    <p><b>${esc(v.en)}</b> ${LMAP[v.lesson]?`<span class="count">· unit ${v.lesson}</span>`:""}</p>
    ${v.be?`<p class="count">The everyday “am, is, are” is a short ending (unit 2): <span class="am">خوبم</span> <span class="rom">khubam</span> “I am fine”. The forms below are the full verb.</p>`:`<p class="count">Past stem: <span class="am">${esc(f.parts[1].am)}</span> <span class="rom">${esc(f.parts[1].rom)}</span> · present stem: <span class="am">${esc(f.parts[2].am)}</span> <span class="rom">${esc(f.parts[2].rom)}</span> · past participle: <span class="am">${esc(f.parts[3].am)}</span> <span class="rom">${esc(f.parts[3].rom)}</span></p>`}</div>`;
  h+=chips("vtense",av.map(x=>[x[0],x[1]]),t)+`<p class="count" style="margin:6px 0 8px">${steady(av.map(x=>esc(x[2])),av.indexOf(info))}</p><div class="tbl vtbl">`;
  // tapping a form plays it, like tapping a verb in the list (the ▶ after it does the same)
  PR.forEach((p,i)=>{const x=f[t][i], tap=canSay(x.am)?` data-act="say" data-v="${esc(x.am)}"`:"";
    h+=`<div class="row"><span class="who">${p.am}</span><span class="form"${tap}>${A(x.am,x.rom)}</span>${enCell(v,t,i)}</div>`;});
  return h+`</div><p class="count" style="margin-top:6px">The English on the right shows what each form means${t==="pres"||t==="presNeg"?". This tense covers both now and the future":""}. <span class="ptag">sg</span> <span class="ptag">pl</span> mark “you” said to one person, or to several people (also polite to one).</p>`;
}
// make an over-long name (from an old profile or backup) smaller until it fits its fixed box
function fitName(el){
  if(!el) return; el.style.fontSize="";
  for(let f=0.8; f>=0.6 && el.scrollWidth>el.clientWidth+1; f-=0.05) el.style.fontSize=f.toFixed(2)+"rem";
}
/* If the top bar's buttons don't fit beside the app name (a narrow window, a zoomed page, a long name),
   the profile button shows only the initial, as on a phone; if that still isn't enough, the
   Transcription switch shows its short label "abc". Measured, so it works whatever the fonts and zoom. */
function fitHead(){
  const h=document.querySelector(".head"), wb=document.getElementById("whobtn"), cl=document.body.classList;
  if(!h||!wb) return;
  cl.remove("whotight","romtight"); fitName(wb.querySelector(".nm"));
  const over=()=>{ const r=h.getBoundingClientRect(), edge=Math.min(r.right-parseFloat(getComputedStyle(h).paddingRight), document.documentElement.clientWidth);
    return wb.getBoundingClientRect().right>edge+0.5 || wb.querySelector(".nm").scrollWidth>wb.querySelector(".nm").clientWidth+1; };
  if(over()){ cl.add("whotight"); if(over()) cl.add("romtight"); }
}
addEventListener("resize",fitHead);
function enCell(v,t,i){
  const e=enForm(v,t,i);
  return `<span class="en">${esc(e.text)}${e.tag?` <span class="ptag">${e.tag}</span>`:""}</span>`;
}
function vNewCard(){
  const C=S.v, pool=VLIST.filter(v=>inLesson(v,C.clesson));
  const v=pick(pool.length?pool:VLIST);
  if(C.deck==="mean"){C.card={v};}
  else{let w=v, t=C.ctense==="any"?pick(vTenses(w))[0]:C.ctense;
    if(!vforms(w)[t]){const ok=(pool.length?pool:VLIST).filter(x=>vforms(x)[t]);if(ok.length)w=pick(ok);else t=pick(vTenses(w))[0];}
    C.card={v:w,t,i:ri(NP)};}
  C.flip=false;
}
function vCards(){
  const C=S.v; if(!C.card||(C.deck==="conj")!==("t" in C.card)) vNewCard();
  const {v,t,i}=C.card;
  let h=`<div class="bar">${mini("vdeck",[["mean","Meanings"],["conj","Conjugations"]],C.deck)}${lessonSelect("vclesson",C.clesson)}</div>`;
  if(C.deck==="conj") h+=`<select id="vctense" class="sel" aria-label="Tense" style="margin-bottom:10px;width:100%"><option value="any">Any tense</option>`+TENSES.map(x=>`<option value="${x[0]}" ${C.ctense===x[0]?"selected":""}>${x[1]}</option>`).join("")+`</select>`;
  if(C.deck==="mean"){
    h+=`<button class="flash" data-act="vflip" aria-label="Flip card">${A(v.am,modern(v.rom))}`+steady([`<span class="hint">Tap to see the meaning</span>`,`<span class="en">${esc(v.en)}</span>`],+C.flip)+`</button><div class="bigbtns">${sayBtn(v.am,"big")}${canSay(v.am)?micBtn(v.am):""}</div>`;
  }else{
    const f=vforms(v)[t][i];
    h+=`<button class="flash" data-act="vflip" aria-label="Flip card"><span class="count">${esc(TNAME[t])}</span>
      <span class="am" style="font-size:1.7rem">${PR[i].am} · ${esc(v.am)}</span><span class="count">${esc(subj(i))} · ${esc(v.en)}</span>`+
      steady([`<span class="hint">Say the form, then tap to check</span>`,`<span class="am" style="margin-top:8px">${esc(f.am)}</span><span class="rom">${esc(f.rom)}</span><span class="en">${esc(enForm(v,t,i).text)}</span>`],+C.flip)+`</button><div class="${inv(C.flip)}">${sayBtn(f.am,"big")}</div>`;
  }
  return h+`<div class="btns" style="grid-template-columns:1fr 2fr"><button class="btn" data-act="vflip">${C.flip?"Hide":"Show"}</button><button class="btn primary" data-act="vnext">Next card</button></div>
    <p class="count" style="text-align:center;margin-top:10px">Cards are drawn at random from ${C.clesson==="all"?"all "+VLIST.length+" verbs":"unit "+C.clesson}. Only units that teach verbs are listed.</p>`;
}
function refVerbs(){
  let h=`<h2>Verbs</h2><p class="lead">All ${VLIST.length} verbs, each in eleven tenses for every person. The ones used in the course are tagged with their unit.</p>
    <div class="bar">${mini("vview",[["look","Look up"],["cards","Flashcards"]],S.v.view)}</div>`;
  if(S.v.view==="cards") return h+vCards();
  h+=`<div class="bar" style="margin-top:0"><input id="vsearch" class="sel" style="flex:1;min-width:0" type="search" placeholder="Search English or Persian" value="${esc(S.v.q)}" autocomplete="off">${lessonSelect("vlesson",S.v.lesson)}</div>
    <div id="vlist">${vListHTML()}</div>`;
  return h+vPanel()+`<div class="tip">The forms are built by rule from each verb\'s two stems, and checked against the tables in the course. A few verbs have spoken forms that differ; the course notes point them out.</div>`;
}
function qVerbType(v0,TS0){
  for(let g=0;g<60;g++){
    const v=v0||pick(VLIST), f=vforms(v), t=pick(TS0||vTenses(v))[0], i=ri(NP), x=f[t][i];
    if(x&&x.am&&x.am.length>1&&!/[…\-]/.test(x.am)) return {type:"type",kind:"Verbs · type it",big:PR[i].am+" · "+v.am,bigAm:true,sub:`${subj(i)} · ${v.en} · ${TNAME[t].toLowerCase()}`,answer:x.am,rom:x.rom,srs:"v:"+v.am};
  }
}
function qVerb(v0,TS0){
  const v=v0||pick(VLIST), f=vforms(v), TS=vTenses(v), t=pick(TS0||TS)[0], i=ri(NP), ok=f[t][i];
  const alt=[];
  for(let j=0;j<NP;j++) if(j!==i&&f[t][j].am!==ok.am) alt.push({k:[t,j],x:f[t][j]});
  TS.forEach(x=>{if(x[0]!==t&&f[x[0]][i].am!==ok.am) alt.push({k:[x[0],i],x:f[x[0]][i]});});
  if(ri(2)) return tag(mk("Verbs · "+TNAME[t],PR[i].am+" · "+v.am,true,`${subj(i)} · ${v.en}`,{l:ok.am,r:ok.rom},alt.map(a=>({l:a.x.am,r:a.x.rom})),true),"v:"+v.am);
  const lab=(tt,j)=>subj(j)+" · "+TNAME[tt];
  const same=k=>f[k[0]][k[1]].am===ok.am;
  const wr=[];
  for(let j=0;j<NP;j++) if(j!==i&&!same([t,j])) wr.push({l:lab(t,j)});
  TS.forEach(x=>{if(x[0]!==t&&!same([x[0],i])) wr.push({l:lab(x[0],i)});});
  return tag(mk("Verbs",ok.am,true,`${v.am} · ${v.en}`,{l:lab(t,i)},wr,false),"v:"+v.am);
}

/* ---------- numbers: words and Persian digits ---------- */
const NU=["","یک","دو","سه","چهار","پنج","شش","هفت","هشت","نه"], NUR=["","yek","do","se","chahār","panj","shesh","haft","hasht","noh"];
const NTEEN=["ده","یازده","دوازده","سیزده","چهارده","پانزده","شانزده","هفده","هجده","نوزده"], NTEENR=["dah","yāzdah","davāzdah","sizdah","chahārdah","pānzdah","shānzdah","hefdah","hijdah","nuzdah"];
const NT=["","","بیست","سی","چهل","پنجاه","شصت","هفتاد","هشتاد","نود"], NTR=["","","bist","si","chehel","panjāh","shast","haftād","hashtād","navad"];
const NH=["","صد","دویست","سیصد","چهارصد","پانصد","ششصد","هفتصد","هشتصد","نهصد"], NHR=["","sad","devist","sisad","chahārsad","pānsad","sheshsad","haftsad","hashtsad","nohsad"];
const NMAX=9999999;
// up to 999: a list of [Persian, transcription] pieces, joined with و "and"
function num999(n){
  const h=Math.floor(n/100), r=n%100, out=[];
  if(h) out.push([NH[h],NHR[h]]);
  if(r>=10&&r<20) out.push([NTEEN[r-10],NTEENR[r-10]]);
  else { const t=Math.floor(r/10), u=r%10; if(t) out.push([NT[t],NTR[t]]); if(u) out.push([NU[u],NUR[u]]); }
  return out;
}
function numGroups(n){           // the parts that are joined with و: 2365 -> دو هزار | سیصد | شصت | پنج
  const m=Math.floor(n/1e6), th=Math.floor(n%1e6/1000), r=n%1000, out=[];
  const grp=(x,w,wr)=>{ const p=num999(x); if(x===1&&w==="هزار") return [["هزار","hezār"]]; return [[p.map(y=>y[0]).join(" و ")+" "+w, p.map(y=>y[1]).join("-o ")+" "+wr]]; };
  if(m) out.push(...grp(m,"میلیون","milyun"));
  if(th) out.push(...grp(th,"هزار","hezār"));
  if(r) out.push(...num999(r));
  return out;
}
function numWord(n){           // -> [Persian, transcription]
  if(n===0) return ["صفر","sefr"];
  const g=numGroups(n);
  return [g.map(x=>x[0]).join(" و "), g.map(x=>x[1]).join("-o ")];
}
// The number word in pieces that each have a clip: every word, and و between them
function numParts(n){ return numWord(n)[0].split(" "); }
const FA_DIG="۰۱۲۳۴۵۶۷۸۹";
const faDigits = n => String(n).replace(/[0-9]/g,d=>FA_DIG[+d]);
const numSym = n => faDigits(n);
// accepted spellings: هیجده for هجده, یکصد for صد, یک هزار for هزار, شیش for شش
const numNorm = s => String(s).replace(/هیجده/g,"هجده").replace(/یکصد/g,"صد").replace(/یک\s*هزار/g,"هزار").replace(/شیش/g,"شش").replace(/[0-9]/g,d=>FA_DIG[+d]);
const NBASE=[1,2,3,4,5,6,7,8,9,10,20,30,40,50,60,70,80,90,100,1000];
const NRULES=[
 {h:"One to nineteen",p:["{یک|yek} 1, {دو|do} 2, {سه|se} 3, {چهار|chahār} 4, {پنج|panj} 5, {شش|shesh} 6, {هفت|haft} 7, {هشت|hasht} 8, {نه|noh} 9, {ده|dah} 10.","Eleven to nineteen are single words: {یازده|yāzdah} 11, {دوازده|davāzdah} 12, {سیزده|sizdah} 13, {چهارده|chahārdah} 14, {پانزده|pānzdah} 15, {شانزده|shānzdah} 16, {هفده|hefdah} 17, {هجده|hijdah} 18, {نوزده|nuzdah} 19."]},
 {h:"Tens and units: “and”",p:["Persian joins the parts of a number with {و|-o} “and”: {بیست و یک|bist-o yek} 21, {چهل و هفت|chehel-o haft} 47, {نود و نه|navad-o noh} 99. It is written و but said as a short -o on the word before.","The tens: {بیست|bist} 20, {سی|si} 30, {چهل|chehel} 40, {پنجاه|panjāh} 50, {شصت|shast} 60, {هفتاد|haftād} 70, {هشتاد|hashtād} 80, {نود|navad} 90."]},
 {h:"Hundreds and thousands",p:["A hundred is {صد|sad}, and each hundred has its own word: {دویست|devist} 200, {سیصد|sisad} 300, {چهارصد|chahārsad} 400, {پانصد|pānsad} 500, {ششصد|sheshsad} 600, {هفتصد|haftsad} 700, {هشتصد|hashtsad} 800, {نهصد|nohsad} 900. Then “and” the rest: {سیصد و شصت و پنج|sisad-o shast-o panj} 365.","A thousand is {هزار|hezār}: {دو هزار|do hezār} 2,000, {پنجاه هزار|panjāh hezār} 50,000. A million is {میلیون|milyun}. Prices in Iran run into thousands and millions, so these come up every day."]},
 {h:"Persian digits",p:["Persian has its own digits, used on prices, number plates, clocks and phone numbers: ۰ 0, ۱ 1, ۲ 2, ۳ 3, ۴ 4, ۵ 5, ۶ 6, ۷ 7, ۸ 8, ۹ 9.","Although Persian is written right to left, numbers are written left to right, just like ours: ۲۵ is 25, ۱۴۰۵ is 1405.","Careful: ۵ (5) looks like a small o, and ۰ (0) is just a dot. ۴ and ۶ have their own Persian shapes, different from the Arabic ones."]},
 {h:"First, second, third",p:["Add {-om|-om} to the number to make “first, second …”: {دوم|dovvom} second, {سوم|sevvom} third, {چهارم|chahārom} fourth, {دهم|dahom} tenth. “First” is {اول|avval} (or {یکم|yekom}). Before a noun, add {-in|-in}: {دومین روز|dovvomin ruz} the second day."]}
];
const NTESTS=["num-words","num-sym","num-type","num-pad"];
const nCard = n => {const w=numWord(n);return `<div class="ncard"><span class="sym am nosay${n>=100000?" long":""}">${numSym(n)}</span><span class="dig">${n.toLocaleString("en")}</span>${A(w[0],w[1])}</div>`;};
function numOut(){
  const n=Math.floor(+S.num.n);
  if(S.num.n===""||isNaN(n)||n<0||n>NMAX) return `<p class="count" style="text-align:center">Enter a number from 0 to ${NMAX.toLocaleString("en")}.</p>`;
  const w=numWord(n);
  // Played in pieces (thousands, hundreds, the rest), each of which has a clip, so any number can be heard.
  return `<div class="q"><div class="kind">${n.toLocaleString("en")}</div><div class="big am nosay">${numSym(n)}</div><div style="margin-top:6px"><span class="am nosay" style="font-size:1.5rem">${esc(w[0])}</span> ${drSayBtn(numParts(n))}</div><div class="rom">${esc(w[1])}</div></div>`;
}
function renderNum(){
  const t=S.num.tab;
  let h=learnSwitch()+fnSwitch()+chips("ntab",[["chart","Chart"],["rules","Rules"],["try","Try any"],["cards","Cards"]],t)+`<h2>Numbers</h2><p class="lead">Learn the Persian words for numbers and the Persian digits, then test yourself.</p>`;
  if(t==="chart"){
    h+=`<h3>One to ten</h3><div class="grid2">${NBASE.slice(0,10).map(nCard).join("")}</div>
        <h3>Tens</h3><div class="grid2">${NBASE.slice(10,18).map(nCard).join("")}</div>
        <h3>Hundred, thousand, million</h3><div class="grid2">${nCard(100)}${nCard(1000)}${nCard(1000000)}${nCard(0)}</div>`;
  }else if(t==="rules"){
    h+=NRULES.map(nt=>`<div class="note"><h4>${esc(nt.h)}</h4>`+nt.p.map(p=>`<p>${fmt(p)}</p>`).join("")+`</div>`).join("");
  }else if(t==="try"){
    h+=`<p class="lead">Type any number to see how it is said and written.</p>
        <div class="ntry"><input id="nin" type="number" inputmode="numeric" min="0" max="${NMAX}" value="${esc(S.num.n)}" aria-label="A number"><button class="btn" data-act="nrand">Random</button></div>
        <div id="nout">${numOut()}</div>`;
  }else{
    const deck=S.num.deck, ns=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,30,40,50,60,70,80,90,100,200,300,500,1000];
    const words=deck==="words"?ns.map(n=>{const w=numWord(n);return [w[0],w[1],n.toLocaleString("en")];})
      :NBASE.concat([11,25,48,99,150,365,1404,1405]).map(n=>[numSym(n),"",n.toLocaleString("en")+" · "+numWord(n)[0]]);
    h+=`<div class="bar">${mini("ndeck",[["words","Words"],["symbols","Digits"]],deck)}</div>`+flashHTML(words,"num-"+deck);
  }
  h+=`<h3>Test yourself</h3><div class="stack">${NTESTS.map(id=>{const tp=topic(id);return `<button class="topic" data-act="start" data-v="${id}"><b>${esc(tp.name)}</b><small>${esc(tp.desc)}</small>${bestChip(id)}</button>`;}).join("")}</div>`;
  return h;
}
/* questions */
function nPick(kind){
  const r=Math.random();
  if(kind==="sym") return r<.45?pick(NBASE):r<.8?11+ri(89):r<.92?100+ri(900):1000+ri(1100);
  if(kind==="type") return r<.35?ri(21):r<.85?21+ri(79):100+ri(900);
  return r<.35?ri(21):r<.75?21+ri(79):r<.9?100+ri(900):r<.97?1000+ri(9000):1000*(1+ri(999));
}
function nNear(n){
  const d=String(n), c=[n+1,n-1,n+2,n+10,n-10,n+100,n-100,n*10,Math.floor(n/10),+d.split("").reverse().join(""),n+1000,n-1000];
  if(n<100) for(let i=0;i<6;i++) c.push(1+ri(99)); else for(let i=0;i<6;i++) c.push(Math.pow(10,d.length-1)+ri(9*Math.pow(10,d.length-1)));
  return [...new Set(c)].filter(x=>x>0&&x<=NMAX&&x!==n);
}
const nStr = n => n.toLocaleString("en");
function qNumWord(max){
  let n=nPick("word"); if(max) n=1+ri(max);
  const w=numWord(n), near=nNear(n);
  if(ri(2)) return mk("Numbers",nStr(n),false,"Choose the Persian",{l:w[0],r:w[1]},near.map(x=>{const y=numWord(x);return {l:y[0],r:y[1]};}),true);
  return mk("Numbers",w[0],true,"Which number is this?",{l:nStr(n)},near.map(x=>({l:nStr(x)})),false);
}
function qNumSym(){
  const n=nPick("sym"), near=nNear(n), r=ri(3);
  if(r===0) return mk("Persian digits",nStr(n),false,"Choose the Persian digits",{l:numSym(n)},near.map(x=>({l:numSym(x)})),true);
  if(r===1) return mk("Persian digits",numSym(n),true,"Which number is this?",{l:nStr(n)},near.map(x=>({l:nStr(x)})),false);
  const w=numWord(n); return mk("Persian digits",numSym(n),true,"Choose the word",{l:w[0],r:w[1]},near.map(x=>{const y=numWord(x);return {l:y[0],r:y[1]};}),true);
}
function qNumType(){const n=nPick("type"), w=numWord(n);return {type:"type",kind:"Numbers · type it",big:nStr(n),sub:"Type this number in words",answer:w[0],rom:w[1],num:1};}
function qNumPad(){const n=nPick("sym");return {type:"type",kind:"Persian digits · type it",big:nStr(n),sub:"Tap the Persian digits",answer:numSym(n),rom:numWord(n)[1],pad:1};}
function numPad(inp,after){
  return kbBox("",inp,`<div class="keys npad">`+Array.from("۱۲۳۴۵۶۷۸۹۰").map(c=>`<button data-act="k-form" data-v="${c}">${c}</button>`).join("")+
    `<button class="fn" data-act="k-clear">clear</button><button class="fn w2" data-act="k-del">delete</button><button class="fn w2 go" data-act="k-check">Check</button></div>`,after);
}
// Your answer with the keys under it. Once it is checked, what comes next (after) takes the place of the keys,
// which keep their room, so the box you typed in stays where it is.
const kbBox=(cls,inp,keys,after)=>after===undefined?`<div class="kbd ${cls}">${inp}${keys}</div>`
  :`<div class="kbd ${cls} done">${inp}<div class="steady"><div class="${cls} inv" aria-hidden="true">${keys}</div><div class="kbafter">${after}</div></div></div>`;

/* ---------- derived data ---------- */
const LMAP = {}; LESSONS.forEach(l=>LMAP[l.n]=l);
const FULL = LESSONS.filter(l=>!l.review).map(l=>l.n);
// typed answers: spaces, half spaces, punctuation and vowel marks don't matter; Arabic ي ك count as Persian ی ک
const canon = s => Array.from(String(s).normalize("NFC").replace(/[\s\u200c\u200d\u0640\u064b-\u0652\u0670،؛؟?!.,…«»:"]/g,"")).map(c=>CAN[c]||c).join("|");
const typable = w => w[0].length>1 && !/[…\-]/.test(w[0]) && !/name\)/.test(w[2]);
const lessonWords = ns => ns.flatMap(n=>LMAP[n].vocab||[]);
const EXTRA_ALL = Object.values(EXTRA).flat();
const ECATS = Object.keys(EXTRA);

const tEn = (t,i) => t.full ? t.en[i] : subj(i)+" "+t.en[i];
const LASTL = Math.max(...LESSONS.map(l=>l.n)), LASTF = Math.max(...LESSONS.filter(l=>!l.review).map(l=>l.n));

/* ---------- state ---------- */
const ANS_HOW=[["tap","Tap a choice"],["type","Type it"],["mix","A mix"]];   // the "Answer by" setting on the Test tab
const S = {bs:{how:"step",mode:"mixed",n:4,tenses:["past","pastNeg","pres","presNeg","cmd"],upto:0},bsOpen:false,mode:"course",lesson:null,lview:"notes",ftab:"chart",pick:"ب",rtab:"pronouns",v:{view:"look",q:"",lesson:"all",sel:0,tense:"past",deck:"mean",clesson:"all",ctense:"any",card:null,flip:false},cat:ECATS[0],eview:"list",
  fc:{key:"",order:[],i:0,flip:false},rom:true,gloss:false,quiz:null,best:{},miss:[],upto:null,day:"",num:{tab:"chart",n:"25",deck:"words"},
  find:{q:"",from:false},kb:{cons:null,native:false,hints:true},prac:{src:"letters",lesson:"all",q:null,typed:"",result:null,shown:false}};
S.ans="tap";   // answer by tapping a choice, typing, or a mix (see "typed answers" below)
S.ls=JSON.parse(JSON.stringify(LS_DEF));
S.gm=GM_DEF();   // games.js: settings and best scores
S.pf={add:"",ren:null,del:false,code:"",msg:"",inText:"",inErr:"",incoming:null};
/* Saved progress lives in the current profile (see profiles.js). */
const BS_DEF=JSON.stringify(S.bs);
const PROF=makeProfiles(safeStore());
function applyData(d){
  d=d&&typeof d==="object"?d:{};
  S.best=d.best&&typeof d.best==="object"?d.best:{};
  S.rom=d.rom!==false;
  S.gloss=d.gloss===true;   // word by word (gloss.js)
  S.miss=Array.isArray(d.miss)?d.miss.filter(x=>x&&x.k&&x.q):[];
  S.upto=d.upto&&LMAP[+d.upto]?+d.upto:null;
  S.day=typeof d.day==="string"?d.day:"";
  S.kb.hints=d.kbhints!==false;
  S.ans=ANS_HOW.some(x=>x[0]===d.answer)?d.answer:"tap";
  sayRate=SAY_RATES.includes(+d.rate)?+d.rate:1;
  S.ls=Object.assign({},LS_DEF,d.listen&&typeof d.listen==="object"?d.listen:{});
  regSet(d.reg);   // spoken / written / both (register.js)
  S.bs=JSON.parse(BS_DEF); if(d.builder&&typeof d.builder==="object") Object.assign(S.bs,d.builder);
  S.srs=d.srs?srsClean(d.srs):srsMigrate(d);   // spaced repetition (srs.js); profiles from before it get a starting point
  S.gm=gmClean(d.games); gmStop();
  S.goal=goalClean(d.goal);   // daily goal and streak (goal.js)
  // colour scheme (schemes.js): this profile's own choice, or else the one last picked on this device
  S.schemePicked=schemeOk(d.scheme); S.scheme=S.schemePicked?d.scheme:schemeDevice.get();
  S.quiz=null; S.lesson=null; S.fc.key="";
}
const profileData=()=>({best:S.best,rom:S.rom,gloss:S.gloss,miss:S.miss,upto:S.upto,day:S.day,kbhints:S.kb.hints,rate:sayRate,builder:S.bs,listen:S.ls,srs:S.srs,goal:S.goal,games:S.gm,answer:S.ans,reg:REG,...(S.schemePicked?{scheme:S.scheme}:{})});
const save=()=>{ if(!PROF.cur()) PROF.add("Learner"); PROF.save(profileData()); cloudTouch(); };   // cloudTouch: cloud.js sends it to the account, if signed in
const keep=()=>{ if(PROF.cur()) save(); };   // before switching profile: store the current one, if there is one
applyData(PROF.load());
// Several people on this device: ask who's practising each time the app opens. Nobody yet: ask for a name.
if(PROF.list().length!==1) S.mode="who";
// Each time the app opens (unless switched off on the welcome page), or opened with #welcome: show the welcome page first.
if(wlFirst()) S.mode="welcome";

/* ---------- helpers ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const ri=n=>Math.floor(Math.random()*n);
const pick=a=>a[ri(a.length)];
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=ri(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
const A=(am,rom,say)=>`<span class="am"${say?` data-say="${esc(say)}"`:""}>${esc(am)}</span>`+(rom?`<span class="rom">${esc(rom)}</span>`:"");
// Table titles write the transcription in plain text ("هستم hastam, I am", "خوب (khub)"): mark it so the switch hides it.
const ttl=s=>esc(s).replace(/^([\u0600-\u06FF\u200c ]+) ([^,]+),/,'<span class="am">$1</span> <span class="rom">$2</span>,').replace(/([\u0600-\u06FF\u200c]+) \(([^)]+)\)/g,'<span class="am">$1</span> <span class="rom">$2</span>');
const fmt=s=>esc(s).replace(/\{([^|}]+)\|([^}]*)\}/g,(_,a,r)=>`<span class="am">${a}</span> <span class="rom">${r}</span>`);
const chips=(act,items,sel)=>`<div class="chips${items.length>9?" many":""}">`+items.map(([v,l])=>`<button class="chip" data-act="${act}" data-v="${v}" aria-selected="${String(v)===String(sel)}">${l}</button>`).join("")+`</div>`;
const mini=(act,items,sel)=>`<div class="mini">`+items.map(([v,l])=>`<button data-act="${act}" data-v="${v}" aria-selected="${v===sel}">${l}</button>`).join("")+`</div>`;

/* Nothing on the page should move when extra text appears. Two ways of keeping its place:
   steady(): all the texts that can appear in one spot, laid on top of each other with only one visible, so the
   spot is always as tall as the longest, whatever the screen width, font size or Transcription switch.
   inv(): class for something that keeps its room before (or after) it shows. */
const steady=(items,on,cls="")=>`<span class="steady ${cls}">`+items.map((h,i)=>`<span${i===on?"":` class="inv" aria-hidden="true"`}>${h}</span>`).join("")+`</span>`;
const inv=show=>show?"":"inv";
/* What you tapped also stays under your finger: if a switch adds or removes text further up the page (word by
   word, Show English, settings), render() scrolls by the difference. For a button in the top bar, the first
   thing in view keeps its place instead. Pages that open at the top are left alone. */
let TAPPED=null;
const TAP_MARKS="h2,h3,h4,p,.row,.bub,.stl,.opt,.tile,.note,.topic,.gmcard,.pcard";
function tapFind(t){
  const all=[...document.querySelectorAll(t.sel)].filter(el=>t.act===undefined||(el.dataset.act===t.act&&el.dataset.v===t.v));
  return all[t.n];
}
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-act]"); TAPPED=null; if(!b) return;
  const inApp=!!b.closest("#app"), t=inApp?{sel:"#app [data-act]",act:b.dataset.act,v:b.dataset.v}:{sel:TAP_MARKS.split(",").map(x=>"#app "+x).join(",")};
  const all=[...document.querySelectorAll(t.sel)].filter(el=>!inApp||(el.dataset.act===t.act&&el.dataset.v===t.v));
  const head=document.querySelector("header").getBoundingClientRect().bottom;
  t.n=inApp?all.indexOf(b):all.findIndex(el=>el.getBoundingClientRect().top>=head);
  if(t.n<0) return;
  t.y=all[t.n].getBoundingClientRect().top; t.scroll=window.scrollY; TAPPED=t;
  setTimeout(()=>{ if(TAPPED===t) TAPPED=null; },0);
},true);
function tapKeep(){
  const t=TAPPED, el=t&&tapFind(t); if(!el||el.closest(".kbd,.stword")) return;
  const d=el.getBoundingClientRect().top-t.y; if(Math.abs(d)>.5) window.scrollBy({top:d,behavior:"instant"});
}

function tableHTML(t){
  let h=`<div class="tbl">`;
  PR.forEach((p,i)=>{h+=`<div class="row"><span class="who">${p.am}</span><span class="form">${A(t.am[i],t.rom[i])}</span><span class="en">${esc(tEn(t,i))}</span></div>`;});
  return h+`</div>`;
}
function partsHTML(p){
  return `<div class="tbl">`+PL.map((l,i)=>`<div class="row" style="grid-template-columns:8.6rem 1fr"><span class="count">${l}</span><span class="form">${A(p.am[i],p.rom[i])}</span></div>`).join("")+`</div>`;
}
// gl: these are sentences or phrases, so each gets its word-by-word line when that switch is on (gloss.js)
function wordList(words,gl){
  return `<div class="tbl canrec wl2">`+words.map(w=>`<div class="row vrow"><span class="form">${A(w[0],w[1])}</span><span class="en">${esc(w[2])}</span>${gl?glossHTML(w[0],w[1]):""}</div>`).join("")+`</div>`;
}
// Course sentences, spoken and/or written as the Show switch says (register.js), each with its word-by-word line
function sentList(xs){
  return `<div class="tbl canrec wl2">`+xs.map(x=>{ const sp=[x.sam,x.srom], w=[x.wam,x.wrom], m=regMain(sp,w);
    return `<div class="row vrow"><span class="form">${regLines(sp,w)}</span><span class="en">${esc(x.en)}</span>${glossHTML(m[0],m[1])}</div>`; }).join("")+`</div>`;
}
function flashHTML(words,key){
  const F=S.fc;
  if(F.key!==key||F.order.length!==words.length){F.key=key;F.order=words.map((_,i)=>i);F.i=0;F.flip=false;}
  const w=words[F.order[F.i%words.length]];
  return `<button class="flash" data-act="flip" aria-label="Flip card">${A(w[0],w[1])}`+
    steady([`<span class="hint">Tap to see the meaning</span>`,`<span class="en">${esc(w[2])}</span>`],+F.flip)+`</button><div class="bigbtns">${sayBtn(w[0],"big")}${canSay(w[0])?micBtn(w[0]):""}</div>
    <div class="btns"><button class="btn" data-act="card" data-v="-1">Back</button>
    <button class="btn" data-act="mix">Shuffle</button>
    <button class="btn primary" data-act="card" data-v="1">Next</button></div>
    <p class="count" style="text-align:center;margin-top:10px">Card ${F.i%words.length+1} of ${words.length}</p>`;
}
const bestChip = id => S.best[id]!=null ? `<span class="best"><strong>${S.best[id]}/${id==="daily"?20:10}</strong>best</span>` : `<span class="best untried">not tried</span>`;

/* ---------- course ---------- */
const levelOf=n=>LEVELS.find(v=>n>=v.from&&n<=v.to);
function renderCourse(){
  if(RD.view) return (RD.view==="stories"?learnSwitch():"")+rdHTML();   // the stories and a story (reader.js)
  if(S.lesson) return renderLesson(LMAP[S.lesson]);
  let h=learnSwitch()+`<h2>Units</h2><p class="lead">${LASTL} short units built around everyday situations: greetings, family, food, getting around. Grammar comes in as each topic needs it, and every fifth unit is a review.</p>${dailyCard()}`;
  const unitBtn=l=> l.review
      ? `<button class="topic" data-act="start" data-v="R${l.n}"><b><span class="lnum">${l.n}</span>${esc(l.title)}</b><small>Mixed test</small>${bestChip("R"+l.n)}</button>`
      : `<button class="topic" data-act="lesson" data-v="${l.n}"><b><span class="lnum">${l.n}</span>${esc(l.title)}</b><small>${l.vocab.length} words</small>${bestChip("L"+l.n)}</button>`;
  // grouped into levels (LEVELS in course.js); anything outside every level goes at the end under "More units"
  const groups=LEVELS.map(v=>[v,LESSONS.filter(l=>l.n>=v.from&&l.n<=v.to)]).filter(([,ls])=>ls.length);
  const rest=LESSONS.filter(l=>!LEVELS.some(v=>l.n>=v.from&&l.n<=v.to));
  if(rest.length) groups.push([{name:"More units",about:""},rest]);
  groups.forEach(([v,ls])=>{
    const a=ls[0].n,b=ls[ls.length-1].n;
    h+=`<h3 class="lvl">${esc(v.name)} <small>· units ${a}–${b}</small></h3>${v.about?`<p class="lvlabout">${esc(v.about)}</p>`:""}<div class="stack">${ls.map(unitBtn).join("")}</div>`;
  });
  if(LATER.length){h+=`<h3>Still to add</h3><div class="stack">`;LATER.forEach(([n,t])=>{h+=`<button class="topic" disabled><b><span class="lnum">${n}</span>${esc(t)}</b></button>`;});h+=`</div>`;}
  return h;
}
function renderLesson(l){
  let h=`<button class="back" data-act="lesson" data-v="">‹ All units</button>
   ${levelOf(l.n)?`<p class="lvltag">${esc(levelOf(l.n).name)}</p>`:""}<h2>Unit ${l.n}: ${esc(l.title)}</h2>
   <div class="bar">${mini("lview",[["notes","Notes"],["words","Words"]].concat(sentOf([l.n]).length?[["sent","Sentences"]]:[],DMAP[l.n]?[["dlg","Dialogue"]]:[],[["cards",DMAP[l.n]?"Cards":"Flashcards"]]),S.lview)}</div>`;
  if(S.lview==="notes"){
    l.notes.forEach(nt=>{
      h+=`<div class="note"><h4>${esc(nt.h)}</h4>`+nt.p.map(p=>`<p>${fmt(p)}</p>`).join("")+`</div>`;
      if(nt.pron){h+=`<div class="grid2" style="margin-top:10px">`+PR.concat(POLITE).map(p=>`<div class="pcard">${A(p.am,p.rom)}<span class="en">${esc(p.en)}</span></div>`).join("")+`</div>`;}
      (nt.show||[]).concat(nt.tables||[]).forEach(k=>{h+=`<h3>${ttl(T[k].title)} <small>· ${ttl(T[k].ex)}</small></h3>`+tableHTML(T[k]);});
      (nt.parts||[]).forEach(k=>{h+=`<h3>${ttl(PARTS[k].title)}</h3>`+partsHTML(PARTS[k]);});
    });
    h+=rdUnitLinks(l.n);
  }else if(S.lview==="words"){
    h+=wordList(l.vocab);
  }else if(S.lview==="sent"&&sentOf([l.n]).length){
    h+=`<div class="glbar"><p class="lead">Short sentences made from the words and grammar up to this unit.</p>${glossBtn()}</div>${regBar()}`+sentList(sentOf([l.n]));
  }else if(S.lview==="dlg"&&DMAP[l.n]){
    h+=dialogueHTML(l);
  }else h+=flashHTML(l.vocab,"L"+l.n);
  h+=`<div class="stack" style="margin-top:18px"><button class="btn primary wide" data-act="start" data-v="L${l.n}">Test unit ${l.n}</button>
      <button class="btn wide" data-act="typelesson" data-v="${l.n}">Practise typing these words</button></div>`;
  return h;
}

/* ---------- the alphabet ---------- */
const fAll = () => FID;
function fidelChart(){
  const p=FID.find(f=>f.ch===S.pick)||FID[1];
  const forms=letterForms(p);
  let h=`<p class="lead">Persian is written right to left, in 32 letters. Most letters join the next one and change shape a little with their place in the word. Short vowels are usually not written. Tap a letter to hear its name and see its shapes. Press ▶ beside the example to hear the letter in a word.</p>
   <div class="peek"><span class="am nosay"><span class="pkch">${p.ch}</span></span><div class="pktxt"><b>${esc(p.snd)}</b><small>${esc(p.nameRom)} <span class="am nosay">${esc(p.name)}</span></small><small>${p.join?"joins both ways":"doesn't join the next letter"}</small></div>${sayBtn(p.say,"pk")||`<span class="say pk pkgap" aria-hidden="true"></span>`}</div>
   <div class="lcard"><div class="lforms">${forms.map((x,i)=>`<div><span class="am nosay">${x}</span><small>${FORM_NAMES[i]}</small></div>`).join("")}</div>
   ${steady(FID.map(f=>`<p class="lex">Example: ${A(f.ex[0],f.ex[1])} <span class="en">${esc(f.ex[2])}</span></p>${f.note?`<p class="count">${esc(f.note)}</p>`:""}`),FID.indexOf(p))}</div>
   <div class="lgrid">${FID.map(f=>`<button data-act="pick" data-v="${f.ch}" aria-pressed="${f.ch===p.ch}"><span class="am nosay">${f.ch}</span><small>${esc(f.snd)}</small></button>`).join("")}</div>
   <div class="tip"><b>Seven letters don't join forwards.</b> <span class="am nosay norom-auto">ا د ذ ر ز ژ و</span> join the letter before them but never the one after, so a gap follows them: <span class="am">دوست</span> <span class="rom">dust</span> “friend”, <span class="am">ورزش</span> <span class="rom">varzesh</span> “sport”.</div>
   <div class="tip"><b>Short vowels aren't written.</b> a, e and o are left out: <span class="am">مرد</span> <span class="rom">mard</span> “man”, <span class="am">گل</span> <span class="rom">gol</span> “flower”. Long ā, i and u are written with <span class="am nosay norom-auto">ا</span>, <span class="am nosay norom-auto">ی</span> and <span class="am nosay norom-auto">و</span>: <span class="am">نان</span> <span class="rom">nān</span>, <span class="am">سیب</span> <span class="rom">sib</span>, <span class="am">دور</span> <span class="rom">dur</span>. You learn each word's vowels with the word: that's what the transcription is for.</div>
   <div class="tip"><b>Same sound, different letters.</b> Words from Arabic keep their spelling, so some sounds have several letters: s is <span class="am nosay norom-auto">س ص ث</span>, z is <span class="am nosay norom-auto">ز ذ ض ظ</span>, t is <span class="am nosay norom-auto">ت ط</span>, h is <span class="am nosay norom-auto">ه ح</span>, gh is <span class="am nosay norom-auto">غ ق</span>. Spelling decides which one a word uses.</div>
   <div class="tip"><b>The half space.</b> Some words are written in parts that don't join, with a narrow gap: <span class="am">می‌روم</span> <span class="rom">miravam</span> “I go”, <span class="am">خانه‌ها</span> <span class="rom">khānehā</span> “houses”. On the keys here it is the ‹half› key; in the tests, a space or a half space both count.</div>
   <h3>Vowel marks <small>· in children's books, poetry and dictionaries</small></h3>
   <div class="tbl wl2">${MARKS.map(m=>`<div class="row vrow"><span class="form"><span class="am nosay">ـ${m.ch}</span> ${esc(m.name)}: ${esc(m.snd)}</span><span class="en">${A(m.ex[0],m.ex[1])} ${esc(m.ex[2])}</span></div>`).join("")}</div>
   <p class="count"><button class="link" data-act="fn" data-v="num">See the numbers and Persian digits ›</button></p>`;
  return h;
}
function fidelKey(){
  const rows=[["ā","a long, open “a”, as in “father”, often a little rounded: nān “bread”"],["a","short, as in “cat”: dast “hand”"],["e","short, as in “bed”: del “heart”. A word ending in ه is usually said with this -e: khāne"],["o","short, as in “hot” (a bit closer): gol “flower”"],["i","as in “machine”: sib “apple”"],["u","as in “rule”: dur “far”"],["ey, ow","as in “they” and “show”: meydān “square”, nowruz"],
   ["kh","as in Scottish “loch”: khub “good”"],["gh","a g made far back in the throat, almost a gargle: ghazā “food”. Written غ or ق"],["sh, ch, zh","as in “ship”, “church” and the s in “pleasure”"],["'","a slight catch in the throat (ع or ء): ma'ni “meaning”, jom'e “Friday”"],["r","a tapped r, like Spanish or Scottish"],
   ["-e, -ye","the ezāfe, the joining “of”: ketāb-e man “my book”, khāne-ye bozorg “a big house”"],["-o","“and”, said as part of the word before: bist-o yek “twenty-one”"],["bb, ll…","a doubled letter is held a little longer: bachche “child”"]];
  return `<p class="lead">The transcription is a guide to the sound. Stress usually falls on the last syllable, except in verbs with mi- and na-, which take it at the front.</p>
   <div class="tbl"><table class="keytab">`+rows.map(r=>`<tr><td>${r[0]}</td><td>${esc(r[1])}</td></tr>`).join("")+`</table></div>`;
}
// after: what to show once the answer is checked
function kbHTML(t,prac,after){
  const done=t.result!==null&&t.result!==undefined;
  if(!done) after=undefined;
  const inp=`<input class="tin am ${t.result==="ok"?"ok":t.result==="no"?"no":""}" id="tin" dir="rtl" lang="fa" value="${esc(t.typed)}" inputmode="${S.kb.native?"text":"none"}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Your answer in Persian" placeholder="${S.kb.native?"Type here":"Your answer"}" ${done||!S.kb.native?"readonly":""}>`;
  // the line for "Show answer" is always there in practice, so the keys don't move when it is used
  const shown=prac?`<p class="fb ${inv(t.shown&&!done)}" style="text-align:center;margin:0 0 6px">Answer: <span class="am">${esc(t.q.answer)}</span></p>`:"";
  if(done&&S.kb.native) return shown+inp+after;
  if(!prac&&t.qs&&t.qs[t.i].pad) return numPad(inp,after);
  const links=`<div class="kbar"><button class="link" data-act="k-native">${S.kb.native?"Use the on-screen keys":"Use my phone's keyboard"}</button>`+
     (prac?`<button class="link" data-act="p-show">${t.shown?"Hide answer":"Show answer"}</button>`:"")+
     `</div>`+(S.kb.native||S.mode==="test"?"":`<p class="count" style="margin-top:4px">${S.rom?"To hide the sounds on the keys, turn off Transcription at the top.":"Sounds on the keys are hidden. Turn on Transcription at the top to show them."}</p>`);
  if(S.kb.native) return shown+inp+`<button class="btn primary wide" data-act="k-check" style="margin-top:8px">Check</button>`+links;
  const snd=S.rom&&S.mode!=="test";
  let h=shown+kbBox("fakb",inp,KB_ROWS.map(r=>`<div class="krow">`+r.map(c=>`<button data-act="k-form" data-v="${c}"><span class="am nosay">${c}</span>${snd?`<small>${esc(KB_SND[c]||"")}</small>`:""}</button>`).join("")+`</div>`).join("")+
     `<div class="krow kfn"><button class="fn" data-act="k-clear">clear</button><button class="fn w2" data-act="k-space">space</button><button class="fn" data-act="k-form" data-v="\u200c" title="Half space">half</button><button class="fn" data-act="k-del">delete</button><button class="fn w2 go" data-act="k-check">Check</button></div>`,after);
  return h+(done?`<div class="inv" aria-hidden="true">${links}</div>`:links);
}
const letAsk=f=>"Type the letter called "+f.nameRom+" (“"+f.snd+"”)";
function newPrac(){
  const P=S.prac; P.typed="";P.result=null;P.shown=false;S.kb.cons=null;
  if(P.src==="letters"){const f=pick(FID);P.q={big:f.nameRom,sub:letAsk(f),answer:f.ch};}
  else{
    let pool = P.src==="extra"?EXTRA_ALL : lessonWords(P.lesson==="all"?FULL:[+P.lesson]);
    pool=pool.filter(typable); const w=pick(pool);
    P.q={big:w[2],sub:w[1],subRom:true,answer:w[0]};
  }
}
function fidelType(){
  const P=S.prac; if(!P.q) newPrac();
  let h=`<div class="bar">${mini("psrc",[["letters","Letters"],["words","Course words"],["extra","Extra words"]],P.src)}</div>`;
  if(P.src==="words") h+=chips("plesson",[["all","All"]].concat(FULL.map(n=>[n,"Unit "+n])),P.lesson);
  h+=`<div class="q slim"><div class="kind">Type in Persian</div><div class="big">${esc(P.q.big)}</div><div class="sub ${P.q.subRom?"rom":""}">${P.src==="letters"?steady(FID.map(f=>esc(letAsk(f))),FID.findIndex(f=>f.ch===P.q.answer)):esc(P.q.sub)}</div></div>`;
  if(P.result) h+=kbHTML(P,true,`<p class="fb ${P.result==="ok"?"good":"bad"}">${P.result==="ok"?"Correct":"Not quite. It is"} <span class="am">${P.result==="ok"?"":esc(P.q.answer)}</span></p>
        <button class="btn primary wide" data-act="p-next" style="margin-top:12px">Next</button>`);
  else h+=kbHTML(P,true);
  return h;
}
// Alphabet and Numbers share one tab: this switch at the top flips between the two halves.
const fnSwitch = () => `<div class="fnsw norom-auto" role="group" aria-label="Letters or numbers">`+[["fidel","<span class=\"am nosay\">الف</span> Letters"],["num","<span class=\"am nosay\">۱۲۳</span> Numbers"]].map(([v,l])=>`<button data-act="fn" data-v="${v}" aria-pressed="${S.mode===v}">${l}</button>`).join("")+`</div>`;
/* The Learn tab: the alphabet (letters and numbers), the course units, the reading stories and the culture notes
   (Iran), with a switch at the top of each. */
const learnCur = () => S.mode==="fidel"||S.mode==="num" ? "fidel" : S.mode==="eth" ? "culture" : RD.view==="stories" ? "stories" : "units";
const learnSwitch = () => `<div class="fnsw lrnsw norom-auto" role="group" aria-label="Learn">`+[["fidel","<span class=\"am nosay\">الف</span> Alphabet"],["units","📘 Units"],["stories","📖 Stories"],["culture","🌍 Culture"]].map(([v,l])=>`<button data-act="learn" data-v="${v}" aria-pressed="${learnCur()===v}">${l}</button>`).join("")+`</div>`;
function renderFidel(){
  return learnSwitch()+fnSwitch()+chips("ftab",[["chart","Chart"],["type","Typing practice"],["key","Sound guide"]],S.ftab)+
    (S.ftab==="type"?"":`<h2>${S.ftab==="chart"?"The alphabet":"Sound guide"}</h2>`)+
    (S.ftab==="chart"?fidelChart():S.ftab==="type"?fidelType():fidelKey());
}

/* ---------- reference ---------- */
function refPronouns(){
  let h=`<h2>Pronouns</h2><div class="grid2" style="margin-top:10px">`+PR.concat(POLITE).map(p=>`<div class="pcard">${A(p.am,p.rom)}<span class="en">${esc(p.en)}</span></div>`).join("")+`</div>`;
  for(const k of ["be","hast","have","poss"]) h+=`<h3>${ttl(T[k].title)} <small>· ${ttl(T[k].ex)}</small></h3>`+tableHTML(T[k]);
  return h;
}
function refExtra(){
  const words=EXTRA[S.cat];
  return `<h2>Extra words</h2><p class="lead">${EXTRA_ALL.length} everyday words in ${ECATS.length} topics. None of them are in the course units.</p>`+chips("cat",ECATS.map(c=>[c,c]),S.cat)+
   `<div class="bar">${mini("eview",[["list","List"],["cards","Flashcards"]],S.eview)}<span class="count">${words.length} words</span></div>`+
   (S.eview==="list"?wordList(words):flashHTML(words,"E"+S.cat));
}
function renderRef(){
  return chips("rtab",[["pronouns","Pronouns"],["verbs","Verbs"],["extra","Extra words"]],S.rtab)+
    (S.rtab==="pronouns"?refPronouns():S.rtab==="verbs"?refVerbs():refExtra());
}

/* ---------- tests ---------- */
function mk(kind,big,bigAm,sub,correct,wrongs,optAm){
  const seen=new Set([correct.l]), opts=[correct];
  for(const w of shuffle(wrongs)){ if(opts.length>=4)break; if(!seen.has(w.l)){seen.add(w.l);opts.push(w);} }
  const o=shuffle(opts);
  return {type:"mc",kind,big,bigAm,sub,opts:o,ans:o.indexOf(correct),optAm};
}
const tag = (q,k) => { if(q) q.srs=k; return q; };   // which spaced-repetition item a question tests (srs.js)
const others8 = i => PR.map((_,j)=>j).filter(j=>j!==i);
const othersT = (t,i) => others8(i).filter(j=>t.am[j]!==t.am[i]);
function qTable(k,kind){
  const t=T[k], i=ri(NP), o=j=>({l:t.am[j],r:t.rom[j]});
  const rest=othersT(t,i);
  if(ri(2)) return mk(kind||t.title,tEn(t,i),false,"Choose the Persian",o(i),rest.map(o),true);
  return mk(kind||t.title,t.am[i],true,"What does this mean?",{l:tEn(t,i)},rest.map(j=>({l:tEn(t,j)})),false);
}
function qParts(k,kind){
  const p=PARTS[k], i=1+ri(PL.length-1), o=j=>({l:p.am[j],r:p.rom[j]});
  const rest=PL.map((_,j)=>j).filter(j=>j!==i&&p.am[j]!==p.am[i]).map(o);
  return mk(kind,p.am[0]+" → "+PL[i].toLowerCase(),true,"Choose this form of the verb",o(i),rest,true);
}
function qPronoun(){
  const type=ri(5), all=PR.concat(POLITE);
  if(type===0){const i=ri(all.length);return mk("Pronouns",all[i].am,true,"What does this mean?",{l:all[i].en},all.filter((_,j)=>j!==i).map(p=>({l:p.en})),false);}
  if(type===1){const i=ri(all.length);return mk("Pronouns",all[i].en,false,"Choose the Persian pronoun",{l:all[i].am,r:all[i].rom},all.filter((_,j)=>j!==i).map(p=>({l:p.am,r:p.rom})),true);}
  return qTable(["be","have","poss"][type-2]);
}
function qWord(words,kind,backup,w0){
  const w=w0||pick(words);
  let others=words.filter(x=>x[0]!==w[0]&&x[2]!==w[2]);
  if(others.length<6&&backup) others=others.concat(backup.filter(x=>x[0]!==w[0]&&x[2]!==w[2]));
  if(ri(2)) return tag(mk(kind,w[0],true,"What does this mean?",{l:w[2]},others.map(x=>({l:x[2]})),false),"w:"+w[0]);
  return tag(mk(kind,w[2],false,"Choose the Persian",{l:w[0],r:w[1]},others.map(x=>({l:x[0],r:x[1]})),true),"w:"+w[0]);
}
function qTypeWord(words,kind,w0){
  const w=w0||pick(words.filter(typable));
  return {type:"type",kind,big:w[2],sub:w[1],subRom:true,answer:w[0],rom:w[1],srs:"w:"+w[0]};
}
function qLesson(ns){
  const n=pick(ns), l=LMAP[n], kind="Unit "+n, r=Math.random();
  const tabs=l.notes.flatMap(x=>(x.tables||[]).map(k=>[0,k]).concat((x.parts||[]).map(k=>[1,k])));
  if(r<0.2) return qTypeWord(l.vocab,kind+" · type it");
  if(r>0.82&&sentOf([n]).length) return qSent([n],kind+" · sentence");
  if(tabs.length&&r<0.5){const t=pick(tabs);return t[0]?qParts(t[1],kind):qTable(t[1],kind);}
  return qWord(l.vocab,kind,lessonWords(FULL));
}
// Letters: look-alikes (same shape, different dots) make the best wrong answers. Several letters share a
// sound (s: س ص ث), so "choose the letter" names the letter as well as its sound.
function qFidRec(f0){
  const f=f0&&f0.snd?f0:pick(FID);
  const near=shuffle(FID.filter(x=>x.snd!==f.snd&&x.group===f.group)).concat(shuffle(FID.filter(x=>x.snd!==f.snd&&x.group!==f.group)));
  if(ri(2)){ const seen=new Set([f.snd]), wr=[]; near.forEach(x=>{if(!seen.has(x.snd)){seen.add(x.snd);wr.push({l:x.snd});}});
    return tag(mk("Letters",f.ch,true,"Which sound is this?",{l:f.snd},wr,false),"f:"+f.ch); }
  return tag(mk("Letters",f.nameRom+" · "+f.snd,false,"Choose the letter",{l:f.ch},near.map(x=>({l:x.ch})),true),"f:"+f.ch);
}
function qFidType(f0){
  const f=f0&&f0.snd?f0:pick(FID);
  return {type:"type",kind:"Letters · type it",big:f.nameRom+" · "+f.snd,sub:"Type this letter",answer:f.ch,srs:"f:"+f.ch};
}
function topic(id){
  if(id.startsWith("lis-")) return lsTopic(id);
  if(id.startsWith("dr-")) return drTopic(id);
  if(id==="fid-rec") return {name:"Recognise letters",desc:"See a letter, pick its sound, and the reverse",gen:qFidRec};
  if(id==="fid-type") return {name:"Type letters",desc:"Read a sound, type the letter",gen:qFidType};
  if(id==="fid-words") return {name:"Type words",desc:`Spell words from units 1–${LASTF} in Persian script`,gen:()=>qTypeWord(lessonWords(FULL),"Type the word")};
  if(id[0]==="L"&&id!=="Lall"){const n=+id.slice(1);return {name:"Unit "+n,desc:LMAP[n].title,gen:()=>qLesson([n])};}
  if(id[0]==="R"){const l=LMAP[+id.slice(1)];return {name:"Unit "+l.n+": review",desc:l.title,gen:()=>qLesson(l.review)};}
  if(id==="Lall") return {name:"All units so far",desc:`Units 1–${LASTF} mixed`,gen:()=>qLesson(FULL)};
  if(id==="pronouns") return {name:"Pronouns",desc:"Who, to be, to have, my / your / his",gen:qPronoun};
  if(id==="verbs-type") return {name:"Type verb forms",desc:"Read the person and tense, type the form in Persian",gen:()=>qVerbType()};
  if(id==="sent-order") return {name:"Build sentences",desc:`Put the words in order · ${SENT.length} sentences`,gen:()=>qOrder(SENT)};
  if(id==="build-verbs") return {name:"Verbs in sentences",desc:"Made-up sentences that practise verbs: get the right person, tense and verb",gen:()=>qBuildVerb()};
  if(id==="build-course") return {name:"Course sentences",desc:`Build the sentences from the course units · ${SENT.length} sentences`,gen:()=>qBuildCourse(SENT.filter(x=>!S.bs.upto||x.l<=S.bs.upto))};
  if(id==="sent-mean") return {name:"Sentence meanings",desc:"Read a whole sentence and pick its meaning",gen:()=>qSentMean(SENT)};
  if(id==="num-words") return {name:"Number words",desc:"Match numbers and their Persian words",gen:()=>qNumWord()};
  if(id==="num-sym") return {name:"Persian digits",desc:"Read and choose numbers in Persian digits",gen:qNumSym};
  if(id==="num-type") return {name:"Type number words",desc:"See a number, spell it in Persian",gen:qNumType};
  if(id==="num-pad") return {name:"Type Persian digits",desc:"See a number, tap it out in Persian digits",gen:qNumPad};
  if(id==="miss") return {name:"My mistakes",desc:"Things you got wrong, until you get each right three times"};
  if(id==="daily") return {name:"Today's session",desc:"20 mixed questions"};
  if(id==="due") return {name:"Review",desc:"Words, sentences and letters that are due to come back"};
  if(id==="verbs") return {name:"Verb conjugations",desc:`${VLIST.length} verbs, eleven tenses`,gen:qVerb};
  if(id==="extra") return {name:"Extra words",desc:`${ECATS.length} topics, ${EXTRA_ALL.length} words`,gen:()=>{const c=pick(ECATS);return qWord(EXTRA[c],c,EXTRA_ALL);}};
  return {name:"Everything mixed",desc:"Letters, course, pronouns and verbs",gen:()=>pick([qFidRec,qFidType,()=>qLesson(FULL),()=>qLesson(FULL),qPronoun,qVerb])()};
}
const QN=10;
// In a question about a letter, the letter's ▶ says its name (data-say is read by addSayButtons in audio.js).
const qLetSay = (q,t) => String(q.srs||"").startsWith("f:") ? ` data-say="${esc(letterSay(t))}"` : "";
const qAns = q => q.type==="mc"?q.opts[q.ans].l:q.answer;
const qKey = q => q.type+"|"+q.big+"|"+qAns(q);
/* sentences */
const sentOf = ns => SENT.filter(x=>ns.includes(x.l));
const sWords = x => x.am.replace(/[?!؟،؛.«»:]/g,"").split(" ").filter(Boolean);
function qOrder(pool,kind,x0){
  const long=pool.filter(x=>sWords(x).length>=3); if(!x0&&!long.length) return qSentMean(pool,kind);
  if(x0&&sWords(x0).length<3) return qSentMean(pool,kind,x0);
  const x=x0||pick(long), w=sWords(x), rw=x.rom.replace(/[?!.,;:"“”()…]/g,"").split(/\s+/).filter(Boolean);
  const t=orderTiles(w.map((am,j)=>({am,rom:rw.length===w.length?rw[j]:""})));
  return {type:"order",kind:kind||"Build the sentence",big:x.en,sub:"Tap the words in the right order",answer:w.join(" "),rom:x.rom,tiles:t.tiles,tileRom:t.tileRom,srs:"s:"+regW(x)};
}
function qSentMean(pool,kind,x0){
  const x=x0||pick(pool), rest=SENT.filter(y=>y.am!==x.am&&y.en!==x.en), near=rest.filter(y=>Math.abs(y.l-x.l)<=6);
  const others=near.length>=6?near:rest;
  if(ri(2)) return tag(mk(kind||"Sentences",x.am,true,"What does this mean?",{l:x.en},others.map(y=>({l:y.en})),false),"s:"+regW(x));
  return tag(mk(kind||"Sentences",x.en,false,"Choose the Persian",{l:x.am,r:x.rom},others.map(y=>({l:y.am,r:y.rom})),true),"s:"+regW(x));
}
// shuffle the words of a sentence into tiles (never left in the right order), each with its transcription
function orderTiles(words){
  let p=shuffle(words.slice()), g=0;
  while(words.length>1&&p.map(x=>x.am).join(" ")===words.map(x=>x.am).join(" ")&&g++<20) p=shuffle(words.slice());
  return {tiles:p.map(x=>x.am),tileRom:p.map(x=>tRom(x.am,x.rom))};
}
/* Transcription in tests follows the Transcription switch at the top, like everywhere else.
   Exceptions: tests of reading the letters themselves (letters, hear a letter), where the sound is the
   answer, so it only appears once you've answered. */
const tRom = (am,rom) => rom || (ETH_RE.test(am||"") ? romOf(am) : "");
const romTag = r => r ? `<small class="rom">${esc(r)}</small>` : "";
const qNoRom = q => !!(q.noRom || /^Letters|letters/i.test(q.kind||""));
// Persian inside an English line (like "رفتن · go"): each run of Persian followed by its transcription
const romRuns = s => esc(s).replace(/[\u0621-\u06CC][\u0621-\u06CC\u200c\s]*[\u0621-\u06CC]|[\u0621-\u06CC]/g, run => `<span class="am nosay">${run}</span> <span class="rom">${esc(romOf(run))}</span>`);
/* sentence builder (builder.js): one word at a time, from choices that change after each word,
   or (setting "All the words") every word of the sentence at once, to put in order */
const bsAll = q => q.type==="slot" && S.bs.how==="all";
function slotAsOrder(q){
  if(!q.tiles){ const t=orderTiles(q.words.map(w=>({am:w.am,rom:w.rom}))); q.tiles=t.tiles; q.tileRom=t.tileRom; }
}
function qBuild(x,kind){
  return {type:"slot",kind,big:x.en,sub:"Choose each word in turn",words:x.words,answer:x.words.map(w=>w.am).join(" "),rom:x.words.map(w=>w.rom).join(" ")};
}
function qBuildVerb(upto){ for(let g=0;g<40;g++){const x=bMakeVerbSentence(upto||S.bs.upto,S.bs.tenses); if(x) return qBuild(x,"Build it · verbs");} return qOrder(SENT); }
function qBuildCourse(pool,kind){ const ok=pool.filter(s=>bTokens(s).length>=2); if(!ok.length) return qSentMean(pool,kind); const x=pick(ok); return tag(qBuild(bCourseSentence(x),kind||"Build it · course"),"s:"+regW(x)); }
const qSent = (ns,kind) => ri(2)?qOrder(sentOf(ns),kind):qSentMean(sentOf(ns),kind);
/* every answer: moves its item between review boxes (srs.js), counts towards today's streak,
   and wrong answers also go on the mistakes list until answered right three times */
function record(q,ok){
  const sk=srsKeyOf(q); if(sk) srsAnswer(S.srs,sk,ok); srsActivity(S.srs);
  if(goalTick(S.goal,S.srs.act)&&S.quiz) S.quiz.goalHit=true;   // goal.js: reached today's goal with this answer
  const k=qKey(q), i=S.miss.findIndex(m=>m.k===k);
  if(!ok){ if(i>=0) S.miss[i].s=0; else {S.miss.unshift({k,q,s:0}); if(S.miss.length>150) S.miss.length=150;} }
  else if(i>=0){ if(++S.miss[i].s>=3) S.miss.splice(i,1); }
  save();
}
/* a question about one particular item, for reviews. Items you know well are sometimes typed instead of picked. */
function srsQuestion(k){
  const ix=srsIndex(), am=k.slice(2);
  if(k[0]==="l"){
    const x=lsItems(0,"both").find(y=>(y.wam||y.am)===am);
    const q=x&&(ri(2)?qListenMean(0,"both",x):qListenWord(0,"both",x));
    return q?tag(q,k):srsQuestion((ix["w:"+am]?"w:":"s:")+am);
  }
  const e=ix[k]; if(!e) return null;
  const strong=srsBox(S.srs,k)>=SRS_KNOWN;
  if(e.kind==="word"||e.kind==="extra"){
    if(strong&&typable(e.x)&&ri(5)<2) return qTypeWord(null,"Review · type it",e.x);
    return e.kind==="word"?qWord(LMAP[e.unit].vocab,"Review · unit "+e.unit,lessonWords(FULL),e.x):qWord(EXTRA_ALL,"Review · extra words",null,e.x);
  }
  if(e.kind==="sent") return ri(2)||strong?qOrder(SENT,"Review · sentence",e.x):qSentMean(SENT,"Review · sentence",e.x);
  if(e.kind==="verb"){ const vp=verbPool(upto()).find(p=>p[0]===e.x); return vp?(strong&&ri(2)?qVerbType(vp[0],vp[1]):qVerb(vp[0],vp[1])):qVerb(e.x); }
  if(e.kind==="letter") return ri(2)?qFidType(e.x):qFidRec(e.x);
  return null;
}
const srsQs = (keys,max) => { const out=[]; for(const k of keys){ if(out.length>=max) break; const q=srsQuestion(k); if(q) out.push(tag(q,k)); } return out; };
// words and sentences not met yet, from units 1 to N, earliest unit first
function srsNew(N,max){
  const ix=srsIndex();
  return Object.keys(ix).filter(k=>(ix[k].kind==="word"||ix[k].kind==="sent")&&ix[k].unit&&ix[k].unit<=N&&!S.srs.it[k]&&(ix[k].kind!=="word"||ix[k].x[0].length>1))
    .sort((a,b)=>ix[a].unit-ix[b].unit||(ix[a].kind==="word"?0:1)-(ix[b].kind==="word"?0:1)).slice(0,max);
}
function fresh(q){
  q=JSON.parse(JSON.stringify(q));
  if(q.type==="mc"){const c=q.opts[q.ans]; q.opts=shuffle(q.opts); q.ans=q.opts.indexOf(c);}
  if(q.type==="order"){let g=0; do q.tiles=shuffle(q.tiles); while(q.tiles.join(" ")===q.answer&&g++<20);}
  return q;
}
/* daily session */
const today = () => {const d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();};
const upto = () => S.upto || Math.max(1,...FULL.filter(n=>S.best["L"+n]!=null));
// the unit where each tense is first taught (99 = not in the course yet)
const TMIN={pres:8,presNeg:8,past:9,pastNeg:9,cmd:12,cmdNeg:12,subj:13,prog:17,impf:17,perf:18,fut:99};
function verbPool(N){
  const vs=VLIST.filter(v=>v.lesson<=N).map(v=>[v,vTenses(v).filter(t=>v.fixed?v.lesson<=N&&(t[0]!=="past"&&t[0]!=="pastNeg"||N>=TMIN.past):TMIN[t[0]]<=N)]).filter(x=>x[1].length);
  return vs;
}
function dailyQs(){
  const N=upto(), done=FULL.filter(n=>n<=N), recent=done.slice(-5), sp=SENT.filter(x=>x.l<=N), vp=verbPool(N);
  const lessonQ=ns=>()=>qLesson(ns), verbQ=typed=>()=>{ if(!vp.length) return qLesson(recent); const x=pick(vp); return typed?qVerbType(x[0],x[1]):qVerb(x[0],x[1]); };
  const sentQ=order=>()=>sp.length?(order?qOrder(sp):qSentMean(sp)):qLesson(done);
  const lis=g=>()=>g(N)||qLesson(recent);
  const gens=[lis(qListenMean),lis(qListenWord),()=>qNumWord(N<11?10:100),qFidRec,qFidType,qFidRec,lessonQ(recent),lessonQ(recent),lessonQ(recent),lessonQ(recent),lessonQ(done),lessonQ(done),lessonQ(done),verbQ(0),verbQ(0),verbQ(1),sentQ(1),()=>N>=8?qBuildVerb(N):qLesson(done),sentQ(0)];
  // first whatever is due for review (up to 12), then a few saved mistakes, then up to 4 new words and sentences, then a mix
  const qs=srsQs(srsDue(S.srs),12), items=new Set(qs.map(q=>q.srs));
  shuffle(S.miss).filter(m=>{const k=srsKeyOf(m.q);return !k||!items.has(k);}).slice(0,Math.max(0,Math.min(3,16-qs.length))).forEach(m=>{const q=fresh(m.q);qs.push(q);const k=srsKeyOf(q);if(k)items.add(k);});
  srsQs(srsNew(N,Math.min(4,20-qs.length)),4).forEach(q=>{q.kind="New · "+q.kind.replace(/^Review · /,"");qs.push(q);items.add(q.srs);});
  const seen=new Set(qs.map(qKey));
  gens.push(...Array(20).fill(lessonQ(done)));
  for(const g of gens){ if(qs.length>=20) break; let n=0; while(n++<30){const q=g(), k=qKey(q), sk=q&&q.srs; if(!seen.has(k)&&!(sk&&items.has(sk))){seen.add(k);if(sk)items.add(sk);qs.push(q);break;}} }
  return shuffle(qs);
}
function dailyCard(){
  const N=upto(), done=S.day===today();
  const due=srsDue(S.srs).length;
  return `<div class="daily"><div><b>Today's session</b><small>${done?"Done today. Do another whenever you like.":"20 mixed questions: "+(due?plural(due,"review")+" due, then new words, verbs, sentences and letters":"letters, words, verbs, sentences"+(S.miss.length?" and your mistakes":""))}</small></div>
   <label class="sel">I'm up to <select id="upto">${FULL.map(n=>`<option value="${n}" ${n===N?"selected":""}>Unit ${n}</option>`).join("")}</select></label>
   <button class="btn primary wide" data-act="start" data-v="daily">${done?"Another session":"Start"}</button></div>`;
}
function startQuiz(id){
  let qs=[];
  if(id==="miss") qs=shuffle(S.miss).slice(0,QN).map(m=>fresh(m.q));
  else if(id==="due") qs=srsQs(srsDue(S.srs),QN);
  else if(id==="daily") qs=dailyQs();
  else{ const seen=new Set(), t=topic(id); let guard=0;
    while(qs.length<QN&&guard++<300){const q=t.gen(); if(!q) break; const key=qKey(q); if(!seen.has(key)){seen.add(key);qs.push(q);}} }
  if(!qs.length) return;
  qs=qs.map(ansStyle);
  S.quiz={id,qs,n:qs.length,i:0,score:0,picked:null,typed:"",built:[],result:null,misses:[],done:false,slot:null};
  S.kb.cons=null;
}
/* Typed answers. With the "Answer by" setting on Type it (or A mix, about half the time), a question that
   would be "tap a choice" is asked as "type the answer" instead, where that makes sense:
   - Persian answers of up to three words are typed in Persian, on the on-screen keys (or the phone's own);
   - English answers of up to four words are typed on the phone's keyboard. Bits in brackets, "to", "a" and
     "the" don't matter, any one of several meanings ("big, large") counts, and one small slip in a longer
     word is let through with a spelling note. If you typed another fair meaning, "I was right" counts it.
   Letter-reading tests, listening, numerals, clock and price questions always stay as choices. */
const enNorm=s=>String(s).toLowerCase().replace(/\([^)]*\)/g," ").replace(/[’‘]/g,"'").replace(/[^a-z0-9' ]+/g," ").replace(/\s+/g," ").trim().replace(/^(to|a|an|the) /,"");
const enAlts=s=>String(s).replace(/\([^)]*\)/g," ").split(/[,;/]| or /).map(enNorm).filter(Boolean).concat([enNorm(s)]);
function lev(a,b){ let p=Array.from({length:b.length+1},(_,j)=>j);
  for(let i=1;i<=a.length;i++){ const c=[i]; for(let j=1;j<=b.length;j++) c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1)); p=c; }
  return p[b.length]; }
// "ok", "near" (one small slip: counted as right) or "no"
function enMatch(typed,ans){
  const t=enNorm(typed), alts=enAlts(ans); if(!t) return "no";
  if(alts.includes(t)) return "ok";
  return alts.some(x=>x.length>=5&&lev(t,x)<=(x.length>=9?2:1)) ? "near" : "no";
}
const GENERIC_SUB=/^(What does this mean\?|Choose the Persian.*|Choose the letter)$/;
function typeIt(q){
  if(!q||q.type!=="mc"||q.listen||q.clock||q.parts||q.ansParts||q.num||qNoRom(q)) return q;
  const o=q.opts[q.ans], ans=String(o.l), keep=q.sub&&!GENERIC_SUB.test(q.sub)?q.sub:"";
  if(/…|\.\.\.|_|[۰-۹]/.test(ans)) return q;
  const base={type:"type",kind:q.kind,big:q.big,bigAm:q.bigAm,bigRom:q.bigRom,srs:q.srs,from:q};
  if(q.optAm){
    if(!ETH_RE.test(ans)||ans.trim().split(/\s+/).length>3) return q;
    return Object.assign(base,{sub:keep?keep+" · type it":"Type it in Persian",answer:ans,rom:o.r||tRom(ans)});
  }
  if(ETH_RE.test(ans)||enNorm(ans).split(" ").length>4) return q;
  return Object.assign(base,{en:1,sub:keep?keep+" · type it":"Type what it means in English",answer:ans});
}
const ansStyle=q=>{ if(q&&q.from) q=fresh(q.from); return S.ans==="type"||(S.ans==="mix"&&ri(2))?typeIt(q):q; };
const ansBar=()=>`<div class="bar ansbar"><span class="count">Answer by</span>${mini("ans-how",ANS_HOW,S.ans)}</div>`;
function enInHTML(Q){
  const done=Q.result!==null;
  return `<input class="tin en ${Q.result==="ok"?"ok":Q.result==="no"?"no":""}" id="tin" value="${esc(Q.typed)}" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" aria-label="Your answer in English" placeholder="Type the meaning in English" ${done?"readonly":""}>`+
    (done?"":`<button class="btn primary wide" data-act="k-check" style="margin-top:8px">Check</button>`);
}
/* The Test tab: an overview (today's session, mistakes, review, then a card for each kind of test),
   and one page per kind. The sections are also listed across the top, so you can jump between them. */
const noH3 = h => h.replace(/^\s*<h3[^>]*>.*?<\/h3>/, "");
const TSECS = [
  ["listen","🎧","Listening","Hear Persian and pick the meaning, choose what you heard, type it, or name a letter.",()=>LS_TESTS.length,()=>noH3(lsMenu())],
  ["fidel","<span class=\"am nosay\">الف</span>","Alphabet","Read and type the letters of the alphabet, then whole words.",()=>3,()=>tStack(["fid-rec","fid-type","fid-words"])],
  ["units","📘","Units","A test for each course unit, the review units, and one across the whole course.",()=>LESSONS.length+1,()=>tStack(LESSONS.map(l=>(l.review?"R":"L")+l.n).concat("Lall"))],
  ["num","🔢","Numbers","Number words and the Persian digits, both ways round.",()=>NTESTS.length,()=>tStack(NTESTS)],
  ["sent","🧩","Sentences","Build Persian sentences word by word, or pick what a sentence means.",()=>3,()=>bsIntro()+`<div class="regbar"><span class="count">Course sentences</span>${regTestMini()}</div>`+tStack(["build-course","build-verbs","sent-mean"])+bsHTML(true)],
  ["dlg","💬","Dialogues","Hear one side of a short conversation and answer as the other person.",()=>DIALOGUES.length,()=>noH3(dgMenu())],
  ["general","📋","General practice","Pronouns, verbs, verb forms, extra words, and everything mixed.",()=>5,()=>tStack(["pronouns","verbs","verbs-type","extra","mixed"])],
  ["everyday","🕒","Everyday Persian","Tests on telling the time, prices in tomans, and dates in the Persian calendar.",()=>Object.keys(DR_TESTS).length,()=>drMenu()],
  ["games","🎲","Games","Matching pairs, a 60-second speed round and letter bingo.",()=>3,()=>gmMenu(),"game"]
];
const tItem=id=>{const t=topic(id);return `<button class="topic" data-act="start" data-v="${id}"><b>${esc(t.name)}</b><small>${esc(t.desc)}</small>${bestChip(id)}</button>`;};
const tStack=ids=>`<div class="stack">${ids.map(tItem).join("")}</div>`;
function testMenu(){
  const sec=TSECS.find(x=>x[0]===S.tsec);
  let h=chips("tsec",[["all","Overview"]].concat(TSECS.map(x=>[x[0],x[2]])),sec?sec[0]:"all").replace(/class="chips[^"]*"/,'class="chips tsecs"');
  if(sec){
    return h+`<div class="tsechead"><h2>${sec[2]}</h2><p class="lead">${esc(sec[3])}</p></div>`+(["stories","games","listen"].includes(sec[0])?"":ansBar())+sec[5]()+
      `<button class="back" data-act="tsec" data-v="all">‹ All kinds of test</button>`;
  }
  h+=`<h2>Test yourself</h2><p class="lead">Each test has ${QN} questions. Your best score is kept${cloudOn()?"":" on this device"}.</p>${ansBar()}${dailyCard()}
   <div class="stack duo" style="margin-top:10px"><button class="topic" data-act="start" data-v="miss" ${S.miss.length?"":"disabled"}><b>My mistakes</b><small>${S.miss.length?"Each one stays until you get it right three times":"Nothing to review. Wrong answers from any test are kept here."}</small><span class="best"><strong>${S.miss.length}</strong>to review</span></button>${dueButton()}</div>
   <h3>Choose a kind of test</h3>
   <div class="tgrid">${TSECS.map(([id,icon,name,desc,n,,unit])=>`<button class="tcard" data-act="tsec" data-v="${id}"><span class="ticon" aria-hidden="true">${icon}</span><b>${name}</b><small>${esc(desc)}</small><span class="tn">${plural(n(),unit||"test")} ›</span></button>`).join("")}</div>`;
  return h;
}
function dueButton(){
  const n=srsDue(S.srs).length, f=srsForecast(S.srs,2)[1];
  return `<button class="topic" data-act="start" data-v="due" ${n?"":"disabled"}><b>Review</b><small>${n?"Words, sentences and letters due to come back today. Up to "+QN+" at a time.":"Nothing due right now."+(f?" "+plural(f,"item")+" tomorrow.":"")}</small><span class="best"><strong>${n}</strong>due</span></button>`;
}
/* sentence builder: what it is, then its settings (how the words are given, what the wrong choices are,
   how many, which units and tenses, and the Transcription switch) */
const BS_HOW=[["all","All the words","Every word of the sentence is there from the start, mixed up. Tap them in the right order."],
  ["step","One word at a time","Choose each word in turn from a few choices, which change after every word. Harder: you have to recall each word, not just order them."]];
const BS_MODES=[["forms","Same word","Only other forms of the right word: the verb in other persons and tenses. Good for learning how forms change."],
  ["mixed","Mixed","Other forms of the word, plus other words of the same kind (other verbs, pronouns, nouns)."],
  ["any","Any word","Words from anywhere in the course, so you need to know what each one means."]];
function bsIntro(){
  const tried=["build-course","build-verbs","sent-order"].some(k=>S.best[k]!=null);
  return `<details class="note bintro"${tried?"":" open"}><summary><b>How sentence building works</b></summary>
    <p>You see a sentence in English and make it in Persian by tapping the Persian words in the right order (right to left). After each sentence you see and can hear the whole thing.</p>
    <p><b>Why it helps:</b> Persian puts words in a different order from English (the verb comes last: <i>I tea drink</i>), and one verb changes its ending for who does it and when. Building sentences yourself practises both, and pulls together the words, verbs and grammar from the units.</p>
    <ul>
      <li><b>Course sentences</b> are the sentences from the course units.</li>
      <li><b>Verbs in sentences</b> are new sentences made for you each time, so you have to get the verb right for the person (I, you, she…) and the tense (did, does, will, don't).</li>
      <li><b>Sentence meanings</b> shows a whole sentence: pick what it means.</li>
    </ul>
    <p><b>Make it easier or harder</b> with the settings below:</p>
    <ul>
      <li><b>All the words</b> (easier): every word is there, you just put them in order.</li>
      <li><b>One word at a time</b> (harder): pick each word from a few choices that change after every word. <b>Wrong choices</b> and <b>Choices for each word</b> set how tricky those are.</li>
      <li><b>Transcription</b> shows each Persian word in English letters too. Turn it off when you can read the script. It is the same switch as at the top of the app, and it works in every test.</li>
      <li><b>Units</b> keeps to the units you've reached. <b>Tenses</b> picks which verb forms you practise.</li>
    </ul></details>`;
}
function bsHTML(page){
  const B=S.bs, h0=BS_HOW.find(x=>x[0]===B.how)||BS_HOW[1], m=BS_MODES.find(x=>x[0]===B.mode)||BS_MODES[1];
  return `<div class="note bset"><h4>${page?"Settings for building sentences":"Settings"}</h4>
    <p class="count">How the words are given</p>${mini("bs-how",BS_HOW.map(x=>[x[0],x[1]]),B.how)}<p class="count bhelp">${steady(BS_HOW.map(x=>esc(x[2])),BS_HOW.indexOf(h0))}</p>`+
    (B.how==="step"?`<p class="count">Wrong choices</p>${mini("bs-mode",BS_MODES.map(x=>[x[0],x[1]]),B.mode)}<p class="count bhelp">${steady(BS_MODES.map(x=>esc(x[2])),BS_MODES.indexOf(m))}</p>
    <p class="count">Choices for each word</p>${mini("bs-n",[2,3,4,6].map(n=>[String(n),String(n)]),String(B.n))}`:"")+`
    <p class="count">Transcription</p>${mini("bs-rom",[["on","Show"],["off","Hide"]],S.rom?"on":"off")}<p class="count bhelp">${steady(["Each Persian word also shows in English letters. Easier if you're still learning to read the script.","Persian shows in its own script only. Harder: you read the letters yourself."].map(x=>x+" Same as the Transcription switch at the top."),S.rom?0:1)}</p>
    <p class="count">Word by word</p>${mini("bs-gloss",[["on","Show"],["off","Hide"]],S.gloss?"on":"off")}<p class="count bhelp">After each answer, the English meaning shows under each Persian word, in Persian word order, so you can see how the sentence is built.</p>
    <p class="count">Units</p><select id="bs-upto" class="sel" aria-label="Units"><option value="0">All units</option>${FULL.map(n=>`<option value="${n}" ${B.upto===n?"selected":""}>Units 1 to ${n}</option>`).join("")}</select>
    <p class="count">Tenses</p><div class="chips wrapchips">${TENSES.filter(t=>B_TENSES.includes(t[0])).map(t=>`<button class="chip" data-act="bs-tense" data-v="${t[0]}" aria-selected="${B.tenses.includes(t[0])}">${esc(t[1])}</button>`).join("")}</div>
    <p class="count bhelp">Tenses set which verb forms the made-up sentences use, and which tenses appear as wrong choices.</p></div>`;
}
function bsChanged(){ save(); const Q=S.quiz; if(Q&&Q.slot&&Q.result===null){Q.slot.opts=null;Q.slot.bad=[];} }
/* sentence builder: the slots filled so far, then fresh choices for the next one */
function slotHTML(Q,q){
  const W=q.words, done=Q.result!==null;
  if(!Q.slot) Q.slot={n:0,opts:null,bad:[],errs:[]};
  const st=Q.slot; if(!done&&!st.opts) st.opts=bOptions(W[st.n],S.bs);
  // the box has room for the finished sentence from the start (an unseen copy sits behind it)
  const word=w=>`<span class="tile am filled">${esc(w.am)}${romTag(tRom(w.am,w.rom))}</span>`;
  let h=`<div class="steady"><div class="built slots ${done?(Q.result==="ok"?"right":"wrong"):""}">`+W.map((w,j)=>
    j<st.n?word(w)
    :`<span class="tile gap ${j===st.n&&!done?"now":""}" aria-label="${j===st.n?"next word":"word to come"}">${j===st.n&&!done?"?":"…"}<small class="rom inv" aria-hidden="true">a</small></span>`).join("")+`</div><div class="built slots inv" aria-hidden="true">${W.map(word).join("")}</div></div>`;
  if(!done){
    h+=`<div class="bar" style="margin:10px 0 0"><span class="count">Word ${st.n+1} of ${W.length}</span><button class="link" data-act="bs-open">${S.bsOpen?"Hide settings":"Settings"}</button></div><div class="tiles slot-opts">`+st.opts.map((o,j)=>{const bad=st.bad.includes(j);
      return `<button class="tile am ${bad?"no":""}" data-act="s-pick" data-v="${j}" ${bad?"disabled":""}>${esc(o.am)}${romTag(tRom(o.am,o.rom))}</button>`;}).join("")+`</div>`;
  }
  if(!done&&S.bsOpen) h+=bsHTML();
  return h;
}
function slotPick(Q,j){
  const q=Q.qs[Q.i], st=Q.slot, o=st.opts[j]; if(!o||st.bad.includes(j)) return;
  if(!o.ok){ st.bad.push(j); st.errs.push(o.am); return; }
  st.n++; st.bad=[]; st.opts=null;
  if(st.n===q.words.length){
    Q.result=st.errs.length?"no":"ok";
    if(Q.result==="ok")Q.score++; else Q.misses.push({q,p:st.errs.join(" · ")});
    record(q,Q.result==="ok");
  }
}
function renderTest(){
  const Q=S.quiz;
  if(!Q&&G) return gmRender();   // a game (games.js)
  if(!Q) return testMenu();
  const tp=topic(Q.id), QN=Q.n;
  if(Q.done){
    const msg=Q.score===QN?"Perfect score.":Q.score>=QN*.8?"Strong result.":Q.score>=QN*.5?"Good start. Review the ones below.":"Go back over the notes, then try again.";
    let h=`<div class="score"><div class="count">${esc(tp.name)}</div><div class="n">${Q.score}/${QN}</div><p style="margin:6px auto">${msg}</p>${goalAfter(S.goal,S.srs.act,Q.goalHit)}</div>`;
    if(Q.misses.length){h+=`<h3>To review</h3><div class="tbl">`;
      Q.misses.forEach(m=>{const q=m.q, am=!q.en&&(q.type!=="mc"||q.optAm), rom=q.type!=="mc"?q.rom:q.opts[q.ans].r;
        if(q.listen){ h+=`<div class="miss">🔊 <span class="am">${esc(q.listen)}</span>`+(q.heardRom?` <span class="rom">${esc(q.heardRom)}</span>`:"")+(q.heardEn?` · ${esc(q.heardEn)}`:"")+
          `<br><span class="count">You ${q.type==="type"?"typed":"chose"} <s class="${am?"am":""}">${esc(m.p||"nothing")}</s></span></div>`; return; }
        h+=`<div class="miss"><span class="${q.bigAm?"am":""}"${qLetSay(q,q.big)}>${esc(q.big)}</span> → <b class="${am?"am":""}"${qLetSay(q,qAns(q))}>${esc(qAns(q))}</b>`+(rom?` <span class="rom">${esc(rom)}</span>`:"")+
           `<br><span class="count">You ${q.type==="type"?"typed":q.type==="order"||m.built?"built":q.type==="slot"?"also tried":"chose"} <s class="${am?"am":""}">${esc(m.p||"nothing")}</s></span></div>`;});
      h+=`</div>`;}
    return h+`<div class="stack" style="margin-top:16px">${Q.id==="miss"&&!S.miss.length||Q.id==="due"&&!srsDue(S.srs).length?"":`<button class="btn primary wide" data-act="start" data-v="${Q.id}">${Q.id==="miss"?"More mistakes":Q.id==="due"?"Review more":Q.id==="daily"?"Another session":"Try again"}</button>`}<button class="btn wide" data-act="mode" data-v="prog">See my progress</button><button class="btn wide" data-act="quit">Choose another test</button></div>`;
  }
  const q=Q.qs[Q.i], answered=q.type==="mc"?Q.picked!==null:Q.result!==null;
  const bigR=!q.listen&&!qNoRom(q)&&q.bigAm?tRom(q.big,q.bigRom):"";
  if(bsAll(q)) slotAsOrder(q);
  let h=`<div class="prog"><i style="width:${(Q.i+(answered?1:0))/QN*100}%"></i></div>
   <div class="bar" style="margin:0"><span class="count">Question ${Q.i+1} of ${QN}</span><button class="link" data-act="quit">End test</button></div>
   <div class="q ${q.type==="type"&&!q.listen?"slim":""} ${q.listen?"lsq":""}">`+(q.listen?lsHead(q,answered):`<div class="kind">${esc(q.kind)}</div><div class="big ${q.bigAm?"am":""} ${q.kind==="Letters"&&!answered||q.parts?"nosay":""}"${qLetSay(q,q.big)}>${esc(q.big)}${q.kind==="Letters"&&!answered&&q.bigAm&&canSay(letterSay(q.big))?`<span class="say inv" aria-hidden="true">▶</span>`:""}</div>${bigR?`<div class="rom bigrom">${esc(bigR)}</div>`:""}${q.clock?clockSVG(q.clock[0],q.clock[1],92):""}${q.parts?drSayBtn(q.parts):""}<div class="sub ${q.subRom?"rom":""}">${bsAll(q)?"Tap the words in the right order":!q.subRom&&!qNoRom(q)&&ETH_RE.test(q.sub||"")?romRuns(q.sub):esc(q.sub)}</div>`)+`</div>`;
  let ok;
  if(q.type==="type"){
    if(q.en) h+=enInHTML(Q); else if(!answered) h+=kbHTML(Q); ok=Q.result==="ok";
  }else if(q.type==="slot"&&!bsAll(q)){
    ok=Q.result==="ok"; h+=slotHTML(Q,q);
  }else if(q.type==="order"||q.type==="slot"){
    ok=Q.result==="ok";
    const tr=j=>romTag(q.tileRom?q.tileRom[j]:tRom(q.tiles[j]));
    h+=`<div class="built ${answered?(ok?"right":"wrong"):""}">`+Q.built.map((j,p)=>`<button class="tile am" data-act="o-rem" data-v="${p}" ${answered?"disabled":""}>${esc(q.tiles[j])}${tr(j)}</button>`).join("")+
      // the words still to come, unseen, so the box is the size of the whole sentence from the start
      q.tiles.map((w,j)=>Q.built.includes(j)?"":`<button class="tile am inv" disabled aria-hidden="true">${esc(w)}${tr(j)}</button>`).join("")+(Q.built.length?"":`<span class="count bempty">Your sentence appears here</span>`)+`</div>`;
    if(q.type==="slot") h+=`<div class="bar ${inv(!answered)}" style="margin:10px 0 0"><span class="count">Put the ${q.tiles.length} words in order</span><button class="link" data-act="bs-open">${S.bsOpen?"Hide settings":"Settings"}</button></div>`;
    h+=`<div class="tiles">`+q.tiles.map((w,j)=>`<button class="tile am ${Q.built.includes(j)?"used":""}" data-act="o-add" data-v="${j}" ${answered||Q.built.includes(j)?"disabled":""}>${esc(w)}${tr(j)}</button>`).join("")+`</div>`;
    if(!answered) h+=`<button class="btn primary wide" data-act="o-check" style="margin-top:14px" ${Q.built.length===q.tiles.length?"":"disabled"}>Check</button>`;
    if(q.type==="slot"&&!answered&&S.bsOpen) h+=bsHTML();
  }else{
    h+=`<div class="stack">`; ok=Q.picked===q.ans;
    q.opts.forEach((o,j)=>{
      const cls=answered?(j===q.ans?" right":j===Q.picked?" wrong":""):"";
      h+=`<button class="opt${cls}" data-act="ans" data-v="${j}" ${answered?"disabled":""}>`+
         (q.optAm?`<span class="am">${esc(o.l)}</span>`+(answered?(o.r?`<span class="rom">${esc(o.r)}</span>`:""):qNoRom(q)?(o.r?`<span class="rom inv" aria-hidden="true">${esc(o.r)}</span>`:""):(r=>r?`<span class="rom">${esc(r)}</span>`:"")(tRom(o.l,o.r))):`<span>${esc(o.l)}</span>`)+`</button>`;
    });
    h+=`</div>`;
  }
  if(answered){
    const after=`<p class="fb ${ok?"good":"bad"}">${ok&&Q.near?`Correct. Check the spelling: <b>${esc(q.answer)}</b>`:ok&&q.en&&Q.typed&&enNorm(Q.typed)!==enNorm(q.answer)?`Correct. In full: <b>${esc(q.answer)}</b>`:ok?"Correct":q.type==="slot"&&Q.slot&&!bsAll(q)?`Built, with ${Q.slot.errs.length} wrong ${Q.slot.errs.length===1?"pick":"picks"}. The sentence is:`:q.type==="order"||q.type==="slot"?"Not quite. The right order is:":q.type==="type"&&q.en?`Not quite. It is <b>${esc(q.answer)}</b>`:q.type==="type"?`Not quite. It is <span class="am"${qLetSay(q,q.answer)}>${esc(q.answer)}</span>`:"Not quite. The answer is highlighted in green."}</p>${q.type==="order"||q.type==="slot"?`<p class="ans"><span class="am">${esc(q.answer)}</span><span class="rom">${esc(q.rom)}</span></p>`:""}
${q.parts&&q.bigRom?`<p class="drans"><span class="am nosay norom-auto">${esc(q.parts.join(" "))}</span>${drSayBtn(q.parts)}${bigR?"":` <span class="rom">${esc(q.bigRom)}</span>`}</p>`:""}${q.ansParts?`<p class="drans">${drSayBtn(q.ansParts,"Hear the answer")}</p>`:""}
${q.en&&!ok&&Q.typed.trim()?`<button class="link" data-act="t-own">I was right: count it</button>`:""}
${glossQHTML(q)}
        <button class="btn primary wide" data-act="next" style="margin-top:12px">${Q.i===QN-1?"See result":"Next question"}</button>`;
    h+=q.type==="type"&&!q.en?kbHTML(Q,false,after):after;
  }
  return h;
}

/* ---------- profiles and backups ---------- */
const plural=(n,w)=>n+" "+(n===1?w:w==="story"?"stories":w+"s");
function statLine(d){
  d=d||{}; const t=Object.keys(d.best||{}).length, m=(d.miss||[]).length, it=d.srs&&d.srs.it?Object.values(d.srs.it):[], ms=it.filter(r=>r[0]>=SRS_MASTER).length;
  const k=goalStreak(goalClean(d.goal),d.srs&&d.srs.act||{}), sk=k.now?goalStreakText(k)+", ":"";
  return t||m||it.length ? sk+plural(t,"test")+" with scores"+(it.length?", "+it.length+" items met"+(ms?" ("+ms+" mastered)":""):"")+(m?", "+plural(m,"mistake")+" to review":"") : "No scores yet";
}
function renderWho(){
  const L=PROF.list(), P=S.pf;
  let h=`<h2>${L.length?"Who's practising?":"What's your name?"}</h2><p class="lead">${L.length?"Each person has their own scores, mistakes and settings.":"Type your name to start. If other people use this device they can add their own name later, and everyone's progress is kept separately."}</p>`;
  if(L.length) h+=`<div class="stack" style="margin-top:14px">`+L.map(p=>`<button class="topic" data-act="pf-use" data-v="${p.id}"><b>${esc(p.name)}</b><small>${esc(statLine(PROF.load(p.id)))}</small></button>`).join("")+`</div><h3>Someone new</h3>`;
  h+=`<div class="ntry pfrow"><input id="pf-add" type="text" maxlength="${NAME_MAX}" autocomplete="off" placeholder="Name (up to ${NAME_MAX} letters)" value="${esc(P.add)}"><button class="btn primary" data-act="pf-add">${L.length?"Add":"Start"}</button></div>`;
  if(!L.length) h+=`<p class="count" style="margin-top:14px">Moving from another device? ${cloudOn()?`<button class="link" data-act="mode" data-v="me">Sign in</button> or <button class="link" data-act="mode" data-v="me">restore a backup</button>`:`<button class="link" data-act="mode" data-v="me">Restore a backup</button>`}</p>`;
  return h;
}
function renderMe(){
  const P=S.pf, cur=PROF.cur(), L=PROF.list();
  let h=`<h2>Profiles</h2><p class="lead">Each person has their own scores, mistakes and settings on this device.${L.length>1?" Tap a name to switch.":""}${cloudOn()?` To use your progress on another phone or computer, <button class="link" data-act="cl-jump">sign in</button> or make a backup.`:""}</p><div class="stack" style="margin-top:14px">`;
  L.forEach(p=>{ const on=cur&&p.id===cur.id;
    h+=`<button class="topic${on?" on":""}" data-act="pf-use" data-v="${p.id}"><b>${esc(p.name)}</b><small>${esc(statLine(PROF.load(p.id)))}</small><span class="best">${on?"<strong>✓</strong>using now":"switch"}</span></button>`; });
  h+=`</div>`;
  if(cur){
    if(P.ren!==null) h+=`<div class="ntry pfrow" style="margin-top:10px"><input id="pf-ren" type="text" maxlength="${NAME_MAX}" autocomplete="off" value="${esc(P.ren)}"><button class="btn primary" data-act="pf-ren-ok">Save</button><button class="btn" data-act="pf-ren-x">Cancel</button></div>`;
    else if(P.del) h+=`<div class="note warn"><p>Delete ${esc(cur.name)} and all their progress from this device${cloudOn()&&cloudSignedIn()?" and from your account":""}? This can't be undone, so download a backup first if you might want it.</p><div class="pfrow" style="margin-top:8px"><button class="btn danger" data-act="pf-del-ok">Delete</button><button class="btn" data-act="pf-del-x">Cancel</button></div></div>`;
    else h+=`<div class="bar" style="justify-content:flex-start;gap:16px"><button class="link" data-act="pf-ren">Rename ${esc(cur.name)}</button><button class="link" data-act="pf-del">Delete ${esc(cur.name)}</button></div>`;
  }
  h+=`<h3>Add someone</h3><div class="ntry pfrow"><input id="pf-add" type="text" maxlength="${NAME_MAX}" autocomplete="off" placeholder="Name (up to ${NAME_MAX} letters)" value="${esc(P.add)}"><button class="btn primary" data-act="pf-add">Add</button></div>`;
  h+=cloudHTML();   // optional account (cloud.js); empty until Firebase is set up
  if(cur){
    h+=`<h3>Back up or move to another device</h3><div class="note"><p>${cloudOn()?"No account? ":""}Save ${esc(cur.name)}'s progress as a file or a code. On the other phone or computer, open this app, go to Profiles and restore it.</p>
      <div class="pfrow" style="margin-top:10px"><button class="btn" data-act="pf-file">Download backup file</button><button class="btn" data-act="pf-code">Show backup code</button></div>`;
    if(P.code) h+=`<textarea id="pf-codebox" class="codebox" readonly rows="4">${esc(P.code)}</textarea><div class="pfrow"><button class="btn primary" data-act="pf-copy">Copy code</button></div>`;
    if(P.msg) h+=`<p class="count" role="status">${esc(P.msg)}</p>`;
    h+=`</div>`;
  }
  h+=`<h3>Restore a backup</h3><div class="note">`;
  if(P.incoming){
    const b=P.incoming, same=PROF.byName(b.name), when=new Date(b.saved);
    h+=`<p><b>Backup of ${esc(b.name)}</b>${isNaN(when)?"":", saved "+esc(when.toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"}))}. ${esc(statLine(b.data))}.</p><div class="pfrow" style="margin-top:10px">`+
      (same?`<button class="btn primary" data-act="pf-in-replace">Replace ${esc(same.name)}'s progress</button><button class="btn" data-act="pf-in-new">Add as a new profile</button>`:`<button class="btn primary" data-act="pf-in-new">Add ${esc(b.name)}</button>`)+
      `<button class="btn" data-act="pf-in-x">Cancel</button></div>`;
  }else{
    h+=`<p>Paste a backup code, or choose a backup file.</p><textarea id="pf-in" class="codebox" rows="3" placeholder="Paste code here">${esc(P.inText)}</textarea>
      <div class="pfrow"><button class="btn primary" data-act="pf-in-read">Restore code</button><label class="btn filebtn">Choose file<input type="file" id="pf-infile" accept=".json,.txt,application/json,text/plain"></label></div>`;
    if(P.inErr) h+=`<p class="count bad" role="alert">${esc(P.inErr)}</p>`;
  }
  return h+`</div>`+recHTML()+offlineHTML();
}
function useProfile(id){ recCount=null; keep(); PROF.use(id); applyData(PROF.load()); S.pf.ren=null; S.pf.del=false; S.pf.code=""; S.pf.msg=""; }
async function readIncoming(text){
  try{ S.pf.incoming=await readBackup(text); S.pf.inErr=""; S.pf.inText=""; }
  catch(e){ S.pf.incoming=null; S.pf.inErr=e.message; }
  render();
}

/* ---------- render + events ---------- */
const MODES=["welcome","course","ref","test","prog"];
const TABOF={eth:"course",fidel:"course",num:"course",me:null,who:null,find:null};   // pages that light up another tab
function render(){
  if(TAPPED&&window.scrollY!==TAPPED.scroll) TAPPED=null;   // the tap already moved to another part of the page
  schemeApply(S.scheme);
  document.body.classList.toggle("norom",!S.rom);
  document.body.classList.toggle("welcoming",S.mode==="welcome");
  // quizzes, typing practice and dialogues keep a reading width on a wide screen (see "laptop and desktop" in style.css)
  document.body.classList.toggle("focus",!!(S.mode==="test"&&(S.quiz||G))||(S.mode==="fidel"&&S.ftab==="type")||(S.mode==="course"&&S.lesson&&S.lview==="dlg")||rdFocus());
  $("#romtoggle").setAttribute("aria-pressed",S.rom);
  const on=S.mode in TABOF?TABOF[S.mode]:S.mode; MODES.forEach(m=>$("#tab-"+m).setAttribute("aria-selected",on===m));
  if(S.mode==="fidel"||S.mode==="num") S.fnLast=S.mode;   // Learn › Alphabet reopens whichever half you used last
  const rb=$("#ratebtn"); rb.textContent=sayRate+"×"; rb.setAttribute("aria-label","Audio speed "+sayRate+" times. Tap to change."); rb.classList.toggle("slow",sayRate<1);
  const cur=PROF.cur(), wb=$("#whobtn"); wb.innerHTML=`<span class="av">${cur?esc((cur.name.trim()[0]||"?").toUpperCase()):"?"}</span><span class="nm">${esc(cur?cur.name:"Profiles")}</span>`; fitHead(); wb.title=cur?`${cur.name}: profiles and backup`:"Profiles and backup"; $("#whobtn").setAttribute("aria-pressed",S.mode==="me"||S.mode==="who");
  $("#findbtn").setAttribute("aria-pressed",S.mode==="find");
  // Boxes that scroll inside the page (the verb list) keep their place when the page is redrawn,
  // so tapping a verb or a tense doesn't throw the list back to the top.
  const keep={}; document.querySelectorAll("#app [data-keepscroll]").forEach(el=>keep[el.dataset.keepscroll]=el.scrollTop);
  $("#app").innerHTML = (S.find.from&&S.mode!=="find"?`<button class="back findback" data-act="find-back">‹ Back to search</button>`:"")+(S.mode==="welcome"?renderWelcome():S.mode==="who"?renderWho():S.mode==="me"?renderMe():S.mode==="find"?renderFind():S.mode==="course"?renderCourse():S.mode==="fidel"?renderFidel():S.mode==="eth"?renderEth():S.mode==="ref"?renderRef():S.mode==="num"?renderNum():S.mode==="prog"?renderProgress():renderTest())+(S.mode==="welcome"?"":wlLink());
  autoRom($("#app"));
  addSayButtons($("#app"));
  document.querySelectorAll("#app [data-keepscroll]").forEach(el=>{ const k=el.dataset.keepscroll; if(k in keep) el.scrollTop=keep[k]; });
  tapKeep();
  const ein=$("#tin.en"); if(ein&&!ein.readOnly&&document.activeElement!==ein) ein.focus({preventScroll:true});   // typed English answers: straight to the keyboard
  // listening questions play by themselves, once, when they first appear
  const Q=S.quiz; if(S.mode==="test"&&Q&&!Q.done){const q=Q.qs[Q.i]; if(q.listen&&Q.heard!==Q.i){Q.heard=Q.i; playAm(q.listen);}}
}
const typing = () => (S.mode==="test"&&S.quiz&&!S.quiz.done&&S.quiz.qs[S.quiz.i].type==="type") ? S.quiz : (S.mode==="fidel"&&S.ftab==="type") ? S.prac : null;
function check(){
  const t=typing(); if(!t||t.result) return;
  const q=t===S.prac?t.q:t.qs[t.i];
  const nz=q.num?numNorm:x=>x, m=q.en?enMatch(t.typed,q.answer):null;
  t.near = m==="near";
  t.result = q.en ? (m==="no"?"no":"ok") : canon(nz(t.typed))===canon(nz(q.answer))&&t.typed.trim()!=="" ? "ok":"no";
  if(t===S.quiz){ if(t.result==="ok")t.score++; else t.misses.push({q,p:t.typed}); record(q,t.result==="ok"); }
}
// While you type, a list or answer may grow but doesn't shrink, so what is under it doesn't jump up and down.
const swapIn=(el,h)=>{ el.style.minHeight=el.offsetHeight+"px"; el.innerHTML=h; };
document.addEventListener("input",e=>{
  if(e.target.id==="nin"){S.num.n=e.target.value;swapIn($("#nout"),numOut());}
  if(e.target.id==="tin"){const t=typing(); if(t) t.typed=e.target.value;}
  if(e.target.id==="findq"){S.find.q=e.target.value;findRefresh();}
  if(e.target.id==="pf-add") S.pf.add=e.target.value;
  if(e.target.id==="pf-ren") S.pf.ren=e.target.value;
  if(e.target.id==="pf-in") S.pf.inText=e.target.value;
  if(e.target.id==="vsearch"){S.v.q=e.target.value;const m=vMatch();if(m.length&&!m.some(x=>x[1]===S.v.sel))S.v.sel=m[0][1];swapIn($("#vlist"),vListHTML());const p=$("#vpanel");}
});
document.addEventListener("change",e=>{
  const id=e.target.id, val=e.target.value;
  if(id==="vlesson"){S.v.lesson=val;const m=vMatch();if(m.length)S.v.sel=m[0][1];render();}
  else if(id==="vclesson"){S.v.clesson=val;vNewCard();render();}
  else if(id==="vctense"){S.v.ctense=val;vNewCard();render();}
  else if(id==="vsearch"){render();}
  else if(id==="upto"){S.upto=+val;save();render();}
  else if(id==="pf-infile"&&e.target.files[0]){const f=e.target.files[0]; f.text().then(readIncoming,()=>{S.pf.inErr="Couldn't read that file.";render();});}
  else if(id==="ls-upto"){S.ls.upto=+val;save();render();}
  else if(id==="bs-upto"){S.bs.upto=+val;bsChanged();render();}
  else if(id==="goal-rest"){S.goal.rest=e.target.checked;save();render();}
  else if(id.startsWith("dr-")){drChange(id,val);render();}
  else if(id.startsWith("gm-")){gmChange(id,val);render();}
});
document.addEventListener("keydown",e=>{ if(e.key==="Enter"&&e.target.id==="tin"){check();render();}
  if(e.key==="Enter"&&(e.target.id==="pf-add"||e.target.id==="pf-ren")) document.querySelector(`[data-act="${e.target.id==="pf-add"?"pf-add":"pf-ren-ok"}"]`).click(); });
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-act]"); if(!b||b.disabled) return;
  const a=b.dataset.act, v=b.dataset.v, Q=S.quiz, F=S.fc, t=typing(); let top=false;
  if(a==="say"){playAm(v);return;}
  if(a==="goal-n"){S.goal.n=+v;goalTick(S.goal,S.srs.act);save();render();return;}   // goal.js
  if(a.startsWith("gm-")){ if(!gmAct(a,v)) render(); return; }   // games.js
  if(a.startsWith("dr-")){ if(!drAct(a,v)) render(); return; }   // drills.js
  if(a.startsWith("rec-")){recAct(a,v,b.dataset.g);return;}
  if(a.startsWith("cl-")){ if(!cloudAct(a,v)) render(); return; }   // cloud.js: sign in, sync
  if(a==="find-go"){dgStop();S.find.from=true;findGo(v);return;}
  if(a==="find-back"){dgStop();S.mode="find";render();window.scrollTo(0,0);const i=$("#findq");if(i)i.focus({preventScroll:true});return;}
  if(a==="find-try"){S.find.q=v;const i=$("#findq");if(i)i.value=v;findRefresh();return;}
  if(a.startsWith("dg-")&&a!=="dg-open"){ if(!dgAct(a,v)) render(); return; }
  if(a.startsWith("rd-")){ if(!rdAct(a,v,b)) render(); return; }
  if(a.startsWith("eth-")){ dgStop(); S.find.from=false; ethAct(a,v,b); return; }   // iran.js
  if((a==="mode"&&v==="eth")||a==="learn") ethReset();   // Culture always opens on its list of notes
  if(a==="mode"||a==="learn"||a==="lesson"||a==="lesson-go"||a==="dg-open"||a==="start"||a==="tsec"||a==="quit") rdLeave();
  if(a==="mode"||a==="learn"||a==="lesson"||a==="lview"||a==="dg-open") dgStop();
  if(a==="mode"||a==="fn"||a==="learn"||a==="lesson"||a==="rtab"||a==="ftab"||a==="dg-open") S.find.from=false;   // "‹ Back to search" lasts until you go elsewhere
  if(a==="dg-open"){S.mode="course";S.lesson=+v;S.lview="dlg";dgReset(+v,true);render();window.scrollTo(0,0);return;}
  if(a==="say-slow"){playAm(v,lsSlow());return;}
  if(a==="rom"){S.rom=!S.rom;save();}
  else if(a==="gloss"){S.gloss=!S.gloss;save();}
  else if(a==="reg"){ if(typeof DG!=="undefined"&&DG.n) dgReset(DG.n,true); regSet(v); save(); }   // spoken / written / both (register.js)
  else if(a==="rate"){sayRate=SAY_RATES[(SAY_RATES.indexOf(sayRate)+1)%SAY_RATES.length];save();}
  else if(a==="fn"){S.mode=v;top=true;}
  else if(a==="learn"){ S.lesson=null; S.mode=v==="culture"?"eth":v==="fidel"?(S.fnLast||"fidel"):"course"; if(v==="stories") rdOpen("stories",null,"list"); top=true; }
  else if(a==="mode"){S.mode=v;top=true; if(v==="find"){render();window.scrollTo(0,0);const i=$("#findq");if(i){i.focus();i.select();}return;} if(v==="me"){S.pf.ren=null;S.pf.del=false;S.pf.code="";S.pf.msg="";S.pf.inErr="";}}
  else if(a==="wl-start"){S.mode=wlStart();top=true;}
  else if(a==="scheme"){S.scheme=v; S.schemePicked=true; schemeDevice.set(v); if(PROF.cur()) save();}
  else if(a==="scheme-jump"){const el=$("#colours"); if(el) el.scrollIntoView({behavior:"smooth",block:"start"}); return;}
  else if(a==="pf-use"){useProfile(v); if(S.mode==="who")S.mode="course"; top=S.mode!=="me";}
  else if(a==="pf-add"){const n=S.pf.add.trim(); if(!n){const i=$("#pf-add"); if(i)i.focus(); return;} keep(); PROF.add(n); applyData({}); cloudTouch(); S.pf.add=""; if(S.mode==="who")S.mode="course"; top=true;}
  else if(a==="pf-ren"){S.pf.ren=PROF.cur().name;S.pf.del=false;}
  else if(a==="pf-ren-ok"){PROF.rename(PROF.cur().id,S.pf.ren||"");S.pf.ren=null;cloudTouch();}
  else if(a==="pf-ren-x"){S.pf.ren=null;}
  else if(a==="pf-del"){S.pf.del=true;S.pf.ren=null;}
  else if(a==="pf-del-x"){S.pf.del=false;}
  else if(a==="pf-del-ok"){cloudForget(PROF.cur().id); recDelAll(PROF.cur().id); recCount=null; PROF.remove(PROF.cur().id); S.pf.del=false; S.pf.code=""; applyData(PROF.load()); if(!PROF.cur())S.mode="who";}
  else if(a==="pf-file"){save(); const b=PROF.backup(), url=URL.createObjectURL(new Blob([JSON.stringify(b,null,1)],{type:"application/json"})), l=document.createElement("a");
    l.href=url; l.download="farsi-"+b.name.replace(/[^\w-]+/g,"-").toLowerCase()+"-"+b.saved.slice(0,10)+".json"; document.body.appendChild(l); l.click(); l.remove(); setTimeout(()=>URL.revokeObjectURL(url),1000);
    S.pf.msg="Backup file saved to your downloads.";}
  else if(a==="pf-code"){save(); backupToCode(PROF.backup()).then(c=>{S.pf.code=c;S.pf.msg="";render();}); return;}
  else if(a==="pf-copy"){const c=S.pf.code; const done=ok=>{S.pf.msg=ok?"Code copied. Paste it somewhere you can reach from the other device, such as an email or message to yourself.":"Couldn't copy automatically. Select the code above and copy it.";render();};
    if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(c).then(()=>done(true),()=>done(false)); else done(false); return;}
  else if(a==="pf-in-read"){readIncoming(S.pf.inText); return;}
  else if(a==="pf-in-x"){S.pf.incoming=null;}
  else if(a==="pf-in-replace"){const b=S.pf.incoming, p=PROF.byName(b.name); if(p){PROF.save(b.data,p.id); PROF.use(p.id); applyData(b.data); cloudTouch();} S.pf.incoming=null; S.pf.msg=""; S.mode="course"; top=true;}
  else if(a==="pf-in-new"){const b=S.pf.incoming; keep(); PROF.add(b.name,b.data); applyData(b.data); cloudTouch(); S.pf.incoming=null; S.mode="course"; top=true;}
  else if(a==="lesson"){S.lesson=v?+v:null;S.lview="notes";top=true;}
  else if(a==="lesson-go"){S.mode="course";S.lesson=+v;S.lview="notes";top=true;}
  else if(a==="lview"){S.lview=v;}
  else if(a==="ftab"){S.ftab=v;top=true;}
  else if(a==="pick"){S.pick=v; const f=FID.find(x=>x.ch===v); if(f) playAm(f.say);}   // shows the letter up close and says its name; its example word has its own ▶
  else if(a==="rtab"){S.rtab=v;top=true;}
  else if(a==="cat"){S.cat=v;}
  else if(a==="eview"){S.eview=v;}
  else if(a==="flip"){F.flip=!F.flip;}
  else if(a==="card"){const n=F.order.length;F.i=(F.i+ +v+n)%n;F.flip=false;}
  else if(a==="mix"){F.order=shuffle(F.order);F.i=0;F.flip=false;}
  else if(a==="psrc"){S.prac.src=v;newPrac();}
  else if(a==="plesson"){S.prac.lesson=v;newPrac();}
  else if(a==="typelesson"){S.mode="fidel";S.ftab="type";S.prac.src="words";S.prac.lesson=v;newPrac();top=true;}
  else if(a==="p-next"){newPrac();}
  else if(a==="p-show"){S.prac.shown=!S.prac.shown;}
  else if(a==="k-native"){S.kb.native=!S.kb.native;S.kb.cons=null;}
  else if(a==="vview"){S.v.view=v;}
  else if(a==="vsel"){S.v.sel=+v; playAm(VLIST[+v].am);}   // picking a verb also says it
  else if(a==="vtense"){S.v.tense=v;}
  else if(a==="vdeck"){S.v.deck=v;vNewCard();}
  else if(a==="vflip"){S.v.flip=!S.v.flip;}
  else if(a==="vnext"){vNewCard();}
  else if(a==="k-cons"){S.kb.cons=S.kb.cons===+v?null:+v;}
  else if(a==="k-form"&&t){t.typed+=v;S.kb.cons=null;}
  else if(a==="k-space"&&t){t.typed+=" ";}
  else if(a==="k-del"&&t){t.typed=Array.from(t.typed).slice(0,-1).join("");}
  else if(a==="k-clear"&&t){t.typed="";}
  else if(a==="k-check"){check();}
  else if(a==="start"){gmStop();startQuiz(v);if(S.quiz)S.mode="test";top=true;}
  else if(a==="quit"){S.quiz=null;top=true;}
  else if(a==="ntab"){S.num.tab=v;}
  else if(a==="ndeck"){S.num.deck=v;}
  else if(a==="nrand"){S.num.n=String(pick([ri(100),ri(100),ri(1000),ri(NMAX+1)]));}
  else if(a==="o-add"&&Q&&Q.result===null){if(!Q.built.includes(+v))Q.built.push(+v);}
  else if(a==="o-rem"&&Q&&Q.result===null){Q.built.splice(+v,1);}
  else if(a==="o-check"&&Q&&Q.result===null){const q=Q.qs[Q.i], said=Q.built.map(j=>q.tiles[j]).join(" "); Q.result=canon(said)===canon(q.answer)?"ok":"no"; if(Q.result==="ok")Q.score++; else Q.misses.push({q,p:said,built:1}); record(q,Q.result==="ok");}
  else if(a==="s-pick"&&Q&&Q.result===null&&Q.slot){slotPick(Q,+v);}
  else if(a==="ls-hint"&&Q){Q.hint=Q.i;}
  else if(a==="ls-what"){S.ls.what=v;save();}
  else if(a==="bs-open"){S.bsOpen=!S.bsOpen;}
  else if(a==="ans-how"){S.ans=ANS_HOW.some(x=>x[0]===v)?v:"tap";save();}
  else if(a==="t-own"&&Q&&Q.result==="no"){const q=Q.qs[Q.i]; Q.result="ok"; Q.own=true; Q.score++; Q.misses=Q.misses.filter(m=>m.q!==q);
    const i=S.miss.findIndex(m=>m.k===qKey(q)); if(i>=0&&!S.miss[i].s) S.miss.splice(i,1); save();}
  else if(a==="tsec"){S.tsec=v==="all"?null:v;top=true;}
  else if(a==="bs-mode"){S.bs.mode=v;bsChanged();}
  else if(a==="bs-how"){S.bs.how=v==="all"?"all":"step"; if(Q&&Q.result===null){Q.slot=null;Q.built=[];} save();}
  else if(a==="bs-rom"){S.rom=v==="on";save();}
  else if(a==="bs-gloss"){S.gloss=v==="on";save();}
  else if(a==="bs-n"){S.bs.n=+v;bsChanged();}
  else if(a==="bs-tense"){const T0=S.bs.tenses,k=T0.indexOf(v); if(k>=0){if(T0.length>1)T0.splice(k,1);} else T0.push(v); bsChanged();}
  else if(a==="ans"&&Q&&Q.picked===null){Q.picked=+v; const q=Q.qs[Q.i]; if(Q.picked===q.ans)Q.score++; else Q.misses.push({q,p:q.opts[Q.picked].l}); record(q,Q.picked===q.ans);}
  else if(a==="next"&&Q){ if(Q.i===Q.n-1){Q.done=true; if(Q.id==="daily")S.day=today(); if(Q.id!=="miss"&&Q.id!=="due"&&(S.best[Q.id]==null||Q.score>S.best[Q.id]))S.best[Q.id]=Q.score; save();} else {Q.i++;Q.picked=null;Q.typed="";Q.built=[];Q.result=null;Q.slot=null;Q.near=false;Q.own=false;S.kb.cons=null;} top=true;}
  render();
  if(top) window.scrollTo(0,0);
});
// A shared link ending #welcome opens the welcome page, even in a tab that is already open.
window.addEventListener("hashchange",()=>{ if(wlAsked()){ dgStop(); S.mode="welcome"; render(); window.scrollTo(0,0); } });
render();
cloudStart();   // cloud.js: if signed in on this device, bring progress up to date
