/* ============================================================
   Mikufy Popup - Main JavaScript
   ============================================================ */

(function () {
  'use strict';

  let currentThemeId = 'classic';
  let currentSettings = {};
  let clockTimer = null;

  const THEME_NAMES = {
    classic: 'Clássica',
    brazilian: 'Brasileira',
    vampire: 'Vampira',
    teto: 'Teto'
  };

  const THEME_COLORS = {
    classic: '#39C5BB',
    brazilian: '#009C3B',
    vampire: '#8B0000',
    teto: '#E74C3C'
  };

  const POPUP_QUICK_LINKS = [
    { id: 'google', name: 'Google', url: 'https://www.google.com', icon: 'google' },
    { id: 'youtube', name: 'YouTube', url: 'https://www.youtube.com', icon: 'youtube' },
    { id: 'twitter', name: 'Twitter', url: 'https://twitter.com', icon: 'twitter' },
    { id: 'instagram', name: 'Instagram', url: 'https://www.instagram.com', icon: 'instagram' },
    { id: 'discord', name: 'Discord', url: 'https://discord.com', icon: 'discord' },
    { id: 'github', name: 'GitHub', url: 'https://github.com', icon: 'github' }
  ];

  /* --------------------------------------------------------
     Utility: send message to background
     -------------------------------------------------------- */
  function msg(action, data = {}) {
    return browser.runtime.sendMessage({ action, ...data });
  }

  /* --------------------------------------------------------
     Clock
     -------------------------------------------------------- */
  function updateClock() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');

    const timeEl = document.getElementById('clock-time');
    const minEl = document.getElementById('clock-minutes');

    if (timeEl) timeEl.textContent = hours;
    if (minEl) minEl.textContent = minutes;
  }

  /* --------------------------------------------------------
     Theme Application
     -------------------------------------------------------- */
  function applyPopupTheme(themeId) {
    const theme = getTheme(themeId);
    applyThemeToElement(document.documentElement, theme);
    currentThemeId = themeId;
    updateThemeSelectorUI(themeId);
    updateThemeBadge(themeId);
  }

  function updateThemeSelectorUI(activeThemeId) {
    const buttons = document.querySelectorAll('.theme-btn');
    buttons.forEach(btn => {
      const isActive = btn.dataset.theme === activeThemeId;
      btn.classList.toggle('active', isActive);
    });
  }

  function updateThemeBadge(themeId) {
    const dot = document.getElementById('theme-dot');
    const name = document.getElementById('theme-name');
    if (dot) {
      dot.style.background = THEME_COLORS[themeId] || THEME_COLORS.classic;
      dot.style.boxShadow = `0 0 6px ${THEME_COLORS[themeId] || THEME_COLORS.classic}`;
    }
    if (name) {
      name.textContent = THEME_NAMES[themeId] || 'Clássica';
    }
  }

  /* --------------------------------------------------------
     Theme Switcher
     -------------------------------------------------------- */
  const AVAILABLE_THEMES = ['classic'];

  function initThemeSwitcher() {
    const selector = document.getElementById('theme-selector');
    if (!selector) return;

    selector.addEventListener('click', async (e) => {
      const btn = e.target.closest('.theme-btn');
      if (!btn) return;

      const themeId = btn.dataset.theme;
      if (!themeId || !AVAILABLE_THEMES.includes(themeId) || themeId === currentThemeId) return;

      applyPopupTheme(themeId);

      btn.classList.add('theme-flash');
      setTimeout(() => btn.classList.remove('theme-flash'), 400);

      await msg('changeTheme', { themeId, notify: false });
    });
  }

  /* --------------------------------------------------------
     Toggle Switches
     -------------------------------------------------------- */
  function initToggles() {
    const toggleInputs = document.querySelectorAll('.toggle-input');

    toggleInputs.forEach(input => {
      input.addEventListener('change', async () => {
        const settingKey = input.dataset.setting;
        if (!settingKey) return;

        const value = input.checked;
        currentSettings[settingKey] = value;

        await msg('updateSettings', { settings: { [settingKey]: value } });
      });
    });
  }

  function applySettingsToToggles(settings) {
    const toggleMap = {
      enableFavicons: 'toggle-favicons',
      enableColorTheme: 'toggle-colors',
      enableNotifications: 'toggle-notifications',
      animationsEnabled: 'toggle-animations'
    };

    Object.entries(toggleMap).forEach(([key, elId]) => {
      const el = document.getElementById(elId);
      if (el && settings[key] !== undefined) {
        el.checked = !!settings[key];
      }
    });
  }

  /* --------------------------------------------------------
     Quick Links
     -------------------------------------------------------- */
  function renderQuickLinks() {
    const row = document.getElementById('quick-links-row');
    if (!row) return;

    row.innerHTML = '';

    POPUP_QUICK_LINKS.forEach(link => {
      const a = document.createElement('a');
      a.className = 'quick-link';
      a.href = link.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.title = link.name;

      const iconDiv = document.createElement('div');
      iconDiv.className = 'quick-link-icon';

      const svgPath = browser.runtime.getURL(`src/icons/svg/${link.icon}.svg`);
      const img = new Image();
      img.src = svgPath;
      img.alt = link.name;
      img.onerror = () => {
        img.remove();
        const letter = document.createElement('span');
        letter.className = 'icon-letter';
        letter.textContent = link.name.charAt(0);
        iconDiv.appendChild(letter);
      };
      img.width = 18;
      img.height = 18;
      iconDiv.appendChild(img);

      const nameSpan = document.createElement('span');
      nameSpan.className = 'quick-link-name';
      nameSpan.textContent = link.name;

      a.appendChild(iconDiv);
      a.appendChild(nameSpan);
      row.appendChild(a);
    });
  }

  /* --------------------------------------------------------
     Footer Links
     -------------------------------------------------------- */
  function initFooterLinks() {
    const settingsLink = document.getElementById('settings-link');
    if (settingsLink) {
      settingsLink.addEventListener('click', (e) => {
        e.preventDefault();
        browser.runtime.openOptionsPage();
      });
    }

    const githubLink = document.getElementById('github-link');
    if (githubLink) {
      githubLink.addEventListener('click', (e) => {
        e.preventDefault();
        browser.tabs.create({ url: githubLink.href });
      });
    }
  }

  /* --------------------------------------------------------
     Version Display
     -------------------------------------------------------- */
  function loadVersion() {
    const el = document.getElementById('version-display');
    if (el) {
      const manifest = browser.runtime.getManifest();
      if (manifest && manifest.version) {
        el.textContent = `v${manifest.version}`;
      }
    }
  }

  /* --------------------------------------------------------
     Real-time Storage Listener
     -------------------------------------------------------- */
  function listenForUpdates() {
    browser.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local') return;

      if (changes[STORAGE_KEYS.ACTIVE_THEME]) {
        const newTheme = changes[STORAGE_KEYS.ACTIVE_THEME].newValue;
        if (newTheme && newTheme !== currentThemeId) {
          applyPopupTheme(newTheme);
        }
      }

      if (changes[STORAGE_KEYS.SETTINGS]) {
        const newSettings = changes[STORAGE_KEYS.SETTINGS].newValue;
        if (newSettings) {
          currentSettings = { ...currentSettings, ...newSettings };
          applySettingsToToggles(currentSettings);
        }
      }
    });
  }

  /* --------------------------------------------------------
     Initialization
     -------------------------------------------------------- */
  async function init() {
    loadVersion();

    updateClock();
    clockTimer = setInterval(updateClock, 1000);

    const [themeId, settings] = await Promise.all([
      msg('getTheme'),
      msg('getSettings')
    ]);

    currentThemeId = (themeId && themeId.theme) || 'classic';
    currentSettings = (settings && settings.settings) || {};

    applyPopupTheme(currentThemeId);
    applySettingsToToggles(currentSettings);

    renderQuickLinks();

    initThemeSwitcher();
    initToggles();
    initFooterLinks();
    listenForUpdates();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
