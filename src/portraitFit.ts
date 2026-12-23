// Coordenadas na tela do busto (800 × 600), sem a margem dos chapéus.
// Altura final, altura de origem, escala horizontal.
const anchors=[
 [345,345,1],[365,365,.985],[385,381,.955],
 [398,392,.94],[411,401,.915],[423,411,.91],
 [435,417,.85],[445,428,.84],[460,441,.84],
 [500,481,.84],[600,600,.865]
]
export function fitPortrait(data:Uint8ClampedArray,margin=160){
 const stride=800*4
 const start=345
 data.copyWithin((margin+1)*stride,margin*stride,(margin+260)*stride)
 const source=data.slice((margin+start)*stride)
 let k=1
 for(let y=start;y<600;y++){
   while(y>anchors[k][0])k++
   const a=anchors[k-1],b=anchors[k],t=(y-a[0])/(b[0]-a[0])
   const sy=Math.round(a[1]+(b[1]-a[1])*t)
   const scale=a[2]+(b[2]-a[2])*t
   const center= y<410?425:425-Math.min(1,(y-410)/50)*35
   const offset= (y+margin)*stride
   for(let x=0;x<800;x++){
     const sx=Math.round(center+(x-center-14*Math.max(0,Math.min(1,(y-445)/60)))/scale)
     const j=offset+4*x
     if(sx<0||sx>=800){data.fill(0,j,j+4);continue}
     const curve=Math.max(0,1-Math.abs(y-438)/39)*Math.min(1,Math.abs(x-421)/55)
     const i=(sy+Math.round(7*curve)-start)*stride+sx*4
     for(let c=0;c<4;c++)data[j+c]=source[i+c]
   }
 }
}
