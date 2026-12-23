import {useEffect, useState} from 'react';
import {layoutKey, moveStack, readLayout, type Layout} from './warehouseLayout';

type Props = { seeds: number; turnips: number; shop: () => void; close: () => void };

export function Warehouse({seeds, turnips, shop, close}: Props) {
  const stock = [
    {key:'seeds' as const,name:'Sementes de nabo', count:seeds, icon:'/plantio/sementes/nabo.png'},
    {key:'turnips' as const,name:'Nabos colhidos', count:turnips, icon:'/cultivos/nabo/4_madura.webp'}
  ].filter(item => item.count > 0);

  const [layout,setLayout] = useState(readLayout);
  const [picked,pick] = useState<keyof Layout|null>(null);
  const [hover,setHover] = useState<number|null>(null);
  const [failed,setFailed] = useState(false);
  const active = stock.find(item=>item.key===picked);
  function cancel() { pick(null); setHover(null); }
  useEffect(()=>{
    function sync(event:StorageEvent) {
      if(event.key===layoutKey || event.key===null) {
        setLayout(readLayout()); cancel(); setFailed(false);
      }
    }
    window.addEventListener('storage',sync);
    return ()=>window.removeEventListener('storage',sync);
  },[]);
  useEffect(()=>{if (!active) cancel()},[active?.key]);
  function place(target:number) {
    cancel();
    if (!active || layout[active.key]===target) return;
    const next = moveStack(layout,active.key,target);
    setLayout(next);
    try {localStorage.setItem(layoutKey,JSON.stringify(next)); setFailed(false)}
    catch {setFailed(true)}
  }

  return <section className="warehouse">
    <h2 id="detail-title">Armazém</h2>
    <div className="wh-body">
      <div className="wh-summary">
        <span className="wh-sr">Pequeno</span>
        <div className="wh-bar" aria-hidden="true"><i style={{width:stock.length/20*100+'%'}}/></div>
        <b>{stock.length} / 20 espaços</b>
      </div>
      <div className="wh-grid" role="group" aria-label="Estoque">
        {Array.from({length:20}, (_, i) => {
          const item = stock.find(entry=>layout[entry.key]===i);
          const label = item ? item.name+' × '+item.count : 'Vazio';
          return <button type="button" key={i} draggable={!!item}
            className={'wh-slot'+(item?' wh-filled':'')+(hover===i?' wh-target':'')}
            aria-label={'Espaço '+(i+1)+' • '+label}
            aria-pressed={!!item && item.key===picked}
            title={active ? (item ? 'Trocar de lugar' : 'Mover para cá') : label}
            onClick={()=>active ? place(i) : pick(item?.key ?? null)}
            onDragStart={event=>{
              if (!item) return event.preventDefault();
              event.dataTransfer.effectAllowed='move';
              event.dataTransfer.setData('application/x-farmquest-slot',item.key);
              pick(item.key);
            }}
            onDragOver={event=>{
              if (!active || !event.dataTransfer.types.includes('application/x-farmquest-slot')) return;
              event.preventDefault(); event.dataTransfer.dropEffect='move'; setHover(i);
            }}
            onDragLeave={()=>setHover(null)}
            onDrop={event=>{
              event.preventDefault();
              if (active && event.dataTransfer.getData('application/x-farmquest-slot')===active.key) place(i);
              else cancel();
            }}
            onDragEnd={cancel}>
            {item && <><img draggable={false} src={item.icon} alt="" /><b>{item.count}</b></>}
          </button>;
        })}
      </div>
      <div className={failed ? "wh-error" : "wh-sr"} role="status">
        {failed ? 'Não foi possível salvar a posição.' : active ? 'Escolha outro espaço para mover ou trocar.' : stock.length ? stock.map(item => <div key={item.name}>{item.name}<b>× {item.count}</b></div>) : 'Seu armazém está vazio.'}
      </div>
      <button className="wh-shop" onClick={shop} aria-label="Loja de sementes" />
    </div>
    <button className="wh-close" aria-label="Fechar" onClick={close} autoFocus />
  </section>;
}
