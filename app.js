const $=s=>document.querySelector(s),show=$('#show'),view=$('#view'),world=$('#world'),title=$('#title'),screen_=$('#screen'),said=$('#said'),orb=$('#orb'),card=$('#card'),app=$('#app'),arrow=$('#arrow')
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,ask=new URLSearchParams(location.search)
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),part=(u,a,b)=>clamp((u-a)/(b-a)),mix=(a,b,t)=>a+(b-a)*t
const io=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,out=t=>1-(1-t)**3

/* Ноутбук открывается один раз при загрузке */
const lid=$('#lid'),lx=lid.getContext('2d'),LAST=PINS.length-1,K=1440/1149.28
const pic=src=>new Promise(r=>{const m=new Image();m.onload=()=>m.decode().then(()=>r(m),()=>r(m));m.onerror=()=>r(null);m.src=src}),lap=i=>pic(`lap/${String(i).padStart(2,'0')}.webp`)
const drawLid=m=>{if(!m)return;lid.width=m.naturalWidth;lid.height=m.naturalHeight;lx.drawImage(m,0,0)}
function pin(i){const s=screen_.style;if(i===LAST){s.cssText='';return}const p=PINS[i];if(!p){s.visibility='hidden';return}
 const m=new DOMMatrix().scale(K,K,1).translate(-200,0).multiply(new DOMMatrix(p)).scale(1200/1440,776/(743.4*K),1)
 s.cssText=`left:0;top:0;visibility:visible;filter:brightness(${Math.min(1,i/LAST*1.1)});transform:${m}`}
async function openLid(){if(calm||ask.has('u')||scrollY>40){drawLid(await lap(LAST));return}
 screen_.style.visibility='hidden';drawLid(await lap(0));const all=await Promise.all(PINS.map((_,i)=>lap(i)));if(all.some(m=>!m)){drawLid(all[LAST]);pin(LAST);return}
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
// камера: что обязано быть видно [x,y,ш,в], к какому краю прижать, предел увеличения
const CAM={meet:[[48,40,640,730],0,0,1.3],corner:[[1036,560,404,415],1,1,1.6],full:[[110,72,1220,893],.5,0,1.35],chat:[[112,84,374,580],0,0,1.7],stage:[[470,140,532,560],.5,0,1.7],low:[[112,268,374,600],0,1,1.7]}
const MOVES=[[.12,.85,'meet'],[1.4,1.8,'corner'],[2.3,2.75,'full'],[2.85,3.2,'chat'],[4.75,5.1,'stage'],[6.3,6.6,'low'],[7.95,8.65,'end']]
const LEN=8.8;document.documentElement.style.setProperty('--len',LEN)
let W,H,cams
function measure(){W=view.clientWidth;H=view.clientHeight
 const top=title.offsetTop+title.offsetHeight+clamp(H*.045,24,48),rest=(y,h)=>{const s=Math.min(1080,W/1.2,h/.94)/1440;return {s,x:720,y:(H/2-y)/s}}
 cams={rest:rest(top,H-top-16),end:rest(0,H*.8)};{const e=cams.end;e.y=(H/2-(H-1300*e.s)/2)/e.s}
 for(const n in CAM){let [[x,y,w,h],ax,ay,max]=CAM[n==='full'&&W<760?'chat':n];const s=Math.max(Math.min(W/w,H/h,max),W/1420),vw=W/s,vh=H/s
  let cx=mix(x+vw/2,x+w-vw/2,ax),cy=mix(y+vh/2,y+h-vh/2,ay)
  if(vw<1440)cx=clamp(cx,10+vw/2,1430-vw/2);else cx=720
  if(vh<955)cy=clamp(cy,10+vh/2,965-vh/2);else cy=487
  cams[n]={s,x:cx,y:cy}}}
function camera(u){let a=cams.rest;for(const [from,to,n] of MOVES){if(u<=from)break;const t=io(part(u,from,to)),b=cams[n];a={s:Math.exp(mix(Math.log(a.s),Math.log(b.s),t)),x:mix(a.x,b.x,t),y:mix(a.y,b.y,t)}}return a}

let line=-1
function speak(u){const i=SAY.findIndex(s=>u>=s[0]&&u<s[2])
 if(i!==line){line=i;said.classList.toggle('in',i>=0);if(i>=0)said.innerHTML=FACE[SAY[i][3]]+'<span>'+SAY[i][4].split(' ').map(w=>`<i>${w}</i>`).join(' ')+'</span>'
  document.querySelectorAll('.tile').forEach(t=>t.classList.toggle('on',i>=0&&+t.dataset.who===SAY[i][3]))}
 if(i>=0){const w=said.querySelectorAll('i'),n=Math.ceil(part(u,SAY[i][0]-.02,SAY[i][1])*w.length);w.forEach((e,j)=>e.classList.toggle('in',j<n))}}

function render(u){
 const c=camera(u);world.style.transform=`translate(${(W/2-c.x*c.s).toFixed(2)}px,${(H/2-c.y*c.s).toFixed(2)}px) scale(${c.s.toFixed(5)})`
 const h=part(u,.05,.4);title.style.opacity=1-h;title.style.transform=`translateY(${-h*60}px)`
 speak(u)
 // Ланси: карточка выезжает из угла, курсор жмёт, окно вырастает из круга
 const a=out(part(u,1.62,1.85)),press=part(u,2.16,2.2)-part(u,2.22,2.26),go=part(u,2.3,2.4),op=io(part(u,2.32,2.72))
 card.style.opacity=clamp(a*2)*(1-go);card.style.transform=`translateY(${(1-a)*40}px) scale(${mix(.9,1,a)})`
 orb.style.opacity=1-part(u,2.34,2.44)
 app.style.opacity=op>0?clamp(op*4):.004;app.style.transform=op<1?`scale(${mix(.05,1,op)})`:'none'
 const m=io(part(u,1.85,2.14));arrow.style.opacity=part(u,1.85,1.92)*(1-part(u,2.32,2.4));arrow.style.transform=`translate(${mix(1330,1152,m)}px,${mix(760,856,m)}px) scale(${1-press*.15})`
 card.style.filter=press>0?`brightness(${1-press*.06})`:''
 if(op>0||u>2){let T=TIME[0][1];for(let i=1;i<TIME.length;i++)if(u>=TIME[i-1][0])T=mix(TIME[i-1][1],TIME[i][1],part(u,TIME[i-1][0],TIME[i][0]));let i=0;while(i<f.length-1&&f[i+1][0]<=T)i++;if(i!==now)paint(i)}
}
let u=0,busy=false
const goal=()=>clamp((scrollY-show.offsetTop)/H,0,LEN)
function tick(){const g=goal(),d=g-u;u=calm||Math.abs(d)<.0008?g:u+d*.2;render(u);if(u!==g)requestAnimationFrame(tick);else busy=false}
const wake=()=>{if(!busy){busy=true;requestAnimationFrame(tick)}}
function fit(){measure();u=ask.has('u')?+ask.get('u'):goal();render(u)}
fit();addEventListener('resize',fit);document.fonts.ready.then(fit)
if(!ask.has('u'))addEventListener('scroll',wake,{passive:true})
new IntersectionObserver(([e])=>document.querySelectorAll('.tile video').forEach(v=>e.isIntersecting?v.play().catch(()=>{}):v.pause())).observe(show)
openLid();const ready=loadUi().then(()=>{document.documentElement.dataset.ready=1})
