import React, { createContext, useState, useContext, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider = ({ children }) => {
    const themes = ['dark', 'light', 'auto'];
    
    // Get initial theme from localStorage or default to dark
    const getInitialTheme = () => {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme && themes.includes(savedTheme)) {
            return savedTheme;
        }
        return 'dark'; // Default to dark as requested
    };
    
    const [theme, setTheme] = useState(getInitialTheme);
    const [effectiveTheme, setEffectiveTheme] = useState(getInitialTheme());
    
    // Get effective theme (for auto mode)
    const getEffectiveTheme = () => {
        if (theme === 'auto') {
            const systemPrefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
            return systemPrefersLight ? 'light' : 'dark';
        }
        return theme;
    };
    
    // Apply theme to HTML element and update state
    const applyTheme = (newTheme) => {
        console.log('Applying theme:', newTheme);
        
        // Update effective theme
        const effective = getEffectiveTheme();
        setEffectiveTheme(effective);
        
        // Apply data-theme to HTML element
        document.documentElement.setAttribute('data-theme', newTheme);
        
        // Apply effective-theme attribute for CSS
        if (newTheme === 'auto') {
            document.documentElement.setAttribute('data-effective-theme', effective);
        } else {
            document.documentElement.removeAttribute('data-effective-theme');
        }
        
        // Save to localStorage
        localStorage.setItem('theme', newTheme);
        
        // Dispatch custom event so all components can listen
        window.dispatchEvent(new CustomEvent('theme-change', { 
            detail: { theme: newTheme, effectiveTheme: effective }
        }));
    };
    
    // Initialize theme on mount
    useEffect(() => {
        console.log('Initial theme setup:', theme);
        applyTheme(theme);
        
        // Listen for system theme changes
        const mediaQuery = window.matchMedia('(prefers-color-scheme: light)');
        const handleSystemThemeChange = () => {
            console.log('System theme changed, current app theme:', theme);
            if (theme === 'auto') {
                applyTheme('auto'); // Re-apply auto theme when system changes
            }
        };
        
        mediaQuery.addEventListener('change', handleSystemThemeChange);
        return () => mediaQuery.removeEventListener('change', handleSystemThemeChange);
    }, [theme]);
    
    // Toggle/change theme
    const changeTheme = (newTheme) => {
        console.log('Changing theme from', theme, 'to', newTheme);
        if (themes.includes(newTheme)) {
            setTheme(newTheme);
        }
    };
    
    const value = {
        theme,                    // Current theme ('dark', 'light', 'auto')
        effectiveTheme: getEffectiveTheme(), // Actual theme being displayed
        changeTheme,              // Change to specific theme
        themes,                   // Array of available themes
        isDark: getEffectiveTheme() === 'dark',
        isLight: getEffectiveTheme() === 'light',
        isAuto: theme === 'auto'
    };
    
    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
};