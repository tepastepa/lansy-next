const $=s=>document.querySelector(s),mac=$('#mac'),screen_=$('#screen'),stage=$('#stage'),say=$('#say'),card=$('#card'),win=$('#win'),orb=$('#orb'),hand=$('#hand'),dock=$('#dock'),corner=$('#corner')
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,still=new URLSearchParams(location.search)
const face=n=>`<img src="cam/${n}.jpg" alt="">`
const OK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5"/></svg>'

/* Персонаж */
const pic=$('#face');pic.setAttribute('viewBox',CHAR.box.split?.(',').join(' ')??CHAR.box);pic.innerHTML=CHAR.idle
let thinking=0
setInterval(()=>{if(thinking&&!calm)pic.innerHTML=CHAR.think[thinking++%CHAR.think.length]},110)
const think=on=>{if(on===!!thinking)return;thinking=on?1:0;if(!on)pic.innerHTML=CHAR.idle}

/* Крышка: кадры объёмной модели и положение экрана в каждом */
const cv=$('#lid'),cx=cv.getContext('2d'),LAST=PINS.length-1
const load=i=>new Promise(r=>{const m=new Image();m.onload=()=>r(m);m.onerror=()=>r(null);m.src=`lap/${String(i).padStart(2,'0')}.webp`})
const draw=m=>{cv.width=m.naturalWidth;cv.height=m.naturalHeight;cx.drawImage(m,0,0)}
function pin(i){const k=mac.offsetWidth/1520,p=PINS[i],s=screen_
 if(i===LAST){s.style.cssText='';return}
 if(!p){s.style.visibility='hidden';return}
 const m=new DOMMatrix().scale(k,k,1).translate(-200,0).multiply(new DOMMatrix(p)).scale(1200/s.offsetWidth,776/(743.4*k),1)
 s.style.cssText=`left:0;top:0;visibility:visible;filter:brightness(${Math.min(1,i/LAST*1.1)});transform:${m}`}
async function open(){
 if(calm||still.has('act')){draw(await load(LAST));return}
 screen_.style.visibility='hidden'
 const shut=await load(0);if(shut)draw(shut);
 const all=await Promise.all(PINS.map((_,i)=>load(i)));if(all.some(m=>!m)){draw(all[LAST]);pin(LAST);return}
 const ease=x=>x<.5?4*x*x*x:1-(-2*x+2)**3/2
 await new Promise(done=>{let t0=0,was=-1;const f=now=>{t0||=now;const x=Math.min(1,(now-t0-250)/1500),i=x<=0?0:Math.round(ease(x)*LAST);if(i!==was){was=i;draw(all[i]);pin(i)}x<1?requestAnimationFrame(f):done()};requestAnimationFrame(f)})}

/* Часы сцены идут, только пока её видно */
let clock=0,run=0,seen=true,due=[],bar=null
let prev=performance.now()
requestAnimationFrame(function f(now){const dt=Math.min(100,now-prev);prev=now
 if(seen&&!document.hidden){clock+=dt;const go=due.filter(d=>d.at<=clock);due=due.filter(d=>d.at>clock);go.forEach(d=>d.run===run&&d.go())
  if(bar)bar.el.style.setProperty('--p',Math.min(1,(clock-bar.from)/bar.len))}
 requestAnimationFrame(f)})
const wait=ms=>new Promise(go=>due.push({at:clock+ms,go,run}))
new IntersectionObserver(([e])=>{seen=e.isIntersecting;document.querySelectorAll('.cam video').forEach(v=>seen?v.play().catch(()=>{}):v.pause())},{threshold:.05}).observe(mac)

async function speak(who,text){
 document.querySelectorAll('.cam').forEach((c,i)=>c.classList.toggle('on',i===who))
 say.innerHTML='<span>'+text.replace(/\*(.+?)\*/g,(_,x)=>'<mark>'+x+'</mark>').split(/(<mark>.*?<\/mark>)/).map(p=>{const m=p.startsWith('<mark>'),w=(m?p.slice(6,-7):p).split(/(\s+)/).map(x=>x.trim()?`<i>${x}</i>`:x).join('');return m?`<mark>${w}</mark>`:w}).join('')+'</span>'
 for(const w of say.querySelectorAll('i')){w.classList.add('in');await wait(130+w.textContent.length*14)
  const m=w.parentElement;if(m.tagName==='MARK'&&w===m.lastElementChild){m.classList.add('hit');orb.classList.remove('hear');void orb.offsetWidth;orb.classList.add('hear');think(true)}}
 await wait(250)}
async function press(el){const a=el.getBoundingClientRect(),o=corner.getBoundingClientRect(),x=a.left-o.left+a.width*.6,y=a.top-o.top+a.height*.55
 hand.style.transition='none';hand.style.transform=`translate(${x-70}px,${y+90}px)`;void hand.getBoundingClientRect();hand.style.transition='';hand.classList.add('in');hand.style.transform=`translate(${x}px,${y}px)`
 await wait(760);hand.classList.add('tap');el.classList.add('press');await wait(160);hand.classList.remove('tap');el.classList.remove('press');await wait(120);hand.classList.remove('in')}
function show(cls,html){const old=[...stage.children];old.forEach(x=>{x.classList.add('out');setTimeout(()=>x.remove(),300)});const d=document.createElement('div');d.className='act '+cls;d.innerHTML=html;stage.append(d);void d.offsetWidth;return d}
async function type(el,ms=45){el.classList.add('type');el.innerHTML=el.textContent.split(/(\s+)/).map(x=>x.trim()?`<i>${x}</i>`:x).join('');for(const w of el.querySelectorAll('i')){w.classList.add('in');await wait(ms*2)}}
const openWin=()=>{card.classList.remove('in');mac.classList.add('open')}

/* Шесть сцен. Фраза, затем дело. */
const ICON={calc:'<svg viewBox="0 0 26 26" fill="none"><rect x="3" y="1" width="20" height="24" rx="6" fill="#1f1f21"/><rect x="7" y="5" width="12" height="5" rx="1.5" fill="#98f048"/><g fill="#fff"><circle cx="8.5" cy="14.5" r="1.6"/><circle cx="13" cy="14.5" r="1.6"/><circle cx="17.5" cy="14.5" r="1.6"/><circle cx="8.5" cy="19.5" r="1.6"/><circle cx="13" cy="19.5" r="1.6"/><circle cx="17.5" cy="19.5" r="1.6"/></g></svg>'}
const img=n=>`<img src="${n}" alt="">`
const ACTS=[
 {name:'Notion',icon:img('notion.png'),len:7600,async go(first){
  await speak(1,'I’d love to see *the whole plan in Notion.*')
  if(first){card.classList.add('in');await wait(700);await press($('#doit'));openWin();await wait(300)}
  const row=(n,a,b,c,t,i)=>`<div class="row up up1" style="--i:${i+1}">${face(n)}<div class="track"><i style="--a:${a}%;--b:${b}%;--c:${c};--i:${i}">${t}</i></div></div>`
  const d=show('plan',`<h3 class="up up1">Harbor launch</h3><div class="rows">${row(1,0,58,'#d7f7b5','Payments',0)}${row(2,24,56,'#cfe6ff','Landing',1)}${row(3,52,48,'#ffe0c2','Support',2)}</div><div class="flag up up3"><span>Launch</span><span>12 January</span></div>`)
  d.classList.add('s1');await wait(600);d.classList.add('s2');await wait(1100);d.classList.add('s3');think(false);await wait(1700)}},
 {name:'Google Calendar',icon:img('calendar.png'),len:6200,async go(){
  await speak(2,'Support is back on the nineteenth.');await wait(200)
  const days=[...Array(28)].map((_,i)=>`<span>${i+5>31?i-26:i+5}</span>`).join('')
  const app=(n,i)=>`<div class="up up1" style="--i:${i}">${img(n)}<span class="roll"><span style="--i:${i}">12 Jan<br>19 Jan</span></span></div>`
  const d=show('cal',`<div class="g up up1"><i class="puck"></i>${days}</div><div class="apps3">${app('notion.png',0)}${app('calendar.png',1)}${app('slack.svg',2)}</div>`)
  d.classList.add('s1')
  await speak(1,'Then *we launch on the 19th.*');d.classList.add('s2');await wait(750);d.classList.add('s3');await wait(500);think(false);await wait(1800)}},
 {name:'Figma',icon:img('figma.png'),len:6400,async go(){
  await speak(0,'I see *three plans, side by side.*')
  const p=(t,i)=>`<div class="p" style="--i:${i}"><b>${t}</b><i></i><i></i><u></u></div>`
  const d=show('price',p('$0',0)+p('$39',1)+p('$99',2));d.classList.add('s1');await wait(1200)
  await speak(1,'And *make the middle one pop.*');d.classList.add('s2');think(false);await wait(2000)}},
 {name:'Calculator',icon:ICON.calc,len:6300,async go(){
  await speak(2,'What pays back *four thousand in ads?*')
  const d=show('calc',`<output>0</output><p class="up up2">$4,000 ÷ $39</p><div class="dots">${'<i></i>'.repeat(108)}</div>`),n=d.querySelector('output'),dots=d.querySelectorAll('.dots i')
  d.classList.add('s1');for(let i=1;i<=103;i++){n.textContent=i;dots[i-1].classList.add('on');if(i%3===0)await wait(34)}
  d.classList.add('s2');think(false);await wait(2300)}},
 {name:'Slack',icon:img('slack.svg'),len:5900,async go(){
  await speak(0,'*Somebody tell the team.*')
  const old=(n,b,c)=>`<div class="old">${face(n)}<span><i style="--b:${b}%"></i><i style="--b:${c}%"></i></span></div>`
  const text='We launch on 19 January. Plan and prices are in Notion.'
  const d=show('slack',old(3,82,46)+old(2,64,30)+`<div class="new">${face(1)}<div>${text}<div class="seen">${[2,3].map((n,i)=>`<img src="cam/${n}.jpg" alt="" style="--i:${i}">`).join('')}</div></div></div><div class="box"><span>${text}</span><button type="button" class="btn dark" tabindex="-1">Send</button></div>`)
  await type(d.querySelector('.box span'));think(false);await press(d.querySelector('.btn'));d.classList.add('s2');d.querySelector('.box').innerHTML='';await wait(600);d.classList.add('s3');await wait(1900)}},
 {name:'Gmail',icon:img('gmail.png'),len:5900,async go(){
  await speak(1,'And *write to the beta users.*')
  const d=show('mail',`<div class="sent">${OK}</div><div class="paper"><h3>We open on 19&nbsp;January</h3>${[96,88,94,52].map((b,i)=>`<i style="--b:${b}%;--i:${i}"></i>`).join('')}<div class="foot"><span class="faces">${face(1)}${face(2)}${face(3)}</span><button type="button" class="btn dark" tabindex="-1">Send</button></div></div>`)
  d.classList.add('s1');await wait(900);think(false);await press(d.querySelector('.btn'));d.classList.add('s2');await wait(2300)}}]
ACTS.forEach((a,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',a.name);b.innerHTML=a.icon;b.onclick=()=>{openWin();play(i)};dock.append(b)})
orb.onclick=()=>{if(mac.classList.contains('open'))mac.classList.remove('open');else{openWin();if(!stage.children.length)play(0)}}
$('#doit').onclick=()=>{openWin()}
const btns=[...dock.children]
async function play(i){run++;const me=run;due=[];hand.classList.remove('in')
 for(;me===run;i=(i+1)%6){
  if(i===0&&!mac.classList.contains('open')){btns.forEach(b=>b.classList.remove('ok'))}
  const first=i===0&&!mac.classList.contains('open')
  btns.forEach((b,k)=>{b.setAttribute('aria-current',k===i);b.style.setProperty('--p',0);if(k===i)b.classList.remove('ok')})
  bar={el:btns[i],from:clock,len:ACTS[i].len-(i||first?0:1700)}
  await ACTS[i].go(first);if(me!==run)return;btns[i].classList.add('ok')
  if(i===5){await wait(300);if(innerWidth>760)mac.classList.remove('open');say.innerHTML='';document.querySelectorAll('.cam').forEach(c=>c.classList.remove('on'));await wait(700);stage.innerHTML='';await wait(500)}}}
/* Окошко держит свои пропорции на любом экране */
function fit(){const phone=innerWidth<=760,h=corner.clientHeight
 const z=phone?1:Math.min(1.12,(h-112)/480,corner.clientWidth*.42/380);corner.style.setProperty('--z',z);mac.style.setProperty('--winw',phone?'0px':380*z+16+'px')
 document.querySelectorAll('.tile').forEach(t=>t.style.setProperty('--z',t.clientWidth/+t.style.getPropertyValue('--aw')))}

/* Плитки. t(ширина, высота, занимает колонок, рядов, вид, рисунок) */
const t=(w,h,c,r,k,html)=>`<div class="tile ${k} ${w>400?'wide':''}" style="--aw:${w};--ah:${h};--c:${c};--r:${r}"><div class="art">${html}</div></div>`
const bub=(n,x,s='')=>`<div class="bub" style="${s}">${face(n)}<b>${x}</b></div>`
const wave=(n,x,y,h,c,a=0,w=4,g=4)=>`<svg style="left:${x}px;top:${y}px;width:${n*(w+g)}px;height:${h}px" fill="${c}">${[...Array(n)].map((_,i)=>{const v=h*(.2+.8*Math.abs(Math.sin(i*1.7+a)*Math.cos(i*.6+a)));return`<rect x="${i*(w+g)}" y="${(h-v)/2}" width="${w}" height="${v}" rx="${w/2}"/>`}).join('')}</svg>`
const at=(x,y,w,h,m='')=>`left:${x}px;top:${y}px;width:${w}px;height:${h}px;${m};`
const SOFT='#d9d9de'
const NOW=[
 // Память: прошлые встречи перелистываются, одна выходит вперёд
 t(592,592,2,2,'lime mem',bub(1,'What did we promise them?')+
  [...Array(6)].map((_,i)=>`<div class="old" style="${at(60+(5-i)*0,128+i*30,472,190)}--s:${.8+i*.04};--at:${.6+i*.13}"><b>${['30 Nov','2 Dec','4 Dec','7 Dec','9 Dec','11 Dec'][i]}</b></div>`).join('')+
  `<div class="hit o" style="${at(44,300,504,248)}--at:1.7"><img src="cam/2.jpg" alt="" style="${at(28,28,56,56,'border-radius:50%')}"><span style="right:28px;top:42px;font-size:22px;color:var(--soft)">14 Dec</span><b style="left:28px;top:104px;font-size:38px;line-height:1.08;letter-spacing:-.035em;white-space:nowrap">Two weeks’ notice.</b>${wave(56,28,172,44,'#d9d9de',1)}<div class="run">${wave(56,0,0,44,'#1f1f21',1)}</div></div>`),
 // Две цифры
 t(288,288,1,1,'clash',`<div class="a">${face(2).replace('<img','<img style="'+at(0,0,44,44,'border-radius:50%')+'"')}<b>$39</b></div><div class="b">${face(1).replace('<img','<img style="'+at(0,0,44,44,'border-radius:50%')+'"')}<b>$29</b></div><i class="ne">≠</i>`),
 // Занято, есть место рядом
 t(288,288,1,1,'slot',bub(3,'Thursday, noon?')+[0,1,2].map(i=>`<i style="${at(20+i*84,84,80,184,'border-radius:16px;background:#fff')}"></i>`).join('')+
  [[0,96,48],[0,208,44],[1,148,56],[2,216,40]].map(([c,y,h])=>`<i style="${at(28+c*84,y,64,h,'border-radius:10px;background:'+SOFT)}"></i>`).join('')+`<i class="puck2" style="${at(28+84,148,64,56,'border-radius:10px')}"></i>`),
 // Сравнение
 t(592,288,2,1,'',bub(1,'How do the others price it?')+[[24,.34,SOFT],[31,.48,SOFT],[39,.62,'#98f048'],[52,.86,SOFT]].map(([v,w,c],i)=>`<i style="${at(28,100+i*42,32,32,`border-radius:${[50,30,50,16][i]}%;background:${i===2?'#c5f04d':['#c4c4ca','#aeaeb6','','#8f8f98'][i]}`)}--at:${.7+i*.15}" class="o"></i><i class="x" style="${at(72,100+i*42,400*w/.86,32,`border-radius:10px;background:${c}`)}--at:${.9+i*.18}"></i><b class="i" style="${`left:${84+400*w/.86}px;top:${101+i*42}px;font-size:22px;line-height:30px;`}--at:${1.4+i*.18}">$${v}</b>`).join('')),
 // Личное не пишется
 t(288,288,1,1,'ink hush',bub(2,'Between us…')+`<div class="snd">${wave(31,20,112,72,'#fff',2)}</div><i class="flat"></i><div class="mic o" style="${at(112,204,64,64,'border-radius:50%;background:#3a3a3e;display:grid;place-items:center')}--at:1.6"><svg style="position:static;width:30px" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M4 3.5l16 17"/></svg></div>`),
 // Задача с хозяином
 t(288,288,1,1,'',bub(1,'I’ll fix it tonight.')+`<div class="o" style="${at(20,104,248,140,'border-radius:24px;background:#fff')}--at:1.1"><i class="box o" style="${at(20,20,32,32,'border-radius:10px;box-shadow:inset 0 0 0 2.5px #c4c4ca')}--at:1.3"></i><b style="left:64px;top:20px;font-size:21px;line-height:32px;white-space:nowrap">Fix the price</b><img class="o" src="cam/1.jpg" alt="" style="${at(20,80,40,40,'border-radius:50%')}--at:1.7"><span class="i" style="left:72px;top:86px;font-size:18px;color:var(--soft);--at:1.9">Tonight</span></div>`),
 // Доска
 t(592,288,2,1,'',bub(3,'Sign up, pay, done.')+`<svg style="${at(0,0,592,288)}" fill="none" stroke="#1f1f21" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${[['M44 128q0-20 20-20l96 2q22 0 22 20l-1 84q0 20-20 20l-98-1q-20 0-20-20z',1],['M196 170q24-10 40 0m-12-11 13 11-13 10',1.5],['M248 128q0-20 20-19l58 0q20 0 20 20l1 84q0 20-20 20l-58 0q-20 0-20-20z',1.8],['M360 170q24-10 40 0m-12-11 13 11-13 10',2.3],['M412 128q0-20 20-20l96 1q20 0 20 20l0 86q0 20-20 20l-97 0q-20 0-19-20z',2.6]].map(([d,a])=>`<path class="l" pathLength="1" d="${d}" style="--at:${a}"/>`).join('')}<g stroke-width="5"><path class="l" pathLength="1" style="--at:1.3" d="M113 163a15 15 0 1 0-.1 0M86 205q4-26 27-26t27 26"/><path class="l" pathLength="1" style="--at:2.1" d="M312 154q-4-10-16-10t-14 11q0 11 15 14 16 3 16 15 0 11-16 11-13 0-16-11M297 134v72"/><path class="l" pathLength="1" style="--at:2.9;stroke:#5bbf22;stroke-width:9" d="M452 172l20 21 38-44"/></g></svg>`),
 // Всё подключено
 t(592,288,2,1,'orbit',`<svg style="${at(0,0,592,288)}" fill="none" stroke="#e2e2e6" stroke-width="2"><ellipse cx="296" cy="144" rx="228" ry="92"/></svg>`+['notion.png','slack.svg','figma.png','gmail.png','linear.png','calendar.png','github.png','drive.png','miro.png'].map((n,i)=>`<i class="sat" style="animation-delay:${-i*20/9}s"><img src="${n}" alt="" style="position:static;width:34px;height:34px;object-fit:contain"></i>`).join('')+`<i style="${at(248,96,96,96,'border-radius:50%;background:#c5f04d;display:grid;place-items:center;z-index:5;color:#16210a')}"><svg style="position:static;width:60px;height:60px" viewBox="${CHAR.box}" fill="none">${CHAR.idle.replace(/lma/g,'lmb').replace(/"mk"|#mk/g,m=>m.replace('mk','mkb'))}</svg></i>`),
 // Итог готов к прощанию
 t(288,288,1,1,'bye',[1,2,3].map((n,i)=>`<img src="cam/${n}b.jpg" alt="" class="gone" style="${at(20+i*84,20,80,80,'border-radius:20px;object-fit:cover')}--at:${i*.25}">`).join('')+`<div class="o" style="${at(20,116,248,152,'border-radius:24px;background:#fff')}--at:1.1">${[0,1,2].map(i=>`<i class="o" style="${at(20,22+i*40,28,28,'border-radius:50%;background:#98f048;display:grid;place-items:center')}--at:${1.4+i*.2}"><span style="position:static;width:16px">${OK.replace('<path','<path style="position:static"').replace('<svg','<svg style="position:static"')}</span></i><i class="x" style="${at(60,31+i*40,[150,110,132][i],10,'border-radius:5px;background:'+SOFT)}--at:${1.4+i*.2}"></i>`).join('')}</div>`),
 // Баг стал задачей
 t(288,288,1,1,'',bub(3,'Login keeps crashing.')+`<div class="o" style="${at(20,104,248,140,'border-radius:24px;background:#fff')}--at:1.1"><img src="linear.png" alt="" style="${at(20,20,32,32)}"><span style="right:20px;top:24px;font-size:18px;color:var(--soft)">HAR-42</span><b style="left:20px;top:64px;font-size:21px;white-space:nowrap">Login crash</b>${[0,1,2].map(i=>`<i class="o" style="${at(20+i*10,118-i*4-8,6,8+i*4,'border-radius:2px;background:#f0693f')}--at:${1.5+i*.12}"></i>`).join('')}</div>`)]
const site=(p,x,y,i,inner)=>`<div class="o" style="${at(x,y,136,112,'border-radius:20px;background:#fff;color:#1f1f21')}--at:${1.4+i*.3}">${inner}<b style="right:14px;bottom:10px;font-size:26px;letter-spacing:-.03em">$39</b></div>`
const THEN=[
 // Разговор стал работающим приложением
 t(592,360,1,1,'code',bub(1,'Can we try it now?')+[...Array(7)].map((_,i)=>`<i class="ln" style="${at(28+[0,24,48,48,24,24,0][i],104+i*32,[180,240,160,210,140,190,90][i],12,`border-radius:6px;background:${['#98f048','#5f8a72','#c9e6d6','#5f8a72','#98f048','#5f8a72','#c9e6d6'][i]}`)}--at:${.7+i*.12}"></i>`).join('')+`<div class="o" style="${at(312,84,252,304,'border-radius:28px;background:#fff;color:#1f1f21')}--at:2"><i style="${at(20,20,212,96,'border-radius:16px;background:linear-gradient(135deg,#c5f04d,#5fc9a0)')}"></i><b style="left:20px;top:132px;font-size:28px;letter-spacing:-.03em">Harbor</b><i style="${at(20,176,170,10,'border-radius:5px;background:'+SOFT)}"></i><i style="${at(20,196,120,10,'border-radius:5px;background:'+SOFT)}"></i><i class="o" style="${at(20,224,212,48,'border-radius:16px;background:#1f1f21')}--at:2.5"></i></div>`),
 // Ланси за человека
 t(592,360,1,1,'seat',bub(3,'I can’t make it.')+[1,2].map((n,i)=>`<img src="cam/${n}b.jpg" alt="" style="${at(28+i*182,100,172,232,'border-radius:24px;object-fit:cover')}">`).join('')+`<i style="${at(392,100,172,232,'border-radius:24px;background:#10231a')}"></i><img class="left" src="cam/3b.jpg" alt="" style="${at(392,100,172,232,'border-radius:24px;object-fit:cover')}"><i class="o me" style="${at(392,100,172,232,'border-radius:24px;background:#c5f04d;display:grid;place-items:center;color:#16210a')}--at:1.4"><svg style="position:static;width:104px;height:104px" viewBox="${CHAR.box}" fill="none">${CHAR.idle.replace(/lma/g,'lmc').replace(/"mk"|#mk/g,m=>m.replace('mk','mkc'))}</svg></i>`),
 // Одно решение меняет всё
 t(592,360,1,1,'',bub(2,'It’s $39 now.')+`<svg style="${at(0,0,592,360)}" fill="none" stroke="#98f048" stroke-width="3">${['M130 226C230 226 220 96 420 96','M130 226H290','M130 226C180 320 320 330 420 292'].map((d,i)=>`<path class="l" pathLength="1" d="${d}" style="--at:${1+i*.2}"/>`).join('')}</svg><i class="o" style="${at(44,178,96,96,'border-radius:50%;background:#98f048;color:#141519;display:grid;place-items:center')}--at:.8"><b style="position:static;font-size:30px;letter-spacing:-.04em">$39</b></i>`+
  site('',420,40,0,`<i style="${at(14,14,108,36,'border-radius:10px;background:linear-gradient(135deg,#c5f04d,#5fc9a0)')}"></i>`)+site('',256,170,1,[0,1,2].map(i=>`<i style="${at(14,18+i*14,[96,80,60][i],7,'border-radius:4px;background:'+SOFT)}"></i>`).join(''))+site('',420,226,2,[0,1,2,3].map(i=>`<i style="${at(14+i*22,52-[14,22,30,38][i],14,[14,22,30,38][i],'border-radius:4px;background:'+(i===3?'#98f048':SOFT))}"></i>`).join(''))),
 // Ночью работа идёт
 t(592,360,1,1,'night',`<i class="sky"></i><i class="sun"></i>${bub(2,'See you tomorrow.')}${[0,1,2,3].map(i=>`<i class="o" style="${at(52+i*126,196-i*14,110,136+i*14,'border-radius:18px;background:#fff')}--at:${1.6+i*.6}"><i style="${at(14,14,82,44+i*10,'border-radius:10px;background:'+['#d7f7b5','#cfe6ff','#ffe0c2','#98f048'][i])}"></i><i style="${at(14,72+i*10,70,8,'border-radius:4px;background:'+SOFT)}"></i><i style="${at(14,90+i*10,46,8,'border-radius:4px;background:'+SOFT)}"></i></i>`).join('')}`)]
$('#now').innerHTML=NOW.join('');$('#then').innerHTML=THEN.join('')
;['Finds what was promised in a past meeting','Shows two different prices side by side','Moves a call to the nearest free slot','Compares competitor prices','Stops recording a private moment','Turns a promise into a task','Draws the flow on a board','Works with Notion, Slack, Figma, Gmail, Linear, Google Calendar, GitHub, Google Drive and Miro','The recap is ready before goodbye','Turns a bug into a Linear issue','Not built yet: a working app from the conversation','Not built yet: Lansy sits in for you','Not built yet: one decision updates everything','Not built yet: the work continues overnight'].forEach((x,i)=>{const e=document.querySelectorAll('.tile')[i];e.setAttribute('role','img');e.setAttribute('aria-label',x)})
const eye=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('live',e.isIntersecting)),{threshold:.35})
document.querySelectorAll('.tile').forEach(x=>eye.observe(x))
fit();addEventListener('resize',fit);document.fonts.ready.then(fit)
open().then(()=>{mac.classList.add('ready');if(still.has('act')){openWin();play(+still.get('act'))}else setTimeout(()=>play(0),300)})
