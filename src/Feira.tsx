import {falaCida} from './cida';
import './cida.css';
import {useState} from 'react';
import {TURNIP_PRICE} from './planting';

type Props = {
  pose:number; coins:number; stock:number; notice:string;
  sell:(quantity:number)=>void; clear:()=>void; close:()=>void;
  navigate:(to:'Armazém'|'Loja de sementes')=>void;
};

export function Feira({pose,coins,stock,notice,sell,clear,close,navigate}:Props) {
  const [requested,setRequested] = useState(1);
  const quantity = Math.min(stock,requested);
  const total = quantity * TURNIP_PRICE;
  function choose(n:number) {clear(); setRequested(n)}
  const cida = falaCida(pose);
  // O aceno de braços abertos ocupa alguns pixels da coluna vizinha.
  const offset = pose===4 ? 0 : pose===5 ? 460 : cida.coluna*443.5;
  const width = pose===4 ? 460 : pose===5 ? 427 : 443.5;
  return <section className="cida-market">
    <div className="fm-board">
      <h2 id="detail-title">Feira</h2>
      <b className="fm-balance" aria-label={coins+' moedas'}>{coins}</b>
      <button className="fm-close" aria-label="Fechar" onClick={close}/>
      {stock ? <b className="fm-count">{stock}</b> : <div className="fm-empty"/>}
      <div className="fm-stock">Disponíveis: {stock}</div>
      <div className="fm-price">{TURNIP_PRICE} moedas por unidade</div>
      <div className="fm-step">
        <button aria-label="Diminuir" disabled={quantity<=1} onClick={()=>choose(quantity-1)}>−</button>
        <output aria-label="Quantidade">{quantity}</output>
        <button aria-label="Aumentar" disabled={quantity>=stock} onClick={()=>choose(quantity+1)}>+</button>
        <button disabled={quantity>=stock} onClick={()=>choose(stock)}>Máx.</button>
      </div>
      <div className="fm-sum">Saldo após a venda: <b>{coins+total}</b></div>
      <button className="fm-sell" disabled={!quantity} onClick={()=>{sell(quantity);setRequested(1)}}>
        {quantity ? 'Vender por '+total+' moedas' : 'Sem nabos para vender'}
      </button>
      <button className="fm-wh" aria-label="Armazém" onClick={()=>navigate('Armazém')}/>
      <button className="fm-shop" aria-label="Loja de sementes" onClick={()=>navigate('Loja de sementes')}/>
      <div className="fm-notice" role="status">{notice}</div>
    </div>
    <div className="cida-art" style={{aspectRatio:width+'/443.5'}}>
      <img src={cida.imagem} alt="Cida" style={{width:1774/width*100+'%',left:-offset/width*100+'%',top:-cida.linha*100+'%'}}/>
    </div>
    <div className="cida-talk" aria-live="polite"><b>Cida</b>{cida.texto}</div>
  </section>
}
