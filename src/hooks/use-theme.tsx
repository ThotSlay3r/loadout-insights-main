import { useState, useEffect, useCallback } from 'react';

export type Theme = 'light' | 'dark';

export interface ThemeColors {
  primary: string;
  primaryForeground: string;
  background: string;
  foreground: string;
  accent: string;
  accentForeground: string;
}

export interface ThemeConfig {
  name: string;
  colors: ThemeColors;
  cssClass: string;
}

// Predefined theme configurations
export const themeConfigs: Record<Theme, ThemeConfig> = {
  light: {
    name: 'Light',
    colors: {
      primary: '174 70% 44%', // #18c3b2
      primaryForeground: '0 0% 100%',
      background: '0 0% 100%', // white
      foreground: '222.2 84% 4.9%',
      accent: '174 70% 44%',
      accentForeground: '0 0% 100%',
    },
    cssClass: 'light',
  },
  dark: {
    name: 'Dark',
    colors: {
      primary: '263 70% 70%', // light purple
      primaryForeground: '249 22% 12%',
      background: '249 22% 12%', // dark purple base
      foreground: '0 0% 95%',
      accent: '263 70% 70%',
      accentForeground: '249 22% 12%',
    },
    cssClass: 'dark',
  },
};

export function useTheme() {
  // Check for saved theme preference or use system preference
  const getInitialTheme = (): Theme => {
    // Check if we're in the browser
    if (typeof window !== 'undefined') {
      try {
        // Check for saved preference in localStorage
        const savedTheme = window.localStorage.getItem('theme') as Theme | null;
        if (savedTheme && savedTheme in themeConfigs) {
          return savedTheme;
        }

        // Check for system preference
        const systemPreference = window.matchMedia('(prefers-color-scheme: dark)').matches;
        return systemPreference ? 'dark' : 'light';
      } catch (e) {
        // Handle localStorage or matchMedia errors gracefully
        console.warn('Could not get initial theme:', e);
        return 'light';
      }
    }

    // Default to light theme
    return 'light';
  };

  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  // Apply theme to document and save preference
  const applyTheme = useCallback((newTheme: Theme) => {
    if (typeof window === 'undefined') return;

    const root = window.document.documentElement;
    const config = themeConfigs[newTheme];

    // Remove all theme classes
    Object.values(themeConfigs).forEach(({ cssClass }) => {
      root.classList.remove(cssClass);
    });

    // Add the current theme class
    root.classList.add(config.cssClass);

    // Apply custom CSS properties for enhanced color scheme
    const style = root.style;
    style.setProperty('--theme-primary', config.colors.primary);
    style.setProperty('--theme-primary-foreground', config.colors.primaryForeground);
    style.setProperty('--theme-background', config.colors.background);
    style.setProperty('--theme-foreground', config.colors.foreground);
    style.setProperty('--theme-accent', config.colors.accent);
    style.setProperty('--theme-accent-foreground', config.colors.accentForeground);

    // Save the preference to localStorage
    try {
      localStorage.setItem('theme', newTheme);
    } catch (e) {
      // Handle localStorage errors gracefully
      console.warn('Could not save theme preference:', e);
    }
  }, []);

  // Update the theme when it changes
  useEffect(() => {
    applyTheme(theme);
  }, [theme, applyTheme]);

  // Function to toggle between light and dark mode
  const toggleTheme = useCallback(() => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  }, []);

  // Function to set a specific theme
  const setThemeMode = useCallback((newTheme: Theme) => {
    setTheme(newTheme);
  }, []);

  // Get current theme configuration
  const currentConfig = themeConfigs[theme];

  return {
    theme,
    toggleTheme,
    setTheme: setThemeMode,
    config: currentConfig,
    availableThemes: Object.keys(themeConfigs) as Theme[],
  };
}