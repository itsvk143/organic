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
import type { AppTheme } from '../../theme/colors';
import { formatChemNotation, ReactionSchemePanel } from '../ReactionSchemePanel';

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
          {/* A. Compact Header */}
          <View style={styles.badgeRow}>
            <View style={[styles.catBadge, { backgroundColor: theme.royalBlue }]}>
              <Text style={styles.catBadgeText}>{reaction.category}</Text>
            </View>
            {reaction.verificationStatus === 'VERIFIED' && (
              <View style={[styles.verifiedBadge, { backgroundColor: theme.successBg }]}>
                <Ionicons name="checkmark-circle" size={11} color={theme.success} />
                <Text style={[styles.verifiedText, { color: theme.success }]}>VERIFIED</Text>
              </View>
            )}
            <Text style={[styles.diffText, { color: theme.textMuted }]}>{reaction.difficulty}</Text>
          </View>

          <Text style={[styles.title, { color: theme.textPrimary }]}>{reaction.name}</Text>
          {reaction.aliases.length > 0 && (
            <Text style={[styles.alias, { color: theme.textMuted }]}>
              Also: {reaction.aliases.join(', ')}
            </Text>
          )}

          {/* B. Main Reaction Panel (Largest, Prominent Complete Reaction) */}
          <ReactionSchemePanel reaction={reaction} theme={theme} />

          {/* C. Compact Colour-Coded Reaction Information */}
          <View style={styles.infoGrid}>
            <View style={[styles.infoRow, { borderColor: theme.border, backgroundColor: theme.background }]}>
              <Text style={[styles.infoKey, { color: theme.textPrimary }]}>Reactants</Text>
              <Text style={[styles.infoVal, { color: theme.textPrimary }]}>
                {formatChemNotation(reaction.reactants.join(' + '))}
              </Text>
            </View>
            <View style={[styles.infoRow, { borderColor: theme.border, backgroundColor: theme.background }]}>
              <Text style={[styles.infoKey, { color: theme.royalBlue }]}>Reagents</Text>
              <Text style={[styles.infoVal, { color: theme.royalBlue }]}>
                {formatChemNotation(reaction.reagents.join(', '))}
              </Text>
            </View>
            <View style={[styles.infoRow, { borderColor: theme.border, backgroundColor: theme.background }]}>
              <Text style={[styles.infoKey, { color: '#7C3AED' }]}>Conditions</Text>
              <Text style={[styles.infoVal, { color: '#7C3AED' }]}>
                {formatChemNotation(reaction.conditions.join(' • '))}
              </Text>
            </View>
            <View style={[styles.infoRow, { borderColor: theme.border, backgroundColor: theme.background }]}>
              <Text style={[styles.infoKey, { color: theme.success }]}>Products</Text>
              <Text style={[styles.infoVal, { color: theme.success }]}>
                {formatChemNotation(reaction.products.join(', '))}
              </Text>
            </View>
          </View>

          {reaction.importantObservations.length > 0 && (
            <View style={[styles.obsBox, { backgroundColor: theme.warningBg, borderColor: '#FDE68A' }]}>
              <Text style={[styles.sectionLabel, { color: theme.warning }]}>IMPORTANT OBSERVATIONS</Text>
              <Text style={[styles.obsText, { color: theme.textPrimary }]}>
                • {formatChemNotation(reaction.importantObservations[0])}
              </Text>
            </View>
          )}

          {/* D. Mechanism Preview */}
          <View style={[styles.mechPreview, { borderColor: theme.border }]}>
            <View style={styles.mechHeaderRow}>
              <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>MECHANISM PREVIEW</Text>
              <Pressable onPress={() => setDetailOpen(true)}>
                <Text style={[styles.mechLink, { color: theme.royalBlue }]}>View Full Mechanism →</Text>
              </Pressable>
            </View>
            <Text numberOfLines={2} style={[styles.mechText, { color: theme.textSecondary }]}>
              {formatChemNotation(reaction.mechanism.summary)}
            </Text>
          </View>

          {/* E. Exam Relevance */}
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

        {/* F. Clean Single-Row Bottom Action Bar */}
        <View style={[styles.actionsRow, { borderTopColor: theme.border }]}>
          <Pressable
            onPress={onToggleCompleted}
            style={[
              styles.actionBtn,
              { backgroundColor: isCompleted ? theme.successBg : theme.background },
            ]}
          >
            <Ionicons
              name={isCompleted ? 'checkmark-done-circle' : 'checkmark-circle-outline'}
              size={16}
              color={isCompleted ? theme.success : theme.textSecondary}
            />
            <Text
              numberOfLines={1}
              style={[
                styles.actionLabel,
                { color: isCompleted ? theme.success : theme.textSecondary },
              ]}
            >
              {isCompleted ? 'Learned' : 'Mark Learned'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setDetailOpen(true)}
            style={[styles.primaryBtn, { backgroundColor: theme.royalBlue }]}
          >
            <Text numberOfLines={1} style={styles.primaryBtnText}>
              Full Details
            </Text>
          </Pressable>

          <Pressable onPress={onToggleBookmark} style={styles.iconBtn} hitSlop={6}>
            <Ionicons
              name={isBookmarked ? 'bookmark' : 'bookmark-outline'}
              size={19}
              color={isBookmarked ? theme.royalBlue : theme.textSecondary}
            />
          </Pressable>

          <Pressable onPress={handleShare} style={styles.iconBtn} hitSlop={6}>
            <Ionicons name="share-social-outline" size={19} color={theme.textSecondary} />
          </Pressable>
        </View>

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
    paddingBottom: 10,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  catBadge: {
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  catBadgeText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '700',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    borderRadius: 999,
    paddingHorizontal: 7,
    paddingVertical: 2.5,
  },
  verifiedText: {
    fontSize: 9.5,
    fontWeight: '700',
  },
  diffText: {
    marginLeft: 'auto',
    fontSize: 11.5,
    fontWeight: '600',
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
    gap: 5,
    marginTop: 2,
  },
  infoRow: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  infoKey: {
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  infoVal: {
    fontSize: 12.5,
    fontWeight: '600',
    marginTop: 1,
    lineHeight: 17,
  },
  obsBox: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 9,
    marginTop: 6,
  },
  obsText: {
    fontSize: 12,
    lineHeight: 17,
  },
  mechPreview: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
  },
  mechHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 3,
  },
  mechLink: {
    fontSize: 11,
    fontWeight: '700',
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.7,
    marginBottom: 2,
  },
  mechText: {
    fontSize: 12.5,
    lineHeight: 17,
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
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  actionLabel: {
    fontSize: 11.5,
    fontWeight: '700',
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
  iconBtn: {
    padding: 7,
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
