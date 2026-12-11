import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { NamedReaction } from '@organic/shared-types';
import { ChemicalStructureSvg } from './ChemicalStructureSvg';
import { formatChem } from '../utils/formatChem';
import {
  buildArrowSteps,
  computeDiagramMetrics,
  scaleDiagramBondLength,
  selectDiagramLayoutMode,
  type ArrowStepSpec,
} from '../utils/reactionDiagramLayout';

interface ResponsiveReactionDiagramProps {
  structures?: NamedReaction['structures'];
  reagents: string[];
  conditions: string[];
  compact?: boolean;
  equationFallback?: string;
}

const DynamicReactionArrow = React.memo(function DynamicReactionArrow({
  spec,
  vertical = false,
}: {
  spec: ArrowStepSpec;
  vertical?: boolean;
}) {
  if (vertical) {
    return (
      <div className="flex shrink-0 items-center justify-center gap-2 py-1 text-center">
        <svg width={16} height={28} viewBox="0 0 16 28" aria-hidden="true" className="shrink-0">
          <line x1={8} y1={2} x2={8} y2={20} stroke="#0F2557" strokeWidth={2} strokeLinecap="round" />
          <polygon points="4,19 8,27 12,19" fill="#0F2557" />
        </svg>
        {(spec.aboveLines.length > 0 || spec.belowLines.length > 0) && (
          <div className="flex flex-col items-start text-left">
            {spec.aboveLines.map((line, i) => (
              <span
                key={`vab-${i}`}
                className="text-[10.5px] font-bold leading-tight text-blue-700"
              >
                {formatChem(line)}
              </span>
            ))}
            {spec.belowLines.map((line, i) => (
              <span
                key={`vbl-${i}`}
                className="text-[9.5px] font-medium leading-tight text-purple-700"
              >
                {formatChem(line)}
              </span>
            ))}
          </div>
        )}
      </div>
    );
  }

  const w = spec.arrowWidthPx;
  return (
    <div className="flex shrink-0 flex-col items-center px-1 text-center">
      {spec.aboveLines.length > 0 && (
        <div
          className="mb-1 flex flex-col items-center space-y-0.5 text-center"
          style={{ maxWidth: `${w + 16}px` }}
        >
          {spec.aboveLines.map((line, i) => (
            <span
              key={`ab-${i}`}
              className="break-words text-[10.5px] font-bold leading-tight text-blue-700"
            >
              {formatChem(line)}
            </span>
          ))}
        </div>
      )}

      <svg
        width={w}
        height={12}
        viewBox={`0 0 ${w} 12`}
        aria-hidden="true"
        className="shrink-0"
      >
        <line
          x1={2}
          y1={6}
          x2={w - 8}
          y2={6}
          stroke="#0F2557"
          strokeWidth={2}
          strokeLinecap="round"
        />
        <polygon points={`${w - 9},2 ${w - 1},6 ${w - 9},10`} fill="#0F2557" />
      </svg>

      {spec.belowLines.length > 0 && (
        <div
          className="mt-1 flex flex-col items-center space-y-0.5 text-center"
          style={{ maxWidth: `${w + 16}px` }}
        >
          {spec.belowLines.map((line, i) => (
            <span
              key={`bl-${i}`}
              className="break-words text-[9.5px] font-medium leading-tight text-purple-700"
            >
              {formatChem(line)}
            </span>
          ))}
        </div>
      )}
    </div>
  );
});

export const ResponsiveReactionDiagram = React.memo(function ResponsiveReactionDiagram({
  structures,
  reagents,
  conditions,
  compact = false,
  equationFallback,
}: ResponsiveReactionDiagramProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(!compact);
  const [dims, setDims] = useState(() => ({
    containerWidth: typeof window !== 'undefined' ? Math.min(920, window.innerWidth - 48) : 760,
    viewportWidth: typeof window !== 'undefined' ? window.innerWidth : 1024,
    viewportHeight: typeof window !== 'undefined' ? window.innerHeight : 768,
  }));

  useEffect(() => {
    if (visible) return;
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '220px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [visible]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    let timer: number | undefined;
    const update = () => {
      const rect = el.getBoundingClientRect();
      const cw = Math.max(280, Math.round(rect.width));
      setDims((prev) => {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        if (prev.containerWidth === cw && prev.viewportWidth === vw && prev.viewportHeight === vh) {
          return prev;
        }
        return { containerWidth: cw, viewportWidth: vw, viewportHeight: vh };
      });
    };

    update();
    const ro = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(update, 80);
    });
    ro.observe(el);

    return () => {
      window.clearTimeout(timer);
      ro.disconnect();
    };
  }, []);

  const reactantsList = useMemo(() => {
    if (structures?.reactantDiagrams && structures.reactantDiagrams.length > 0) {
      return structures.reactantDiagrams.filter((d) => d.nodes.length > 0);
    }
    return structures?.reactantDiagram && structures.reactantDiagram.nodes.length > 0
      ? [structures.reactantDiagram]
      : [];
  }, [structures]);

  const productsList = useMemo(() => {
    if (structures?.productDiagrams && structures.productDiagrams.length > 0) {
      return structures.productDiagrams.filter((d) => d.nodes.length > 0);
    }
    return structures?.productDiagram && structures.productDiagram.nodes.length > 0
      ? [structures.productDiagram]
      : [];
  }, [structures]);

  const hasReactant = reactantsList.length > 0;
  const hasIntermediate = Boolean(
    structures?.intermediateDiagram && structures.intermediateDiagram.nodes.length > 0
  );
  const hasProduct = productsList.length > 0;

  const metrics = useMemo(
    () =>
      computeDiagramMetrics(
        dims.containerWidth,
        dims.viewportWidth,
        dims.viewportHeight,
        compact
      ),
    [dims.containerWidth, dims.viewportWidth, dims.viewportHeight, compact]
  );

  const arrowSteps = useMemo(
    () => buildArrowSteps(reagents, conditions, hasIntermediate, metrics),
    [reagents, conditions, hasIntermediate, metrics]
  );

  const estimatedWidth = useMemo(() => {
    const rW =
      reactantsList.reduce((sum, d) => sum + (scaleDiagramBondLength(d).width ?? 140) * metrics.scale + 16, 0) +
      Math.max(0, reactantsList.length - 1) * 20;
    const iW = hasIntermediate && structures?.intermediateDiagram
      ? (scaleDiagramBondLength(structures.intermediateDiagram).width ?? 140) * metrics.scale + 16
      : 0;
    const pW =
      productsList.reduce((sum, d) => sum + (scaleDiagramBondLength(d).width ?? 140) * metrics.scale + 16, 0) +
      Math.max(0, productsList.length - 1) * 20;
    const arrowsW = arrowSteps.reduce((sum, a) => sum + a.arrowWidthPx + 16, 0);
    return Math.round(rW + iW + pW + arrowsW + metrics.paddingX * 2);
  }, [reactantsList, productsList, structures, hasIntermediate, arrowSteps, metrics]);

  const hasMultipleSpecies = reactantsList.length > 1 || productsList.length > 1;
  const isPortraitNarrow = !metrics.isLandscape && dims.containerWidth <= 430;
  const isMobileOrTablet = dims.viewportWidth < 1024;

  const layoutMode = useMemo(() => {
    if (isMobileOrTablet) return 'stacked';
    return selectDiagramLayoutMode(
      estimatedWidth,
      dims.containerWidth,
      hasIntermediate,
      hasMultipleSpecies,
      isPortraitNarrow
    );
  }, [
    isMobileOrTablet,
    estimatedWidth,
    dims.containerWidth,
    hasIntermediate,
    hasMultipleSpecies,
    isPortraitNarrow,
  ]);

  const effectiveScale =
    layoutMode === 'scaled' && estimatedWidth > 0
      ? Number(Math.max(0.68, metrics.scale * (dims.containerWidth / estimatedWidth)).toFixed(2))
      : metrics.scale;

  if (!hasReactant && !hasProduct) {
    if (!equationFallback) return null;
    return (
      <div
        ref={containerRef}
        className="mt-2 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-[#0F2557]"
      >
        {formatChem(equationFallback)}
      </div>
    );
  }

  const renderReactants = () => (
    <div className="flex min-w-0 max-w-full flex-wrap items-center justify-center gap-2" data-testid="diagram-reactants">
      {reactantsList.map((spec, idx) => (
        <React.Fragment key={`r-${idx}`}>
          {idx > 0 && (
            <span className="shrink-0 text-sm font-bold text-slate-500" aria-hidden="true">
              +
            </span>
          )}
          <div className="min-w-0 max-w-full rounded-lg bg-slate-50/80 px-2 py-1.5">
            <ChemicalStructureSvg
              spec={spec}
              scale={effectiveScale}
              fontSize={metrics.fontSize}
              strokeWidth={metrics.strokeWidth}
            />
          </div>
        </React.Fragment>
      ))}
    </div>
  );

  const renderProducts = () => (
    <div className="flex min-w-0 max-w-full flex-wrap items-center justify-center gap-2" data-testid="diagram-products">
      {productsList.map((spec, idx) => (
        <React.Fragment key={`p-${idx}`}>
          {idx > 0 && (
            <span className="shrink-0 text-sm font-bold text-slate-500" aria-hidden="true">
              +
            </span>
          )}
          <div className="min-w-0 max-w-full rounded-lg bg-emerald-50/50 px-2 py-1.5">
            <ChemicalStructureSvg
              spec={spec}
              scale={effectiveScale}
              fontSize={metrics.fontSize}
              strokeWidth={metrics.strokeWidth}
            />
          </div>
        </React.Fragment>
      ))}
    </div>
  );

  return (
    <div
      ref={containerRef}
      data-testid="responsive-reaction-diagram"
      data-layout-mode={layoutMode}
      data-breakpoint={metrics.breakpoint}
      className={`mt-2 w-full min-w-0 max-w-full box-border rounded-xl border border-slate-200 bg-white shadow-xs ${
        layoutMode === 'scrollable' ? 'overflow-x-auto' : 'overflow-visible'
      }`}
      style={{ padding: `${compact ? 8 : 12}px ${metrics.paddingX}px` }}
    >
      {!visible ? (
        <div className="h-24 animate-pulse rounded-lg bg-slate-100" />
      ) : layoutMode === 'stacked' ? (
        <div className="flex w-full min-w-0 flex-col items-center gap-2">
          {hasReactant && renderReactants()}
          <DynamicReactionArrow spec={arrowSteps[0]} vertical />
          {hasIntermediate && structures?.intermediateDiagram && (
            <>
              <div className="min-w-0 max-w-full rounded-lg border border-dashed border-amber-300 bg-amber-50/60 px-2 py-1.5">
                <ChemicalStructureSvg
                  spec={structures.intermediateDiagram}
                  scale={effectiveScale}
                  fontSize={metrics.fontSize}
                  strokeWidth={metrics.strokeWidth}
                />
              </div>
              {arrowSteps[1] && <DynamicReactionArrow spec={arrowSteps[1]} vertical />}
            </>
          )}
          {hasProduct && renderProducts()}
        </div>
      ) : (
        <div
          className="inline-flex min-w-full items-center justify-around"
          style={{ gap: `${metrics.gap}px` }}
        >
          {hasReactant && renderReactants()}

          <DynamicReactionArrow spec={arrowSteps[0]} />

          {hasIntermediate && structures?.intermediateDiagram && (
            <>
              <div className="shrink-0 rounded-lg border border-dashed border-amber-300 bg-amber-50/60 px-2 py-1.5">
                <ChemicalStructureSvg
                  spec={structures.intermediateDiagram}
                  scale={effectiveScale}
                  fontSize={metrics.fontSize}
                  strokeWidth={metrics.strokeWidth}
                />
              </div>
              {arrowSteps[1] && <DynamicReactionArrow spec={arrowSteps[1]} />}
            </>
          )}

          {hasProduct && renderProducts()}
        </div>
      )}
    </div>
  );
});
