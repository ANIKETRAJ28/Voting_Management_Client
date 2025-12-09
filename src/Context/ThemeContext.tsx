import { createContext } from 'react';

import type { ITheme } from '@/Interface/theme';

interface IThemeContext {
  theme: ITheme;
  setTheme: () => void;
}

export const ThemeContext = createContext<IThemeContext | undefined>(undefined);
