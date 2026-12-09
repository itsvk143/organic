export interface AppTheme {
  mode: 'light' | 'dark';
  navy: string;
  royalBlue: string;
  accentBlue: string;
  background: string;
  surface: string;
  surfaceAlt: string;
  card: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  success: string;
  successBg: string;
  warning: string;
  warningBg: string;
  danger: string;
  dangerBg: string;
}

export const LIGHT_THEME: AppTheme = {
  mode: 'light',
  navy: '#0F2557',
  royalBlue: '#1D4ED8',
  accentBlue: '#3B82F6',
  background: '#F1F5F9',
  surface: '#FFFFFF',
  surfaceAlt: '#E2E8F0',
  card: '#FFFFFF',
  textPrimary: '#0F172A',
  textSecondary: '#334155',
  textMuted: '#64748B',
  border: '#CBD5E1',
  success: '#059669',
  successBg: '#ECFDF5',
  warning: '#D97706',
  warningBg: '#FFFBEB',
  danger: '#DC2626',
  dangerBg: '#FEF2F2',
};

export const DARK_THEME: AppTheme = {
  mode: 'dark',
  navy: '#0B1A3D',
  royalBlue: '#2563EB',
  accentBlue: '#60A5FA',
  background: '#090D16',
  surface: '#111827',
  surfaceAlt: '#1E293B',
  card: '#161F30',
  textPrimary: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  border: '#334155',
  success: '#10B981',
  successBg: '#064E3B',
  warning: '#F59E0B',
  warningBg: '#451A03',
  danger: '#EF4444',
  dangerBg: '#450A0A',
};
