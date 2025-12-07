import React, { useState } from 'react';
import { useTheme } from '../context/ThemeContext';

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  const themeOptions = [
    { id: 'light', label: 'Light Mode' },
    { id: 'dark', label: 'Dark Mode' },
    { id: 'auto', label: 'Auto Mode' }
  ];

  const currentTheme = themeOptions.find(t => t.id === theme);

  return (
    <div className="theme-toggle" style={{
      position: 'fixed',
      top: '20px',
      right: '20px',
      zIndex: 1001
    }}>
      <button 
        className="theme-toggle-button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Theme settings"
        style={{
          background: 'var(--bg-card)',
          color: 'var(--text-primary)',
          border: '1px solid var(--border-color)',
          borderRadius: '24px',
          padding: '10px 20px',
          cursor: 'pointer',
          fontSize: '14px',
          fontWeight: 500,
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)',
          fontFamily: '-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif',
          transition: 'all 0.3s ease',
          whiteSpace: 'nowrap'
        }}
      >
        {currentTheme?.label}
      </button>
      
      {isOpen && (
        <div style={{
          position: 'absolute',
          top: 'calc(100% + 10px)',
          right: 0,
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-color)',
          borderRadius: '8px',
          padding: '8px 0',
          minWidth: '140px',
          zIndex: 1002,
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.5)'
        }}>
          {themeOptions.map((themeOption) => (
            <button
              key={themeOption.id}
              onClick={() => {
                toggleTheme(themeOption.id); // Pass the theme ID here!
                setIsOpen(false);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '100%',
                padding: '10px 16px',
                background: 'none',
                border: 'none',
                color: theme === themeOption.id ? '#ffcc00' : 'var(--text-primary)',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                fontSize: '14px',
                fontWeight: theme === themeOption.id ? 600 : 500,
                borderBottom: '1px solid var(--border-color)'
              }}
            >
              {themeOption.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ThemeToggle;