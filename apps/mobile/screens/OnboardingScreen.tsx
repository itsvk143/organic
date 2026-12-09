import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../store/useAppStore';

export const OnboardingScreen: React.FC = () => {
  const { completeOnboarding } = useAppStore();

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.hero}>
        <Ionicons name="flask" size={56} color="#93C5FD" />
        <Text style={styles.title}>Organic Chemistry</Text>
        <Text style={styles.subtitle}>Reactions, Reagents & Mechanisms for NEET & JEE</Text>
      </View>

      <View style={styles.guide}>
        <View style={styles.guideItem}>
          <Ionicons name="swap-vertical" size={24} color="#60A5FA" />
          <View style={{ flex: 1 }}>
            <Text style={styles.guideTitle}>Swipe UP / DOWN</Text>
            <Text style={styles.guideText}>Move through reactions, reagents & examples like Shorts.</Text>
          </View>
        </View>
        <View style={styles.guideItem}>
          <Ionicons name="swap-horizontal" size={24} color="#34D399" />
          <View style={{ flex: 1 }}>
            <Text style={styles.guideTitle}>Swipe LEFT / RIGHT</Text>
            <Text style={styles.guideText}>Switch categories while keeping your exact card position.</Text>
          </View>
        </View>
        <View style={styles.guideItem}>
          <Ionicons name="cloud-offline" size={24} color="#FBBF24" />
          <View style={{ flex: 1 }}>
            <Text style={styles.guideTitle}>100% Offline-First</Text>
            <Text style={styles.guideText}>SQLite-backed reactions, search & quizzes work anywhere.</Text>
          </View>
        </View>
      </View>

      <Pressable onPress={completeOnboarding} style={styles.cta}>
        <Text style={styles.ctaText}>Get Started</Text>
      </Pressable>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0F2557', padding: 24, justifyContent: 'space-between' },
  hero: { alignItems: 'center', marginTop: 40, gap: 10 },
  title: { color: '#FFFFFF', fontSize: 30, fontWeight: '900' },
  subtitle: { color: '#BFDBFE', fontSize: 14, textAlign: 'center' },
  guide: { gap: 18 },
  guideItem: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: 'rgba(255,255,255,0.08)', padding: 14, borderRadius: 14 },
  guideTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  guideText: { color: '#CBD5E1', fontSize: 12, marginTop: 2 },
  cta: { backgroundColor: '#1D4ED8', borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginBottom: 16 },
  ctaText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
});
