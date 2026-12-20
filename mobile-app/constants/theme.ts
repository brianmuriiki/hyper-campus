export const LIGHT_COLORS = {
  surface: '#F7F4EC',
  surfaceRaised: '#FFFFFF',
  navy: '#16213D',
  action: '#16213D',
  textSoft: '#55597A',
  yellow: '#F4B400',
  yellowWash: '#FDE9B0',
  sage: '#6B8F71',
  border: '#E3DFD1',
  danger: '#A63838',
  success: '#46754D',
} as const;

export const DARK_COLORS: Record<keyof typeof LIGHT_COLORS, string> = {
  surface: '#101722',
  surfaceRaised: '#192433',
  navy: '#E7EDF7',
  action: '#354C68',
  textSoft: '#AFBBCD',
  yellow: '#F4B400',
  yellowWash: '#3A321E',
  sage: '#A1C3A2',
  border: '#334154',
  danger: '#FF8888',
  success: '#9DD4A3',
};

export type AppColors = Record<keyof typeof LIGHT_COLORS, string>;

export const FONTS = {
  display: 'SpaceGrotesk_600SemiBold',
  body: 'IBMPlexSans_400Regular',
  bodyMedium: 'IBMPlexSans_500Medium',
} as const;
