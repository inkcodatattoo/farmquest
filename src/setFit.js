const offsets=[[40,3,-30,32,16,21],[38,-5,-4,22,16,5],[34,-6,-4,20,16,6],[30,-13,-13,17,13,0],[17,-11,-4,13,3,1],[30,-5,-4,19,14,2],[37,-3,-7,23,16,6],[25,-20,0,11,14,-11],[22,-10,-3,14,7,1],[19,-22,2,10,14,-11],[27,-7,-4,21,15,3],[41,2,-32,30,21,5],[15,-9,-15,19,1,-3],[13,-15,-12,17,4,-3],[13,-8,-16,19,0,2],[12,-10,-10,18,0,2],[15,-8,-10,17,1,4],[11,-12,-12,17,-1,-3],[11,-14,-13,14,-2,-8],[12,-11,-11,18,-1,-1],[35,0,-25,26,18,4]];
export function render(i,j,body,hair,coat,hat,lining){
const a=new Uint8ClampedArray(800*760*4),m=i>10,dx=offsets[i][2*j],dy=offsets[i][2*j+1];
function over(b,s,t){
 const u=b[s+3];if(!u)return;
 if(u>=245||!a[t+3]){a[t]=b[s];a[t+1]=b[s+1];a[t+2]=b[s+2];a[t+3]=u>=245?255:u;return}
 let back=a[t+3]*(1-u/255),sum=u+back;
 for(let c=0;c<3;c++)a[t+c]=(b[s+c]*u+a[t+c]*back)/sum;
 a[t+3]=sum;
}
let cuffEnd=800;
if(j===1){
 const limit=[539,587,600,580,592,601,584,605,568,605,599,527,562,576,572,578,537,575,575,574,539][i]-dx;
 cuffEnd=limit-2+dx;
 const start=m?249:255;
 hat=new Uint8ClampedArray(hat);
 for(let y=start-13;y<350;y++){
   const v=y-start;
   const cap=limit-(v<4?11:v<14?8:v<27?4:v<52?0:v<61?2:5);
   for(let x=cap-17;x<637;x++){
    let t=4*(y*800+x);if(!hat[t+3])continue;
    const d=Math.max(cap-1-x,Math.round((m?260:266)-y-Math.max(0,x-limit)*.33-Math.max(0,x-limit-15)*.3));
    if(d<0){hat[t+3]=0;continue}
    if(d>=17)continue;
    let shade=d<6?.94:d<9?.62:d<13?.34:.13;
    for(let c=0;c<3;c++)hat[t+c]=hat[t+c]*(1-shade)+[34,8,5][c]*shade;
   }
 }
}
const rim=new Int16Array(800);
for(let x=70;x<720;x++)for(let y=530;y>40;y--)if(hat[((y-dy)*800+x-dx)*4+3]>100){rim[x]=y;break}
if(hair){
 if(i===4||i===8||i===16){
  const sx=i===4?26:i===8?(j===1?-71:-54):(j===1?-24:-11),sy=i===4?(j===2?117:94):i===8?(j===1?182:159):(j===1?191:169);
  for(let y=0;y<(i===4?466:220);y++)for(let x=105;x<420;x++){
   let keep;
   if(i===4)keep=y>55&&x<(y<195?286:y<238?265:y<278?237:y<313?222:y<346?245:270);
   
   if(i===8)keep=x>=150&&x<394&&y<(x<201?193:x<217?160:x<226?170:x<237?177:x<249?182:x<270?185:x<289?181:174);
   if(i===4&&j===2&&y<153&&x+sx<(y<111?222:y<128?199:y<145?183:168))keep=false;
   if(i===16)keep=y<(x<203?164:x<216?163:x<239?157:x<255?148:x<272?134:115)&&x<343;
   if(keep){
 let t=4*(800*(y+160+sy)+x+sx);
 over(hair,4*(800*y+x),t);
 if(((i===8&&x>=217)||i===16)&&a[t+3]&&y>(i===8?(x<226?162:x<237?169:x<249?174:x<270?177:x<289?173:166):(x<203?156:x<216?155:x<239?149:x<255?140:x<272?126:107))){
 for(let c=0;c<3;c++)a[t+c]=a[t+c]*.32+[26,12,9][c]*.68
 }
 }
  }
 }
 if(i===10||i===5)for(let y=280;y<600;y++)for(let x=100;x<700;x++){
 if(i===5&&x>=(y<405?239:345))continue;
 if(i===10&&((y>=325&&y<366&&x>=250&&x<=263)||(y>=370&&y<452&&x>=321&&x<371)))over(hair,4*(800*y+x-(x<300?12:42)),4*((y+160)*800+x));
 over(hair,4*(800*y+x),4*((y+160)*800+x))}
}
for(let y=232;y<760;y++){
 for(let x=160;x<650;x++){
  let t=(y*800+x)*4;
  if(y<(m?590:610)){if(body[t+3]>=110||!a[t+3])over(body,t,t);}
  else if(y<(m?682:694)&&x>=(m?327:342)&&x<(m?450:460))over(body,t,t);
  if(y>=(m?583:603)&&y<(m?602:622)&&a[t+3]<228&&x>=(m?333:354)&&x<=(m?442:454))over(body,(y*800+392)*4,t);
  if(coat[t+3])over(coat,t,t);
 }
}
if(hair)for(let y=245;y<760;y++)for(let x=90;x<710;x++){
 let t=(y*800+x)*4,s=t-512000;if(!hair[s+3])continue;
 if(i===4&&x<(y<424?239:y<497?243:290))continue;
 if(i===8&&x<(y<383?227:215))continue;
 if(i===16&&x<213&&y<366)continue;
 if(i===10&&y>=550)continue;
 if(i===5&&x<(y<565?239:345)&&y>=440)continue;
 if(y<502){
   // O contorno oculto acompanha a copa. A curva varia com o volume lateral.
   const L=[0,223,223,211,219,214,219,203,208,196,208,0,213,209,207,208,213,209,206,204,214][i];
   const R=[0,593,600,599,598,600,598,606,599,607,600,0,577,575,573,579,573,577,581,578,568][i];
   let xl=L-7*Math.floor(Math.max(0,y-364)/19);
   let xr=R+7*Math.floor(Math.max(0,y-358)/21);
   if(i===7||i===9||i===17||i===18||i===13){
     const topWidth=R-(i===7||i===9?20:14);
     xr=Math.min(xr,topWidth+Math.floor(Math.max(0,y-305)/15)*6);
   }
   if(i===12&&y<406)xr=Math.min(xr,y<325?550:y<338?555:y<350?561:y<360?567:y<373?560:y<384?553:y<396?564:571);
   if(j===1){const down=y-dy-(m?299:305);const drift=down<=0?0:Math.floor(down/9)*5;xr=Math.min(xr,cuffEnd+drift)}
   if(j===0&&y<482&&i!==4&&i!==8&&i!==16){
    const l=(m?194:189)+dx;xl=Math.max(xl,l-Math.floor(Math.max(0,y-dy-369)/12)*5);
   }
   
   if(j===0&&i===9&&y<399)xl=Math.max(xl,202);
   if(j===0&&i===17&&y<440)xl=Math.max(xl,200);
   if((j===0||j===2)&&i===18&&y<448)xl=Math.max(xl,205);
   if(j===0&&i===14&&y<446)xl=Math.max(xl,191);
   if(j===1&&i===19&&y<467)xl=Math.max(xl,202);
   if(j===1&&i===17&&y<375)xr=Math.min(xr,573);
   if(j===1&&i===18&&y<351)xr=Math.min(xr,574);
   if(j===1&&i===19&&y<350)xr=Math.min(xr,573);
   if(j===0&&i===19&&y<420)xl=Math.max(xl,194);
   const insideTie=j===1&&x-dx>209&&x-dx<291&&y-dy>304&&y-dy<377&&rim[x]>=y-12&&rim[x]-y<=64;
   if(j===1&&x-dx>228&&x-dx<276&&y-dy>328&&y-dy<371&&rim[x]>y&&!hat[((y-dy)*800+x-dx)*4+3]){
      if(hair[s+3]>160){ for(let c=0;c<3;c++)a[t+c]=.54*hair[s+c]+.46*[35,13,7][c];a[t+3]=255 }
      continue;
   }
   if(!insideTie&&(y<=rim[x]-4||(!rim[x]&&y<369+dy)||x<xl||x>xr))continue;
   if(!insideTie&&(x<xl+6||x>xr-6)&&hair[s+3]>184&&!a[t+3]){
       let step=x<xl+6?-7:7;
       if(hair[s+step*4+3]>128){
          for(let c=0;c<3;c++)a[t+c]=hair[s+c]*.38+[25,12,12][c]*.62;
          a[t+3]=255;continue;
       }
   }
 }
 over(hair,s,t);
}
const silhouette=j===1?null:a.slice();for(let x=70;x<720;x++){
 let edge=rim[x];if(!edge)continue;
 for(let y=40;y<=edge;y++)over(hat,((y-dy)*800+x-dx)*4,(y*800+x)*4);
 if(j!==1&&lining){
  const bee=j===2,u=x-dx,right=u+(m?13:0);
  const smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
  const turn=smooth((right-423)/163),left=smooth((282-u)/106);
  const depth=Math.round(bee?4+29*turn+11*left:32*smooth((right-420)/158));
  const lap=Math.round(bee?34*Math.max(smooth((right-552)/34),smooth((234-u)/36)):37*smooth((right-548)/34));
  let contact=edge;
  for(let y=edge+1-lap;y<=edge+115;y++){
    let k=(y*800+x)*4,src=((y-dy)*800+u)*4;
    if(!lining[src+3])continue;
    if(y<=edge+depth||a[k+3]<110){
        if(y<=edge&&lining[src+3]<190)continue;
        const front=y<=edge+depth;
        over(lining,src,k);
        if(y>edge+depth&&!bee&&a[k]>98&&a[k+1]>49){
          a[k]*=1.16;a[k+1]*=1.22;a[k+2]*=1.16;
        }
        const d=y-edge;
        if(d>0&&lining[src+3]>150){
          const seal=front&&depth>=3&&a[(edge+depth+1)*3200+x*4+3]>100;
          let seam=0;
          if(!front){
            for(let n=1;n<=7;n++){
              if(silhouette[k-4*n+3]>140||silhouette[k+4*n+3]>140||silhouette[k+3200*n+3]>140){seam=n<=4?.84:.35;break}
            }
          }
          const occlusion=front?.16*(1-smooth(d/9))+(seal?.65:.05)*smooth((d-depth+7)/6):Math.max(.06,seam);
          const ink=bee?[48,17,5]:[33,6,9];
          for(let c=0;c<3;c++)a[k+c]-=Math.max(0,a[k+c]-ink[c])*occlusion;
        }
        if(y<=edge+depth)contact=Math.max(contact,y)
    }
  }
  edge=contact;
 }
 if(j===1&&x-dx<283)continue;const side=Math.min(1,Math.max(0,Math.min(x-(j===1?202:158),(j===1?626:664)-x)/72));for(let d=1;d<=(j===2?22:16);d++){
 let t=((edge+d)*800+x)*4;if(!a[t+3])break;
 let alpha=(j!==1&&edge>rim[x]&&d<=4?.49:d<=5?.32:d<=10?.21:d<=16?.11:.055)*side;
 if(j!==1){
    const strand=hair&&hair[t-512000+3]>128;
    const dist=Math.floor((d-1)/3)*3;
    alpha=side*(strand?.50:.32)*Math.max(0,1-dist/(j===2?18:15))**1.65;
 }
 for(let c=0;c<3;c++)a[t+c]=a[t+c]*(1-alpha)+[52,18,15][c]*alpha
 }}
// Retain the contiguous silhouette. A fringe outside the main sprite is not a separate item.
let seen=new Uint8Array(800*760),queue=new Int32Array(800*760);
let n=1;queue[0]=800*500+411;seen[queue[0]]=1;
for(let q=0;q<n;q++){
 let u=queue[q];
 for(let d=0;d<4;d++){
 let v=u+(d===0?1:d===1?-1:d===2?800:-800);
 if(!seen[v]&&a[v*4+3]>=110){seen[v]=1;queue[n++]=v}
 }}
for(let v=0;v<seen.length;v++)if(!seen[v]&&a[4*v+3]&&(a[4*v+3]>=110||!(seen[v-1]||seen[v+1]||seen[v+800]||seen[v-800])))a.fill(0,4*v,4*v+4);
return a}

