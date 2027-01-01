import type { ApparelProduct } from '../data/catalog';

export interface VolumeTier {
  minQty: number;
  maxQty: number | null;
  discountPct: number;
  unitPrice: number;
  label: string;
  isFloorCap?: boolean;
}

export interface BulkQuote {
  baseUnitPrice: number;
  unitPrice: number;
  discountPct: number;
  floorPrice: number;
  maxDiscountPct: number;
  isAtFloor: boolean;
  isBelowMoq: boolean;
  moqNumber: number;
  unitLabel: string;
  unitLabelPlural: string;
  activeTier: VolumeTier;
  nextTier: VolumeTier | null;
  unitsToNextTier: number;
  savingsPerUnit: number;
  totalSavings: number;
  lineTotal: number;
  tiers: VolumeTier[];
}

const TIGHT_MARGIN_SUBCATEGORIES = new Set([
  'motorbike-suits',
  'leather-jackets',
]);

export function parseMoqNumber(moq: string): number {
  if (!moq || /no\s*moq/i.test(moq)) return 1;
  const match = moq.match(/(\d+)/);
  return match ? Math.max(1, Number(match[1])) : 1;
}

export function getUnitLabel(moq: string): { singular: string; plural: string } {
  const lower = (moq || '').toLowerCase();
  if (lower.includes('pair')) return { singular: 'pair', plural: 'pairs' };
  if (lower.includes('suit')) return { singular: 'suit', plural: 'suits' };
  if (lower.includes('set')) return { singular: 'set', plural: 'sets' };
  if (lower.includes('kit')) return { singular: 'kit', plural: 'kits' };
  return { singular: 'pc', plural: 'pcs' };
}

function roundPrice(val: number): number {
  return Math.round(val * 100) / 100;
}

function buildRangeLabel(minQty: number, maxQty: number | null): string {
  if (maxQty === null) return `${minQty}+`;
  return `${minQty}–${maxQty}`;
}

/**
 * Generates unified volume discount tiers starting at 1–20 (+10% small-order rate
 * above the catalog base price) and stepping down smoothly through 500+.
 */
export function getVolumeTiers(
  product: Pick<ApparelProduct, 'price' | 'moq' | 'subCategoryId'>
): VolumeTier[] {
  const base = Math.max(0, Number(product.price) || 0);
  const startRate = roundPrice(base * 1.1);
  const isTightMargin = TIGHT_MARGIN_SUBCATEGORIES.has(product.subCategoryId);

  // Multiplier relative to catalog base price; discountPct is calculated vs the 1–20 startRate.
  const rawBands: Array<{ minQty: number; maxQty: number | null; mult: number }> = isTightMargin
    ? [
        { minQty: 1, maxQty: 20, mult: 1.1 },
        { minQty: 21, maxQty: 49, mult: 1.0 },
        { minQty: 50, maxQty: 99, mult: 0.94 },
        { minQty: 100, maxQty: 249, mult: 0.89 },
        { minQty: 250, maxQty: 499, mult: 0.84 },
        { minQty: 500, maxQty: null, mult: 0.8 },
      ]
    : [
        { minQty: 1, maxQty: 20, mult: 1.1 },
        { minQty: 21, maxQty: 49, mult: 1.0 },
        { minQty: 50, maxQty: 99, mult: 0.94 },
        { minQty: 100, maxQty: 249, mult: 0.88 },
        { minQty: 250, maxQty: 499, mult: 0.82 },
        { minQty: 500, maxQty: null, mult: 0.76 },
      ];

  return rawBands.map((band, idx) => {
    const isFloorCap = idx === rawBands.length - 1;
    const unitPrice = roundPrice(base * band.mult);
    const discountPct =
      idx === 0 || startRate <= 0
        ? 0
        : Math.max(0, Math.round((1 - unitPrice / startRate) * 100));
    return {
      minQty: band.minQty,
      maxQty: band.maxQty,
      discountPct,
      unitPrice,
      label: buildRangeLabel(band.minQty, band.maxQty),
      isFloorCap,
    };
  });
}

/**
 * Calculates live bulk pricing for any requested quantity while strictly enforcing
 * the minimum floor price (discount cap).
 */
export function calculateBulkQuote(
  product: Pick<ApparelProduct, 'price' | 'moq' | 'subCategoryId'>,
  rawQuantity: number
): BulkQuote {
  const quantity = Math.max(1, Math.floor(Number(rawQuantity) || 1));
  const { singular: unitLabel, plural: unitLabelPlural } = getUnitLabel(product.moq);
  const tiers = getVolumeTiers(product);
  const baseUnitPrice = tiers[0].unitPrice; // 1–20 rate (+10% over catalog price)
  const floorTier = tiers[tiers.length - 1];
  const floorPrice = floorTier.unitPrice;
  const maxDiscountPct = floorTier.discountPct;
  const moqNumber = 1;

  let activeTier = tiers[0];
  let activeIdx = 0;

  if (quantity >= floorTier.minQty) {
    activeTier = floorTier;
    activeIdx = tiers.length - 1;
  } else {
    for (let i = 0; i < tiers.length; i++) {
      const t = tiers[i];
      if (quantity >= t.minQty && (t.maxQty === null || quantity <= t.maxQty)) {
        activeTier = t;
        activeIdx = i;
        break;
      }
    }
  }

  // Strictly enforce floor price so unit rate never drops below floorPrice
  const unitPrice = Math.max(floorPrice, activeTier.unitPrice);
  const discountPct = activeTier.discountPct;
  const isAtFloor = quantity >= floorTier.minQty;
  const isBelowMoq = false;
  const nextTier = activeIdx < tiers.length - 1 ? tiers[activeIdx + 1] : null;
  const unitsToNextTier = nextTier ? Math.max(0, nextTier.minQty - quantity) : 0;
  const savingsPerUnit = roundPrice(Math.max(0, baseUnitPrice - unitPrice));
  const totalSavings = roundPrice(savingsPerUnit * quantity);
  const lineTotal = roundPrice(unitPrice * quantity);

  return {
    baseUnitPrice,
    unitPrice,
    discountPct,
    floorPrice,
    maxDiscountPct,
    isAtFloor,
    isBelowMoq,
    moqNumber,
    unitLabel,
    unitLabelPlural,
    activeTier,
    nextTier,
    unitsToNextTier,
    savingsPerUnit,
    totalSavings,
    lineTotal,
    tiers,
  };
}

/** Compact price label: `$26` or `$26.50` */
export function formatUnitPrice(amount: number): string {
  const rounded = roundPrice(amount);
  if (Math.abs(rounded - Math.round(rounded)) < 0.005) {
    return `$${Math.round(rounded).toLocaleString('en-US')}`;
  }
  return `$${rounded.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/** Exact 2-decimal currency label for totals & line items: `$1,248.00` */
export function formatCurrency(amount: number): string {
  return `$${roundPrice(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
