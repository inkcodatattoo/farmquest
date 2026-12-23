export function PlantingPanel({seeds, selected, onSelect, onPlant, onClose, growthMs, notice}: {seeds:number; selected:boolean; onSelect:()=>void; onPlant:()=>void; onClose:()=>void; growthMs:number; notice:string}) {
  const seconds = Math.ceil(growthMs / 1000);
  const duration = seconds % 60 === 0 ? `${seconds / 60} min` : `${seconds} s`;
  return <div className="planting-art">
    <img className="planting-base" src="/plantio/Base.png" alt="Escolha uma semente" />
    <div className="planting-grid">
      {seeds > 0 ? <button className={`planting-card ${selected ? 'selected' : ''}`} aria-pressed={selected} onClick={onSelect}>
        <img src="/plantio/sementes/nabo.png" alt="" />
        <strong>Nabo</strong><span>×{seeds}</span><span>◷ {duration}</span>
        {selected && <span className="planting-check">✓</span>}
      </button> : <p>Você não possui sementes. Visite a loja de sementes.</p>}
      {notice && <p role="status">{notice}</p>}
    </div>
    <button className="planting-hit planting-confirm" aria-label="Plantar" disabled={!selected || seeds < 1} onClick={onPlant}/>
    <button className="planting-hit planting-close" aria-label="Fechar" onClick={onClose}/>
  </div>;
}
