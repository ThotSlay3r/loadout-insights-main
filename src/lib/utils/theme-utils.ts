import { type Theme, type ThemeConfig, themeConfigs } from '@/hooks/use-theme';

/**
 * Utility functions for theme calculations and color manipulations
 */

/**
 * Convert HSL color string to HSL object
 */
export function parseHSL(hslString: string): { h: number; s: number; l: number } {
  const values = hslString.split(' ').map(v => parseFloat(v.replace('%', '')));
  return {
    h: values[0] || 0,
    s: values[1] || 0,
    l: values[2] || 0,
  };
}

/**
 * Convert HSL object to CSS HSL string
 */
export function formatHSL(hsl: { h: number; s: number; l: number }): string {
  return `${hsl.h} ${hsl.s}% ${hsl.l}%`;
}

/**
 * Lighten or darken an HSL color by a percentage
 */
export function adjustLightness(hslString: string, percentage: number): string {
  const hsl = parseHSL(hslString);
  const newLightness = Math.max(0, Math.min(100, hsl.l + percentage));
  return formatHSL({ ...hsl, l: newLightness });
}

/**
 * Adjust saturation of an HSL color by a percentage
 */
export function adjustSaturation(hslString: string, percentage: number): string {
  const hsl = parseHSL(hslString);
  const newSaturation = Math.max(0, Math.min(100, hsl.s + percentage));
  return formatHSL({ ...hsl, s: newSaturation });
}

/**
 * Get a color variant (lighter/darker) based on the current theme
 */
export function getColorVariant(
  baseColor: string,
  variant: 'lighter' | 'darker' | 'muted',
  theme: Theme
): string {
  const isDark = theme === 'dark';
  
  switch (variant) {
    case 'lighter':
      return adjustLightness(baseColor, isDark ? 10 : -10);
    case 'darker':
      return adjustLightness(baseColor, isDark ? -10 : 10);
    case 'muted':
      return adjustSaturation(baseColor, -20);
    default:
      return baseColor;
  }
}

/**
 * Generate a gradient CSS string from two colors
 */
export function createGradient(
  color1: string,
  color2: string,
  direction: number = 135
): string {
  return `linear-gradient(${direction}deg, hsl(${color1}), hsl(${color2}))`;
}

/**
 * Get theme-aware shadow with appropriate opacity
 */
export function getThemeShadow(theme: Theme, intensity: 'subtle' | 'medium' | 'large'): string {
  const opacity = theme === 'dark' ? 0.3 : 0.1;
  
  const shadows = {
    subtle: `0 1px 3px 0 hsl(0 0% 0% / ${opacity}), 0 1px 2px -1px hsl(0 0% 0% / ${opacity})`,
    medium: `0 4px 6px -1px hsl(0 0% 0% / ${opacity}), 0 2px 4px -2px hsl(0 0% 0% / ${opacity})`,
    large: `0 10px 15px -3px hsl(0 0% 0% / ${opacity}), 0 4px 6px -4px hsl(0 0% 0% / ${opacity})`,
  };
  
  return shadows[intensity];
}

/**
 * Get contrasting text color for a given background
 */
export function getContrastingColor(backgroundColor: string, theme: Theme): string {
  const hsl = parseHSL(backgroundColor);
  const isDark = theme === 'dark';
  
  // If the background is very light or very dark, use theme-appropriate contrast
  if (hsl.l > 80) {
    return isDark ? '0 0% 95%' : '222.2 84% 4.9%';
  } else if (hsl.l < 20) {
    return isDark ? '0 0% 95%' : '0 0% 100%';
  }
  
  // For medium lightness, choose based on theme
  return isDark ? '0 0% 95%' : '222.2 84% 4.9%';
}

/**
 * Apply theme-aware CSS custom properties to an element
 */
export function applyThemeProperties(element: HTMLElement, theme: Theme): void {
  const config = themeConfigs[theme];
  const style = element.style;
  
  // Apply theme-specific properties
  Object.entries(config.colors).forEach(([key, value]) => {
    const cssVar = `--theme-${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
    style.setProperty(cssVar, value);
  });
}

/**
 * Get CSS variable value with fallback
 */
export function getCSSVariable(variableName: string, fallback: string = ''): string {
  if (typeof window === 'undefined') return fallback;
  
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(variableName)
    .trim();
    
  return value || fallback;
}

/**
 * Set CSS variable on document root
 */
export function setCSSVariable(variableName: string, value: string): void {
  if (typeof window === 'undefined') return;
  
  document.documentElement.style.setProperty(variableName, value);
}

/**
 * Generate theme-aware color palette for charts/visualizations
 */
export function getChartColorPalette(theme: Theme): string[] {
  const config = themeConfigs[theme];
  const primary = config.colors.primary;
  const accent = config.colors.accent;
  
  return [
    `hsl(${primary})`,
    `hsl(${adjustLightness(primary, theme === 'dark' ? -15 : 15)})`,
    `hsl(${accent})`,
    `hsl(${adjustLightness(accent, theme === 'dark' ? -15 : 15)})`,
    `hsl(${adjustSaturation(primary, -20)})`,
    `hsl(142 76% 36%)`, // success
    `hsl(38 92% 50%)`,  // warning
    `hsl(${theme === 'dark' ? '263 50% 60%' : '221 83% 53%'})`, // info
  ];
}

/**
 * Validate if a color string is a valid HSL format
 */
export function isValidHSL(colorString: string): boolean {
  const hslRegex = /^\d+(\.\d+)?\s+\d+(\.\d+)?%?\s+\d+(\.\d+)?%?$/;
  return hslRegex.test(colorString.trim());
}

/**
 * Get theme configuration by name
 */
export function getThemeConfig(theme: Theme): ThemeConfig {
  return themeConfigs[theme];
}

/**
 * Check if current theme is dark
 */
export function isDarkTheme(theme: Theme): boolean {
  return theme === 'dark';
}

/**
 * Get theme-appropriate border color
 */
export function getThemeBorder(theme: Theme): string {
  return theme === 'dark' ? '249 15% 18%' : '214.3 31.8% 91.4%';
}

/**
 * Get theme-appropriate muted color
 */
export function getThemeMuted(theme: Theme): string {
  return theme === 'dark' ? '249 15% 18%' : '210 40% 98%';
}