'use client';

import { createContext, useCallback, useContext, useEffect, useSyncExternalStore, ReactNode } from 'react';

type Theme = 'dark' | 'light';

interface ThemeContextType {
    theme: Theme;
    mounted: boolean;
    toggleTheme: () => void;
}

const THEME_EVENT = 'elohimtech-theme-change';
const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

function subscribeTheme(onStoreChange: () => void): () => void {
    window.addEventListener('storage', onStoreChange);
    window.addEventListener(THEME_EVENT, onStoreChange);
    return () => {
        window.removeEventListener('storage', onStoreChange);
        window.removeEventListener(THEME_EVENT, onStoreChange);
    };
}

function getThemeSnapshot(): Theme {
    try {
        const saved = localStorage.getItem('theme');
        return saved === 'light' || saved === 'dark' ? saved : 'dark';
    } catch {
        return 'dark';
    }
}

function getThemeServerSnapshot(): Theme {
    return 'dark';
}

const emptySubscribe = () => () => undefined;

export function ThemeProvider({ children }: { children: ReactNode }) {
    const theme = useSyncExternalStore(subscribeTheme, getThemeSnapshot, getThemeServerSnapshot);
    const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
    }, [theme]);

    const toggleTheme = useCallback(() => {
        const newTheme: Theme = getThemeSnapshot() === 'dark' ? 'light' : 'dark';
        try {
            localStorage.setItem('theme', newTheme);
        } catch {
            // Ignore storage quota / private-mode errors
        }
        document.documentElement.setAttribute('data-theme', newTheme);
        window.dispatchEvent(new Event(THEME_EVENT));
    }, []);

    return (
        <ThemeContext.Provider value={{ theme, mounted, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (context === undefined) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
}
