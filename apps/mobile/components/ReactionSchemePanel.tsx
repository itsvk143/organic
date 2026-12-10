import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NamedReaction } from '@organic/shared-types';
import { splitEquationAtArrow } from '@organic/shared-utils';
import type { AppTheme } from '../theme/colors';
import { ChemicalDiagramSvg } from './ChemicalDiagramSvg';

const SUBSCRIPT_DIGITS: Record<string, string> = {
  '0': '₀',
  '1': '₁',
  '2': '₂',
  '3': '₃',
  '4': '₄',
  '5': '₅',
  '6': '₆',
  '7': '₇',
  '8': '₈',
  '9': '₉',
};

export function formatChemNotation(input: string): string {
  return input
    .replace(/([A-Za-z)\]])(\d+)/g, (_m, prefix: string, digits: string) => {
      const sub = digits
        .split('')
        .map((d) => SUBSCRIPT_DIGITS[d] ?? d)
        .join('');
      return `${prefix}${sub}`;
    })
    .replace(/\^([+-])/g, (_m, s: string) => (s === '+' ? '⁺' : '⁻'));
}

interface Props {
  reaction: NamedReaction;
  theme: AppTheme;
}

export const ReactionSchemePanel: React.FC<Props> = React.memo(({ reaction, theme }) => {
  const reactants =
    reaction.structures.reactantDiagrams && reaction.structures.reactantDiagrams.length > 0
      ? reaction.structures.reactantDiagrams
      : reaction.structures.reactantDiagram
        ? [reaction.structures.reactantDiagram]
        : [];

  const intermediate = reaction.structures.intermediateDiagram;

  const products =
    reaction.structures.productDiagrams && reaction.structures.productDiagrams.length > 0
      ? reaction.structures.productDiagrams
      : reaction.structures.productDiagram
        ? [reaction.structures.productDiagram]
        : [];

  const reagentsText = formatChemNotation(reaction.reagents.join(' • '));
  const conditionsText = formatChemNotation(reaction.conditions.join(' • '));
  const equationText = formatChemNotation(reaction.equation);
  const parsedEquation = splitEquationAtArrow(equationText);

  return (
    <View style={[styles.panel, { backgroundColor: theme.card, borderColor: theme.border }]}>
      <View style={styles.panelHeader}>
        <Text style={[styles.panelLabel, { color: theme.royalBlue }]}>COMPLETE REACTION</Text>
      </View>

      {/* Complete formatted equation with arrow centered in the middle */}
      <View style={[styles.equationBanner, { backgroundColor: theme.navy }]}>
        {parsedEquation ? (
          <View style={styles.equationSplitRow}>
            <Text style={[styles.equationText, styles.equationSideLeft]}>
              {parsedEquation.left}
            </Text>
            <View style={styles.equationCenterArrow}>
              {parsedEquation.arrowLabel ? (
                <Text style={styles.equationArrowLabel}>{parsedEquation.arrowLabel}</Text>
              ) : null}
              <View style={styles.equationArrowLineRow}>
                <View style={styles.equationArrowStem} />
                <Text style={styles.equationArrowHead}>▶</Text>
              </View>
            </View>
            <Text style={[styles.equationText, styles.equationSideRight]}>
              {parsedEquation.right}
            </Text>
          </View>
        ) : (
          <Text style={[styles.equationText, styles.equationCentered]}>{equationText}</Text>
        )}
      </View>

      {/* Structural scheme: Reactants -> [Reagents / Conditions] -> Intermediate -> Products */}
      {(reactants.length > 0 || products.length > 0) && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.schemeRow}
        >
          {/* Reactants */}
          <View style={styles.groupRow}>
            {reactants.map((r, idx) => (
              <React.Fragment key={`r-${idx}`}>
                {idx > 0 && (
                  <Text style={[styles.plusSign, { color: theme.textSecondary }]}>+</Text>
                )}
                <ChemicalDiagramSvg spec={r} theme={theme} compact />
              </React.Fragment>
            ))}
          </View>

          {/* Arrow 1 with Reagents above & Conditions below */}
          <View style={styles.arrowBlock}>
            <Text style={[styles.reagentAbove, { color: theme.royalBlue }]}>{reagentsText}</Text>
            <View style={styles.arrowRow}>
              <View style={[styles.arrowLine, { backgroundColor: theme.navy }]} />
              <Text style={[styles.arrowHead, { color: theme.navy }]}>▶</Text>
            </View>
            {conditionsText.length > 0 && conditionsText.toLowerCase() !== 'none' ? (
              <Text style={[styles.condBelow, { color: '#7C3AED' }]}>{conditionsText}</Text>
            ) : null}
          </View>

          {/* Optional Intermediate */}
          {intermediate ? (
            <>
              <ChemicalDiagramSvg spec={intermediate} theme={theme} compact />
              <View style={styles.arrowBlockCompact}>
                <View style={styles.arrowRow}>
                  <View style={[styles.arrowLineShort, { backgroundColor: theme.navy }]} />
                  <Text style={[styles.arrowHead, { color: theme.navy }]}>▶</Text>
                </View>
              </View>
            </>
          ) : null}

          {/* All Products */}
          <View style={styles.groupRow}>
            {products.map((p, idx) => (
              <React.Fragment key={`p-${idx}`}>
                {idx > 0 && (
                  <Text style={[styles.plusSign, { color: theme.textSecondary }]}>+</Text>
                )}
                <ChemicalDiagramSvg spec={p} theme={theme} compact />
              </React.Fragment>
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  panel: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    marginVertical: 8,
  },
  panelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  panelLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  equationBanner: {
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  equationText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '700',
    lineHeight: 20,
  },
  equationCentered: {
    textAlign: 'center',
  },
  equationSplitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  equationSideLeft: {
    flex: 1,
    textAlign: 'right',
  },
  equationSideRight: {
    flex: 1,
    textAlign: 'left',
  },
  equationCenterArrow: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    minWidth: 46,
  },
  equationArrowLabel: {
    color: '#93C5FD',
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 2,
  },
  equationArrowLineRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  equationArrowStem: {
    height: 2,
    width: 28,
    backgroundColor: '#FFFFFF',
  },
  equationArrowHead: {
    color: '#FFFFFF',
    fontSize: 10,
    marginLeft: -2,
  },
  schemeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexGrow: 1,
    paddingTop: 10,
    paddingBottom: 4,
    gap: 8,
  },
  groupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  plusSign: {
    fontSize: 16,
    fontWeight: '800',
    paddingHorizontal: 2,
  },
  arrowBlock: {
    alignItems: 'center',
    minWidth: 110,
    maxWidth: 170,
    paddingHorizontal: 4,
  },
  arrowBlockCompact: {
    alignItems: 'center',
    paddingHorizontal: 2,
  },
  reagentAbove: {
    fontSize: 10.5,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 3,
  },
  arrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  arrowLine: {
    height: 2,
    width: 78,
  },
  arrowLineShort: {
    height: 2,
    width: 36,
  },
  arrowHead: {
    fontSize: 10,
    marginLeft: -2,
  },
  condBelow: {
    fontSize: 9.5,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 3,
  },
});
