// The Bab game: one file for every lesson and every language. Each lesson page sets window.BAB (made by engine/page.py) before loading it.
{
const $=i=>document.getElementById(i);
const esc=s=>String(s).replace(/[&<>"']/g,m=>'&#'+m.charCodeAt()+';');
const B=window.BAB,WORDS=B.words,ALL=[...B.words,...B.review],G=B.kit;
const SPR={'fizo-idle':0,'fizo-wave':1,'fizo-talk':2,'fizo-happy':3,'fizo-blink':4,'wimzo-idle':5,'wimzo-wave':6,'wimzo-talk':7,'wimzo-happy':8,'wimzo-blink':9,'tamzo-stand':10,'tamzo-walk':11,'tamzo-jump':12,'tamzo-blink':13,'ronzo-idle':14,'ronzo-wave':15,'ronzo-happy':16,'klakzo-idle':17,'klakzo-wave':18,'klakzo-happy':19,'mizo-idle':20,'mizo-wave':21,'mizo-happy':22};
// the text of the game in each learning direction. T.darija is read by someone who speaks the other language, T.other by someone who speaks Darija.
const fill=(s,o)=>s.replace(/\{(\w+)\}/g,(m,k)=>k in o?o[k]:m),iso=s=>`\u2066${s}\u2069`,bare=s=>s.replace(/[?؟]/g,'');
const T={darija:{...B.text.other,me:'wimzo',you:'fizo',scene:B.scenes.other},other:{...B.text.darija,me:'fizo',you:'wimzo',ar:1,scene:B.scenes.darija}};
{const d=T.darija,a=T.other;for(const t of[d,a]){const L=t.lamps,Q=t.teas,A=t.ask,Y=t.type,N=t.near,H=t.starts,dar=t===a;
 t.lamps=n=>fill(L,{n});t.teas=n=>dar?fill(Q,{n:'\u2066'+n}).replace('/ 3','/ 3\u2069'):fill(Q,{n});t.ask=w=>fill(A,{w:dar?bare(w.ar):w.text});t.type=w=>fill(Y,{w:dar?bare(w.ar):w.text});t.near=w=>fill(N,{w:dar?w.text:`${w.ar} (${w.lat})`});t.starts=s=>fill(H,{s})}}
const W=470,DOOR=235,JUMP=72;
// rounds: 0, 2 and 4 = collect three glasses and take them to the friend; 1 and 3 = catch Tamzo
// a glass is [place, height]: 14 = walk into it, 50 = jump, 62 = jump from the flying carpet. Written for a friend on the right, turned round for the left.
const TEAS={0:[[205,50],[285,14],[340,62]],2:[[205,50],[285,14],[340,62]],4:[[60,14],[395,50],[140,62]]},FRIEND={0:415,2:415,4:300};
// a lesson can have more than five words: every game asks five of them, and the next game takes the others first
let five=WORDS.slice(0,5),bag=[];
function deal(){if(WORDS.length<=5)return;if(bag.length<5)bag=[...bag,...shuffle(WORDS.filter(w=>!bag.includes(w)))];five=bag.splice(0,5)}
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const cv=$('cv'),c=cv.getContext('2d'),img={};let vw=140,ready=0;
for(const n of['street','door-closed','door-open','sprites']){img[n]=new Image();img[n].onload=()=>{ready++};img[n].src=G+n+(n!=='sprites'&&B.art||'')+'.png'}
const SFX=new Set(['jump','tea','knock','door','goat','lamp','try']),snd={};function play(id){try{const a=snd[id]||(snd[id]=new Audio((SFX.has(id)?G+'sounds/':'audio/')+id+'.mp3'));stopVideo();a.currentTime=0;a.play().catch(()=>{})}catch{}}
// game sounds are saved at the right loudness, because phones ignore volume set by a page
// The video comes from YouTube once its id is here (the part after v= or youtu.be/). Until then the page plays its own copy.
const YT=B.youtube||'';let ytOn=false;
function ytCard(){ytOn=false;$('ytbox').innerHTML=`<button id="yt" style="background-image:url(poster.jpg)" aria-label="${esc(B.page.watch)}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11.500" fill="#b4235f"/><path d="M9.500 7v10l8-5z" fill="#fff"/></svg></button>`;
 $('yt').onclick=()=>{ytOn=true;mus.pause();$('ytbox').innerHTML=`<iframe title="${esc(B.title)}" src="https://www.youtube-nocookie.com/embed/${YT}?autoplay=1&playsinline=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`}}
function stopVideo(){$('vid').pause();if(ytOn)ytCard()}
if(YT){$('vid').hidden=true;$('vid').removeAttribute('src');$('ytbox').hidden=false;ytCard()}
const mus=new Audio(G+'sounds/music.mp3'),steps=new Audio(G+'sounds/steps.mp3');mus.loop=steps.loop=true;mus.preload='none';
function music(){const on=$('mus').getAttribute('aria-pressed')==='true'&&S.mode&&!document.hidden&&$('vid').paused&&!ytOn;on?mus.play().catch(()=>{}):mus.pause()}
let stepping=false;function feet(on){if(on===stepping)return;stepping=on;on?steps.play().catch(()=>{}):steps.pause()}
const later=(id,ms)=>setTimeout(()=>play(id),ms);
let S={mode:null,at:0,phase:'start'},p={x:DOOR,y:0,vy:0,dir:1},keys={},tea=[],rug=null,goat={x:300,y:45,wall:1},friend={x:415,to:415},goal=null,cam=null,open=0,face=null,faceT=0,party=0,typed=[],bits=[];
const here=()=>S.phase==='walk',got=()=>tea.filter(g=>g.got).length,teaRound=()=>S.at%2===0&&S.at<5,ready3=()=>teaRound()&&got()===3;
const store={get(){try{return JSON.parse(localStorage.getItem(B.key))||{}}catch{return{}}},set(o){try{localStorage.setItem(B.key,JSON.stringify({...store.get(),...o}))}catch{}}};
const L=s=>T[S.mode].ar?`<span lang="ar">${esc(s)}</span>`:esc(s);
const ansId=w=>S.mode==='darija'?w.id:B.lang+'-'+w.id;
const ans=w=>S.mode==='darija'?`<span lang="ar">${w.ar}</span><small>${w.lat}</small>`:`<span>${esc(w.text)}</span>`;
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const panel=h=>{$('panel').innerHTML=h;$('panel').dir=S.mode==='other'?'rtl':'ltr'};
const ico=d=>`<svg width="38" height="38" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;

function start(){S={mode:null,at:0,phase:'start'};p={x:DOOR,y:0,vy:0,dir:1};open=0;party=0;tea=[];$('panel').dir='ltr';keys={};
 const done=store.get().done||{};
 panel(`<h3>${esc(B.page.choose)}</h3><div class="two">
 <button class="pick" id="goD">${esc(B.page.iSpeak)}${done.darija?' ✓':''}<br>${esc(B.page.playIn)}</button>
 <button class="pick" id="goE" lang="ar">${esc(B.pageDarija.iSpeak)}${done.other?' ✓':''}<br>${esc(B.nameInDarija)}</button></div>`);
 $('goD').onclick=()=>begin('darija');$('goE').onclick=()=>begin('other')}
function begin(m){stopVideo();deal();S={mode:m,at:0,phase:'walk'};music();p={x:DOOR,y:0,vy:0,dir:1};cam=null;open=0;party=0;typed=[];friend={x:FRIEND[0],to:FRIEND[0]};goat={x:300,y:45,wall:1};round();walk()}
// set up the next errand on the far side of the street, so the way there keeps changing
function round(){tea=[];rug=null;goal=null;const n=S.at;if(n>4)return;
 if(teaRound()){const flip=n>0&&(n===4?p.x<DOOR:p.x>DOOR),m=x=>flip?W-x:x;tea=TEAS[n].map(([x,h])=>({x:m(x),h}));const c=tea.find(g=>g.h>60);rug={x0:c.x,x:c.x,top:12};friend.to=m(FRIEND[n]);if(n===2||n===4)goat={x:goat.x,y:0,off:1}}
 else{const d=p.x>DOOR?-1:1;goat={x:Math.max(30,Math.min(W-30,p.x+d*52)),y:45,vy:0,vx:0,dir:d,hops:n===1?2:3,t:0,air:1};setTimeout(()=>play('goat'),500)}}
const glassSvg=on=>`<svg class="${on?'on':''}" viewBox="0 0 9 12" shape-rendering="crispEdges" aria-hidden="true"><path fill="#1b1433" d="M0 0h9v12H0z"/><path class="g" fill="#fff6e0" d="M1 1h7v10H1z"/><path class="t" fill="#d98a1e" d="M1 4h7v6H1z"/><path class="t" fill="#2fa85a" d="M4 2h2v3H4z"/></svg>`;
function goalText(){const t=T[S.mode];return S.at>4?L(t.go):!teaRound()?L(t.grab):ready3()?L(t.give):glassSvg(1)+L(t.get)}
function tell(){const h=$('goal');if(h&&h.dataset.k!==S.at+':'+ready3()){h.dataset.k=S.at+':'+ready3();h.innerHTML=goalText()}}
function walk(){S.phase='walk';keys={};const t=T[S.mode];
 panel(`<h3 id="goal"></h3>${t.how&&S.at===0?`<p>${t.how}</p>`:''}<div class="walk" dir="ltr">
 <button id="kL" aria-label="${t.left}">${ico('M15 4v16L5 12z')}</button><button class="jump" id="kU" aria-label="${t.jump}">${ico('M4 15h16L12 5z')}</button><button class="go" id="kR" aria-label="${t.right}">${ico('M9 4v16l10-8z')}</button></div>`);
 for(const[i,k]of[['kL','l'],['kR','r']]){const b=$(i),on=e=>{e.preventDefault();goal=null;keys[k]=1;try{b.setPointerCapture(e.pointerId)}catch{}},off=()=>{keys[k]=0};
  b.onpointerdown=on;b.onpointerup=b.onpointercancel=b.onlostpointercapture=off;b.oncontextmenu=e=>e.preventDefault();b.onclick=e=>{if(e.detail===0){keys[k]=1;setTimeout(off,450)}}}
 $('kU').onpointerdown=e=>{e.preventDefault();jump()};$('kU').onclick=e=>{if(e.detail===0)jump()};tell()}
const stands=()=>p.vy===0&&(p.y===0||p.on);
function jump(){if(here()&&stands()){p.vy=JUMP;p.on=false;play('jump')}}
// what the friend says in the speech bubble while asking: the word before the answer in a conversation, such as "how are you?" before "fine"
const friendWord=()=>{const id=B.friendSays[S.at];return id?ALL.find(w=>w.id===id):null};
function ask(){S.phase='ask';keys={};const t=T[S.mode],w=five[S.at];
 const fw=friendWord();if(fw)play(ansId(fw));
 const o=shuffle([w,...shuffle(ALL.filter(x=>x!==w)).slice(0,2)]);
 panel(`<p>${L(t.scene[S.at])}</p><h3>${L(t.ask(w))}</h3><div class="opts" dir="ltr">${o.map(x=>`<button data-w="${x.id}">${ans(x)}</button>`).join('')}</div><div id="say" role="status"></div>`);
 let done=false;
 for(const b of $('panel').querySelectorAll('.opts button'))b.onclick=()=>{if(done)return;const x=ALL.find(q=>q.id===b.dataset.w);play(ansId(x));
  if(x===w){done=true;b.className='yes';$('say').innerHTML=L(t.yes);face='happy';faceT=1.6;later('lamp',750);burst();S.at++;S.phase='yes';
   setTimeout(()=>{if(S.phase==='yes'){round();walk()}},1700)}
  else{b.className='no';later('try',800);$('say').innerHTML=L(t.no)}}}
const norm=s=>s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u0652\u0670\u0640]/g,'').replace(/[?!.,;:'’"“”«»؟،]/g,'').replace(/\s+/g,' ').trim();
function dist(a,b){const d=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let q=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const r=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,q+(a[i-1]!==b[j-1]));q=r}}return d[b.length]}
function judge(v,w){v=norm(v);if(!v)return 0;const list=S.mode==='darija'?w.acceptDarija:w.accept;const f=S.mode==='darija'?v.replace(/ /g,''):v;
 if(list.includes(f))return 2;if(ALL.some(o=>o!==w&&(S.mode==='darija'?o.acceptDarija:o.accept).includes(f)))return 0;
 return list.some(k=>k.length>=5&&dist(f,k)<=1)?1:0}
let q=[];
function door(){S.phase='type';play('knock');keys={};q=shuffle(five).slice(0,2);typed=[];write()}
function write(msg){const t=T[S.mode],w=q[typed.length];let hints=0;
 panel(`<h3>${L(t.type(w))}</h3>${t.typeHelp?`<p>${t.typeHelp}</p>`:''}<form class="row" id="f"><input id="ans" dir="auto" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="${esc(t.type(w))}"><button class="main">${L(t.open)}</button><button type="button" class="soft" id="hint">${L(t.hint)}</button></form><div id="say" role="status">${msg?L(msg):''}</div>`);
 $('hint').onclick=()=>{hints++;const a=bare(S.mode==='darija'?w.lat:w.text);const h=a.slice(0,Math.min(a.length,hints*2));$('say').textContent=t.starts(h);if(hints>1)play(ansId(w));$('ans').focus()};
 $('f').onsubmit=e=>{e.preventDefault();const r=judge($('ans').value,w);if(!r){$('say').innerHTML=L(t.again);return}
  play(ansId(w));typed.push(w);face='happy';faceT=1.2;
  if(typed.length===2)win(r===1?t.near(w):'');else write(r===1?t.near(w):t.one)}}
function win(note){S.phase='win';later('door',500);const t=T[S.mode];party=.001;const d=store.get().done||{};store.set({done:{...d,[S.mode]:1}});
 panel(`<h3>${L(t.win)}</h3><p>${note?L(note)+'<br>':''}${L(t.tea)}</p><div class="row"><button class="main" id="re">${L(t.replay)}</button><button class="soft" id="sw">${S.mode==='darija'?esc(t.swap):L(t.swap)}</button></div>`);
 $('re').onclick=()=>begin(S.mode);$('sw').onclick=()=>begin(S.mode==='darija'?'other':'darija')}
function burst(x=p.x,y=30){if(calm.matches)return;for(let k=0;k<14;k++)bits.push({x,y,a:k*.45,t:0})}

function spr(n,x,foot,flip){const i=SPR[n];x=Math.round(x);foot=Math.round(foot);c.save();c.translate(x,foot);if(flip)c.scale(-1,1);c.drawImage(img.sprites,i*40,0,40,42,-20,-40,40,42);c.restore()}
function box(x,y,w,h,k){c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),w,h)}
function glass(x,y){box(x-4,y-6,9,12,'#1b1433');box(x-3,y-5,7,10,'#fff6e0');box(x-3,y-2,7,6,'#d98a1e');box(x,y-4,2,3,'#2fa85a')}
// a glass to collect: light around it, steam and turning sparks
function shiny(g,i){const y=77-g.h+(calm.matches?0:Math.round(Math.sin(clock*4+i*2)*1.5)),k=calm.matches?1:Math.floor(clock*4+i)%3;
 c.globalAlpha=.35;box(g.x-7-k,y-6,15+2*k,12,'#ffd84a');box(g.x-4,y-9-k,9,18+2*k,'#ffd84a');c.globalAlpha=1;box(g.x-5,y-7,11,14,'#ffd84a');glass(g.x,y);
 for(let q=0;q<4;q++){const a=(calm.matches?0:clock*1.6)+q*1.57;box(g.x+Math.cos(a)*12,y+Math.sin(a)*11,2,2,'#fff')}}
function carpet(x,top){const y=77-top;x=Math.round(x);box(x-15,y,30,1,'#1b1433');box(x-15,y+1,30,3,'#e4412f');box(x-15,y+4,30,1,'#1b1433');for(let i=0;i<5;i++)box(x-13+i*6,y+2,2,1,'#ffd66b');for(let i=0;i<4;i++){box(x-17,y+i,2,1,i%2?'#fff1d8':'#1b1433');box(x+15,y+i,2,1,i%2?'#fff1d8':'#1b1433')}}
function lampAt(x,y){box(x-3,y-4,7,8,'#1b1433');box(x-2,y-3,5,6,'#ffd84a');box(x-1,y-2,3,3,'#fff6c7')}
function chevron(x,y){const o=calm.matches?0:Math.abs(Math.sin(clock*5))*3|0;for(let i=0;i<5;i++)box(x-5+i,y-o+i,11-2*i,1,'#1b1433');for(let i=0;i<4;i++)box(x-3+i,y-o+i,7-2*i,1,'#ffd84a')}
// a sign at the edge of the picture that points to something out of sight
const SY=19;let signs={};
function sign(side,kind){const o=calm.matches?0:Math.abs(Math.sin(clock*4))*2|0,x=side<0?2+o:vw-24-o,y=SY;box(x,y,22,20,'#1b1433');box(x+1,y+1,20,18,'#ffd84a');
 for(let i=0;i<5;i++)side<0?box(x+2+i,y+9-i,1,1+2*i,'#1b1433'):box(x+19-i,y+9-i,1,1+2*i,'#1b1433');const gx=side<0?x+14:x+8;
 if(kind==='tea')glass(gx,y+10);else if(kind==='door'){box(gx-4,y+4,9,12,'#1b1433');box(gx-3,y+5,7,11,'#2257b0');box(gx+1,y+10,1,2,'#ffd84a')}
 else{const i=SPR[kind+(kind==='tamzo'?'-stand':'-idle')];c.drawImage(img.sprites,i*40+(kind==='tamzo'?4:12),kind==='tamzo'?12:kind==='fizo'?8:9,12,14,gx-6,y+3,12,14)}}
let last=0,clock=0;
function tick(now){const dt=Math.min(.05,(now-last)/1000||0);last=now;clock+=dt;step(dt);if(ready===4)draw();requestAnimationFrame(tick)}
// Tamzo runs away, and jumps over you a few times before you can catch the goat
function chase(dt){const g=goat;if(g.off)return;g.t+=dt;
 if(g.air){g.x+=(g.vx||0)*dt;g.y+=g.vy*dt;g.vy-=170*dt;if(g.y<=0){g.y=0;g.air=0;g.vx=0;burst(g.x,74)}}
 else{const d=g.x-p.x;if(Math.abs(d)<60){g.dir=Math.sign(d)||1;const sp=g.t>30?22:g.t>18?38:S.at===1?46:52;g.run=1;g.x+=g.dir*sp*dt}else g.run=0;
  if(Math.abs(g.x-p.x)<13&&p.y<22){if(g.hops-->0){const to=g.x>p.x?-1:1,room=to<0?p.x-22:W-22-p.x;g.dir=to;g.air=1;g.vy=88;g.vx=to*Math.max(26,Math.min(64,room+8));play('goat')}
   else{p.y=0;p.vy=0;p.on=false;p.dir=g.x>=p.x?1:-1;if(p.x+p.dir*26>W-14||p.x+p.dir*26<14)p.x-=p.dir*20;g.x=p.x+p.dir*26;g.run=0;g.held=1;play('goat');ask()}}}
 g.x=Math.max(16,Math.min(W-16,g.x))}
function step(dt){
 const px=p.x;
 if(rug){const o=rug.x;rug.x=rug.x0+(calm.matches?0:Math.sin(clock*.9)*11);if(p.on)p.x+=rug.x-o}
 if(here()){let v=(keys.r?1:0)-(keys.l?1:0);
  if(v)goal=null;else if(goal){goal.t+=dt;const g=goal.tea,tx=g?g.x:goal.x,d=tx-p.x;if((g&&g.got)||goal.t>9||(!g&&Math.abs(d)<2))goal=null;else{if(Math.abs(d)>2)v=Math.sign(d);if(g&&g.h>20&&Math.abs(d)<7)jump()}}
  if(v){p.dir=v;p.x+=v*60*dt}p.x=Math.max(12,Math.min(p.x,W-12));p.mv=!!v;
  for(const g of tea)if(!g.got&&Math.abs(g.x-p.x)<11&&g.h>p.y+4&&g.h<p.y+44){g.got=1;play('tea');burst(g.x,77-g.h);face='happy';faceT=.5}
  tell();
  if(p.y===0&&ready3()&&Math.abs(friend.x-friend.to)<1&&Math.abs(p.x-friend.x)<27){p.dir=friend.x>=p.x?1:-1;p.x=Math.max(12,Math.min(W-12,friend.x-p.dir*26));play('tea');ask()}
  else if(S.at===5&&p.y===0&&Math.abs(p.x-DOOR)<7)door();
  else if(!teaRound()&&S.at<5)chase(dt)}
 else p.mv=false;
 const was=p.y;if(p.on&&rug&&Math.abs(p.x-rug.x)>18||p.on&&!rug)p.on=false;
 if(!p.on&&(p.vy||p.y>0)){p.y+=p.vy*dt;p.vy-=170*dt;if(rug&&p.vy<0&&was>=rug.top&&p.y<=rug.top&&Math.abs(p.x-rug.x)<=18){p.y=rug.top;p.vy=0;p.on=true}else if(p.y<=0){p.y=0;p.vy=0}}
 {const d=friend.to-friend.x;friend.run=Math.abs(d)>1?Math.sign(d):0;if(friend.run)friend.x+=friend.run*Math.min(Math.abs(d),110*dt)}
 feet(p.mv&&p.y===0&&!document.hidden);
 if(S.phase==='win'){party+=dt;open=Math.min(1,open+dt*1.6)}
 if(faceT>0)faceT-=dt;else face=null;
 bits=bits.filter(b=>(b.t+=dt)<.7)}
// a guest of the lesson comes for the last tea
const guest=()=>B.guest&&(S.phase==='ask'&&S.at===4||S.phase==='yes'&&S.at===5);
function draw(){
 const end=S.phase==='win'||S.phase==='type',me=S.mode?T[S.mode].me:'wimzo',you=S.mode?T[S.mode].you:'fizo';
 {const want=Math.max(0,Math.min(W-vw,end||!S.mode?DOOR-vw/2:S.phase==='ask'?p.x+(friend.x>p.x?1:-1)*(guest()?25:13)-vw/2:p.x-vw*(p.dir>0?.4:.6)));cam=cam===null||calm.matches?want:cam+(want-cam)*.09}
 const X=Math.round(cam);c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=false;c.clearRect(0,0,vw,81);c.translate(-X,0);
 c.drawImage(img.street,0,0);c.drawImage(img['door-closed'],DOOR-38,0);
 if(open>0){const h=Math.round(17*open);c.drawImage(img['door-open'],38-h,30,2*h,41,DOOR-h,30,2*h,41)}
 for(let i=0;i<Math.min(5,S.at);i++){const x=DOOR-38+13+i*11;box(x+1,11,5,6,'#ffd84a');box(x+2,12,3,3,'#fff6c7')}
 const mv=!calm.matches,bob=mv?Math.abs(Math.sin(clock*3)):0,blink=clock%3.6<.14,hop=q=>q&&mv?Math.abs(Math.sin(clock*13))*2:0,asking=S.phase==='ask'||S.phase==='yes';
 if(!S.mode){spr('fizo-'+(clock%.8<.4?'wave':'happy'),DOOR+24,77-bob*2,true);spr('wimzo-'+(clock%.8<.4?'happy':'wave'),DOOR-24,77-bob*2);spr(blink?'tamzo-blink':'tamzo-stand',DOOR+62,32,false);$('hud').hidden=$('bub').hidden=true;return}
 if(rug)carpet(rug.x,rug.top+(mv&&!p.on?Math.sin(clock*3)*.8:0));
 if(S.phase==='win'){const h=mv?bob*4:0;spr(you+'-happy',DOOR+30,77-h,true);spr(clock%.5<.25?'tamzo-jump':'tamzo-stand',DOOR-52,78-h,true)}
 else{const talk=S.phase==='ask'&&teaRound(),n=friend.run?'-idle':talk?(friendWord()?(clock%.4<.2?'-talk':'-idle'):clock%.6<.3?'-wave':'-happy'):blink?'-blink':here()&&teaRound()&&clock%2<.9?'-wave':'-idle';
  if(guest())spr(B.guest+(clock%.8<.4?'-wave':'-happy'),friend.x+(friend.x>p.x?25:-25),77-(mv?bob:0),friend.x>p.x);
  spr(you+n,friend.x,77-hop(friend.run)-(talk?bob*2:0),friend.run?friend.run<0:friend.x>p.x);
  if(!goat.off||Math.abs(goat.x-cam-vw/2)<vw){const g=goat,right=g.held?g.x<p.x:g.dir>0;spr('tamzo-'+(g.air?'jump':g.run?(clock%.24<.12?'walk':'jump'):blink?'blink':'stand'),g.x,78-g.y-hop(g.run&&!g.air),g.wall||g.off?false:right);
   if(!teaRound()&&S.at<5&&!g.off&&!g.wall)lampAt(g.x+(right?9:-9),78-g.y-30-hop(g.run))}}
 tea.forEach((g,i)=>{if(!g.got&&here())shiny(g,i)});
 spr(me+'-'+(S.phase==='win'?(clock%.6<.3?'wave':'happy'):face||(S.phase==='ask'?'talk':blink?'blink':'idle')),p.x,77-p.y-hop(p.mv&&p.y===0)-(S.phase==='win'&&mv?bob*4:0),p.dir<0);
 // show where to go: an arrow over what is in sight, a sign at the edge for the rest
 if(here()){const all=S.at>4?[[DOOR,22,'door']]:!teaRound()?[[goat.x,78-goat.y-46,'tamzo']]:ready3()?[[friend.x,24,you]]:tea.filter(g=>!g.got).map(g=>[g.x,77-g.h-17,'tea']);let l=0,q=0;signs={};
  const far=(a,b)=>!a||Math.abs(b-p.x)<Math.abs(a-p.x)?b:a;for(const[x,y,k]of all){if(x<X){l=k;signs.l=far(signs.l,x)}else if(x>X+vw){q=k;signs.r=far(signs.r,x)}else chevron(Math.round(x),Math.max(2,y|0))}
  c.translate(X,0);if(l)sign(-1,l);if(q)sign(1,q);c.translate(-X,0)}
 for(const b of bits){const r=b.t*26;box(b.x+Math.cos(b.a)*r,b.y+Math.sin(b.a)*r,2,2,['#ffd84a','#fff','#ff6fa3'][b.a*10%3|0])}
 if(S.phase==='win'&&mv)for(let i=0;i<60;i++){const s=(i*37%100)/100,y=((party*(18+s*22)+i*13)%95)-10;box(X+(i*53%vw)+Math.sin(clock*2+i)*3,y,2,2,['#e4412f','#ffd84a','#23a99b','#ff6fa3','#fff'][i%5])}
 // speech bubble: how many glasses the friend still wants, or the question
 const b=$('bub'),need=here()&&teaRound()&&!ready3()&&!friend.run,fw=S.phase==='ask'?friendWord():null,say=fw?(S.mode==='darija'?fw.ar:fw.text):need?got()+' / 3':'',vis=say&&friend.x>X+8&&friend.x<X+vw-8;b.hidden=!vis;
 if(vis){const h=need?glassSvg(1)+say:esc(say);if(b.dataset.h!==h){b.dataset.h=h;b.innerHTML=h;b.dir=need||S.mode!=='darija'?'ltr':'rtl';b.lang=!need&&S.mode==='darija'?'ar':'en'}const k=cv.clientHeight/81;b.style.left=Math.max(60,Math.min(cv.clientWidth-60,(friend.x-cam)*k))+'px';b.style.top=35*k+'px'}
 hud()}
let hudK='';
function hud(){const t=T[S.mode],n=Math.min(5,S.at),g=got(),show=here()&&teaRound(),k=[S.mode,n,g,show].join();if(k===hudK&&!$('hud').hidden)return;hudK=k;$('hud').hidden=false;const l=$('lampN'),q=$('teaN');l.hidden=false;q.hidden=!show;
 if(l.dataset.n!==''+n){l.dataset.n=n;l.innerHTML=[0,1,2,3,4].map(i=>`<i class="${i<n?'on':''}"></i>`).join('')}l.setAttribute('aria-label',t.lamps(n));
 q.innerHTML=[0,1,2].map(i=>glassSvg(i<g)).join('');q.setAttribute('aria-label',t.teas(g))}
// tap the street to walk there, tap a glass to go and get it, tap above your head to jump
$('stage').addEventListener('pointerdown',e=>{if(!here()||e.target.closest('button'))return;const r=cv.getBoundingClientRect(),k=81/r.height,x=(e.clientX-r.left)*k+cam,h=77-(e.clientY-r.top)*k;
 {const sx=(e.clientX-r.left)*k,sy=77-h,to=sy>SY-3&&sy<SY+23?(sx<27?signs.l:sx>vw-27?signs.r:0):0;if(to){const g=tea.find(g=>!g.got&&Math.abs(g.x-to)<1);goal=g?{tea:g,t:0}:{x:to,t:0};return}}
 const g=tea.filter(g=>!g.got&&Math.abs(g.x-x)<14&&Math.abs(g.h-h)<16).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];if(g)goal={tea:g,t:0};else if(Math.abs(x-p.x)<12){goal=null;jump()}else goal={x:Math.max(12,Math.min(W-12,x)),t:0}});
function size(){const r=$('stage').getBoundingClientRect();vw=Math.min(470,Math.max(70,Math.round(81*r.width/r.height)));cv.width=vw;cv.height=81}
const ro=new ResizeObserver(size);ro.observe($('stage'));
addEventListener('keydown',e=>{if(S.phase!=='walk'||/INPUT|VIDEO/.test(e.target.tagName))return;if(e.key==='ArrowRight')keys.r=1;else if(e.key==='ArrowLeft')keys.l=1;else if(e.key==='ArrowUp')jump();else return;e.preventDefault()});
addEventListener('keyup',e=>{if(e.key==='ArrowRight')keys.r=0;if(e.key==='ArrowLeft')keys.l=0});addEventListener('blur',()=>keys={});
if(store.get().music===0)$('mus').setAttribute('aria-pressed','false');
$('mus').onclick=()=>{const on=$('mus').getAttribute('aria-pressed')!=='true';$('mus').setAttribute('aria-pressed',on);store.set({music:on?1:0});if(on&&S.mode)stopVideo();music()};
for(const e of['play','pause','ended'])$('vid').addEventListener(e,music);document.addEventListener('visibilitychange',()=>{music();if(document.hidden)feet(false)});
const sp='<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 9v6h4l6 5V4L8 9zM16.500 8a5 5 0 0 1 0 8z"/></svg>';
const hear=w=>esc(fill(B.page.hear,{w}));
$('list').innerHTML=WORDS.map(w=>`<li><button data-s="${B.lang}-${w.id}" aria-label="${hear(w.text)}">${sp}<span>${esc(w.text)}</span></button><button data-s="${w.id}" dir="rtl" aria-label="${hear(w.lat)}">${sp}<span><span lang="ar">${w.ar}</span><small dir="ltr">${w.lat}</small></span></button></li>`).join('');
$('list').onclick=e=>{const b=e.target.closest('button');if(b)play(b.dataset.s)};
window.__bab={get s(){return{w:five.map(w=>w.id),phase:S.phase,at:S.at,x:p.x,y:p.y,q:q.map(w=>w.id),n:typed.length,tea:tea.map(g=>({...g})),friend:friend.x,goat:goat.x,cam,vw}}};
start();requestAnimationFrame(tick);
}
