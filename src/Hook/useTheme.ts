import { useContext } from 'react';

import { ThemeContext } from '@/Context/ThemeContext';

export function useThemeContext() {
  const themeContext = useContext(ThemeContext);
  if (themeContext === undefined) {
    throw new Error('ThemeContext must be within ThemeProvider');
  }
  return themeContext;
}
