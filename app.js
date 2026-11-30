/* Tend: free pain-science program and tracker. All data stays in this browser (localStorage). */
{
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='tend.v1';
const pad=n=>String(n).padStart(2,'0');
const dkey=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const todayK=()=>dkey(new Date());
const dayN=()=>Math.floor((new Date(todayK()+'T12:00')).getTime()/864e5);

/* ---------- state ---------- */
const fresh=()=>({v:1,onboarded:false,seeds:0,mod:0,wp:0,flareDays:0,lessonsDone:0,days:{},journal:[],tab:'today',graduated:false,goal:4,refIdx:0,reset:null,resets:0,flarePlan:{},sbHide:null});
let S;
try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!S||S.v!==1)S=fresh();else S=Object.assign(fresh(),S);
let storageOK=true;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){storageOK=false;toast('Could not save. Storage may be full or blocked.')}};
const day=(k=todayK())=>S.days[k]||(S.days[k]={pain:null,mood:null,sleep:null,done:{},flare:false});
const peek=k=>S.days[k]||null;
const practiced=k=>{const d=peek(k);return !!d&&Object.keys(d.done||{}).some(x=>x!=='lesson')};
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});

/* ---------- helpers ---------- */
const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('show'),1800)};
const earn=(n,why)=>{S.seeds+=n;save();toast('+'+n+' seeds · '+why)};
const lastDays=n=>{const out=[],t=new Date();for(let i=n-1;i>=0;i--)out.push(dkey(addDays(t,-i)));return out};
const week=()=>lastDays(7).map(practiced);
const pick=()=>{const r=EX.slice(1),n=dayN();return[EX[0],r[n%r.length],r[(n+4)%r.length]]};
const LEAF='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 13C3 7 7 3 13 3c0 6-4 10-10 10zM3 13l5-5"/></svg>';
const GEAR='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>';
const greet=()=>{const h=new Date().getHours();return h<12?'Good morning':h<18?'Good afternoon':'Good evening'};
const lowRun=()=>{const ks=Object.keys(S.days).sort().filter(k=>S.days[k].mood).slice(-3);return ks.length===3&&ks.every(k=>S.days[k].mood==='Low')};

const T=(n,d)=>`<a href="tel:${d}" style="white-space:nowrap">${n}</a>`;
const CRISIS=`If you are thinking about suicide, call or text ${T('9-8-8','988')}, any time. For a mental health crisis in BC, call ${T('310-6789','310-6789')} (no area code needed). In an emergency, call ${T('9-1-1','911')}.`;
const CONTACTS=`<div class="card"><b style="font-weight:600">Support in British Columbia</b><ul class="small contacts">
<li><b>Pain BC Pain Support Line</b>: free information and emotional support for people living with pain. Call or text ${T('1-833-261-7246','18332617246')}. Calls returned Mon to Fri, 9 to 4 PT; text Mon to Thu, 1 to 8 PT. <a href="https://painbc.ca/find-help/pain-support-line" target="_blank" rel="noopener">painbc.ca</a></li>
<li><b>HealthLink BC</b>: talk to a nurse any time, day or night. Call ${T('8-1-1','811')}.</li>
<li><b>9-8-8 Suicide Crisis Helpline</b>: call or text ${T('9-8-8','988')}, 24/7.</li>
<li><b>BC mental health support</b>: call ${T('310-6789','310-6789')}, no area code needed, 24/7.</li>
<li><b>Emergency</b>: call ${T('9-1-1','911')}.</li></ul></div>`;
/* ---------- onboarding ---------- */
let ob=0;
const OB=[
 ()=>`<h1 class="serif">Welcome to Tend</h1><p>Tend is a free program to help you understand and calm chronic pain, one small step a day.</p><ul><li>A 30-second daily check-in</li><li>Short lessons on how pain works</li><li>Practices drawn from approaches with research behind them</li><li>A garden that grows when you show up, and never wilts</li></ul>`,
 ()=>`<h1 class="serif">Gentle by design</h1><ul><li>There are no streaks to lose. Aim for 4 practice days out of 7.</li><li>On a flare day, one 2-minute practice counts as a full day.</li><li>You earn seeds for effort, never for lower pain numbers. Log your pain honestly.</li><li>Everything you enter stays on this device. There is no account and nothing is sent anywhere.</li></ul>`,
 ()=>`<h1 class="serif">Before you start</h1><p>Tend teaches self-care skills. It does not diagnose or treat any condition and does not replace a clinician.</p><div class="card support"><b>Get medical help promptly if you have</b><ul class="small"><li>new numbness, weakness, or loss of bladder or bowel control</li><li>pain with fever, unexplained weight loss, or a history of cancer</li><li>pain after a fall or injury, or pain that is new, changing or severe</li></ul></div><p class="small mut">${CRISIS} For support living with pain, the Pain BC Pain Support Line is free: call or text ${T('1-833-261-7246','18332617246')}.</p><label class="check"><input type="checkbox" id="agree"> <span>I understand that Tend is for education and self-care, not medical care.</span></label>`];
function onboarding(){$('#tabs').hidden=true;$('#scr').innerHTML=`<div class="onb"><div class="steps">${OB.map((_,i)=>`<i class="${i<=ob?'on':''}"></i>`).join('')}</div>${OB[ob]()}
 <button class="btn" id="obNext" style="margin-top:18px">${ob<OB.length-1?'Continue':'Start'}</button>${ob?'<button class="btn ghost" id="obBack" style="margin-top:8px">Back</button>':''}</div>`}

/* ---------- views ---------- */
const ICONS={relief:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',today:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',learn:'<path d="M3 6c3-1 6-1 9 1 3-2 6-2 9-1v13c-3-1-6-1-9 1-3-2-6-2-9-1z"/><path d="M12 7v13"/>',track:'<path d="M3 20h18M5 16l4-5 4 3 6-8"/>',garden:'<path d="M12 21v-9"/><path d="M12 12c0-4 3-6 7-6 0 4-3 6-7 6zM12 14c0-3-2-5-6-5 0 3 2 5 6 5z"/>'};
const TABS=[['today','Today'],['relief','Relief'],['learn','Learn'],['track','Track'],['garden','Garden']];
function tabs(){const t=$('#tabs');t.hidden=false;t.innerHTML=TABS.map(([k,l])=>`<button role="tab" aria-selected="${S.tab===k}" data-tab="${k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]}</svg>${l}</button>`).join('')}

let draft={pain:5,mood:null,sleep:null,areas:[]};
function vToday(){
 const D=day(),w=week(),n=w.filter(Boolean).length,L=['M','T','W','T','F','S','S'];
 const labels=lastDays(7).map(k=>L[(new Date(k+'T12:00').getDay()+6)%7]);
 const m=MODS[S.mod],ls=S.lessonsDone&&D.done.lesson;
 const check=D.pain!=null?`<div class="row"><div><div class="mut small">Today's check-in</div><div class="big">${D.pain}<span class="small mut">/10</span></div>${D.areas&&D.areas.length?`<div class="small" style="margin-top:6px">${esc(areaNames(D.areas).join(', '))}</div>`:''}</div><div class="small mut" style="max-width:55%">Logged${D.mood?' · mood '+esc(D.mood).toLowerCase():''}${D.sleep?' · sleep '+esc(D.sleep).toLowerCase():''}. <button class="link" id="redo">Change</button></div></div>`:
 `<div class="row"><b style="font-weight:600">How is your pain right now?</b><span class="big" id="pv">${draft.pain}</span></div>
 <input type="range" min="0" max="10" value="${draft.pain}" id="pain" aria-label="Pain from 0 to 10">
 <div class="row small mut"><span>No pain</span><span>Worst imaginable</span></div>
 <div class="small" style="margin-top:10px"><b>Mood</b></div><div class="chips">${['Low','Okay','Good'].map(x=>`<button class="chip" data-mood="${x}" aria-pressed="${draft.mood===x}">${x}</button>`).join('')}</div>
 <div class="small"><b>Sleep</b></div><div class="chips">${['Poor','Fair','Rested'].map(x=>`<button class="chip" data-sleep="${x}" aria-pressed="${draft.sleep===x}">${x}</button>`).join('')}</div>
 <div class="small"><b>Where is it?</b></div><button class="task" id="bmap" style="margin:8px 0 14px;min-height:56px"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" style="flex:none;color:var(--pri)"><circle cx="12" cy="4.5" r="2.5"/><path d="M12 8v7M7 10h10M12 15l-3 6M12 15l3 6"/></svg><div><b>${draft.areas&&draft.areas.length?esc(areaNames(draft.areas).join(', ')):'Mark on body map'}</b><span>${draft.areas&&draft.areas.length?'Tap to change':'Optional'}</span></div></button>
 <button class="btn" id="log">Log check-in</button>`;
 const task=(e,sub)=>`<button class="task ${D.done[e.id]?'done':''}" data-ex="${e.id}"><span class="dot"></span><div><b>${e.t}</b><span>${sub}</span></div></button>`;
 const tasks=D.flare?task(EX[0],'2 min · your only goal today'):
  lessonSlot(D)+(S.graduated?toolkit():pick()).map(e=>task(e,`${e.m} · ${esc(e.a)}${S.graduated?' · in your toolkit':''}`)).join('')+`<button class="btn ghost" id="lib">More practices</button>`;
 return `<div class="row" style="margin-bottom:16px"><div><div class="small mut">${new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})}</div><p class="hi">${greet()}</p></div><div class="row" style="gap:4px"><span class="seeds">${LEAF}${S.seeds}</span><button class="iconbtn" id="settings" aria-label="Settings and your data">${GEAR}</button></div></div>
 ${lowRun()?`<div class="card support"><b style="font-weight:600">Your last few check-ins have been low</b><p class="small" style="margin:6px 0 0">That is a lot to carry. Talking to someone can help: your doctor, someone you trust, or the Pain BC Pain Support Line (call or text ${T('1-833-261-7246','18332617246')}). ${CRISIS}</p></div>`:''}
 ${setbackCard()}${S.graduated&&!S.gradNote?`<div class="card" style="background:var(--soft);box-shadow:none"><b style="font-weight:600">You finished the program</b><p class="small" style="margin:6px 0 8px">From here, Today offers a refresher lesson and practices from your toolkit. Your rhythm goal is ${S.goal} days a week.</p><button class="link" id="grad">See your summary</button></div>`:''}
 <div class="card"><div class="row"><b style="font-weight:600">This week</b><span class="small mut">${n>=S.goal?n+' practice days, goal met':n+' of '+S.goal+' practice days'}</span></div>
 <div class="week">${w.map((x,i)=>`<div><i class="${x?'on':''}"></i>${labels[i]}</div>`).join('')}</div>
 <p class="small mut" style="margin:8px 0 0">${n>=S.goal?'Rhythm reached. Anything more is a bonus, and rest is welcome.':'Missed days never reset your progress.'}</p></div>
 <div class="card">${check}</div>
 <div class="card ${D.flare?'flare':''}"><div class="row"><div><b style="font-weight:600">${D.flare?'Flare mode is on':'Having a flare?'}</b><div class="small mut">${D.flare?'Today is about getting through. One small practice counts as a full day.':'Shrink today to one gentle 2-minute practice.'}</div></div>
 <button class="chip" id="flare" aria-pressed="${D.flare}">${D.flare?'Turn off':'Flare day'}</button></div>${D.flare&&planText()?`<div class="small" style="margin-top:10px;white-space:pre-wrap">${esc(planText())}</div>`:''}<button class="link" id="plan">${planText()?'Open my flare plan':'Make a flare plan'}</button></div>
 <h3>Today's practice</h3>${tasks}
 <p class="small mut" style="margin-top:14px">Tend teaches self-care skills and does not diagnose or treat. See a clinician for new, changing or severe pain.</p>`}

function vLearn(){return `<p class="hi" style="margin-bottom:6px">Your program</p><p class="small mut">Ten short units about how pain works and what helps. One lesson a day is plenty. Each one notes how strong its evidence is.</p>
 <ol class="path">${MODS.map((m,i)=>`<li class="${i<S.mod||S.graduated?'done':i===S.mod?'now':''}"><span class="n">${i+1}</span><button data-lesson="${i}"><b>${esc(m.t)}</b><div class="small mut">${esc(m.s)}</div><span class="evi" style="margin-top:6px">${EV[m.e]}</span></button></li>`).join('')}</ol>
 <button class="btn ghost" id="lib" style="margin-top:14px">Browse all ${EX.length} practices</button>
 <h2 style="margin-top:32px">After the program</h2><p class="small mut">${S.graduated?'Short refreshers for when life or pain shifts. Today suggests the next one, or pick any.':'Once you finish the 10 units, Today switches to these short refreshers. You can open them any time.'}</p>
 <div class="card"><b style="font-weight:600">My flare plan</b><p class="small mut" style="margin:4px 0 6px">${planText()?'Ready for hard days.':'Not made yet. It takes about 5 minutes.'}</p><button class="link" id="plan">${planText()?'Open':'Make it now'}</button></div>
 ${REF.map(r=>`<h3>${esc(r.s)}</h3><ol class="path">${r.l.map(l=>{const j=REFL.findIndex(x=>x.t===l.t);return `<li class="${j<S.refIdx?'done':''}"><span class="n">${j<S.refIdx?'':'·'}</span><button data-ref="${j}"><b>${esc(l.t)}</b><div class="small mut">Refresher · 3 min</div></button></li>`}).join('')}</ol>`).join('')}
 ${S.graduated?'<button class="btn ghost" id="grad" style="margin-top:14px">My program summary</button>':''}`}

function series(n){return lastDays(n).map(k=>({k,pain:peek(k)?.pain??null,prac:practiced(k)}))}
const avg=a=>{const v=a.filter(x=>x!=null);return v.length?(v.reduce((s,y)=>s+y,0)/v.length).toFixed(1):'–'};
function vTrack(){
 const all=Object.keys(S.days).sort().filter(k=>S.days[k].pain!=null);
 const s14=series(14),tw=s14.slice(7).map(x=>x.pain),lw=s14.slice(0,7).map(x=>x.pain);
 const after=p=>{const v=[];const ks=Object.keys(S.days).sort();for(const k of ks){const prev=dkey(addDays(new Date(k+'T12:00'),-1));if(S.days[k].pain!=null&&peek(prev)&&practiced(prev)===p)v.push(S.days[k].pain)}return v};
 const a1=after(true),a0=after(false);
 const journal=S.journal.slice().reverse();
 return `<p class="hi" style="margin-bottom:6px">Your last two weeks</p><p class="small mut">Pain moves slowly, so look at weeks, not single days.</p>
 ${all.length<3?`<div class="card empty">Your chart appears after 3 check-ins. You have ${all.length} so far.</div>`:
 `<div class="card"><div class="fig"><svg id="chart" role="img" aria-label="Pain over the last 14 days with practice days marked"></svg></div>
 <div class="row small mut" style="justify-content:flex-start;gap:16px"><span><span style="color:var(--acc)">●</span> pain 0 to 10</span><span><span style="color:var(--pri)">■</span> practice day</span></div></div>
 <div class="card stats"><div><b>${avg(tw)}</b><span class="small mut">avg this week</span></div><div><b>${avg(lw)}</b><span class="small mut">avg last week</span></div><div><b>${Object.keys(S.days).filter(practiced).length}</b><span class="small mut">practice days</span></div></div>
 ${a1.length>=3&&a0.length>=3?`<div class="card small">On days after you practised, your pain averaged <b>${avg(a1)}</b>, compared with <b>${avg(a0)}</b> after days off. Early patterns, not proof.</div>`:''}`}
 ${bodyHeat()}<button class="btn ghost" id="sum" style="margin:6px 0 4px">Progress summary for a clinician</button>
 <h3>Your journal</h3>${journal.length?journal.map(j=>`<div class="entry"><div class="row"><span class="small mut">${esc(j.d)} · ${esc(j.t)}</span><button class="link danger" data-deljournal="${esc(j.id)}">Delete</button></div><p>${esc(j.text)}</p></div>`).join(''):'<div class="empty small">Writing from lessons and practices is saved here, on this device only.</div>'}`}

function chart(){const s=$('#chart');if(!s)return;const a=series(14);
 const W=s.clientWidth,H=s.clientHeight;if(!W)return;const pl=22,pb=18,x=i=>pl+(W-pl-6)*(i/13),y=v=>8+(H-pb-8)*(1-v/10),bw=(W-pl)/14*.6;
 let g=[0,5,10].map(v=>`<line x1="${pl}" x2="${W}" y1="${y(v)}" y2="${y(v)}" style="stroke:var(--line)"/><text x="0" y="${y(v)+4}" font-size="11" style="fill:var(--mut)">${v}</text>`).join('');
 g+=a.map((d,i)=>d.prac?`<rect x="${x(i)-bw/2}" y="${H-pb+4}" width="${bw}" height="6" rx="3" style="fill:var(--pri)"/>`:'').join('');
 let seg=[],segs=[];a.forEach((d,i)=>{if(d.pain==null){if(seg.length)segs.push(seg);seg=[]}else seg.push(x(i)+','+y(d.pain))});if(seg.length)segs.push(seg);
 g+=segs.map(p=>`<polyline fill="none" style="stroke:var(--acc)" stroke-width="2" stroke-linejoin="round" points="${p.join(' ')}"/>`).join('');
 g+=a.map((d,i)=>d.pain==null?'':`<circle cx="${x(i)}" cy="${y(d.pain)}" r="3.5" style="fill:var(--acc)"/>`).join('');s.innerHTML=g}

function vGarden(){const plants=Math.min(12,Math.floor(S.seeds/5)),next=5-S.seeds%5;
 const ck=Object.values(S.days).filter(d=>d.pain!=null).length;
 const B=[['First check-in','Logged your first day',ck>=1],['Curious mind','Finished 3 lessons',S.lessonsDone>=3],['Rhythm keeper','4 practice days in a week',week().filter(Boolean).length>=4],['Showed up anyway','Practised on a flare day',S.flareDays>0],['Two weeks of check-ins','14 days logged',ck>=14],['Halfway','5 of 10 units',S.mod>=5],['Whole program','All 10 units',S.lessonsDone>=10],['Full garden','12 plants grown',plants>=12],['Graduate','Finished all 10 units',S.graduated],['Came back to it','Finished a reset week',S.resets>0],['Flare-ready','Made a flare plan',!!planText()]];
 const pos=[[52,212],[110,236],[168,206],[226,232],[288,210],[78,262],[140,270],[200,258],[262,268],[320,250],[30,250],[340,222]],hue=['var(--acc)','#d9a441','#8f7bb5'];
 let svg='';pos.forEach(([cx,by],i)=>{const h=46+(i*13)%26,sw=i%2?1:-1;
  if(i<plants){const bloom=i<plants-2;svg+=`<g transform="translate(${cx},${by})"><path d="M0 0C${sw*4}-${h/3} ${-sw*3}-${h*.66} 0-${h}" fill="none" style="stroke:var(--pri)" stroke-width="1.4"/>${[.35,.6].map((k,n)=>{const d=n?-sw:sw;return `<path d="M0-${h*k}c${d*6}-6 ${d*16}-6 ${d*20}-2c${-d*6} 4 ${-d*14} 6 ${-d*20} 2z" style="fill:var(--pri)" opacity="${n?.55:.8}"/>`}).join('')}${bloom?`<g transform="translate(0,-${h})">${[0,72,144,216,288].map(r=>`<ellipse rx="3.4" ry="7" cy="-6" transform="rotate(${r})" style="fill:${hue[i%3]}" opacity=".9"/>`).join('')}<circle r="2.6" style="fill:var(--ph)"/></g>`:`<circle cy="-${h}" r="2.4" style="fill:var(--pri)"/>`}</g>`}
  else svg+=`<g transform="translate(${cx},${by})"><path d="M-6 0h12" style="stroke:var(--mut)" stroke-width="1.2" stroke-linecap="round" opacity=".5"/></g>`});
 return `<div class="row" style="margin-bottom:10px"><p class="hi">Your garden</p><span class="seeds">${LEAF}${S.seeds}</span></div>
 <div class="card" style="padding:0;overflow:hidden"><svg viewBox="0 0 360 300" style="display:block;width:100%" role="img" aria-label="${plants} of 12 plants grown">
 <rect width="360" height="300" style="fill:var(--soft)"/><circle cx="292" cy="64" r="22" style="fill:var(--ph)" opacity=".7"/><path d="M0 190q120-36 240-6t120-8v124H0z" style="fill:var(--pri)" opacity=".08"/><path d="M0 230q100-24 200 0t160-6v76H0z" style="fill:var(--pri)" opacity=".1"/>${svg}</svg>
 <p class="small mut" style="padding:10px 14px;margin:0">${plants>=12?'Your garden is full. Every seed from here is a bonus.':next+' seeds until the next sprout. Plants never wilt, even after a break.'}</p></div>
 <p class="small mut" style="margin-top:8px">Seeds: 1 for a check-in, 2 for a lesson, 2 for a practice, 4 for practising on a flare day.</p>
 <h3>Milestones for showing up</h3><div class="badges">${B.map(([t,d,on])=>`<div class="badge ${on?'':'off'}"><i>${on?'<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 8.5l3.5 3.5L13 4.5"/></svg>':''}</i><div><b>${t}</b>${d}</div></div>`).join('')}</div>`}

/* ---------- body map ---------- */
const SH=[
 {k:'t1',r:[74,82,52,58,12],f:'Chest',b:'Upper back'},
 {k:'t2',r:[75,140,50,44,8],f:'Stomach',b:'Lower back'},
 {k:'t3',r:[73,184,54,36,14],f:'Hips and groin',b:'Buttocks'},
 {k:'head',e:[100,38,22,27],f:'Head and face',b:'Back of head'},
 {k:'neck',r:[90,63,20,20,6],n:'Neck'},
 {k:'uarm',r:[42,102,17,60,8.5],s:'upper arm'},
 {k:'farm',r:[36,164,15,58,7.5],s:'forearm'},
 {k:'hand',e:[43,236,10,13],s:'hand'},
 {k:'shoulder',e:[63,92,16,12],s:'shoulder'},
 {k:'thigh',r:[75,222,24,80,11],s:'thigh'},
 {k:'knee',e:[87,312,12,11],s:'knee'},
 {k:'shin',r:[77,324,20,64,9],s:'lower leg'},
 {k:'foot',e:[87,400,13,8],s:'foot'}];
function regions(v){const out=[];SH.forEach(x=>{
 if(x.s){const near=v==='f'?'r':'l',far=near==='r'?'l':'r',cap=c=>(c==='r'?'Right ':'Left ')+x.s;
  out.push({id:x.k+'_'+near,name:cap(near),x});out.push({id:x.k+'_'+far,name:cap(far),x,m:1})}
 else if(x.n)out.push({id:x.k,name:x.n,x});else out.push({id:x.k+'_'+v,name:x[v],x})});return out}
const AREA={};['f','b'].forEach(v=>regions(v).forEach(r=>AREA[r.id]=r.name));
const areaNames=a=>(a||[]).map(id=>AREA[id]).filter(Boolean);
function bodySVG(v,fillFor,interactive){
 return `<svg viewBox="0 0 200 420" class="body" role="${interactive?'group':'img'}" aria-label="${v==='f'?'Front':'Back'} of body">${regions(v).map(r=>{const x=r.x,f=fillFor(r.id);
  const a=interactive?` data-area="${r.id}" tabindex="0" role="button" aria-pressed="${f.on?'true':'false'}" aria-label="${esc(r.name)}"`:'';
  const st=`style="fill:${f.fill};fill-opacity:${f.op}" stroke-width="1.2"`;
  if(x.e){const cx=r.m?200-x.e[0]:x.e[0];return `<ellipse cx="${cx}" cy="${x.e[1]}" rx="${x.e[2]}" ry="${x.e[3]}" ${st}${a}><title>${esc(r.name)}</title></ellipse>`}
  const [X,Y,W,H,R]=x.r,px=r.m?200-X-W:X;return `<rect x="${px}" y="${Y}" width="${W}" height="${H}" rx="${R}" ${st}${a}><title>${esc(r.name)}</title></rect>`}).join('')}</svg>`}
let bview='f';
function bodySheet(){const sel=new Set(draft.areas||[]);const fill=id=>sel.has(id)?{fill:'var(--acc)',op:.85,on:1}:{fill:'var(--card)',op:1};
 sheet(`<h2 style="margin-top:0">Where does it hurt?</h2><p class="small mut">Tap each area that hurts today. Tap again to clear it.</p>
 <div class="chips" role="group" aria-label="Body side"><button class="chip" data-bview="f" aria-pressed="${bview==='f'}">Front</button><button class="chip" data-bview="b" aria-pressed="${bview==='b'}">Back</button></div>
 <div class="bodywrap">${bodySVG(bview,fill,true)}<div class="row small mut bodylr"><span>${bview==='f'?'Your right':'Your left'}</span><span>${bview==='f'?'Your left':'Your right'}</span></div></div>
 <p class="small" id="areasel" style="min-height:24px">${sel.size?esc(areaNames([...sel]).join(', ')):'<span class="mut">Nothing marked yet</span>'}</p>
 <button class="btn" data-close>Done</button>${sel.size?'<button class="btn ghost" id="bclear">Clear all</button>':''}`)}
function bodyHeat(){const ks=lastDays(14),c={};let n=0;ks.forEach(k=>{const a=peek(k)?.areas;if(a&&a.length){n++;a.forEach(id=>c[id]=(c[id]||0)+1)}});
 if(!n)return '';const max=Math.max(...Object.values(c));const fill=id=>c[id]?{fill:'var(--acc)',op:.2+.7*c[id]/max}:{fill:'var(--card)',op:1};
 const top=Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([id,v])=>esc(AREA[id])+' ('+v+' day'+(v>1?'s':'')+')');
 return `<div class="card"><b style="font-weight:600">Where it hurt</b><div class="small mut">Last 14 days. Darker means more days.</div>
 <div class="heat"><div>${bodySVG('f',fill,false)}<span class="small mut">Front</span></div><div>${bodySVG('b',fill,false)}<span class="small mut">Back</span></div></div>
 <p class="small" style="margin:8px 0 0">Most often: ${top.join(', ')}</p></div>`}
function toggleArea(id){const s=new Set(draft.areas||[]);s.has(id)?s.delete(id):s.add(id);draft.areas=[...s];const y=$('#sheetIn').scrollTop;bodySheet();$('#sheetIn').scrollTop=y;const el=document.querySelector(`[data-area="${id}"]`);el&&el.focus({preventScroll:true})}
document.addEventListener('click',e=>{const a=e.target.closest('[data-area]');if(a){toggleArea(a.dataset.area);e.stopPropagation()}},true);
document.addEventListener('keydown',e=>{const a=e.target.closest&&e.target.closest('[data-area]');if(a&&(e.key==='Enter'||e.key===' ')){e.preventDefault();toggleArea(a.dataset.area)}});

/* ---------- relief dashboard ---------- */
function vRelief(){const D=day(),grats=S.journal.filter(j=>j.t==='Gratitude journal').slice(-3).reverse();
 return `<p class="hi" style="margin-bottom:6px">Hurting right now?</p><p class="small mut">Quick, gentle things to try. Pick one. Each takes 5 minutes or less and counts as today's practice.</p>
 <div class="relief">${RELIEF.map(id=>EX.find(e=>e.id===id)).map(e=>`<button class="rtile ${D.done[e.id]?'done':''}" data-ex="${e.id}"><b>${e.t}</b><span>${e.m}</span></button>`).join('')}</div>
 <div class="card" style="margin-top:14px"><div class="row"><b style="font-weight:600">My flare plan</b><button class="link" id="plan">${planText()?'Open':'Make one'}</button></div></div>
 <h3>Recent gratitude notes</h3>${grats.length?grats.map(j=>`<div class="entry"><span class="small mut">${esc(j.d)}</span><p>${esc(j.text)}</p></div>`).join(''):'<div class="empty small">Your gratitude notes will appear here, on this device only.</div>'}
 <h3>Support</h3>${CONTACTS}<p class="small mut" style="margin-top:14px">If pain is new, very different or severe, or comes with numbness, weakness, fever or loss of bladder or bowel control, get medical help.</p>`}
/* ---------- after the program ---------- */
function lessonSlot(D){const b=(attr,title,sub,done)=>`<button class="task ${done?'done':''}" ${attr}><span class="dot"></span><div><b>${esc(title)}</b><span>${sub}</span></div></button>`;
 if(D.done.lesson)return b('disabled',D.lessonTitle||'Lesson','Lesson done today',true);
 if(S.reset&&S.reset.i<RESET.length){const i=RESET[S.reset.i];return b(`data-lesson="${i}"`,MODS[i].t,'Reset week · '+(S.reset.i+1)+' of '+RESET.length+' · 4 min',false)}
 if(S.graduated){const j=S.refIdx%REFL.length;return b(`data-ref="${j}"`,REFL[j].t,'Refresher · '+esc(REFL[j].series)+' · 3 min',false)}
 return b(`data-lesson="${S.mod}"`,MODS[S.mod].t,'Lesson '+(S.mod+1)+' of '+MODS.length+' · 4 min',false)}
function useCounts(){const c={};Object.values(S.days).forEach(d=>Object.keys(d.done||{}).forEach(k=>{if(k!=='lesson')c[k]=(c[k]||0)+1}));return c}
function toolkit(){const c=useCounts(),ranked=EX.filter(e=>c[e.id]).sort((a,b)=>c[b.id]-c[a.id]);const out=ranked.slice(0,3);for(const e of pick())if(out.length<3&&!out.includes(e))out.push(e);return out}
const planText=()=>FLARE_F.map(([k,l])=>S.flarePlan[k]?l+': '+S.flarePlan[k]:'').filter(Boolean).join('\n');
function flarePlan(){sheet(`<h2 style="margin-top:0">My flare plan</h2><p class="small mut">Write it on a calm day, so it is ready on a hard one. It opens from the flare card on Today.</p>${FLARE_F.map(([k,l])=>`<label for="fp_${k}"><b class="small">${esc(l)}</b></label><textarea id="fp_${k}" style="min-height:60px;margin-bottom:8px">${esc(S.flarePlan[k]||'')}</textarea>`).join('')}<p class="small mut">Get medical help if pain is new, very different, or comes with red-flag symptoms such as numbness, weakness, fever or loss of bladder or bowel control.</p><button class="btn" id="saveplan">Save plan</button><button class="btn ghost" style="margin-top:8px" data-close>Close</button>`)}
function refLesson(j){const m=REFL[j];sheet(`<div class="small mut">Refresher · ${esc(m.series)}</div><span class="evi" style="margin:6px 0 4px">${EV.c}</span><h2 style="margin-top:4px">${esc(m.t)}</h2>${m.c.map(p=>`<p>${esc(p)}</p>`).join('')}
 <label for="refl"><b>${esc(m.q)}</b></label><textarea id="refl" placeholder="A few words is enough"></textarea>${saveBox}
 <button class="btn" style="margin-top:8px" data-rfinish="${j}">Finish refresher</button><button class="btn ghost" style="margin-top:8px" data-close>Close</button>`)}
function stats(){const ks=Object.keys(S.days).sort(),pk=ks.filter(k=>S.days[k].pain!=null),pains=pk.map(k=>S.days[k].pain);
 const c=useCounts(),top=EX.filter(e=>c[e.id]).sort((a,b)=>c[b.id]-c[a.id]).slice(0,3).map(e=>e.t+' ('+c[e.id]+'x)');
 const moods={};pk.forEach(k=>{const m=S.days[k].mood;if(m)moods[m]=(moods[m]||0)+1});
 return{from:ks[0]||todayK(),to:ks[ks.length-1]||todayK(),checkins:pk.length,first:avg(pains.slice(0,14)),last:avg(pains.slice(-14)),prac:ks.filter(practiced).length,flares:ks.filter(k=>S.days[k].flare).length,top,moods}}
function areaCounts(){const c={};Object.values(S.days).forEach(d=>(d.areas||[]).forEach(id=>c[id]=(c[id]||0)+1));return Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([id,v])=>AREA[id]+' ('+v+' days)').join(', ')}
function summaryText(){const t=stats();return ['Tend progress summary','Dates: '+t.from+' to '+t.to,'Check-ins: '+t.checkins,'Average pain (0 to 10), first 14 check-ins: '+t.first,'Average pain (0 to 10), latest 14 check-ins: '+t.last,'Days with a practice: '+t.prac,'Flare days logged: '+t.flares,'Program units finished: '+Math.min(S.lessonsDone,MODS.length)+' of '+MODS.length,'Most frequent pain areas: '+(areaCounts()||'none marked'),'Most used practices: '+(t.top.join(', ')||'none yet'),'Mood check-ins: '+(Object.entries(t.moods).map(([k,v])=>k+' '+v).join(', ')||'none'),planText()?'\nFlare plan\n'+planText():'','\nSelf-reported in the Tend app. Not a clinical assessment.'].filter(Boolean).join('\n')}
function summarySheet(){sheet(`<h2 style="margin-top:0">Progress summary</h2><p class="small mut">Share this with a clinician if you like. It is built from your check-ins on this device.</p><textarea id="sumtxt" readonly style="min-height:260px;font-size:14px">${esc(summaryText())}</textarea><button class="btn" id="copysum" style="margin-top:10px">Copy</button><button class="btn ghost" id="dlsum" style="margin-top:8px">Download as text</button><button class="btn ghost" style="margin-top:8px" data-close>Close</button>`)}
function graduation(){const t=stats();sheet(`<div class="small mut">Program complete</div><h2 style="margin-top:4px">You finished all ${MODS.length} units</h2>
 <p>That took real effort. What you have learned stays with you, and Tend keeps going for the ups and downs ahead.</p>
 <div class="card stats"><div><b>${t.first}</b><span class="small mut">avg pain, first 2 weeks</span></div><div><b>${t.last}</b><span class="small mut">avg pain, latest 2 weeks</span></div><div><b>${t.prac}</b><span class="small mut">practice days</span></div></div>
 <p class="small mut">Pain often changes slowly, and many people notice changes in how much pain gets in the way before the number moves.</p>
 <h3>Your toolkit</h3><p class="small" style="margin:0 0 6px">${toolkit().map(e=>esc(e.t)).join(', ')}. Today will suggest these first.</p>
 <h3>Your rhythm from here</h3><div class="chips">${[2,3,4].map(g=>`<button class="chip" data-goal="${g}" aria-pressed="${S.goal===g}">${g} days a week</button>`).join('')}</div>
 <h3>What happens now</h3><ul class="small" style="padding-left:18px"><li>Today offers a short refresher lesson on flares, sleep, work or relationships instead of new units.</li><li>Your flare plan is one tap away on Today.</li><li>If your pain rises for a week or more, Tend offers a 5-day reset week that revisits the key units.</li><li>Your garden keeps growing.</li></ul>
 <button class="btn ghost" id="plan">${planText()?'Review my flare plan':'Build my flare plan'}</button><button class="btn ghost" id="sum" style="margin-top:8px">Summary for a clinician</button><button class="btn" style="margin-top:8px" data-close>Done</button>`)}
function setback(){const now=new Date(todayK()+'T12:00'),ago=k=>(now-new Date(k+'T12:00'))/864e5;const ks=Object.keys(S.days).filter(k=>S.days[k].pain!=null);
 const r=ks.filter(k=>ago(k)<7).map(k=>S.days[k].pain),p=ks.filter(k=>ago(k)>=7&&ago(k)<35).map(k=>S.days[k].pain);
 if(r.length<4||p.length<6)return null;const m=a=>a.reduce((x,y)=>x+y,0)/a.length;return m(r)-m(p)>=1.5?{r:m(r).toFixed(1),p:m(p).toFixed(1)}:null}
function setbackCard(){if(S.reset){return S.reset.i<RESET.length?`<div class="card" style="background:var(--soft);box-shadow:none"><div class="row"><div><b style="font-weight:600">Reset week</b><div class="small mut">Lesson ${S.reset.i+1} of ${RESET.length}. Practices count as usual.</div></div><button class="chip" id="endreset">Stop</button></div></div>`:''}
 const sb=setback();if(!sb||(S.sbHide&&(new Date(todayK())-new Date(S.sbHide))/864e5<7))return '';
 return `<div class="card support"><b style="font-weight:600">Pain has been higher this week</b><p class="small" style="margin:6px 0 10px">It has averaged ${sb.r}, up from ${sb.p} over the previous weeks. Ups and downs are normal with chronic pain, and a rise does not undo what you have learned. If this pain is new or different, check in with a clinician.</p>
 <button class="btn" id="startreset">Start a 5-day reset week</button><button class="btn ghost" id="plan" style="margin-top:8px">Open my flare plan</button><button class="link" id="sbhide">Not now</button></div>`}
function render(){if(!S.onboarded)return onboarding();tabs();const v={relief:vRelief,today:vToday,learn:vLearn,track:vTrack,garden:vGarden}[S.tab]||vToday;$('#scr').innerHTML=v();chart()}

/* ---------- sheets ---------- */
let current=null;
const sheet=html=>{$('#sheetIn').innerHTML=html;$('#sheet').classList.add('open');document.body.style.overflow='hidden';const b=$('#sheetIn button,#sheetIn textarea');b&&b.focus({preventScroll:true})};
const close=()=>{$('#sheet').classList.remove('open');document.body.style.overflow='';clearTimeout(sheet.t);current=null;render()};
const saveBox=`<label class="check small"><input type="checkbox" id="keep" checked> <span>Save my writing to my journal on this device</span></label>`;
function keepWriting(title){title=title||'';if(!$('#keep')?.checked)return;const parts=[...document.querySelectorAll('#sheetIn textarea')].map(t=>{const l=t.id&&document.querySelector(`label[for="${t.id}"]`);return t.value.trim()?(l?l.textContent+': ':'')+t.value.trim():''}).filter(Boolean);
 if(parts.length){S.journal.push({id:Date.now().toString(36),d:todayK(),t:title,text:parts.join('\n\n')});save()}}
function lesson(i){const m=MODS[i];current={type:'lesson',i};sheet(`<div class="small mut">Unit ${i+1} of ${MODS.length} · ${esc(m.s)}</div><span class="evi" style="margin:6px 0 4px">${EV[m.e]}</span><h2 style="margin-top:4px">${esc(m.t)}</h2>${m.c.map(p=>`<p>${esc(p)}</p>`).join('')}
 <label for="refl"><b>${esc(m.q)}</b></label><textarea id="refl" placeholder="A few words is enough"></textarea>${saveBox}
 ${i===MODS.length-1?'<button class="btn ghost" id="plan2" style="margin-top:8px">Build my flare plan</button>':''}<button class="btn" style="margin-top:8px" data-finish="${i}">Finish lesson</button><button class="btn ghost" style="margin-top:8px" data-close>Close</button>`)}
function exercise(id){const e=EX.find(x=>x.id===id);current={type:'ex',id};let body=e.b||'',writes=false;
 if(e.st)body+=`<ol>${e.st.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`;
 if(e.f){writes=true;body+=e.f.map((f,k)=>`<label for="f${k}"><b class="small">${esc(f)}</b></label><textarea id="f${k}" style="min-height:56px;margin-bottom:8px"></textarea>`).join('')}
 if(e.g){writes=true;const k=(dayN()+S.wp)%GP.length;body+=`<p class="small mut">Write a few lines, or just a few words. Noticing small good things can ease the stress that turns pain up. It does not mean pretending the pain is not there.</p><div class="card"><b>${esc(GP[k])}</b></div><button class="chip" id="nextp" data-for="grat" style="margin-bottom:12px">Different prompt</button><label for="w0" hidden>${esc(GP[k])}</label><textarea id="w0" aria-label="Gratitude writing" style="min-height:140px"></textarea>`}
 if(e.w){writes=true;const k=(dayN()+S.wp)%WP.length;body+=`<p class="small mut">Write without stopping. If strong feelings or memories come up, pause. This work can also be done with a therapist.</p><div class="card"><b>${esc(WP[k])}</b></div><button class="chip" id="nextp" data-for="letter" style="margin-bottom:12px">Different prompt</button><label for="w0" hidden>${esc(WP[k])}</label><textarea id="w0" aria-label="Writing space" style="min-height:160px"></textarea>`}
 sheet(`<div class="small mut">${e.m} · ${esc(e.a)}</div><span class="evi" style="margin:6px 0 4px">${EV[e.e]}</span><h2 style="margin-top:4px">${e.t}</h2>${body}${writes?saveBox:''}<button class="btn" style="margin-top:12px" data-did="${id}">I did it</button><button class="btn ghost" style="margin-top:8px" data-close>Close</button>`)}
function library(){const D=day();sheet(`<h2 style="margin-top:0">All practices</h2><p class="small mut">Pick whatever fits today. Any one counts.</p>${EX.map(e=>`<button class="task ${D.done[e.id]?'done':''}" data-ex="${e.id}"><span class="dot"></span><div><b>${e.t}</b><span>${e.m} · ${esc(e.a)} · ${EV[e.e]}</span></div></button>`).join('')}<button class="btn ghost" style="margin-top:8px" data-close>Close</button>`)}
function breathe(){const o=$('#orb');let ph=0,t0=Date.now();const step=()=>{if(!o.isConnected)return;ph=!ph;o.className='breath '+(ph?'in':'out');o.textContent=ph?'Breathe in':'Breathe out';if(Date.now()-t0>120000){o.textContent='Well done';return}sheet.t=setTimeout(step,ph?4000:6000)};step()}

let installEvt=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e});
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone;
function settings(){const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
 sheet(`<h2 style="margin-top:0">Settings and your data</h2>
 ${standalone()?'':`<div class="card"><b style="font-weight:600">Install Tend</b><p class="small mut" style="margin:6px 0 10px">${installEvt?'Add Tend to your home screen so it opens like an app and works offline.':ios?'In Safari, tap the Share button, then Add to Home Screen.':'Use your browser menu and choose Install app or Add to Home Screen.'}</p>${installEvt?'<button class="btn" id="install">Install</button>':''}</div>`}
 <div class="card"><b style="font-weight:600">Your data stays here</b><p class="small mut" style="margin:6px 0 10px">Check-ins, journal and progress are stored only in this browser on this device. Clearing browser data deletes them, so export a backup now and then.</p>
 <button class="btn ghost" id="expJson">Export backup (JSON)</button><button class="btn ghost" id="expCsv" style="margin-top:8px">Export check-ins for a clinician (CSV)</button>
 <label class="btn ghost" style="margin-top:8px;display:grid;place-items:center;cursor:pointer">Restore from backup<input type="file" id="imp" accept="application/json,.json" hidden></label></div>
 ${CONTACTS}<div class="card"><b style="font-weight:600">About</b><p class="small mut" style="margin:6px 0 0">Tend is free, has no ads and needs no account. It teaches self-care skills and is not medical care. See a clinician for new, changing or severe pain. ${CRISIS}</p></div>
 <button class="btn ghost danger" id="wipe">Delete all my data</button><button class="btn" style="margin-top:8px" data-close>Done</button>`)}
function download(name,type,text){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}

/* ---------- events ---------- */
document.addEventListener('input',e=>{if(e.target.id==='pain'){draft.pain=+e.target.value;$('#pv').textContent=e.target.value}});
document.addEventListener('change',e=>{if(e.target.id!=='imp')return;const f=e.target.files[0];if(!f)return;f.text().then(t=>{const d=JSON.parse(t);if(!d||d.v!==1||typeof d.days!=='object')throw 0;S=d;S.onboarded=true;save();toast('Backup restored');close()}).catch(()=>toast('That file is not a Tend backup'))});
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset,D=S.onboarded?day():null;
 if(t.id==='obNext'){if(ob===OB.length-1){if(!$('#agree').checked){toast('Please tick the box to continue');return}S.onboarded=true;save();render()}else{ob++;onboarding()}}
 else if(t.id==='obBack'){ob--;onboarding()}
 else if(d.tab){S.tab=d.tab;save();render();scrollTo(0,0)}
 else if(d.mood){draft.mood=d.mood;render()}
 else if(d.sleep){draft.sleep=d.sleep;render()}
 else if(t.id==='log'){const first=D.pain==null&&!D.logged;D.pain=draft.pain;D.mood=draft.mood;D.sleep=draft.sleep;D.areas=(draft.areas||[]).slice();if(first){D.logged=1;earn(1,'checked in')}else{save();toast('Check-in updated')}render()}
 else if(t.id==='bmap')bodySheet();
 else if(d.bview){bview=d.bview;bodySheet()}
 else if(t.id==='bclear'){draft.areas=[];bodySheet()}
 else if(t.id==='redo'){draft={pain:D.pain,mood:D.mood,sleep:D.sleep,areas:(D.areas||[]).slice()};D.pain=null;save();render()}
 else if(t.id==='flare'){D.flare=!D.flare;save();render()}
 else if(d.lesson!=null)lesson(+d.lesson);
 else if(d.ex)exercise(d.ex);
 else if(t.id==='lib')library();
 else if(t.id==='settings')settings();
 else if(t.id==='nextp'){S.wp++;save();exercise(t.dataset.for||'letter')}
 else if(t.id==='go'){t.remove();breathe()}
 else if(d.finish!=null){const i=+d.finish;keepWriting('Lesson: '+MODS[i].t);let grad=false;
  const inReset=S.reset&&S.reset.i<RESET.length&&RESET[S.reset.i]===i;
  if(!D.done.lesson&&(inReset||(i===S.mod&&!S.graduated))){D.done.lesson=1;D.lessonTitle=MODS[i].t;
   if(inReset){S.reset.i++;if(S.reset.i>=RESET.length){S.reset=null;S.resets++;earn(3,'reset week complete')}else earn(2,'reset lesson done')}
   else{S.lessonsDone++;earn(2,'lesson done');if(S.mod<MODS.length-1)S.mod++;else{S.graduated=true;S.goal=3;grad=true}}}
  else if(i===S.mod&&!S.graduated&&D.done.lesson)toast('Next lesson tomorrow. One a day is plenty.');
  else toast('Revisited. Nice.');
  save();close();if(grad)graduation()}
 else if(d.rfinish!=null){const j=+d.rfinish;keepWriting('Refresher: '+REFL[j].t);if(!D.done.lesson){D.done.lesson=1;D.lessonTitle=REFL[j].t;earn(2,'refresher done')}else toast('Revisited. Nice.');if(j>=S.refIdx)S.refIdx=j+1;save();close()}
 else if(d.ref!=null)refLesson(+d.ref);
 else if(t.id==='plan'||t.id==='plan2')flarePlan();
 else if(t.id==='saveplan'){const first=!planText();FLARE_F.forEach(([k])=>{S.flarePlan[k]=$('#fp_'+k).value.trim()});if(first&&planText())earn(3,'flare plan made');else{save();toast('Flare plan saved')}close()}
 else if(t.id==='grad'){S.gradNote=1;save();graduation()}
 else if(d.goal){S.goal=+d.goal;save();graduation()}
 else if(t.id==='sum')summarySheet();
 else if(t.id==='copysum'){const txt=summaryText();(navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(()=>toast('Summary copied')).catch(()=>{const ta=$('#sumtxt');ta.select();toast('Select all and copy')})}
 else if(t.id==='dlsum')download('tend-summary-'+todayK()+'.txt','text/plain',summaryText());
 else if(t.id==='startreset'){S.reset={start:todayK(),i:0};save();toast('Reset week started');render()}
 else if(t.id==='endreset'){S.reset=null;save();render()}
 else if(t.id==='sbhide'){S.sbHide=todayK();save();render()}
 else if(d.did){const e=EX.find(x=>x.id===d.did);keepWriting(e.t);if(!D.done[d.did]){const firstToday=!practiced(todayK());D.done[d.did]=1;if(D.flare&&firstToday){S.flareDays++;earn(4,'flare day, you showed up')}else earn(2,'practice done')}save();close()}
 else if(d.deljournal){S.journal=S.journal.filter(j=>j.id!==d.deljournal);save();render()}
 else if(d.close!=null)close();
 else if(t.id==='install'&&installEvt){installEvt.prompt();installEvt.userChoice.finally(()=>{installEvt=null;close()})}
 else if(t.id==='expJson')download('tend-backup-'+todayK()+'.json','application/json',JSON.stringify(S,null,1));
 else if(t.id==='expCsv'){const rows=[['date','pain_0_10','mood','sleep','pain_areas','flare','practices']];Object.keys(S.days).sort().forEach(k=>{const x=S.days[k];rows.push([k,x.pain??'',x.mood||'',x.sleep||'',areaNames(x.areas).join('; '),x.flare?'yes':'',Object.keys(x.done||{}).filter(y=>y!=='lesson').join(' ')])});download('tend-checkins-'+todayK()+'.csv','text/csv',rows.map(r=>r.map(c=>/[",\n]/.test(c)?'"'+String(c).replace(/"/g,'""')+'"':c).join(',')).join('\n'))}
 else if(t.id==='wipe'){if(t.dataset.sure){try{localStorage.removeItem(KEY)}catch(x){}S=fresh();ob=0;draft={pain:5,mood:null,sleep:null,areas:[]};close()}else{t.dataset.sure=1;t.textContent='Tap again to delete everything'}}
});
$('#sheet').addEventListener('click',e=>{if(e.target.id==='sheet')close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#sheet').classList.contains('open'))close()});
const ro=new ResizeObserver(()=>chart());ro.observe($('#scr'));
let lastDay=todayK();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&todayK()!==lastDay){lastDay=todayK();draft={pain:5,mood:null,sleep:null,areas:[]};if(!$('#sheet').classList.contains('open'))render()}});
render();
if('serviceWorker' in navigator&&location.protocol!=='file:'){const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.register('sw.js').then(r=>r.update()).catch(()=>{});let done=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!done&&!$('#sheet').classList.contains('open')){done=true;location.reload()}})}
}
