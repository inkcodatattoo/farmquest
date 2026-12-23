export const layoutKey = 'farmquest.warehouse.positions.v1';
export type Layout = {seeds:number;turnips:number};
export function readLayout(): Layout {
  try {
    const v = JSON.parse(localStorage.getItem(layoutKey) || 'null');
    if (v && [v.seeds,v.turnips].every(i=>Number.isInteger(i)&&i>=0&&i<20)
        && v.seeds !== v.turnips) return {seeds:v.seeds,turnips:v.turnips};
  } catch { /* A organização padrão funciona sem armazenamento. */ }
  return {seeds:0,turnips:1};
}
export function moveStack(layout:Layout, key:keyof Layout, target:number):Layout {
  const other = key === 'seeds' ? 'turnips' : 'seeds';
  if (!Number.isInteger(target) || target<0 || target>=20) return layout;
  return {...layout,[key]:target,[other]:layout[other]===target ? layout[key] : layout[other]};
}
