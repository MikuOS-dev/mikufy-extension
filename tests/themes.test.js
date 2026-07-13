const path = require('path');
const fs = require('fs');

eval(fs.readFileSync(path.resolve(__dirname, '../src/themes/base.js'), 'utf-8'));
eval(fs.readFileSync(path.resolve(__dirname, '../src/themes/themes.js'), 'utf-8'));

beforeEach(() => {
  jest.clearAllMocks();
});

describe('getTheme', () => {
  test("getTheme('classic') returns classic theme object", () => {
    const theme = getTheme('classic');
    expect(theme).toBeDefined();
    expect(theme.id).toBe('classic');
    expect(theme.name).toHaveProperty('pt-br');
    expect(theme.name).toHaveProperty('en');
    expect(theme.colors).toBeDefined();
    expect(theme.fonts).toBeDefined();
  });

  test("getTheme('invalid') returns classic theme as fallback", () => {
    const theme = getTheme('nonexistent_theme');
    expect(theme.id).toBe('classic');
  });

  test("getTheme('brazilian') returns brazilian theme", () => {
    const theme = getTheme('brazilian');
    expect(theme.id).toBe('brazilian');
  });

  test("getTheme('vampire') returns vampire theme", () => {
    const theme = getTheme('vampire');
    expect(theme.id).toBe('vampire');
  });

  test("getTheme('teto') returns teto theme", () => {
    const theme = getTheme('teto');
    expect(theme.id).toBe('teto');
  });
});

describe('getAllThemes', () => {
  test('returns all 4 themes', () => {
    const themes = getAllThemes();
    expect(Object.keys(themes)).toHaveLength(4);
    expect(themes).toHaveProperty('classic');
    expect(themes).toHaveProperty('brazilian');
    expect(themes).toHaveProperty('vampire');
    expect(themes).toHaveProperty('teto');
  });

  test('each theme has required properties', () => {
    const themes = getAllThemes();
    Object.values(themes).forEach(theme => {
      expect(theme).toHaveProperty('id');
      expect(theme).toHaveProperty('name');
      expect(theme).toHaveProperty('colors');
      expect(theme).toHaveProperty('fonts');
      expect(typeof theme.colors).toBe('object');
      expect(typeof theme.fonts).toBe('object');
    });
  });
});

describe('applyThemeToElement', () => {
  test('sets CSS variables on element', () => {
    const mockElement = { style: { setProperty: jest.fn() } };
    const theme = getTheme('classic');
    applyThemeToElement(mockElement, theme);
    expect(mockElement.style.setProperty).toHaveBeenCalled();
  });

  test('sets color variables with kebab-case names', () => {
    const mockElement = { style: { setProperty: jest.fn() } };
    const theme = getTheme('classic');
    applyThemeToElement(mockElement, theme);
    expect(mockElement.style.setProperty).toHaveBeenCalledWith('--mikufy-primary', '#39C5BB');
    expect(mockElement.style.setProperty).toHaveBeenCalledWith('--mikufy-secondary', '#E83F6F');
  });

  test('converts camelCase keys to kebab-case', () => {
    const mockElement = { style: { setProperty: jest.fn() } };
    const theme = getTheme('classic');
    applyThemeToElement(mockElement, theme);
    expect(mockElement.style.setProperty).toHaveBeenCalledWith('--mikufy-background-gradient', expect.any(String));
    expect(mockElement.style.setProperty).toHaveBeenCalledWith('--mikufy-text-secondary', expect.any(String));
    expect(mockElement.style.setProperty).toHaveBeenCalledWith('--mikufy-card-bg', expect.any(String));
  });

  test('sets font and layout variables', () => {
    const mockElement = { style: { setProperty: jest.fn() } };
    const theme = getTheme('classic');
    applyThemeToElement(mockElement, theme);
    expect(mockElement.style.setProperty).toHaveBeenCalledWith('--mikufy-font-heading', theme.fonts.heading);
    expect(mockElement.style.setProperty).toHaveBeenCalledWith('--mikufy-font-body', theme.fonts.body);
    expect(mockElement.style.setProperty).toHaveBeenCalledWith('--mikufy-font-mono', theme.fonts.mono);
    expect(mockElement.style.setProperty).toHaveBeenCalledWith('--mikufy-border-radius', theme.borderRadius);
    expect(mockElement.style.setProperty).toHaveBeenCalledWith('--mikufy-particle-color', theme.particleColor);
  });
});

describe('generateThemeCSS', () => {
  test('returns valid CSS string', () => {
    const css = generateThemeCSS(getTheme('classic'));
    expect(css).toMatch(/^:root \{[\s\S]*\}$/);
  });

  test('contains all color variables', () => {
    const css = generateThemeCSS(getTheme('classic'));
    expect(css).toContain('--mikufy-primary');
    expect(css).toContain('--mikufy-secondary');
    expect(css).toContain('--mikufy-accent');
    expect(css).toContain('--mikufy-background');
    expect(css).toContain('--mikufy-text');
    expect(css).toContain('--mikufy-border');
    expect(css).toContain('--mikufy-shadow');
  });

  test('contains font variables', () => {
    const css = generateThemeCSS(getTheme('classic'));
    expect(css).toContain('--mikufy-font-heading');
    expect(css).toContain('--mikufy-font-body');
    expect(css).toContain('--mikufy-font-mono');
  });

  test('contains layout variables', () => {
    const css = generateThemeCSS(getTheme('vampire'));
    expect(css).toContain('--mikufy-border-radius');
    expect(css).toContain('--mikufy-particle-color');
  });
});

describe('getThemeDefinition', () => {
  test('returns correct theme for classic', () => {
    const def = getThemeDefinition('classic');
    expect(def.name['pt-br']).toBe('Miku Clássica');
    expect(def.primary).toBe('#39C5BB');
  });

  test('returns classic as fallback for invalid id', () => {
    const def = getThemeDefinition('nonexistent');
    expect(def.name['pt-br']).toBe('Miku Clássica');
  });

  test('returns correct theme for brazilian', () => {
    const def = getThemeDefinition('brazilian');
    expect(def.primary).toBe('#009C3B');
  });

  test('returns correct theme for vampire', () => {
    const def = getThemeDefinition('vampire');
    expect(def.primary).toBe('#8B0000');
  });

  test('returns correct theme for teto', () => {
    const def = getThemeDefinition('teto');
    expect(def.primary).toBe('#E74C3C');
  });
});

describe('getThemeName', () => {
  test('returns pt-br name by default', () => {
    expect(getThemeName('classic')).toBe('Miku Clássica');
  });

  test('returns en name when lang is en', () => {
    expect(getThemeName('classic', 'en')).toBe('Classic Miku');
  });

  test('returns correct name for each theme', () => {
    expect(getThemeName('brazilian', 'pt-br')).toBe('Miku Brasileira');
    expect(getThemeName('vampire', 'pt-br')).toBe('Miku Vampira');
    expect(getThemeName('teto', 'pt-br')).toBe('Kasane Teto');
  });

  test('returns pt-br fallback for unknown language', () => {
    expect(getThemeName('classic', 'fr')).toBe('Miku Clássica');
  });
});

describe('getAllThemeIds', () => {
  test('returns all 4 theme IDs', () => {
    const ids = getAllThemeIds();
    expect(ids).toEqual(['classic', 'brazilian', 'vampire', 'teto']);
    expect(ids).toHaveLength(4);
  });
});

describe('theme colors verification', () => {
  test('classic theme colors match expected values', () => {
    const theme = getTheme('classic');
    expect(theme.colors.primary).toBe('#39C5BB');
    expect(theme.colors.secondary).toBe('#E83F6F');
    expect(theme.colors.accent).toBe('#FFFFFF');
    expect(theme.colors.background).toBe('#0A1628');
    expect(theme.faviconAccent).toBe('#39C5BB');
  });

  test('brazilian theme colors are correct', () => {
    const theme = getTheme('brazilian');
    expect(theme.colors.primary).toBe('#009C3B');
    expect(theme.colors.secondary).toBe('#FFDF00');
    expect(theme.colors.accent).toBe('#002776');
    expect(theme.colors.background).toBe('#001A0A');
    expect(theme.faviconAccent).toBe('#009C3B');
  });

  test('vampire theme colors are correct', () => {
    const theme = getTheme('vampire');
    expect(theme.colors.primary).toBe('#8B0000');
    expect(theme.colors.secondary).toBe('#C0C0C0');
    expect(theme.colors.accent).toBe('#FF1744');
    expect(theme.colors.background).toBe('#0D0000');
    expect(theme.faviconAccent).toBe('#8B0000');
  });

  test('teto theme colors are correct', () => {
    const theme = getTheme('teto');
    expect(theme.colors.primary).toBe('#E74C3C');
    expect(theme.colors.secondary).toBe('#F39C12');
    expect(theme.colors.accent).toBe('#ECF0F1');
    expect(theme.colors.background).toBe('#1A0A08');
    expect(theme.faviconAccent).toBe('#E74C3C');
  });
});
