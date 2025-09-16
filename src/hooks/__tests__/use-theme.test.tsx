import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useTheme, themeConfigs, type Theme } from '../use-theme';

// Mock localStorage
const mockLocalStorage = {
    getItem: vi.fn(),
    setItem: vi.fn(),
    removeItem: vi.fn(),
    clear: vi.fn(),
};

Object.defineProperty(window, 'localStorage', {
    value: mockLocalStorage,
});

// Mock matchMedia
Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation(query => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
    })),
});

// Mock document.documentElement
const mockDocumentElement = {
    classList: {
        add: vi.fn(),
        remove: vi.fn(),
    },
    style: {
        setProperty: vi.fn(),
    },
};

Object.defineProperty(document, 'documentElement', {
    value: mockDocumentElement,
});

describe('useTheme', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockLocalStorage.getItem.mockReturnValue(null);

        // Reset matchMedia to default (light theme preference)
        window.matchMedia = vi.fn().mockImplementation(query => ({
            matches: false, // Default to light theme
            media: query,
            onchange: null,
            addListener: vi.fn(),
            removeListener: vi.fn(),
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
            dispatchEvent: vi.fn(),
        }));
    });

    describe('initialization', () => {
        it('should default to light theme when no preference is saved', () => {
            const { result } = renderHook(() => useTheme());

            expect(result.current.theme).toBe('light');
            expect(result.current.config).toEqual(themeConfigs.light);
        });

        it('should use saved theme preference from localStorage', () => {
            mockLocalStorage.getItem.mockReturnValue('dark');

            const { result } = renderHook(() => useTheme());

            expect(result.current.theme).toBe('dark');
            expect(result.current.config).toEqual(themeConfigs.dark);
        });

        it('should use system preference when no saved preference exists', () => {
            window.matchMedia = vi.fn().mockImplementation(query => ({
                matches: query === '(prefers-color-scheme: dark)',
                media: query,
                onchange: null,
                addListener: vi.fn(),
                removeListener: vi.fn(),
                addEventListener: vi.fn(),
                removeEventListener: vi.fn(),
                dispatchEvent: vi.fn(),
            }));

            const { result } = renderHook(() => useTheme());

            expect(result.current.theme).toBe('dark');
        });
    });

    describe('theme switching', () => {
        it('should toggle between light and dark themes', () => {
            const { result } = renderHook(() => useTheme());

            expect(result.current.theme).toBe('light');

            act(() => {
                result.current.toggleTheme();
            });

            expect(result.current.theme).toBe('dark');

            act(() => {
                result.current.toggleTheme();
            });

            expect(result.current.theme).toBe('light');
        });

        it('should set specific theme using setTheme', () => {
            const { result } = renderHook(() => useTheme());

            act(() => {
                result.current.setTheme('dark');
            });

            expect(result.current.theme).toBe('dark');
            expect(result.current.config).toEqual(themeConfigs.dark);
        });
    });

    describe('DOM manipulation', () => {
        it('should apply correct CSS classes to document element', () => {
            const { result } = renderHook(() => useTheme());

            // Initial light theme
            expect(mockDocumentElement.classList.add).toHaveBeenCalledWith('light');

            act(() => {
                result.current.toggleTheme();
            });

            // Should remove light and add dark
            expect(mockDocumentElement.classList.remove).toHaveBeenCalledWith('light');
            expect(mockDocumentElement.classList.remove).toHaveBeenCalledWith('dark');
            expect(mockDocumentElement.classList.add).toHaveBeenCalledWith('dark');
        });

        it('should set custom CSS properties for theme colors', () => {
            const { result } = renderHook(() => useTheme());

            // Check if CSS properties are set for light theme
            expect(mockDocumentElement.style.setProperty).toHaveBeenCalledWith(
                '--theme-primary',
                themeConfigs.light.colors.primary
            );
            expect(mockDocumentElement.style.setProperty).toHaveBeenCalledWith(
                '--theme-background',
                themeConfigs.light.colors.background
            );

            act(() => {
                result.current.setTheme('dark');
            });

            // Check if CSS properties are updated for dark theme
            expect(mockDocumentElement.style.setProperty).toHaveBeenCalledWith(
                '--theme-primary',
                themeConfigs.dark.colors.primary
            );
            expect(mockDocumentElement.style.setProperty).toHaveBeenCalledWith(
                '--theme-background',
                themeConfigs.dark.colors.background
            );
        });
    });

    describe('localStorage persistence', () => {
        it('should save theme preference to localStorage', () => {
            const { result } = renderHook(() => useTheme());

            act(() => {
                result.current.setTheme('dark');
            });

            expect(mockLocalStorage.setItem).toHaveBeenCalledWith('theme', 'dark');
        });

        it('should save theme preference when toggling', () => {
            const { result } = renderHook(() => useTheme());

            act(() => {
                result.current.toggleTheme();
            });

            expect(mockLocalStorage.setItem).toHaveBeenCalledWith('theme', 'dark');
        });
    });

    describe('theme configurations', () => {
        it('should return correct available themes', () => {
            const { result } = renderHook(() => useTheme());

            expect(result.current.availableThemes).toEqual(['light', 'dark']);
        });

        it('should return correct theme configuration', () => {
            const { result } = renderHook(() => useTheme());

            expect(result.current.config).toEqual(themeConfigs.light);

            act(() => {
                result.current.setTheme('dark');
            });

            expect(result.current.config).toEqual(themeConfigs.dark);
        });
    });

    describe('theme color schemes', () => {
        it('should have correct light theme colors', () => {
            const lightConfig = themeConfigs.light;

            expect(lightConfig.colors.primary).toBe('174 70% 44%'); // #18c3b2
            expect(lightConfig.colors.background).toBe('0 0% 100%'); // white
            expect(lightConfig.colors.accent).toBe('174 70% 44%');
        });

        it('should have correct dark theme colors', () => {
            const darkConfig = themeConfigs.dark;

            expect(darkConfig.colors.primary).toBe('263 70% 70%'); // light purple
            expect(darkConfig.colors.background).toBe('249 22% 12%'); // dark purple
            expect(darkConfig.colors.accent).toBe('263 70% 70%');
        });
    });

    describe('error handling', () => {
        it('should handle invalid saved theme gracefully', () => {
            mockLocalStorage.getItem.mockReturnValue('invalid-theme' as Theme);

            const { result } = renderHook(() => useTheme());

            expect(result.current.theme).toBe('light'); // Should fallback to light
        });

        it('should handle edge cases gracefully', () => {
            // Test that the hook works with various edge cases
            mockLocalStorage.getItem.mockReturnValue('');

            const { result } = renderHook(() => useTheme());

            expect(result.current.theme).toBe('light'); // Should fallback to light
            expect(result.current.config).toBeDefined();
            expect(result.current.availableThemes).toContain('light');
            expect(result.current.availableThemes).toContain('dark');
        });
    });
});