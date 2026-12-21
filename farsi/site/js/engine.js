/* ---------- verb engine ----------
   Persian verbs are very regular. Each has a past stem (the infinitive without -an: رفتن raftan →
   رفت raft) and a present stem that has to be learnt (رو rav). Every tense is built from one of
   the two, with a prefix (می~ mi-, بـ be-, نـ na-) and the person endings.
   Persian is built here in the script and the transcription side by side. */
const ZW = "\u200c";   // the "half space" (zero-width non-joiner) between می and the verb
const modern = s => String(s);   // transcriptions are already in their everyday spelling
const P_END  = [["م","am"],["ی","i"],["د","ad"],["یم","im"],["ید","id"],["ند","and"]];
const PT_END = [["م","am"],["ی","i"],["",""],["یم","im"],["ید","id"],["ند","and"]];
const PF_END = [[ZW+"ام","-am"],[ZW+"ای","-i"],[" است"," ast"],[ZW+"ایم","-im"],[ZW+"اید","-id"],[ZW+"اند","-and"]];
const DAR = P_END.map(([a,r])=>["دار"+a,"dār"+r]);
const KHAH = P_END.map(([a,r])=>["خواه"+a,"khāh"+r]);
const BASH = ["باشم","باشی","باشد","باشیم","باشید","باشند"], BASHR = ["bāsham","bāshi","bāshad","bāshim","bāshid","bāshand"];
const VOWEL0 = /^[āaeiou]/;

// بـ or نـ in front of a stem: before آ it becomes بیا / نیا, before ا it becomes بی / نی (بیفتم biyoftam)
function pre1(p, pr, st, sr){
  let a;
  if(st[0]==="آ") a = p+"یا"+st.slice(1);
  else if(st[0]==="ا") a = p+"ی"+st.slice(1);
  else a = p+st;
  const r = VOWEL0.test(sr) ? (p==="ن"?"nay":"biy")+sr : pr+sr;
  return [a, r];
}
const join = (pre, f) => pre ? [pre[0]+" "+f[0], pre[1]+" "+f[1]] : f;

function conj(v){
  const o = v.opts||{}, aw = v.am.split(" "), rw = v.rom.split(" ");
  let inf = aw.pop(), infR = rw.pop();
  const pre = aw.length ? [aw.join(" "), rw.join(" ")] : null;
  const pv = o.pv || ["",""];
  if(pv[0]){ inf = inf.slice(pv[0].length); infR = infR.slice(pv[1].length); }
  const ps = inf.slice(0,-1), psR = infR.replace(/an$/,"");    // past stem
  const st = v.ps, sR = v.psR;                                  // present stem
  const P = f => join(pre, [pv[0]+f[0], pv[1]+f[1]]);          // add the joined and separate prefixes
  const T = {};
  const light = inf;   // the verb that does the work in a compound
  const noBe = o.noBe || (pre && (light==="کردن"||light==="شدن")) || !!pv[0];
  const be = o.bo ? "bo" : "be";
  const subjF = (neg,i) => { const e=P_END[i];
    if(neg){ const x=pre1("ن","na",st,sR); return P([x[0]+e[0], x[1]+e[1]]); }
    if(noBe) return P([st+e[0], sR+e[1]]);
    const x=pre1("ب",be,st,sR); return P([x[0]+e[0], x[1]+e[1]]); };

  if(v.be){   // بودن "to be"
    const L=(a,r)=>a.map((x,i)=>({am:x,rom:r[i]}));
    T.pres = L(["هستم","هستی","هست","هستیم","هستید","هستند"],["hastam","hasti","hast","hastim","hastid","hastand"]);
    T.presNeg = L(["نیستم","نیستی","نیست","نیستیم","نیستید","نیستند"],["nistam","nisti","nist","nistim","nistid","nistand"]);
    T.past = PT_END.map(e=>({am:"بود"+e[0],rom:"bud"+e[1]}));
    T.pastNeg = PT_END.map(e=>({am:"نبود"+e[0],rom:"nabud"+e[1]}));
    T.perf = PF_END.map(e=>({am:"بوده"+e[0],rom:"bude"+e[1]}));
    T.subj = L(BASH,BASHR);
    T.cmd = L(BASH.map((x,i)=>i===1?"باش":x),BASHR.map((x,i)=>i===1?"bāsh":x));
    T.cmdNeg = L(BASH.map((x,i)=>"ن"+(i===1?"باش":x)),BASHR.map((x,i)=>"na"+(i===1?"bāsh":x)));
    T.fut = KHAH.map(k=>({am:k[0]+" بود",rom:k[1]+" bud"}));
    return T;
  }
  const mk = f => ({am:f[0], rom:f[1]});
  if(o.have){
    T.pres = P_END.map(e=>mk(P([st+e[0], sR+e[1]])));
    T.presNeg = P_END.map(e=>mk(P(["ن"+st+e[0], "na"+sR+e[1]])));
  }else{
    T.pres = P_END.map(e=>mk(P(["می"+ZW+st+e[0], "mi"+sR+e[1]])));
    T.presNeg = P_END.map(e=>mk(P(["نمی"+ZW+st+e[0], "nemi"+sR+e[1]])));
  }
  T.past = PT_END.map(e=>mk(P([ps+e[0], psR+e[1]])));
  T.pastNeg = PT_END.map(e=>{ const x=pre1("ن","na",ps,psR); return mk(P([x[0]+e[0], x[1]+e[1]])); });
  if(!o.have && !o.noProg) T.prog = T.pres.map((f,i)=>({am:DAR[i][0]+" "+f.am, rom:DAR[i][1]+" "+f.rom}));
  if(!o.have) T.impf = PT_END.map(e=>mk(P(["می"+ZW+ps+e[0], "mi"+psR+e[1]])));
  T.perf = PF_END.map(e=>mk(P([ps+"ه"+e[0], psR+"e"+e[1]])));
  if(o.have){
    const d=[ps+"ه", psR+"e"];
    T.subj = BASH.map((b,i)=>mk(P([d[0]+" "+b, d[1]+" "+BASHR[i]])));
    if(!o.noCmd){
      T.cmd = T.subj.map((f,i)=>i===1?mk(P([d[0]+" باش", d[1]+" bāsh"])):f);
      T.cmdNeg = BASH.map((b,i)=>mk(P(["ن"+d[0]+" "+(i===1?"باش":b), "na"+d[1]+" "+(i===1?"bāsh":BASHR[i])])));
    }
  }else{
    T.subj = P_END.map((_,i)=>mk(subjF(false,i)));
    if(!o.noCmd){
      const imp = o.imp ? o.imp : (()=>{ const x = noBe ? [st,sR] : pre1("ب",be,st,sR); return P(x); })();
      const impN = o.impNeg ? o.impNeg : P(pre1("ن","na",st,sR));
      T.cmd = T.subj.map((f,i)=>i===1?mk(imp):f);
      T.cmdNeg = P_END.map((_,i)=>i===1?mk(impN):mk(subjF(true,i)));
    }
  }
  T.fut = KHAH.map(k=>mk(join(pre,[k[0]+" "+pv[0]+ps, k[1]+" "+pv[1]+psR])));
  return T;
}

const TENSES=[["pres","Present","does, is doing, will do"],["presNeg","Present, negative","does not, will not"],
  ["past","Past","did"],["pastNeg","Past, negative","did not"],
  ["prog","Right now","is doing at this very moment (دارم + present)"],["impf","Past continuous","was doing, used to do"],
  ["perf","Present perfect","has done"],["subj","Subjunctive","(that) … does: after want, must, can, maybe, let's"],
  ["cmd","Command, “let…”","do! · let him do"],["cmdNeg","Negative command","don't! · let him not"],
  ["fut","Future (formal)","will do: in writing and the news"]];

/* --- the verb list --- */
const VLIST=[{am:"بودن",rom:"budan",head:"budan",en:"be",lesson:2,be:1,ps:"باش",psR:"bāsh",opts:{},T:null}];
VRAW.forEach(([am,rom,ps,psR,en,lesson,opts])=>VLIST.push({am,rom,head:rom,ps,psR,en,lesson,opts:opts||{},T:null}));
function vforms(v){
  if(!v.T){
    v.T = conj(v);
    const o=v.opts||{}, aw=v.am.split(" "), rw=v.rom.split(" ");
    let inf=aw.pop(), infR=rw.pop(); if(o.pv){inf=inf.slice(o.pv[0].length); infR=infR.slice(o.pv[1].length);}
    const pre = s => aw.length ? aw.join(" ")+" "+s : s, preR = s => rw.length ? rw.join(" ")+" "+s : s;
    const pv=o.pv||["",""];
    v.T.parts = [{am:v.am,rom:v.rom},{am:pv[0]+inf.slice(0,-1),rom:pv[1]+infR.replace(/an$/,"")},{am:v.ps,rom:v.psR},
      {am:pre(pv[0]+inf.slice(0,-1)+"ه"),rom:preR(pv[1]+infR.replace(/an$/,"")+"e")}];
  }
  return v.T;
}
