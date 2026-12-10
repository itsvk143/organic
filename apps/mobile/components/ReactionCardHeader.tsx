import React from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { AppTheme } from '../theme/colors';

export interface ReactionCardHeaderProps {
  category: string;
  isBookmarked: boolean;
  theme?: AppTheme;
  onDetails: () => void;
  onBookmark: () => void;
  onShare: () => void;
}

export const ReactionCardHeader: React.FC<ReactionCardHeaderProps> = React.memo(
  ({ category, isBookmarked, theme, onDetails, onBookmark, onShare }) => {
    const { width } = useWindowDimensions();
    const isNarrow = width < 360;
    const inactiveColor = theme?.textMuted ?? '#64748B';
    const activeColor = '#2563EB';
    const touchSize = isNarrow ? 40 : 42;

    return (
      <View style={styles.header}>
        <View
          style={[
            styles.categoryBadge,
            isNarrow ? styles.categoryBadgeNarrow : null,
          ]}
        >
          <Text
            numberOfLines={1}
            ellipsizeMode="tail"
            style={[
              styles.categoryText,
              isNarrow ? styles.categoryTextNarrow : null,
            ]}
          >
            {category}
          </Text>
        </View>

        <View style={[styles.actions, isNarrow ? styles.actionsNarrow : null]}>
          <Pressable
            onPress={onDetails}
            accessibilityRole="button"
            accessibilityLabel="View full details"
            style={({ pressed }) => [
              styles.iconButton,
              { width: touchSize, height: touchSize },
              pressed ? styles.iconButtonPressed : null,
            ]}
          >
            <Ionicons name="information-circle-outline" size={21} color={inactiveColor} />
          </Pressable>

          <Pressable
            onPress={onBookmark}
            accessibilityRole="button"
            accessibilityLabel={isBookmarked ? 'Remove bookmark' : 'Bookmark reaction'}
            accessibilityState={{ selected: isBookmarked }}
            style={({ pressed }) => [
              styles.iconButton,
              { width: touchSize, height: touchSize },
              pressed ? styles.iconButtonPressed : null,
            ]}
          >
            <Ionicons
              name={isBookmarked ? 'bookmark' : 'bookmark-outline'}
              size={20}
              color={isBookmarked ? activeColor : inactiveColor}
            />
          </Pressable>

          <Pressable
            onPress={onShare}
            accessibilityRole="button"
            accessibilityLabel="Share reaction"
            style={({ pressed }) => [
              styles.iconButton,
              { width: touchSize, height: touchSize },
              pressed ? styles.iconButtonPressed : null,
            ]}
          >
            <Ionicons name="share-social-outline" size={20} color={inactiveColor} />
          </Pressable>
        </View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    flexWrap: 'nowrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    minWidth: 0,
    gap: 6,
  },
  categoryBadge: {
    flexShrink: 1,
    minWidth: 0,
    backgroundColor: '#2563EB',
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  categoryBadgeNarrow: {
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  categoryText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  categoryTextNarrow: {
    fontSize: 11.5,
  },
  actions: {
    flexShrink: 0,
    flexDirection: 'row',
    flexWrap: 'nowrap',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 2,
  },
  actionsNarrow: {
    gap: 0,
  },
  iconButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
  },
  iconButtonPressed: {
    backgroundColor: '#EFF6FF',
  },
});
