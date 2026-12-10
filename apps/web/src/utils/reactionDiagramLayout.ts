import type { ChemicalDiagramSpec } from '@organic/shared-types';

export const BOND_LENGTH_SCALE = 0.5;
export const MIN_SCALED_BOND_PX = 19;

/**
 * Scales all molecular coordinates around the geometric centre of the molecule
 * by `bondLengthScale` (default 0.5), preserving exact bond angles, ring
 * geometry, stereochemistry, and atom connectivity while enforcing a minimum
 * bond length floor so adjacent atom labels never collide.
 */
export function scaleDiagramBondLength(
  spec: ChemicalDiagramSpec,
  bondLengthScale = BOND_LENGTH_SCALE
): ChemicalDiagramSpec {
  if (spec.nodes.length < 2 || bondLengthScale === 1) {
    return spec;
  }

  let effectiveBondScale = bondLengthScale;
  if (spec.bonds.length > 0) {
    const nodeMap = new Map(spec.nodes.map((n) => [n.id, n]));
    let minOrigLabeledBond = Infinity;
    for (const b of spec.bonds) {
      const a = nodeMap.get(b.from);
      const z = nodeMap.get(b.to);
      if (!a || !z) continue;
      if ((a.label && a.label !== '•') || (z.label && z.label !== '•')) {
        const len = Math.hypot(z.x - a.x, z.y - a.y);
        if (len > 0 && len < minOrigLabeledBond) minOrigLabeledBond = len;
      }
    }
    if (Number.isFinite(minOrigLabeledBond) && minOrigLabeledBond * bondLengthScale < MIN_SCALED_BOND_PX) {
      effectiveBondScale = Math.min(1, Number((MIN_SCALED_BOND_PX / minOrigLabeledBond).toFixed(3)));
    }
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const n of spec.nodes) {
    if (n.x < minX) minX = n.x;
    if (n.x > maxX) maxX = n.x;
    if (n.y < minY) minY = n.y;
    if (n.y > maxY) maxY = n.y;
  }

  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const scaleX = (x: number) => cx + (x - cx) * effectiveBondScale;
  const scaleY = (y: number) => cy + (y - cy) * effectiveBondScale;

  const rawNodes = spec.nodes.map((n) => ({
    ...n,
    x: scaleX(n.x),
    y: scaleY(n.y),
  }));

  const rawArrows = spec.curvedArrows?.map((a) => ({
    ...a,
    fromX: scaleX(a.fromX),
    fromY: scaleY(a.fromY),
    toX: scaleX(a.toX),
    toY: scaleY(a.toY),
    ctrlX: a.ctrlX !== undefined ? scaleX(a.ctrlX) : undefined,
    ctrlY: a.ctrlY !== undefined ? scaleY(a.ctrlY) : undefined,
  }));

  const rawAnns = spec.annotations?.map((ann) => ({
    ...ann,
    x: scaleX(ann.x),
    y: scaleY(ann.y),
  }));

  let tMinX = Infinity;
  let tMaxX = -Infinity;
  let tMinY = Infinity;
  let tMaxY = -Infinity;
  for (const n of rawNodes) {
    if (n.x < tMinX) tMinX = n.x;
    if (n.x > tMaxX) tMaxX = n.x;
    if (n.y < tMinY) tMinY = n.y;
    if (n.y > tMaxY) tMaxY = n.y;
  }
  if (rawAnns) {
    for (const ann of rawAnns) {
      if (ann.x < tMinX) tMinX = ann.x;
      if (ann.x > tMaxX) tMaxX = ann.x;
      if (ann.y < tMinY) tMinY = ann.y;
      if (ann.y > tMaxY) tMaxY = ann.y;
    }
  }

  const padX = 28;
  const padY = 22;
  const offX = padX - tMinX;
  const offY = padY - tMinY;

  return {
    ...spec,
    width: Math.max(84, Math.round(tMaxX - tMinX + padX * 2)),
    height: Math.max(54, Math.round(tMaxY - tMinY + padY * 2)),
    nodes: rawNodes.map((n) => ({
      ...n,
      x: Number((n.x + offX).toFixed(2)),
      y: Number((n.y + offY).toFixed(2)),
    })),
    curvedArrows: rawArrows?.map((a) => ({
      ...a,
      fromX: Number((a.fromX + offX).toFixed(2)),
      fromY: Number((a.fromY + offY).toFixed(2)),
      toX: Number((a.toX + offX).toFixed(2)),
      toY: Number((a.toY + offY).toFixed(2)),
      ctrlX: a.ctrlX !== undefined ? Number((a.ctrlX + offX).toFixed(2)) : undefined,
      ctrlY: a.ctrlY !== undefined ? Number((a.ctrlY + offY).toFixed(2)) : undefined,
    })),
    annotations: rawAnns?.map((ann) => ({
      ...ann,
      x: Number((ann.x + offX).toFixed(2)),
      y: Number((ann.y + offY).toFixed(2)),
    })),
  };
}

export type DiagramBreakpoint =
  | 'extra-compact' // 320-374px
  | 'compact' // 375-430px
  | 'medium' // 431-767px
  | 'tablet' // 768-1023px
  | 'expanded'; // 1024px+

export type DiagramLayoutMode = 'inline' | 'scaled' | 'scrollable' | 'multistep' | 'stacked';

export interface DiagramMetrics {
  breakpoint: DiagramBreakpoint;
  scale: number;
  fontSize: number;
  strokeWidth: number;
  paddingX: number;
  gap: number;
  minArrowPx: number;
  maxArrowPx: number;
  isLandscape: boolean;
}

export interface ArrowStepSpec {
  stepNumber?: number;
  aboveLines: string[];
  belowLines: string[];
  arrowWidthPx: number;
}

export function getDiagramBreakpoint(width: number): DiagramBreakpoint {
  if (width < 375) return 'extra-compact';
  if (width <= 430) return 'compact';
  if (width < 768) return 'medium';
  if (width < 1024) return 'tablet';
  return 'expanded';
}

export function computeDiagramMetrics(
  containerWidth: number,
  viewportWidth = containerWidth,
  viewportHeight = 800,
  compactCard = false
): DiagramMetrics {
  const breakpoint = getDiagramBreakpoint(containerWidth);
  const isLandscape = viewportWidth > viewportHeight && viewportWidth >= 560;
  const compactFactor = compactCard ? 0.92 : 1;

  const presets: Record<
    DiagramBreakpoint,
    Omit<DiagramMetrics, 'breakpoint' | 'isLandscape'>
  > = {
    'extra-compact': {
      scale: 0.72,
      fontSize: 10,
      strokeWidth: 1.6,
      paddingX: 8,
      gap: 6,
      minArrowPx: 72,
      maxArrowPx: 185,
    },
    compact: {
      scale: 0.8,
      fontSize: 10.5,
      strokeWidth: 1.7,
      paddingX: 10,
      gap: 8,
      minArrowPx: 82,
      maxArrowPx: 215,
    },
    medium: {
      scale: 0.9,
      fontSize: 11.5,
      strokeWidth: 1.85,
      paddingX: 12,
      gap: 10,
      minArrowPx: 92,
      maxArrowPx: 250,
    },
    tablet: {
      scale: 1.0,
      fontSize: 12,
      strokeWidth: 2.0,
      paddingX: 14,
      gap: 12,
      minArrowPx: 100,
      maxArrowPx: 280,
    },
    expanded: {
      scale: 1.12,
      fontSize: 13,
      strokeWidth: 2.15,
      paddingX: 16,
      gap: 16,
      minArrowPx: 112,
      maxArrowPx: 320,
    },
  };

  const base = presets[breakpoint];
  const landscapeBoost = isLandscape && breakpoint !== 'expanded' ? 1.06 : 1;

  return {
    breakpoint,
    scale: Number((base.scale * compactFactor * landscapeBoost).toFixed(2)),
    fontSize: Number((base.fontSize * (isLandscape ? 1.04 : 1)).toFixed(1)),
    strokeWidth: base.strokeWidth,
    paddingX: base.paddingX,
    gap: base.gap,
    minArrowPx: base.minArrowPx,
    maxArrowPx: base.maxArrowPx,
    isLandscape,
  };
}

/**
 * Calculates reaction arrow width dynamically from the longest reagent/condition
 * text line so labels above and below the arrow never clip or collide with heads.
 */
export function computeDynamicArrowWidth(
  aboveLines: string[],
  belowLines: string[],
  metrics: DiagramMetrics
): number {
  const allLines = [...aboveLines, ...belowLines].filter(Boolean);
  const longestLen = allLines.reduce((max, line) => Math.max(max, line.trim().length), 0);
  const charPx = metrics.breakpoint === 'extra-compact' ? 5.6 : 6.2;
  const computed = Math.round(longestLen * charPx + 28);
  return Math.max(metrics.minArrowPx, Math.min(metrics.maxArrowPx, computed));
}

/**
 * Splits multi-step reagent lists (e.g. ["1. Hg(OAc)2, H2O / THF", "2. NaBH4 / OH-"])
 * into per-step arrow specifications when an intermediate diagram is present.
 */
export function buildArrowSteps(
  reagents: string[],
  conditions: string[],
  hasIntermediate: boolean,
  metrics: DiagramMetrics
): ArrowStepSpec[] {
  if (!hasIntermediate) {
    const aboveLines = reagents.slice(0, 3);
    const belowLines = conditions.slice(0, 2);
    return [
      {
        aboveLines,
        belowLines,
        arrowWidthPx: computeDynamicArrowWidth(aboveLines, belowLines, metrics),
      },
    ];
  }

  // Try to split step 1 and step 2 reagents cleanly
  const step1Reagents: string[] = [];
  const step2Reagents: string[] = [];
  for (const r of reagents) {
    if (/^\s*2\./.test(r)) step2Reagents.push(r);
    else step1Reagents.push(r);
  }

  const above1 = step1Reagents.length > 0 ? step1Reagents : reagents.slice(0, 1);
  const below1 = conditions.slice(0, 1);
  const below2 = conditions.slice(1, 2);
  const above2 =
    step2Reagents.length > 0
      ? step2Reagents
      : below2.some((c) => /Δ|heat|dehydrat/i.test(c))
        ? ['Heat / Δ (−H2O)']
        : ['Workup / Step 2'];

  return [
    {
      stepNumber: 1,
      aboveLines: above1,
      belowLines: below1,
      arrowWidthPx: computeDynamicArrowWidth(above1, below1, metrics),
    },
    {
      stepNumber: 2,
      aboveLines: above2,
      belowLines: below2,
      arrowWidthPx: computeDynamicArrowWidth(above2, below2, metrics),
    },
  ];
}

export function selectDiagramLayoutMode(
  totalContentWidth: number,
  containerWidth: number,
  hasIntermediate: boolean,
  _hasMultipleSpecies = false,
  isPortraitNarrow = false
): DiagramLayoutMode {
  if (isPortraitNarrow && totalContentWidth > containerWidth) {
    return 'stacked';
  }
  if (hasIntermediate) {
    return totalContentWidth > containerWidth ? 'scrollable' : 'multistep';
  }
  if (totalContentWidth <= containerWidth) return 'inline';
  if (totalContentWidth <= containerWidth * 1.15) return 'scaled';
  return 'scrollable';
}
