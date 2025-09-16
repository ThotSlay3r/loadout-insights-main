import { describe, it, expect, vi } from 'vitest';
import {
  parseHSL,
  formatHSL,
  adjustLightness,
  adjustSaturation,
  getColorVariant,
  createGradient,
  getThemeShadow,
  getContrastingColor,
  getCSSVariable,
  setCSSVariable,
  getChartColorPalette,
  isValidHSL,
  getThemeConfig,
  isDarkTheme,
  getThemeBorder,
  getThemeMuted,
} from '../theme-utils';
import { themeConfigs } from '@/hooks/use-theme';

// Mock getComputedStyle
Object.defineProperty(window, 'getComputedStyle', {
  value: vi.fn().mockImplementation(() => ({
    getPropertyValue: vi.fn().mockReturnValue('174 70% 44%'),
  })),
});

// Mock document.documentElement
const mockDocumentElement = {
  style: {
    setProperty: vi.fn(),
  },
};

Object.defineProperty(document, 'documentElement', {
  value: mockDocumentElement,
});

describe('theme-utils', () => {
  describe('parseHSL', () => {
    it('should parse HSL string correctly', () => {
      const result = parseHSL('174 70% 44%');
      expect(result).toEqual({ h: 174, s: 70, l: 44 });
    });

    it('should handle HSL string without percentage signs', () => {
      const result = parseHSL('174 70 44');
      expect(result).toEqual({ h: 174, s: 70, l: 44 });
    });

    it('should handle decimal values', () => {
      const result = parseHSL('174.5 70.2% 44.8%');
      expect(result).toEqual({ h: 174.5, s: 70.2, l: 44.8 });
    });

    it('should handle invalid input gracefully', () => {
      const result = parseHSL('invalid');
      expect(result).toEqual({ h: 0, s: 0, l: 0 });
    });
  });

  describe('formatHSL', () => {
    it('should format HSL object to string', () => {
      const result = formatHSL({ h: 174, s: 70, l: 44 });
      expect(result).toBe('174 70% 44%');
    });

    it('should handle decimal values', () => {
      const result = formatHSL({ h: 174.5, s: 70.2, l: 44.8 });
      expect(result).toBe('174.5 70.2% 44.8%');
    });
  });

  describe('adjustLightness', () => {
    it('should increase lightness', () => {
      const result = adjustLightness('174 70% 44%', 10);
      expect(result).toBe('174 70% 54%');
    });

    it('should decrease lightness', () => {
      const result = adjustLightness('174 70% 44%', -10);
      expect(result).toBe('174 70% 34%');
    });

    it('should clamp lightness to 0-100 range', () => {
      const result1 = adjustLightness('174 70% 95%', 10);
      expect(result1).toBe('174 70% 100%');

      const result2 = adjustLightness('174 70% 5%', -10);
      expect(result2).toBe('174 70% 0%');
    });
  });

  describe('adjustSaturation', () => {
    it('should increase saturation', () => {
      const result = adjustSaturation('174 70% 44%', 10);
      expect(result).toBe('174 80% 44%');
    });

    it('should decrease saturation', () => {
      const result = adjustSaturation('174 70% 44%', -10);
      expect(result).toBe('174 60% 44%');
    });

    it('should clamp saturation to 0-100 range', () => {
      const result1 = adjustSaturation('174 95% 44%', 10);
      expect(result1).toBe('174 100% 44%');

      const result2 = adjustSaturation('174 5% 44%', -10);
      expect(result2).toBe('174 0% 44%');
    });
  });

  describe('getColorVariant', () => {
    it('should return lighter variant for light theme', () => {
      const result = getColorVariant('174 70% 44%', 'lighter', 'light');
      expect(result).toBe('174 70% 34%');
    });

    it('should return darker variant for light theme', () => {
      const result = getColorVariant('174 70% 44%', 'darker', 'light');
      expect(result).toBe('174 70% 54%');
    });

    it('should return lighter variant for dark theme', () => {
      const result = getColorVariant('174 70% 44%', 'lighter', 'dark');
      expect(result).toBe('174 70% 54%');
    });

    it('should return muted variant', () => {
      const result = getColorVariant('174 70% 44%', 'muted', 'light');
      expect(result).toBe('174 50% 44%');
    });
  });

  describe('createGradient', () => {
    it('should create gradient with default direction', () => {
      const result = createGradient('174 70% 44%', '174 70% 54%');
      expect(result).toBe('linear-gradient(135deg, hsl(174 70% 44%), hsl(174 70% 54%))');
    });

    it('should create gradient with custom direction', () => {
      const result = createGradient('174 70% 44%', '174 70% 54%', 90);
      expect(result).toBe('linear-gradient(90deg, hsl(174 70% 44%), hsl(174 70% 54%))');
    });
  });

  describe('getThemeShadow', () => {
    it('should return light theme shadow', () => {
      const result = getThemeShadow('light', 'medium');
      expect(result).toContain('0.1');
    });

    it('should return dark theme shadow with higher opacity', () => {
      const result = getThemeShadow('dark', 'medium');
      expect(result).toContain('0.3');
    });

    it('should return different shadows for different intensities', () => {
      const subtle = getThemeShadow('light', 'subtle');
      const medium = getThemeShadow('light', 'medium');
      const large = getThemeShadow('light', 'large');

      expect(subtle).not.toBe(medium);
      expect(medium).not.toBe(large);
    });
  });

  describe('getContrastingColor', () => {
    it('should return dark color for light background', () => {
      const result = getContrastingColor('0 0% 90%', 'light');
      expect(result).toBe('222.2 84% 4.9%');
    });

    it('should return light color for dark background', () => {
      const result = getContrastingColor('0 0% 10%', 'light');
      expect(result).toBe('0 0% 100%');
    });

    it('should return theme-appropriate color for medium backgrounds', () => {
      const lightResult = getContrastingColor('0 0% 50%', 'light');
      const darkResult = getContrastingColor('0 0% 50%', 'dark');

      expect(lightResult).toBe('222.2 84% 4.9%');
      expect(darkResult).toBe('0 0% 95%');
    });
  });

  describe('getCSSVariable', () => {
    it('should return CSS variable value', () => {
      const result = getCSSVariable('--primary');
      expect(result).toBe('174 70% 44%');
    });

    it('should return fallback when variable not found', () => {
      (window.getComputedStyle as any).mockReturnValueOnce({
        getPropertyValue: vi.fn().mockReturnValue(''),
      });

      const result = getCSSVariable('--nonexistent', 'fallback');
      expect(result).toBe('fallback');
    });
  });

  describe('setCSSVariable', () => {
    it('should set CSS variable on document root', () => {
      setCSSVariable('--test-var', 'test-value');
      expect(mockDocumentElement.style.setProperty).toHaveBeenCalledWith(
        '--test-var',
        'test-value'
      );
    });
  });

  describe('getChartColorPalette', () => {
    it('should return color palette for light theme', () => {
      const palette = getChartColorPalette('light');
      expect(palette).toHaveLength(8);
      expect(palette[0]).toContain('174 70% 44%');
    });

    it('should return color palette for dark theme', () => {
      const palette = getChartColorPalette('dark');
      expect(palette).toHaveLength(8);
      expect(palette[0]).toContain('263 70% 70%');
    });

    it('should include success, warning, and info colors', () => {
      const palette = getChartColorPalette('light');
      expect(palette.some(color => color.includes('142 76% 36%'))).toBe(true); // success
      expect(palette.some(color => color.includes('38 92% 50%'))).toBe(true);  // warning
    });
  });

  describe('isValidHSL', () => {
    it('should validate correct HSL strings', () => {
      expect(isValidHSL('174 70% 44%')).toBe(true);
      expect(isValidHSL('174 70 44')).toBe(true);
      expect(isValidHSL('174.5 70.2% 44.8%')).toBe(true);
    });

    it('should reject invalid HSL strings', () => {
      expect(isValidHSL('invalid')).toBe(false);
      expect(isValidHSL('174')).toBe(false);
      expect(isValidHSL('174 70')).toBe(false);
      expect(isValidHSL('')).toBe(false);
    });
  });

  describe('getThemeConfig', () => {
    it('should return correct theme configuration', () => {
      const lightConfig = getThemeConfig('light');
      expect(lightConfig).toEqual(themeConfigs.light);

      const darkConfig = getThemeConfig('dark');
      expect(darkConfig).toEqual(themeConfigs.dark);
    });
  });

  describe('isDarkTheme', () => {
    it('should correctly identify dark theme', () => {
      expect(isDarkTheme('dark')).toBe(true);
      expect(isDarkTheme('light')).toBe(false);
    });
  });

  describe('getThemeBorder', () => {
    it('should return correct border colors', () => {
      expect(getThemeBorder('light')).toBe('214.3 31.8% 91.4%');
      expect(getThemeBorder('dark')).toBe('249 15% 18%');
    });
  });

  describe('getThemeMuted', () => {
    it('should return correct muted colors', () => {
      expect(getThemeMuted('light')).toBe('210 40% 98%');
      expect(getThemeMuted('dark')).toBe('249 15% 18%');
    });
  });

  describe('server-side rendering', () => {
    it('should handle missing window object', () => {
      const originalWindow = global.window;
      // @ts-ignore
      delete global.window;

      expect(() => getCSSVariable('--test')).not.toThrow();
      expect(() => setCSSVariable('--test', 'value')).not.toThrow();

      global.window = originalWindow;
    });
  });
});