(function(){
"use strict";
const GENRES=["Action","Adventure","Animation","Anime","Anthology","Biography","Bollywood","Children's","Comedy","Coming-of-Age","Concert","Cooking","Crime","Dark Comedy","Dating Show","Disaster","Docudrama","Documentary","Docuseries","Drama","Educational","Faith & Spiritual","Family","Fantasy","Game Show","Heist","Historical","Holiday","Horror","K-Drama","Kids","Legal","LGBTQ+","Lifestyle","Makeover","Martial Arts","Medical","Military","Music","Musical","Mystery","Mythology","Nature & Wildlife","Neo-Noir","Noir","Period Drama","Police Procedural","Political","Post-Apocalyptic","Psychological Thriller","Reality","Reality Competition","Romance","Romantic Comedy","Satire","Science Fiction","Short","Sitcom","Sketch Comedy","Slasher","Soap Opera","Space Opera","Sports","Spy","Stand-Up Comedy","Superhero","Supernatural","Survival","Suspense","Talk Show","Teen","Telenovela","Thriller","Travel","True Crime","Variety","War","Western","Zombie"];
const LANGS=["Afrikaans","Albanian","Amharic","Arabic","Arabic (Egyptian)","Arabic (Gulf)","Arabic (Levantine)","Arabic (Modern Standard)","Armenian","Assamese","Azerbaijani","Basque","Belarusian","Bengali","Bhojpuri","Bosnian","Bulgarian","Burmese","Cantonese","Catalan","Cebuano","Chinese (Mandarin, Simplified)","Chinese (Mandarin, Traditional)","Croatian","Czech","Danish","Dutch","English","English (Australia)","English (UK)","English (US)","Estonian","Filipino","Finnish","Flemish","French","French (Canada)","Galician","Georgian","German","Greek","Gujarati","Haitian Creole","Hausa","Hebrew","Hindi","Hungarian","Icelandic","Igbo","Indonesian","Irish","Italian","Japanese","Javanese","Kannada","Kazakh","Khmer","Kinyarwanda","Konkani","Korean","Kurdish","Kyrgyz","Lao","Latvian","Lithuanian","Luxembourgish","Macedonian","Maithili","Malagasy","Malay","Malayalam","Maltese","Maori","Marathi","Mizo","Mongolian","Nepali","Norwegian","Odia","Pashto","Persian (Farsi)","Polish","Portuguese (Brazil)","Portuguese (Portugal)","Punjabi","Quechua","Romanian","Russian","Serbian","Sinhala","Slovak","Slovenian","Somali","Spanish (Castilian)","Spanish (Latin America)","Swahili","Swedish","Tagalog","Tajik","Tamil","Tatar","Telugu","Thai","Tibetan","Tigrinya","Turkish","Turkmen","Ukrainian","Urdu","Uyghur","Uzbek","Vietnamese","Welsh","Wolof","Xhosa","Yiddish","Yoruba","Zulu"];
const CLIENT_LANGS=[["Arabic","ARA","ar-EG, ar-001"],["Bahasa Indonesian","BAI","id-ID"],["Bengali","BEN","bn-IN"],["Brazilian Portuguese","BPO","pt-BR"],["Castilian Spanish","CSP","es-ES"],["Czech","CZE","cs-CZ"],["Danish","DAN","da-DK"],["Dutch","DUT","nl-NL"],["Iberian Portuguese","EPO","pt-PT"],["Tagalog (Filipino)","FIL","fil-PH"],["English","ENG","en-US"],["Basque","EUS","eu-ES"],["Finnish","FIN","fi-FI"],["French Canadian","FRC","fr-CA"],["French Parisian","FRP","fr-FR"],["German","GER","de-DE"],["Greek","GRK","el-GR"],["Hebrew","HEB","he-IL"],["Hindi","HIN","hi-IN"],["Hungarian","HUN","hu-HU"],["Italian","ITA","it-IT"],["Japanese","JPN","ja-JP"],["Kannada","KAN","kn-IN"],["Korean","KOR","ko-KR"],["Latin American Spanish","LAS","es-419 · es-MX (marketing)"],["Malay","MSA","ms-MY"],["Malayalam","MAL","ml-IN"],["Mandarin Simplified","MSI","cmn-CN (audio, dub cards) · MSIZHS (metadata) · zh_Hans (timed text)"],["Mandarin Traditional","MTR","cmn-TW (audio, dub cards) · MTRZHT (metadata) · zh_Hant (timed text)"],["Norwegian","NOR","nb-NO"],["Polish","POL","pl-PL"],["Romanian","ROM","ro-RO"],["Russian","RUS","ru-RU"],["Swedish","SWE","sv-SE"],["Tamil","TAM","ta-IN"],["Telugu","TEL","te-IN"],["Thai","THA","th-TH"],["Turkish","TUR","tr-TR"]];
const CL_BY=Object.fromEntries(CLIENT_LANGS.map(([n,c,l])=>[c,{n,c,l}]));
const SERVICES=["Dub+Sub","Sub Only","Sub Only with M&E QC","M&E QC Only","Other","Conform","Mastering Only"];
const STATUSES=["WIP","In-Progress","On Hold","Fully Delivered","Closed for Billing"];
const DONE=new Set(["Fully Delivered","Closed for Billing"]);
const ASSET_TYPES=[{k:"video",l:"Video"},{k:"audio",l:"Audio"},{k:"document",l:"Documents"}];
const STAGES=["Received","Watermarking","Watermarked","Shared with vendor"];
const COVERED=/^(Arabic|Indonesian|Bengali|Portuguese|Spanish|Czech|Danish|Dutch|Filipino|Tagalog|English|Basque|Finnish|French|German|Greek|Hebrew|Hindi|Hungarian|Italian|Japanese|Kannada|Korean|Malay$|Malay |Malayalam|Chinese|Norwegian|Polish|Romanian|Russian|Swedish|Tamil|Telugu|Thai|Turkish)/;
const LANG_OPTS=[{v:"NA",l:"NA",c:"NA",s:"No orders for this service",g:"No orders",x:1},...CLIENT_LANGS.map(([n,c,l])=>({v:c,l:n,c,s:c+" · "+l,g:"Client languages"})),...LANGS.filter(n=>!COVERED.test(n)).map(n=>({v:"x:"+n,l:n,c:n,s:"No client code",g:"Other languages"}))];
const langName=v=>CL_BY[v]?CL_BY[v].n:String(v).replace(/^x:/,"");
const langCode=v=>CL_BY[v]?v:String(v).replace(/^x:/,"");
const realLangs=a=>(a||[]).filter(v=>v!=="NA");
const lchip=v=>{if(v==="NA")return `<span class="lchip na"><b>NA</b>No orders for this service</span>`;const x=CL_BY[v];return x?`<span class="lchip" title="${esc(x.n)} · ${esc(x.l)}"><b>${esc(x.c)}</b>${esc(x.n)}</span>`:`<span class="lchip" title="No client code"><b>—</b>${esc(langName(v))}</span>`};
const ORDER_KINDS=[{k:"dub",l:"Dub Only"},{k:"conform",l:"Dub Conforms"},{k:"compliance",l:"Compliance"},{k:"other",l:"Other"}];
const DAY=86400000;

const S={projects:[],sla:{},tlCfg:{},tlView:"line",db:null,mode:"loading",win:"month",chart:"titles",q:"",status:"",cddWin:"",assetTab:"video",confirmDel:false,loadNote:false,wipView:"list",wipStatus:"",wipQ:"",delView:"list",delStatus:"",delQ:"",preview:""};
try{const v=localStorage.getItem("dubdesk.wipView");if(["list","cards","board"].includes(v))S.wipView=v;const w=localStorage.getItem("dubdesk.delView");if(["list","cards"].includes(w))S.delView=w}catch(e){}
const view=document.getElementById("view");

/* ---------- helpers ---------- */
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pd=s=>{if(!s||!/^\d{4}-\d{2}-\d{2}/.test(s))return null;const[y,m,d]=s.slice(0,10).split("-").map(Number);return new Date(y,m-1,d)};
const today=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
const MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const fd=s=>{const d=pd(s);return d?`${String(d.getDate()).padStart(2,"0")} ${MON[d.getMonth()]} ${d.getFullYear()}`:"—"};
const fdt=s=>{if(!s)return"—";const d=new Date(s);if(isNaN(d))return"—";return `${String(d.getDate()).padStart(2,"0")} ${MON[d.getMonth()]} ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`};
const slug=s=>String(s).replace(/[^A-Za-z]+/g,"-");
const newId=()=>"p"+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const pill=s=>s?`<span class="pill s-${slug(s)}">${esc(s)}</span>`:"";
function toast(msg){const t=document.getElementById("toast");t.textContent=msg;t.hidden=false;clearTimeout(toast._t);toast._t=setTimeout(()=>t.hidden=true,2600)}
/* ---------- timeline engine (SLA in working days, each step chained from the previous step's latest date) ---------- */
const TL_DEF=[
  {ph:"PRELIM",id:"pv",l:"Prelim Video Received",anchor:true},
  {ph:"PRELIM",id:"pref",l:"Prelim Dub Ref Sent",from:"pv",wd:3},
  {ph:"PRELIM",id:"pdl",l:"Prelim DL Sent",from:"pref",wd:16},
  {ph:"PRELIM",id:"pll",l:"Prelim LL Sent",from:"pdl",wd:2},
  {ph:"FINAL",id:"fv",l:"Final Video Received",anchor:true},
  {ph:"FINAL",id:"fref",l:"Final Dub Ref Sent",from:"fv",wd:3},
  {ph:"FINAL",id:"fdl",l:"Final DL Sent",from:"fref",wd:11},
  {ph:"FINAL",id:"fll",l:"Final LL Sent",from:"fdl",wd:2},
  {ph:"CLEAN",id:"cv",l:"Clean Screener Received",anchor:true},
  {ph:"CLEAN",id:"cref",l:"Clean Dub Ref Sent",from:"cv",wd:3},
  {ph:"CLEAN",id:"cdl",l:"Clean DL Sent",from:"cref",wd:11},
  {ph:"CLEAN",id:"cll",l:"Clean LL Sent",from:"cdl",wd:2},
  {ph:"M&E AND MIX",id:"mer",l:"M&E Received",anchor:true,dflt:"cv"},
  {ph:"M&E AND MIX",id:"mes",l:"M&E Sent",from:"mer",wd:12},
  {ph:"M&E AND MIX",id:"mix",l:"Mix to Deluxe",from:"mes",wd:12},
  {ph:"ADDITIONAL DELIVERABLES",id:"cb",l:"CB · Creative Brief",from:"fdl",wd:7},
  {ph:"ADDITIONAL DELIVERABLES",id:"ads",l:"ADS · Adapted Script",from:"fdl",wd:5},
  {ph:"ADDITIONAL DELIVERABLES",id:"tb",l:"TB · Glossary Tool Finalized",from:"fdl",wd:5},
  {ph:"ADDITIONAL DELIVERABLES",id:"tbap",l:"Supervisor Approval of TB",from:"fdl",wd:7},
  {ph:"DELIVERY",id:"cdd",l:"Dubbed Assets Delivered (Global CDD)",anchor:true,field:"cdd"}
];
const TL_BY=Object.fromEntries(TL_DEF.map(d=>[d.id,d]));
const isoOf=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const slaWd=id=>{const v=((S.tlCfg||{}).wd||{})[id];return v!==undefined&&v!==""&&!isNaN(+v)?+v:TL_BY[id].wd};
const holSet=()=>new Set(((S.tlCfg||{}).holidays||[]));
const isWork=(d,h)=>d.getDay()%6!==0&&!h.has(isoOf(d));
function addWD(iso,n){const d=pd(iso);if(!d)return"";const h=holSet();let k=n;while(k>0){d.setDate(d.getDate()+1);if(isWork(d,h))k--}return isoOf(d)}
function wdBetween(a,b){const x=pd(a),y=pd(b);if(!x||!y)return 0;const h=holSet();let n=0,s=x<y?1:-1;const d=new Date(x);while(isoOf(d)!==isoOf(y)){d.setDate(d.getDate()+s);if(isWork(d,h))n+=s}return n}
function timeline(p){
  const t=p.timeline||{},m=t.m||{},out=[],eff={},t0=isoOf(today());
  for(const d of TL_DEF){
    if(t.straightToFinal&&d.ph==="PRELIM")continue;
    const v=m[d.id]||{};let sch="";
    if(d.field)sch=p[d.field]||"";
    else if(d.anchor)sch=v.sch||(d.dflt?eff[d.dflt]||"":"");
    else if(eff[d.from])sch=addWD(eff[d.from],slaWd(d.id));
    const upd=d.id==="mix"?(p.mixEta||""):(v.upd||""),act=v.act||"";
    const e=act||upd||sch;eff[d.id]=e;
    let st="sched",txt="Scheduled";
    if(act){const late=sch?wdBetween(sch,act):0;st="done";txt=late>0?`Done · ${late} wd over`:"Done"}
    else if(!e){st="wait";txt=d.anchor?"Needs date":"Waiting"}
    else if(e<t0){st="late";txt="Late"}
    else if(wdBetween(t0,e)<=3){st="soon";txt="Due soon"}
    out.push({d,sch,upd,act,eff:e,st,txt,start:d.from?eff[d.from]||"":"",changed:!!(upd&&sch&&upd!==sch)});
  }
  return out;
}
function mixEff(p){const r=timeline(p).find(x=>x.d.id==="mix");return(r&&r.eff)||p.mixEta||""}
function riskOf(p){
  if(DONE.has(p.status))return null;
  const m=pd(mixEff(p)),c=pd(p.cdd);if(!m||!c)return null;
  const gap=Math.round((c-m)/DAY);
  if(gap<=14)return{gap,level:gap<=7?"crit":"warn"};
  return null;
}
function windowRange(w){
  const t=today();
  if(w==="week"){const dow=(t.getDay()+6)%7;const a=new Date(t-dow*DAY);const b=new Date(+a+6*DAY);return[a,b]}
  if(w==="3m"){return[new Date(t.getFullYear(),t.getMonth(),1),new Date(t.getFullYear(),t.getMonth()+3,0)]}
  return[new Date(t.getFullYear(),t.getMonth(),1),new Date(t.getFullYear(),t.getMonth()+1,0)];
}
const inWin=(p,w)=>{const c=pd(p.cdd);if(!c)return false;const[a,b]=windowRange(w);return c>=a&&c<=b};
const rangeLabel=w=>{const[a,b]=windowRange(w);const f=d=>`${d.getDate()} ${MON[d.getMonth()]}`;return `${f(a)} – ${f(b)}`};
const seasonLabel=p=>p.seasonType==="movie"?"MOVIE":(p.season!==""&&p.season!=null?"S"+String(p.season).padStart(2,"0"):"—");

/* ---------- storage ---------- */
const LS="dubdesk.local.v1";
function lsLoad(){try{const v=JSON.parse(localStorage.getItem(LS)||"null")||(window.DUBDESK_SEED?JSON.parse(JSON.stringify(window.DUBDESK_SEED)):null);if(v){S.projects=v.projects||[];S.sla=v.sla||{};S.tlCfg=v.tlCfg||{}}}catch(e){}}
function lsSave(){try{localStorage.setItem(LS,JSON.stringify({projects:S.projects,sla:S.sla,tlCfg:S.tlCfg}))}catch(e){}}
async function saveProject(p){
  if(S.db){await S.db.collection("projects").doc(p.id).set(p);return}
  const i=S.projects.findIndex(x=>x.id===p.id);if(i>=0)S.projects[i]=p;else S.projects.push(p);lsSave();render();
}
async function deleteProject(id){
  if(S.db){await S.db.collection("projects").doc(id).delete();return}
  S.projects=S.projects.filter(x=>x.id!==id);lsSave();
}
async function saveTlCfg(c){
  if(S.db){await S.db.doc("settings/timeline").set(c);return}
  S.tlCfg=c;lsSave();
}
async function saveSla(sla){
  if(S.db){await S.db.doc("settings/sla").set(sla);return}
  S.sla=sla;lsSave();
}
function writeErr(e){toast(e&&e.code==="invalid_argument"?"You have view-only access, so changes can't be saved.":e&&e.code==="quota_exceeded"?"Storage is full. Remove old projects and try again.":"Couldn't save. Check your connection and try again.")}

/* ---------- router ---------- */
function route(){const h=(location.hash||"#dashboard").slice(1)||"dashboard";S.confirmDel=false;S.preview="";side.classList.remove("open");menuBtn.setAttribute("aria-expanded","false");render(h);window.scrollTo(0,0)}
let currentRoute="dashboard";
function render(h){
  if(h!=null)currentRoute=h;
  renderPage();renderSide();renderPreview();
}
function renderPage(){
  const r=currentRoute;
  if(r==="new")return renderForm(null);
  if(r==="sla")return renderSla();
  if(r==="wip")return renderWip();
  if(r==="delivered")return renderDelivered();
  if(r==="metrics")return renderMetrics();
  if(r.startsWith("edit-")){const p=S.projects.find(x=>x.id===r.slice(5));return p?renderForm(p):renderMissing()}
  if(r.startsWith("p-")){const p=S.projects.find(x=>x.id===r.slice(2));return p?renderProject(p):renderMissing()}
  renderDash();
}

/* ---------- left pane ---------- */
const side=document.getElementById("side"),menuBtn=document.getElementById("menuBtn");
menuBtn.onclick=()=>{const o=!side.classList.contains("open");side.classList.toggle("open",o);menuBtn.setAttribute("aria-expanded",o)};
document.getElementById("pickProj").onchange=e=>{if(e.target.value)location.hash="p-"+e.target.value};
function renderSide(){
  const r=currentRoute,cur=r.startsWith("p-")?r.slice(2):r.startsWith("edit-")?r.slice(5):"";
  const top=r==="dashboard"||r===""?"dashboard":r;
  document.querySelectorAll(".navlink").forEach(a=>{const on=a.dataset.r===top;a.classList.toggle("on",on);on?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current")});
  const active=S.projects.filter(p=>!DONE.has(p.status));
  const risky=active.filter(p=>riskOf(p)).length;
  const c=document.getElementById("cWip");c.textContent=active.length;c.classList.toggle("alert",risky>0);c.title=risky?`${risky} at risk`:"";
  const byTitle=(a,b)=>(a.title||"").localeCompare(b.title||"");
  const done=S.projects.filter(p=>DONE.has(p.status));
  document.getElementById("cDone").textContent=done.length;
  const o=p=>`<option value="${esc(p.id)}" ${p.id===cur?"selected":""}>${esc(p.title)}${p.code?" · "+esc(p.code):""}</option>`;
  document.getElementById("pickProj").innerHTML=`<option value="">${S.projects.length?"Select a project…":"No projects yet"}</option>`+
    (active.length?`<optgroup label="In progress">${active.slice().sort(byTitle).map(o).join("")}</optgroup>`:"")+
    (done.length?`<optgroup label="Delivered & closed">${done.slice().sort(byTitle).map(o).join("")}</optgroup>`:"");
  const soon=active.slice().sort((a,b)=>(a.cdd||"9999").localeCompare(b.cdd||"9999")).slice(0,7);
  document.getElementById("sideList").innerHTML=soon.length?soon.map(p=>{const rk=riskOf(p);return `<a class="side-proj ${p.id===cur?"on":""}" href="#p-${esc(p.id)}" title="${esc(p.title)}"><span class="dot ${rk?rk.level:""}"></span><span>${esc(p.title)}</span><span class="mono">${pd(p.cdd)?fd(p.cdd).slice(0,6):"—"}</span></a>`}).join("")
    :`<span class="faint" style="padding:0 6px;font-size:13px">Active projects appear here, nearest CDD first.</span>`;
}

/* ---------- shared bits ---------- */
function projTable(rows,noRisk){
  return `<table><thead><tr><th>Title</th><th>S# / Movie</th><th>Service</th><th>Orig. language</th><th>Eps</th><th>Mix ETA</th><th>Global CDD</th><th>Status</th>${noRisk?"":"<th>Risk</th>"}</tr></thead><tbody>
  ${rows.map(p=>{const r=riskOf(p);return `<tr data-open="${esc(p.id)}" tabindex="0">
    <td><div class="ttl">${esc(p.title)}</div><div class="code">${esc(p.code||"")} · ${esc(p.upid||"")}</div></td>
    <td class="mono">${esc(seasonLabel(p))}</td><td>${esc(p.service||"—")}</td><td>${esc(p.origLang||"—")}</td>
    <td class="mono">${esc(p.eps||"—")}</td><td class="mono">${fd(mixEff(p))}</td><td class="mono">${fd(p.cdd)}</td><td>${pill(p.status)}</td>
    ${noRisk?"":`<td>${r?`<span class="flag ${r.level}">${r.gap}d buffer</span>`:`<span class="faint">—</span>`}</td>`}</tr>`}).join("")}</tbody></table>`;
}
function projCard(p,compact){
  const r=riskOf(p);const c=pd(p.cdd);const days=c?Math.round((c-today())/DAY):null;
  return `<a class="pcard ${r?r.level:""}" href="#p-${esc(p.id)}" data-open="${esc(p.id)}">
    <div class="row"><span class="code mono" style="color:var(--cyan);font-size:12px;letter-spacing:.06em">${esc(p.code||"")} · ${esc(seasonLabel(p))}</span>${compact?"":pill(p.status)}</div>
    <span class="ttl">${esc(p.title)}</span>
    <div class="row"><span class="muted" style="font-size:13px">${esc(p.service||"—")} · ${esc(p.origLang||"—")}</span></div>
    <div class="row"><span><span class="eyebrow" style="font-size:10px">CDD ${fd(p.cdd)}</span><br><span class="big" ${!DONE.has(p.status)&&days!=null&&days<0?'style="color:var(--crit)"':""}>${days==null?"—":DONE.has(p.status)?fd(p.cdd).slice(0,6):days<0?Math.abs(days)+"d late":days+"d"}</span></span>
      ${r?`<span class="flag ${r.level}">MIX ${r.gap}d BUFFER</span>`:`<span class="faint mono" style="font-size:12px">Mix ${fd(mixEff(p))}</span>`}</div></a>`;
}
const PREVIEW_ROUTES=new Set(["wip","delivered"]);
function openFrom(t,e){
  if(PREVIEW_ROUTES.has(currentRoute)){if(e)e.preventDefault();if(S.preview!==t.dataset.open)pv.scrollTop=0;S.preview=t.dataset.open;renderPreview();const x=document.getElementById("pvClose");if(x)x.focus({preventScroll:true});return}
  if(t.tagName!=="A")location.hash="p-"+t.dataset.open;
}
view.addEventListener("click",e=>{const t=e.target.closest("[data-open]");if(!t||e.metaKey||e.ctrlKey||e.shiftKey)return;const inner=e.target.closest("a,button,select,input");if(inner&&inner!==t)return;openFrom(t,e)});
view.addEventListener("keydown",e=>{const t=e.target.closest&&e.target.closest("[data-open]");if(t&&e.key==="Enter"&&e.target===t&&t.tagName!=="A")openFrom(t,e)});

/* ---------- project preview drawer (in progress / delivered pages) ---------- */
const pv=document.createElement("aside");pv.className="pv";pv.id="pv";pv.setAttribute("role","dialog");pv.setAttribute("aria-label","Project preview");pv.hidden=true;
const pvBack=document.createElement("div");pvBack.className="pv-back";pvBack.hidden=true;
document.body.append(pvBack,pv);
function closePreview(){const id=S.preview;S.preview="";renderPreview();const el=id&&view.querySelector(`[data-open="${CSS.escape(id)}"]`);if(el)el.focus({preventScroll:true})}
pvBack.onclick=closePreview;
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&S.preview&&!gOpen&&!e.defaultPrevented)closePreview()});
function renderPreview(){
  const p=S.preview&&PREVIEW_ROUTES.has(currentRoute)?S.projects.find(x=>x.id===S.preview):null;
  if(!p)S.preview="";
  view.querySelectorAll("[data-open]").forEach(el=>el.classList.toggle("sel",!!p&&el.dataset.open===p.id));
  pv.hidden=pvBack.hidden=!p;document.body.classList.toggle("pv-open",!!p);
  if(!p){pv.innerHTML="";return}
  const r=riskOf(p),done=DONE.has(p.status),o=p.orders||{},c=p.contacts||{},assets=p.assets||[];
  const tl=timeline(p),ms=tl.filter(x=>x.d.id!=="cdd"),nDone=ms.filter(x=>x.st==="done").length,nLate=ms.filter(x=>x.st==="late").length;
  const next=ms.find(x=>x.st!=="done"&&x.eff)||ms.find(x=>x.st!=="done");
  const cd=pd(p.cdd),days=cd?Math.round((cd-today())/DAY):null;
  const kv=list=>`<dl class="kv">${list.map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>`;
  const orders=ORDER_KINDS.map(k=>{const x=o[k.k]||{},langs=x.langs||[];const n=langs.length?realLangs(langs).length:+(x.total||0);
    return `<div class="pv-ord"><span class="eyebrow">${k.l}</span><b>${n}</b><span class="pv-codes">${langs.length?langs.map(v=>v==="NA"?"NA":esc(langCode(v))).join(" · "):`<span class="faint">${x.validated?esc(x.validated):n?"Languages not listed":"Not filled in"}</span>`}</span></div>`}).join("");
  const stageN=STAGES.map(s=>[s,assets.filter(a=>(a.stage||"Received")===s).length]);
  pv.innerHTML=`
  <div class="pv-top"><div style="min-width:0"><div class="eyebrow mono">${esc(p.code||"")} · ${esc(p.upid||"")} · ${esc(seasonLabel(p))}</div><h2 class="pv-title">${esc(p.title)}</h2>
    <div class="pv-flags">${pill(p.status)}${r?`<span class="flag ${r.level}">AT RISK · ${r.gap}d buffer</span>`:""}</div></div>
    <button class="btn sm pv-x" type="button" id="pvClose" aria-label="Close preview">✕</button></div>
  <div class="pv-actions"><a class="btn primary sm" href="#p-${esc(p.id)}">Open project →</a><a class="btn sm" href="#edit-${esc(p.id)}">Edit</a></div>
  <div class="pv-dates">${[["Order received",fd(p.orderReceived)],["Mix ETA",fd(mixEff(p))],["Global CDD",fd(p.cdd)],[done?"Status":"Days to CDD",done?esc(p.status):days==null?"—":days<0?`<span style="color:var(--crit)">${Math.abs(days)}d late</span>`:days+"d"]].map(([l,v])=>`<div class="cell"><span class="eyebrow">${l}</span><b>${v}</b></div>`).join("")}</div>
  <section class="pv-sec"><span class="eyebrow">Timeline</span>
    <div class="pv-prog"><span class="track"><span class="fill" style="display:block;width:${ms.length?Math.round(nDone/ms.length*100):0}%"></span></span><span class="mono">${nDone}/${ms.length} done${nLate?` · <span style="color:var(--crit)">${nLate} late</span>`:""}</span></div>
    ${next?`<p class="pv-next">Next: <b>${esc(next.d.l)}</b> <span class="mono">${fd(next.eff)}</span> <span class="st ${next.st}">${esc(next.txt)}</span></p>`:`<p class="pv-next muted">All milestones done.</p>`}</section>
  <section class="pv-sec"><span class="eyebrow">Content & service</span>${kv([["Service",esc(p.service||"—")],["Language",esc(p.origLang||"—")],["Eps / runtime",`<span class="mono">${esc(p.eps||"—")} · ${esc(p.runtime||"—")}</span>`],["Security",p.tier!==""&&p.tier!=null?"Tier "+esc(p.tier):"—"],["Workflow",esc(p.workflow||"—")],["Genre",(p.genres||[]).map(g=>`<span class="tag">${esc(g)}</span>`).join("")||"—"]])}
    ${p.synopsis?`<p class="muted pv-syn">${esc(p.synopsis)}</p>`:""}</section>
  <section class="pv-sec"><span class="eyebrow">Validated orders</span><div class="pv-ords">${orders}</div></section>
  <section class="pv-sec"><span class="eyebrow">Team</span>${kv([["Client",esc(c.client||"—")],["E2E Sr TM",esc(c.e2e||"—")],["Title mgr",esc(c.tm||"—")],["Primary OM",esc(c.pom||"—")],["Sub OM",esc(c.subom||"—")]])}</section>
  <section class="pv-sec"><span class="eyebrow">Client assets · ${assets.length}</span>${assets.length?`<div class="pv-stages">${stageN.map(([s,n])=>`<div class="cell"><b>${n}</b><span>${s}</span></div>`).join("")}</div>`:`<p class="faint" style="margin:8px 0 0;font-size:13px">No assets logged yet.</p>`}</section>`;
  document.getElementById("pvClose").onclick=closePreview;
}

/* ---------- projects in progress ---------- */
function renderWip(){
  const ACTIVE=["WIP","In-Progress","On Hold"];
  let rows=S.projects.filter(p=>!DONE.has(p.status));
  const counts=Object.fromEntries(ACTIVE.map(s=>[s,rows.filter(p=>p.status===s).length]));
  if(S.wipStatus)rows=rows.filter(p=>p.status===S.wipStatus);
  if(S.wipQ){const q=S.wipQ.toLowerCase();rows=rows.filter(p=>[p.title,p.code,p.upid,p.intakeId,p.origLang,p.service].join(" ").toLowerCase().includes(q))}
  rows.sort((a,b)=>(a.cdd||"9999").localeCompare(b.cdd||"9999"));
  const total=S.projects.filter(p=>!DONE.has(p.status)).length;
  let body;
  if(!rows.length)body=`<div class="empty">${total?"No in-progress projects match.":S.mode==="loading"?"Loading projects…":`Nothing in progress. <a href="#new">Add a project</a>.`}</div>`;
  else if(S.wipView==="cards")body=`<div class="cards">${rows.map(p=>projCard(p)).join("")}</div>`;
  else if(S.wipView==="board"){const cols=S.wipStatus?[S.wipStatus]:ACTIVE;
    body=`<div class="board" style="grid-template-columns:repeat(${cols.length},minmax(240px,1fr))">${cols.map(s=>{const list=rows.filter(p=>p.status===s);return `<div class="col"><div class="col-h">${pill(s)}<span class="mono faint">${list.length}</span></div>${list.map(p=>projCard(p,true)).join("")||`<span class="faint" style="font-size:13px;padding:4px">None</span>`}</div>`}).join("")}</div>`}
  else body=`<div class="table-wrap">${projTable(rows)}</div>`;
  view.innerHTML=`
  <section class="head"><div><div class="eyebrow">Work in progress</div><h1>Projects in progress</h1><p>Everything not yet fully delivered or closed for billing, nearest Global CDD first. Click a project to preview it.</p></div>
    <a class="btn primary" href="#new">+ New project</a></section>
  <section class="panel">
    <div class="head">
      <div class="seg" role="group" aria-label="Status">
        <button type="button" data-ws="" aria-pressed="${!S.wipStatus}">All active <span class="mono">${total}</span></button>
        ${ACTIVE.map(s=>`<button type="button" data-ws="${s}" aria-pressed="${S.wipStatus===s}">${s} <span class="mono">${counts[s]}</span></button>`).join("")}
      </div>
      <div class="tools">
        <input id="wq" type="search" placeholder="Search in progress…" value="${esc(S.wipQ)}" aria-label="Search in-progress projects">
        <div class="seg" role="group" aria-label="Project view">
          ${[["list","List"],["cards","Cards"],["board","Board"]].map(([k,l])=>`<button type="button" data-wv="${k}" aria-pressed="${S.wipView===k}">${l}</button>`).join("")}
        </div>
      </div>
    </div>
    ${body}
  </section>`;
  view.querySelectorAll("[data-ws]").forEach(b=>b.onclick=()=>{S.wipStatus=b.dataset.ws;renderWip();renderPreview()});
  view.querySelectorAll("[data-wv]").forEach(b=>b.onclick=()=>{S.wipView=b.dataset.wv;try{localStorage.setItem("dubdesk.wipView",S.wipView)}catch(e){}renderWip();renderPreview()});
  const q=document.getElementById("wq");q.oninput=()=>{S.wipQ=q.value;const pos=q.selectionStart;renderWip();renderPreview();const n=document.getElementById("wq");n.focus();n.setSelectionRange(pos,pos)};
}

/* ---------- projects delivered ---------- */
function renderDelivered(){
  const ST=["Fully Delivered","Closed for Billing"];
  const all=S.projects.filter(p=>DONE.has(p.status));let rows=all.slice();
  const counts=Object.fromEntries(ST.map(s=>[s,all.filter(p=>p.status===s).length]));
  if(S.delStatus)rows=rows.filter(p=>p.status===S.delStatus);
  if(S.delQ){const q=S.delQ.toLowerCase();rows=rows.filter(p=>[p.title,p.code,p.upid,p.intakeId,p.origLang,p.service].join(" ").toLowerCase().includes(q))}
  rows.sort((a,b)=>(b.cdd||"").localeCompare(a.cdd||""));
  const body=!rows.length?`<div class="empty">${all.length?"No delivered projects match.":S.mode==="loading"?"Loading projects…":"Nothing delivered yet. Projects show up here once their status is Fully Delivered or Closed for Billing."}</div>`
    :S.delView==="cards"?`<div class="cards">${rows.map(p=>projCard(p)).join("")}</div>`:`<div class="table-wrap">${projTable(rows,true)}</div>`;
  view.innerHTML=`
  <section class="head"><div><div class="eyebrow">Done</div><h1>Projects delivered</h1><p>Fully delivered or closed for billing, most recent Global CDD first.</p></div></section>
  <section class="panel">
    <div class="head">
      <div class="seg" role="group" aria-label="Status">
        <button type="button" data-ds="" aria-pressed="${!S.delStatus}">All <span class="mono">${all.length}</span></button>
        ${ST.map(s=>`<button type="button" data-ds="${s}" aria-pressed="${S.delStatus===s}">${s} <span class="mono">${counts[s]}</span></button>`).join("")}
      </div>
      <div class="tools">
        <input id="dq" type="search" placeholder="Search delivered…" value="${esc(S.delQ)}" aria-label="Search delivered projects">
        <div class="seg" role="group" aria-label="Project view">
          ${[["list","List"],["cards","Cards"]].map(([k,l])=>`<button type="button" data-dv="${k}" aria-pressed="${S.delView===k}">${l}</button>`).join("")}
        </div>
      </div>
    </div>
    ${body}
  </section>`;
  view.querySelectorAll("[data-ds]").forEach(b=>b.onclick=()=>{S.delStatus=b.dataset.ds;renderDelivered();renderPreview()});
  view.querySelectorAll("[data-dv]").forEach(b=>b.onclick=()=>{S.delView=b.dataset.dv;try{localStorage.setItem("dubdesk.delView",S.delView)}catch(e){}renderDelivered();renderPreview()});
  const q=document.getElementById("dq");q.oninput=()=>{S.delQ=q.value;const pos=q.selectionStart;renderDelivered();renderPreview();const n=document.getElementById("dq");n.focus();n.setSelectionRange(pos,pos)};
}

/* ---------- metrics ---------- */
function bars(title,eyebrow,entries){
  const max=Math.max(1,...entries.map(e=>e[1]));
  return `<div class="panel"><span class="eyebrow">${eyebrow}</span><h2>${title}</h2><div class="bars">${entries.length?entries.map(([l,n])=>`<div class="barrow"><span class="bl" title="${esc(l)}">${esc(l)}</span><span class="track"><span class="fill" style="display:block;width:${Math.max(3,n/max*100)}%"></span></span><span class="n">${n}</span></div>`).join(""):`<span class="faint">No data yet</span>`}</div></div>`;
}
function tally(list,fn,order){const m=new Map();list.forEach(p=>{[].concat(fn(p)).forEach(k=>{if(k===""||k==null)return;m.set(k,(m.get(k)||0)+1)})});
  let e=[...m.entries()];if(order)e.sort((a,b)=>order.indexOf(a[0])-order.indexOf(b[0]));else e.sort((a,b)=>b[1]-a[1]);return e}
function renderMetrics(){
  const P=S.projects,act=P.filter(p=>!DONE.has(p.status));
  const risks=act.filter(p=>riskOf(p)).length,month=P.filter(p=>inWin(p,"month")).length;
  const late=act.filter(p=>{const c=pd(p.cdd);return c&&c<today()}).length;
  const eps=act.reduce((s,p)=>s+(+p.eps||0),0);
  const totals=ORDER_KINDS.map(k=>[k.l,act.reduce((s,p)=>s+(+((p.orders||{})[k.k]||{}).total||0),0)]);
  view.innerHTML=`
  <section class="head"><div><div class="eyebrow">Portfolio</div><h1>Metrics</h1><p class="status-line">${esc(modeLine())}</p></div></section>
  <section class="kpis five">
    <div class="panel kpi"><span class="eyebrow">Total projects</span><span class="num">${P.length}</span><span class="sub">${P.length-act.length} delivered or closed</span></div>
    <div class="panel kpi deliv"><span class="eyebrow">In progress</span><span class="num">${act.length}</span><span class="sub">${eps} episodes in flight</span></div>
    <div class="panel kpi"><span class="eyebrow">CDD this month</span><span class="num">${month}</span><span class="sub mono">${esc(rangeLabel("month"))}</span></div>
    <div class="panel kpi risk"><span class="eyebrow">At risk</span><span class="num">${risks}</span><span class="sub">Mix ETA ≤ 14 days from CDD</span></div>
    <div class="panel kpi risk"><span class="eyebrow">Past CDD, open</span><span class="num">${late}</span><span class="sub">Not marked delivered</span></div>
  </section>
  <section class="panel chart">
    <div class="head"><div><span class="eyebrow">Monthly deliverables</span><h2>Due by Global CDD month</h2></div>
      <div class="seg" role="group" aria-label="Count">
        <button type="button" data-chart="titles" aria-pressed="${S.chart==="titles"}">Titles</button>
        <button type="button" data-chart="eps" aria-pressed="${S.chart==="eps"}">Episodes</button></div></div>
    ${chartSvg()}
  </section>
  <section class="mgrid">
    ${bars("By order status","All projects",tally(P,p=>p.status,STATUSES))}
    ${bars("By service","All projects",tally(P,p=>p.service))}
    ${bars("Validated order totals","In progress",totals)}
    ${bars("Most ordered languages","In progress · all order types",tally(act,p=>[...new Set(ORDER_KINDS.flatMap(k=>realLangs(((p.orders||{})[k.k]||{}).langs)))].map(v=>langCode(v)+" · "+langName(v))).slice(0,8))}
    ${bars("By original language","All projects",tally(P,p=>p.origLang).slice(0,8))}
    ${bars("By genre","All projects · top 8",tally(P,p=>p.genres||[]).slice(0,8))}
    ${bars("By security tier","All projects",tally(P,p=>p.tier!==""&&p.tier!=null?"Tier "+p.tier:"",["Tier 0","Tier 1","Tier 2","Tier 3","Tier 4"]))}
    ${bars("By workflow","All projects",tally(P,p=>p.workflow,["Scripted","Unscripted"]))}
    ${bars("Assets logged","All projects",ASSET_TYPES.map(t=>[t.l,P.reduce((s,p)=>s+(p.assets||[]).filter(a=>a.type===t.k).length,0)]))}
    ${bars("Assets shared with vendor","All projects",ASSET_TYPES.map(t=>[t.l,P.reduce((s,p)=>s+(p.assets||[]).filter(a=>a.type===t.k&&a.stage==="Shared with vendor").length,0)]))}
  </section>`;
  view.querySelectorAll("[data-chart]").forEach(b=>b.onclick=()=>{S.chart=b.dataset.chart;renderMetrics()});
}
function renderMissing(){
  if(S.mode==="loading"){view.innerHTML=`<section class="panel empty">Loading project…</section>`;return}
  view.innerHTML=`<section class="panel empty"><h2>Project not found</h2><p>It may have been deleted. <a href="#dashboard">Back to the dashboard</a></p></section>`;
}
function modeLine(){
  if(S.mode==="loading")return S.loadNote?"Can't reach shared storage yet. Retrying…":"Connecting to shared storage…";
  if(S.mode==="local")return "Saved in this browser only";
  return "Synced · shared with everyone on this tracker";
}

/* ---------- dashboard ---------- */
function renderDash(){
  const P=S.projects;
  const active=P.filter(p=>!DONE.has(p.status)).length;
  const deliv=P.filter(p=>inWin(p,S.win));
  const risks=P.map(p=>({p,r:riskOf(p)})).filter(x=>x.r).sort((a,b)=>a.r.gap-b.r.gap);
  const delivered=P.filter(p=>p.status==="Fully Delivered").length;
  let rows=P.slice();
  if(S.q){const q=S.q.toLowerCase();rows=rows.filter(p=>[p.title,p.code,p.upid,p.intakeId,p.origLang].join(" ").toLowerCase().includes(q))}
  if(S.status)rows=rows.filter(p=>p.status===S.status);
  if(S.cddWin==="risk")rows=rows.filter(p=>riskOf(p));else if(S.cddWin)rows=rows.filter(p=>inWin(p,S.cddWin));
  rows.sort((a,b)=>(a.cdd||"9999").localeCompare(b.cdd||"9999"));
  const winName={week:"this week",month:"this month","3m":"next 3 months"}[S.win];

  view.innerHTML=`
  <section class="head">
    <div><div class="eyebrow">Amazon · dubbing & localization</div><h1>Project dashboard</h1><p class="status-line">${esc(modeLine())}</p></div>
    <a class="btn primary" href="#new">+ New project</a>
  </section>
  <section class="kpis">
    <div class="panel kpi"><span class="eyebrow">Total projects</span><span class="num">${P.length}</span><span class="sub">${active} active · ${delivered} fully delivered</span></div>
    <div class="panel kpi deliv"><span class="eyebrow">Delivering ${esc(winName)}</span><span class="num">${deliv.length}</span>
      <div class="seg" role="group" aria-label="Delivery window">
        ${[["week","Week"],["month","Month"],["3m","3 Months"]].map(([k,l])=>`<button type="button" data-win="${k}" aria-pressed="${S.win===k}">${l}</button>`).join("")}
      </div><span class="sub mono">Global CDD ${esc(rangeLabel(S.win))}</span></div>
    <div class="panel kpi risk"><span class="eyebrow">At risk</span><span class="num">${risks.length}</span><span class="sub">Mix ETA within 14 days of Global CDD</span></div>
    <div class="panel kpi"><span class="eyebrow">Episodes in flight</span><span class="num">${P.filter(p=>!DONE.has(p.status)).reduce((s,p)=>s+(+p.eps||0),0)}</span><span class="sub">Across active orders</span></div>
  </section>
  <section class="grid2">
    <div class="panel chart">
      <div class="head"><div><span class="eyebrow">Monthly deliverables</span><h2>Due by Global CDD month</h2></div>
        <div class="seg" role="group" aria-label="Count">
          <button type="button" data-chart="titles" aria-pressed="${S.chart==="titles"}">Titles</button>
          <button type="button" data-chart="eps" aria-pressed="${S.chart==="eps"}">Episodes</button>
        </div></div>
      ${chartSvg()}
    </div>
    <div class="panel">
      <div class="head"><div><span class="eyebrow">Needs attention</span><h2>Projects at risk</h2></div>
        ${risks.length?`<button class="btn sm" type="button" data-cddwin="risk">Show in list</button>`:""}</div>
      <div class="risk-list">${risks.length?risks.map(({p,r})=>`
        <a class="risk-item ${r.level}" href="#p-${esc(p.id)}"><span class="stripe"></span>
          <span style="min-width:0"><span class="t">${esc(p.title)}</span><span class="d mono">${esc(p.code||"")} · Mix ${fd(mixEff(p))} → CDD ${fd(p.cdd)}</span></span>
          <span class="gap" style="color:${r.level==="crit"?"var(--crit)":"var(--warn)"}">${r.gap}d<small>BUFFER</small></span></a>`).join(""):`<p class="muted">No projects at risk. A project shows here when its Mix ETA lands within two weeks of the Global CDD.</p>`}
      </div>
    </div>
  </section>
  <section class="panel">
    <div class="head"><div><span class="eyebrow">All projects</span><h2>Project ledger</h2></div>
      <div class="tools">
        <input id="q" type="search" placeholder="Search title, code, UPID…" value="${esc(S.q)}" aria-label="Search projects">
        <select id="fs" aria-label="Order status"><option value="">All statuses</option>${STATUSES.map(s=>`<option ${S.status===s?"selected":""}>${s}</option>`).join("")}</select>
        <select id="fw" aria-label="CDD window"><option value="">Any CDD</option>
          ${[["week","CDD this week"],["month","CDD this month"],["3m","CDD next 3 months"],["risk","At risk only"]].map(([k,l])=>`<option value="${k}" ${S.cddWin===k?"selected":""}>${l}</option>`).join("")}</select>
      </div></div>
    <div class="table-wrap">${rows.length?projTable(rows):`<div class="empty">${P.length?"No projects match these filters.":S.mode==="loading"?"Loading projects…":`No projects yet. <a href="#new">Add your first project</a>.`}</div>`}</div>
  </section>`;

  view.querySelectorAll("[data-win]").forEach(b=>b.onclick=()=>{S.win=b.dataset.win;renderDash()});
  view.querySelectorAll("[data-chart]").forEach(b=>b.onclick=()=>{S.chart=b.dataset.chart;renderDash()});
  view.querySelectorAll("[data-cddwin]").forEach(b=>b.onclick=()=>{S.cddWin=b.dataset.cddwin;renderDash();document.getElementById("fw").scrollIntoView({behavior:"smooth",block:"center"})});
  const q=document.getElementById("q");q.oninput=()=>{S.q=q.value;const pos=q.selectionStart;renderDash();const n=document.getElementById("q");n.focus();n.setSelectionRange(pos,pos)};
  document.getElementById("fs").onchange=e=>{S.status=e.target.value;renderDash()};
  document.getElementById("fw").onchange=e=>{S.cddWin=e.target.value;renderDash()};
}

function chartSvg(){
  const t=today();const months=[];
  for(let i=-5;i<=6;i++){const d=new Date(t.getFullYear(),t.getMonth()+i,1);months.push({y:d.getFullYear(),m:d.getMonth(),v:0,cur:i===0})}
  S.projects.forEach(p=>{const c=pd(p.cdd);if(!c)return;const b=months.find(x=>x.y===c.getFullYear()&&x.m===c.getMonth());if(b)b.v+=S.chart==="eps"?(+p.eps||0):1});
  const W=720,H=250,L=40,R=16,T=22,B=34;const max=Math.max(4,...months.map(m=>m.v));
  const step=max<=5?1:Math.ceil(max/4);const top=Math.ceil(max/step)*step;
  const x=i=>L+i*(W-L-R)/(months.length-1),y=v=>T+(H-T-B)*(1-v/top);
  let grid="";for(let v=0;v<=top;v+=step)grid+=`<line class="gridline" x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L-8}" y="${y(v)+4}" text-anchor="end">${v}</text>`;
  const pts=months.map((m,i)=>[x(i),y(m.v)]);
  const line=pts.map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+","+p[1].toFixed(1)).join("");
  const area=line+`L${x(months.length-1)},${y(0)}L${x(0)},${y(0)}Z`;
  const ci=months.findIndex(m=>m.cur);
  const labels=months.map((m,i)=>`<text x="${x(i)}" y="${H-12}" text-anchor="middle" ${m.cur?'style="fill:var(--cyan)"':""}>${MON[m.m]}${m.m===0||i===0?" '"+String(m.y).slice(2):""}</text>`).join("");
  const dots=months.map((m,i)=>`<g><circle cx="${pts[i][0]}" cy="${pts[i][1]}" r="${m.cur?6:3.5}" fill="${m.cur?"var(--cyan)":"var(--ink)"}" stroke="var(--cyan)" stroke-width="2"/>${m.v?`<text class="lbl" x="${pts[i][0]}" y="${pts[i][1]-11}" text-anchor="middle">${m.v}</text>`:""}<title>${MON[m.m]} ${m.y}: ${m.v} ${S.chart==="eps"?"episodes":"titles"}</title></g>`).join("");
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Line chart of ${S.chart==="eps"?"episodes":"titles"} due per month">
    <defs><linearGradient id="ga" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#5ee7ff" stop-opacity=".35"/><stop offset="1" stop-color="#5ee7ff" stop-opacity="0"/></linearGradient>
    <filter id="glow" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    <rect x="${x(ci)-22}" y="${T-8}" width="44" height="${H-T-B+8}" rx="8" fill="rgba(94,231,255,.07)"/>
    ${grid}<path d="${area}" fill="url(#ga)"/><path d="${line}" fill="none" stroke="#5ee7ff" stroke-width="2.5" stroke-linejoin="round" filter="url(#glow)"/>${dots}${labels}</svg>
    <div class="legend"><span>Highlighted column = current month</span><span>Counts by Global CDD</span></div>`;
}

/* ---------- form ---------- */
function msHtml(id,options,selected,o){
  o=o||{};let g="";
  const items=options.map((x,i)=>{x=typeof x==="string"?{v:x,l:x,c:x}:x;let h="";
    if(x.g&&x.g!==g){g=x.g;h=`<div class="ms-g">${esc(g)}</div>`}
    return h+`<label data-q="${esc((x.l+" "+(x.s||"")).toLowerCase())}"><input type="checkbox" value="${esc(x.v)}" data-chip="${esc(x.c||x.l)}" data-name="${esc(x.l)}" ${x.x?'data-excl="1"':""} ${selected.includes(x.v)?"checked":""} id="${id}-${i}"><span>${esc(x.l)}${x.s?`<small>${esc(x.s)}</small>`:""}</span></label>`}).join("");
  return `<div class="ms ${o.cls||""}" id="${id}" data-ph="${esc(o.ph||"Select one or more")}"><button type="button" class="ms-btn" aria-haspopup="listbox" aria-expanded="false"></button>
  <div class="ms-pop" hidden><input type="search" placeholder="${esc(o.filter||"Filter…")}" aria-label="${esc(o.filter||"Filter")}">
  <div class="ms-list">${items}</div>
  <div class="ms-foot"><span class="cnt"></span><button type="button" class="btn sm clr">Clear</button></div></div></div>`;
}
const msValues=root=>[...root.querySelectorAll(".ms-list input:checked")].map(i=>i.value);
function wireMs(root,onChange){
  const btn=root.querySelector(".ms-btn"),pop=root.querySelector(".ms-pop"),f=pop.querySelector("input[type=search]");
  const sync=()=>{const v=[...root.querySelectorAll(".ms-list input:checked")];
    btn.innerHTML=v.length?v.map(x=>`<span class="chip" title="${esc(x.dataset.name)}">${esc(x.dataset.chip)}</span>`).join(""):`<span class="ph">${esc(root.dataset.ph)}</span>`;
    pop.querySelector(".cnt").textContent=v.length+" selected";if(onChange)onChange(v.map(x=>x.value))};
  const host=root.closest(".panel");
  const open=o=>{pop.hidden=!o;btn.setAttribute("aria-expanded",o);if(host)host.classList.toggle("lift",!!host.querySelector(".ms-pop:not([hidden])"));if(o)f.focus()};
  btn.onclick=()=>open(pop.hidden);
  f.oninput=()=>{const q=f.value.toLowerCase().trim();root.querySelectorAll(".ms-list label").forEach(l=>l.hidden=!!q&&!l.dataset.q.includes(q));
    root.querySelectorAll(".ms-g").forEach(h=>{let n=h.nextElementSibling,any=false;while(n&&!n.classList.contains("ms-g")){if(!n.hidden)any=true;n=n.nextElementSibling}h.hidden=!any})};
  root.querySelector(".ms-list").onchange=e=>{const t=e.target;if(t&&t.checked){root.querySelectorAll(".ms-list input:checked").forEach(i=>{if(i!==t&&(t.dataset.excl||i.dataset.excl))i.checked=false})}sync()};
  root.querySelector(".clr").onclick=()=>{root.querySelectorAll(".ms-list input").forEach(i=>i.checked=false);sync()};
  document.addEventListener("click",e=>{if(!root.contains(e.target))open(false)});
  root.addEventListener("keydown",e=>{if(e.key==="Escape"){open(false);btn.focus()}});
  sync();
}
function renderForm(p){
  const isEdit=!!p;p=p||{seasonType:"season",client:"Amazon",status:"WIP",genres:[],orders:{},contacts:{}};
  const o=p.orders||{},c=p.contacts||{};
  const opt=(arr,v)=>arr.map(a=>`<option ${a===v?"selected":""}>${esc(a)}</option>`).join("");
  view.innerHTML=`
  <section class="head"><div><div class="eyebrow">${isEdit?"Edit project":"New project"}</div><h1>${isEdit?esc(p.title):"Add a project"}</h1><p>Fields marked <span style="color:var(--cyan)">*</span> are required.</p></div>
    <a class="btn" href="${isEdit?"#p-"+esc(p.id):"#dashboard"}">Cancel</a></section>
  <form class="form" id="pf" novalidate>
    <section class="panel"><div class="section-title"><span class="eyebrow">01</span><h2>Title identity</h2></div>
      <div class="fs">
        <label class="f"><span class="lt">UPID <span class="req">*</span></span><input id="upid" required pattern="[A-Za-z0-9_\\-]+" class="mono-in" value="${esc(p.upid)}" placeholder="UPID00A12B"><span class="hint">Letters and numbers</span></label>
        <label class="f"><span class="lt">CODE <span class="req">*</span></span><input id="code" required pattern="[A-Z0-9_\\-]+" class="mono-in" value="${esc(p.code)}" placeholder="THEBOYS4"><span class="hint">Capitals and numbers, auto-capitalized</span></label>
        <label class="f">Intake ID<input id="intakeId" pattern="[A-Za-z0-9_\\-]+" class="mono-in" value="${esc(p.intakeId)}" placeholder="INT-48213"></label>
        <label class="f two"><span class="lt">Full title <span class="req">*</span></span><input id="title" required value="${esc(p.title)}" placeholder="Series or movie title"></label>
        <label class="f">S# or Movie<span class="combo"><select id="seasonType" aria-label="Season or movie"><option value="season" ${p.seasonType!=="movie"?"selected":""}>Season</option><option value="movie" ${p.seasonType==="movie"?"selected":""}>MOVIE</option></select>
          <input id="season" type="number" min="1" step="1" value="${esc(p.season)}" placeholder="S#" aria-label="Season number" ${p.seasonType==="movie"?"disabled":""}></span></label>
        <label class="f">Eps<input id="eps" type="number" min="0" step="1" class="mono-in" value="${esc(p.eps)}" placeholder="8"></label>
        <label class="f">Runtime<input id="runtime" class="mono-in" pattern="\\d{1,3}:[0-5]\\d:[0-5]\\d" value="${esc(p.runtime)}" placeholder="HH:MM:SS"><span class="hint">Total or per-episode, as HH:MM:SS</span></label>
        <label class="f">Original language<select id="origLang"><option value="">Select language</option>${opt(LANGS,p.origLang)}</select></label>
        <div class="f full"><label class="f" for="genres-btn" style="margin-bottom:6px">Genre</label>${msHtml("genres",GENRES,p.genres||[],{ph:"Select one or more genres",filter:"Filter genres…"})}</div>
        <label class="f full">Synopsis<textarea id="synopsis" placeholder="Short logline or synopsis">${esc(p.synopsis)}</textarea></label>
      </div></section>

    <section class="panel"><div class="section-title"><span class="eyebrow">02</span><h2>Service & security</h2></div>
      <div class="fs">
        <label class="f"><span class="lt">Service <span class="req">*</span></span><select id="service" required><option value="">Select service</option>${opt(SERVICES,p.service)}</select></label>
        <label class="f">Content security tier<select id="tier"><option value="">Select tier</option>${[0,1,2,3,4].map(n=>`<option value="${n}" ${String(p.tier)===String(n)?"selected":""}>Tier ${n}</option>`).join("")}</select></label>
        <label class="f">Client<select id="client">${opt(["Amazon"],p.client||"Amazon")}</select></label>
        <label class="f">Workflow<select id="workflow"><option value="">Select workflow</option>${opt(["Scripted","Unscripted"],p.workflow)}</select></label>
        <label class="f two">Playbook link<input id="playbook" type="url" value="${esc(p.playbook)}" placeholder="https://"></label>
      </div></section>

    <section class="panel"><div class="section-title"><span class="eyebrow">03</span><h2>Schedule & status</h2></div>
      <div class="fs">
        <label class="f">Order received<input id="orderReceived" type="date" value="${esc(p.orderReceived)}"></label>
        <label class="f">Est. start<input id="estStart" type="date" value="${esc(p.estStart)}"></label>
        
        <label class="f"><span class="lt">Global CDD <span class="req">*</span></span><input id="cdd" type="date" required value="${esc(p.cdd)}"></label>
        <label class="f"><span class="lt">Order status <span class="req">*</span></span><select id="status" required>${opt(STATUSES,p.status)}</select></label>
        <label class="f">Mix ETA override<input id="mixEta" type="date" value="${esc(p.mixEta)}"><span class="hint">Leave blank to use the timeline's Mix to Deluxe date</span></label>
      </div></section>

    <section class="panel"><div class="section-title"><span class="eyebrow">04</span><h2>Validated orders</h2></div>
      <p class="faint" style="margin:-6px 0 14px;font-size:13px">Select every language the client ordered for each order type. Totals count themselves.</p>
      <div class="orders langs">${ORDER_KINDS.map(k=>{const x=o[k.k]||{};return `<div class="order-card"><div class="oc-head"><div><span class="eyebrow">Validated orders</span><h3 style="color:var(--fg);margin-top:2px">${k.l}</h3></div><span class="oc-total"><span class="eyebrow">Total</span><b id="o-${k.k}-t">${realLangs(x.langs).length}</b></span></div>
        ${msHtml("o-"+k.k,LANG_OPTS,x.langs||[],{ph:"Select languages",filter:"Search language, code or locale…",cls:"ms-langs"})}
        ${x.validated?`<span class="faint" style="font-size:12px">Earlier note: ${esc(x.validated)}</span>`:""}</div>`}).join("")}</div></section>

    <section class="panel"><div class="section-title"><span class="eyebrow">05</span><h2>Team</h2></div>
      <div class="fs">
        <label class="f">Client contact<input id="c-client" value="${esc(c.client)}"></label>
        <label class="f">E2E Senior TM<input id="c-e2e" value="${esc(c.e2e)}"></label>
        <label class="f">Title manager<input id="c-tm" value="${esc(c.tm)}"></label>
        <label class="f">Primary order manager<input id="c-pom" value="${esc(c.pom)}"></label>
        <label class="f">Sub OM<input id="c-subom" value="${esc(c.subom)}"></label>
      </div></section>

    <div class="form-actions"><span class="err" id="ferr"></span><a class="btn" href="${isEdit?"#p-"+esc(p.id):"#dashboard"}">Cancel</a><button class="btn primary" type="submit">${isEdit?"Save changes":"Create project"}</button></div>
  </form>`;
  wireMs(document.getElementById("genres"));
  ORDER_KINDS.forEach(k=>wireMs(document.getElementById("o-"+k.k),v=>{document.getElementById(`o-${k.k}-t`).textContent=realLangs(v).length}));
  document.querySelector("#genres .ms-btn").id="genres-btn";
  const code=document.getElementById("code");code.oninput=()=>{const s=code.selectionStart;code.value=code.value.toUpperCase();code.setSelectionRange(s,s)};
  const st=document.getElementById("seasonType"),sn=document.getElementById("season");st.onchange=()=>{sn.disabled=st.value==="movie";if(sn.disabled)sn.value=""};
  document.getElementById("pf").onsubmit=async e=>{
    e.preventDefault();const f=e.target,err=document.getElementById("ferr");
    const bad=[...f.querySelectorAll("input,select,textarea")].find(i=>!i.disabled&&!i.checkValidity());
    if(bad){const lbl=bad.closest("label");err.textContent=`Check "${(lbl?(lbl.querySelector(".lt")||lbl.childNodes[0]).textContent.replace("*",""):"a field").trim()}" — it's empty or in the wrong format.`;(bad._gbtn||bad).focus();return}
    const v=id=>document.getElementById(id).value.trim();
    const np={...p,id:p.id||newId(),upid:v("upid"),code:v("code").toUpperCase(),intakeId:v("intakeId"),title:v("title"),seasonType:v("seasonType"),season:v("seasonType")==="movie"?"":v("season"),
      eps:v("eps"),runtime:v("runtime"),origLang:v("origLang"),genres:[...document.querySelectorAll("#genres .ms-list input:checked")].map(i=>i.value),synopsis:v("synopsis"),
      service:v("service"),tier:v("tier"),client:v("client"),workflow:v("workflow"),playbook:v("playbook"),orderReceived:v("orderReceived"),estStart:v("estStart"),mixEta:v("mixEta"),cdd:v("cdd"),status:v("status"),
      orders:Object.fromEntries(ORDER_KINDS.map(k=>{const langs=msValues(document.getElementById("o-"+k.k)),old=(p.orders||{})[k.k]||{};return[k.k,{langs,total:String(realLangs(langs).length),validated:old.validated||""}]})),
      contacts:{client:v("c-client"),e2e:v("c-e2e"),tm:v("c-tm"),pom:v("c-pom"),subom:v("c-subom")},
      assets:p.assets||[],createdAt:p.createdAt||new Date().toISOString(),updatedAt:new Date().toISOString()};
    const b=f.querySelector("button[type=submit]");b.disabled=true;
    try{await saveProject(np);if(S.db){const i=S.projects.findIndex(x=>x.id===np.id);if(i>=0)S.projects[i]=np;else S.projects.push(np)}toast(isEdit?"Project saved":"Project created");location.hash="p-"+np.id}
    catch(ex){writeErr(ex);b.disabled=false}
  };
}

/* ---------- project page ---------- */
function slaFor(a){
  const h=+((S.sla[a.type]||{}).hours);const rec=a.received?new Date(a.received):null;
  if(!h||!rec||isNaN(rec))return{txt:"No SLA set",cls:"",due:null};
  const due=new Date(+rec+h*3600000);
  if(a.stage==="Shared with vendor"){const at=a.sharedAt?new Date(a.sharedAt):null;return at&&at>due?{txt:"Missed",cls:"late",due}:{txt:"Met",cls:"ok",due}}
  return new Date()>due?{txt:"Overdue",cls:"late",due}:{txt:"Due "+fdt(due.toISOString()),cls:"pend",due};
}
function lineHtml(rows,p){
  const dated=rows.filter(r=>r.eff).sort((a,b)=>a.eff.localeCompare(b.eff)||TL_DEF.indexOf(a.d)-TL_DEF.indexOf(b.d));
  if(!dated.length)return `<div class="empty">Enter the client schedule dates for the videos in the Milestones view and the timeline will build itself from the SLAs.</div>`;
  const undated=rows.filter(r=>!r.eff),t0=isoOf(today());
  const PH={"PRELIM":"p1","FINAL":"p2","CLEAN":"p3","M&E AND MIX":"p4","ADDITIONAL DELIVERABLES":"p5","DELIVERY":"p6"};
  const PHS={"M&E AND MIX":"M&E · MIX","ADDITIONAL DELIVERABLES":"ADDITIONAL"};
  let html="",pinned=false;
  const node=r=>{const cdd=r.d.id==="cdd";return `<li class="hn ${PH[r.d.ph]} ${cdd?"is-cdd":""}" title="${esc(r.d.l)}: ${r.eff?fd(r.eff):"no date"} · ${esc(r.txt)}">
    <span class="hph">${esc(PHS[r.d.ph]||r.d.ph)}</span><span class="hdot ${r.st}"></span>
    <span class="hnm">${esc(r.d.l)}</span><span class="hdt ${r.st==="late"?"late":""}">${r.eff?fd(r.eff):"No date"}</span>
    ${r.changed?`<span class="hwas">Sch ${fd(r.sch).slice(0,6)}</span>`:""}<span class="st ${r.st}">${esc(r.txt)}</span></li>`};
  dated.forEach(r=>{if(!pinned&&r.eff>t0){html+=`<li class="hpin" id="hpin"><span>TODAY<b>${fd(t0).slice(0,6)}</b></span></li>`;pinned=true}html+=node(r)});
  if(!pinned)html+=`<li class="hpin" id="hpin"><span>TODAY<b>${fd(t0).slice(0,6)}</b></span></li>`;
  undated.forEach(r=>html+=node(r));
  return `<div class="htl-wrap" id="htl"><ol class="htl">${html}</ol></div>
    <div class="legend" style="margin-top:12px"><span><i class="sw" style="background:var(--ok)"></i>Done</span><span><i class="sw" style="background:var(--cyan)"></i>Scheduled</span><span><i class="sw" style="background:var(--warn)"></i>Due within 3 working days</span><span><i class="sw" style="background:var(--crit)"></i>Late, no actual date</span><span>"Sch" = original SLA date when the ETA moved</span><span>Scroll sideways for more</span></div>`;
}
function timelineHtml(p){
  const rows=timeline(p),t=p.timeline||{};
  const late=rows.filter(r=>r.st==="late"),next=rows.filter(r=>!r.act&&r.eff&&r.st!=="late").sort((a,b)=>a.eff.localeCompare(b.eff))[0];
  const mix=rows.find(r=>r.d.id==="mix"),rk=riskOf(p);
  const gap=mix&&mix.eff&&p.cdd?Math.round((pd(p.cdd)-pd(mix.eff))/DAY):null;
  const di=(id,f,v)=>`<input type="date" id="tl-${id}-${f}" data-tl="${id}" data-f="${f}" value="${esc(v)}" aria-label="${esc(TL_BY[id].l)} ${f==="sch"?"scheduled":f==="upd"?"updated ETA":"actual"} date">`;
  let ph="";
  const table=rows.map(r=>{let pre="";if(r.d.ph!==ph){ph=r.d.ph;pre=`<tr class="ph-row"><td colspan="6">${ph}</td></tr>`}
    const schCell=r.d.field?`<span class="sch">${fd(r.sch)}</span><div class="faint" style="font-size:11px">From project</div>`
      :r.d.anchor?di(r.d.id,"sch",(t.m||{})[r.d.id]?.sch||"")+(r.d.dflt&&!((t.m||{})[r.d.id]||{}).sch&&r.sch?`<div class="faint" style="font-size:11px">Using Clean date ${fd(r.sch)}</div>`:"")
      :`<span class="sch">${fd(r.sch)}</span>`;
    return pre+`<tr class="${r.st==="late"?"is-late":""}"><td><div class="ml" style="font-weight:500">${esc(r.d.l)}</div></td>
      <td class="mono faint" style="font-size:12px;white-space:nowrap">${r.d.from?slaWd(r.d.id)+" wd":r.d.anchor&&!r.d.field?"Client schedule":"—"}</td>
      <td>${schCell}</td><td>${di(r.d.id,"upd",r.upd)}</td><td>${di(r.d.id,"act",r.act)}</td><td><span class="st ${r.st}">${esc(r.txt)}</span></td></tr>`}).join("");
  return `<section class="panel" id="tl-panel">
    <div class="head"><div><span class="eyebrow">Amazon Feature SLA · working days</span><h2>Project timeline</h2></div>
      <div class="tools"><label class="chk"><input type="checkbox" id="tl-stf" ${t.straightToFinal?"checked":""}>Straight to Final (no Prelim)</label>
        <div class="seg" role="group" aria-label="Timeline view"><button type="button" data-tlv="line" aria-pressed="${S.tlView!=="table"}">Timeline</button><button type="button" data-tlv="table" aria-pressed="${S.tlView==="table"}">Milestones</button></div></div></div>
    <div class="tl-sum">
      <div class="cell"><span class="eyebrow">Next milestone</span><b>${next?fd(next.eff):"—"}</b><span>${next?esc(next.d.l):"Nothing scheduled"}</span></div>
      <div class="cell"><span class="eyebrow">Mix to Deluxe</span><b>${mix&&mix.eff?fd(mix.eff):"—"}</b><span>${mix&&mix.act?"Delivered":mix&&mix.upd?"Updated ETA":"Per SLA"}</span></div>
      <div class="cell"><span class="eyebrow">Mix → CDD buffer</span><b style="color:${rk?(rk.level==="crit"?"var(--crit)":"var(--warn)"):"var(--fg)"}">${gap==null?"—":gap+" days"}</b><span>${rk?"At risk · 14 days or less":"Calendar days"}</span></div>
      <div class="cell"><span class="eyebrow">Late milestones</span><b style="color:${late.length?"var(--crit)":"var(--ok)"}">${late.length}</b><span>${late.length?esc(late.map(r=>r.d.l).join(", ")):"All on track"}</span></div>
    </div>
    ${S.tlView==="table"?`<p class="faint" style="font-size:13px;margin:14px 0 0">Scheduled dates come from the SLA. Enter an updated ETA when a date moves and the actual date once it happens; later steps recalculate from it.</p>
      <div class="table-wrap"><table class="ms-table"><thead><tr><th>Milestone</th><th>SLA</th><th>Scheduled</th><th>Updated ETA</th><th>Actual</th><th>Status</th></tr></thead><tbody>${table}</tbody></table></div>`:lineHtml(rows,p)}
  </section>`;
}
function wireTimeline(p){
  const panel=document.getElementById("tl-panel");if(!panel)return;
  const hw=document.getElementById("htl"),pin=document.getElementById("hpin");if(hw&&pin)hw.scrollLeft=Math.max(0,pin.offsetLeft-hw.clientWidth*0.3);
  panel.querySelectorAll("[data-tlv]").forEach(b=>b.onclick=()=>{S.tlView=b.dataset.tlv;renderProject(S.projects.find(x=>x.id===p.id)||p)});
  const commit=async np=>{np.updatedAt=new Date().toISOString();try{await saveProject(np);const i=S.projects.findIndex(x=>x.id===p.id);S.projects[i]=np;renderProject(np)}catch(e){writeErr(e)}};
  document.getElementById("tl-stf").onchange=e=>{commit({...p,timeline:{...(p.timeline||{}),straightToFinal:e.target.checked}})};
  panel.querySelectorAll("input[data-tl]").forEach(inp=>inp.onchange=()=>{
    const id=inp.dataset.tl,f=inp.dataset.f,val=inp.value;
    if(id==="mix"&&f==="upd")return commit({...p,mixEta:val});
    const t=JSON.parse(JSON.stringify(p.timeline||{}));t.m=t.m||{};t.m[id]={...(t.m[id]||{}),[f]:val};
    commit({...p,timeline:t});
  });
}
function renderProject(p){
  const r=riskOf(p),o=p.orders||{},c=p.contacts||{},assets=p.assets||[];
  const tabAssets=assets.filter(a=>a.type===S.assetTab);
  const safeLink=/^https?:\/\//i.test(p.playbook||"")?`<a href="${esc(p.playbook)}" target="_blank" rel="noopener">Open playbook ↗</a>`:"—";
  const typeNote=(S.sla[S.assetTab]||{}).notes;
  view.innerHTML=`
  <section class="head"><div><div class="eyebrow mono">${esc(p.code)} · ${esc(p.upid)} · ${esc(seasonLabel(p))}</div><h1>${esc(p.title)}</h1>
    <p style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:8px">${pill(p.status)}${r?`<span class="flag ${r.level}">AT RISK · ${r.gap}-day buffer between Mix ETA and CDD</span>`:""}</p></div>
    <div class="tools"><a class="btn" href="#dashboard">← Dashboard</a><a class="btn" href="#edit-${esc(p.id)}">Edit</a><button class="btn danger" type="button" id="del">Delete</button></div></section>
  ${S.confirmDel?`<div class="confirm"><span>Delete <b>${esc(p.title)}</b> and all its asset records? This can't be undone.</span><button class="btn danger sm" id="delYes" type="button">Delete project</button><button class="btn sm" id="delNo" type="button">Keep it</button></div>`:""}
  <section class="panel"><span class="eyebrow">Schedule</span>
    <div class="timeline">${[["Order received",p.orderReceived],["Est. start",p.estStart],["Mix ETA",mixEff(p)],["Global CDD",p.cdd]].map(([l,d])=>`<div class="tl ${r&&(l==="Mix ETA"||l==="Global CDD")?"hot":""}"><span class="eyebrow">${l}</span><b>${fd(d)}</b></div>`).join("")}
      <div class="tl"><span class="eyebrow">Days to CDD</span><b>${pd(p.cdd)?Math.round((pd(p.cdd)-today())/DAY):"—"}</b></div></div></section>
  ${timelineHtml(p)}
  <section class="detail-grid">
    <div class="panel"><h2>Content</h2><dl class="kv">
      <dt>Intake ID</dt><dd class="mono">${esc(p.intakeId||"—")}</dd><dt>Eps</dt><dd class="mono">${esc(p.eps||"—")}</dd><dt>Runtime</dt><dd class="mono">${esc(p.runtime||"—")}</dd>
      <dt>Language</dt><dd>${esc(p.origLang||"—")}</dd><dt>Genre</dt><dd>${(p.genres||[]).map(g=>`<span class="tag">${esc(g)}</span>`).join("")||"—"}</dd></dl>
      ${p.synopsis?`<p class="muted" style="margin:14px 0 0">${esc(p.synopsis)}</p>`:""}</div>
    <div class="panel"><h2>Service</h2><dl class="kv">
      <dt>Service</dt><dd>${esc(p.service||"—")}</dd><dt>Security</dt><dd>${p.tier!==""&&p.tier!=null?"Tier "+esc(p.tier):"—"}</dd><dt>Client</dt><dd>${esc(p.client||"—")}</dd>
      <dt>Workflow</dt><dd>${esc(p.workflow||"—")}</dd><dt>Playbook</dt><dd>${safeLink}</dd></dl></div>
    <div class="panel"><h2>Team</h2><dl class="kv">
      <dt>Client contact</dt><dd>${esc(c.client||"—")}</dd><dt>E2E Sr TM</dt><dd>${esc(c.e2e||"—")}</dd><dt>Title mgr</dt><dd>${esc(c.tm||"—")}</dd>
      <dt>Primary OM</dt><dd>${esc(c.pom||"—")}</dd><dt>Sub OM</dt><dd>${esc(c.subom||"—")}</dd></dl></div>
  </section>
  <section class="panel"><h2>Validated orders</h2>
    <div class="orders langs" style="margin-top:12px">${ORDER_KINDS.map(k=>{const x=o[k.k]||{};return `<div class="order-card"><div class="oc-head"><span class="eyebrow">Validated orders: ${k.l}</span><span class="oc-total"><span class="eyebrow">Total</span><b>${(x.langs||[]).length?realLangs(x.langs).length:esc(x.total||0)}</b></span></div><div class="lchips">${(x.langs||[]).length?x.langs.map(lchip).join(""):`<span class="faint" style="font-size:13px">${x.validated?esc(x.validated):"Not filled in yet"}</span>`}</div></div>`}).join("")}</div></section>
  <section class="panel">
    <div class="head"><div><span class="eyebrow">Client assets</span><h2>Watermarking & vendor hand-off</h2></div>
      <div class="tabs">${ASSET_TYPES.map(t=>`<button type="button" class="btn sm ${S.assetTab===t.k?"on":""}" data-tab="${t.k}">${t.l} <span class="mono faint">${assets.filter(a=>a.type===t.k).length}</span></button>`).join("")}</div></div>
    ${typeNote?`<p class="muted" style="margin:12px 0 0"><b>Handling:</b> ${esc(typeNote)}</p>`:""}
    ${(S.sla[S.assetTab]||{}).hours?"":`<div class="note" style="margin-top:12px">No SLA set for ${esc(ASSET_TYPES.find(t=>t.k===S.assetTab).l.toLowerCase())} yet. <a href="#sla">Add it on the Asset SLAs page</a> and due times will appear here.</div>`}
    <form class="asset-form" id="af">
      <label class="f">Asset name<input id="a-name" required placeholder="${S.assetTab==="video"?"EP101_ProRes_Textless.mov":S.assetTab==="audio"?"EP101_ME_51.wav":"EP101_Dialogue_List.docx"}"></label>
      <label class="f">Received<input id="a-rec" type="datetime-local" required></label>
      <label class="f">Vendor / production<input id="a-vendor" placeholder="Who it goes to"></label>
      <button class="btn primary" type="submit">Add asset</button></form>
    <div class="table-wrap">${tabAssets.length?`<table><thead><tr><th>Asset</th><th>Received</th><th>Stage</th><th>Vendor / production</th><th>Shared</th><th>SLA</th><th></th></tr></thead><tbody>
      ${tabAssets.map(a=>{const s=slaFor(a);return `<tr style="cursor:default"><td class="mono" style="overflow-wrap:anywhere">${esc(a.name)}</td><td class="mono">${fdt(a.received)}</td>
        <td><select data-stage="${esc(a.id)}" aria-label="Stage for ${esc(a.name)}">${STAGES.map(x=>`<option ${a.stage===x?"selected":""}>${x}</option>`).join("")}</select></td>
        <td>${esc(a.vendor||"—")}</td><td class="mono">${fdt(a.sharedAt)}</td><td><span class="sla ${s.cls}">${esc(s.txt)}</span></td>
        <td><button class="btn sm danger" type="button" data-rm="${esc(a.id)}" aria-label="Remove ${esc(a.name)}">Remove</button></td></tr>`}).join("")}</tbody></table>`
      :`<div class="empty">No ${esc(ASSET_TYPES.find(t=>t.k===S.assetTab).l.toLowerCase())} logged for this project yet.</div>`}</div>
  </section>`;
  view.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{S.assetTab=b.dataset.tab;renderProject(p)});
  document.getElementById("del").onclick=()=>{S.confirmDel=true;renderProject(p)};
  const yes=document.getElementById("delYes");if(yes){yes.onclick=async()=>{try{await deleteProject(p.id);S.projects=S.projects.filter(x=>x.id!==p.id);toast("Project deleted");location.hash="dashboard"}catch(e){writeErr(e)}};document.getElementById("delNo").onclick=()=>{S.confirmDel=false;renderProject(p)}}
  wireTimeline(p);
  const saveAssets=async list=>{const np={...p,assets:list,updatedAt:new Date().toISOString()};try{await saveProject(np);const i=S.projects.findIndex(x=>x.id===p.id);S.projects[i]=np;renderProject(np)}catch(e){writeErr(e)}};
  document.getElementById("af").onsubmit=e=>{e.preventDefault();const n=document.getElementById("a-name"),rc=document.getElementById("a-rec");
    if(!n.value.trim()||!rc.value){toast("Add the asset name and when it was received");return}
    saveAssets([...assets,{id:"a"+Date.now().toString(36),type:S.assetTab,name:n.value.trim(),received:rc.value,vendor:document.getElementById("a-vendor").value.trim(),stage:"Received",sharedAt:""}])};
  view.querySelectorAll("[data-stage]").forEach(s=>s.onchange=()=>saveAssets(assets.map(a=>a.id===s.dataset.stage?{...a,stage:s.value,sharedAt:s.value==="Shared with vendor"?(a.sharedAt||new Date().toISOString()):""}:a)));
  view.querySelectorAll("[data-rm]").forEach(b=>b.onclick=()=>saveAssets(assets.filter(a=>a.id!==b.dataset.rm)));
}

/* ---------- SLA page ---------- */
function renderSla(){
  view.innerHTML=`
  <section class="head"><div><div class="eyebrow">Settings</div><h1>SLAs</h1><p>Turnaround times used by every project's timeline and asset tracker.</p></div>
    <a class="btn" href="#dashboard">← Dashboard</a></section>
  <form class="panel" id="tlf">
    <div class="head"><div><span class="eyebrow">Project timeline · Amazon Feature (NEOV)</span><h2>Turnaround times in working days</h2>
      <p class="muted" style="margin:4px 0 0;font-size:14px">Weekends and the holidays below are skipped. Each step counts from the step before it, using its actual date if done, else its updated ETA, else its scheduled date.</p></div></div>
    ${[...new Set(TL_DEF.map(d=>d.ph))].map(ph=>{const rows=TL_DEF.filter(d=>d.ph===ph&&d.from);if(!rows.length)return"";return `<div class="eyebrow" style="margin-top:18px;color:var(--cyan)">${ph}</div><div class="sla-grid">${rows.map(d=>`<label class="sla-row" for="wd-${d.id}"><span>${esc(d.l)}<small>from ${esc(TL_BY[d.from].l)}</small></span><input id="wd-${d.id}" type="number" min="0" step="1" value="${esc(slaWd(d.id))}" aria-label="${esc(d.l)} working days"></label>`).join("")}</div>`}).join("")}
    <p class="faint" style="font-size:13px;margin:12px 0 0">M&amp;E Received defaults to the Clean Screener Received date unless you enter a different one on the project.</p>
    <label class="f" style="margin-top:16px">Holidays to skip<textarea id="tl-hol" placeholder="One date per line, e.g. 2026-12-25" style="min-height:90px">${esc(((S.tlCfg||{}).holidays||[]).join("\n"))}</textarea></label>
    <div class="form-actions" style="margin-top:14px"><button class="btn sm" type="button" id="tl-reset">Reset to SLA defaults</button><button class="btn primary" type="submit">Save timeline SLAs</button></div>
  </form>
  <div class="eyebrow" style="margin-top:6px">Asset SLAs · hours from receipt to shared with vendor</div>
  <form class="form" id="sf">
    <div class="orders" style="grid-template-columns:repeat(3,minmax(0,1fr))">${ASSET_TYPES.map(t=>{const x=S.sla[t.k]||{};return `<section class="panel"><span class="eyebrow">${t.l}</span>
      <div class="form" style="margin-top:12px"><label class="f">SLA (hours)<input id="sla-${t.k}-h" type="number" min="0" step="0.5" class="mono-in" value="${esc(x.hours)}" placeholder="e.g. 24"></label>
      <label class="f">Handling notes<textarea id="sla-${t.k}-n" placeholder="Watermark type, delivery method, who receives it">${esc(x.notes)}</textarea></label></div></section>`}).join("")}</div>
    <div class="form-actions"><button class="btn primary" type="submit">Save SLAs</button></div></form>`;
  const tlf=document.getElementById("tlf");
  tlf.onsubmit=async e=>{e.preventDefault();
    const wd={};TL_DEF.filter(d=>d.from).forEach(d=>{const v=document.getElementById("wd-"+d.id).value;if(v!==""&&+v!==d.wd)wd[d.id]=+v});
    const raw=document.getElementById("tl-hol").value.split(/[\s,]+/).filter(Boolean),bad=raw.filter(x=>!pd(x));
    if(bad.length){toast(`Use YYYY-MM-DD for holidays (check ${bad[0]})`);return}
    const c={wd,holidays:[...new Set(raw)].sort()};
    try{await saveTlCfg(c);S.tlCfg=c;toast("Timeline SLAs saved")}catch(ex){writeErr(ex)}};
  document.getElementById("tl-reset").onclick=()=>{TL_DEF.filter(d=>d.from).forEach(d=>document.getElementById("wd-"+d.id).value=d.wd)};
  document.getElementById("sf").onsubmit=async e=>{e.preventDefault();
    const sla=Object.fromEntries(ASSET_TYPES.map(t=>[t.k,{hours:document.getElementById(`sla-${t.k}-h`).value,notes:document.getElementById(`sla-${t.k}-n`).value.trim()}]));
    try{await saveSla(sla);S.sla=sla;toast("SLAs saved")}catch(ex){writeErr(ex)}};
  const ord=view.querySelector(".orders");const mq=matchMedia("(max-width:1000px)");const fit=()=>ord.style.gridTemplateColumns=mq.matches?"minmax(0,1fr)":"repeat(3,minmax(0,1fr))";fit();mq.addEventListener("change",fit);
}

/* ---------- glass single-select (wraps native selects; value and change events stay on the native element) ---------- */
let gOpen=null;
function gClose(focusBtn){if(!gOpen)return;const{pop,btn}=gOpen;pop.remove();btn.setAttribute("aria-expanded","false");if(focusBtn)btn.focus();gOpen=null}
function gSync(sel){const b=sel._gbtn;if(!b)return;const o=sel.options[sel.selectedIndex];const v=b.querySelector(".gv"),t=o?o.textContent:"",ph=!o||o.value==="";if(v.textContent!==t)v.textContent=t;if(v.classList.contains("ph")!==ph)v.classList.toggle("ph",ph);if(b.disabled!==sel.disabled)b.disabled=sel.disabled}
function gOpenFor(sel){
  gClose();const btn=sel._gbtn;let r=btn.getBoundingClientRect();
  const need=Math.min(300,sel.options.length*40+(sel.options.length>12?60:16));
  if(innerHeight-r.bottom-12<need){const canScroll=document.documentElement.scrollHeight-innerHeight-scrollY;if(canScroll>0){window.scrollBy({top:Math.min(canScroll,need-(innerHeight-r.bottom-12)+8),behavior:"instant"});r=btn.getBoundingClientRect()}}
  const items=[];[...sel.children].forEach(c=>{if(c.tagName==="OPTGROUP"){items.push({grp:c.label});[...c.children].forEach(o=>items.push({o}))}else items.push({o:c})});
  const many=sel.options.length>12;
  const pop=document.createElement("div");pop.className="gsel-pop";pop.setAttribute("role","presentation");
  pop.innerHTML=(many?`<input type="search" placeholder="Search…" aria-label="Search options">`:"")+`<ul class="gsel-list" role="listbox"></ul>`;
  const ul=pop.querySelector("ul"),q=pop.querySelector("input");let act=-1,lis=[];
  const draw=()=>{const f=(q&&q.value||"").toLowerCase().trim();ul.innerHTML="";lis=[];let pendingGrp=null;
    items.forEach(it=>{if(it.grp){pendingGrp=it.grp;return}
      if(f&&!it.o.textContent.toLowerCase().includes(f))return;
      if(it.o.value===""&&(sel.dataset.noph||/^select\b/i.test(it.o.textContent.trim())))return;
      if(pendingGrp){const g=document.createElement("li");g.className="grp";g.textContent=pendingGrp;g.setAttribute("role","presentation");ul.appendChild(g);pendingGrp=null}
      const li=document.createElement("li");li.textContent=it.o.textContent;li.setAttribute("role","option");li.setAttribute("aria-selected",it.o.selected&&it.o.value!==""?"true":"false");
      if(it.o.value==="")li.classList.add("ph-opt");li._o=it.o;li.onclick=()=>choose(it.o);li.onmousemove=()=>setAct(lis.indexOf(li));ul.appendChild(li);lis.push(li)});
    if(!lis.length)ul.innerHTML=`<li class="gsel-empty" role="presentation">No matches</li>`;
    setAct(Math.max(0,lis.findIndex(l=>l._o.selected&&l._o.value!=="")))};
  const setAct=i=>{if(i<0||i>=lis.length)return;lis.forEach(l=>l.classList.remove("act"));act=i;lis[i].classList.add("act");lis[i].scrollIntoView({block:"nearest"})};
  const choose=o=>{const ch=sel.value!==o.value;sel.value=o.value;gSync(sel);gClose(true);if(ch)sel.dispatchEvent(new Event("change",{bubbles:true}))};
  pop.addEventListener("keydown",e=>{if(e.key==="ArrowDown"){e.preventDefault();setAct(Math.min(lis.length-1,act+1))}else if(e.key==="ArrowUp"){e.preventDefault();setAct(Math.max(0,act-1))}
    else if(e.key==="Enter"){e.preventDefault();if(lis[act])choose(lis[act]._o)}else if(e.key==="Escape"){e.preventDefault();gClose(true)}else if(e.key==="Tab")gClose()});
  if(q)q.oninput=draw;
  document.body.appendChild(pop);
  const below=innerHeight-r.bottom-12,above=r.top-12,up=below<140&&above>below,room=Math.min(340,Math.max(160,up?above:below));
  pop.style.minWidth=Math.max(r.width,180)+"px";pop.style.maxWidth=Math.min(420,innerWidth-24)+"px";pop.style.maxHeight=room+"px";
  const left=Math.min(r.left,innerWidth-Math.max(r.width,180)-12);pop.style.left=Math.max(12,left)+"px";
  if(up)pop.style.bottom=(innerHeight-r.top+8)+"px";else pop.style.top=(r.bottom+8)+"px";
  ul.style.maxHeight=(room-(q?56:12))+"px";
  btn.setAttribute("aria-expanded","true");gOpen={pop,btn,sel,t:performance.now()};draw();
  if(q)q.focus();else{pop.tabIndex=-1;pop.focus()}
}
function enhanceSelect(sel){
  if(sel._gbtn||sel.dataset.native)return;
  const w=document.createElement("span");w.className="gsel";sel.parentNode.insertBefore(w,sel);w.appendChild(sel);sel.classList.add("gsel-native");sel.tabIndex=-1;
  const b=document.createElement("button");b.type="button";b.className="gsel-btn";b.setAttribute("aria-haspopup","listbox");b.setAttribute("aria-expanded","false");
  const al=sel.getAttribute("aria-label")||(sel.closest("label")&&((sel.closest("label").querySelector(".lt")||sel.closest("label").childNodes[0]||{}).textContent||"").replace("*","").trim());if(al)b.setAttribute("aria-label",al);
  b.innerHTML=`<span class="gv"></span>`;w.appendChild(b);sel._gbtn=b;
  b.onclick=e=>{e.preventDefault();gOpen&&gOpen.sel===sel?gClose():gOpenFor(sel)};
  b.onkeydown=e=>{if(["ArrowDown","ArrowUp"].includes(e.key)){e.preventDefault();gOpenFor(sel)}};
  sel.addEventListener("change",()=>gSync(sel));gSync(sel);
}
function enhanceAll(){document.querySelectorAll("select").forEach(s=>{if(!s._gbtn)enhanceSelect(s);else gSync(s)})}
new MutationObserver(ms=>{if(ms.some(m=>!(gOpen&&gOpen.pop.contains(m.target))))enhanceAll()}).observe(document.body,{childList:true,subtree:true});
document.addEventListener("mousedown",e=>{if(gOpen&&!gOpen.pop.contains(e.target)&&!gOpen.btn.contains(e.target))gClose()},true);
document.addEventListener("scroll",e=>{if(gOpen&&!gOpen.pop.contains(e.target)&&performance.now()-gOpen.t>250)gClose()},true);
window.addEventListener("resize",()=>gClose());window.addEventListener("hashchange",()=>gClose());

/* ---------- boot ---------- */
window.addEventListener("hashchange",route);
route();enhanceAll();
const loadTimer=setTimeout(()=>{if(S.mode==="loading"){S.loadNote=true;if(currentRoute==="dashboard")renderDash()}},10000);
(async()=>{
  let db=null;
  try{db=window.claude&&window.claude.use?await window.claude.use("db"):null}catch(e){db=null}
  if(!db){clearTimeout(loadTimer);S.mode="local";lsLoad();render();return}
  S.db=db;
  const active=()=>document.activeElement&&view.contains(document.activeElement)&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
  const rerender=()=>{if(gOpen||currentRoute==="new"||currentRoute.startsWith("edit-")||currentRoute==="sla"||active())return;render()};
  db.collection("projects").onSnapshot(snap=>{S.projects=snap.docs.map(d=>({...d.data(),id:d.id}));if(!snap.metadata.fromCache){clearTimeout(loadTimer);S.mode="db"}else if(S.mode==="loading"&&snap.size)S.mode="db";rerender()},
    e=>{clearTimeout(loadTimer);S.mode="local";S.db=null;lsLoad();render();toast("Shared storage unavailable. Saving in this browser.")});
  db.doc("settings/timeline").onSnapshot(d=>{S.tlCfg=d.exists?d.data():{};rerender()},()=>{});
  db.doc("settings/sla").onSnapshot(d=>{S.sla=d.exists?d.data():{};if(currentRoute.startsWith("p-"))rerender()},()=>{});
})();
})();
