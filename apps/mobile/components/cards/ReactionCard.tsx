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
import { ChemicalDiagramSvg } from '../ChemicalDiagramSvg';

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
        {/* Header Badges */}
        <View style={styles.badgeRow}>
          <View style={[styles.catBadge, { backgroundColor: theme.royalBlue }]}>
            <Text style={styles.catBadgeText}>{reaction.category}</Text>
          </View>
          {reaction.verificationStatus === 'VERIFIED' && (
            <View style={[styles.verifiedBadge, { backgroundColor: theme.successBg }]}>
              <Ionicons name="checkmark-circle" size={12} color={theme.success} />
              <Text style={[styles.verifiedText, { color: theme.success }]}>VERIFIED</Text>
            </View>
          )}
          <Text style={[styles.diffText, { color: theme.textMuted }]}>{reaction.difficulty}</Text>
        </View>

        {/* Title & Equation */}
        <Text style={[styles.title, { color: theme.textPrimary }]}>{reaction.name}</Text>
        {reaction.aliases.length > 0 && (
          <Text style={[styles.alias, { color: theme.textMuted }]}>
            Also: {reaction.aliases.join(', ')}
          </Text>
        )}

        <View style={[styles.equationBox, { backgroundColor: theme.navy }]}>
          <Text style={styles.equationLabel}>GENERAL EQUATION</Text>
          <Text style={styles.equationText}>{reaction.equation}</Text>
        </View>

        {/* Optional SVG Structure */}
        {reaction.structures.reactantDiagram && (
          <ChemicalDiagramSvg spec={reaction.structures.reactantDiagram} theme={theme} />
        )}

        {/* Core Info Grid */}
        <View style={[styles.infoBox, { backgroundColor: theme.surfaceAlt }]}>
          <Text style={[styles.infoLine, { color: theme.textPrimary }]}>
            <Text style={styles.bold}>Reactants: </Text>
            {reaction.reactants.join(' + ')}
          </Text>
          <Text style={[styles.infoLine, { color: theme.royalBlue }]}>
            <Text style={styles.bold}>Reagents: </Text>
            {reaction.reagents.join(', ')}
          </Text>
          <Text style={[styles.infoLine, { color: theme.textSecondary }]}>
            <Text style={styles.bold}>Conditions: </Text>
            {reaction.conditions.join(' • ')}
          </Text>
          <Text style={[styles.infoLine, { color: theme.success }]}>
            <Text style={styles.bold}>Products: </Text>
            {reaction.products.join(', ')}
          </Text>
        </View>

        {/* Mechanism Summary */}
        <View style={styles.mechPreview}>
          <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>MECHANISM SUMMARY</Text>
          <Text numberOfLines={3} style={[styles.mechText, { color: theme.textSecondary }]}>
            {reaction.mechanism.summary}
          </Text>
        </View>

        {/* Syllabus Mapping */}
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

        {/* Bottom Action Bar */}
        <View style={styles.actionsRow}>
          <Pressable
            onPress={onToggleCompleted}
            style={[
              styles.actionBtn,
              { backgroundColor: isCompleted ? theme.successBg : theme.surfaceAlt },
            ]}
          >
            <Ionicons
              name={isCompleted ? 'checkmark-done-circle' : 'checkmark-circle-outline'}
              size={18}
              color={isCompleted ? theme.success : theme.textSecondary}
            />
            <Text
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
            <Text style={styles.primaryBtnText}>Detailed Explanation</Text>
          </Pressable>

          <Pressable onPress={onToggleBookmark} style={styles.iconBtn}>
            <Ionicons
              name={isBookmarked ? 'bookmark' : 'bookmark-outline'}
              size={20}
              color={isBookmarked ? theme.royalBlue : theme.textSecondary}
            />
          </Pressable>

          <Pressable onPress={handleShare} style={styles.iconBtn}>
            <Ionicons name="share-social-outline" size={20} color={theme.textSecondary} />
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
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    justifyContent: 'space-between',
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  catBadge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  catBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  verifiedText: {
    fontSize: 10,
    fontWeight: '700',
  },
  diffText: {
    marginLeft: 'auto',
    fontSize: 12,
    fontWeight: '600',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    marginTop: 6,
  },
  alias: {
    fontSize: 12,
    marginTop: 2,
  },
  equationBox: {
    borderRadius: 14,
    padding: 12,
    marginVertical: 8,
  },
  equationLabel: {
    color: '#93C5FD',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  equationText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 20,
  },
  infoBox: {
    borderRadius: 12,
    padding: 10,
    gap: 4,
  },
  infoLine: {
    fontSize: 13,
    lineHeight: 18,
  },
  bold: {
    fontWeight: '700',
  },
  mechPreview: {
    marginTop: 6,
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.7,
    marginBottom: 2,
  },
  mechText: {
    fontSize: 13,
    lineHeight: 18,
  },
  examRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 6,
  },
  examChip: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  examChipText: {
    fontSize: 11,
    fontWeight: '700',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  primaryBtn: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  iconBtn: {
    padding: 8,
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
