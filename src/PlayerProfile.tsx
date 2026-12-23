import {useState,useEffect,useRef} from 'react'
import './playerProfile.css'

type Style={sex:number,skin:number,eye:number,hair:number,color:number}
const key='farmquest.player.appearance.v1'
const initial:Style={sex:1,skin:0,eye:0,hair:0,color:0}
function load():Style {
  try {
    const a=JSON.parse(localStorage.getItem(key)||'null')
    if(a && ['sex','skin','eye','hair','color'].every((k,i)=>Number.isInteger(a[k])&&a[k]>=0&&a[k]<[2,7,8,10,8][i])) return a
  }catch{}
  return initial
}
// Máscaras dos olhos e da pele do busto original de 800 × 600.
var Di=["#ffb06a","#ffdbb6","#f6bf94","#df935a","#b96b42","#89452e","#583022"],_i=["","#62341e","#178449","#2478ce","#549fa7","#8b71ae","#687181","#b17a24"];
function Mi(l:string){return[1,3,5].map(t=>parseInt(l.slice(t,t+2),16))}function ms(l:Uint8ClampedArray,t:number,u:Style){let a=Mi(Di[u.skin]),e=Mi(_i[u.eye]||"#000000");if(!(!u.eye&&!u.skin))for(let n=108;n<600;n++)for(let f=185;f<580;f++){let c=4*(n*800+f),i=l[c],y=l[c+1],d=l[c+2];if(l[c+3]<110)continue;if((t?n>=299&&n<341&&(f>=358&&f<392||f>=464&&f<495):n>=310&&n<354&&(f>=369&&f<406||f>=481&&f<514))&&i<100&&d<130&&y<150){if(u.eye&&(t?i>18&&n>310:y>i+9)){let r=t?Math.min(1.4,(i+y)/64):y/99;for(let T=0;T<3;T++)l[c+T]=e[T]*r}continue}if(!u.skin||(t?n>=272&&n<343&&(f>=329&&f<405||f>=455&&f<515):n>=279&&n<356&&(f>=343&&f<428||f>=479&&f<542))&&(i-d<50||i<115)||n>439&&i-d<54&&i-y<40)continue;let h=i*.36+y*.54+d*.1-198,A=t?n>=366&&n<395&&f>=390&&f<=466:n>=378&&n<406&&f>=417&&f<=483;for(let r=0;r<3;r++){let T=a[r],s=[32,13,18][r],o=h>0?T+h*[1.35,1.12,.86][r]:s+(T-s)*Math.pow(Math.max(0,1+h/175),1.35),m=Math.min(1,Math.max(0,(i-43)/48));l[c+r]=l[c+r]*(1-m)+m*(A&&i-y>83&&y<110?s:o)}}}
function Portrait({look}:{look:Style}){
  const canvas=useRef<HTMLCanvasElement>(null)
  const {sex,eye,skin}=look
  useEffect(()=>{
    const img=new Image()
    img.onload=()=>{
      const ctx=canvas.current?.getContext('2d')
      if(!ctx)return
      ctx.clearRect(0,0,800,600)
      ctx.drawImage(img,0,0)
      const pixels=ctx.getImageData(0,0,800,600)
      ms(pixels.data,sex,look)
      ctx.putImageData(pixels,0,0)
    }
    img.src='/perfil/busto'+sex+'.webp'
    return ()=>{img.onload=null}
  },[sex,eye,skin])
  return <div className="fq-face"><canvas ref={canvas} width={800} height={600} aria-label="Aparência do jogador"/>
    {sex===1 && look.hair>0 && <img alt="" src={'/perfil/m0'+look.hair+'_'+look.color+'.png'}/>}
  </div>
}

export function PlayerProfile({close,coins}:{close:()=>void,coins:number}){
  const [saved,setSaved]=useState(load)
  const [look,setLook]=useState(saved)
  const [editing,edit]=useState(false)
  const [message,say]=useState('')
  function save(){
    try{localStorage.setItem(key,JSON.stringify(look))}
    catch{say('Não foi possível salvar neste navegador.');return}
    setSaved(look);edit(false);say('Aparência salva!')
  }
  function group(field:keyof Style,title:string,options:string[]){
    return <label>{title}<select value={look[field]} onChange={e=>setLook({...look,[field]:Number(e.target.value)})}>
      {options.map((name,i)=><option key={i} value={i}>{name}</option>)}
    </select></label>
  }
  return <section className="fq-player">
    <header><h2 id="detail-title">{editing?'Mudar aparência':'Perfil do jogador'}</h2>
    <button type="button" autoFocus aria-label="Fechar perfil" onClick={close}>×</button></header>
    <div className="fq-columns"><Portrait look={look}/>
    {editing?<div className="fq-settings">
      {group('sex','Personagem',['Feminino','Masculino'])}
      {group('skin','Pele',['Original','Marfim','Pêssego','Mel','Caramelo','Canela','Cacau'])}
      {group('eye','Olhos',['Original','Castanho','Verde','Azul','Turquesa','Violeta','Cinza','Âmbar'])}
      {look.sex===1 && <>{group('hair','Cabelo',['Sem cabelo','01 · Espetado','02 · Curto','03 · Repartido','04 · Franja lateral','05 · Coque','06 · Desfiado','07 · Rebelde','08 · Ondulado','09 · Raspado'])}
      {group('color','Cor do cabelo',['Castanho','Preto','Avelã','Ruivo','Loiro','Acaju','Grisalho','Roxo'])}</>}
    </div>:<strong>{coins} moedas</strong>}</div>
    <div role="status">{message}</div>
    <footer>{editing?<><button onClick={()=>{setLook(saved);edit(false);say('')}}>Cancelar</button><button onClick={save}>Salvar</button></>:<>
      <button onClick={close}>Voltar à fazenda</button><button onClick={()=>{edit(true);say('')}}>Mudar aparência</button></>}</footer>
  </section>
}

