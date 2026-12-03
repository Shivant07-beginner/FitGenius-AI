
const Colors = {
  light: {
    background: '#101014',
    surface: '#242429',
    surfaceSecondary: '#1A1A1E',

    text: '#FFFFFF',
    textSecondary: '#99999F',

    tint: '#FFFFFF',
    accent: '#FFFFFF',
    accentSoft: '#35353A',

    border: '#35353A',

    tabIconDefault: '#66666D',
    tabIconSelected: '#FFFFFF',

    success: '#A6D7B0',
    warning: '#D9BC83',
    danger: '#E58B8B',
  },

  dark: {
    background: '#101014',
    surface: '#242429',
    surfaceSecondary: '#1A1A1E',

    text: '#FFFFFF',
    textSecondary: '#99999F',

    tint: '#FFFFFF',
    accent: '#FFFFFF',
    accentSoft: '#35353A',

    border: '#35353A',

    tabIconDefault: '#66666D',
    tabIconSelected: '#FFFFFF',

    success: '#A6D7B0',
    warning: '#D9BC83',
    danger: '#E58B8B',
  },
};

export default Colors;

export type ThemeColors = typeof Colors.light;
export type ThemeMode = keyof typeof Colors;
