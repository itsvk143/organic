import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { ExamType } from '@organic/shared-types';
import { useAppStore } from '../store/useAppStore';
import { DARK_THEME, LIGHT_THEME } from '../theme/colors';

interface Props {
  navigation: { goBack: () => void };
}

export const SettingsAndAuthScreen: React.FC<Props> = ({ navigation }) => {
  const {
    themeMode,
    setThemeMode,
    examFilter,
    setExamFilter,
    userEmail,
    setUserEmail,
    syncStatus,
    syncWithServer,
  } = useAppStore();
  const theme = themeMode === 'dark' ? DARK_THEME : LIGHT_THEME;
  const [emailInput, setEmailInput] = useState(userEmail ?? '');

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { backgroundColor: theme.navy }]}>
        <Pressable onPress={() => navigation.goBack()} style={{ padding: 4 }}>
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
        </Pressable>
        <Text style={styles.headerTitle}>Settings & Account</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Appearance */}
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.rowBetween}>
            <View>
              <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>Dark Mode</Text>
              <Text style={[styles.cardSub, { color: theme.textMuted }]}>
                Reduce eye strain during late-night JEE/NEET revision
              </Text>
            </View>
            <Switch
              value={themeMode === 'dark'}
              onValueChange={(v) => setThemeMode(v ? 'dark' : 'light')}
            />
          </View>
        </View>

        {/* Target Exam */}
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>Target Examination</Text>
          <View style={styles.examRow}>
            {(['ALL', 'NEET', 'JEE_MAIN', 'JEE_ADVANCED'] as Array<ExamType | 'ALL'>).map((ex) => (
              <Pressable
                key={ex}
                onPress={() => setExamFilter(ex)}
                style={[
                  styles.examChip,
                  {
                    backgroundColor: examFilter === ex ? theme.royalBlue : theme.surfaceAlt,
                  },
                ]}
              >
                <Text style={{ color: examFilter === ex ? '#FFFFFF' : theme.textPrimary, fontSize: 12, fontWeight: '700' }}>
                  {ex.replace('_', ' ')}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Offline Sync */}
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>Offline SQLite Sync</Text>
          <Text style={[styles.cardSub, { color: theme.textSecondary }]}>
            Status: {syncStatus.toUpperCase()} • Core reactions & search work 100% offline.
          </Text>
          <Pressable
            onPress={() => syncWithServer()}
            style={[styles.btn, { backgroundColor: theme.royalBlue, marginTop: 10 }]}
          >
            <Text style={styles.btnText}>Check Incremental Updates</Text>
          </Pressable>
        </View>

        {/* Firebase Account */}
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>
            Student Account (Firebase Auth)
          </Text>
          {userEmail ? (
            <>
              <Text style={[styles.cardSub, { color: theme.success }]}>Signed in as {userEmail}</Text>
              <Pressable
                onPress={() => setUserEmail(null)}
                style={[styles.btn, { backgroundColor: theme.danger, marginTop: 10 }]}
              >
                <Text style={styles.btnText}>Sign Out</Text>
              </Pressable>
            </>
          ) : (
            <>
              <TextInput
                value={emailInput}
                onChangeText={setEmailInput}
                placeholder="Enter student email"
                placeholderTextColor={theme.textMuted}
                style={[styles.input, { color: theme.textPrimary, borderColor: theme.border }]}
              />
              <Pressable
                onPress={() => {
                  if (emailInput.trim()) setUserEmail(emailInput.trim());
                }}
                style={[styles.btn, { backgroundColor: theme.navy, marginTop: 8 }]}
              >
                <Text style={styles.btnText}>Continue with Email</Text>
              </Pressable>
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 10 },
  headerTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '800' },
  scroll: { padding: 14, gap: 12 },
  card: { borderWidth: 1, borderRadius: 16, padding: 16 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 15, fontWeight: '800' },
  cardSub: { fontSize: 12, marginTop: 4 },
  examRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  examChip: { borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 },
  btn: { borderRadius: 10, paddingVertical: 11, alignItems: 'center' },
  btnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  input: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, marginTop: 10 },
});
