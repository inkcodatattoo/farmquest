export const skin=["#ffb06a","#ffdfc8","#ffc397","#e59c52","#cf7845","#a95632","#713629"];
export const eyes=['','#62341e','#178449','#2478ce','#549fa7','#8b71ae','#687181','#b17a24'];
export const colors=['#683520','#343043','#975133','#d57731','#e8b84c','#a13b33','#c8c4be','#704787'];
export const styles=[['Sem cabelo','01 · Chanel','02 · Médio','03 · Ondas','04 · Rabo alto','05 · Lateral','06 · Tranças','07 · Coroa','08 · Coque','09 · Curto','10 · Longo'],['Sem cabelo','Espetado','Curto','Repartido','Franja lateral','Coque','Desfiado','Rebelde','Ondulado','Raspado']]
export type Look={hair:number;beard:number;beardColor?:number;skin:number;eye:number;color:number}
export const base:Look={hair:0,beard:0,beardColor:undefined,skin:0,eye:0,color:0};
export function rgb(hex:string){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))}

// Cores de sombra, meios-tons e luz do busto original.
const ramps=[
 [
  "#381516",
  "#97321e",
  "#da5729",
  "#f78c4d",
  "#ffb06a",
  "#ffcb86",
  "#ffe3aa"
 ],
 [
  "#461d21",
  "#aa4041",
  "#e67d66",
  "#fbb99f",
  "#ffdfc8",
  "#fff0d6",
  "#fff8ee"
 ],
 [
  "#40191b",
  "#982e30",
  "#da5c48",
  "#f59470",
  "#ffc397",
  "#ffdab0",
  "#fff1cf"
 ],
 [
  "#38141b",
  "#812329",
  "#c34a2a",
  "#d87938",
  "#e59c52",
  "#ffc472",
  "#ffe5a4"
 ],
 [
  "#32131a",
  "#6a2024",
  "#a33622",
  "#cb582c",
  "#cf7845",
  "#f5aa67",
  "#ffd899"
 ],
 [
  "#2c101b",
  "#541723",
  "#7d2623",
  "#9c4026",
  "#a95632",
  "#db8250",
  "#ffbb7c"
 ],
 [
  "#210f1a",
  "#381321",
  "#501c24",
  "#5b2824",
  "#713629",
  "#a4563c",
  "#dc885a"
 ]
].map(row=>row.map(rgb))
const stops=[44,88,132,172,197,211,231]
export function tint(d:Uint8ClampedArray,sex:number,a:Look){
 const ramp=ramps[a.skin],iris=rgb(eyes[a.eye]||'#000000')
 if(!a.eye&&!a.skin)return
 for(let y=108;y<600;y++)for(let x=185;x<580;x++){
  const i=4*(y*800+x),r=d[i],g=d[i+1],b=d[i+2]
  if(d[i+3]<110)continue
  const inside=sex ? y>=299&&y<341&&((x>=358&&x<392)||(x>=464&&x<495))
    : y>=310&&y<354&&((x>=369&&x<406)||(x>=481&&x<514))
  if(inside && r<100&&b<130&&g<150){
    if(a.eye && (sex ? r>18&&y>310 : g>r+9)){
      const lum=sex?Math.min(1.4,(r+g)/64):g/99
      for(let k=0;k<3;k++)d[i+k]=iris[k]*lum
    }
    continue
  }
  if(!a.skin)continue
  const eyeArea=sex?y>=272&&y<343&&((x>=329&&x<405)||(x>=455&&x<515)):
    y>=279&&y<356&&((x>=343&&x<428)||(x>=479&&x<542))
  if(eyeArea&&(r-b<50||r<115))continue
  // Protege a regata clara e as sombras neutras nas alças.
  if(y>439&&r-b<54&&r-g<40)continue
  if(r<58 || r<=g || r-b<33)continue
  const value=r*.36+g*.54+b*.10
  let j=1
  while(j<stops.length-1&&value>stops[j])j++
  const f=Math.min(1,Math.max(0,(value-stops[j-1])/(stops[j]-stops[j-1])))
  const mix=Math.min(1,(r-57)/37)
  const lip=sex?y>=366&&y<395&&x>=390&&x<=466:y>=378&&y<406&&x>=417&&x<=483
  for(let k=0;k<3;k++){
    const shade=ramp[j-1][k]+(ramp[j][k]-ramp[j-1][k])*f
    const target=lip&&r-g>83&&g<110?ramp[1][k]:shade
    d[i+k]+=(target-d[i+k])*mix
  }
 }
}
