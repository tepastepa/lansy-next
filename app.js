const $=s=>document.querySelector(s),show=$('#show'),view=$('#view'),world=$('#world'),title=$('#title'),screen_=$('#screen'),said=$('#said'),orb=$('#orb'),card=$('#card'),app=$('#app'),arrow=$('#arrow')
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

/* Панель: настоящие кадры приложения, собранные из неповторяющихся плиток */
const ui=$('#ui').getContext('2d'),{cols,rh,rows,per,k:shrink,pages,f}=FRAMES,CELLS=cols.length*rows
const full=[];{const cur=new Uint16Array(CELLS);for(const [,...d] of f){for(let i=0;i<d.length;i+=2)cur[d[i]]=d[i+1];full.push(cur.slice())}}
const sheets=pages.map(n=>Array(n).fill(null)),on=new Int32Array(CELLS).fill(-1);let now=-1
function paint(i){now=i;const row=full[i];for(let c=0;c<CELLS;c++){const id=row[c];if(on[c]===id)continue;const col=c/rows|0,sh=sheets[col][id/per|0];if(!sh)continue
 const [x,w]=cols[col],k=shrink[col],y=c%rows*rh;ui.drawImage(sh,0,id%per*rh*k,w*k,rh*k,x,y,w,rh);on[c]=id}}
async function loadUi(){const list=[];pages.forEach((n,c)=>{for(let p=0;p<n;p++)list.push([p/n,c,p])});list.sort((a,b)=>a[0]-b[0])
 await Promise.all([0,1,2,3,4,5].map(async()=>{while(list.length){const [,c,p]=list.shift();sheets[c][p]=await pic(`f/${c}-${p}.webp`);if(now>=0)paint(now)}}));if(now<0)paint(0)}

/* Сценарий: u в высотах экрана */
const TIME=[[2.55,27.4],[3.3,31.6],[3.4,32.4],[3.8,35.2],[4.05,37.8],[4.25,40],[4.55,42],[4.65,42.6],[4.95,44.6],[5.35,48],[5.45,50],[5.95,54],[6.05,56],[6.4,59],[6.6,61],[6.7,63],[7.05,65.6],[7.25,68],[7.45,70],[7.8,72.95]]
const SAY=[[.7,1.3,1.55,1,'It would be good to have the whole launch plan in Notion.'],[3.4,3.75,4.12,0,'Then we move the launch to 19 January.'],[4.62,4.95,5.32,3,'I keep thinking about the pricing page. Three plans, side by side.'],[5.42,5.62,5.95,0,'Nice. Make the middle one stand out.'],[6.02,6.32,6.64,2,'How many Team plans cover the $4,000 we spend on ads?'],[6.7,7,7.18,1,'And someone should tell the beta users about the new date.']]
const FACE=['<img src="cam/1.jpg" alt="">','<img src="cam/2.jpg" alt="">','<img src="cam/3.jpg" alt="">','<b>N</b>']
// камера спокойная: экран целиком, у важного подъезжает на десятую долю. На телефоне экран целиком не прочесть, там рамка своя
const PHONE={screen:[376,440,680],corner:[1244,700,392],chat:[310,330,372],stage:[736,380,548],low:[310,560,372]}
const MOVES=[[.1,.8,'screen'],[1.4,1.8,'corner'],[2.75,3.2,'chat'],[4.75,5.15,'stage'],[6.25,6.6,'low'],[7.95,8.65,'end']]
const head=document.querySelector('header');const LEN=8.8;document.documentElement.style.setProperty('--len',LEN)
let W,H,cams
function measure(){W=view.clientWidth;H=view.clientHeight
 // видимый корпус: по ширине 1660, от верха крышки до низа основания 1290
 const top=title.offsetTop+title.offsetHeight+clamp(H*.045,24,48),rest=(y,h)=>{const s=Math.min(1040/1440,W/1757,h/1340);return {s,x:720,y:(H/2-y)/s-28}}
 cams={rest:rest(top,H-top-40),end:rest(0,H*.86)};{const e=cams.end;e.y=(LAP.bottom-28)/2}
 // наезд слабый: крышка ноутбука целиком стоит под шапкой
 const top0=84,base=Math.min((W-120)/1500,(H-top0-28)/963)
 for(const n of ['screen','corner','chat','stage','low']){
  if(W<760){const [x,y,w]=PHONE[n],s=W/w,vh=H/s;cams[n]={s,x,y:vh<935?clamp(y,vh/2,935-vh/2):467};continue}
  cams[n]={s:base,x:720,y:Math.min(467,(H/2-top0)/base-28)}}
 if(W>=760&&W/H<1.1){const s=cams.screen.s=W/1180;cams.corner={s,x:1440-W/2/s,y:467};cams.screen.x=W/2/s;cams.screen.y=467}}
function camera(u){let a=cams.rest;for(let [from,to,n] of MOVES){if(n==='chat'&&W<760){from=2.25;to=2.75}if(u<=from)break;const t=io(part(u,from,to)),b=cams[n];a={s:Math.exp(mix(Math.log(a.s),Math.log(b.s),t)),x:mix(a.x,b.x,t),y:mix(a.y,b.y,t)}}return a}

let line=-1
function speak(u){const i=SAY.findIndex(s=>u>=s[0]&&u<s[2])
 if(i!==line){line=i;said.classList.toggle('in',i>=0);if(i>=0)said.innerHTML=FACE[SAY[i][3]]+'<span>'+SAY[i][4].split(' ').map(w=>`<i>${w}</i>`).join(' ')+'</span>'
  document.querySelectorAll('.tile').forEach(t=>t.classList.toggle('on',i>=0&&+t.dataset.who===SAY[i][3]))}
 if(i>=0){const w=said.querySelectorAll('i'),n=Math.ceil(part(u,SAY[i][0]-.02,SAY[i][1])*w.length);w.forEach((e,j)=>e.classList.toggle('in',j<n))}}

function render(u){
 const c=camera(u);world.style.transform=`translate(${(W/2-c.x*c.s).toFixed(2)}px,${(H/2-c.y*c.s).toFixed(2)}px) scale(${c.s.toFixed(5)})`
 // шапка уступает место, когда экран Мака заходит под неё
 const hd=clamp((H/2-(c.y+28)*c.s-36)/24);head.style.opacity=hd;head.style.pointerEvents=hd<.5?'none':''
 const h=part(u,.05,.4);title.style.opacity=1-h;title.style.transform=`translateY(${-h*60}px)`
 speak(u)
 // Ланси: карточка выезжает из угла, курсор жмёт, окно вырастает из круга
 const a=out(part(u,1.62,1.85)),press=part(u,2.16,2.2)-part(u,2.22,2.26),go=part(u,2.3,2.4),op=io(part(u,2.32,2.72))
 card.style.opacity=clamp(a*2)*(1-go);card.style.transform=`translateY(${(1-a)*40}px) scale(${mix(.9,1,a)})`
 orb.style.opacity=1-part(u,2.34,2.44)
 app.style.opacity=op>0?clamp(op*4):.004;app.style.transform=op<1?`scale(${mix(.05,1,op)})`:'none'
 const m=io(part(u,1.85,2.14));arrow.style.opacity=part(u,1.85,1.92)*(1-part(u,2.32,2.4));arrow.style.transform=`translate(${mix(1330,1152,m)}px,${mix(720,816,m)}px) scale(${1-press*.15})`
 card.style.filter=press>0?`brightness(${1-press*.06})`:''
 if(op>0||u>2){let T=TIME[0][1];for(let i=1;i<TIME.length;i++)if(u>=TIME[i-1][0])T=mix(TIME[i-1][1],TIME[i][1],part(u,TIME[i-1][0],TIME[i][0]));let i=0;while(i<f.length-1&&f[i+1][0]<=T)i++;if(i!==now)paint(i)}
}
/* Карточки: 3D-кадры, время идёт от прокрутки */
const arts=[...document.querySelectorAll('[data-art]')].map(c=>({c,x:c.getContext('2d'),n:c.dataset.art,p:[],i:-1}))
function turn(){for(const a of arts){if(!a.p.length)continue;const r=a.c.parentElement.getBoundingClientRect(),t=calm?1:clamp((H*1.02-r.top)/(H*.92)),i=Math.round(t*(ARTS-1));if(i===a.i||!a.p[i])continue;a.i=i;a.x.clearRect(0,0,a.c.width,a.c.height);a.x.drawImage(a.p[i],0,0,a.c.width,a.c.height)}}
const ARTS=18;let asked=false
async function loadArts(){if(asked)return;asked=true;await Promise.all(arts.map(async a=>{for(let i=ARTS-1;i>=0;i-=1){a.p[i]=await pic(`art/${a.n}${two(i)}.webp`);turn()}}))}
let u=0,busy=false
const goal=()=>clamp((scrollY-show.offsetTop)/H,0,LEN)
function tick(){const g=goal(),d=g-u;u=calm||Math.abs(d)<.0008?g:u+d*.2;render(u);turn();if(g>LEN*.45)loadArts();if(u!==g)requestAnimationFrame(tick);else busy=false}
const wake=()=>{if(!busy){busy=true;requestAnimationFrame(tick)}}
function fit(){measure();u=ask.has('u')?+ask.get('u'):goal();render(u);turn();if(goal()>LEN*.45)loadArts()}
fit();addEventListener('resize',fit);document.fonts.ready.then(fit)
if(!ask.has('u'))addEventListener('scroll',wake,{passive:true})
new IntersectionObserver(([e])=>document.querySelectorAll('.tile video').forEach(v=>e.isIntersecting?v.play().catch(()=>{}):v.pause())).observe(show)
openLid();const ready=loadUi().then(()=>{document.documentElement.dataset.ready=1})
