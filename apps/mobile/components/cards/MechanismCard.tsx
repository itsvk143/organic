import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Mechanism } from '@organic/shared-types';
import type { AppTheme } from '../../theme/colors';
import { ChemicalDiagramSvg } from '../ChemicalDiagramSvg';

interface Props {
  mechanism: Mechanism;
  theme: AppTheme;
}

export const MechanismCard: React.FC<Props> = React.memo(({ mechanism, theme }) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const steps = mechanism.steps;
  const activeStep = steps[stepIdx] ?? steps[0];

  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
  }, [mechanism.mechanismId]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1800);
    return () => clearInterval(timer);
  }, [isPlaying, steps.length]);

  return (
    <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
      <View style={styles.headerRow}>
        <View style={[styles.badge, { backgroundColor: theme.royalBlue }]}>
          <Text style={styles.badgeText}>{mechanism.category}</Text>
        </View>
        <Text style={[styles.stepCounter, { color: theme.textMuted }]}>
          Step {stepIdx + 1} / {steps.length}
        </Text>
      </View>

      <Text style={[styles.title, { color: theme.textPrimary }]}>{mechanism.name}</Text>
      <Text style={[styles.summary, { color: theme.textSecondary }]}>{mechanism.summary}</Text>

      {activeStep && (
        <View style={[styles.stepBox, { backgroundColor: theme.surfaceAlt, borderColor: theme.border }]}>
          <Text style={[styles.stepTitle, { color: theme.royalBlue }]}>
            Step {activeStep.stepNumber}: {activeStep.title}
          </Text>
          <Text style={[styles.stepDesc, { color: theme.textPrimary }]}>{activeStep.description}</Text>
          <Text style={[styles.electron, { color: theme.navy }]}>
            Curved Arrows: {activeStep.electronMovement}
          </Text>
          {activeStep.diagram && <ChemicalDiagramSvg spec={activeStep.diagram} theme={theme} />}
        </View>
      )}

      {/* Kinetics / Stereo */}
      <View style={[styles.metaBox, { backgroundColor: theme.surface }]}>
        {mechanism.kinetics && (
          <Text style={[styles.metaLine, { color: theme.textSecondary }]}>
            <Text style={styles.bold}>Kinetics: </Text>
            {mechanism.kinetics}
          </Text>
        )}
        {mechanism.stereochemistry && (
          <Text style={[styles.metaLine, { color: theme.success }]}>
            <Text style={styles.bold}>Stereo: </Text>
            {mechanism.stereochemistry}
          </Text>
        )}
      </View>

      {/* Step Animation Controls */}
      <View style={styles.controlsRow}>
        <Pressable
          onPress={() => setStepIdx((p) => Math.max(0, p - 1))}
          style={[styles.ctrlBtn, { backgroundColor: theme.surfaceAlt }]}
        >
          <Ionicons name="play-back" size={18} color={theme.textPrimary} />
        </Pressable>

        <Pressable
          onPress={() => setIsPlaying((p) => !p)}
          style={[styles.playBtn, { backgroundColor: theme.royalBlue }]}
        >
          <Ionicons name={isPlaying ? 'pause' : 'play'} size={18} color="#FFFFFF" />
          <Text style={styles.playText}>{isPlaying ? 'Pause' : 'Play Mechanism'}</Text>
        </Pressable>

        <Pressable
          onPress={() => setStepIdx((p) => Math.min(steps.length - 1, p + 1))}
          style={[styles.ctrlBtn, { backgroundColor: theme.surfaceAlt }]}
        >
          <Ionicons name="play-forward" size={18} color={theme.textPrimary} />
        </Pressable>

        <Pressable
          onPress={() => {
            setStepIdx(0);
            setIsPlaying(true);
          }}
          style={[styles.ctrlBtn, { backgroundColor: theme.surfaceAlt }]}
        >
          <Ionicons name="refresh" size={18} color={theme.textPrimary} />
        </Pressable>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    justifyContent: 'space-between',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  stepCounter: {
    fontSize: 12,
    fontWeight: '700',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    marginTop: 6,
  },
  summary: {
    fontSize: 12,
    lineHeight: 17,
    marginVertical: 4,
  },
  stepBox: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
  },
  stepTitle: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 4,
  },
  stepDesc: {
    fontSize: 13,
    lineHeight: 18,
  },
  electron: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 6,
  },
  metaBox: {
    borderRadius: 10,
    padding: 8,
    gap: 3,
  },
  metaLine: {
    fontSize: 12,
  },
  bold: {
    fontWeight: '700',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  ctrlBtn: {
    padding: 10,
    borderRadius: 10,
  },
  playBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
  },
  playText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
