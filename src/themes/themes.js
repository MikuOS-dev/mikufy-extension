const THEME_DEFINITIONS = {
  classic: {
    name: { 'pt-br': 'Miku Clássica', en: 'Classic Miku' },
    description: { 'pt-br': 'A Miku original com turquesa icônica', en: 'The original Miku with iconic turquoise' },
    primary: '#39C5BB',
    secondary: '#E83F6F',
    accent: '#FFFFFF',
    faviconAccent: '#39C5BB',
    particleColor: '#39C5BB'
  },
  brazilian: {
    name: { 'pt-br': 'Miku Brasileira', en: 'Brazilian Miku' },
    description: { 'pt-br': 'Miku com a estética vibrante do Brasil', en: 'Miku with vibrant Brazilian aesthetics' },
    primary: '#009C3B',
    secondary: '#FFDF00',
    accent: '#002776',
    faviconAccent: '#009C3B',
    particleColor: '#FFDF00'
  },
  vampire: {
    name: { 'pt-br': 'Miku Vampira', en: 'Vampire Miku' },
    description: { 'pt-br': 'Inspirada na música Vampire', en: 'Inspired by the Vampire song' },
    primary: '#8B0000',
    secondary: '#C0C0C0',
    accent: '#FF1744',
    faviconAccent: '#8B0000',
    particleColor: '#FF1744'
  },
  teto: {
    name: { 'pt-br': 'Kasane Teto', en: 'Kasane Teto' },
    description: { 'pt-br': 'Fiel à estética original da Teto', en: 'Faithful to Teto\'s original aesthetics' },
    primary: '#E74C3C',
    secondary: '#F39C12',
    accent: '#ECF0F1',
    faviconAccent: '#E74C3C',
    particleColor: '#F39C12'
  }
};

function getThemeDefinition(themeId) {
  return THEME_DEFINITIONS[themeId] || THEME_DEFINITIONS.classic;
}

function getThemeName(themeId, lang = 'pt-br') {
  const theme = getThemeDefinition(themeId);
  return theme.name[lang] || theme.name['pt-br'];
}

function getAllThemeIds() {
  return Object.keys(THEME_DEFINITIONS);
}

async function changeTheme(themeId) {
  if (!THEME_DEFINITIONS[themeId]) {
    console.error('[Mikufy] Invalid theme:', themeId);
    return false;
  }
  await setActiveTheme(themeId);
  applyThemeToAllTabs(themeId);
  return true;
}

async function applyThemeToAllTabs(themeId) {
  const theme = getTheme(themeId);
  const css = generateThemeCSS(theme);

  const tabs = await browser.tabs.query({});
  for (const tab of tabs) {
    try {
      await browser.tabs.insertCSS(tab.id, { code: css, runAt: 'document_start' });
    } catch (e) {
      // Ignore tabs where we can't inject
    }
  }
}
