import { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [darkMode, setDarkMode] = useState(() => {
  const saved = localStorage.getItem('signovoice-theme');
  return saved ? saved === 'dark' : false; // ← false = clair par défaut
});

  useEffect(() => {
    localStorage.setItem('signovoice-theme', darkMode ? 'dark' : 'light');
    // Appliquer sur le body
    document.body.style.background = darkMode ? '#0D0B1E' : '#EEEEF5';
    document.body.style.color = darkMode ? '#F1F0FF' : '#1A1535';
  }, [darkMode]);

  const toggle = () => setDarkMode(p => !p);

  // Palette de couleurs pour chaque thème
  const theme = {
  dark:        darkMode,
  bg:          darkMode ? '#0D0B1E'               : '#F8F7FF',
  bgCard:      darkMode ? 'rgba(26,21,53,0.95)'   : '#FFFFFF',
  bgSidebar:   darkMode ? '#13102A'               : '#FFFFFF',
  bgHover:     darkMode ? 'rgba(255,255,255,0.06)': '#F0EFFF',
  bgInput:     darkMode ? 'rgba(255,255,255,0.07)': '#F8F7FF',
  bgMsg:       darkMode ? 'rgba(255,255,255,0.08)': '#EEF2FF',
  border:      darkMode ? 'rgba(255,255,255,0.07)': '#E8E6F8',
  text:        darkMode ? '#F1F0FF'               : '#1A1535',
  textMuted:   darkMode ? 'rgba(241,240,255,0.55)': '#4A4565',
  textHint:    darkMode ? 'rgba(241,240,255,0.3)' : '#9590B0',
  inputText:   darkMode ? '#F1F0FF'               : '#1A1535',
  inputBorder: darkMode ? 'rgba(255,255,255,0.1)' : '#E8E6F8',
  accent:      '#4F46E5',
  toggle,
};

  return (
    <ThemeContext.Provider value={theme}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);