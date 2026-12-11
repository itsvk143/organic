import React from 'react';

export interface AppLogoProps {
  size?: number;
  className?: string;
}

export const AppLogo: React.FC<AppLogoProps> = React.memo(({ size = 32, className = '' }) => (
  <img
    src="/logo-benzene.png"
    alt="Organic Chemistry Benzene Logo"
    width={size}
    height={size}
    className={`shrink-0 rounded-full object-contain select-none ${className}`.trim()}
    style={{ width: size, height: size }}
    decoding="async"
  />
));
