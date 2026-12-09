import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { scoreQuizAttempt } from '@organic/shared-utils';
import type { QuizAttempt } from '@organic/shared-types';
import { useAppStore } from '../store/useAppStore';
import { DARK_THEME, LIGHT_THEME } from '../theme/colors';

interface Props {
  navigation: { goBack: () => void };
}

export const QuizScreen: React.FC<Props> = ({ navigation }) => {
  const { themeMode, examFilter, questions, recordQuizAttempt } = useAppStore();
  const theme = themeMode === 'dark' ? DARK_THEME : LIGHT_THEME;

  const filteredQuestions = useMemo(() => {
    const base = examFilter === 'ALL' ? questions : questions.filter((q) => q.examType === examFilter);
    return base.length > 0 ? base : questions;
  }, [questions, examFilter]);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [negativeMarking, setNegativeMarking] = useState<number>(1);
  const [secondsLeft, setSecondsLeft] = useState(600);
  const [result, setResult] = useState<QuizAttempt | null>(null);

  useEffect(() => {
    if (result) return;
    const t = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [result]);

  const activeQ = filteredQuestions[currentIdx];

  const handleSubmit = () => {
    const payload = filteredQuestions.map((q) => ({
      questionId: q.questionId,
      selectedOption: answers[q.questionId] ?? -1,
    }));
    const attempt = scoreQuizAttempt(
      `quiz-${Date.now()}`,
      examFilter,
      filteredQuestions,
      payload,
      negativeMarking,
      600 - secondsLeft
    );
    recordQuizAttempt(attempt);
    setResult(attempt);
  };

  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { backgroundColor: theme.navy }]}>
        <Pressable onPress={() => navigation.goBack()} style={{ padding: 4 }}>
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
        </Pressable>
        <Text style={styles.headerTitle}>Organic Chemistry Quiz ({examFilter})</Text>
        <Text style={styles.timer}>
          {mins}:{secs}
        </Text>
      </View>

      {result ? (
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={[styles.resultCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={[styles.resTitle, { color: theme.navy }]}>Quiz Complete!</Text>
            <Text style={[styles.scoreBig, { color: theme.royalBlue }]}>
              {result.score} / {result.maxScore}
            </Text>
            <Text style={[styles.resMeta, { color: theme.textSecondary }]}>
              Correct: {result.correctCount} • Incorrect: {result.incorrectCount} • Unanswered: {result.unansweredCount}
            </Text>
            <Text style={[styles.resMeta, { color: theme.textMuted }]}>
              Negative Marking: -{result.negativeMarking} per wrong answer
            </Text>

            <Pressable
              onPress={() => {
                setResult(null);
                setAnswers({});
                setCurrentIdx(0);
                setSecondsLeft(600);
              }}
              style={[styles.primaryBtn, { backgroundColor: theme.royalBlue, marginTop: 16 }]}
            >
              <Text style={styles.primaryBtnText}>Retake Quiz</Text>
            </Pressable>
          </View>
        </ScrollView>
      ) : (
        <ScrollView contentContainerStyle={styles.scroll}>
          {/* Negative marking toggle */}
          <View style={styles.negRow}>
            <Text style={[styles.negLabel, { color: theme.textSecondary }]}>Negative Marking:</Text>
            {[0, 1].map((val) => (
              <Pressable
                key={val}
                onPress={() => setNegativeMarking(val)}
                style={[
                  styles.negChip,
                  {
                    backgroundColor: negativeMarking === val ? theme.royalBlue : theme.card,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Text style={{ color: negativeMarking === val ? '#FFFFFF' : theme.textPrimary, fontSize: 12, fontWeight: '700' }}>
                  {val === 0 ? 'None (0)' : 'JEE/NEET (-1)'}
                </Text>
              </Pressable>
            ))}
          </View>

          {activeQ && (
            <View style={[styles.qCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Text style={[styles.qCount, { color: theme.royalBlue }]}>
                Question {currentIdx + 1} of {filteredQuestions.length} • {activeQ.questionType.replace(/_/g, ' ')}
              </Text>
              <Text style={[styles.qText, { color: theme.textPrimary }]}>{activeQ.question}</Text>

              <View style={{ gap: 10, marginTop: 12 }}>
                {activeQ.options.map((opt, idx) => {
                  const picked = answers[activeQ.questionId] === idx;
                  return (
                    <Pressable
                      key={idx}
                      onPress={() => setAnswers((prev) => ({ ...prev, [activeQ.questionId]: idx }))}
                      style={[
                        styles.optBtn,
                        {
                          backgroundColor: picked ? theme.royalBlue : theme.surfaceAlt,
                          borderColor: picked ? theme.royalBlue : theme.border,
                        },
                      ]}
                    >
                      <Text style={{ color: picked ? '#FFFFFF' : theme.textPrimary, fontSize: 14, fontWeight: '600' }}>
                        {String.fromCharCode(65 + idx)}. {opt}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}

          <View style={styles.navRow}>
            <Pressable
              disabled={currentIdx === 0}
              onPress={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              style={[styles.secBtn, { borderColor: theme.border, opacity: currentIdx === 0 ? 0.4 : 1 }]}
            >
              <Text style={{ color: theme.textPrimary, fontWeight: '700' }}>Previous</Text>
            </Pressable>
            {currentIdx < filteredQuestions.length - 1 ? (
              <Pressable
                onPress={() => setCurrentIdx((i) => i + 1)}
                style={[styles.primaryBtn, { backgroundColor: theme.royalBlue, flex: 1 }]}
              >
                <Text style={styles.primaryBtnText}>Next</Text>
              </Pressable>
            ) : (
              <Pressable
                onPress={handleSubmit}
                style={[styles.primaryBtn, { backgroundColor: theme.success, flex: 1 }]}
              >
                <Text style={styles.primaryBtnText}>Submit Quiz</Text>
              </Pressable>
            )}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 10 },
  headerTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '800', flex: 1 },
  timer: { color: '#93C5FD', fontSize: 14, fontWeight: '800' },
  scroll: { padding: 14, paddingBottom: 32 },
  negRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  negLabel: { fontSize: 12, fontWeight: '700' },
  negChip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  qCard: { borderWidth: 1, borderRadius: 16, padding: 16 },
  qCount: { fontSize: 11, fontWeight: '800', marginBottom: 8 },
  qText: { fontSize: 16, fontWeight: '700', lineHeight: 23 },
  optBtn: { borderWidth: 1.5, borderRadius: 12, padding: 12 },
  navRow: { flexDirection: 'row', gap: 10, marginTop: 16 },
  secBtn: { borderWidth: 1, borderRadius: 10, paddingVertical: 12, paddingHorizontal: 18, alignItems: 'center' },
  primaryBtn: { borderRadius: 10, paddingVertical: 12, paddingHorizontal: 18, alignItems: 'center' },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },
  resultCard: { borderWidth: 1, borderRadius: 18, padding: 20, alignItems: 'center' },
  resTitle: { fontSize: 20, fontWeight: '800' },
  scoreBig: { fontSize: 36, fontWeight: '900', marginVertical: 10 },
  resMeta: { fontSize: 13, marginTop: 4 },
});
