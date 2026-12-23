const cropIds = ['abacaxi', 'abobora', 'amendoim', 'arroz', 'banana', 'batata', 'batata_doce', 'berinjela', 'cana', 'cenoura', 'cereja', 'ervilha', 'kiwi', 'laranja', 'lichia', 'limao', 'maca', 'manga', 'melancia', 'melao', 'milho', 'morango', 'nabo', 'pepino', 'pessego', 'pimenta', 'roma', 'tomate', 'trigo', 'uva'] as const;
export type CropId = typeof cropIds[number];
export const harvestPanels = Object.fromEntries(cropIds.map(id => [id, `/paineis/${id}.png`])) as Record<CropId, string>;
export function HarvestPanel({ crop, onHarvest, onClose }: { crop: CropId; onHarvest: () => void; onClose: () => void }) {
  return <div className="harvest-art">
    <img src={harvestPanels[crop]} alt="Pronto para colher!" />
    <button className="harvest-hit harvest-confirm" aria-label={`Colher ${crop.replace('_', ' ')}`} onClick={onHarvest} />
    <button className="harvest-hit harvest-close" aria-label="Fechar" onClick={onClose} autoFocus />
  </div>;
}
