import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';
import type { ChemicalDiagramSpec } from '@organic/shared-types';
import type { AppTheme } from '../theme/colors';

interface Props {
  spec: ChemicalDiagramSpec;
  theme: AppTheme;
}

const BOND_LENGTH_SCALE = 0.5;

function scaleSpecBondLength(raw: ChemicalDiagramSpec): ChemicalDiagramSpec {
  if (raw.nodes.length < 2) return raw;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const n of raw.nodes) {
    if (n.x < minX) minX = n.x;
    if (n.x > maxX) maxX = n.x;
    if (n.y < minY) minY = n.y;
    if (n.y > maxY) maxY = n.y;
  }
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const sx = (x: number) => cx + (x - cx) * BOND_LENGTH_SCALE;
  const sy = (y: number) => cy + (y - cy) * BOND_LENGTH_SCALE;
  const padX = 22;
  const padY = 18;
  const offX = padX - sx(minX);
  const offY = padY - sy(minY);
  return {
    ...raw,
    width: Math.max(76, Math.round(sx(maxX) - sx(minX) + padX * 2)),
    height: Math.max(48, Math.round(sy(maxY) - sy(minY) + padY * 2)),
    nodes: raw.nodes.map((n) => ({ ...n, x: sx(n.x) + offX, y: sy(n.y) + offY })),
    curvedArrows: raw.curvedArrows?.map((a) => ({
      ...a,
      fromX: sx(a.fromX) + offX,
      fromY: sy(a.fromY) + offY,
      toX: sx(a.toX) + offX,
      toY: sy(a.toY) + offY,
      ctrlX: a.ctrlX !== undefined ? sx(a.ctrlX) + offX : undefined,
      ctrlY: a.ctrlY !== undefined ? sy(a.ctrlY) + offY : undefined,
    })),
    annotations: raw.annotations?.map((ann) => ({
      ...ann,
      x: sx(ann.x) + offX,
      y: sy(ann.y) + offY,
    })),
  };
}

interface Props {
  spec: ChemicalDiagramSpec;
  theme: AppTheme;
  compact?: boolean;
}

export const ChemicalDiagramSvg: React.FC<Props> = React.memo(({ spec: rawSpec, theme, compact = false }) => {
  const spec = React.useMemo(() => scaleSpecBondLength(rawSpec), [rawSpec]);
  const nodeMap = new Map(spec.nodes.map((n) => [n.id, n]));
  const svgW = compact ? Math.min(132, Math.max(78, spec.width)) : spec.width;
  const svgH = compact ? Math.min(82, Math.max(48, spec.height)) : spec.height;

  return (
    <View style={[styles.container, compact && styles.compactContainer, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      {spec.title ? (
        <Text style={[styles.title, { color: theme.textSecondary }]} numberOfLines={2}>
          {spec.title}
        </Text>
      ) : null}
      <Svg width={svgW} height={svgH} viewBox={`0 0 ${spec.width} ${spec.height}`}>
        {/* Bonds */}
        {spec.bonds.map((b, idx) => {
          const from = nodeMap.get(b.from);
          const to = nodeMap.get(b.to);
          if (!from || !to) return null;

          if (b.order === 2) {
            return (
              <React.Fragment key={`bond-${idx}`}>
                <Line
                  x1={from.x}
                  y1={from.y - 2.5}
                  x2={to.x}
                  y2={to.y - 2.5}
                  stroke={theme.textPrimary}
                  strokeWidth={2}
                />
                <Line
                  x1={from.x}
                  y1={from.y + 2.5}
                  x2={to.x}
                  y2={to.y + 2.5}
                  stroke={theme.textPrimary}
                  strokeWidth={2}
                />
              </React.Fragment>
            );
          }

          if (b.order === 'aromatic') {
            const dx = to.x - from.x;
            const dy = to.y - from.y;
            const len = Math.hypot(dx, dy) || 1;
            const ux = dx / len;
            const uy = dy / len;
            const nx = -dy / len;
            const ny = dx / len;
            const trim = len * 0.18;
            const off = 3.2;
            return (
              <React.Fragment key={`bond-${idx}`}>
                <Line
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={theme.textPrimary}
                  strokeWidth={2}
                />
                <Line
                  x1={from.x + ux * trim + nx * off}
                  y1={from.y + uy * trim + ny * off}
                  x2={to.x - ux * trim + nx * off}
                  y2={to.y - uy * trim + ny * off}
                  stroke={theme.textPrimary}
                  strokeWidth={1.7}
                />
              </React.Fragment>
            );
          }

          return (
            <Line
              key={`bond-${idx}`}
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              stroke={theme.textPrimary}
              strokeWidth={2}
              strokeDasharray={b.order === 'dashed' ? [4, 4] : undefined}
            />
          );
        })}

        {/* Curved Electron-Movement Arrows */}
        {(spec.curvedArrows ?? []).map((arrow, idx) => {
          const cx = arrow.ctrlX ?? (arrow.fromX + arrow.toX) / 2;
          const cy = arrow.ctrlY ?? Math.min(arrow.fromY, arrow.toY) - 24;
          const d = `M ${arrow.fromX} ${arrow.fromY} Q ${cx} ${cy} ${arrow.toX} ${arrow.toY}`;
          return (
            <React.Fragment key={`arrow-${idx}`}>
              <Path d={d} fill="none" stroke={theme.royalBlue} strokeWidth={2} />
              <Circle cx={arrow.toX} cy={arrow.toY} r={3} fill={theme.royalBlue} />
            </React.Fragment>
          );
        })}

        {/* Atom Nodes */}
        {spec.nodes.map((node) => {
          const isVertexDot = node.label === '•';
          if (isVertexDot) return null;
          const haloR = node.label.length > 2 ? 10 : 7.5;
          return (
            <React.Fragment key={node.id}>
              <Circle cx={node.x} cy={node.y} r={haloR} fill={theme.surface} />
              <SvgText
                x={node.x}
                y={node.y + 3.5}
                fill={theme.textPrimary}
                fontSize={10.5}
                fontWeight="700"
                textAnchor="middle"
              >
                {node.label}
              </SvgText>
              {node.charge ? (
                <SvgText
                  x={node.x + 8}
                  y={node.y - 4}
                  fill={theme.royalBlue}
                  fontSize={8.5}
                  fontWeight="800"
                >
                  {node.charge}
                </SvgText>
              ) : null}
            </React.Fragment>
          );
        })}

        {/* Annotations */}
        {(spec.annotations ?? []).map((ann, idx) => (
          <SvgText
            key={`ann-${idx}`}
            x={ann.x}
            y={ann.y}
            fill={ann.color ?? theme.royalBlue}
            fontSize={10}
            fontWeight="600"
          >
            {ann.text}
          </SvgText>
        ))}
      </Svg>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 6,
    alignItems: 'center',
  },
  compactContainer: {
    paddingVertical: 5,
    paddingHorizontal: 6,
  },
  title: {
    fontSize: 10,
    fontWeight: '700',
    marginBottom: 2,
    textAlign: 'center',
  },
});
