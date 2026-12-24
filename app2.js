const el=(t,h,c)=>{const e=document.createElement(t);if(h!=null)e.innerHTML=h;if(c)e.className=c;return e};
const esc=s=>String(s).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
const hm=s=>`${Math.floor(s/3600)}h ${Math.floor(s%3600/60)}m`,key=t=>new Date(t).toLocaleDateString('en-CA');
const sum=a=>a.reduce((n,x)=>n+x.sec,0),onDay=k=>log.filter(x=>key(x.end)==k);
const btn=(t,f,c)=>{const b=el('button',t,c);b.onclick=()=>{fx();f()};return b};
document.head.append(el('style',`body{padding-bottom:90px}nav{position:fixed;bottom:0;left:0;right:0;display:flex;background:var(--bg);border-top:1px solid var(--line);padding-bottom:env(safe-area-inset-bottom)}nav button{flex:1;border:0;font-size:13px;padding:0;min-height:56px}
.g{display:grid;grid-template-columns:1fr 1fr;text-align:left}.g div{padding:10px 0;border-bottom:1px solid var(--line);color:var(--mut)}.g b{display:block;color:var(--fg);font-size:22px;font-weight:400}
.cal{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}.cal button{padding:0;border:0;border-radius:50%;aspect-ratio:1;min-height:0}
.item{display:flex;justify-content:space-between;align-items:center;text-align:left;border-bottom:1px solid var(--line);padding:10px 0}textarea,select{width:100%;font:inherit;color:inherit;background:var(--bg);border:1px solid var(--line);padding:10px}
@media(orientation:landscape) and (max-height:500px){header,nav,.row:not(:has(#go)),#today,#v-focus details{display:none}#dial{width:70vh}body{padding-bottom:0}}`));
const views={},nav=el('nav'),head=document.querySelector('header'),setBox=document.querySelector('details');
for(const n of['focus','stats','activity','music','settings']){views[n]=el('section');views[n].id='v-'+n;document.body.append(views[n]);const b=btn(n[0].toUpperCase()+n.slice(1),()=>show(n));b.dataset.v=n;nav.append(b)}
[...document.body.children].filter(e=>e!=head&&e!=setBox&&!['SCRIPT','SECTION'].includes(e.tagName)).forEach(e=>views.focus.append(e));
views.settings.append(setBox);setBox.open=true;document.body.append(nav);
function show(n){for(const k in views)views[k].hidden=k!=n;[...nav.children].forEach(b=>b.className=b.dataset.v==n?'on':'');if(n=='stats')stats();if(n=='activity')activity()}
/* parking lot */
let notes=load('toki_notes',[]);const park=el('details','<summary>Parking lot</summary>'),ni=el('input'),nl=el('div');ni.placeholder='Park a thought, press Enter';ni.style.width='100%';
function drawNotes(){save('toki_notes',notes);nl.replaceChildren(...notes.map((n,i)=>{const r=el('div',`<span style="${n.done?'text-decoration:line-through':''}">${esc(n.t)}<br><small>${new Date(n.at).toLocaleString()}</small></span>`,'item');r.firstChild.onclick=()=>{n.done=!n.done;drawNotes()};r.append(btn('Delete',()=>{notes.splice(i,1);drawNotes()}));return r}))}
ni.onkeydown=e=>{if(e.key=='Enter'&&ni.value.trim()){notes.unshift({t:ni.value.trim(),at:Date.now()});ni.value='';drawNotes()}};park.append(ni,nl);views.focus.append(park);drawNotes();
/* stats + calendar */
let month=new Date(),picked=key(Date.now()),range=1;
function streaks(){const days={};log.forEach(x=>days[key(x.end)]=(days[key(x.end)]||0)+x.sec);const ok=Object.keys(days).filter(k=>days[k]>=900).sort();let best=0,run=0,prev;
for(const k of ok){run=prev&&Math.round((Date.parse(k)-Date.parse(prev))/864e5)==1?run+1:1;best=Math.max(best,run);prev=k}
const y=new Date();y.setDate(y.getDate()-1);return[prev==key(Date.now())||prev==key(y)?run:0,best]}
const since=n=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-n);return log.filter(x=>x.end>=d)};
const weekly=()=>since((new Date().getDay()+6)%7);
function stats(){const v=views.stats,t=onDay(key(Date.now())),[cur,best]=streaks(),m=log.filter(x=>key(x.end).slice(0,7)==key(Date.now()).slice(0,7));
v.innerHTML='<div class="g">'+[['Today',hm(sum(t))],['Sessions today',t.length],['This week',hm(sum(weekly()))],['This month',hm(sum(m))],['Streak',cur+' days'],['Best streak',best+' days'],['Average session',hm(log.length?sum(log)/log.length:0)],['Longest session',hm(Math.max(0,...log.map(x=>x.sec)))],['Total sessions',log.length],['Daily goal',Math.min(100,Math.round(sum(t)/72))+'%']].map(([a,b])=>`<div>${a}<b>${b}</b></div>`).join('')+'</div><h3>Last 7 days</h3>';
const bars=el('div',null,'row');bars.style.cssText='align-items:end;height:110px;flex-wrap:nowrap';const vals=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return[d,sum(onDay(key(d)))]}),mx=Math.max(1,...vals.map(a=>a[1]));
bars.innerHTML=vals.map(([d,s])=>`<div style="flex:1"><div style="height:${s/mx*80}px;background:var(--red)"></div><small>${'SMTWTFS'[d.getDay()]}</small></div>`).join('');v.append(bars);
const subs={};log.forEach(x=>subs[x.subject]=(subs[x.subject]||0)+x.sec);v.append(el('div',Object.entries(subs).map(([k,s])=>`<div class="item"><span>${esc(k)}</span><span>${hm(s)}</span></div>`).join('')));
const Y=month.getFullYear(),M=month.getMonth(),top=el('div',null,'row'),cal=el('div',null,'cal');
top.append(btn('‹',()=>{month=new Date(Y,M-1,1);stats()}),el('h3',month.toLocaleDateString(undefined,{month:'long',year:'numeric'})),btn('›',()=>{month=new Date(Y,M+1,1);stats()}));
'MTWTFSS'.split('').forEach(d=>cal.append(el('small',d)));for(let i=(new Date(Y,M,1).getDay()+6)%7;i--;)cal.append(el('span'));
for(let d=1;d<=new Date(Y,M+1,0).getDate();d++){const k=key(new Date(Y,M,d)),s=sum(onDay(k)),b=btn(d,()=>{picked=k;stats()});if(s)b.style.background=s<=1800?'#f6b5ad':s<=3600?'#ee7d70':s<=7200?'#E44735':'#a82a1b',b.style.color=s<=3600?'#171717':'#fff';if(k==key(Date.now()))b.style.border='2px solid var(--fg)';cal.append(b)}
const p=onDay(picked);v.append(top,cal,el('p','<small>Deeper red means more focus: 30m, 1h, 2h, 2h+</small>'),el('p',`${picked}: ${hm(sum(p))}, ${p.length} sessions, longest ${hm(Math.max(0,...p.map(x=>x.sec)))}`),...p.map(row));
for(const[n,l]of[[1,'Share today'],[7,'Share this week']])v.append(btn(l,()=>card(n)))}
const row=x=>el('div',`<span>${esc(x.subject)}<br><small>${new Date(x.start).toLocaleString()} to ${new Date(x.end).toLocaleTimeString()}</small></span><span>${hm(x.sec)}${x.sec>x.planned?'<br><small>+'+hm(x.sec-x.planned)+' overtime</small>':''}</span>`,'item');
let filter='';
function activity(){const s=el('select');s.innerHTML='<option value="">All subjects</option>'+[...new Set(log.map(x=>x.subject))].map(k=>`<option ${k==filter?'selected':''}>${esc(k)}</option>`).join('');s.onchange=()=>{filter=s.value;activity()};
const list=log.filter(x=>!filter||x.subject==filter).sort((a,b)=>b.end-a.end).map(x=>{const r=row(x);r.append(btn('Delete',()=>{if(confirm('Delete this session?')){log=log.filter(y=>y!=x);save('toki_sessions',log);activity();draw()}}));return r});
views.activity.replaceChildren(s,...(list.length?list:[el('p','No sessions yet. Finish a focus timer to see it here.')]))}
/* files */
async function give(name,blob){try{if(native){const data=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result.split(',')[1]);f.readAsDataURL(blob)});const{uri}=await Capacitor.Plugins.Filesystem.writeFile({path:name,data,directory:'CACHE'});await Capacitor.Plugins.Share.share({url:uri})}else{const a=el('a');a.href=URL.createObjectURL(blob);a.download=name;a.click()}}catch(e){alert('Not saved or shared.')}}
function card(n){const c=el('canvas');c.width=1080;c.height=1920;const g=c.getContext('2d'),css=getComputedStyle(document.body),list=since(n-1),col=v=>css.getPropertyValue(v);
g.fillStyle=css.backgroundColor;g.fillRect(0,0,1080,1920);g.textAlign='center';const T=(s,y,z,v='--fg')=>{g.fillStyle=col(v);g.font=`300 ${z}px sans-serif`;g.fillText(s,540,y)};
T('TOKI',200,80,'--red');T(n==1?'Today':'Last 7 days',290,44,'--mut');T(hm(sum(list)),650,180);T('total focus time',740,44,'--mut');T(list.length+' sessions',920,60);T(streaks()[0]+' day streak',1020,60);T('Longest '+hm(Math.max(0,...list.map(x=>x.sec))),1120,60);
const subs={};list.forEach(x=>subs[x.subject]=(subs[x.subject]||0)+x.sec);Object.entries(subs).slice(0,5).forEach(([k,s],i)=>T(k+'  '+hm(s),1300+i*80,44));T('Make Time Yours.',1800,40,'--mut');
c.toBlob(b=>give(`toki-${n==1?'daily':'weekly'}-${key(Date.now())}.png`,b))}
/* music */
const tracks=[['Quiet morning',[220,262,330,392,175,220,262,330],.55],['Night desk',[147,175,220,294,131,165,196,262],.7],['Slow rain',[196,247,294,370,165,196,247,330],.9]];
let tr=0,step=0,next=0,timer,vol=.15,rep='all';
function stop(){clearInterval(timer);timer=null;music()}
function play(){ac=ac||new AudioContext();ac.resume();clearInterval(timer);next=ac.currentTime;timer=setInterval(()=>{while(next<ac.currentTime+2){const[,n,gap]=tracks[tr];if(step>=64){step=0;if(rep=='all')tr=(tr+1)%3;else if(rep=='off')return stop();music();continue}const f=n[step%8]*(step%16>7?2:1),t=next-ac.currentTime;tone(f,t,2.5,vol);tone(f*2,t,1.2,vol/5);next+=gap;step++}},300);music()}
function music(){const v=views.music,r=el('div',null,'row'),s=el('input');s.type='range';s.max=.3;s.step=.01;s.value=vol;s.oninput=()=>vol=+s.value;
const skip=d=>{tr=(tr+d+3)%3;step=0;timer?play():music()};
r.append(btn('Previous',()=>skip(-1)),btn(timer?'Pause':'Play',()=>timer?stop():play()),btn('Next',()=>skip(1)),btn('Repeat: '+rep,()=>{rep={all:'one',one:'off',off:'all'}[rep];music()}));
v.replaceChildren(el('h2',tracks[tr][0]),el('p','Generated piano-style tones'),r,el('p','Music volume'),s)}
/* themes */
const themes={'Follow phone':null,'Lo-Fi Night':['#221d35','#f3e9ff'],'Shinkai Twilight':['#14264a','#ffe9dd'],'Neo-Tokyo':['#0d0221','#d5f9ff'],'Meadow':['#e8f2d8','#203018'],'Midnight OLED':['#000000','#f4f4f4'],'Warm Paper':['#f3e8d2','#2d251b'],'Matcha Latte':['#dfe8cf','#25301f'],'Flip Clock':['#242424','#f1e6c8'],'Terminal':['#001204','#55ff77'],'Receipt':['#faf7ee','#222222'],'Custom':0};
let th=load('toki_theme',{name:'Follow phone',c:['#F7F3EA','#171717']});
function theme(){const c=th.name=='Custom'?th.c:themes[th.name],s=document.documentElement.style;['--bg','--fg'].forEach((k,i)=>c?s.setProperty(k,c[i]):s.removeProperty(k));save('toki_theme',th)}
const sel=el('select');sel.innerHTML=Object.keys(themes).map(k=>`<option>${k}</option>`).join('');sel.value=th.name;sel.onchange=()=>{th.name=sel.value;theme()};
const extra=el('div','<h3>Theme</h3>');extra.append(sel);['Custom background','Custom text'].forEach((t,i)=>{const l=el('label',t),p=el('input');p.type='color';p.value=th.c[i];p.oninput=()=>{th.c[i]=p.value;th.name=sel.value='Custom';theme()};l.append(p);extra.append(l)});
/* backup */
const file=el('input');file.type='file';file.accept='.json';
file.onchange=async()=>{try{const d=JSON.parse(await file.files[0].text());if(d.app!='TOKI'||d.version!=1||!Array.isArray(d.sessions)||!d.sessions.every(x=>x.sec>0&&x.start&&x.end&&typeof x.subject=='string'))throw 0;
if(!confirm(`Backup has ${d.sessions.length} sessions (${hm(sum(d.sessions))}). Import it?`))return;const replace=confirm('OK = replace current data. Cancel = merge.');
const all=replace?d.sessions:[...log,...d.sessions];save('toki_sessions',[...new Map(all.map(x=>[x.start+'-'+x.end,x])).values()]);
save('toki_notes',replace?d.notes||[]:[...notes,...(d.notes||[]).filter(n=>!notes.some(m=>m.at==n.at))]);if(replace){if(d.cfg)save('toki_cfg',d.cfg);if(d.theme)save('toki_theme',d.theme)}location.reload()}catch{alert('That file is not a valid TOKI backup. Nothing was changed.')}file.value=''};
extra.append(el('h3','Backup and restore'),btn('Export backup',()=>give(`toki-backup-${key(Date.now())}.json`,new Blob([JSON.stringify({app:'TOKI',version:1,sessions:log,notes,cfg:C,theme:th})],{type:'application/json'}))),el('p','Import backup'),file);
let ip;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ip=e});
if(!native)extra.append(btn('Install app',()=>ip?ip.prompt():alert('In Chrome, open the menu and tap Add to Home screen.')));
setBox.insertBefore(extra,setBox.querySelector('footer'));theme();music();show('focus');
