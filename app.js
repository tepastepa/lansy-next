const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],show=$('#show'),view=$('#view'),world=$('#world'),title=$('#title'),screen_=$('#screen'),said=$('#said')
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,ask=new URLSearchParams(location.search)
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),part=(u,a,b)=>clamp((u-a)/(b-a)),mix=(a,b,t)=>a+(b-a)*t
const io=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,out=t=>1-(1-t)**3

/* Ноутбук из Blender: LAP.q углы экрана на каждом кадре, доли от размера снимка */
const lid=$('#lid'),lx=lid.getContext('2d'),LAST=LAP.q.length-1,[qa,qb,,qd]=LAP.q[LAST],FW=1440/(qb[0]-qa[0]),FH=935/(qd[1]-qa[1]),FX=-qa[0]*FW,FY=-qa[1]*FH
lid.style.cssText=`left:${FX}px;top:${FY}px;width:${FW}px;height:${FH}px`
const pic=src=>new Promise(r=>{const m=new Image();m.onload=()=>m.decode().then(()=>r(m),()=>r(m));m.onerror=()=>r(null);m.src=src}),two=i=>String(i).padStart(2,'0'),lap=i=>pic(`lap/${two(i)}.webp`)
const drawLid=m=>{if(!m)return;if(lid.width!==m.naturalWidth){lid.width=m.naturalWidth;lid.height=m.naturalHeight}else lx.clearRect(0,0,lid.width,lid.height);lx.drawImage(m,0,0)}
// прямоугольник 1440×935 → четыре угла
function warp(q){const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=q.map(([x,y])=>[x*FW+FX,y*FH+FY]),dx1=x1-x2,dx2=x3-x2,dx3=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,dy3=y0-y1+y2-y3,D=dx1*dy2-dx2*dy1,g=(dx3*dy2-dx2*dy3)/D,h=(dx1*dy3-dx3*dy1)/D,w=1440,t=935
 return `matrix3d(${[(x1-x0+g*x1)/w,(y1-y0+g*y1)/w,0,g/w,(x3-x0+h*x3)/t,(y3-y0+h*y3)/t,0,h/t,0,0,1,0,x0,y0,0,1].join()})`}
function pin(i){const s=screen_.style;if(i===LAST){s.cssText='';return}const q=LAP.q[i];if(q[3][1]-q[0][1]<.02){s.cssText='visibility:hidden';return}s.cssText=`visibility:visible;filter:brightness(${Math.min(1,i/LAST*1.1)});transform:${warp(q)}`}
async function openLid(){if(calm||ask.has('u')||scrollY>40){drawLid(await lap(LAST));return}
 pin(0);drawLid(await lap(0));const all=await Promise.all(LAP.q.map((_,i)=>lap(i)));if(all.some(m=>!m)){drawLid(all[LAST]);pin(LAST);return}
 await new Promise(done=>{let t0=0,was=-1;requestAnimationFrame(function f(now){t0||=now;const x=clamp((now-t0-200)/1500),i=Math.round(io(x)*LAST);if(i!==was){was=i;drawLid(all[i]);pin(i)}x<1?requestAnimationFrame(f):done()})})}


/* Сценарий. u: прокрутка, одна единица это STEP высот экрана */
const LEN=9.1,STEP=.8
const SAY=[[.7,1.1,1.25,1,'So who can make the launch page?'],[1.3,1.6,1.78,0,'Honestly, no one has time this week.'],[3.05,3.4,3.7,1,'Okay, the price. What do we say?'],[4.72,5.02,5.4,2,'Thirty-nine a month feels right.'],[6.25,6.55,6.85,3,'And someone has to tell the team.'],[8.35,8.65,9.9,1,'Wait, it’s all done?']]
const DOCK=['finder','chrome','meet','gmail','gcal','slack','notion','figma','zoom'],dockAt=n=>[328+46*DOCK.indexOf(n),632]
// задача: строка, когда уходит, когда готова
const JOBS=[['notion',2.62,3.88],['figma',3.95,5.62],['slack',6.45,7.4],['gmail',7.65,7.98]]
// окна: когда открывается и куда встаёт в конце
const WINS=[['notion',2.86,18,62],['figma',4.19,726,62],['chrome',5.68,726,330],['slack',6.69,18,330]].map(([n,a,x,y])=>({n,a,x,y,el:$('#w-'+n),d:dockAt(n),g:$(`[data-bg=${n}]`)}))
const FLY=.24,STAGE=[22,44],SMALL=.4,END=[8.05,8.5]
let W,H,S,Y0,Y1
function measure(){W=view.clientWidth;H=view.clientHeight
 const top=title.offsetTop+title.offsetHeight+Math.min(36,H*.034),sub=W<700?100:92
 S=Math.min(1080/1440,(W<700?W*1.0:W*.94)/(W<700?1500:1757),(H-top-20)/1320)
 Y0=W<700?top+28*S+Math.max(0,(H-top-1320*S)*.3):top+28*S
 Y1=Math.max(16,(H-1290*S-sub)/2)+28*S
 said.style.top=Y1+(LAP.bottom-28)*S+(W<700?26:32)+'px'
 show.style.height=(LEN*STEP+1)*H+'px'}

const put=(e,k,v)=>{const m=e.__m||={};if(m[k]!==v){m[k]=v;e.style[k]=v}},px=x=>x.toFixed(2)+'px'
let line=-2
function speak(u){const i=SAY.findIndex(s=>u>=s[0]&&u<s[2])
 if(i!==line){line=i;said.classList.toggle('in',i>=0);if(i>=0)said.innerHTML=SAY[i][4].split(' ').map(w=>`<i>${w}</i>`).join(' ')
  $$('.tile').forEach(t=>t.classList.toggle('on',i>=0&&+t.dataset.who===SAY[i][3]))}
 if(i>=0){const w=said.children,n=Math.ceil(part(u,SAY[i][0]-.02,SAY[i][1])*w.length);for(let j=0;j<w.length;j++)w[j].classList.toggle('in',j<n)}}

// простые появления: data-in="с,по,как"
const INS=$$('[data-in]').map(e=>{const [a,b,k]=e.dataset.in.split(',');return {e,a:+a,b:+b,k}})
function ins(u){for(const {e,a,b,k} of INS){const t=part(u,a,b)
 if(k==='wipe'){put(e,'clipPath',t<1?`inset(-10% ${((1-io(t))*100).toFixed(1)}% -10% 0)`:'none')}
 else{put(e,'opacity',clamp(t*2).toFixed(2));put(e,'transform',t>=1?'none':k==='pop'?`scale(${(.6+.4*back(t)).toFixed(3)})`:`translateY(${((1-out(t))*8).toFixed(1)}px)`)}}}
const back=t=>1+2.2*(t-1)**3+1.2*(t-1)**2

// Figma: курсор Ланси ставит блоки страницы
const F=.56,FXY=[36,54],BLK=[[0,0,700,64,4.4],[110,94,480,120,4.6],[240,238,220,54,4.82],[32,300,636,320,5.02]],blocks=$$('#fr [data-b]'),sel=$('#sel'),lc=$('#lc'),price=$$('.pb em')
function figma(u){let c=[380,430]
 BLK.forEach(([x,y,w,h,a],i)=>{const t=out(part(u,a,a+.13)),b=blocks[i];put(b,'opacity',clamp(t*3).toFixed(2));put(b,'transform',t<1?`translate(${((1-t)*150).toFixed(1)}px,${((1-t)*110).toFixed(1)}px)`:'none')
  const p=io(part(u,a-.07,a)),q=[FXY[0]+(x+w)*F,FXY[1]+(y+h)*F],from=[q[0]+150*F,q[1]+110*F];c=[mix(c[0],from[0],p),mix(c[1],from[1],p)];if(u>a)c=[mix(from[0],q[0],t),mix(from[1],q[1],t)]
  if(u>=a&&(i===3||u<BLK[i+1][4])){const k=1-t;put(sel,'transform',`translate(${px(FXY[0]+(x+k*150)*F)},${px(FXY[1]+(y+k*110)*F)})`);put(sel,'width',px(w*F));put(sel,'height',px(h*F))}})
 const e=io(part(u,5.22,5.3));c=[mix(c[0],FXY[0]+452*F,e),mix(c[1],FXY[1]+282*F,e)] // к цене, как только её назвали
 put(sel,'opacity',u>4.4&&u<5.22?1:0);put(lc,'transform',`translate(${px(Math.min(c[0],430))},${px(Math.min(c[1],440))})`)
 const t=part(u,5.3,5.42);put(price[0],'opacity',clamp(t*2).toFixed(2));put(price[0],'transform',t<1?`translateY(${((1-out(t))*14).toFixed(1)}px)`:'none')}

const meet=$('#meet'),mbar=$('.meet .bar'),tiles=$('.tiles'),keys=$('.keys'),big=[284,84,456,444],pip=[746,40,264,196],mid=[322,104,380,378]
const card=$('#card'),orb=$('#orb'),go=$('#go'),ac=$('.ac'),rows=$$('.rw').map(e=>({e,i:e.firstChild,s:e.children[1],m:e.children[2],p:e.querySelector('.p'),b:e.querySelector('em b')}))
const arrow=$('#arrow'),chip=$('#chip'),wire=$('#wire'),icons=Object.fromEntries($$('.dock span').map(e=>[e.dataset.app,e])),post=$('#post'),typed=$('#typed'),snd=$('#snd'),live=$('#live')
const TEXT='The page is ready. We start at $39.'

function render(u){
 world.style.transform=`translate(${px((W-1440*S)/2)},${px(mix(Y0,Y1,io(part(u,.02,.6))))}) scale(${S.toFixed(5)})`
 const h=part(u,.02,.32);put(title,'opacity',(1-h).toFixed(3));put(title,'transform',`translateY(${(-h*56).toFixed(1)}px)`)
 speak(u);ins(u)
 // встреча: в центре, пока Ланси работает маленьким окном, в конце снова в центре
 const p=io(part(u,2.36,2.72)),q=io(part(u,...END)),r=[0,1,2,3].map(i=>mix(mix(big[i],pip[i],p),mid[i],q)),k=1-p*(1-q)
 put(meet,'transform',`translate(${px(r[0])},${px(r[1])})`);put(meet,'width',px(r[2]));put(meet,'height',px(r[3]));put(mbar,'height',px(28*k));put(tiles,'top',px(28*k));put(tiles,'bottom',px(46*k));put(keys,'opacity',clamp(k*2-1).toFixed(2))
 // уведомление → список задач
 const a=out(part(u,1.72,1.95)),m=io(part(u,2.34,2.62)),z=io(part(u,8,8.25)),press=part(u,2.24,2.28)-part(u,2.29,2.33),ch=mix(164,268,m)
 put(card,'height',px(ch));put(card,'top',px(589-ch));put(card,'opacity',(clamp(a*2.5)*(1-part(u,8.1,8.25))).toFixed(3));put(card,'transform',`translateY(${((1-a)*44+z*40).toFixed(1)}px) scale(${(mix(.82,1,a)*(1-z*.7)).toFixed(4)})`)
 put(ac,'opacity',(1-part(m,0,.4)).toFixed(2));put(go,'transform',`scale(${(1-press*.06).toFixed(3)})`)
 put(orb,'transform',`scale(${(1+.12*Math.sin(Math.PI*part(u,1.68,1.85))).toFixed(3)})`)
 rows.forEach((w,i)=>{const [n,s,d]=JOBS[i],x=mix(16+i*44,16,m),y=mix(64,64+i*49,m);put(w.i,'transform',`translate(${px(x)},${px(y)})`)
  for(const e of [w.s,w.m]){put(e,'transform',`translateY(${px(64+i*49)})`);put(e,'opacity',part(m,.55+i*.08,.8+i*.05).toFixed(2))}
  const t=part(u,s,d);put(w.p,'strokeDashoffset',(1-t).toFixed(3));put(w.p,'opacity',t>0?1:0);const c=part(u,d,d+.12);put(w.b,'transform',`scale(${(c?back(c):0).toFixed(3)})`)})
 // курсор жмёт Create
 const mv=io(part(u,1.95,2.22));put(arrow,'opacity',(part(u,1.95,2.02)*(1-part(u,2.36,2.44))).toFixed(2));put(arrow,'transform',`translate(${px(mix(640,828,mv))},${px(mix(590,552,mv))}) scale(${(1-press*.14).toFixed(3)})`)
 // задача летит из строки в свою программу
 let f=-1;JOBS.forEach(([,s],i)=>{if(u>s&&u<s+FLY+.14)f=i})
 if(f>=0){const [n,s]=JOBS[f],[x1,y1]=dockAt(n),x0=780,y0=321+64+f*49+18,cx=mix(x0,x1,.62),cy=Math.min(y0,y1)-150,t=io(part(u,s,s+FLY)),b=(v,P0,P1,P2)=>(1-v)**2*P0+2*(1-v)*v*P1+v*v*P2
  if(chip.__n!==n){chip.__n=n;chip.src=`ui/${n}.webp`}
  put(chip,'transform',`translate(${px(b(t,x0,cx,x1))},${px(b(t,y0,cy,y1))}) scale(${(mix(.75,.95,t)+.45*Math.sin(Math.PI*t)).toFixed(3)})`);put(chip,'opacity',t>=1?0:1)
  const D=`M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}`;if(wire.__d!==D){wire.__d=D;wire.setAttribute('d',D)}
  const tail=io(part(u,s+.07,s+FLY+.12));put(wire,'strokeDasharray',`0 ${tail.toFixed(3)} ${Math.max(0,t-tail).toFixed(3)} 2`);put(wire,'opacity',t-tail>.004?1:0)
 }else{put(chip,'opacity',0);put(wire,'opacity',0)}
 for(const n of ['notion','figma','slack','gmail','chrome']){const j=JOBS.find(j=>j[0]===n),s=j?j[1]+FLY-.02:5.6,t=part(u,s,s+.2);put(icons[n].firstChild,'transform',t>0&&t<1?`translateY(${(-20*Math.sin(Math.PI*t)).toFixed(1)}px)`:'none');if(j){const c=part(u,j[2],j[2]+.12);put(icons[n].lastChild,'transform',`scale(${(c?back(c):0).toFixed(3)})`)}}
 // окна вырастают из дока, в конце раскладываются вокруг встречи
 for(const w of WINS){const t=io(part(u,w.a,w.a+.24)),s=mix(mix(.07,1,t),SMALL,q),x=mix(mix(w.d[0]-24,STAGE[0],t),w.x,q),y=mix(mix(w.d[1]-18,STAGE[1],t),w.y,q)
  // до открытия окно лежит готовым и почти прозрачным: иначе первый показ дёргает прокрутку
  put(w.el,'opacity',t>0?clamp(t*4).toFixed(2):.004);put(w.el,'transform',t>0?`translate(${px(x)},${px(y)}) scale(${s.toFixed(4)})`:`translate(${STAGE[0]}px,${STAGE[1]}px)`)
  const g=part(u,8.42,8.6);put(w.g,'opacity',clamp(g*2).toFixed(2));put(w.g,'transform',`translate(${w.x+140-26}px,${w.y+208-30}px) scale(${(.5+.5*back(g)).toFixed(3)})`)}
 if(u>4.1&&u<6.2||figma.u===undefined||(figma.u<4.1)!==(u<4.1)||(figma.u>6.2)!==(u>6.2)){figma(u);figma.u=u}
 put(live,'transform',`translateY(${(-210*io(part(u,5.98,6.35))*(1-q)).toFixed(1)}px)`)
 // Slack: набирается и уходит
 const n=u>=7.24?0:Math.round(part(u,6.92,7.18)*TEXT.length);if(typed.__n!==n){typed.__n=n;typed.textContent=TEXT.slice(0,n);snd.classList.toggle('on',n>0)}
 const o=out(part(u,7.24,7.38));put(post,'opacity',clamp(o*2).toFixed(2));put(post,'transform',`translateY(${((1-o)*40).toFixed(1)}px)`)
}
let u=0,busy=false
const goal=()=>clamp((scrollY-show.offsetTop)/H/STEP,0,LEN)
function tick(){const g=goal(),d=g-u;u=calm||Math.abs(d)<.0008?g:u+d*.2;render(u);if(u!==g)requestAnimationFrame(tick);else busy=false}
const wake=()=>{if(!busy){busy=true;requestAnimationFrame(tick)}}
function fit(){measure();u=ask.has('u')?+ask.get('u'):goal();render(u)}
fit();addEventListener('resize',fit);document.fonts.ready.then(fit)
if(!ask.has('u'))addEventListener('scroll',wake,{passive:true})
// ролики играют, только пока видны
const eye=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&!calm?e.target.play().catch(()=>{}):e.target.pause()),{rootMargin:'200px'});$$('video').forEach(v=>eye.observe(v))
openLid().then(()=>document.documentElement.dataset.ready=1)
