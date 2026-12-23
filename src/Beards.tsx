import type {Look} from './avatar'
import './beards.css'

export const beardNames = ['Sem barba','Bigode','Cavanhaque','Barba cheia','Barba cerrada','Bigode pontudo',
  'Ferradura','Costeletas','Mosqueteiro','Marinheiro','Viking']
const tones = ['Castanho','Preto']
const toneOf = (look:Look) => look.beardColor ?? (look.color === 1 ? 1 : 0)
const sprite = (tone:number,id:number) => '/barbasV10/'+tone+'-'+id+'.png'

export function beardPath(sex:number,look:Look){
  return sex===1 && look.beard>0 && beardNames[look.beard] ? sprite(toneOf(look),look.beard) : null
}

type Props = {look:Look; change:(patch:Partial<Look>)=>void}

export function Beards({look,change}:Props){
  const tone=toneOf(look)
  return <>
    <fieldset><legend>Cor da barba</legend>
      <div>{tones.map((name,i)=>
        <button key={name} aria-pressed={i===tone} onClick={()=>change({beardColor:i})}>
          <span className={'beard-tone tone-'+i}/>{name}
        </button>)}</div>
    </fieldset>
    <fieldset><legend>Barbas</legend>
      <div className="beard-grid">{beardNames.map((name,id)=>
        <button key={name} aria-pressed={look.beard===id} onClick={()=>change({beard:id})}>
          {id>0 && <span className="beard-thumb"><img alt="" src={sprite(tone,id)}/></span>}
          {name}
        </button>)}</div>
    </fieldset>
  </>
}
