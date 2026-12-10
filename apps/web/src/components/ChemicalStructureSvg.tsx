import React from 'react';
import type { ChemicalBond, ChemicalDiagramSpec, ChemicalStructureNode } from '@organic/shared-types';
import { formatChem } from '../utils/formatChem';
import { scaleDiagramBondLength } from '../utils/reactionDiagramLayout';

function renderBond(
  bond: ChemicalBond,
  nodeMap: Map<string, ChemicalStructureNode>,
  idx: number,
  strokeWidth: number,
  ringCenter: { x: number; y: number }
): React.ReactNode {
  const from = nodeMap.get(bond.from);
  const to = nodeMap.get(bond.to);
  if (!from || !to) return null;

  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;

  // Shorten slightly if endpoints have visible atom labels
  const startPad = from.label && from.label !== '•' ? 7 : 1.5;
  const endPad = to.label && to.label !== '•' ? 7 : 1.5;
  const ux = dx / len;
  const uy = dy / len;
  const x1 = from.x + ux * Math.min(startPad, len * 0.28);
  const y1 = from.y + uy * Math.min(startPad, len * 0.28);
  const x2 = to.x - ux * Math.min(endPad, len * 0.28);
  const y2 = to.y - uy * Math.min(endPad, len * 0.28);

  if (bond.order === 1) {
    return (
      <line
        key={`b-${idx}`}
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke="#0F2557"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    );
  }

  if (bond.order === 2) {
    const off = 2.2;
    return (
      <g key={`b-${idx}`}>
        <line
          x1={x1 + nx * off}
          y1={y1 + ny * off}
          x2={x2 + nx * off}
          y2={y2 + ny * off}
          stroke="#0F2557"
          strokeWidth={1.6}
          strokeLinecap="round"
        />
        <line
          x1={x1 - nx * off}
          y1={y1 - ny * off}
          x2={x2 - nx * off}
          y2={y2 - ny * off}
          stroke="#0F2557"
          strokeWidth={1.6}
          strokeLinecap="round"
        />
      </g>
    );
  }

  if (bond.order === 3) {
    const off = 2.8;
    return (
      <g key={`b-${idx}`}>
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#0F2557" strokeWidth={1.5} strokeLinecap="round" />
        <line
          x1={x1 + nx * off}
          y1={y1 + ny * off}
          x2={x2 + nx * off}
          y2={y2 + ny * off}
          stroke="#0F2557"
          strokeWidth={1.45}
          strokeLinecap="round"
        />
        <line
          x1={x1 - nx * off}
          y1={y1 - ny * off}
          x2={x2 - nx * off}
          y2={y2 - ny * off}
          stroke="#0F2557"
          strokeWidth={1.45}
          strokeLinecap="round"
        />
      </g>
    );
  }

  if (bond.order === 'aromatic') {
    const off = 3.2;
    const midX = (x1 + x2) / 2;
    const midY = (y1 + y2) / 2;
    const toCenterDot = nx * (ringCenter.x - midX) + ny * (ringCenter.y - midY);
    const inX = toCenterDot >= 0 ? nx : -nx;
    const inY = toCenterDot >= 0 ? ny : -ny;
    const trim = len * 0.18;
    const innerStroke = Math.max(1.4, Number((strokeWidth * 0.85).toFixed(2)));
    return (
      <g key={`b-${idx}`}>
        <line
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke="#0F2557"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        <line
          x1={x1 + ux * trim + inX * off}
          y1={y1 + uy * trim + inY * off}
          x2={x2 - ux * trim + inX * off}
          y2={y2 - uy * trim + inY * off}
          stroke="#0F2557"
          strokeWidth={innerStroke}
          strokeLinecap="round"
        />
      </g>
    );
  }

  if (bond.order === 'wedge') {
    const w = 3.5;
    const points = `${x1},${y1} ${x2 + nx * w},${y2 + ny * w} ${x2 - nx * w},${y2 - ny * w}`;
    return <polygon key={`b-${idx}`} points={points} fill="#0F2557" />;
  }

  if (bond.order === 'dashed') {
    const bars = 5;
    return (
      <g key={`b-${idx}`}>
        {Array.from({ length: bars }, (_, b) => {
          const t = (b + 1) / bars;
          const cx = x1 + (x2 - x1) * t;
          const cy = y1 + (y2 - y1) * t;
          const halfW = 1.2 + t * 3.2;
          return (
            <line
              key={`dash-${idx}-${b}`}
              x1={cx - nx * halfW}
              y1={cy - ny * halfW}
              x2={cx + nx * halfW}
              y2={cy + ny * halfW}
              stroke="#0F2557"
              strokeWidth={1.6}
              strokeLinecap="round"
            />
          );
        })}
      </g>
    );
  }

  return null;
}

interface ChemicalStructureSvgProps {
  spec: ChemicalDiagramSpec;
  compact?: boolean;
  scale?: number;
  fontSize?: number;
  strokeWidth?: number;
}

export const ChemicalStructureSvg = React.memo(function ChemicalStructureSvg({
  spec: rawSpec,
  compact = false,
  scale,
  fontSize,
  strokeWidth = 2,
}: ChemicalStructureSvgProps) {
  const spec = React.useMemo(() => scaleDiagramBondLength(rawSpec), [rawSpec]);

  const nodeMap = React.useMemo(() => {
    const map = new Map<string, ChemicalStructureNode>();
    for (const node of spec.nodes) {
      map.set(node.id, node);
    }
    return map;
  }, [spec.nodes]);

  const ringCenter = React.useMemo(() => {
    const ringNodes = spec.nodes.filter((n) => !n.label || n.label === '•');
    const pts = ringNodes.length >= 3 ? ringNodes : spec.nodes;
    if (pts.length === 0) return { x: 0, y: 0 };
    const sum = pts.reduce((acc, n) => ({ x: acc.x + n.x, y: acc.y + n.y }), { x: 0, y: 0 });
    return { x: sum.x / pts.length, y: sum.y / pts.length };
  }, [spec.nodes]);

  const width = spec.width || 180;
  const height = spec.height || 100;
  const effectiveScale = scale ?? (compact ? 0.85 : 1);
  const effectiveFontSize = fontSize ?? (compact ? 11 : 12);

  return (
    <div className="inline-flex min-w-0 max-w-full flex-col items-center">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width={Math.round(width * effectiveScale)}
        height={Math.round(height * effectiveScale)}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={spec.title ?? 'Chemical structure diagram'}
        className="h-auto max-w-full overflow-visible"
      >
        {spec.bonds.map((bond, idx) => renderBond(bond, nodeMap, idx, strokeWidth, ringCenter))}

        {spec.curvedArrows?.map((arrow, idx) => {
          const cx = arrow.ctrlX ?? (arrow.fromX + arrow.toX) / 2;
          const cy = arrow.ctrlY ?? Math.min(arrow.fromY, arrow.toY) - 18;
          return (
            <path
              key={`ca-${idx}`}
              d={`M ${arrow.fromX} ${arrow.fromY} Q ${cx} ${cy} ${arrow.toX} ${arrow.toY}`}
              fill="none"
              stroke="#DC2626"
              strokeWidth={1.5}
              strokeDasharray={arrow.type === 'fishhook' ? '3 2' : undefined}
            />
          );
        })}

        {spec.nodes.map((node) => {
          if (!node.label || node.label === '•') {
            return (
              <circle
                key={node.id}
                cx={node.x}
                cy={node.y}
                r={0.9}
                fill="#0F2557"
              />
            );
          }

          const isHetero = !/^C(H\d*)?$/.test(node.label);
          const color = node.label.includes('Br') || node.label.includes('Cl') || node.label.includes('I')
            ? '#B45309'
            : node.label.includes('O')
              ? '#B91C1C'
              : node.label.includes('N')
                ? '#1D4ED8'
                : node.label.includes('B') || node.label.includes('Hg') || node.label.includes('Zn') || node.label.includes('Mn') || node.label.includes('Os')
                  ? '#047857'
                  : '#0F2557';

          return (
            <g key={node.id}>
              <text
                x={node.x}
                y={node.y + 4}
                textAnchor="middle"
                fontSize={effectiveFontSize}
                fontWeight={isHetero ? 700 : 600}
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                fill={color}
                stroke="#FFFFFF"
                strokeWidth={4}
                paintOrder="stroke"
              >
                {formatChem(node.label)}
              </text>
              {node.charge && (
                <text
                  x={node.x}
                  y={node.y - 10}
                  textAnchor="middle"
                  fontSize={9.5}
                  fontWeight={800}
                  fill="#DC2626"
                >
                  {node.charge}
                </text>
              )}
              {node.lonePairs && node.lonePairs > 0 && (
                <g aria-hidden="true">
                  <circle cx={node.x - 2.2} cy={node.y - 9} r={1.2} fill="#475569" />
                  <circle cx={node.x + 2.2} cy={node.y - 9} r={1.2} fill="#475569" />
                </g>
              )}
            </g>
          );
        })}

        {spec.annotations?.map((ann, idx) => (
          <text
            key={`ann-${idx}`}
            x={ann.x}
            y={ann.y}
            textAnchor="middle"
            fontSize={9.5}
            fontWeight={700}
            fill={ann.color ?? '#1D4ED8'}
          >
            {ann.text}
          </text>
        ))}
      </svg>
      {spec.title && (
        <span className="mt-1.5 block w-full break-words text-center text-[11px] font-semibold leading-snug text-slate-700">
          {spec.title}
        </span>
      )}
    </div>
  );
});
