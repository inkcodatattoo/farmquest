/* FarmQuest • Campo visual. Coordenadas lógicas = 1/2 do mapa de 1254 px.
   Sem relógio agrícola, persistência ou efeitos na economia. */
const names=['Sol claro','Chuva','Ventania','Calor','Seca']
const art=['23_sol_claro','24_chuva','25_ventania','26_calor','27_seca']
const asset=i=>'/climas/'+art[i]+'.png'
const W=627, TAU=2*Math.PI, {sin,cos,floor,round}=Math
const mod=(x,n)=>((x%n)+n)%n
const clamp=x=>Math.max(0,Math.min(1,x))
const smooth=x=>x*x*(3-2*x)
let seed=18372
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function layer(w=W,h=W){
 const el=document.createElement('canvas');el.width=w;el.height=h
 const ctx=el.getContext('2d');ctx.imageSmoothingEnabled=false;return ctx
}
function init(map){
 const bg=map.querySelector('img'),ctx=layer(),fx=ctx.canvas
 fx.className='fq-sky';fx.setAttribute('aria-hidden','true')
 const css=document.createElement('style')
 css.textContent=[
 '.fq-sky{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;image-rendering:pixelated}',
 '.fq-climate{position:absolute;left:74.16%;top:4.55%;width:13.2%;height:4.3%;border:0;padding:0;cursor:pointer;background:transparent;color:#592909;display:flex;align-items:center;justify-content:space-around;font:900 1.74cqw Georgia,serif;white-space:nowrap}',
 '.map .fq-climate img{width:32%;height:auto;image-rendering:pixelated;flex:none}',
 '.fq-climate:focus-visible,.fq-climate:hover{outline:2px solid #fff09d;border-radius:4px}',
 '.fq-list{position:absolute;right:11.6%;top:10.8%;z-index:20;background:#ffe3aa;border:3px solid #53250e;box-shadow:inset 0 0 0 2px #dc8e36,0 4px 0 #31130b60;border-radius:9px;padding:7px;width:min(198px,76%);max-height:80%;overflow:auto;color:#481c09;font:bold 15px Georgia;text-align:center}',
 '.fq-list button{display:flex;align-items:center;gap:9px;padding:4px 9px;width:100%;border:1px solid transparent;background:none;color:inherit;border-radius:5px}',
 '.fq-list button[aria-pressed=true]{color:white;background:#385b18}.fq-list button:hover,.fq-list button:focus-visible{border-color:#b65b1a;background:#ffcb65;color:#442200}',
 '.map .fq-list img{width:32px;height:32px;image-rendering:pixelated}',
 '.fq-list strong{display:block;margin:4px 0 6px}',
 '.map .turnip-sprite img{translate:var(--fq-sway,0px) 0}'
 ].join('\n')
 document.head.append(css)
 const btn=document.createElement('button'),list=document.createElement('div')
 btn.type='button';btn.className='fq-climate';btn.title='Testar clima';btn.setAttribute('aria-expanded','false')
 list.className='fq-list';list.hidden=true;list.innerHTML='<strong>Teste de clima</strong>';list.id='fq-weather-options';btn.setAttribute('aria-controls',list.id)
 const symbol=i=>'<img alt="" src="'+asset(i)+'">'+names[i]
 function toggle(open){list.hidden=!open;btn.setAttribute('aria-expanded',String(open))}
 const media=matchMedia('(prefers-reduced-motion: reduce)')
 const weights=[1,0,0,0,0],from=weights.slice()
 let target=0,elapsed=1,t=0,stamp=0,raf=0,lastSway=0
 function choose(i){
  if(i!==target){for(let j=0;j<5;j++)from[j]=weights[j];elapsed=0;target=i}
  btn.innerHTML=symbol(i);btn.setAttribute('aria-label','Testar clima · '+names[i])
  options.forEach((o,n)=>o.setAttribute('aria-pressed',String(n===i)));toggle(false)
 }
 const options=names.map((n,i)=>{
  const o=document.createElement('button');o.type='button';o.innerHTML=symbol(i)
  o.onclick=()=>{choose(i);btn.focus({preventScroll:true})};list.append(o);return o
 })
 btn.onclick=()=>toggle(list.hidden)
 document.addEventListener('pointerdown',e=>{if(!btn.contains(e.target)&&!list.contains(e.target))toggle(false)})
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!list.hidden){toggle(false);btn.focus()}})
 map.append(fx,btn,list);choose(0)
 // O sol está impresso na barra. Reaproveita a textura vazia do mesmo campo.
 const badge=layer(60,54)
 badge.drawImage(bg,1019,57,60,54,0,0,60,54)
 Object.assign(btn.style,{backgroundImage:'url('+badge.canvas.toDataURL()+')',backgroundSize:'36.2% 100%',backgroundRepeat:'no-repeat',imageRendering:'pixelated'})
 const beds=Array.from(map.querySelectorAll('.bed'));const zone=new Path2D()
 zone.rect(0,70,627,470);zone.rect(9,72,89,33);zone.rect(6,106,57,56)
 zone.rect(563,77,59,102)
 const terrain=layer();terrain.drawImage(bg,0,0,W,W)
 const pixels=terrain.getImageData(0,0,W,W),d=pixels.data
 const water=new Uint8Array(W*W),glints=[]
 for(let y=0;y<W;y++)for(let x=0;x<W;x++){
  const k=y*W+x,i=k*4,r=d[i],g=d[i+1],b=d[i+2]
  if(x<175&&b>g+17&&g>r+15&&y>108&&y<515){
   water[k]=1
   if(y>150&&x>23&&x<140&&rnd()<.007)glints.push([x,y,rnd()*6])
  }
  // Só a vegetação muda para palha. Não cobre construções ou canteiros.
  if(g>r*1.09&&g>b*1.35&&g>40&&!(x>=279&&x<518&&y>=251&&y<417)){
   d[i]=Math.min(249,g*1.31+12);d[i+1]=g*.94+6;d[i+2]=g*.33
   d[i+3]=Math.min(236,110+g*.9)
  }else d[i+3]=0
 }
 terrain.putImageData(pixels,0,0)
 function ground(x,y){
  return (x>164&&x<545&&y>126&&y<204)||(x>292&&x<523&&y>220&&y<245)||
  (x>182&&x<551&&y>423&&y<439)||(x>157&&x<264&&y>468&&y<518)||
  (x>303&&x<410&&y>466&&y<517)||(x>238&&x<264&&y>240&&y<410)
 }
 const drops=Array.from({length:465},()=>{const y=76+rnd()*755,x=5+rnd()*650,z=(y-76)/524
 return {x,y,z,phase:rnd(),period:.58+rnd()*.36,water:water[floor(y)*W+floor(x)]&&x<W,hit:ground(x,y)||(x>282&&x<512&&y>256&&y<329)}})
 const leaves=Array.from({length:72},()=>({x:rnd(),y:88+rnd()*437,s:rnd()*TAU,speed:75+rnd()*130}))
 const air=Array.from({length:30},(_,j)=>({x:157+(j%6)*69+rnd()*46,y:[168,210,309,427,518][floor(j/6)]+rnd()*20,p:rnd()}))
 const clouds=Array.from({length:4},(_,j)=>{
  const c=layer(216,90);c.fillStyle='#27364b'
  for(let l=0;l<10;l++){
   const x=33+rnd()*150,y=27+rnd()*36,r=16+rnd()*29
   for(let h=-r;h<r;h+=4){let a=round(Math.sqrt(r*r-h*h)/4)*4;c.fillRect(round(x-a),round(y+h*.55),a*2,3)}
  }
  return {c:c.canvas,x:j*220,y:90+112*j,speed:12+rnd()*8}
 })
 function line(c,x,y,u,v,col,w=1){
  c.fillStyle=col;let n=Math.max(Math.abs(u-x),Math.abs(v-y),1)
  for(let j=0;j<=n;j++)c.fillRect(round(x+(u-x)*j/n),round(y+(v-y)*j/n),w,w)
 }
 const cracks=layer()
 function split(x,y,angle,len,level){
  for(let j=0;j<len;j++){
   const a=angle+(rnd()-.5)*1.55,u=round(x+cos(a)*(5+rnd()*7)),v=round(y+sin(a)*(3+rnd()*5))
   if(!ground(u,v))break
   line(cracks,x,y+1,u,v+1,'#efc375');line(cracks,x,y,u,v,'#713f20',level&&j<2?2:1)
   if(level&&j%3===1)split(u,v,a+(rnd()<.5?-1:1)*1.35,3,0)
   x=u;y=v
  }
 }
 for(const [x,y] of [[201,141],[298,180],[412,162],[513,191],[347,483],[183,504],[242,429],[373,432],[472,233],[247,303],[468,139],[231,185]]){
  for(let j=0;j<3;j++)split(x,y,j*TAU/3+rnd(),4,1)
 }
 function box(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(round(x),round(y),w,h)}
 function sparkle(x,y,r){
  box(x-r,y,2*r+1,1,'#fff9ba');box(x,y-Math.ceil(r/2),1,Math.ceil(r/2)*2+1,'#fffedd')
 }
 function shade(a,speed){
  ctx.globalAlpha=a
  for(const q of clouds)ctx.drawImage(q.c,round(mod(t*q.speed*speed+q.x,860)-220),q.y)
 }
 function sunny(a){
  ctx.globalAlpha=a*.085;box(0,70,W,470,'#ffeb75');shade(.14*a,1)
  for(const [x,y,p] of glints){
   const q=sin(t*2.8+p*7)
   if(q<.6)continue
   ctx.globalAlpha=(q-.6)*2.45*a;box(x-3,y+2,7,1,'#91fafa');sparkle(x,y,round(q*4))
  }
 }
 function rain(a,small){
  ctx.globalAlpha=a*.34;box(0,70,W,470,'#172c59');shade(.26*a,2.1)
  for(let j=0;j<(small?255:465);j++){
   const q=drops[j],p=mod(t/q.period+q.phase,1),k=p/.82
   if(k<1){
    const x=q.x+54*(1-k),y=q.y-320*(1-k)-floor(q.z*9)-5,l=5+floor(q.z*9)
    if(y<55||y>539)continue
    ctx.globalAlpha=a*(.36+.43*q.z)*Math.min(1,k*6)
    for(let h=0;h<l;h+=4)box(x-floor(h/5),y+h,1,Math.min(4,l-h),'#bbe4ff')
    box(x-floor(l/5),y+l,1,2,'#f4ffff')
   }else if(q.water||q.hit){
    const u=(p-.82)/.18,x=q.x-2,y=q.y,r=round(2+u*6)
    ctx.globalAlpha=a*(1-u)*.94
    if(q.water){box(x-r,y,2,1,'#daf8ff');box(x+r,y,2,1,'#daf8ff');box(x-r/2,y+2,r,1,'#daf8ff');box(x-r/2,y-2,r,1,'#daf8ff')}
    else{box(x-3,y,6,1,'#83adca');for(let s of [-1,1])box(x+s*r*.67,y-sin(u*3.14)*3,2,1,'#d5f5ff')}
   }
  }
 }
 function wind(a,small){
  ctx.globalAlpha=.08*a;box(0,70,W,470,'#b4e8db');shade(.22*a,5)
  for(let j=0;j<9;j++){
   const x=mod(t*(98+j*6)+j*179,851)-124,y=115+j*49+16*sin(t+j)
   ctx.globalAlpha=a*.8
   for(let h=0;h<86;h+=2){
    const v=h<56?y+3*sin(h*.08):y-7+7*cos((h-56)*.17)
    box(h<56?x+h:x+56+10*sin((h-56)*.17),v,2,2,'#efffcf')
    if(h>14&&h<53)box(x+h,v+4,2,1,'#d7efbf')
   }
  }
  for(let j=0;j<(small?36:60);j++){
   const q=leaves[j],s=t*3+q.s,x=mod(q.x*720+t*q.speed+23*sin(s*.65),720)-40,y=q.y+sin(s)*17+9*cos(s*1.4)
   const w=y>325?3:2,dy=round(sin(s*1.6)*w),h=round(cos(s)*w)
   ctx.globalAlpha=.27*a;box(x-2,y+10,5,2,'#2e2411')
   ctx.globalAlpha=.96*a
   line(ctx,x-2,y+dy,x+3,y-dy,'#563912',w+1)
   line(ctx,x-2,y+dy-1,x+2,y-dy-1,j%3===0?'#fba334':'#bfdb42',w)
   box(x-2,y-1,4,w,j%3===0?'#fba334':'#bfdb42');box(x+h,y-1,2,w,'#ffe979')
  }
 }
 function hot(a){
  ctx.globalAlpha=.21*a;box(0,70,W,470,'#ffac24')
  ctx.globalAlpha=.07*a;box(0,70,W,470,'#ffeb85')
  for(let j=0;j<air.length;j++){
   const q=air[j],p=mod(q.p+t*.48,1),y=q.y-39*p
   if(j%6===2){ctx.globalAlpha=a*Math.pow(sin(p*Math.PI),6);sparkle(q.x,y,3);continue}
   ctx.globalAlpha=a*.78*sin(p*Math.PI)
   for(let l=0;l<2+(j%2);l++)for(let h=0;h<21;h+=2){
    const dx=round(2.2*sin(h*.32+t*5+q.p*9)),x=q.x+l*6+dx
    box(x,y-h,2,2,'#e86815');box(x+1,y-h,1,2,'#fff2a0')
   }
  }
 }
 function dry(a,small){
  ctx.globalAlpha=a;ctx.drawImage(terrain.canvas,0,0)
  ctx.globalAlpha=.16*a;box(0,70,W,470,'#dc9251')
  ctx.globalAlpha=.88*a;ctx.drawImage(cracks.canvas,0,0)
  for(let j=0;j<(small?38:72);j++){
   const q=leaves[j],x=mod(q.x*716+t*q.speed*.24,716)-47,y=q.y+sin(t*2+q.s)*4
   if(x<142||y<115)continue
   ctx.globalAlpha=a*(.42+.29*sin(q.s+2*t));box(x,y,3,2,'#ffe4a5')
   if(j%5===0){ctx.globalAlpha=.32*a;box(x-18,y+4,33,3,'#ffd48a');box(x-7,y+1,15,3,'#ffdd93');box(x-26,y+6,13,2,'#ecba6e')}
  }
 }
 const render=[sunny,rain,wind,hot,dry]
 function frame(now){
  if(!map.isConnected)return
  raf=requestAnimationFrame(frame)
  const small=window.innerWidth<620,dt=(now-stamp)/1000
  if(dt<(small?1/25:1/32))return
  stamp=now
  if(media.matches&&elapsed===1&&fx.dataset.still)return
  const delta=Math.min(.1,dt)
  if(!media.matches){t+=delta;if(fx.dataset.still)delete fx.dataset.still}else fx.dataset.still='1'
  elapsed=Math.min(1,elapsed+delta/1.15)
  ctx.clearRect(0,0,W,W);ctx.save();ctx.clip(zone,'evenodd')
  const blend=smooth(elapsed)
  for(let j=0;j<5;j++){
   const a=weights[j]=from[j]*(1-blend)+(target===j?blend:0)
   if(a>.002)render[j](a,small)
  }
  ctx.restore();for(let i=10;i<20;i++)if(!beds[i]||beds[i].style.backgroundImage.includes('background.webp'))ctx.clearRect(289+(i%5)*48,336+41*floor((i-10)/5),25,30)
  const sway=round(weights[2]*(1+sin(t*6)+.7*sin(t*9)))
  if(lastSway!==sway){map.style.setProperty('--fq-sway',sway+'px');lastSway=sway}
 }
 function resume(){cancelAnimationFrame(raf);stamp=performance.now();if(!document.hidden)raf=requestAnimationFrame(frame)}
 document.addEventListener('visibilitychange',resume);resume()
}
function start(){
 const map=document.querySelector('.map'),bg=map?.querySelector('img')
 if(!bg){if(performance.now()<30000)requestAnimationFrame(start);return}
 if(bg.complete&&bg.naturalWidth)init(map);else bg.addEventListener('load',()=>init(map),{once:true})
}
start()

