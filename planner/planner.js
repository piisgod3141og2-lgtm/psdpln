/* 노트런 플래너: 주간 목표 → 일간 목표, 노트런 공부 기록, 데일리·위클리 스크럼(슬랙) */
(()=>{
if(window.NLPlanner)return;
const cl=window.claude;
if(!cl||!cl.use||window.__acct)return; /* Claude 안의 노트런에서만 켜져요 */

const CSS=`
/* VOICE everyday study tool inside 노트런: encouraging, tidy
   IDEA a paper study planner with a highlighter-yellow cover, index tabs and subject stickers
   PICTURE the 7-day weekly spread with subject-coloured task stickers and 노트런 study stamps
   COLOUR paper white, near-black ink, highlighter yellow, six subject colours, 노트런 teal for study logs
   TYPE Do Hyeon for titles and big numbers + IBM Plex Sans KR
   LAYOUT yellow band (back, title, D-day, week switcher, tabs); board full width; phone stacks */
:host{color-scheme:light dark;position:fixed;inset:0;z-index:80;overflow-y:auto;overscroll-behavior:contain;--bg:light-dark(#fff,#131312);--ink:light-dark(#18181b,#f1f0ea);--mute:light-dark(#5f5d57,#a8a59b);--line:light-dark(#e8e5db,#2d2c28);--paper:light-dark(#fcfbf7,#1a1917);--card:light-dark(#fff,#1c1b19);--band:light-dark(#ffe14d,#29250f);--bink:light-dark(#1a1800,#ffe14d);--hi:#ffe14d;--hink:#1a1800;--ok:light-dark(#1d7a45,#6fd69c);--bad:light-dark(#b42318,#ff8f85);--nl:light-dark(#0e7c74,#3fc1b4);--k1:#cd2b31;--k2:#3e63dd;--k3:#c2410c;--k4:#18794e;--k5:#8e4ec6;--k6:#c2298a;--d:"Do Hyeon","Apple SD Gothic Neo",sans-serif;--s:"IBM Plex Sans KR","Noto Sans KR","Apple SD Gothic Neo",sans-serif;background:var(--bg)}
:host([hidden]){display:none}
:host([data-theme=light]){color-scheme:light}
:host([data-theme=dark]){color-scheme:dark}
*{box-sizing:border-box;min-width:0}
.pl{background:var(--bg);color:var(--ink);font:16px/1.55 var(--s);min-height:100%;-webkit-font-smoothing:antialiased}
button,input,select,textarea{font:inherit;color:inherit}
h1,h2,h3{margin:0}
h2{font:400 26px/1.1 var(--d);letter-spacing:-.01em}
h3{font-size:17px;line-height:1.35}
.mute{color:var(--mute);font-size:14px;font-family:var(--s);letter-spacing:0}
:focus-visible{outline:3px solid var(--k2);outline-offset:2px}
.top{background:var(--band);color:var(--bink);padding:14px max(4vw,16px) 0}
.tr{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;max-width:1320px;margin:0 auto}
.ttl{display:flex;align-items:center;gap:6px}
.top h1{font:400 clamp(32px,5vw,48px)/1.05 var(--d);letter-spacing:-.02em}
.back{min-height:44px;padding:0 12px 0 6px;border:0;border-radius:12px;background:transparent;color:inherit;font-weight:700;font-size:15px;cursor:pointer;white-space:nowrap}
.back:hover{background:color-mix(in srgb,currentColor 10%,transparent)}
.sub{margin:4px 0 0;font-size:14px;font-weight:600;opacity:.8}
.dd{background:none;border:0;cursor:pointer;text-align:right;color:inherit;padding:4px 6px;border-radius:12px;display:grid;flex:none}
.dd b{font:400 clamp(36px,5.2vw,54px)/1 var(--d);white-space:nowrap}
.dd span{font-size:13px;font-weight:600;white-space:nowrap}
.tr2{display:flex;flex-wrap:wrap;align-items:center;gap:8px 18px;max-width:1320px;margin:12px auto 0}
.wn{display:flex;align-items:center;gap:2px}
.ib{min-width:44px;min-height:44px;border-radius:12px;border:0;background:transparent;font-size:24px;line-height:1;cursor:pointer;color:inherit}
.ib:hover{background:color-mix(in srgb,currentColor 10%,transparent)}
.wl{min-height:44px;border:0;background:transparent;font-weight:700;font-size:16px;cursor:pointer;padding:0 6px;border-radius:10px;white-space:nowrap}
.wl small{font-size:13px;font-weight:600;opacity:.75;margin-left:6px}
.pg{display:flex;align-items:center;gap:10px;font-size:14px;font-weight:600;white-space:nowrap}
.bar{width:140px;height:10px;border-radius:99px;background:color-mix(in srgb,currentColor 16%,transparent);overflow:hidden}
.bar i{display:block;height:100%;background:currentColor;border-radius:inherit;transition:width .3s}
.bar.sm{width:100%;height:6px;color:var(--c)}
.sv{font-size:13px;font-weight:600;opacity:.75;margin-left:auto}
.tabs{display:flex;gap:2px;max-width:1320px;margin:12px auto 0;overflow-x:auto;scrollbar-width:none}
.tab{flex:none;min-height:46px;padding:0 18px;border:0;border-radius:12px 12px 0 0;background:transparent;font-weight:700;font-size:15px;cursor:pointer;color:inherit}
.tab:hover{background:color-mix(in srgb,currentColor 8%,transparent)}
.tab.on{background:var(--bg);color:var(--ink)}
.wrap{max-width:1320px;margin:0 auto;padding:24px max(4vw,16px) 56px}
.hd{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px;flex-wrap:wrap}
.row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.btn{min-height:44px;padding:0 16px;border-radius:12px;border:1.5px solid var(--ink);background:var(--card);color:var(--ink);font-weight:700;font-size:15px;cursor:pointer;white-space:nowrap}
.btn:hover{background:color-mix(in srgb,var(--ink) 6%,var(--card))}
.btn.pri{background:var(--ink);color:var(--bg)}
.btn.hi{background:var(--hi);color:var(--hink);border-color:var(--hink)}
.btn.ghost{border-color:var(--line)}
.btn.warn{background:var(--bad);border-color:var(--bad);color:#fff}
.btn:disabled{opacity:.5;cursor:default}
.btn.wide{width:100%;margin-top:16px}
.lk{background:none;border:0;padding:6px 2px;min-height:44px;color:var(--mute);text-decoration:underline;text-underline-offset:3px;cursor:pointer;font-size:14px}
input,select,textarea{font-size:16px;width:100%;border:1.5px solid var(--line);border-radius:10px;background:var(--bg);padding:10px 12px;min-height:44px}
textarea{resize:vertical;line-height:1.5}
input:focus,textarea:focus,select:focus{border-color:var(--ink);outline:none}
.fl{display:grid;gap:6px;font-size:14px;font-weight:700;margin-bottom:14px}
.fl input,.fl textarea,.fl select,.er input,.er textarea{font-weight:400}
.st{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:700;padding:3px 10px 3px 8px;border-radius:99px;background:color-mix(in srgb,var(--c) 16%,var(--card));white-space:nowrap}
.st::before{content:"";width:8px;height:8px;border-radius:50%;background:var(--c)}
.sjs{display:flex;flex-wrap:wrap;gap:6px;margin-right:auto}
.sj{display:flex;align-items:center;gap:6px;padding:6px 10px;border-radius:10px;background:color-mix(in srgb,var(--c) 11%,var(--card));font-size:14px;white-space:nowrap}
.sj i{width:10px;height:10px;border-radius:3px;background:var(--c);flex:none}
.sj span{color:var(--mute);font-variant-numeric:tabular-nums}
.gl{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));align-items:start}
.gc{border:1.5px solid var(--line);border-radius:16px;padding:14px;background:var(--card);display:grid;gap:8px;align-content:start}
.gch{display:flex;justify-content:space-between;align-items:center}
.gcn{font:400 22px/1 var(--d);font-variant-numeric:tabular-nums}
.gd{margin:0;font-size:14px;color:var(--mute);white-space:pre-line}
.gt{margin:0;padding:0;list-style:none;display:grid;gap:2px;font-size:14px}
.gt li{display:flex;gap:8px}
.gt li span{flex:none;width:1.4em;color:var(--mute);font-weight:700}
.gt li.dn{color:var(--mute);text-decoration:line-through}
.empty{border:1.5px dashed var(--line);border-radius:16px;padding:22px;display:grid;gap:8px}
.empty p{margin:0;color:var(--mute)}
.note{background:color-mix(in srgb,var(--hi) 38%,var(--card));border-radius:12px;padding:4px 12px;font-size:14px;margin-bottom:12px;display:flex;flex-wrap:wrap;align-items:center;gap:0 6px}
.note .lk{color:inherit;font-weight:700}
.board{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));border:1.5px solid var(--ink);border-radius:16px;overflow:hidden;background:var(--paper)}
.col{border-left:1px solid var(--line);display:flex;flex-direction:column;min-height:380px}
.col:first-child{border-left:0}
.colh{display:flex;justify-content:space-between;align-items:baseline;gap:4px;padding:10px;border:0;border-bottom:1.5px solid var(--ink);background:transparent;cursor:pointer;color:inherit;min-height:50px;text-align:left}
.colh:hover{background:color-mix(in srgb,var(--ink) 5%,transparent)}
.colh b{font:400 22px/1 var(--d)}
.colh span{font-size:13px;color:var(--mute);font-variant-numeric:tabular-nums;white-space:nowrap}
.now .colh{background:var(--hi);color:var(--hink)}
.now .colh span{color:var(--hink)}
.cl{display:flex;flex-direction:column;gap:6px;padding:8px;flex:1;background-image:repeating-linear-gradient(to bottom,transparent 0 39px,var(--line) 39px 40px)}
.now .cl{background-color:color-mix(in srgb,var(--hi) 12%,transparent)}
.chip{display:flex;gap:8px;align-items:flex-start;text-align:left;width:100%;padding:8px;border-radius:10px;border:1px solid color-mix(in srgb,var(--c) 40%,transparent);background:color-mix(in srgb,var(--c) 14%,var(--card));cursor:pointer;font-size:13.5px;line-height:1.35;min-height:44px}
.chip em{display:block;font-style:normal;font-weight:700;font-size:13px;color:color-mix(in srgb,var(--c) 75%,var(--ink))}
.bx{flex:none;width:18px;height:18px;border-radius:5px;border:2px solid var(--c);background:var(--card);margin-top:1px;display:grid;place-items:center}
.chip.dn{opacity:.6}
.chip.dn span{text-decoration:line-through}
.chip.dn .bx{background:var(--c)}
.chip.dn .bx::after{content:"";width:5px;height:9px;border:solid #fff;border-width:0 2.5px 2.5px 0;transform:translateY(-1px) rotate(45deg)}
.stamp{display:grid;gap:2px;padding:7px 9px;border-radius:10px;border:1.5px dashed var(--nl);color:var(--nl);background:color-mix(in srgb,var(--nl) 8%,var(--card));font-size:13px;line-height:1.35;text-align:left;cursor:pointer;width:100%}
.stamp b{font-size:13px}
.stamp span{color:var(--ink)}
.none{color:var(--mute);font-size:13px;padding:4px}
.strip{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;margin-bottom:22px}
.dp{display:grid;justify-items:center;padding:8px 2px;border-radius:12px;border:1.5px solid var(--line);background:var(--card);cursor:pointer;min-height:56px}
.dp b{font:400 20px/1.1 var(--d)}
.dp span{font-size:13px;color:var(--mute);white-space:nowrap}
.dp em{font-style:normal;font-size:13px;font-weight:700;font-variant-numeric:tabular-nums}
.dp.now{border-color:var(--hink);background:color-mix(in srgb,var(--hi) 42%,var(--card))}
.dp.on{border-color:var(--ink);background:var(--ink);color:var(--bg)}
.dp.on span{color:inherit;opacity:.8}
.strip.sm{margin:0}
.strip.sm .dp{min-height:48px}
.dg{display:grid;gap:28px}
@media(min-width:960px){.dg{grid-template-columns:minmax(0,1fr) 400px;align-items:start}}
.tl{display:grid;gap:12px}
.task{display:grid;grid-template-columns:48px minmax(0,1fr);gap:14px;padding:16px;border:1.5px solid var(--line);border-radius:16px;background:var(--card)}
.task.dn{background:color-mix(in srgb,var(--c) 6%,var(--card))}
.task.dn h3{text-decoration:line-through;color:var(--mute)}
.chk{width:48px;height:48px;border-radius:14px;border:2px solid var(--c);background:var(--card);display:grid;place-items:center;cursor:pointer;color:transparent}
.chk:hover{background:color-mix(in srgb,var(--c) 12%,var(--card))}
.chk.on{background:var(--c);color:#fff}
.tb{display:grid;gap:10px}
.tm{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.tb label{display:grid;gap:4px;font-size:13px;font-weight:700;color:var(--mute)}
.tb textarea{color:var(--ink);font-weight:400}
.qa{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr) auto;gap:8px;margin-top:14px}
.side{display:grid;gap:24px;align-content:start}
.nlbox{border:1.5px solid var(--nl);border-radius:16px;padding:14px;background:color-mix(in srgb,var(--nl) 6%,var(--card))}
.nlbox h2{color:var(--nl)}
.nli{padding:10px 0;border-top:1px solid color-mix(in srgb,var(--nl) 25%,transparent);display:grid;gap:2px}
.nlbox .hd+.nli{border-top:0}
.nli b{font-size:15px}
.nli ul{margin:2px 0 0;padding-left:18px;font-size:14px}
.wb{display:inline-block;margin-left:6px;font-size:12px;font-weight:700;padding:1px 7px;border-radius:99px;background:var(--nl);color:var(--bg);vertical-align:2px}
.bl{display:grid;gap:10px}
.bk{display:grid;gap:6px;padding:12px;border-radius:14px;background:color-mix(in srgb,var(--k1) 6%,var(--card));border:1.5px solid color-mix(in srgb,var(--k1) 24%,transparent)}
.bk .lk{justify-self:start;min-height:32px;padding:2px}
.sv2{display:grid;gap:24px}
@media(min-width:960px){.sv2{grid-template-columns:400px minmax(0,1fr);align-items:start}}
.sc{display:grid;gap:16px;align-content:start}
.seg{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.seg button{display:grid;gap:2px;text-align:left;padding:10px 12px;border-radius:12px;border:1.5px solid var(--line);background:var(--card);cursor:pointer;font-weight:700;font-size:15px;min-height:44px}
.seg button span{font-weight:400;font-size:13px;color:var(--mute)}
.seg button.on{border-color:var(--ink);background:color-mix(in srgb,var(--hi) 45%,var(--card))}
.send{display:grid;gap:10px;padding:16px;border-radius:16px;border:1.5px solid var(--ink);background:var(--paper)}
.chn{font-size:15px}
.ok{color:var(--ok);font-weight:700;margin:0;font-size:14px}
.msg{margin:0;font-size:14px;font-weight:600}
.msg:empty{display:none}
.msg.ok{color:var(--ok)}
.msg.bad{color:var(--bad)}
.msg a{color:inherit}
.tip{margin:0;font-size:13px;color:var(--mute)}
.pv{display:grid;gap:6px}
.pv label{font-size:14px;font-weight:700}
.pv textarea{min-height:min(62vh,560px);font-size:15px;line-height:1.6;background:var(--paper);border-color:var(--ink)}
.setv{display:grid;gap:20px}
@media(min-width:900px){.setv{grid-template-columns:repeat(3,minmax(0,1fr));align-items:start}}
.sb{border:1.5px solid var(--line);border-radius:16px;padding:18px;background:var(--card)}
.sb h2{margin-bottom:12px}
.sb p{margin:0 0 10px}
.ck{display:flex;gap:10px;align-items:center;font-size:15px;font-weight:600;min-height:44px}
.ck input{width:22px;height:22px;min-height:0}
.ov{position:fixed;inset:0;background:rgba(10,10,8,.45);overflow-y:auto;padding:24px 12px;z-index:5;display:flex;justify-content:center;align-items:flex-start}
.sheet{width:100%;max-width:760px;background:var(--bg);border-radius:20px;padding:20px clamp(16px,3vw,28px);box-shadow:0 18px 48px rgba(0,0,0,.25)}
.sheet .hd{margin-bottom:2px}
.subs,.days{display:flex;flex-wrap:wrap;gap:6px}
.sbtn{min-height:44px;padding:0 16px;border-radius:99px;border:1.5px solid color-mix(in srgb,var(--c) 50%,transparent);background:color-mix(in srgb,var(--c) 10%,var(--card));font-weight:700;cursor:pointer}
.sbtn.on{background:var(--c);color:#fff;border-color:var(--c)}
.dbtn{width:48px;height:44px;border-radius:12px;border:1.5px solid var(--line);background:var(--card);font-weight:700;cursor:pointer}
.dbtn.on{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.split{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 8px}
.rows{display:grid;gap:10px;margin:12px 0}
.er{display:grid;grid-template-columns:76px minmax(0,1fr) 44px;gap:8px;align-items:start;padding:10px;border-radius:14px;background:var(--paper);border:1px solid var(--line)}
.ec{display:grid;gap:6px}
.ft{display:flex;justify-content:flex-end;gap:8px;margin-top:18px;padding-top:14px;border-top:1px solid var(--line)}
@media(max-width:760px){.board{grid-template-columns:minmax(0,1fr)}.col{display:grid;grid-template-columns:74px minmax(0,1fr);min-height:0;border-left:0;border-top:1px solid var(--line)}.col:first-child{border-top:0}.colh{flex-direction:column;justify-content:flex-start;align-items:flex-start;border-bottom:0;border-right:1.5px solid var(--ink)}.cl{background-image:none;flex-direction:row;flex-wrap:wrap}.chip,.stamp{width:auto;flex:1 1 180px}}
@media(max-width:600px){.tr{flex-wrap:wrap}.dd{text-align:left}.er{grid-template-columns:64px minmax(0,1fr) 44px}.sv{margin-left:0}.bar{width:100px}.sjs{order:3;width:100%;margin:0}.qa{grid-template-columns:minmax(0,1fr)}}
@media(prefers-reduced-motion:reduce){.bar i{transition:none}}
`;

const SUBJ=["국어","영어","수학","사회","과학","정보"];
const SC={"국어":"var(--k1)","영어":"var(--k2)","수학":"var(--k3)","사회":"var(--k4)","과학":"var(--k5)","정보":"var(--k6)"};
const DN=["월","화","수","목","금","토","일"];
const DEF={exam:"",dch:"C0CDNDERAKH",dname:"314-daily-scrum",wch:"C0CN0CB8N82",wname:"314-weekly-scrum",wlog:"",remind:"22:00",tray:true};
const CHECK='<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const S={weeks:{},logs:{},set:{...DEF},open:false,view:"day",wk:"",day:"",mode:"pm",ed:null,ui:{},status:{},col:null,mcp:null,sample:null,desk:null,inApp:false,perm:null,synced:false,saveErr:"",loadNote:"",web:{}};

/* ---------- mount ---------- */
const host=document.createElement("div");host.id="nl-planner";host.hidden=true;document.body.appendChild(host);
const root=host.attachShadow({mode:"open"});
root.innerHTML=`<style>${CSS}</style><div id="app" class="pl"></div>`;
if(!document.querySelector("link[data-nlp-font]")){const l=document.createElement("link");l.rel="stylesheet";l.href="https://fonts.googleapis.com/css2?family=Do+Hyeon&family=IBM+Plex+Sans+KR:wght@400;600;700&display=swap";l.setAttribute("data-nlp-font","1");document.head.appendChild(l)}
const syncTheme=()=>{const t=document.documentElement.getAttribute("data-theme");if(t)host.setAttribute("data-theme",t);else host.removeAttribute("data-theme")};
syncTheme();new MutationObserver(syncTheme).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
const $=s=>root.querySelector(s);

/* ---------- helpers ---------- */
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad=n=>String(n).padStart(2,"0");
const dkey=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const pd=k=>{const[a,b,c]=String(k).split("-").map(Number);return new Date(a,(b||1)-1,c||1)};
const add=(k,n)=>{const d=pd(k);d.setDate(d.getDate()+n);return dkey(d)};
const widx=k=>(pd(k).getDay()+6)%7;
const wkOf=k=>add(k,-widx(k));
const md=k=>{const d=pd(k);return `${d.getMonth()+1}/${d.getDate()}`};
const lab=k=>`${md(k)} (${DN[widx(k)]})`;
const hm=t=>{const d=new Date(t);return `${pad(d.getHours())}:${pad(d.getMinutes())}`};
const today=()=>dkey(new Date());
const uid=()=>Math.random().toString(36).slice(2,10);
const lines=t=>String(t||"").split(/\n+/).map(s=>s.trim()).filter(Boolean);
const clone=v=>JSON.parse(JSON.stringify(v));
const blankW=()=>({goals:[],blk:{},retro:"",nextPlan:"",sent:{d:{},w:0}});
const norm=w=>{w=w&&typeof w==="object"?w:blankW();w.goals=Array.isArray(w.goals)?w.goals:[];for(const g of w.goals){g.id=String(g.id||uid());g.sub=SUBJ.includes(g.sub)?g.sub:"국어";g.title=String(g.title||"");g.desc=String(g.desc||"");g.tasks=Array.isArray(g.tasks)?g.tasks:[];for(const t of g.tasks){t.id=String(t.id||uid());t.day=Math.min(6,Math.max(0,parseInt(t.day,10)||0));t.text=String(t.text||"");t.desc=String(t.desc||"");t.note=String(t.note||"");t.done=!!t.done}}w.blk=w.blk&&typeof w.blk==="object"?w.blk:{};for(const k in w.blk)if(!Array.isArray(w.blk[k]))delete w.blk[k];w.retro=String(w.retro||"");w.nextPlan=String(w.nextPlan||"");w.sent=w.sent&&typeof w.sent==="object"?w.sent:{};w.sent.d=w.sent.d&&typeof w.sent.d==="object"?w.sent.d:{};w.sent.w=+w.sent.w||0;return w};
const W=(wk,make)=>{if(!S.weeks[wk]&&make)S.weeks[wk]=blankW();return S.weeks[wk]};
const tasksOn=k=>{const w=W(wkOf(k));if(!w)return[];const i=widx(k),out=[];for(const g of w.goals)for(const t of g.tasks)if(t.day===i)out.push({g,t});return out};
const blkOn=k=>{const w=W(wkOf(k));return(w&&w.blk[k])||[]};
const findT=(gid,tid)=>{for(const wk in S.weeks)for(const g of S.weeks[wk].goals)if(g.id===gid){const t=g.tasks.find(x=>x.id===tid);if(t)return{wk,g,t}}return null};
const dday=()=>{if(!S.set.exam)return"";const n=Math.round((pd(S.set.exam)-pd(today()))/864e5);return n>0?`D-${n}`:n===0?"D-DAY":""};
const stats=wk=>{const w=W(wk);let all=0,done=0;if(w)for(const g of w.goals)for(const t of g.tasks){all++;if(t.done)done++}return{all,done}};

/* ---------- 노트런 공부 기록 ---------- */
const KINDS=["read","lecdone","sum","quiz","review","kq","exam"];
const cleanEv=e=>{if(!e||typeof e!=="object"||!e.id||!KINDS.includes(e.k)||!/^\d{4}-\d{2}-\d{2}$/.test(String(e.d||"")))return null;const o={};for(const k of["id","k","d","at","lid","u","t","g","lv","sec","p","q","sc","c","n","pass","left","name","src"])if(e[k]!==undefined)o[k]=typeof e[k]==="string"?e[k].slice(0,120):e[k];o.at=+o.at||0;return o};
function mergeLogs(wk,evs){const cur=S.logs[wk]||(S.logs[wk]=[]);const ids=new Set(cur.map(e=>e.id));let added=0;for(const x of evs||[]){const e=cleanEv(x);if(e&&!ids.has(e.id)){cur.push(e);ids.add(e.id);added++}}return added}
const evDay=k=>(S.logs[wkOf(k)]||[]).filter(e=>e.d===k).sort((a,b)=>a.at-b.at);
const evWeek=wk=>(S.logs[wk]||[]).slice().sort((a,b)=>a.at-b.at);
function addLog(e){const x=cleanEv(e);if(!x)return;const wk=wkOf(x.d);if(mergeLogs(wk,[x])){saveLog(wk);if(S.open)render(true);trayUpdate()}}
function importBridge(){try{const b=window.NLBridge&&window.NLBridge.slog&&window.NLBridge.slog();const touched=new Set();if(b)for(const d in b){const wk=wkOf(d);if(mergeLogs(wk,b[d]))touched.add(wk)}return touched}catch(e){return new Set()}}
function agg(evs){
  const groups=new Map(),exams=[];
  for(const e of evs){
    if(e.k==="exam"){exams.push(e);continue}
    const key=(e.u||e.t||e.lid||"?")+"|"+(e.lv||"");
    let g=groups.get(key);
    if(!g){g={u:e.u||e.t||"단원",lv:e.lv||"",gr:e.g,reads:new Set(),p:0,done:false,sum:false,quiz:{},rev:[],kq:[],web:false,first:e.at,last:e.at};groups.set(key,g)}
    if(e.src==="web")g.web=true;g.first=Math.min(g.first,e.at);g.last=Math.max(g.last,e.at);
    if(e.k==="read"){g.reads.add(e.sec||e.id);g.p=Math.max(g.p,+e.p||0)}
    else if(e.k==="lecdone"){g.done=true;g.p=100}
    else if(e.k==="sum")g.sum=true;
    else if(e.k==="quiz"){const q=g.quiz[e.q]||(g.quiz[e.q]={best:0,pass:false,tries:0});q.best=Math.max(q.best,+e.sc||0);q.pass=q.pass||!!e.pass;q.tries++}
    else if(e.k==="review")g.rev.push(e);
    else if(e.k==="kq")g.kq.push(e);
  }
  const out=[];
  for(const g of groups.values()){
    const ex=[];
    if(g.reads.size||g.done)ex.push(`개념 섹션 ${g.reads.size}개 읽음 (진도 ${g.p}%)${g.done?" · 개념학습 완료":""}`);
    if(g.sum)ex.push("요약 확인 완료");
    const qs=["초급","중급","상급"].filter(q=>g.quiz[q]).map(q=>{const x=g.quiz[q];return `${q} ${x.best}점${x.pass?" 통과":""}${x.tries>1?` (${x.tries}번 도전)`:""}`});
    if(qs.length)ex.push("문제 풀이: "+qs.join(", "));
    if(g.rev.length){const c=g.rev.reduce((a,e)=>a+(+e.c||0),0),n=g.rev.reduce((a,e)=>a+(+e.n||0),0);ex.push(`오답 복습 ${n}문제 중 ${c}문제 맞힘`)}
    if(g.kq.length){const b=g.kq[g.kq.length-1];ex.push(`실제 기출 ${b.n}문제 중 ${b.c}문제 맞힘`)}
    out.push({name:`${g.gr?`중${g.gr} `:""}${g.u}${g.lv?` (${g.lv})`:""}`,ex,at:g.first,last:g.last,web:g.web});
  }
  for(const e of exams)out.push({name:`${e.name||"모의고사"} ${+e.sc||0}점`,ex:[`${+e.n||0}문제 중 ${+e.c||0}문제 맞힘`],at:e.at,last:e.at,web:e.src==="web"});
  return out.sort((a,b)=>a.at-b.at);
}

/* ---------- saving ---------- */
const LS="nl-planner-v1";
const lsSave=()=>{try{localStorage.setItem(LS,JSON.stringify({weeks:S.weeks,set:S.set}))}catch(e){}};
const lsLoad=()=>{try{const v=JSON.parse(localStorage.getItem(LS)||"null");if(v){for(const k in v.weeks||{})S.weeks[k]=norm(v.weeks[k]);S.set={...DEF,...(v.set||{})}}}catch(e){}};
const tm={},pend={},busy={};
function save(key){if(!key.startsWith("g-"))lsSave();pend[key]=1;clearTimeout(tm[key]);tm[key]=setTimeout(()=>flush(key),key.startsWith("g-")?1500:600);trayUpdate()}
const saveW=wk=>save("w-"+wk);
const saveLog=wk=>save("g-"+wk);
async function flush(key){
  if(busy[key]||!S.col)return;
  busy[key]=1;
  while(pend[key]){
    pend[key]=0;
    let data;
    if(key==="settings")data=S.set;else if(key.startsWith("w-"))data=S.weeks[key.slice(2)];else data={ev:(S.logs[key.slice(2)]||[]).slice(-1500)};
    if(!data)continue;
    try{await S.col.doc(key).set(clone(data));S.saveErr=""}
    catch(e){S.saveErr=e&&e.code==="quota_exceeded"?"저장 공간이 꽉 찼어요":"저장 실패 · 이 기기에는 남아 있어요"}
  }
  busy[key]=0;paintSave();
}
function onSnap(snap){
  for(const d of snap.docs){
    const key=d.id,v=clone(d.data()||{});
    if(key.startsWith("g-")){mergeLogs(key.slice(2),Array.isArray(v.ev)?v.ev:[]);continue}
    if(pend[key]||busy[key])continue;
    if(key==="settings")S.set={...DEF,...v};
    else if(key.startsWith("w-"))S.weeks[key.slice(2)]=norm(v);
  }
  if(!snap.metadata||!snap.metadata.fromCache){
    clearTimeout(S.loadT);S.loadNote="";
    if(!S.synced){
      S.synced=true;
      const have=new Set(snap.docs.map(d=>d.id));
      for(const wk in S.weeks)if(!have.has("w-"+wk))saveW(wk);
      if(!have.has("settings")&&Object.keys(S.weeks).length)save("settings");
      for(const wk of importBridge())saveLog(wk);
      for(const wk in S.logs){const d=snap.docs.find(x=>x.id==="g-"+wk);const n=d&&Array.isArray((d.data()||{}).ev)?d.data().ev.length:0;if(S.logs[wk].length>n)saveLog(wk)}
    }
  }
  lsSave();render(true);trayUpdate();
}
function paintSave(){const el=$("#sv");if(!el)return;el.textContent=S.saveErr||S.loadNote||(S.col?(S.synced?"저장됨":"불러오는 중…"):"이 기기에 저장 중")}

/* ---------- 웹사이트 기록(슬랙 기록 채널) ---------- */
async function pullWeb(force){
  if(!S.mcp||!S.set.wlog||S.web.busy)return;
  if(!force&&S.web.at&&Date.now()-S.web.at<120000)return;
  S.web.busy=true;
  try{
    const r=await S.mcp.callTool("Slack","slack_read_channel",{channel_id:S.set.wlog,limit:100,response_format:"concise"},{cache:{staleTime:60000,gcTime:600000}});
    const p=r&&(r.payload!==undefined?r.payload:r.content);
    let t=typeof p==="string"?p:(p&&typeof p.messages==="string"?p.messages:JSON.stringify(p||""));
    t=t.replace(/&quot;/g,'"').replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&amp;/g,"&");
    const touched=new Set();let n=0;
    for(const m of t.matchAll(/nl1:(\{[^`\n]*?\})(?=`|\s|$)/g)){let e;try{e=JSON.parse(m[1])}catch(x){continue}e.src="web";const c=cleanEv(e);if(!c)continue;const wk=wkOf(c.d);if(mergeLogs(wk,[c])){touched.add(wk);n++}}
    for(const wk of touched)saveLog(wk);
    S.web={at:Date.now(),n,err:""};
  }catch(e){S.web={at:Date.now(),err:errMsg(e)}}
  S.web.busy=false;render(true);
}

/* ---------- views ---------- */
function header(){
  const st=stats(S.wk),pct=st.all?Math.round(st.done/st.all*100):0,dd=dday(),cur=S.wk===wkOf(today());
  const tabs=[["week","주간 계획"],["day","오늘 할 일"],["daily","데일리 스크럼"],["weekly","위클리 스크럼"],["set","설정"]];
  return `<header class="top"><div class="tr"><div><div class="ttl"><button class="back" data-act="close" aria-label="노트런으로 돌아가기">← 노트런</button></div><h1>플래너</h1><p class="sub">중졸 검정고시 · 국어 영어 수학 사회 과학 정보</p></div>
  <button class="dd" data-act="tab" data-v="set">${dd?`<b>${dd}</b><span>${esc(md(S.set.exam))} 시험까지</span>`:`<b>D-?</b><span>시험일 넣기</span>`}</button></div>
  <div class="tr2"><div class="wn"><button class="ib" data-act="wk" data-v="-1" aria-label="지난주">‹</button><button class="wl" data-act="wk" data-v="0">${esc(lab(S.wk))} – ${esc(lab(add(S.wk,6)))}${cur?"<small>이번 주</small>":"<small>이번 주로</small>"}</button><button class="ib" data-act="wk" data-v="1" aria-label="다음 주">›</button></div>
  <div class="pg"><div class="bar"><i style="width:${pct}%"></i></div><span>${st.done}/${st.all} 완료</span></div><span id="sv" class="sv"></span></div>
  <nav class="tabs" aria-label="플래너 화면">${tabs.map(([v,l])=>`<button class="tab${S.view===v?" on":""}" data-act="tab" data-v="${v}"${S.view===v?' aria-current="page"':""}>${l}</button>`).join("")}</nav></header>`;
}
function vWeek(){
  const w=W(S.wk),goals=w?w.goals:[];
  const subj=SUBJ.map(n=>{let a=0,b=0,g=0;for(const x of goals)if(x.sub===n){g++;for(const t of x.tasks){a++;if(t.done)b++}}return `<div class="sj" style="--c:${SC[n]}"><i></i><b>${n}</b><span>${g?`${b}/${a}`:"—"}</span></div>`}).join("");
  const ex=w&&w.example?`<div class="note">예시로 채운 목표예요. 내 목표로 고치거나 <button class="lk" data-act="exclear">예시 지우기</button></div>`:"";
  const cards=goals.length?goals.map(goalCard).join(""):`<div class="empty"><b>이 주의 목표가 아직 없어요</b><p>과목 하나를 골라 주간 목표를 정하고, 요일별 일간 목표로 나눠 보세요. 노트런에서 공부한 기록은 목표가 없어도 요일 칸에 쌓여요.</p><div class="row"><button class="btn pri" data-act="gnew">주간 목표 만들기</button><button class="btn" data-act="exfill">예시로 채워 보기</button></div></div>`;
  return `<section><div class="hd"><h2>요일별 일간 목표</h2><div class="sjs" aria-label="과목별 진행">${subj}</div><button class="btn pri" data-act="gnew">+ 주간 목표</button></div>
  ${goals.length?"":`<div class="gl" style="margin-bottom:16px">${cards}</div>`}${board(goals)}<p class="mute" style="margin:8px 0 0">스티커를 누르면 완료 체크, 점선 도장은 노트런에서 공부한 기록이에요. 요일 이름을 누르면 그날로 가요.</p>
  ${goals.length?`<div class="hd" style="margin-top:32px"><h2>주간 목표 <span class="mute">${goals.length}개</span></h2></div>${ex}<div class="gl">${cards}</div>`:""}</section>`;
}
function goalCard(g){
  const d=g.tasks.filter(t=>t.done).length,n=g.tasks.length,pct=n?Math.round(d/n*100):0,arm=S.ui.delArm===g.id;
  return `<article class="gc" style="--c:${SC[g.sub]}"><div class="gch"><span class="st">${esc(g.sub)}</span><span class="gcn">${d}/${n}</span></div>
  <h3>${esc(g.title)}</h3>${g.desc?`<p class="gd">${esc(g.desc)}</p>`:""}<div class="bar sm"><i style="width:${pct}%"></i></div>
  ${n?`<ol class="gt">${g.tasks.map(t=>`<li class="${t.done?"dn":""}"><span>${DN[t.day]}</span>${esc(t.text)}</li>`).join("")}</ol>`:`<p class="mute" style="margin:0">아직 일간 목표로 안 나눴어요.</p>`}
  <div class="row"><button class="btn" data-act="gedit" data-id="${esc(g.id)}">편집 · 나누기</button><button class="btn ${arm?"warn":"ghost"}" data-act="gdel" data-id="${esc(g.id)}">${arm?"정말 삭제":"삭제"}</button></div></article>`;
}
function board(goals){
  const td=today();
  return `<div class="board">${DN.map((n,i)=>{
    const k=add(S.wk,i),items=[];for(const g of goals)for(const t of g.tasks)if(t.day===i)items.push({g,t});
    const nl=agg(evDay(k));
    const stamp=nl.length?`<button class="stamp" data-act="goday" data-v="${k}"><b>노트런 ${nl.length}건</b><span>${esc(nl.slice(0,2).map(x=>x.name).join(", "))}${nl.length>2?" 외":""}</span></button>`:"";
    return `<div class="col${k===td?" now":""}"><button class="colh" data-act="goday" data-v="${k}" aria-label="${esc(lab(k))} 보기"><b>${n}</b><span>${md(k)}</span></button><div class="cl">${items.map(({g,t})=>`<button class="chip${t.done?" dn":""}" style="--c:${SC[g.sub]}" data-act="tog" data-g="${esc(g.id)}" data-t="${esc(t.id)}" aria-pressed="${t.done}"><i class="bx"></i><span><em>${esc(g.sub)}</em>${esc(t.text)}</span></button>`).join("")}${stamp}${!items.length&&!stamp?`<span class="none">—</span>`:""}</div></div>`}).join("")}</div>`;
}
function strip(sel,counts){
  return DN.map((n,i)=>{const k=add(S.wk,i),c=tasksOn(k),d=c.filter(x=>x.t.done).length,nl=evDay(k).length;return `<button class="dp${k===sel?" on":""}${k===today()?" now":""}" data-act="pick" data-v="${k}"><b>${n}</b><span>${md(k)}</span>${counts?`<em>${c.length?`${d}/${c.length}`:nl?"노트런":"·"}</em>`:""}</button>`}).join("");
}
function nlBox(k){
  const items=agg(evDay(k));
  const web=S.set.wlog?(S.web.err?`<p class="msg bad">${esc(S.web.err)}</p>`:S.web.at?`<p class="tip">웹사이트 기록 ${hm(S.web.at)}에 확인</p>`:""):"";
  return `<div class="nlbox"><div class="hd" style="margin:0"><h2>노트런에서 한 공부</h2>${items.length?`<span class="mute">${hm(items[0].at)}–${hm(items[items.length-1].last)}</span>`:""}</div>
  ${items.length?items.map(it=>`<div class="nli"><b>${esc(it.name)}${it.web?'<span class="wb">웹</span>':""}</b><ul>${it.ex.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`).join(""):`<p class="mute" style="margin:8px 0 0">이날 노트런 기록이 아직 없어요. 노트런에서 섹션을 읽거나 문제를 풀면 자동으로 여기에 쌓이고, 데일리 스크럼에도 들어가요.</p>`}${web}</div>`;
}
function vDay(){
  const k=S.day,items=tasksOn(k),bl=blkOn(k),w=W(S.wk),done=items.filter(x=>x.t.done).length;
  const list=items.length?items.map(({g,t})=>taskCard(g,t,k)).join(""):`<div class="empty"><b>${esc(lab(k))}에는 일간 목표가 없어요</b><p>주간 목표를 편집해서 이 요일에 할 일을 넣거나, 아래에서 바로 더하세요.</p></div>`;
  const opts=(w?w.goals:[]).map(g=>`<option value="${esc(g.id)}">[${esc(g.sub)}] ${esc(g.title)}</option>`).join("");
  const quick=opts?`<div class="qa"><select id="qa-g" aria-label="어느 주간 목표에 넣을지">${opts}</select><input id="qa-t" placeholder="${DN[widx(k)]}요일에 할 일 더하기" aria-label="할 일"><button class="btn" data-act="qadd">추가</button></div>`:"";
  const blks=bl.length?bl.map((b,i)=>`<div class="bk"><input data-f="bt" data-i="${i}" value="${esc(b.text)}" placeholder="막힌 일 (예: 기울기 부호가 헷갈림)" aria-label="막힌 일"><textarea data-f="bd" data-i="${i}" rows="2" placeholder="설명 · 줄마다 설명 1-1, 1-2가 돼요" aria-label="설명">${esc(b.desc)}</textarea><button class="lk" data-act="bdel" data-i="${i}">지우기</button></div>`).join(""):`<p class="mute" style="margin:0">막힌 게 있으면 적어 두세요. 데일리 스크럼의 Blocker에 들어가요.</p>`;
  return `<section><div class="strip">${strip(k,true)}</div><div class="dg"><div><div class="hd"><h2>${esc(lab(k))} 할 일 <span class="mute">${done}/${items.length} 완료</span></h2></div><div class="tl">${list}</div>${quick}</div>
  <div class="side">${nlBox(k)}<div><div class="hd"><h2>막힌 것</h2><button class="btn" data-act="badd">+ 추가</button></div><div class="bl">${blks}</div></div><button class="btn hi wide" style="margin:0" data-act="tab" data-v="daily">이 날 데일리 스크럼 쓰기 →</button></div></div></section>`;
}
function taskCard(g,t,k){
  const ids=`data-g="${esc(g.id)}" data-t="${esc(t.id)}"`;
  return `<article class="task${t.done?" dn":""}" style="--c:${SC[g.sub]}"><button class="chk${t.done?" on":""}" data-act="tog" ${ids} aria-pressed="${t.done}" aria-label="완료 표시">${CHECK}</button>
  <div class="tb"><div class="tm"><span class="st">${esc(g.sub)}</span><span class="mute">${esc(g.title)}</span></div><h3>${esc(t.text)}</h3>
  <label>설명 · 어떻게 할지<textarea data-f="td" ${ids} rows="2" placeholder="예: 교재 p.40~48, 예제 전부 풀기">${esc(t.desc)}</textarea></label>
  <label>한 일 메모 · 어떻게 됐는지<textarea data-f="tn" ${ids} rows="2" placeholder="예: 70문제 풀고 오답 12개. 그래프 부분이 어려웠음">${esc(t.note)}</textarea></label>
  ${widx(k)<6?`<div class="row"><button class="lk" data-act="defer" ${ids}>내일로 미루기</button></div>`:""}</div></article>`;
}
function vDaily(){
  const k=S.day,key=`${k}:${S.mode}:${(S.logs[wkOf(k)]||[]).length}`;
  if(S.ui.dk!==key||!S.ui.dd){if(S.ui.dk&&S.ui.dk.split(":").slice(0,2).join(":")!==key.split(":").slice(0,2).join(":"))S.ui.dd=false;S.ui.dk=key;if(!S.ui.dd)S.ui.dt=composeDaily(k,S.mode)}
  const w=W(wkOf(k)),dk=S.mode==="pm"?k:add(k,-1),nn=agg(evDay(dk)).length;
  return scrumView({kind:"daily",title:`${lab(k)} 데일리 스크럼`,text:S.ui.dt,ch:S.set.dname,sent:w&&w.sent.d[k],
    ctrl:`<div class="seg" role="group" aria-label="쓰는 때"><button class="${S.mode==="pm"?"on":""}" data-act="mode" data-v="pm" aria-pressed="${S.mode==="pm"}">밤에 쓰기<span>오늘 한 일 + 내일 할 일</span></button><button class="${S.mode==="am"?"on":""}" data-act="mode" data-v="am" aria-pressed="${S.mode==="am"}">아침에 쓰기<span>어제 한 일 + 오늘 할 일</span></button></div><div class="strip sm">${strip(k,false)}</div>
    <p class="tip">${nn?`노트런 기록 ${nn}건이 Done에 자동으로 들어갔어요.`:"이날 노트런 기록이 없어서 플래너에서 체크한 것만 들어가요."}</p>`,extra:""});
}
function vWeekly(){
  const wk=S.wk,w=W(wk),key=`w${wk}:${(S.logs[wk]||[]).length}`;
  if(S.ui.wk2!==key||!S.ui.wd){if(S.ui.wk2&&S.ui.wk2.split(":")[0]!==key.split(":")[0])S.ui.wd=false;S.ui.wk2=key;if(!S.ui.wd)S.ui.wt=composeWeekly(wk)}
  const nw=W(add(wk,7)),nn=nw?nw.goals.length:0;
  const extra=`<label class="fl">이번 주 느낀 점<textarea data-f="retro" rows="3" placeholder="예: 수학은 계획대로 했는데 영어 단어가 밀렸다. 다음 주엔 아침에 단어부터.">${esc(w?w.retro:"")}</textarea></label>
  <label class="fl">다음 주 목표${nn?` <span class="mute">· 다음 주 주간 목표 ${nn}개는 자동으로 들어가요</span>`:""}<textarea data-f="np" rows="3" placeholder="${nn?"더 적고 싶은 게 있으면 줄마다 하나씩":"줄마다 하나씩 (예: 수학 연립방정식 단원 끝내기)"}">${esc(w?w.nextPlan:"")}</textarea></label>`;
  return scrumView({kind:"weekly",title:`${lab(wk)} – ${lab(add(wk,6))} 위클리 스크럼`,text:S.ui.wt,ch:S.set.wname,sent:w&&w.sent.w,ctrl:"",extra});
}
function scrumView(o){
  const st=S.status[o.kind]||{},arm=S.ui.resend===o.kind;
  const when=o.sent?new Date(o.sent).toLocaleString("ko-KR",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"}):"";
  return `<section class="sv2"><div class="sc"><h2>${esc(o.title)}</h2>${o.ctrl}${o.extra}
  <div class="send"><div class="chn">보낼 곳 <b>#${esc(o.ch)}</b></div>
  <div class="row"><button class="btn pri" data-act="send" data-v="${o.kind}"${st.busy?" disabled":""}>${st.busy?"보내는 중…":arm?"한 번 더 보내기":"슬랙에 보내기"}</button><button class="btn" data-act="copy" data-v="${o.kind}">복사</button><button class="btn ghost" data-act="regen" data-v="${o.kind}">다시 만들기</button></div>
  ${o.sent?`<p class="ok">${esc(when)}에 보냈어요${arm?". 이미 보낸 글이에요. 정말 한 번 더 보낼까요?":""}</p>`:""}
  <p class="msg ${st.cls||""}" id="msg-${o.kind}">${esc(st.msg||"")}${st.link?` <a href="${esc(st.link)}" target="_blank" rel="noopener">슬랙에서 보기</a>`:""}</p>
  ${S.mcp?"":`<p class="tip">이 화면에서는 슬랙으로 바로 보낼 수 없어요. 복사해서 붙여넣어 주세요.</p>`}
  <p class="tip">사진이나 영상은 슬랙에서 이 글의 스레드에 올려 주세요.</p></div></div>
  <div class="pv"><label for="ta-${o.kind}">미리보기 · 여기서 직접 고쳐도 돼요</label><textarea id="ta-${o.kind}" data-f="${o.kind==="daily"?"dt":"wt"}" spellcheck="false">${esc(o.text)}</textarea><span class="mute" id="cnt-${o.kind}">${o.text.length}자</span></div></section>`;
}
function vSet(){
  const s=S.set;
  return `<section class="setv"><div class="sb"><h2>시험일</h2><label class="fl">중졸 검정고시 날짜<input type="date" data-f="exam" value="${esc(s.exam)}"></label>
  <p class="mute">2027년 제1회 일정은 아직 공고 전이에요. 2026년 제1회는 4월 4일이었어요. 공고가 나오면 날짜를 넣으면 위에 D-day가 떠요. 원서 접수는 나이스 검정고시(kged.go.kr)에서 해요.</p>
  <h2 style="margin-top:22px">옛 플래너에서 옮겨오기</h2><p class="mute">따로 쓰던 ‘검고 스터디 플래너’의 설정 → ‘내보내기’로 복사한 내용을 붙여넣으세요.</p><textarea id="imp" rows="3" aria-label="옮겨올 내용" placeholder="여기에 붙여넣기"></textarea><div class="row" style="margin-top:8px"><button class="btn" data-act="import">가져오기</button></div><p class="msg" id="impmsg">${esc(S.ui.impMsg||"")}</p></div>
  <div class="sb"><h2>슬랙 채널</h2><label class="fl">데일리 스크럼 채널 이름<input data-f="dname" value="${esc(s.dname)}"></label><label class="fl">데일리 채널 ID<input data-f="dch" value="${esc(s.dch)}" spellcheck="false"></label>
  <label class="fl">위클리 스크럼 채널 이름<input data-f="wname" value="${esc(s.wname)}"></label><label class="fl">위클리 채널 ID<input data-f="wch" value="${esc(s.wch)}" spellcheck="false"></label>
  <label class="fl">웹사이트 공부 기록 채널 ID (선택)<input data-f="wlog" value="${esc(s.wlog)}" spellcheck="false" placeholder="비워 두면 안 읽어요"></label>
  <p class="mute">pistudy 웹사이트에서 공부한 기록이 이 채널에 올라오면, 플래너가 읽어서 노트런 기록에 합쳐요. 채널 ID는 슬랙에서 채널 이름을 누르면 나오는 창 맨 아래에 있어요.</p></div>
  <div class="sb"><h2>맥 앱</h2>${deskBlock()}</div></section>`;
}
function deskBlock(){
  const msg=S.ui.permMsg?`<p class="msg">${esc(S.ui.permMsg)}</p>`:"";
  if(S.inApp){
    const p=S.perm||{},need=p.notifications==="prompt"||p["menu-bar"]==="prompt",den=p.notifications==="denied"||p["menu-bar"]==="denied";
    return `<label class="fl">스크럼 알림 시간<input type="time" data-f="remind" value="${esc(S.set.remind)}"></label>
    <p class="mute">이 시간이 지나도 오늘 데일리 스크럼을 안 보냈으면 알림이 와요. 일요일엔 위클리 스크럼도 알려 줘요. 앱이 켜져 있을 때만 울려요.</p>
    <label class="ck"><input type="checkbox" data-f="tray"${S.set.tray!==false?" checked":""}>메뉴 막대에 오늘 진행률 보이기</label>
    <p class="mute">알림 ${p.notifications==="granted"?"켜짐":"꺼짐"} · 메뉴 막대 ${p["menu-bar"]==="granted"?"켜짐":"꺼짐"}</p>
    <div class="row">${need?`<button class="btn hi" data-act="perm">알림 · 메뉴 막대 켜기</button>`:""}${den?`<button class="btn" data-act="manage">권한 설정 열기</button>`:""}</div>${msg}`;
  }
  return `<p class="mute">노트런 홈의 ‘Mac 앱으로 설치하기’로 설치하면, 이 플래너도 그 앱 안에서 열려요. 설치한 앱에서는 스크럼 알림과 메뉴 막대 진행률을 켤 수 있어요.</p>`;
}
function vEd(){
  const e=S.ed;if(!e)return"";
  const rows=e.rows.length?e.rows.map((r,i)=>`<div class="er"><select data-f="ery" data-i="${i}" aria-label="요일">${DN.map((n,j)=>`<option value="${j}"${r.day===j?" selected":""}>${n}</option>`).join("")}</select><div class="ec"><input data-f="ert" data-i="${i}" value="${esc(r.text)}" placeholder="이 날 할 일" aria-label="할 일"><textarea data-f="erd" data-i="${i}" rows="2" placeholder="설명 · 줄마다 설명 1-1, 1-2가 돼요" aria-label="설명">${esc(r.desc)}</textarea></div><button class="ib" data-act="erdel" data-i="${i}" aria-label="이 일간 목표 지우기">×</button></div>`).join(""):`<p class="mute">아직 일간 목표가 없어요. 위 버튼으로 나누거나 직접 추가하세요.</p>`;
  return `<div class="ov"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="edh"><div class="hd"><h2 id="edh">${e.id?"주간 목표 편집":"새 주간 목표"}</h2><button class="ib" data-act="edx" aria-label="닫기">×</button></div>
  <p class="mute" style="margin:0 0 14px">${esc(lab(S.wk))} – ${esc(lab(add(S.wk,6)))}</p>
  <div class="fl"><span>과목</span><div class="subs">${SUBJ.map(n=>`<button class="sbtn${e.sub===n?" on":""}" style="--c:${SC[n]}" data-act="edsub" data-v="${n}" aria-pressed="${e.sub===n}">${n}</button>`).join("")}</div></div>
  <label class="fl">주간 목표<input id="ed-title" data-f="et" value="${esc(e.title)}" placeholder="예: 일차함수 단원 끝내기"></label>
  <label class="fl">범위 · 설명 (선택)<textarea data-f="edd" rows="2" placeholder="예: EBS 교재 3단원 p.40~75, 개념 → 예제 → 기출">${esc(e.desc)}</textarea></label>
  <div class="fl"><span>공부할 요일</span><div class="days">${DN.map((n,i)=>`<button class="dbtn${e.days.includes(i)?" on":""}" data-act="edday" data-v="${i}" aria-pressed="${e.days.includes(i)}">${n}</button>`).join("")}</div></div>
  <div class="split">${S.sample?`<button class="btn hi" data-act="edai"${e.busy?" disabled":""}>${e.busy?"Claude가 나누는 중…":"Claude로 일간 목표 나누기"}</button>`:""}<button class="btn" data-act="edblank">요일마다 빈칸 만들기</button></div>
  <p class="msg" id="edmsg">${esc(e.msg||"")}</p><div class="rows">${rows}</div><button class="btn ghost" data-act="eradd">+ 일간 목표 추가</button>
  <div class="ft"><button class="btn" data-act="edx">취소</button><button class="btn pri" data-act="edsave">저장</button></div></div></div>`;
}
function typing(){const a=root.activeElement;return !!a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)}
function render(fromSnap){
  if(!S.open)return;
  if(fromSnap&&typing()){S.needR=true;return}
  S.needR=false;
  const v={week:vWeek,day:vDay,daily:vDaily,weekly:vWeekly,set:vSet}[S.view]||vDay;
  $("#app").innerHTML=header()+`<main class="wrap">${v()}</main>`+vEd();
  paintSave();
}

/* ---------- scrum text ---------- */
function sec(out,head,items,word){
  out.push(`- ${head}`);
  if(!items.length){out.push("  - 없음");return}
  items.forEach((it,i)=>{out.push(`  - ${word} ${i+1}: ${it.title}`);it.ex.forEach((e,j)=>out.push(`    - 설명 ${i+1}-${j+1}: ${e}`))});
}
const nlItems=evs=>agg(evs).map(x=>({title:`[과학] 노트런 · ${x.name}${x.web?" (웹)":""}`,ex:x.ex}));
function composeDaily(k,mode){
  const pm=mode==="pm",dk=pm?k:add(k,-1),tk=pm?add(k,1):k;
  const prev=tasksOn(dk);
  const todo=tasksOn(tk).filter(x=>!x.t.done).map(x=>({title:`[${x.g.sub}] ${x.t.text}`,ex:lines(x.t.desc)}));
  prev.filter(x=>!x.t.done).forEach(x=>todo.push({title:`[${x.g.sub}] ${x.t.text} (${pm?"오늘":"어제"} 못 끝내서 이어서)`,ex:lines(x.t.note).concat(lines(x.t.desc))}));
  const done=prev.filter(x=>x.t.done).map(x=>{const n=lines(x.t.note);return{title:`[${x.g.sub}] ${x.t.text}`,ex:n.length?n:lines(x.t.desc)}}).concat(nlItems(evDay(dk)));
  const bk=[...blkOn(dk),...(pm?[]:blkOn(k))].filter(b=>(b.text||"").trim()||(b.desc||"").trim()).map(b=>({title:(b.text||"").trim()||"(제목 없음)",ex:lines(b.desc)}));
  const out=[`**데일리 스크럼 · ${lab(k)}**`,""];
  sec(out,`To-Do (${pm?"내일":"오늘"} ${lab(tk)} 할 일)`,todo,"할 일");
  sec(out,`Done (${pm?"오늘":"어제"} ${lab(dk)} 한 일)`,done,"한 일");
  sec(out,"Blocker (막힌 것)",bk,"막힌 일");
  const w=W(wkOf(k));
  if(w&&w.goals.length){out.push("- 이번 주 목표 진행");w.goals.forEach(g=>out.push(`  - [${g.sub}] ${g.title} ${g.tasks.filter(t=>t.done).length}/${g.tasks.length}`))}
  return out.join("\n");
}
function composeWeekly(wk){
  const w=W(wk)||blankW(),gs=w.goals,out=[`**위클리 스크럼 · ${lab(wk)} – ${lab(add(wk,6))}**`,""];
  let all=0,dn=0,gd=0;gs.forEach(g=>{const d=g.tasks.filter(t=>t.done).length;all+=g.tasks.length;dn+=d;if(g.tasks.length&&d===g.tasks.length)gd++});
  out.push(`- 이번 주 목표 (목표 ${gd}/${gs.length}개 달성 · 일간 목표 ${dn}/${all}개 완료)`);
  if(!gs.length)out.push("  - 없음");
  gs.forEach((g,i)=>{const d=g.tasks.filter(t=>t.done).length;out.push(`  - 목표 ${i+1}: [${g.sub}] ${g.title} (${d}/${g.tasks.length}${g.tasks.length&&d===g.tasks.length?" 달성":""})`);lines(g.desc).forEach((e,j)=>out.push(`    - 설명 ${i+1}-${j+1}: ${e}`))});
  const flat=[];gs.forEach(g=>g.tasks.forEach(t=>flat.push({g,t})));flat.sort((a,b)=>a.t.day-b.t.day);
  sec(out,"Done (이번 주 한 일)",flat.filter(x=>x.t.done).map(x=>({title:`(${DN[x.t.day]}) [${x.g.sub}] ${x.t.text}`,ex:lines(x.t.note)})),"한 일");
  const ev=evWeek(wk),days=new Set(ev.map(e=>e.d));
  sec(out,`노트런 과학 진도 (${days.size}일 공부)`,nlItems(ev).map(x=>({title:x.title.replace("[과학] 노트런 · ",""),ex:x.ex})),"진도");
  sec(out,"못 한 일",flat.filter(x=>!x.t.done).map(x=>({title:`(${DN[x.t.day]}) [${x.g.sub}] ${x.t.text}`,ex:[]})),"못 한 일");
  const bk=[];for(let i=0;i<7;i++)(w.blk[add(wk,i)]||[]).filter(b=>(b.text||"").trim()||(b.desc||"").trim()).forEach(b=>bk.push({title:`(${DN[i]}) ${(b.text||"").trim()||"(제목 없음)"}`,ex:lines(b.desc)}));
  sec(out,"Blocker (이번 주 막혔던 것)",bk,"막힌 일");
  const nw=W(add(wk,7)),nx=(nw?nw.goals.map(g=>`[${g.sub}] ${g.title}`):[]).concat(lines(w.nextPlan));
  out.push("- 다음 주 목표");if(!nx.length)out.push("  - 아직 안 정함");nx.forEach((t,i)=>out.push(`  - 목표 ${i+1}: ${t}`));
  out.push("- 느낀 점");const r=lines(w.retro);if(!r.length)out.push("  - 없음");r.forEach(t=>out.push(`  - ${t}`));
  return out.join("\n");
}

/* ---------- actions ---------- */
function setMsg(kind,msg,cls){S.status[kind]={...(S.status[kind]||{}),msg,cls,link:""};const el=$("#msg-"+kind);if(el){el.textContent=msg;el.className="msg "+(cls||"")}}
async function copyText(kind){
  const t=kind==="daily"?S.ui.dt:S.ui.wt;
  try{await navigator.clipboard.writeText(t);setMsg(kind,"복사했어요. 슬랙에 붙여넣으면 돼요.","ok")}
  catch(e){const ta=$("#ta-"+kind);if(ta){ta.focus();ta.select()}setMsg(kind,"자동 복사가 막혀 있어요. 선택된 글을 ⌘C로 복사하세요.","")}
}
function errMsg(e){
  switch(e&&e.code){
    case"needs_reauth":return"슬랙 연결이 만료됐어요. claude.ai 설정 → 커넥터에서 Slack을 다시 연결해 주세요.";
    case"server_not_connected":case"server_not_found":return"Slack 커넥터가 없어요. claude.ai 설정 → 커넥터에서 Slack을 추가해 주세요.";
    case"selection_required":return"Slack 연결이 여러 개예요. 뜨는 창에서 하나를 골라 주세요.";
    case"not_in_manifest":return"이 앱의 슬랙 사용이 꺼져 있어요. 다시 눌러 허락해 주세요.";
    case"approval_required":case"consent_required":return"슬랙을 쓰려면 허락이 필요해요. 다시 눌러 허락해 주세요.";
    case"blocked_by_policy":return"조직 정책 때문에 슬랙을 쓸 수 없어요. 복사해서 붙여넣어 주세요.";
    case"tool_error":return"슬랙이 거절했어요. 설정의 채널 ID를 확인해 주세요. ("+String(e.message||"").slice(0,140)+")";
    case"server_unavailable":case"upstream_error":return"보내졌는지 확실하지 않아요. 슬랙 채널을 먼저 보고, 안 올라갔으면 다시 눌러 주세요.";
    default:return"슬랙과 연결하지 못했어요. 복사해서 붙여넣어 주세요.";
  }
}
async function sendScrum(kind){
  const st=S.status[kind]=S.status[kind]||{};if(st.busy)return;
  const text=String((kind==="daily"?S.ui.dt:S.ui.wt)||"").trim(),ch=String(kind==="daily"?S.set.dch:S.set.wch).trim();
  if(!text)return setMsg(kind,"보낼 내용이 비어 있어요.","bad");
  if(!ch)return setMsg(kind,"설정에서 채널 ID를 넣어 주세요.","bad");
  if(text.length>4900)return setMsg(kind,`글이 너무 길어요 (${text.length}자). 4,900자 아래로 줄여 주세요.`,"bad");
  if(!S.mcp)return setMsg(kind,"이 화면에서는 슬랙으로 바로 보낼 수 없어요. 복사해서 붙여넣어 주세요.","bad");
  const k=kind==="daily"?S.day:S.wk,wk=kind==="daily"?wkOf(S.day):S.wk,w=W(wk,true),sent=kind==="daily"?w.sent.d[k]:w.sent.w;
  if(sent&&S.ui.resend!==kind){S.ui.resend=kind;render();return}
  S.ui.resend=null;Object.assign(st,{busy:true,msg:"",cls:"",link:""});render();
  try{
    const r=await S.mcp.callTool("Slack","slack_send_message",{channel_id:ch,message:text});
    if(kind==="daily")w.sent.d[k]=Date.now();else w.sent.w=Date.now();saveW(wk);
    const m=JSON.stringify((r&&(r.payload??r.content))||"").match(/https:\/\/[^\s"'<>\\]*slack\.com[^\s"'<>\\]*/);
    Object.assign(st,{msg:"슬랙에 올렸어요.",cls:"ok",link:m?m[0]:""});
  }catch(e){Object.assign(st,{msg:errMsg(e),cls:"bad"})}
  st.busy=false;render();
}
function openEd(g){
  S.ed=g?{id:g.id,sub:g.sub,title:g.title,desc:g.desc,days:[...new Set(g.tasks.map(t=>t.day))].sort((a,b)=>a-b),rows:g.tasks.map(t=>({...t})),msg:""}:{id:null,sub:"수학",title:"",desc:"",days:[0,1,2,3,4],rows:[],msg:""};
  if(!S.ed.days.length)S.ed.days=[0,1,2,3,4];
  render();setTimeout(()=>{const el=$("#ed-title");if(el&&!S.ed.title)el.focus()},0);
}
function edMsg(m){S.ed.msg=m;const el=$("#edmsg");if(el)el.textContent=m}
function edSave(){
  const e=S.ed,title=e.title.trim();if(!title)return edMsg("주간 목표를 적어 주세요.");
  const rows=e.rows.filter(r=>r.text.trim()).map(r=>({id:r.id||uid(),day:+r.day,text:r.text.trim(),desc:r.desc||"",done:!!r.done,note:r.note||""})).sort((a,b)=>a.day-b.day);
  const w=W(S.wk,true),g=e.id&&w.goals.find(x=>x.id===e.id);
  if(g)Object.assign(g,{sub:e.sub,title,desc:e.desc,tasks:rows});else w.goals.push({id:uid(),sub:e.sub,title,desc:e.desc,tasks:rows});
  S.ed=null;saveW(S.wk);render();
}
async function edAI(){
  const e=S.ed;if(!S.sample||e.busy)return;
  const title=e.title.trim();if(!title)return edMsg("먼저 주간 목표를 적어 주세요.");if(!e.days.length)return edMsg("공부할 요일을 하나 이상 골라 주세요.");
  e.busy=true;e.msg="";render();
  const days=e.days.map(i=>DN[i]);
  const p=`너는 중학교 졸업학력 검정고시를 준비하는 학생의 공부 코치야. 아래 주간 목표를 요일별 일간 목표로 나눠 줘.
과목: ${e.sub}
주간 목표: ${title}
범위·설명: ${e.desc.trim()||"없음"}
공부할 요일: ${days.join(", ")}
규칙:
- 요일마다 정확히 1개씩, 모두 ${days.length}개. day는 위 요일 글자 하나(월~일).
- text는 그날 할 일 한 줄(25자 안팎). 하루 40~90분 분량으로 구체적으로(교재 쪽수, 문제 수, 단어 수 등). 범위를 모르면 단원·개념 단위로.
- 과학이면 '노트런 ○○ 단원 개념학습', '노트런 ○○ 초급 문제'처럼 노트런 앱에서 할 일로 써도 좋아.
- 앞쪽 요일은 개념, 뒤로 갈수록 문제 풀이, 마지막 날은 기출문제나 오답 복습.
- desc는 그날 어떻게 할지 1~2줄, 줄바꿈(\\n)으로 구분. 중학생이 바로 알아듣는 쉬운 말로.
JSON 배열만 출력해: [{"day":"월","text":"...","desc":"..."}]`;
  try{
    const r=await S.sample(p,{modelTier:"quick"});
    const m=String(r&&r.text||"").match(/\[[\s\S]*\]/);let arr=null;try{arr=m?JSON.parse(m[0]):null}catch(x){}
    if(!Array.isArray(arr)||!arr.length)throw{code:"parse"};
    const rows=arr.map(x=>({id:uid(),day:Math.max(0,DN.indexOf(String(x&&x.day||"").trim().slice(0,1))),text:String(x&&x.text||"").slice(0,200),desc:String(x&&x.desc||"").slice(0,400),done:false,note:""})).filter(r=>r.text.trim());
    if(S.ed!==e)return;
    if(!rows.length)throw{code:"parse"};
    e.rows=rows.sort((a,b)=>a.day-b.day);e.msg="Claude가 나눈 초안이에요. 고칠 곳은 고치고 저장하세요.";
  }catch(err){
    if(S.ed!==e)return;
    const c=err&&err.code;if(c==="not_granted")S.sample=null;
    e.msg=c==="rate_limited"?"요청이 많아요. 잠시 뒤에 다시 눌러 주세요.":c==="parse"?"나눈 결과를 읽지 못했어요. 한 번 더 눌러 주세요.":"Claude에게 부탁하지 못했어요. 빈칸 만들기로 직접 나눠도 돼요.";
  }
  e.busy=false;render();
}
function fillExample(){
  const w=W(S.wk,true),mk=(sub,title,desc,ts)=>({id:uid(),sub,title,desc,ex:true,tasks:ts.map(([day,text,d])=>({id:uid(),day,text,desc:d,done:false,note:""}))});
  w.goals.push(
    mk("수학","일차함수 단원 끝내기","EBS 중졸 검정고시 수학 함수 단원\n개념 → 예제 → 기출 순서",[[0,"기울기와 y절편 개념 정리","교재 개념 부분 읽고 노트 1쪽 정리"],[1,"예제 20문제 풀기","틀린 문제는 별표"],[2,"그래프 그리기 연습","표 → 점 찍기 → 직선 순서로 10개"],[3,"기출 2회분 함수 문제","시간 재고 풀기"],[4,"오답 다시 풀기","별표 문제만, 왜 틀렸는지 한 줄씩"]]),
    mk("영어","필수 단어 250개 외우기","하루 50개, 다음 날 아침에 전날 단어 테스트",[[0,"단어 1~50번","소리 내서 3번씩 읽기"],[1,"단어 51~100번",""],[2,"단어 101~150번",""],[3,"단어 151~200번",""],[4,"단어 201~250번","끝나고 전체 테스트"]]),
    mk("과학","노트런 지권의 변화 끝내기","노트런 앱 중1 지권의 변화 (하) 강의",[[1,"노트런 개념학습 전부 읽기","섹션 다 읽고 요약 확인"],[3,"노트런 초급 · 중급 문제","100점 나올 때까지"],[5,"노트런 실제 기출 풀기","틀린 건 오답노트로"]]),
    mk("정보","알고리즘 기출 1회분","순서도 문제 집중",[[2,"순서도 기호 정리","기호 6개 뜻 외우기"],[5,"정보 기출 1회분 풀기","25문제, 40분 안에"]])
  );
  w.example=true;saveW(S.wk);render();
}
function importOld(){
  const ta=$("#imp"),raw=ta?ta.value.trim():"";let v;
  try{v=JSON.parse(raw)}catch(e){v=null}
  if(!v||typeof v!=="object"||!v.weeks){S.ui.impMsg="옮겨올 내용을 읽지 못했어요. 옛 플래너에서 ‘내보내기’로 복사한 그대로 붙여넣어 주세요.";render();return}
  let gN=0;
  for(const wk in v.weeks){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(wk))continue;
    const src=norm(clone(v.weeks[wk])),dst=W(wk,true),have=new Set(dst.goals.map(g=>g.id));
    for(const g of src.goals)if(!have.has(g.id)){dst.goals.push(g);gN++}
    for(const k in src.blk)if(!dst.blk[k])dst.blk[k]=src.blk[k];
    if(!dst.retro)dst.retro=src.retro;if(!dst.nextPlan)dst.nextPlan=src.nextPlan;
    saveW(wk);
  }
  if(v.set&&typeof v.set==="object"){for(const k of["exam","remind"])if(!S.set[k]&&v.set[k])S.set[k]=String(v.set[k]);save("settings")}
  S.ui.impMsg=`주간 목표 ${gN}개를 옮겨왔어요.`;render();
}

/* ---------- mac app ---------- */
let trT;
function trayUpdate(){if(!S.inApp)return;clearTimeout(trT);trT=setTimeout(trayNow,800)}
function trayNow(){
  const d=S.desk;if(!d||!S.inApp)return;
  const ts=tasksOn(today()),done=ts.filter(x=>x.t.done).length,left=ts.length-done;
  d.app.dock.setBadge(left>0?String(left):"").catch(()=>{});
  if(S.perm&&S.perm["menu-bar"]==="granted"){
    if(S.set.tray===false){d.tray.remove().catch(()=>{});return}
    const dd=dday(),nl=agg(evDay(today())).length;
    d.tray.set({title:`${dd?dd+" · ":""}오늘 ${done}/${ts.length}${nl?` · 노트런 ${nl}`:""}`,toolTip:"노트런 플래너 · 오늘 할 일",menu:[{label:"플래너 열기",click:()=>{d.window.show().catch(()=>{});open("day")}}]}).catch(()=>{});
  }
}
function tick(){
  if(!S.inApp)return;trayNow();
  const now=new Date(),k=dkey(now),[h,m]=String(S.set.remind||"22:00").split(":").map(Number);
  if(now.getHours()*60+now.getMinutes()<(h||0)*60+(m||0))return;
  if(!S.perm||S.perm.notifications!=="granted")return;
  const w=W(wkOf(k)),show=body=>S.desk.notification.show({body}).catch(()=>{});
  if(!(w&&w.sent.d[k])&&S.ui.remD!==k){S.ui.remD=k;show("오늘 데일리 스크럼을 아직 안 보냈어요. 노트런 기록은 이미 들어가 있으니 확인하고 보내기만 하면 돼요.")}
  if(widx(k)===6&&!(w&&w.sent.w)&&S.ui.remW!==k){S.ui.remW=k;setTimeout(()=>show("이번 주 위클리 스크럼도 써야 해요. 느낀 점 한 줄이면 충분해요."),4000)}
}
async function initDesk(d){
  S.desk=d||null;
  if(d&&d.app&&d.tray){S.inApp=true;try{S.perm=await d.permissions.state()}catch(e){S.perm=null}setInterval(tick,60000);tick()}
  render(true);
}
async function askPerm(){
  try{S.perm=await S.desk.permissions.request(["notifications","menu-bar"]);S.ui.permMsg=""}
  catch(e){S.ui.permMsg="창이 보일 때 다시 눌러 주세요."}
  trayNow();render();
}

/* ---------- open / close ---------- */
function open(view){
  if(view)S.view=view;
  if(!S.open){S.open=true;host.hidden=false;S.prevOverflow=document.documentElement.style.overflow;document.documentElement.style.overflow="hidden"}
  for(const wk of importBridge())saveLog(wk);
  render();host.scrollTop=0;pullWeb();
}
function close(){S.open=false;S.ed=null;host.hidden=true;document.documentElement.style.overflow=S.prevOverflow||""}

/* ---------- events ---------- */
root.addEventListener("click",ev=>{
  const b=ev.target.closest&&ev.target.closest("[data-act]");if(!b)return;
  const a=b.dataset.act,v=b.dataset.v;
  if(a!=="gdel")S.ui.delArm=null;
  if(a!=="send")S.ui.resend=null;
  switch(a){
    case"close":close();break;
    case"tab":S.view=v;if(wkOf(S.day)!==S.wk)S.day=S.wk;render();host.scrollTop=0;if(v!=="set")pullWeb();break;
    case"wk":S.wk=v==="0"?wkOf(today()):add(S.wk,7*+v);S.day=wkOf(today())===S.wk?today():S.wk;render();break;
    case"goday":S.day=v;S.view="day";render();host.scrollTop=0;break;
    case"pick":S.day=v;render();break;
    case"tog":{const f=findT(b.dataset.g,b.dataset.t);if(f){f.t.done=!f.t.done;saveW(f.wk);render()}break}
    case"defer":{const f=findT(b.dataset.g,b.dataset.t);if(f&&f.t.day<6){f.t.day++;f.g.tasks.sort((x,y)=>x.day-y.day);saveW(f.wk);render()}break}
    case"gnew":openEd(null);break;
    case"gedit":{const w=W(S.wk),g=w&&w.goals.find(x=>x.id===b.dataset.id);if(g)openEd(g);break}
    case"gdel":{const id=b.dataset.id,w=W(S.wk);if(S.ui.delArm===id&&w){w.goals=w.goals.filter(x=>x.id!==id);S.ui.delArm=null;saveW(S.wk)}else S.ui.delArm=id;render();break}
    case"exfill":fillExample();break;
    case"exclear":{const w=W(S.wk);if(w){w.goals=w.goals.filter(g=>!g.ex);w.example=false;saveW(S.wk);render()}break}
    case"badd":{const wk=wkOf(S.day),w=W(wk,true);(w.blk[S.day]=w.blk[S.day]||[]).push({id:uid(),text:"",desc:""});saveW(wk);render();const els=root.querySelectorAll('[data-f="bt"]');if(els.length)els[els.length-1].focus();break}
    case"bdel":{const wk=wkOf(S.day),w=W(wk);if(w&&w.blk[S.day]){w.blk[S.day].splice(+b.dataset.i,1);saveW(wk);render()}break}
    case"qadd":{const gi=$("#qa-g"),ti=$("#qa-t"),txt=ti?ti.value.trim():"";if(!txt||!gi)break;const w=W(S.wk),g=w&&w.goals.find(x=>x.id===gi.value);if(g){g.tasks.push({id:uid(),day:widx(S.day),text:txt,desc:"",done:false,note:""});g.tasks.sort((x,y)=>x.day-y.day);saveW(S.wk);render()}break}
    case"mode":S.mode=v;render();break;
    case"regen":if(v==="daily"){S.ui.dd=false;S.ui.dk=null}else{S.ui.wd=false;S.ui.wk2=null}S.status[v]={};render();break;
    case"copy":copyText(v);break;
    case"send":sendScrum(v);break;
    case"edsub":S.ed.sub=v;render();break;
    case"edday":{const i=+v,d=S.ed.days;S.ed.days=d.includes(i)?d.filter(x=>x!==i):[...d,i].sort((x,y)=>x-y);render();break}
    case"edai":edAI();break;
    case"edblank":{const e=S.ed;if(!e.days.length){edMsg("공부할 요일을 먼저 골라 주세요.");break}e.days.forEach(d=>{if(!e.rows.some(r=>r.day===d))e.rows.push({id:uid(),day:d,text:"",desc:"",done:false,note:""})});e.rows.sort((x,y)=>x.day-y.day);render();break}
    case"eradd":S.ed.rows.push({id:uid(),day:S.ed.days[0]??0,text:"",desc:"",done:false,note:""});render();break;
    case"erdel":S.ed.rows.splice(+b.dataset.i,1);render();break;
    case"edx":S.ed=null;render();break;
    case"edsave":edSave();break;
    case"import":importOld();break;
    case"perm":askPerm();break;
    case"manage":if(S.desk)S.desk.permissions.manage().then(async()=>{S.perm=await S.desk.permissions.state();render()}).catch(()=>{});break;
  }
});
root.addEventListener("input",ev=>{
  const el=ev.target,f=el.dataset&&el.dataset.f;if(!f)return;const v=el.value;
  switch(f){
    case"td":case"tn":{const x=findT(el.dataset.g,el.dataset.t);if(x){x.t[f==="td"?"desc":"note"]=v;saveW(x.wk)}break}
    case"bt":case"bd":{const wk=wkOf(S.day),w=W(wk),b=w&&w.blk[S.day]&&w.blk[S.day][+el.dataset.i];if(b){b[f==="bt"?"text":"desc"]=v;saveW(wk)}break}
    case"dt":S.ui.dt=v;S.ui.dd=true;{const c=$("#cnt-daily");if(c)c.textContent=v.length+"자"}break;
    case"wt":S.ui.wt=v;S.ui.wd=true;{const c=$("#cnt-weekly");if(c)c.textContent=v.length+"자"}break;
    case"retro":case"np":{const w=W(S.wk,true);w[f==="retro"?"retro":"nextPlan"]=v;saveW(S.wk);if(!S.ui.wd){S.ui.wt=composeWeekly(S.wk);const ta=$("#ta-weekly"),c=$("#cnt-weekly");if(ta)ta.value=S.ui.wt;if(c)c.textContent=S.ui.wt.length+"자"}break}
    case"exam":case"dname":case"dch":case"wname":case"wch":case"wlog":case"remind":S.set[f]=v.trim();save("settings");if(f==="wlog")S.web={};break;
    case"et":S.ed.title=v;break;
    case"edd":S.ed.desc=v;break;
    case"ert":S.ed.rows[+el.dataset.i].text=v;break;
    case"erd":S.ed.rows[+el.dataset.i].desc=v;break;
  }
});
root.addEventListener("change",ev=>{
  const el=ev.target,f=el.dataset&&el.dataset.f;
  if(f==="ery"&&S.ed)S.ed.rows[+el.dataset.i].day=+el.value;
  else if(f==="tray"){S.set.tray=el.checked;save("settings");trayNow()}
  else if(f==="exam")render();
});
root.addEventListener("keydown",ev=>{
  if(ev.key==="Escape"&&S.ed&&!S.ed.busy){S.ed=null;render()}
  else if(ev.key==="Enter"&&ev.target&&ev.target.id==="qa-t"&&!ev.isComposing){ev.preventDefault();const b=$('[data-act="qadd"]');if(b)b.click()}
});
root.addEventListener("focusout",()=>setTimeout(()=>{if(S.needR&&!typing())render()},0));

/* ---------- boot ---------- */
lsLoad();
S.day=today();S.wk=wkOf(S.day);S.mode=new Date().getHours()<12?"am":"pm";
importBridge();
const nb=document.querySelector('nav button[data-t="plan"]');
if(nb)nb.onclick=ev=>{ev.preventDefault();open("day")};
window.NLPlanner={open,close,addLog};
cl.use("db").then(async db=>{
  if(!db)return;const u=await cl.use("user"),id=u&&await u.id();if(!id)return;
  S.col=db.collection("data/users/"+id+"/planner/docs");
  S.loadT=setTimeout(()=>{S.loadNote="연결이 늦어요 · 이 기기에 먼저 저장 중";paintSave()},10000);
  S.col.onSnapshot(onSnap,()=>{clearTimeout(S.loadT);S.col=null;S.loadNote="연결 끊김 · 이 기기에 저장 중";paintSave()});
  for(const k in pend)if(pend[k])flush(k);
  paintSave();
}).catch(()=>{});
cl.use("mcp").then(m=>{S.mcp=m||null;render(true);pullWeb()}).catch(()=>{});
cl.use("sample").then(s=>{S.sample=s||null;render(true)}).catch(()=>{});
cl.use("desktop").then(initDesk).catch(()=>{});
})();
