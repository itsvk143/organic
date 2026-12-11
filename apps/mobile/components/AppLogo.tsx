import React from 'react';
import { Image, StyleSheet } from 'react-native';

export interface AppLogoProps {
  size?: number;
}

export const AppLogo: React.FC<AppLogoProps> = React.memo(({ size = 32 }) => (
  <Image
    source={require('../assets/logo-header.png')}
    accessibilityLabel="Organic Chemistry Benzene Logo"
    resizeMode="contain"
    style={[styles.logo, { width: size, height: size, borderRadius: size / 2 }]}
  />
));

const styles = StyleSheet.create({
  logo: {
    overflow: 'hidden',
  },
});
