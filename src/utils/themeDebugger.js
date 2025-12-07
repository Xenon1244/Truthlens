// src/utils/themeDebugger.js
export const logThemeInfo = () => {
    console.log('=== THEME DEBUG INFO ===');
    console.log('HTML data-theme attribute:', document.documentElement.getAttribute('data-theme'));
    console.log('HTML data-effective-theme attribute:', document.documentElement.getAttribute('data-effective-theme'));
    console.log('CSS Variables:');
    console.log('--bg-primary:', getComputedStyle(document.documentElement).getPropertyValue('--bg-primary').trim());
    console.log('--text-primary:', getComputedStyle(document.documentElement).getPropertyValue('--text-primary').trim());
    console.log('--accent-color:', getComputedStyle(document.documentElement).getPropertyValue('--accent-color').trim());
    console.log('LocalStorage theme:', localStorage.getItem('theme'));
    console.log('========================');
};

// Call this in your components to debug
export const setupThemeDebugger = () => {
    // Log on theme changes
    window.addEventListener('theme-change', (e) => {
        console.log('Theme changed event:', e.detail);
        logThemeInfo();
    });
    
    // Log on app start
    setTimeout(() => {
        console.log('Initial theme state:');
        logThemeInfo();
    }, 1000);
};