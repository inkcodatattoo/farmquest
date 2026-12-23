// Mantenha os índices salvos. Os arquivos usam os identificadores do provador.
export const hatIds=[0,8,2,3,5,7]
const hatNames=['Palha vermelha','Boiadeiro','Boné','Gorro','Cowboy de couro']
export const sets=['Mecânico','Cozinheiro','Apicultor']
export const categories=['Chapéus','Camisas','Óculos','Acessórios de boca']
const novas=["01 · Jardineira","02 · Camélia","03 · Moletom","04 · Xadrez verde","05 · Marinheiro","06 · Flanela","07 · Jaqueta de couro","08 · Universitária","09 · Tricô","10 · Guarda florestal"]
export const options=[
 [hatNames,['Marinheiro','Moletom rosa','Jaqueta jeans','Blusa floral','Suéter verde',...novas],['Redondos','Cobre','Escuros','Cereja','Âmbar'],['Folhinha','Flor rosa','Trigo','Palito','Margarida']],
 [hatNames,['Flanela xadrez','Havaiana','Macacão jeans','Colete de fazendeiro','Avental de fazenda',...novas],['Redondos','Cobre','Escuros','Cereja','Âmbar'],['Folhinha','Cigarro de palha','Trigo','Palito','Margarida']]
]
export function available(sex:number,slot:number,id:number){
  if(slot!==1)return true
  return sex===0 ? id!==10 : id<7 || id>13
}
export const piece=(sex:number,slot:number,id:number)=>'/roupas/'+sex+'hsgb'[slot]+id+'.png'
export const wardrobeKey='farmquest.roupas.v1'
// Os quatro primeiros espaços continuam compatíveis com o guarda-roupa anterior.
export function dress(row:number[],slot:number,id:number):number[]{
 if(slot===4)return id?[0,0,0,0,id]:[...row.slice(0,4),0]
 const next=[...row.slice(0,4),0]
 next[slot]=id
 return next
}
export function readClothes():number[][]{
 try{
 const v=JSON.parse(localStorage.getItem(wardrobeKey)||'null')
 if(Array.isArray(v)&&v.length===2)return v.map((row,sex)=>{
   if(!Array.isArray(row))return [0,0,0,0,0]
   const id=row[4]
   if(Number.isInteger(id)&&id>0&&id<=sets.length)return [0,0,0,0,id]
   const items=options[sex].map((list,slot)=>{
     const value=row[slot]
     return Number.isInteger(value)&&value>=0&&value<=list.length&&available(sex,slot,value)?value:0
   })
   return [...items,0]
 })
 }catch{}
 return [[0,0,0,0,0],[0,0,0,0,0]]
}
