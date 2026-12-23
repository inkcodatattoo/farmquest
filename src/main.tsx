import {recordTask,showMissions} from './missions.js'
import './missions.css'
import {readClothes} from './wardrobe'
import {loadPlayer,Profile,Portrait} from './Profile';
import {sortearCida} from './cida';
import { Feira } from './Feira';
import './feira.css';
import { SeedShop } from './SeedShop';
import './seedShop.css';
import { Warehouse } from './Warehouse';
import './warehouse.css';
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { beds, controls } from './map';
import { buySeed, sellTurnip, TURNIP_PRICE, getStage, loadPlanting, savePlanting, TURNIP_GROWTH_MS, type Planting } from './planting';
import './style.css';
import './growth.css';
import { PlantingPanel } from './plantingPanel';
import { HarvestPanel } from './harvestPanels';

const popupMode = new URLSearchParams(location.search).has('popup');
const percent = (pixels: number) => `${pixels / 1254 * 100}%`;

const turnipArt = '/cultivos/nabo/';
const turnipStages = {
  Broto: ['2_broto.gif', '2_broto.png', 31.5, 100, 60],
  Crescendo: ['3_crescendo.gif', '3_crescendo.webp', 31.5, 115, 62],
  'Pronto para colher': ['4_madura.gif', '4_madura.webp', 32, 112, 72],
} as const;

function Farm() {
  const [player,setPlayer]=useState(loadPlayer)
  const [outfits,refreshOutfits]=useState(readClothes)
  const [profileOpen,showProfile]=useState(false)
  useEffect(()=>{
    const refresh=()=>{setPlayer(loadPlayer());refreshOutfits(readClothes())}
    window.addEventListener('farmquest-equipped',refresh)
    window.addEventListener('storage',refresh)
    return ()=>{window.removeEventListener('storage',refresh);window.removeEventListener('farmquest-equipped',refresh)}
  },[])
  const [visit,advanceVisit]=useState(0);
  const missionHost=useRef<HTMLDivElement>(null);
  const [pose,setPose] = useState(-1);
  const [planting, setPlanting] = useState(() => loadPlanting());
  const [now, setNow] = useState(Date.now);
  const [notice, setNotice] = useState('');
  const [seedSelected, selectSeed] = useState(false);
  const [selectedBed, setSelectedBed] = useState<number | null>(null);
  const [panel, setPanel] = useState('');
  const inMissions=panel==='Pedidos e missões' && !profileOpen
  useEffect(()=>{
    if(inMissions && missionHost.current) return showMissions(missionHost.current,()=>dialog.current?.close())
  },[inMissions,visit])
  const [message, setMessage] = useState('');
  const [availableBeds, setAvailableBeds] = useState(10);
  const dialog = useRef<HTMLDialogElement>(null);
  const plantedAt = selectedBed === null ? undefined : planting.beds[selectedBed];
  const stage = getStage(plantedAt, now);
  const seconds = plantedAt === undefined ? 0 :
    Math.max(0, Math.ceil((plantedAt + TURNIP_GROWTH_MS - now) / 1000));
  const canUseBed = selectedBed !== null && selectedBed < availableBeds;

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 250);
    const sync = () => setPlanting(loadPlanting());
    window.addEventListener('storage', sync);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('storage', sync);
    };
  }, []);

  function update(next: Planting, feedback: string) {
    setPlanting(next);
    setNow(Date.now());
    const saved=savePlanting(next);
    setNotice(saved ? feedback : feedback + ' O navegador não salvou o progresso.');
    return saved;
  }

  function plant() {
    if (selectedBed === null || !canUseBed || !seedSelected) return;
    const current = loadPlanting(planting);
    if (current.seeds < 1 || current.beds[selectedBed] !== undefined) return;
    if(update({ ...current, seeds: current.seeds - 1,
      beds: { ...current.beds, [selectedBed]: Date.now() } }, 'Nabo plantado.')) recordTask('plant');
    selectSeed(false);
  }

  function harvest() {
    if (selectedBed === null || !canUseBed) return;
    const current = loadPlanting(planting);
    if (getStage(current.beds[selectedBed], Date.now()) !== 'Pronto para colher') return;
    const beds = { ...current.beds };
    delete beds[selectedBed];
    if(update({ ...current, beds, turnips: current.turnips + 1 }, '1 nabo enviado ao Armazém.')) recordTask('harvest');
  }

  function trade(action: 'sell' | 'buy', quantity = 1) {
    const current = loadPlanting(planting);
    const next = action === 'sell' ? sellTurnip(current, quantity) : buySeed(current, quantity);
    if (!next) {
      setPlanting(current);
      setNotice(action === 'sell' ? 'Estoque insuficiente. Confira a quantidade.' : 'Moedas insuficientes.');
      return;
    }
    if(update(next, action === 'sell' ? `Venda concluída! +${quantity * TURNIP_PRICE} moedas.` : quantity === 1 ? '+1 semente no Armazém.' : `+${quantity} sementes no Armazém.`)) recordTask(action);
  }

  function showShopPanel(name: 'Armazém' | 'Feira' | 'Loja de sementes') {
    if(name==='Armazém') recordTask('store');
    if (name === 'Feira') {setPose(sortearCida(pose));recordTask('feira')}
    setPanel(name);
    setNotice('');
  }

  function inspect(name: string, description?: string, bed: number | null = null) {
    showProfile(name==='Perfil');
    if(name==='Pedidos e missões') advanceVisit(n=>n+1);
    if(name==='Armazém') recordTask('store');
    setSelectedBed(bed);
    if (name === 'Feira') {setPose(sortearCida(pose));recordTask('feira')}
    setPanel(name);
    setNotice('');
    selectSeed(false);
    setMessage(description ?? 'Área clicável da prévia.');
    dialog.current?.showModal();
  }

  function openPopup() {
    const url = new URL(location.href);
    url.searchParams.set('popup', '1');
    window.open(url, 'farmquest', 'popup,width=680,height=740')?.focus();
  }

  const plantingReady = canUseBed && plantedAt === undefined;
  const harvestReady = canUseBed && stage === 'Pronto para colher';

  const growing = canUseBed && plantedAt !== undefined && !harvestReady;
  const progress = plantedAt === undefined ? 0 : Math.max(0, Math.min(100, (now - plantedAt) * 100 / TURNIP_GROWTH_MS));
  const sprite = stage === 'Broto' ? turnipStages.Broto : turnipStages.Crescendo;

  return <main>
    <div className="toolbar">
      {!popupMode && <button onClick={openPopup}>Abrir em pop-up</button>}
      <label>Teste · <select value={availableBeds} onChange={event => setAvailableBeds(Number(event.target.value))}>
        {[10, 11, 15, 20].map(count => <option key={count} value={count}>{count} canteiros livres</option>)}
      </select></label>
    </div>
    <div className="map">
      <img src="/background.webp" alt="Mapa da fazenda" />
      <span className="coin-balance" aria-label={`Saldo de ${planting.coins} moedas`}>{planting.coins}</span>
      <div className="bed-ground" aria-hidden="true" />
      {controls.map(([name,x,y,width,height,description]) =>
        <button key={name} className="area" aria-label={name} aria-haspopup={name==="Perfil"?"dialog":undefined} title={name==="Perfil"?"Abrir perfil do jogador":name}
          onClick={() => inspect(name, description)}
          style={{left:percent(x),top:percent(y),width:percent(width),height:percent(height)}}>{name==="Perfil"&&<span className="player-face" aria-hidden="true"><Portrait player={player} outfit={outfits[player.sex]}/></span>}</button>)}
      {beds.map(([name,x,y,width,height], index) => {
        const locked = index >= availableBeds;
        const crop = planting.beds[index];
        const bedStage = getStage(crop, now);
        const toolTip = locked ? 'Bloqueado.' : bedStage;
        const art = !locked && bedStage !== 'Disponível · terra vazia.' ? turnipStages[bedStage] : null;
        // Os recortes usam a mesma origem e escala do mapa de referência.
        return <button key={name} className="area bed" aria-label={name}
          title={`${name} · ${toolTip}`} onClick={() => inspect(name, toolTip, index)}
          style={{
            left: percent(x), top: percent(y), width: percent(width), height: percent(height),
            backgroundImage: index < 10 ? undefined : locked
              ? 'url(/background.webp)' : 'url(/terreno.png)',
            backgroundSize: `${1254 / width * 100}% ${1254 / height * 100}%`,
            backgroundPosition: `${x / (1254 - width) * 100}% ${y / (1254 - height) * 100}%`,
          }}>{art && <picture className="turnip-sprite" style={{ width: `${art[3]}%`, top: `${art[4]}%`, transform: `translate(-${art[2] / 64 * 100}%, -90.625%)` }}>
            <source media="(prefers-reduced-motion: reduce)" srcSet={turnipArt + art[1]} />
            <img src={turnipArt + art[0]} alt="" />
          </picture>}</button>;
      })}
    </div>
    <dialog ref={dialog} onClose={()=>showProfile(false)} className={inMissions ? 'missions-dialog' : profileOpen ? 'profile-dialog' : panel === 'Feira' ? 'feira-dialog' : growing || panel === 'Loja de sementes' || panel === 'Armazém' ? 'planting-dialog' : harvestReady ? 'harvest-dialog' : plantingReady ? 'planting-dialog' : undefined} aria-label={harvestReady ? 'Pronto para colher!' : plantingReady ? 'Escolha uma semente' : undefined} aria-labelledby={harvestReady || plantingReady ? undefined : 'detail-title'}>
       {inMissions ? <div key={visit} ref={missionHost} className="fq-book"/> : profileOpen ? <Profile coins={planting.coins} player={player} apply={setPlayer} close={()=>dialog.current?.close()}/> : panel === 'Feira' ?
        <Feira key={pose} pose={pose} coins={planting.coins} stock={planting.turnips} notice={notice}
          sell={n => trade('sell', n)} clear={() => setNotice('')}
          navigate={showShopPanel} close={() => dialog.current?.close()} />
        : panel === 'Loja de sementes' ?
        <SeedShop coins={planting.coins} seeds={planting.seeds} notice={notice}
          buy={n => trade('buy', n)} clear={() => setNotice('')}
          navigate={showShopPanel} close={() => dialog.current?.close()} />
        : panel === 'Armazém' ?
        <Warehouse seeds={planting.seeds} turnips={planting.turnips}
          shop={() => showShopPanel('Loja de sementes')} close={() => dialog.current?.close()} />
        : harvestReady ? <HarvestPanel crop="nabo" onHarvest={harvest} onClose={() => dialog.current?.close()} /> : plantingReady ? <PlantingPanel seeds={planting.seeds} selected={seedSelected} onSelect={() => selectSeed(true)} onPlant={plant} onClose={() => dialog.current?.close()} growthMs={TURNIP_GROWTH_MS} notice={notice} /> : growing ?
        <section className="growth">
          <header id="detail-title">{panel}</header>
          <div className="growth-info">
            <strong>Nabo</strong>
            <picture>
              <source media="(prefers-reduced-motion: reduce)" srcSet={turnipArt + sprite[1]} />
              <img src={turnipArt + sprite[0]} alt="" />
            </picture>
            <b>{stage}</b>
            <div className="growth-meter" role="progressbar" aria-label="Crescimento" aria-valuenow={Math.floor(progress)}>
              <div style={{width: progress + '%'}} />
            </div>
            <span>Colheita em <b role="timer">{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</b></span>
            <small role="status">{notice}</small>
          </div>
          <button autoFocus className="planting-hit planting-close" aria-label="Fechar" onClick={() => dialog.current?.close()} />
        </section> : <>
      <h2 id="detail-title">{panel}</h2>
      <p>{message}</p>
      {notice && <p role="status">{notice}</p>}
      <form method="dialog"><button autoFocus>Fechar</button></form>
      </>}
    </dialog>
  </main>;
}

createRoot(document.getElementById('root')!).render(<Farm />);
