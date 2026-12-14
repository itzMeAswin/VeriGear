import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

function applyZoomedFavicon(logoSrc, zoomFactor = 1.38) {
  const favicon = document.getElementById('app-favicon');
  if (!favicon) return;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    const size = 64;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, size, size);

    // Zoom centered within the 64x64 box without exceeding boundaries
    const drawSize = size * zoomFactor;
    const offset = (size - drawSize) / 2;

    ctx.drawImage(img, offset, offset, drawSize, drawSize);
    favicon.href = canvas.toDataURL('image/png');
  };
  img.onerror = () => {
    favicon.href = logoSrc;
  };
  img.src = logoSrc;
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('verigear-theme');
    return saved === 'dark' ? 'dark' : 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('verigear-theme', theme);

    const activeLogo = theme === 'light' ? '/verigear-light.png' : '/verigear-dark.png';
    applyZoomedFavicon(activeLogo, 1.38);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
} 