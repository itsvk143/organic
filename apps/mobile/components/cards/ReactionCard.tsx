import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NamedReaction } from '@organic/shared-types';
import { REACTION_INFO_CARD_TOKENS } from '@organic/shared-utils';
import type { AppTheme } from '../../theme/colors';
import { formatChemNotation, ReactionSchemePanel } from '../ReactionSchemePanel';
import { ReactionCardHeader } from '../ReactionCardHeader';

interface Props {
  reaction: NamedReaction;
  theme: AppTheme;
  isBookmarked: boolean;
  isCompleted: boolean;
  onToggleBookmark: () => void;
  onToggleCompleted: () => void;
  onAddToRevision: () => void;
  onPracticeReaction: () => void;
}

export const ReactionCard: React.FC<Props> = React.memo(
  ({
    reaction,
    theme,
    isBookmarked,
    isCompleted,
    onToggleBookmark,
    onToggleCompleted,
    onAddToRevision,
    onPracticeReaction,
  }) => {
    const [detailOpen, setDetailOpen] = useState(false);
    const [mechanismOpen, setMechanismOpen] = useState(false);
    const [exceptionsOpen, setExceptionsOpen] = useState(false);
    const [examplesOpen, setExamplesOpen] = useState(false);

    const exceptionsTotal = reaction.exceptions.length + reaction.limitations.length;
    const cardTokens = REACTION_INFO_CARD_TOKENS[theme.mode];

    const handleShare = async () => {
      try {
        await Share.share({
          message: `${reaction.name}\n${reaction.equation}\nReagents: ${reaction.reagents.join(', ')}\nConditions: ${reaction.conditions.join(', ')}`,
        });
      } catch {
        // Ignore share cancel
      }
    };

    return (
      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <ScrollView
          style={styles.cardScroll}
          contentContainerStyle={styles.cardScrollContent}
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled
        >
          {/* A. Single-Line Header: Category + Info + Bookmark + Share */}
          <ReactionCardHeader
            category={reaction.category}
            isBookmarked={isBookmarked}
            theme={theme}
            onDetails={() => setDetailOpen(true)}
            onBookmark={onToggleBookmark}
            onShare={handleShare}
          />

          <Text style={[styles.title, { color: theme.textPrimary }]}>{reaction.name}</Text>
          {reaction.aliases.length > 0 && (
            <Text style={[styles.alias, { color: theme.textMuted }]}>
              Also: {reaction.aliases.join(', ')}
            </Text>
          )}

          {/* B. Main Reaction Panel (Largest, Prominent Complete Reaction) */}
          <ReactionSchemePanel reaction={reaction} theme={theme} />

          {/* C. Colour-Coded Reaction Information */}
          <View style={styles.infoGrid}>
            <View
              style={[
                styles.infoRow,
                {
                  backgroundColor: cardTokens.reactants.background,
                  borderColor: cardTokens.reactants.border,
                },
              ]}
            >
              <Text style={[styles.infoKey, { color: cardTokens.reactants.heading }]}>Reactants</Text>
              <Text style={[styles.infoVal, { color: cardTokens.reactants.text }]}>
                {formatChemNotation(reaction.reactants.join(' + '))}
              </Text>
            </View>
            <View
              style={[
                styles.infoRow,
                {
                  backgroundColor: cardTokens.reagents.background,
                  borderColor: cardTokens.reagents.border,
                },
              ]}
            >
              <Text style={[styles.infoKey, { color: cardTokens.reagents.heading }]}>Reagents</Text>
              <Text style={[styles.infoVal, { color: cardTokens.reagents.text }]}>
                {formatChemNotation(reaction.reagents.join(', '))}
              </Text>
            </View>
            <View
              style={[
                styles.infoRow,
                {
                  backgroundColor: cardTokens.conditions.background,
                  borderColor: cardTokens.conditions.border,
                },
              ]}
            >
              <Text style={[styles.infoKey, { color: cardTokens.conditions.heading }]}>Conditions</Text>
              <Text style={[styles.infoVal, { color: cardTokens.conditions.text }]}>
                {formatChemNotation(reaction.conditions.join(' • '))}
              </Text>
            </View>
            <View
              style={[
                styles.infoRow,
                {
                  backgroundColor: cardTokens.products.background,
                  borderColor: cardTokens.products.border,
                },
              ]}
            >
              <Text style={[styles.infoKey, { color: cardTokens.products.heading }]}>Products</Text>
              <Text style={[styles.infoVal, { color: cardTokens.products.text }]}>
                {formatChemNotation(reaction.products.join(', '))}
              </Text>
            </View>
          </View>

          {reaction.importantObservations.length > 0 && (
            <View
              style={[
                styles.obsBox,
                {
                  backgroundColor: cardTokens.observations.background,
                  borderColor: cardTokens.observations.border,
                },
              ]}
            >
              <Text style={[styles.infoKey, { color: cardTokens.observations.heading }]}>
                Important Observations
              </Text>
              {reaction.importantObservations.map((obs, idx) => (
                <Text
                  key={`obs-${idx}`}
                  style={[styles.obsText, { color: cardTokens.observations.text }]}
                >
                  • {formatChemNotation(obs)}
                </Text>
              ))}
            </View>
          )}

          {reaction.mechanism.stereochemistry ? (
            <View
              style={[
                styles.obsBox,
                {
                  backgroundColor: cardTokens.stereochemistry.background,
                  borderColor: cardTokens.stereochemistry.border,
                },
              ]}
            >
              <Text style={[styles.infoKey, { color: cardTokens.stereochemistry.heading }]}>
                Stereochemistry
              </Text>
              <Text style={[styles.obsText, { color: cardTokens.stereochemistry.text }]}>
                {formatChemNotation(reaction.mechanism.stereochemistry)}
              </Text>
            </View>
          ) : null}

          {/* D. Collapsible Mechanism */}
          <View
            style={[
              styles.accordionBox,
              {
                backgroundColor: theme.mode === 'dark' ? theme.surface : '#F8FAFC',
                borderColor: theme.border,
              },
            ]}
          >
            <Pressable
              onPress={() => setMechanismOpen((prev) => !prev)}
              accessibilityRole="button"
              accessibilityState={{ expanded: mechanismOpen }}
              style={styles.accordionHeader}
            >
              <Text style={[styles.accordionTitle, { color: theme.textPrimary }]}>
                {mechanismOpen ? '▼' : '▶'} MECHANISM
              </Text>
            </Pressable>
            {mechanismOpen && (
              <View style={styles.accordionBody}>
                <Text style={[styles.mechSummaryFull, { color: theme.textSecondary }]}>
                  {formatChemNotation(reaction.mechanism.summary)}
                </Text>
                {reaction.mechanism.electronMovement ? (
                  <Text style={[styles.accordionBullet, { color: theme.textPrimary }]}>
                    <Text style={styles.boldLabel}>Electron Movement:</Text>{' '}
                    {formatChemNotation(reaction.mechanism.electronMovement)}
                  </Text>
                ) : null}
                {reaction.mechanism.rateDeterminingStep ? (
                  <Text style={[styles.accordionBullet, { color: theme.textPrimary }]}>
                    <Text style={styles.boldLabel}>Rate-Determining Step:</Text>{' '}
                    {formatChemNotation(reaction.mechanism.rateDeterminingStep)}
                  </Text>
                ) : null}
                {reaction.mechanism.intermediates.length > 0 ? (
                  <Text style={[styles.accordionBullet, { color: theme.textSecondary }]}>
                    <Text style={styles.boldLabel}>Key Intermediates:</Text>{' '}
                    {formatChemNotation(reaction.mechanism.intermediates.join(' • '))}
                  </Text>
                ) : null}
                {reaction.mechanism.steps.map((s) => (
                  <View
                    key={`mstep-${s.stepNumber}`}
                    style={[
                      styles.inlineExampleCard,
                      { backgroundColor: theme.card, borderColor: theme.border },
                    ]}
                  >
                    <Text style={[styles.inlineExampleTitle, { color: theme.royalBlue }]}>
                      Step {s.stepNumber}: {s.title}
                    </Text>
                    <Text style={[styles.inlineExampleQ, { color: theme.textPrimary }]}>
                      {formatChemNotation(s.description)}
                    </Text>
                    {s.electronMovement ? (
                      <Text style={[styles.inlineExampleExp, { color: theme.textMuted }]}>
                        e⁻ movement: {formatChemNotation(s.electronMovement)}
                      </Text>
                    ) : null}
                  </View>
                ))}
                <Pressable
                  onPress={() => setDetailOpen(true)}
                  accessibilityRole="button"
                  style={styles.viewFullMechBtn}
                >
                  <Text style={[styles.mechLink, { color: theme.royalBlue }]}>
                    View Full Mechanism →
                  </Text>
                </Pressable>
              </View>
            )}
          </View>

          {/* E. Collapsible Exceptions & Limitations */}
          {exceptionsTotal > 0 && (
            <View
              style={[
                styles.accordionBox,
                {
                  backgroundColor: theme.mode === 'dark' ? theme.dangerBg : '#FEF2F2',
                  borderColor: theme.mode === 'dark' ? theme.border : '#FECACA',
                },
              ]}
            >
              <Pressable
                onPress={() => setExceptionsOpen((prev) => !prev)}
                accessibilityRole="button"
                accessibilityState={{ expanded: exceptionsOpen }}
                style={styles.accordionHeader}
              >
                <Text
                  style={[
                    styles.accordionTitle,
                    { color: theme.mode === 'dark' ? '#FCA5A5' : '#881337' },
                  ]}
                >
                  {exceptionsOpen ? '▼' : '▶'} EXCEPTIONS &amp; LIMITATIONS ({exceptionsTotal})
                </Text>
              </Pressable>
              {exceptionsOpen && (
                <View style={styles.accordionBody}>
                  {reaction.exceptions.map((exc, idx) => (
                    <Text
                      key={`exc-${idx}`}
                      style={[
                        styles.accordionBullet,
                        { color: theme.mode === 'dark' ? theme.textPrimary : '#881337' },
                      ]}
                    >
                      • <Text style={styles.boldLabel}>Exception:</Text> {formatChemNotation(exc)}
                    </Text>
                  ))}
                  {reaction.limitations.map((lim, idx) => (
                    <Text
                      key={`lim-${idx}`}
                      style={[
                        styles.accordionBullet,
                        { color: theme.mode === 'dark' ? theme.textPrimary : '#881337' },
                      ]}
                    >
                      • <Text style={styles.boldLabel}>Limitation:</Text> {formatChemNotation(lim)}
                    </Text>
                  ))}
                </View>
              )}
            </View>
          )}

          {/* F. Collapsible Solved Examples */}
          {reaction.examples.length > 0 && (
            <View
              style={[
                styles.accordionBox,
                {
                  backgroundColor: theme.mode === 'dark' ? theme.surface : '#F8FAFC',
                  borderColor: theme.border,
                },
              ]}
            >
              <Pressable
                onPress={() => setExamplesOpen((prev) => !prev)}
                accessibilityRole="button"
                accessibilityState={{ expanded: examplesOpen }}
                style={styles.accordionHeader}
              >
                <Text style={[styles.accordionTitle, { color: theme.textPrimary }]}>
                  {examplesOpen ? '▼' : '▶'} SOLVED EXAMPLES ({reaction.examples.length})
                </Text>
              </Pressable>
              {examplesOpen && (
                <View style={styles.accordionBody}>
                  {reaction.examples.map((ex) => (
                    <View
                      key={ex.exampleId}
                      style={[
                        styles.inlineExampleCard,
                        { backgroundColor: theme.card, borderColor: theme.border },
                      ]}
                    >
                      <Text style={[styles.inlineExampleTitle, { color: theme.textPrimary }]}>
                        {ex.title} ({ex.examType})
                      </Text>
                      <Text style={[styles.inlineExampleQ, { color: theme.textSecondary }]}>
                        {formatChemNotation(ex.question)}
                      </Text>
                      <Text style={[styles.inlineExampleEq, { color: theme.royalBlue }]}>
                        {formatChemNotation(ex.equation)}
                      </Text>
                      <Text style={[styles.inlineExampleAns, { color: theme.success }]}>
                        Product: {formatChemNotation(ex.expectedProduct)}
                      </Text>
                      {ex.explanation ? (
                        <Text style={[styles.inlineExampleExp, { color: theme.textMuted }]}>
                          {formatChemNotation(ex.explanation)}
                        </Text>
                      ) : null}
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}

          {/* G. Exam Relevance */}
          <View style={styles.examRow}>
            {reaction.syllabusMapping.neet && (
              <View style={[styles.examChip, { borderColor: theme.success }]}>
                <Text style={[styles.examChipText, { color: theme.success }]}>NEET</Text>
              </View>
            )}
            {reaction.syllabusMapping.jeeMain && (
              <View style={[styles.examChip, { borderColor: theme.royalBlue }]}>
                <Text style={[styles.examChipText, { color: theme.royalBlue }]}>JEE Main</Text>
              </View>
            )}
            {reaction.syllabusMapping.jeeAdvanced && (
              <View style={[styles.examChip, { borderColor: theme.warning }]}>
                <Text style={[styles.examChipText, { color: theme.warning }]}>JEE Adv</Text>
              </View>
            )}
          </View>
        </ScrollView>

        {/* Detailed Explanation Modal */}
        <Modal visible={detailOpen} animationType="slide" onRequestClose={() => setDetailOpen(false)}>
          <View style={[styles.modalContainer, { backgroundColor: theme.background }]}>
            <View style={[styles.modalHeader, { backgroundColor: theme.navy }]}>
              <Text style={styles.modalTitle}>{reaction.name}</Text>
              <Pressable onPress={() => setDetailOpen(false)}>
                <Ionicons name="close" size={24} color="#FFFFFF" />
              </Pressable>
            </View>
            <ScrollView contentContainerStyle={styles.modalScroll}>
              <Text style={[styles.modalSection, { color: theme.navy }]}>Step-by-Step Mechanism</Text>
              {reaction.mechanism.steps.map((s) => (
                <View
                  key={s.stepNumber}
                  style={[styles.stepCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
                >
                  <Text style={[styles.stepTitle, { color: theme.royalBlue }]}>
                    Step {s.stepNumber}: {s.title}
                  </Text>
                  <Text style={[styles.stepBody, { color: theme.textPrimary }]}>{s.description}</Text>
                  <Text style={[styles.stepMove, { color: theme.textMuted }]}>
                    e⁻ movement: {s.electronMovement}
                  </Text>
                </View>
              ))}

              {reaction.importantObservations.length > 0 && (
                <>
                  <Text style={[styles.modalSection, { color: theme.navy }]}>Important Observations</Text>
                  {reaction.importantObservations.map((obs, i) => (
                    <Text key={i} style={[styles.bullet, { color: theme.textSecondary }]}>
                      • {obs}
                    </Text>
                  ))}
                </>
              )}

              {reaction.exceptions.length > 0 && (
                <>
                  <Text style={[styles.modalSection, { color: theme.danger }]}>Exceptions & Traps</Text>
                  {reaction.exceptions.map((exc, i) => (
                    <Text key={i} style={[styles.bullet, { color: theme.danger }]}>
                      ⚠ {exc}
                    </Text>
                  ))}
                </>
              )}

              <Text style={[styles.modalSection, { color: theme.navy }]}>
                Solved Examples ({reaction.examples.length})
              </Text>
              {reaction.examples.map((ex, i) => (
                <View
                  key={ex.exampleId}
                  style={[styles.stepCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
                >
                  <Text style={[styles.stepTitle, { color: theme.textPrimary }]}>
                    Example {i + 1}: {ex.title} ({ex.examType})
                  </Text>
                  <Text style={[styles.stepBody, { color: theme.textSecondary }]}>{ex.question}</Text>
                  <Text style={[styles.eqInline, { color: theme.royalBlue }]}>{ex.equation}</Text>
                  <Text style={[styles.stepBody, { color: theme.success }]}>
                    Product: {ex.expectedProduct}
                  </Text>
                  <Text style={[styles.stepMove, { color: theme.danger }]}>
                    Common Mistake: {ex.commonMistake}
                  </Text>
                </View>
              ))}

              <View style={styles.modalFooterBtns}>
                <Pressable
                  onPress={() => {
                    onAddToRevision();
                    setDetailOpen(false);
                  }}
                  style={[styles.secondaryBtn, { borderColor: theme.royalBlue }]}
                >
                  <Text style={[styles.secondaryBtnText, { color: theme.royalBlue }]}>
                    Add to Revision
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    setDetailOpen(false);
                    onPracticeReaction();
                  }}
                  style={[styles.primaryBtn, { backgroundColor: theme.royalBlue }]}
                >
                  <Text style={styles.primaryBtnText}>Practice This Reaction</Text>
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </Modal>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
  },
  cardScroll: {
    flex: 1,
  },
  cardScrollContent: {
    padding: 14,
    paddingBottom: 14,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    marginTop: 6,
  },
  alias: {
    fontSize: 11.5,
    marginTop: 2,
  },
  infoGrid: {
    gap: 10,
    marginTop: 4,
  },
  infoRow: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
  },
  infoKey: {
    fontSize: 16,
    fontWeight: '700',
  },
  infoVal: {
    fontSize: 15,
    fontWeight: '500',
    marginTop: 6,
    lineHeight: 22,
  },
  obsBox: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginTop: 10,
  },
  obsText: {
    fontSize: 15,
    lineHeight: 22,
    marginTop: 6,
  },
  mechLink: {
    fontSize: 12,
    fontWeight: '700',
  },
  mechSummaryFull: {
    fontSize: 13,
    lineHeight: 19,
  },
  viewFullMechBtn: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
  },
  examRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 8,
  },
  examChip: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  examChipText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  accordionBox: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 8,
  },
  accordionHeader: {
    paddingVertical: 2,
  },
  accordionTitle: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  accordionBody: {
    marginTop: 8,
    gap: 6,
  },
  accordionBullet: {
    fontSize: 12,
    lineHeight: 17,
  },
  boldLabel: {
    fontWeight: '700',
  },
  inlineExampleCard: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 10,
    gap: 3,
  },
  inlineExampleTitle: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  inlineExampleQ: {
    fontSize: 12,
    lineHeight: 17,
  },
  inlineExampleEq: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  inlineExampleAns: {
    fontSize: 12,
    fontWeight: '700',
  },
  inlineExampleExp: {
    fontSize: 11.5,
    lineHeight: 16,
  },
  primaryBtn: {
    flex: 1,
    borderRadius: 9,
    paddingVertical: 9,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '700',
  },
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    paddingTop: 52,
    paddingBottom: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    flex: 1,
  },
  modalScroll: {
    padding: 16,
    paddingBottom: 40,
  },
  modalSection: {
    fontSize: 16,
    fontWeight: '800',
    marginTop: 14,
    marginBottom: 8,
  },
  stepCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  stepTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  stepBody: {
    fontSize: 13,
    lineHeight: 19,
  },
  stepMove: {
    fontSize: 12,
    marginTop: 4,
    fontStyle: 'italic',
  },
  eqInline: {
    fontSize: 13,
    fontWeight: '700',
    marginVertical: 4,
  },
  bullet: {
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 4,
  },
  modalFooterBtns: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
  },
  secondaryBtn: {
    flex: 1,
    borderWidth: 1.5,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
