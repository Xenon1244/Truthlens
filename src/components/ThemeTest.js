// src/components/ThemeTest.js
import React from 'react';
import { useTheme } from '../context/ThemeContext';

const ThemeTest = () => {
    const { theme, effectiveTheme, isDark, isLight } = useTheme();
    
    return (
        <div style={{
            position: 'fixed',
            bottom: '20px',
            left: '20px',
            padding: '20px',
            background: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: '8px',
            color: 'var(--text-primary)',
            fontSize: '14px',
            zIndex: 9999
        }}>
            <h3>Theme Debug Info</h3>
            <p>Theme: {theme}</p>
            <p>Effective Theme: {effectiveTheme}</p>
            <p>Is Dark: {isDark ? 'Yes' : 'No'}</p>
            <p>Is Light: {isLight ? 'Yes' : 'No'}</p>
            <p>CSS Variables:</p>
            <div style={{ marginLeft: '10px' }}>
                <div>--bg-primary: {getComputedStyle(document.documentElement).getPropertyValue('--bg-primary').trim()}</div>
                <div>--text-primary: {getComputedStyle(document.documentElement).getPropertyValue('--text-primary').trim()}</div>
                <div>--accent-color: {getComputedStyle(document.documentElement).getPropertyValue('--accent-color').trim()}</div>
            </div>
        </div>
    );
};

export default ThemeTest;