/* Mikufy Content Injector - Applies theme CSS variables and site-specific styles */
(() => {
  'use strict';

  const HOSTNAME_SITE_MAP = {
    'google.com': 'google', 'www.google.com': 'google',
    'youtube.com': 'youtube', 'www.youtube.com': 'youtube',
    'twitter.com': 'twitter', 'www.twitter.com': 'twitter',
    'x.com': 'twitter', 'www.x.com': 'twitter',
    'instagram.com': 'instagram', 'www.instagram.com': 'instagram',
    'discord.com': 'discord', 'discord.app': 'discord',
    'github.com': 'github', 'www.github.com': 'github',
    'reddit.com': 'reddit', 'www.reddit.com': 'reddit',
    'tiktok.com': 'tiktok', 'www.tiktok.com': 'tiktok',
    'twitch.tv': 'twitch', 'www.twitch.tv': 'twitch',
    'open.spotify.com': 'spotify',
    'wikipedia.org': 'wikipedia', 'www.wikipedia.org': 'wikipedia',
    'whatsapp.com': 'whatsapp', 'web.whatsapp.com': 'whatsapp',
    'linkedin.com': 'linkedin', 'www.linkedin.com': 'linkedin',
    'chatgpt.com': 'chatgpt', 'chat.openai.com': 'chatgpt'
  };

  const STYLE_ID = 'mikufy-theme-style';
  const CSS_VAR_ID = 'mikufy-css-vars';

  let currentSite = null;
  let activeThemeId = 'classic';
  let enabled = true;
  let siteCSSEnabled = true;

  const THEMES = {
    classic: {
      colors: {
        primary: '#39C5BB', secondary: '#E83F6F', accent: '#FFFFFF',
        background: '#0A1628', surface: 'rgba(57, 197, 187, 0.08)',
        surfaceHover: 'rgba(57, 197, 187, 0.15)', text: '#FFFFFF',
        textSecondary: 'rgba(255, 255, 255, 0.7)', textMuted: 'rgba(255, 255, 255, 0.4)',
        border: 'rgba(57, 197, 187, 0.2)', borderHover: 'rgba(57, 197, 187, 0.4)',
        shadow: 'rgba(57, 197, 187, 0.3)', cardBg: 'rgba(10, 22, 40, 0.8)',
        inputBg: 'rgba(57, 197, 187, 0.05)', scrollbar: '#39C5BB',
        scrollbarTrack: 'rgba(57, 197, 187, 0.1)'
      },
      fonts: { heading: "'Rajdhani', sans-serif", body: "'Quicksand', sans-serif", mono: "'Fira Code', monospace" },
      borderRadius: '12px', particleColor: '#39C5BB', faviconAccent: '#39C5BB'
    },
    brazilian: {
      colors: {
        primary: '#009C3B', secondary: '#FFDF00', accent: '#002776',
        background: '#001A0A', surface: 'rgba(0, 156, 59, 0.08)',
        surfaceHover: 'rgba(0, 156, 59, 0.15)', text: '#FFFFFF',
        textSecondary: 'rgba(255, 255, 255, 0.7)', textMuted: 'rgba(255, 255, 255, 0.4)',
        border: 'rgba(0, 156, 59, 0.2)', borderHover: 'rgba(255, 223, 0, 0.4)',
        shadow: 'rgba(0, 156, 59, 0.3)', cardBg: 'rgba(0, 26, 10, 0.8)',
        inputBg: 'rgba(0, 156, 59, 0.05)', scrollbar: '#009C3B',
        scrollbarTrack: 'rgba(0, 156, 59, 0.1)'
      },
      fonts: { heading: "'Rajdhani', sans-serif", body: "'Quicksand', sans-serif", mono: "'Fira Code', monospace" },
      borderRadius: '12px', particleColor: '#FFDF00', faviconAccent: '#009C3B'
    },
    vampire: {
      colors: {
        primary: '#8B0000', secondary: '#C0C0C0', accent: '#FF1744',
        background: '#0D0000', surface: 'rgba(139, 0, 0, 0.1)',
        surfaceHover: 'rgba(139, 0, 0, 0.2)', text: '#FFFFFF',
        textSecondary: 'rgba(255, 255, 255, 0.7)', textMuted: 'rgba(255, 255, 255, 0.4)',
        border: 'rgba(139, 0, 0, 0.3)', borderHover: 'rgba(255, 23, 68, 0.5)',
        shadow: 'rgba(139, 0, 0, 0.4)', cardBg: 'rgba(13, 0, 0, 0.85)',
        inputBg: 'rgba(139, 0, 0, 0.05)', scrollbar: '#8B0000',
        scrollbarTrack: 'rgba(139, 0, 0, 0.1)'
      },
      fonts: { heading: "'Cinzel', serif", body: "'Quicksand', sans-serif", mono: "'Fira Code', monospace" },
      borderRadius: '8px', particleColor: '#FF1744', faviconAccent: '#8B0000'
    },
    teto: {
      colors: {
        primary: '#E74C3C', secondary: '#F39C12', accent: '#ECF0F1',
        background: '#1A0A08', surface: 'rgba(231, 76, 60, 0.08)',
        surfaceHover: 'rgba(231, 76, 60, 0.15)', text: '#FFFFFF',
        textSecondary: 'rgba(255, 255, 255, 0.7)', textMuted: 'rgba(255, 255, 255, 0.4)',
        border: 'rgba(231, 76, 60, 0.2)', borderHover: 'rgba(243, 156, 18, 0.4)',
        shadow: 'rgba(231, 76, 60, 0.3)', cardBg: 'rgba(26, 10, 8, 0.8)',
        inputBg: 'rgba(231, 76, 60, 0.05)', scrollbar: '#E74C3C',
        scrollbarTrack: 'rgba(231, 76, 60, 0.1)'
      },
      fonts: { heading: "'Rajdhani', sans-serif", body: "'Quicksand', sans-serif", mono: "'Fira Code', monospace" },
      borderRadius: '12px', particleColor: '#F39C12', faviconAccent: '#E74C3C'
    }
  };

  function getThemeDef(themeId) {
    return THEMES[themeId] || THEMES.classic;
  }

  function detectSite() {
    const hostname = window.location.hostname;
    return HOSTNAME_SITE_MAP[hostname] || null;
  }

  function generateCSSVars(theme) {
    const lines = Object.entries(theme.colors).map(([key, value]) => {
      const prop = key.replace(/([A-Z])/g, '-$1').toLowerCase();
      return `  --mikufy-${prop}: ${value};`;
    });
    lines.push(`  --mikufy-font-heading: ${theme.fonts.heading};`);
    lines.push(`  --mikufy-font-body: ${theme.fonts.body};`);
    lines.push(`  --mikufy-font-mono: ${theme.fonts.mono};`);
    lines.push(`  --mikufy-border-radius: ${theme.borderRadius};`);
    lines.push(`  --mikufy-particle-color: ${theme.particleColor};`);
    return `:root {\n${lines.join('\n')}\n}`;
  }

  function injectStyle(id, css) {
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement('style');
      el.id = id;
      (document.head || document.documentElement).appendChild(el);
    }
    el.textContent = css;
  }

  function removeStyle(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
  }

  function applyThemeVars() {
    if (!enabled) {
      removeStyle(CSS_VAR_ID);
      return;
    }
    const theme = getThemeDef(activeThemeId);
    injectStyle(CSS_VAR_ID, generateCSSVars(theme));
  }

  function loadSiteCSS(site) {
    if (!enabled || !site || !siteCSSEnabled) {
      removeStyle(STYLE_ID);
      return;
    }

    const url = browser.runtime.getURL(`src/content/sites/${site}.css`);

    fetch(url)
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.text();
      })
      .then(css => {
        if (css && enabled) {
          injectStyle(STYLE_ID, css);
          if (site === 'google') {
            injectGoogleLogo();
          }
        }
      })
      .catch(() => {});
  }

  function injectGoogleLogo() {
    if (document.getElementById('mikufy-google-logo')) return;

    const logoUrl = browser.runtime.getURL('src/icons/png/mikugoogle.png');

    const logoSelectors = [
      '#hplogo',
      'div.nDcEnd',
      'div#logo',
      'div[data-ovrflw] img[alt="Google"]',
      'img[alt="Google"]',
      'img[data-src*="googlelogo"]',
      'div#rlogo img',
      'header#gb img[alt="Google"]'
    ];

    for (const selector of logoSelectors) {
      const el = document.querySelector(selector);
      if (el) {
        if (el.tagName === 'IMG') {
          el.style.display = 'none';
          const parent = el.parentElement;
          if (parent) {
            const img = document.createElement('img');
            img.src = logoUrl;
            img.alt = 'Google';
            img.id = 'mikufy-google-logo';
            img.className = el.closest('#rlogo') ? 'mikufy-google-logo-small' : 'mikufy-google-logo';
            parent.insertBefore(img, el);
          }
        } else {
          el.innerHTML = '';
          const img = document.createElement('img');
          img.src = logoUrl;
          img.alt = 'Google';
          img.id = 'mikufy-google-logo';
          img.className = 'mikufy-google-logo';
          el.appendChild(img);
        }
        return;
      }
    }

    const googleObserver = new MutationObserver((mutations, obs) => {
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (node.nodeType !== 1) continue;
          for (const selector of logoSelectors) {
            const el = node.matches && node.matches(selector) ? node : (node.querySelector && node.querySelector(selector));
            if (el) {
              if (el.tagName === 'IMG') {
                el.style.display = 'none';
                const parent = el.parentElement;
                if (parent) {
                  const img = document.createElement('img');
                  img.src = logoUrl;
                  img.alt = 'Google';
                  img.id = 'mikufy-google-logo';
                  img.className = 'mikufy-google-logo';
                  parent.insertBefore(img, el);
                }
              } else {
                el.innerHTML = '';
                const img = document.createElement('img');
                img.src = logoUrl;
                img.alt = 'Google';
                img.id = 'mikufy-google-logo';
                img.className = 'mikufy-google-logo';
                el.appendChild(img);
              }
              obs.disconnect();
              return;
            }
          }
        }
      }
    });

    googleObserver.observe(document.documentElement, { childList: true, subtree: true });
    setTimeout(() => googleObserver.disconnect(), 10000);
  }

  async function loadState() {
    try {
      const result = await browser.storage.local.get([
        'mikufy_active_theme',
        'mikufy_settings'
      ]);
      activeThemeId = result['mikufy_active_theme'] || 'classic';
      const settings = result['mikufy_settings'] || {};
      enabled = settings.enableColorTheme !== false;
      siteCSSEnabled = settings.enableColorTheme !== false;
    } catch (e) {
      activeThemeId = 'classic';
      enabled = true;
    }
  }

  function applyAll() {
    currentSite = detectSite();
    applyThemeVars();
    loadSiteCSS(currentSite);
  }

  browser.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;

    if (changes['mikufy_active_theme']) {
      activeThemeId = changes['mikufy_active_theme'].newValue || 'classic';
      applyThemeVars();
      loadSiteCSS(currentSite);
    }

    if (changes['mikufy_settings']) {
      const settings = changes['mikufy_settings'].newValue || {};
      const wasEnabled = enabled;
      enabled = settings.enableColorTheme !== false;
      siteCSSEnabled = settings.enableColorTheme !== false;
      if (wasEnabled !== enabled) {
        applyAll();
      }
    }
  });

  loadState().then(applyAll);
})();
