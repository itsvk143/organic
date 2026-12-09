import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../store/useAppStore';
import { DARK_THEME, LIGHT_THEME } from '../theme/colors';

interface Props {
  navigation: { goBack: () => void; navigate: (s: string) => void };
  route?: { params?: { mode?: 'reactions' | 'reagents' } };
}

export const ListBrowseScreen: React.FC<Props> = ({ navigation, route }) => {
  const mode = route?.params?.mode ?? 'reactions';
  const { themeMode, reactions, reagents, setCurrentCategory, setCardIndexForCategory } = useAppStore();
  const theme = themeMode === 'dark' ? DARK_THEME : LIGHT_THEME;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { backgroundColor: theme.navy }]}>
        <Pressable onPress={() => navigation.goBack()} style={{ padding: 4 }}>
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
        </Pressable>
        <Text style={styles.headerTitle}>
          {mode === 'reactions' ? 'Named Reactions List' : 'Reagents Handbook List'}
        </Text>
      </View>

      {mode === 'reactions' ? (
        <FlashList
          data={reactions}
          keyExtractor={(item) => item.reactionId}
          contentContainerStyle={{ padding: 12 }}
          renderItem={({ item, index }) => (
            <Pressable
              onPress={() => {
                setCurrentCategory('named_reactions');
                setCardIndexForCategory('named_reactions', index);
                navigation.navigate('ShortsFeed');
              }}
              style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}
            >
              <Text style={[styles.cat, { color: theme.royalBlue }]}>{item.category}</Text>
              <Text style={[styles.title, { color: theme.textPrimary }]}>{item.name}</Text>
              <Text style={[styles.sub, { color: theme.textSecondary }]}>{item.equation}</Text>
            </Pressable>
          )}
        />
      ) : (
        <FlashList
          data={reagents}
          keyExtractor={(item) => item.reagentId}
          contentContainerStyle={{ padding: 12 }}
          renderItem={({ item, index }) => (
            <Pressable
              onPress={() => {
                setCurrentCategory('reagents');
                setCardIndexForCategory('reagents', index);
                navigation.navigate('ShortsFeed');
              }}
              style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}
            >
              <Text style={[styles.cat, { color: theme.royalBlue }]}>
                {item.category} • {item.formula}
              </Text>
              <Text style={[styles.title, { color: theme.textPrimary }]}>
                {item.name} ({item.abbreviation})
              </Text>
              <Text style={[styles.sub, { color: theme.textSecondary }]}>
                {item.selectivity.chemoselectivity}
              </Text>
            </Pressable>
          )}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 10 },
  headerTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '800' },
  card: { borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 10 },
  cat: { fontSize: 10, fontWeight: '800' },
  title: { fontSize: 16, fontWeight: '800', marginTop: 2 },
  sub: { fontSize: 12, marginTop: 4 },
});
