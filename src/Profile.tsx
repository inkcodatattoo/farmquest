import {render as renderSet} from './setFit.js'
import {sets,dress} from './wardrobe'
import {fitPortrait} from './portraitFit'
import {available,options,categories,piece,readClothes,wardrobeKey,hatIds} from './wardrobe'
import {fitHair} from './fitHair'
import {useEffect,useState,useRef} from 'react'
import {type Look,base,styles,colors,eyes,skin,tint} from './avatar'
import './profile.css'
import {Beards,beardNames,beardPath} from './Beards'
export type Player={sex:number;looks:Look[]}
const key='farmquest.perfil.ajustado.v1'
export function loadPlayer():Player{
 const player={sex:1,looks:[{...base},{...base}]}
 try{
   const current=JSON.parse(localStorage.getItem(key)||'null')
   const last=JSON.parse(localStorage.getItem('farmquest.player.appearance.v1')||'null')
   const old=JSON.parse(localStorage.getItem('farmquest.bustos.v1')||'null')
   const source=current??last??old
   const valid=(n:number,max:number)=>Number.isInteger(n)&&n>=0&&n<max?n:0
   if(source){
     player.sex=valid(source.sex,2)
     player.looks=player.looks.map((v,i)=>{
       const a=source.looks?.[i]??(source.sex===i?source:null)
       return a?{...v,skin:valid(a.skin,7),eye:valid(a.eye,8),color:valid(a.color,8),
         beard:i===1?valid(a.beard,beardNames.length):0,
         beardColor:i===1 && (a.beardColor===0 || a.beardColor===1)?a.beardColor:undefined,
         hair:source!==old?valid(a.hair,styles[i].length):0}:v
     })
   }
 }catch{}
 return player
}
const cache=new Map<string,Promise<HTMLImageElement>>()
function asset(path:string){
 let pending=cache.get(path)
 if(!pending){
   const img=new Image()
   img.src=path
   pending=img.decode().then(()=>img).catch(error=>{cache.delete(path);throw error})
   cache.set(path,pending)
 }
 return pending
}
function surface(height:number){
 const canvas=document.createElement('canvas')
 canvas.width=800
 canvas.height=height
 return canvas.getContext('2d',{willReadFrequently:true})!
}
function pixels(img:HTMLImageElement){
 const ctx=surface(img.height)
 ctx.drawImage(img,0,0)
 return ctx.getImageData(0,0,800,img.height).data
}
async function compose(sex:number,a:Look,outfit:number[]){
 const [hat,shirt,glasses,mouth,full]=outfit
 const n=sex?'m':'f'
 const pathBeard=beardPath(sex,a)
 const beard=pathBeard ? await asset(pathBeard) : null
 if(full){
   const job=full-1,z=sex*3+job
   const path=(name:string)=>asset('/conjuntosV8/'+name+z+'.png')
   const [body,hair,coat,cap,inside]=await Promise.all([
     asset('/perfil/'+n+'.webp'),
     a.hair?asset('/perfil/'+n+String(a.hair).padStart(2,'0')+'_'+a.color+'.png'):null,
     path('set'),path('hats'),job===1?null:path('lining')
   ])
   const bytes=pixels(body)
   tint(bytes,sex,a)
   const base=new Uint8ClampedArray(800*760*4)
   base.set(bytes,800*160*4)
   // O conjunto compõe a roupa à parte. Ajuste somente a base antes da composição.
   if(beard)fitPortrait(base)
   const ctx=surface(760),frame=ctx.createImageData(800,760)
   frame.data.set(renderSet(sex*11+a.hair,job,base,hair?pixels(hair):null,pixels(coat),pixels(cap),inside?pixels(inside):null))
   ctx.putImageData(frame,0,0)
   if(beard)ctx.drawImage(beard,0,160)
   return ctx.canvas
 }
 const type=hatIds[hat]
 const [bust,neck,cloth,hair,rear,top,eyesItem,mouthItem]=await Promise.all([
   asset('/perfil/'+n+'.webp'),
   shirt&&shirt<=5?asset('/roupas/'+sex+'pele'+shirt+'.png'):null,
   shirt?asset(piece(sex,1,shirt)):null,
   a.hair?asset('/perfil/'+n+String(a.hair).padStart(2,'0')+'_'+a.color+'.png'):null,
   type?asset('/visualV5/hat'+n.toUpperCase()+type+'.png'):null,
   type?asset('/visualV5/top'+n.toUpperCase()+type+'.png'):null,
   glasses?asset('/acessoriosV9/'+sex+'g'+glasses+'.png'):null,
   mouth?asset('/acessoriosV9/'+sex+'b'+mouth+'.png'):null
 ])
 const body=surface(600)
 body.drawImage(bust,0,0)
 if(neck){body.clearRect(0,sex?429:441,800,600);body.drawImage(neck,0,0)}
 if(a.eye||a.skin){
   const frame=body.getImageData(0,0,800,600)
   tint(frame.data,sex,a)
   body.putImageData(frame,0,0)
 }
 if(cloth)body.drawImage(cloth,0,0)
 const ctx=surface(760)
 const parts=hair&&top?fitHair(pixels(hair),pixels(top),sex,a.hair,type):null
 function layer(bytes:Uint8ClampedArray){
   const l=surface(600)
   const image=l.createImageData(800,600)
   image.data.set(bytes)
   l.putImageData(image,0,0)
   ctx.drawImage(l.canvas,0,160)
 }
 if(rear)ctx.drawImage(rear,0,0)
 if(parts)layer(parts.back)
 ctx.drawImage(body.canvas,0,160)
 if(parts){layer(parts.front);layer(parts.shadow)}
 else if(hair)ctx.drawImage(hair,0,160)
 if(top)ctx.drawImage(top,0,0)
 if(sex===1){
   const result=ctx.getImageData(0,0,800,760)
   fitPortrait(result.data)
   ctx.putImageData(result,0,0)
 }
 // Acessórios em tamanho nativo, depois do ajuste do queixo.
 if(beard)ctx.drawImage(beard,0,160)
 if(eyesItem)ctx.drawImage(eyesItem,0,160)
 if(mouthItem)ctx.drawImage(mouthItem,0,sex===1?167:160)
 return ctx.canvas
}
export function Portrait({player,outfit=[0,0,0,0]}:{player:Player;outfit?:number[]}){
 const ref=useRef<HTMLCanvasElement>(null)
 const {sex,looks}=player
 const a=looks[sex]
 const [hat,shirt,glasses,mouth,full]=outfit
 const [failed,fail]=useState(false)
 useEffect(()=>{
   let alive=true
   fail(false)
   compose(sex,a,[hat,shirt,glasses,mouth,full]).then(frame=>{
     if(!alive||!ref.current)return
     const ctx=ref.current.getContext('2d')!
     ctx.clearRect(0,0,800,760)
     ctx.drawImage(frame,0,0)
   }).catch(error=>{if(alive){fail(true);console.error('Falha ao carregar o retrato',error)}})
   return ()=>{alive=false}
 },[sex,a,hat,shirt,glasses,mouth,full])
 return <><canvas ref={ref} width="800" height="760" aria-label="Busto do jogador"/>{failed&&<span role="alert">Erro no retrato</span>}</>
}


type Props={coins:number;player:Player;apply:(v:Player)=>void;close:()=>void}
export function Profile({coins,player,apply,close}:Props){
 const [draft,set]=useState(player),[editing,edit]=useState(false),[msg,say]=useState('')
 const [showBeards,selectBeards]=useState(false)
 const {sex,looks}=draft,a=looks[sex]
 const change=(patch:Partial<Look>)=>set({...draft,looks:looks.map((v,i)=>i===sex?{...v,...patch}:v)})
 function save(){
 try {localStorage.setItem(key,JSON.stringify(draft)); apply(draft);edit(false);say('Aparência salva!')}
 catch {say('Não foi possível salvar. Verifique o armazenamento.')}
 }
 function swatches(name:string,k:'skin'|'eye'|'color',list:string[],labels:string[]){
 return <fieldset><legend>{name}</legend><div>{list.map((c,i)=>
 <button key={i} className="swatch" style={{backgroundColor:c||(sex?'#38201b':'#166635')}} aria-label={labels[i]} title={labels[i]} aria-pressed={a[k]===i} onClick={()=>change({[k]:i})}/>)}</div></fieldset>
 }
 const [clothes,wear]=useState(readClothes)
 const [trial,tryOn]=useState<number[]|null>(null)
 useEffect(()=>{
   const sync=(e:StorageEvent)=>{if(e.key===wardrobeKey)wear(readClothes())}
   window.addEventListener('storage',sync)
   return ()=>window.removeEventListener('storage',sync)
 },[])
 function equip(){
   if(!trial)return
   const updated=readClothes()
   updated[player.sex]=trial
   try{localStorage.setItem(wardrobeKey,JSON.stringify(updated));wear(updated);window.dispatchEvent(new Event('farmquest-equipped'));tryOn(null);say('Visual equipado!')}
   catch{say('Não foi possível salvar.')}
 }
 if(trial)return <section className="dresser closet">
 <h2 id="detail-title">Guarda-roupa</h2>
 <div className="dress-body">
 <aside><div className="portrait"><Portrait player={player} outfit={trial}/></div>
 <div className="presets">Visuais completos</div>
 <div className="models">{[1,2,3,4,5].map(n=><button key={n} aria-label={'Visual '+n} aria-pressed={trial.slice(0,4).every(v=>v===n)} onClick={()=>tryOn([n,n,n,n,0])}>{n}</button>)}</div>
 <button onClick={()=>tryOn([0,0,0,0,0])}>Retirar tudo</button></aside>
 <article>
 <fieldset className="full-sets"><legend>Conjuntos</legend>
 <div>{sets.map((name,i)=><button key={name} aria-pressed={trial[4]===i+1}
 onClick={()=>tryOn(dress(trial,4,trial[4]===i+1?0:i+1))}>
 <img alt="" src={'/conjuntosV8/hats'+(3*player.sex+i)+'.png'}/>{name}</button>)}</div>
 <small>{trial[4]?'Escolha uma peça avulsa para sair do conjunto.':'Um conjunto substitui todas as peças equipadas.'}</small>
 </fieldset>
 {categories.map((title,i)=><fieldset key={title}><legend>{i===1?title+(player.sex?" · Masculino":" · Feminino"):title}</legend><div>{['Sem peça',...options[player.sex][i]].map((label,j)=>available(player.sex,i,j)&&
 <button key={j} aria-pressed={!trial[4]&&trial[i]===j} onClick={()=>tryOn(dress(trial,i,j))}>{label}</button>)}</div></fieldset>)}</article>
 </div>
 <footer><span role="status">{msg}</span><button onClick={()=>{tryOn(null);say('')}}>Cancelar</button><button className="ok" onClick={equip}>Equipar</button></footer>
 </section>
 return editing?<section className={sex===1?"dresser has-beards":"dresser"}>
 <h2 id="detail-title">Mudar aparência</h2>
 <div className="dress-body">
 <aside><div className="portrait"><Portrait player={draft} outfit={clothes[sex]}/></div>
 <div className="models">{['Feminino','Masculino'].map((s,i)=><button key={i} aria-pressed={sex===i} onClick={()=>{if(sex!==i)selectBeards(false);set({...draft,sex:i})}}>{s}</button>)}</div>
 <button onClick={()=>change(base)}>Restaurar original</button>
 </aside>
 <article>
 {sex===1&&<nav className="appearance-nav" aria-label="Categorias de aparência">
   <button aria-pressed={!showBeards} onClick={()=>selectBeards(false)}>Aparência</button>
   <button aria-pressed={showBeards} onClick={()=>selectBeards(true)}>Barbas</button>
 </nav>}
 <div className="appearance-page" key={sex===1&&showBeards?'barbas':'visual'}>
 {sex===1&&showBeards?<Beards look={a} change={change}/>:<>
 {swatches('Tom de pele','skin',skin,['Original','Marfim','Pêssego','Mel','Caramelo','Canela','Cacau'])}
 {swatches('Olhos','eye',eyes,['Original','Castanho','Verde','Azul','Turquesa','Violeta','Cinza','Âmbar'])}
 <fieldset><legend>Cabelo</legend><div>{styles[sex].map((s,i)=><button key={s} aria-pressed={a.hair===i} onClick={()=>change({hair:i})}>{s}</button>)}</div></fieldset>
 {swatches('Cor do cabelo','color',colors,['Castanho','Preto','Avelã','Ruivo','Loiro','Acaju','Grisalho','Roxo'])}
 </>}
 </div>
 </article></div>
 <footer><span role="status">{msg}</span><button onClick={()=>{set(player);edit(false);say('')}}>Cancelar</button><button className="ok" onClick={save}>Salvar</button></footer>
 </section>:<section className="player-sheet">
 <div className="portrait"><Portrait player={player} outfit={clothes[player.sex]}/></div>
 <h2 id="detail-title">Perfil do Fazendeiro</h2>
 <button className="appearance" onClick={()=>{say('');selectBeards(false);edit(true)}}>Mudar Aparência</button>
 <button className="open-closet" aria-label="Roupas" title="Abrir guarda-roupa" onClick={()=>{say('');tryOn(clothes[player.sex])}}/>
 <button className="exit-profile" aria-label="Fechar" onClick={close}/>
 <strong className="profile-coins">{coins} moedas</strong><span role="status">{msg}</span>
 </section>
}
