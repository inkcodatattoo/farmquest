import { useState } from 'react';
import { SEED_PRICE, TURNIP_GROWTH_MS } from './planting';

type Props = {
  coins:number; seeds:number; notice:string;
  buy:(n:number)=>void; clear:()=>void; close:()=>void;
  navigate:(to:'Armazém'|'Feira')=>void;
};

export function SeedShop({coins,seeds,notice,buy,clear,close,navigate}:Props) {
  const [requested,setRequested] = useState(1);
  const max = Math.floor(coins / SEED_PRICE);
  const qty = Math.min(requested, Math.max(1,max));
  const total = qty * SEED_PRICE;
  function choose(n:number) { clear(); setRequested(n); }

  const [tab,setTab] = useState(0);
  const [page,setPage] = useState(0);
  const [index,select] = useState(0);
  const list = catalog.filter(c=>!tab || c.group===tab);
  const products = list.slice(page*12,page*12+12);
  const pages = Math.ceil(list.length/12);
  const item = products[index];
  const open = item.id==='nabo';
  function change(group:number,p:number,i=0) {
    setTab(group);setPage(p);select(i);choose(1);
  }
  return <section className="glass">
    <div className="gh-frame" aria-hidden="true" />
    <h2 id="detail-title">Loja de Sementes</h2>
    <b className="gh-coins" aria-label={coins+' moedas'}><Coin /><span style={{fontSize:Math.min(2.32,12/String(coins).length)+"cqw"}}>{coins}</span></b>
    <button className="gh-close" aria-label="Fechar" onClick={close}/>
    <div className="gh-tabs">
      {['Todas','Legumes','Frutas','Grãos'].map((name,i)=>
        <button key={name} aria-pressed={tab===i} onClick={()=>change(i,0)}>
          <span aria-hidden="true">{['🌱','🥕','🍎','🌾'][i]}</span> {name}
        </button>)}
    </div>
    <div className="gh-list">
      {products.map((c,i)=><button key={c.id} onClick={()=>change(tab,page,i)} aria-pressed={index===i}>
        <img src={'/plantio/sementes/'+c.id+'.png'} alt=""/>
        <strong>{c.name}</strong>
        {c.id==='nabo'? <b><Coin /> {SEED_PRICE}</b>:<span role="img" aria-label="Bloqueado"><Lock /></span>}
      </button>)}
    </div>
    <div className="gh-pages">
      <button aria-label="Página anterior" disabled={!page} onClick={()=>change(tab,page-1)}>◀</button>
      <b>{page+1} / {pages}</b>
      <button aria-label="Próxima página" disabled={page+1>=pages} onClick={()=>change(tab,page+1)}>▶</button>
    </div>
    <div className="gh-detail">
      <img src={'/plantio/sementes/'+item.id+'.png'} alt=""/>
      <div><strong>{item.name}</strong>
      {open ? <><div>Colheita: {TURNIP_GROWTH_MS/1000} s</div><div>Preço: {SEED_PRICE} moedas</div><div>No armazém: {seeds}</div></> :
      <div>{['','Legumes','Frutas','Grãos'][item.group]}</div>}</div>
    </div>
    {open ? <>
      <div className="gh-order">
        <button aria-label="Diminuir" disabled={qty<=1} onClick={()=>choose(qty-1)}>−</button>
        <output>{qty}</output>
        <button aria-label="Aumentar" disabled={qty>=max} onClick={()=>choose(qty+1)}>+</button>
        <button disabled={qty>=max} onClick={()=>choose(max)}>Máx.</button>
        <b>{max ? 'Saldo após: '+(coins-total) : 'Saldo insuficiente'}</b>
      </div>
      <button className="gh-buy" disabled={!max} onClick={()=>{buy(qty);setRequested(1)}}><Coin /> Comprar · {total} moedas</button>
      <div className="gh-feedback" role="status">{notice}</div>
    </> : <div className="gh-locked"><Lock /> Cultivo bloqueado</div>}
    <button className="gh-store" aria-label="Armazém" onClick={()=>navigate('Armazém')}/>
    <button className="gh-fair" aria-label="Feira" onClick={()=>navigate('Feira')}/>
  </section>;
}

export const catalog = [
  ['Nabo',1],['Cenoura',1],['Batata',1],['Tomate',1],
  ['Milho',3],['Trigo',3],['Morango',2],['Abóbora',1],
  ['Pepino',1],['Ervilha',1],['Arroz',3],['Melancia',2],
  ['Batata-doce',1],['Berinjela',1],['Pimenta',1],['Cana',3],
  ['Amendoim',3],['Maçã',2],['Banana',2],['Pêssego',2],
  ['Laranja',2],['Melão',2],['Lichia',2],['Manga',2],
  ['Kiwi',2],['Abacaxi',2],['Limão',2],['Cereja',2],['Uva',2],['Romã',2]
].map(([label,group])=>{
  const name=String(label);
  return {name,group:Number(group),id:name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace('-','_')};
});

function Lock() {
  return <svg className="shop-lock" aria-hidden="true" viewBox="0 0 18 18" shapeRendering="crispEdges">
    <path fill="#321708" d="M6 0h6v1h2v2h1v5h2v9h-2v1H3v-1H1V8h2V3h1V1h2z"/>
    <path fill="#d48a21" d="M6 1h6v1h1v1h1v5h-3V4H7v4H4V3h1V2h1z"/>
    <path fill="#fff4ad" d="M6 1h6v1H6zM5 2h1v1H5zM4 3h1v5H4z"/>
    <path fill="#bd5809" d="M2 8h14v8H2z"/>
    <path fill="#ffbd1c" d="M2 8h13v7H2z"/>
    <path fill="#fff39d" d="M2 8h13v1H2zM3 9h1v5H3z"/>
    <path fill="#512407" d="M8 10h2v1h1v2h-1v2H8v-2H7v-2h1z"/>
  </svg>;
}

function Coin() {
  return <svg className="shop-coin" aria-hidden="true" viewBox="0 0 16 16" shapeRendering="crispEdges">
    <path fill="#663100" d="M5 0h6v1h2v2h2v2h1v6h-1v2h-2v2h-2v1H5v-1H3v-2H1v-2H0V5h1V3h2V1h2z"/>
    <circle cx="8" cy="8" r="7" fill="#ffda38"/>
    <circle cx="8" cy="8" r="5" fill="#ca6500"/>
    <circle cx="8" cy="8.5" r="4" fill="#ffa812"/>
    <path fill="#fff7ae" d="M5 1h6v1H5zM3 2h2v2H3zM2 4h1v3H2zM7 5h2v6H7z"/>
  </svg>;
}
