const THEMES = {
  classic: {
    id: 'classic',
    name: { 'pt-br': 'Miku Clássica', en: 'Classic Miku' },
    description: { 'pt-br': 'A Miku original com turquesa icônica', en: 'The original Miku with iconic turquoise' },
    colors: {
      primary: '#39C5BB',
      secondary: '#E83F6F',
      accent: '#FFFFFF',
      background: '#0A1628',
      backgroundGradient: 'linear-gradient(135deg, #0A1628 0%, #1A2940 50%, #0D2137 100%)',
      surface: 'rgba(57, 197, 187, 0.08)',
      surfaceHover: 'rgba(57, 197, 187, 0.15)',
      text: '#FFFFFF',
      textSecondary: 'rgba(255, 255, 255, 0.7)',
      textMuted: 'rgba(255, 255, 255, 0.4)',
      border: 'rgba(57, 197, 187, 0.2)',
      borderHover: 'rgba(57, 197, 187, 0.4)',
      shadow: 'rgba(57, 197, 187, 0.3)',
      shadowGlow: '0 0 20px rgba(57, 197, 187, 0.3), 0 0 40px rgba(57, 197, 187, 0.1)',
      cardBg: 'rgba(10, 22, 40, 0.8)',
      inputBg: 'rgba(57, 197, 187, 0.05)',
      scrollbar: '#39C5BB',
      scrollbarTrack: 'rgba(57, 197, 187, 0.1)'
    },
    fonts: {
      heading: "'Rajdhani', 'Segoe UI', sans-serif",
      body: "'Quicksand', 'Segoe UI', sans-serif",
      mono: "'Fira Code', monospace"
    },
    borderRadius: '12px',
    particleColor: '#39C5BB',
    faviconAccent: '#39C5BB'
  },

  brazilian: {
    id: 'brazilian',
    name: { 'pt-br': 'Miku Brasileira', en: 'Brazilian Miku' },
    description: { 'pt-br': 'Miku com a estética vibrante do Brasil', en: 'Miku with vibrant Brazilian aesthetics' },
    colors: {
      primary: '#009C3B',
      secondary: '#FFDF00',
      accent: '#002776',
      background: '#001A0A',
      backgroundGradient: 'linear-gradient(135deg, #001A0A 0%, #0A2E14 50%, #001207 100%)',
      surface: 'rgba(0, 156, 59, 0.08)',
      surfaceHover: 'rgba(0, 156, 59, 0.15)',
      text: '#FFFFFF',
      textSecondary: 'rgba(255, 255, 255, 0.7)',
      textMuted: 'rgba(255, 255, 255, 0.4)',
      border: 'rgba(0, 156, 59, 0.2)',
      borderHover: 'rgba(255, 223, 0, 0.4)',
      shadow: 'rgba(0, 156, 59, 0.3)',
      shadowGlow: '0 0 20px rgba(0, 156, 59, 0.3), 0 0 40px rgba(255, 223, 0, 0.1)',
      cardBg: 'rgba(0, 26, 10, 0.8)',
      inputBg: 'rgba(0, 156, 59, 0.05)',
      scrollbar: '#009C3B',
      scrollbarTrack: 'rgba(0, 156, 59, 0.1)'
    },
    fonts: {
      heading: "'Rajdhani', 'Segoe UI', sans-serif",
      body: "'Quicksand', 'Segoe UI', sans-serif",
      mono: "'Fira Code', monospace"
    },
    borderRadius: '12px',
    particleColor: '#FFDF00',
    faviconAccent: '#009C3B'
  },

  vampire: {
    id: 'vampire',
    name: { 'pt-br': 'Miku Vampira', en: 'Vampire Miku' },
    description: { 'pt-br': 'Inspirada na música Vampire da Hatsune Miku', en: 'Inspired by Hatsune Miku\'s Vampire song' },
    colors: {
      primary: '#8B0000',
      secondary: '#C0C0C0',
      accent: '#FF1744',
      background: '#0D0000',
      backgroundGradient: 'linear-gradient(135deg, #0D0000 0%, #1A0505 50%, #120000 100%)',
      surface: 'rgba(139, 0, 0, 0.1)',
      surfaceHover: 'rgba(139, 0, 0, 0.2)',
      text: '#FFFFFF',
      textSecondary: 'rgba(255, 255, 255, 0.7)',
      textMuted: 'rgba(255, 255, 255, 0.4)',
      border: 'rgba(139, 0, 0, 0.3)',
      borderHover: 'rgba(255, 23, 68, 0.5)',
      shadow: 'rgba(139, 0, 0, 0.4)',
      shadowGlow: '0 0 20px rgba(139, 0, 0, 0.4), 0 0 40px rgba(255, 23, 68, 0.15)',
      cardBg: 'rgba(13, 0, 0, 0.85)',
      inputBg: 'rgba(139, 0, 0, 0.05)',
      scrollbar: '#8B0000',
      scrollbarTrack: 'rgba(139, 0, 0, 0.1)'
    },
    fonts: {
      heading: "'Cinzel', 'Rajdhani', serif",
      body: "'Quicksand', 'Segoe UI', sans-serif",
      mono: "'Fira Code', monospace"
    },
    borderRadius: '8px',
    particleColor: '#FF1744',
    faviconAccent: '#8B0000'
  },

  teto: {
    id: 'teto',
    name: { 'pt-br': 'Kasane Teto', en: 'Kasane Teto' },
    description: { 'pt-br': 'Fiel à estética original da Teto', en: 'Faithful to Teto\'s original aesthetics' },
    colors: {
      primary: '#E74C3C',
      secondary: '#F39C12',
      accent: '#ECF0F1',
      background: '#1A0A08',
      backgroundGradient: 'linear-gradient(135deg, #1A0A08 0%, #2C1210 50%, #1E0D0A 100%)',
      surface: 'rgba(231, 76, 60, 0.08)',
      surfaceHover: 'rgba(231, 76, 60, 0.15)',
      text: '#FFFFFF',
      textSecondary: 'rgba(255, 255, 255, 0.7)',
      textMuted: 'rgba(255, 255, 255, 0.4)',
      border: 'rgba(231, 76, 60, 0.2)',
      borderHover: 'rgba(243, 156, 18, 0.4)',
      shadow: 'rgba(231, 76, 60, 0.3)',
      shadowGlow: '0 0 20px rgba(231, 76, 60, 0.3), 0 0 40px rgba(243, 156, 18, 0.1)',
      cardBg: 'rgba(26, 10, 8, 0.8)',
      inputBg: 'rgba(231, 76, 60, 0.05)',
      scrollbar: '#E74C3C',
      scrollbarTrack: 'rgba(231, 76, 60, 0.1)'
    },
    fonts: {
      heading: "'Rajdhani', 'Segoe UI', sans-serif",
      body: "'Quicksand', 'Segoe UI', sans-serif",
      mono: "'Fira Code', monospace"
    },
    borderRadius: '12px',
    particleColor: '#F39C12',
    faviconAccent: '#E74C3C'
  }
};

function getTheme(themeId) {
  return THEMES[themeId] || THEMES.classic;
}

function getAllThemes() {
  return THEMES;
}

function applyThemeToElement(element, theme) {
  const root = element;
  Object.entries(theme.colors).forEach(([key, value]) => {
    root.style.setProperty(`--mikufy-${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`, value);
  });
  root.style.setProperty('--mikufy-font-heading', theme.fonts.heading);
  root.style.setProperty('--mikufy-font-body', theme.fonts.body);
  root.style.setProperty('--mikufy-font-mono', theme.fonts.mono);
  root.style.setProperty('--mikufy-border-radius', theme.borderRadius);
  root.style.setProperty('--mikufy-particle-color', theme.particleColor);
}

function generateThemeCSS(theme) {
  const vars = Object.entries(theme.colors)
    .map(([key, value]) => `  --mikufy-${key.replace(/([A-Z])/g, '-$1').toLowerCase()}: ${value};`)
    .join('\n');
  return `:root {\n${vars}\n  --mikufy-font-heading: ${theme.fonts.heading};\n  --mikufy-font-body: ${theme.fonts.body};\n  --mikufy-font-mono: ${theme.fonts.mono};\n  --mikufy-border-radius: ${theme.borderRadius};\n  --mikufy-particle-color: ${theme.particleColor};\n}`;
}
