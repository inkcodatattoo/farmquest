export function fitHair(src:Uint8ClampedArray,hat:Uint8ClampedArray,m:number,k:number,h:number){
const back=new Uint8ClampedArray(src.length),front=new Uint8ClampedArray(src.length),shadow=new Uint8ClampedArray(src.length)
let rim=new Int16Array(800)
for(let x=0;x<800;x++)for(let y=365;y>=0;y--)if(hat[4*((y+160)*800+x)+3]){rim[x]=y;break}
const added=h>=7;let original=h;if(added)h=h===7?2:3;
const tail=!m&&k===4
const L=m?[0,217,225,209,208,222,213,213,209,234][k]:[0,215,214,190,245,210,208,213,220,190,199][k]
const R=m?[0,553,552,560,558,550,555,557,562,547][k]:[0,579,586,582,572,575,579,576,575,591,589][k]
for(let y=0;y<600;y++)for(let x=0;x<800;x++){
let p=(800*y+x)*4
if(tail&&x<275){
let dy=({2:49,3:15,5:57} as Record<number,number>)[h],v=y-dy,u=x-Math.round(Math.max(0,319-v)*({2:.36,3:.44,5:.50} as Record<number,number>)[h])
if(v>=175&&v<466&&u>=110&&u<(v<316?235:254)&&u>=(v<238?170:110)&&v>=218-(u-180)*.63){
let i=4*(800*v+u);back.set(src.subarray(i,i+4),p)
}}
if(y<160||y<=rim[x])continue
// Refit the upper side lock using its own pixels, preserving its lower length.
if(!m&&x>=520){
  let ease=(t:number)=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
  let factor=.68+.32*ease((y-265)/103);
  let u=520+Math.round((x-520)/factor);
  if(u>=800)continue;let a=(y*800+u)*4;
  let edge=original===5?565:original===3?578:original===8?585:original===7?577:585;
  let floor=original===5?246:original===7?230:232;
  let lower=floor+Math.max(0,x-edge)*.88+Math.max(0,x-550)*.18;
  if((y<lower&&(!rim[x]||x>edge))||!src[a+3])continue;
  let dest=(k===10&&y<416&&x>563)?back:front;
  dest.set(src.subarray(a,a+4),p);continue
}
if(!src[p+3])continue;
if(added&&(!rim[x]&&y<300))continue
if(tail&&x<(y<315?235:265))continue
let t=Math.max(0,y-(h===3?248:279)),left=L-Math.floor(t*.72),right=R+Math.floor(t*.46)
if(y<380&&(x<left||x>right||(!rim[x]&&y<(h===5?290:260))))continue
if(m&&(h===3||h===5)&&y<350&&(x<233-Math.min(5,Math.floor(t*.10))+Math.max(0,Math.floor((y-296)*.4))||x>548+Math.min(5,t*.1)))continue
if(!m&&k===4&&x>570&&y<325)continue
if(y<320&&((x<(m?243:245)&&y<260)||(x>(m?538:553)&&y<271)))continue
let edgeY=h===3?238:h===5?263:251
let spread=Math.max(0,y-edgeY)
let leftEdge=(m?234:228)-Math.floor(spread*(m?.08:.32)),rightEdge=(m?545:560)+Math.floor(spread*(m?.07:.21))
if(y<370&&(x<leftEdge||x>rightEdge))continue
if(!m&&h===3&&y<375){
let l=238-Math.floor(Math.max(0,y-305)*.23)
if(k===9||k===1||k===3||k===10)l-=Math.floor(Math.max(0,y-292)*.30)
if(x<l||x>565+Math.floor(Math.max(0,y-297)*.24))continue
}
if(m&&h===5&&y<334&&(x<236||x>545))continue
let dest=(!m&&((k===5&&x<245)||(k===10&&y<416&&(x<240||x>563))||(k===6&&y<400&&x<234)))?back:front
dest.set(src.subarray(p,p+4),p)
}
for(let layer of [back,front]){
let seen=new Uint8Array(480000)
for(let j=0;j<480000;j++){
if(seen[j]||!layer[4*j+3])continue
let q=[j];seen[j]=1
for(let i=0;i<q.length;i++){let b=q[i];for(let a of [b-1,b+1,b-800,b+800,b-799,b+799,b-801,b+801])if(!seen[a]&&layer[4*a+3]){q.push(a);seen[a]=1}}
if(q.length<130)for(let b of q)layer[4*b+3]=0
}}
if(tail)for(let y=180;y<510;y++)for(let x=96;x<266;x++){
let p=(800*y+x)*4
if(back[p+3]&&!back[p+3200*4+3]&&!back[p-3200*4+3])back[p+3]=0
}
if(tail)for(let y=190;y<510;y++)for(let x=98;x<266;x++){
let p=(800*y+x)*4
if(back[p+3]&&(!back[p-3200*5+3]||!back[p-20+3]||!back[p+20+3]))back.set([60,25,17,255],p)
}
if(!m && k){
  // Close short breaks between adjacent strands immediately below the brim.
  for(let y=170;y<264;y++){
    const alpha=(x:number)=>front[4*(800*y+x)+3]>120;
    for(let x=260;x<600;){
      if(alpha(x)){x++;continue}
      let first=x;
      while(x<600&&!alpha(x))x++;
      if(first===260||x===600||x-first>47)continue;
      for(let u=first;u<x;u++){
        let d=y-rim[u];
        if(d<1||d>36||!rim[u])continue;
        let target=(800*y+u)*4;
        let sy=rim[u]-1;
        while(sy>rim[u]-70&&src[(800*sy+u)*4+3]<150)sy--;
        let from=4*(800*sy+u);
        let sample=src;
        if(src[from+3]<150){sample=front;from=4*(800*y+(u-first<x-u?first-1:x))}
        for(let c=0;c<3;c++)front[target+c]=Math.round(sample[from+c]*.84);
        front[target+3]=255;
      }
    }
  }
}
for(let x=160;x<655;x++)if(rim[x]>150)for(let y=rim[x]+1;y<=rim[x]+21;y++){
  let i=(y*800+x)*4,d=y-rim[x],a=d<6?102:d<12?72:d<17?43:20;
  if(front[i+3]>125||(back[i+3]>125&&(x<240||x>565)))shadow.set([51,23,18,a],i)
}
return {back,front,shadow}
}
