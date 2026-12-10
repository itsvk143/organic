import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { AppTheme } from '../theme/colors';

export type Category = 'reactions' | 'reagents' | 'conversions' | 'mechanisms';

export interface BottomCategoryNavigationProps {
  activeCategory: Category;
  onCategoryChange: (category: Category) => void;
  theme?: AppTheme;
}

const CATEGORIES: ReadonlyArray<{
  id: Category;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon: keyof typeof Ionicons.glyphMap;
}> = [
  { id: 'reactions', label: 'Reactions', icon: 'flask-outline', activeIcon: 'flask' },
  { id: 'reagents', label: 'Reagents', icon: 'beaker-outline', activeIcon: 'beaker' },
  {
    id: 'conversions',
    label: 'Conversions',
    icon: 'swap-horizontal-outline',
    activeIcon: 'swap-horizontal',
  },
  { id: 'mechanisms', label: 'Mechanisms', icon: 'git-branch-outline', activeIcon: 'git-branch' },
];

export const BottomCategoryNavigation: React.FC<BottomCategoryNavigationProps> = React.memo(
  ({ activeCategory, onCategoryChange, theme }) => {
    const insets = useSafeAreaInsets();
    const bg = theme?.surface ?? '#FFFFFF';
    const borderCol = theme?.border ?? '#E5E7EB';
    const inactiveColor = theme?.textMuted ?? '#64748B';
    const activeColor = '#2563EB';

    return (
      <View
        style={[
          styles.container,
          {
            backgroundColor: bg,
            borderTopColor: borderCol,
            paddingBottom: Math.max(8, insets.bottom),
          },
        ]}
        accessibilityRole="tablist"
      >
        {CATEGORIES.map((cat) => {
          const isActive = cat.id === activeCategory;
          const color = isActive ? activeColor : inactiveColor;
          return (
            <Pressable
              key={cat.id}
              onPress={() => onCategoryChange(cat.id)}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={cat.label}
              style={styles.item}
            >
              <View style={[styles.iconPill, isActive && styles.iconPillActive]}>
                <Ionicons name={isActive ? cat.activeIcon : cat.icon} size={20} color={color} />
              </View>
              <Text numberOfLines={1} style={[styles.label, { color }]}>
                {cat.label}
              </Text>
              <View style={[styles.dot, { backgroundColor: isActive ? activeColor : 'transparent' }]} />
            </Pressable>
          );
        })}
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 68,
    paddingTop: 8,
    paddingHorizontal: 4,
    borderTopWidth: 1,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 8,
  },
  item: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 2,
  },
  iconPill: {
    paddingHorizontal: 12,
    paddingVertical: 3,
    borderRadius: 999,
  },
  iconPillActive: {
    backgroundColor: 'rgba(37, 99, 235, 0.12)',
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 999,
  },
});
