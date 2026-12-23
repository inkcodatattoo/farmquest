export const TURNIP_GROWTH_MS = 20_000;
export const INITIAL_COINS = 50;
export const SEED_PRICE = 10;
export const TURNIP_PRICE = 15;
const key = 'farmquest.turnip-preview.v1';

export type Planting = { seeds: number; turnips: number; coins: number; beds: Record<number, number> };
const initial: Planting = { seeds: 2, turnips: 0, coins: INITIAL_COINS, beds: {} };

export function loadPlanting(fallback: Planting = initial): Planting {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (value && Number.isInteger(value.seeds) && value.seeds >= 0 &&
        Number.isInteger(value.turnips) && value.turnips >= 0) {
      const beds: Record<number, number> = {};
      if (value.beds && typeof value.beds === 'object') {
        for (let index = 0; index < 20; index++) {
          if (Number.isFinite(value.beds[index])) beds[index] = value.beds[index];
        }
      } else if (Number.isFinite(value.plantedAt)) {
        beds[0] = value.plantedAt;
      }
      const coins = Number.isSafeInteger(value.coins) && value.coins >= 0 ? value.coins : INITIAL_COINS;
      return { seeds: value.seeds, turnips: value.turnips, coins, beds };
    }
  } catch {
    // A prévia também funciona quando o armazenamento estiver indisponível.
  }
  return fallback;
}

export function savePlanting(value: Planting): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function getStage(plantedAt: number | undefined, now: number) {
  if (plantedAt === undefined) return 'Disponível · terra vazia.';
  const elapsed = now - plantedAt;
  if (elapsed >= TURNIP_GROWTH_MS) return 'Pronto para colher';
  return elapsed < TURNIP_GROWTH_MS / 3 ? 'Broto' : 'Crescendo';
}


export function sellTurnip(value: Planting, quantity = 1): Planting | null {
  if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > value.turnips) return null;
  const coins = value.coins + quantity * TURNIP_PRICE;
  if (!Number.isSafeInteger(coins)) return null;
  return { ...value, turnips: value.turnips - quantity, coins };
}

export function buySeed(value: Planting, quantity = 1): Planting | null {
  if (!Number.isSafeInteger(quantity) || quantity < 1 ||
      quantity > Math.floor(value.coins / SEED_PRICE) ||
      !Number.isSafeInteger(value.seeds + quantity)) return null;
  return { ...value, seeds: value.seeds + quantity, coins: value.coins - SEED_PRICE * quantity };
}
