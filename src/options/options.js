/* ============================================================
   Mikufy Options - Main JavaScript
   ============================================================ */

(function () {
  'use strict';

  /* --------------------------------------------------------
     State
     -------------------------------------------------------- */
  let currentThemeId = 'classic';
  let currentSettings = {};
  let currentPlaylist = [];
  let currentLanguage = 'pt-br';
  let customColors = { primary: '#39C5BB', secondary: '#E83F6F', accent: '#FFFFFF' };

  /* --------------------------------------------------------
     Site Definitions
     -------------------------------------------------------- */
  const SITES = [
    { id: 'google', name: 'Google', domain: 'google.com', icon: 'google' },
    { id: 'youtube', name: 'YouTube', domain: 'youtube.com', icon: 'youtube' },
    { id: 'twitter', name: 'Twitter / X', domain: 'twitter.com', icon: 'twitter' },
    { id: 'instagram', name: 'Instagram', domain: 'instagram.com', icon: 'instagram' },
    { id: 'discord', name: 'Discord', domain: 'discord.com', icon: 'discord' },
    { id: 'github', name: 'GitHub', domain: 'github.com', icon: 'github' },
    { id: 'reddit', name: 'Reddit', domain: 'reddit.com', icon: 'reddit' },
    { id: 'tiktok', name: 'TikTok', domain: 'tiktok.com', icon: 'tiktok' },
    { id: 'twitch', name: 'Twitch', domain: 'twitch.tv', icon: 'twitch' },
    { id: 'spotify', name: 'Spotify', domain: 'spotify.com', icon: 'spotify' },
    { id: 'wikipedia', name: 'Wikipedia', domain: 'wikipedia.org', icon: 'wikipedia' },
    { id: 'whatsapp', name: 'WhatsApp', domain: 'web.whatsapp.com', icon: 'whatsapp' },
    { id: 'linkedin', name: 'LinkedIn', domain: 'linkedin.com', icon: 'linkedin' },
    { id: 'chatgpt', name: 'ChatGPT', domain: 'chat.openai.com', icon: 'chatgpt' }
  ];

  const THEME_NAMES = {
    classic: { 'pt-br': 'Miku Clássica', en: 'Classic Miku' },
    brazilian: { 'pt-br': 'Miku Brasileira', en: 'Brazilian Miku' },
    vampire: { 'pt-br': 'Miku Vampira', en: 'Vampire Miku' },
    teto: { 'pt-br': 'Kasane Teto', en: 'Kasane Teto' }
  };

  const UI_STRINGS = {
    'pt-br': {
      geral: 'Geral', aparencia: 'Aparência', temas: 'Temas', sites: 'Sites',
      'nova-aba': 'Nova Aba', musica: 'Música', notificacoes: 'Notificações',
      idioma: 'Idioma', sobre: 'Sobre', saved: 'Configurações salvas!',
      resetConfirm: 'Tem certeza que deseja restaurar todas as configurações para os valores padrão?',
      resetTitle: 'Restaurar configurações',
      resetDone: 'Configurações restauradas!',
      playlistAdd: 'Música adicionada à playlist!',
      playlistRemove: 'Música removida da playlist.',
      invalidUrl: 'Por favor, insira uma URL válida.',
      importSuccess: 'Configurações importadas com sucesso!',
      importError: 'Erro ao importar configurações. Verifique o arquivo.',
      exportDone: 'Configurações exportadas!',
      confirm: 'Confirmar', cancel: 'Cancelar'
    },
    en: {
      geral: 'General', aparencia: 'Appearance', temas: 'Themes', sites: 'Sites',
      'nova-aba': 'New Tab', musica: 'Music', notificacoes: 'Notifications',
      idioma: 'Language', sobre: 'About', saved: 'Settings saved!',
      resetConfirm: 'Are you sure you want to restore all settings to default values?',
      resetTitle: 'Restore settings',
      resetDone: 'Settings restored!',
      playlistAdd: 'Track added to playlist!',
      playlistRemove: 'Track removed from playlist.',
      invalidUrl: 'Please enter a valid URL.',
      importSuccess: 'Settings imported successfully!',
      importError: 'Error importing settings. Please check the file.',
      exportDone: 'Settings exported!',
      confirm: 'Confirm', cancel: 'Cancel'
    }
  };

  /* --------------------------------------------------------
     Utility
     -------------------------------------------------------- */
  function msg(action, data = {}) {
    return browser.runtime.sendMessage({ action, ...data });
  }

  function t(key) {
    const lang = currentLanguage || 'pt-br';
    return (UI_STRINGS[lang] && UI_STRINGS[lang][key]) || UI_STRINGS['pt-br'][key] || key;
  }

  function showToast(message) {
    const toast = document.getElementById('toast');
    const msgEl = document.getElementById('toast-message');
    msgEl.textContent = message;
    toast.classList.add('visible');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toast.classList.remove('visible'), 2500);
  }

  function showConfirm(title, message) {
    return new Promise((resolve) => {
      const overlay = document.getElementById('modal-overlay');
      document.getElementById('modal-title').textContent = title;
      document.getElementById('modal-message').textContent = message;
      document.getElementById('modal-confirm').textContent = t('confirm');
      document.getElementById('modal-cancel').textContent = t('cancel');
      overlay.classList.add('visible');

      const cleanup = (result) => {
        overlay.classList.remove('visible');
        document.getElementById('modal-confirm').removeEventListener('click', onConfirm);
        document.getElementById('modal-cancel').removeEventListener('click', onCancel);
        resolve(result);
      };

      const onConfirm = () => cleanup(true);
      const onCancel = () => cleanup(false);

      document.getElementById('modal-confirm').addEventListener('click', onConfirm);
      document.getElementById('modal-cancel').addEventListener('click', onCancel);
    });
  }

  /* --------------------------------------------------------
     Sidebar Navigation
     -------------------------------------------------------- */
  function initSidebar() {
    const nav = document.getElementById('sidebar-nav');
    const navItems = nav.querySelectorAll('.nav-item');
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const sidebar = document.getElementById('sidebar');

    navItems.forEach(item => {
      item.addEventListener('click', () => {
        const sectionId = item.dataset.section;
        switchSection(sectionId);
        navItems.forEach(n => n.classList.remove('active'));
        item.classList.add('active');
        sidebar.classList.remove('open');
      });
    });

    if (mobileBtn) {
      mobileBtn.addEventListener('click', () => {
        sidebar.classList.toggle('open');
      });
    }

    document.addEventListener('click', (e) => {
      if (sidebar.classList.contains('open') && !sidebar.contains(e.target) && e.target !== mobileBtn && !mobileBtn.contains(e.target)) {
        sidebar.classList.remove('open');
      }
    });
  }

  function switchSection(sectionId) {
    const sections = document.querySelectorAll('.settings-section');
    sections.forEach(s => s.classList.remove('active'));

    const target = document.getElementById('section-' + sectionId);
    if (target) {
      target.classList.add('active');
      document.getElementById('content').scrollTop = 0;

      const topbarTitle = document.getElementById('mobile-topbar-title');
      if (topbarTitle) {
        topbarTitle.textContent = t(sectionId);
      }
    }
  }

  /* --------------------------------------------------------
     Load & Apply Settings
     -------------------------------------------------------- */
  async function loadAllSettings() {
    const [themeId, settings, playlist] = await Promise.all([
      msg('getTheme'),
      msg('getSettings'),
      msg('getMusicPlaylist')
    ]);

    currentThemeId = (themeId && themeId.theme) || 'classic';
    currentSettings = (settings && settings.settings) || {};
    currentPlaylist = (playlist && playlist.playlist) || [];

    currentLanguage = currentSettings.language || 'pt-br';
    customColors.primary = currentSettings.customPrimary || getTheme(currentThemeId).colors.primary;
    customColors.secondary = currentSettings.customSecondary || getTheme(currentThemeId).colors.secondary;
    customColors.accent = currentSettings.customAccent || getTheme(currentThemeId).colors.accent;
  }

  function applySettingsToUI() {
    document.querySelectorAll('.toggle-input[data-setting]').forEach(input => {
      const key = input.dataset.setting;
      if (currentSettings[key] !== undefined) {
        input.checked = !!currentSettings[key];
      }
    });

    const clockFormat = document.getElementById('select-clock-format');
    if (clockFormat && currentSettings.clockFormat) {
      clockFormat.value = currentSettings.clockFormat;
    }

    const animSpeed = document.getElementById('select-anim-speed');
    if (animSpeed && currentSettings.animationSpeed) {
      animSpeed.value = currentSettings.animationSpeed;
    }

    const searchEngine = document.getElementById('select-search-engine');
    if (searchEngine && currentSettings.searchEngine) {
      searchEngine.value = currentSettings.searchEngine;
    }

    const notifFreq = document.getElementById('select-notif-frequency');
    if (notifFreq && currentSettings.notificationFrequency) {
      notifFreq.value = currentSettings.notificationFrequency;
    }

    const volumeSlider = document.getElementById('slider-volume');
    if (volumeSlider) {
      const vol = currentSettings.defaultVolume || 50;
      volumeSlider.value = vol;
      document.getElementById('volume-value').textContent = vol + '%';
    }

    const borderSlider = document.getElementById('slider-border-radius');
    if (borderSlider) {
      const br = currentSettings.borderRadius || 12;
      borderSlider.value = br;
      document.getElementById('border-radius-value').textContent = br + 'px';
    }

    applyThemePreviewUI(currentThemeId);
    applyLanguageUI();
    applyColorPickersUI();
    renderSitesList();
    renderPlaylist();
    applyWidgetToggles();
  }

  function applyWidgetToggles() {
    const widgets = currentSettings.widgets || {};
    document.querySelectorAll('.toggle-input[data-widget]').forEach(input => {
      const key = input.dataset.widget;
      if (widgets[key] !== undefined) {
        input.checked = !!widgets[key];
      }
    });
  }

  /* --------------------------------------------------------
     Toggle Switches
     -------------------------------------------------------- */
  function initToggles() {
    document.querySelectorAll('.toggle-input[data-setting]').forEach(input => {
      input.addEventListener('change', async () => {
        const key = input.dataset.setting;
        const value = input.checked;
        currentSettings[key] = value;
        await msg('updateSettings', { settings: { [key]: value } });
        showToast(t('saved'));
      });
    });

    document.querySelectorAll('.toggle-input[data-widget]').forEach(input => {
      input.addEventListener('change', async () => {
        const key = input.dataset.widget;
        const value = input.checked;
        if (!currentSettings.widgets) currentSettings.widgets = {};
        currentSettings.widgets[key] = value;
        await msg('updateSettings', { settings: { widgets: currentSettings.widgets } });
        showToast(t('saved'));
      });
    });
  }

  /* --------------------------------------------------------
     Select Dropdowns
     -------------------------------------------------------- */
  function initSelects() {
    const selectIds = [
      'select-clock-format',
      'select-anim-speed',
      'select-search-engine',
      'select-notif-frequency'
    ];

    selectIds.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('change', async () => {
        const key = el.dataset.setting;
        currentSettings[key] = el.value;
        await msg('updateSettings', { settings: { [key]: el.value } });
        showToast(t('saved'));
      });
    });
  }

  /* --------------------------------------------------------
     Range Sliders
     -------------------------------------------------------- */
  function initSliders() {
    const borderSlider = document.getElementById('slider-border-radius');
    if (borderSlider) {
      borderSlider.addEventListener('input', () => {
        const val = borderSlider.value;
        document.getElementById('border-radius-value').textContent = val + 'px';
      });
      borderSlider.addEventListener('change', async () => {
        currentSettings.borderRadius = parseInt(borderSlider.value, 10);
        await msg('updateSettings', { settings: { borderRadius: currentSettings.borderRadius } });
        showToast(t('saved'));
      });
    }

    const volumeSlider = document.getElementById('slider-volume');
    if (volumeSlider) {
      volumeSlider.addEventListener('input', () => {
        const val = volumeSlider.value;
        document.getElementById('volume-value').textContent = val + '%';
      });
      volumeSlider.addEventListener('change', async () => {
        currentSettings.defaultVolume = parseInt(volumeSlider.value, 10);
        await msg('updateSettings', { settings: { defaultVolume: currentSettings.defaultVolume } });
        showToast(t('saved'));
      });
    }
  }

  /* --------------------------------------------------------
     Theme Preview (Aparência Section)
     -------------------------------------------------------- */
  function applyThemePreviewUI(activeThemeId) {
    const cards = document.querySelectorAll('.theme-preview-card');
    cards.forEach(card => {
      card.classList.toggle('active', card.dataset.theme === activeThemeId);
    });
  }

  const AVAILABLE_THEMES = ['classic'];

  function initThemePreview() {
    const grid = document.getElementById('theme-preview-grid');
    if (!grid) return;

    grid.addEventListener('click', async (e) => {
      const card = e.target.closest('.theme-preview-card');
      if (!card) return;

      const themeId = card.dataset.theme;
      if (!themeId || !AVAILABLE_THEMES.includes(themeId) || themeId === currentThemeId) return;

      currentThemeId = themeId;
      applyThemePreviewUI(themeId);
      applyThemeToElement(document.documentElement, getTheme(themeId));
      applyColorPickersFromTheme(themeId);

      await msg('changeTheme', { themeId, notify: false });
      showToast(t('saved'));
    });
  }

  /* --------------------------------------------------------
     Color Pickers (Temas Section)
     -------------------------------------------------------- */
  function applyColorPickersUI() {
    document.getElementById('color-primary').value = customColors.primary;
    document.getElementById('color-secondary').value = customColors.secondary;
    document.getElementById('color-accent').value = customColors.accent;
    document.getElementById('hex-primary').textContent = customColors.primary;
    document.getElementById('hex-secondary').textContent = customColors.secondary;
    document.getElementById('hex-accent').textContent = customColors.accent;
    updateCustomPreview();
  }

  function applyColorPickersFromTheme(themeId) {
    const theme = getTheme(themeId);
    customColors.primary = theme.colors.primary;
    customColors.secondary = theme.colors.secondary;
    customColors.accent = theme.colors.accent;
    applyColorPickersUI();
  }

  function updateCustomPreview() {
    const preview = document.getElementById('theme-custom-preview');
    if (!preview) return;
    preview.style.setProperty('--mikufy-primary', customColors.primary);
    preview.style.setProperty('--mikufy-secondary', customColors.secondary);

    const bars = preview.querySelectorAll('.preview-demo-bar');
    if (bars[0]) bars[0].style.background = customColors.primary;
    if (bars[1]) bars[1].style.background = customColors.secondary;

    const btn = preview.querySelector('.preview-demo-btn');
    if (btn) btn.style.background = customColors.primary;
  }

  function initColorPickers() {
    document.querySelectorAll('.color-input').forEach(input => {
      input.addEventListener('input', () => {
        const key = input.dataset.customColor;
        customColors[key] = input.value;
        document.getElementById('hex-' + key).textContent = input.value;
        updateCustomPreview();
      });

      input.addEventListener('change', async () => {
        const key = input.dataset.customColor;
        const settingKey = 'custom' + key.charAt(0).toUpperCase() + key.slice(1);
        currentSettings[settingKey] = customColors[key];
        await msg('updateSettings', { settings: { [settingKey]: customColors[key] } });
        showToast(t('saved'));
      });
    });

    const resetBtn = document.getElementById('btn-reset-colors');
    if (resetBtn) {
      resetBtn.addEventListener('click', async () => {
        applyColorPickersFromTheme(currentThemeId);
        const theme = getTheme(currentThemeId);
        await msg('updateSettings', {
          settings: {
            customPrimary: theme.colors.primary,
            customSecondary: theme.colors.secondary,
            customAccent: theme.colors.accent
          }
        });
        showToast(t('saved'));
      });
    }
  }

  /* --------------------------------------------------------
     Sites List
     -------------------------------------------------------- */
  function renderSitesList() {
    const container = document.getElementById('sites-list');
    if (!container) return;
    container.innerHTML = '';

    const enabledSites = currentSettings.enabledSites || DEFAULT_SETTINGS.enabledSites;

    SITES.forEach(site => {
      const row = document.createElement('label');
      row.className = 'site-row';

      const info = document.createElement('div');
      info.className = 'site-info';

      const favicon = document.createElement('div');
      favicon.className = 'site-favicon';

      const img = new Image();
      img.src = `../icons/svg/${site.icon}.svg`;
      img.alt = site.name;
      img.onerror = () => {
        img.remove();
        const letter = document.createElement('span');
        letter.className = 'site-letter';
        letter.textContent = site.name.charAt(0);
        favicon.appendChild(letter);
      };
      img.width = 16;
      img.height = 16;
      favicon.appendChild(img);

      const nameCol = document.createElement('div');
      const nameSpan = document.createElement('span');
      nameSpan.className = 'site-name';
      nameSpan.textContent = site.name;
      const domainSpan = document.createElement('span');
      domainSpan.className = 'site-domain';
      domainSpan.textContent = site.domain;
      nameCol.appendChild(nameSpan);
      nameCol.appendChild(domainSpan);

      info.appendChild(favicon);
      info.appendChild(nameCol);

      const toggleInput = document.createElement('input');
      toggleInput.type = 'checkbox';
      toggleInput.className = 'toggle-input';
      toggleInput.checked = enabledSites[site.id] !== false;
      toggleInput.dataset.site = site.id;

      const track = document.createElement('span');
      track.className = 'toggle-track';
      const thumb = document.createElement('span');
      thumb.className = 'toggle-thumb';
      track.appendChild(thumb);

      toggleInput.addEventListener('change', async () => {
        if (!currentSettings.enabledSites) {
          currentSettings.enabledSites = { ...DEFAULT_SETTINGS.enabledSites };
        }
        currentSettings.enabledSites[site.id] = toggleInput.checked;
        await msg('updateSettings', { settings: { enabledSites: currentSettings.enabledSites } });
        showToast(t('saved'));
      });

      row.appendChild(info);
      row.appendChild(toggleInput);
      row.appendChild(track);
      container.appendChild(row);
    });
  }

  function initSiteBulkActions() {
    const enableAll = document.getElementById('btn-enable-all-sites');
    const disableAll = document.getElementById('btn-disable-all-sites');

    if (enableAll) {
      enableAll.addEventListener('click', async () => {
        const enabledSites = {};
        SITES.forEach(s => enabledSites[s.id] = true);
        currentSettings.enabledSites = enabledSites;
        await msg('updateSettings', { settings: { enabledSites } });
        renderSitesList();
        showToast(t('saved'));
      });
    }

    if (disableAll) {
      disableAll.addEventListener('click', async () => {
        const enabledSites = {};
        SITES.forEach(s => enabledSites[s.id] = false);
        currentSettings.enabledSites = enabledSites;
        await msg('updateSettings', { settings: { enabledSites } });
        renderSitesList();
        showToast(t('saved'));
      });
    }
  }

  /* --------------------------------------------------------
     Playlist Management
     -------------------------------------------------------- */
  function renderPlaylist() {
    const list = document.getElementById('playlist-list');
    const empty = document.getElementById('playlist-empty');
    if (!list) return;

    list.innerHTML = '';

    if (currentPlaylist.length === 0) {
      if (empty) empty.classList.add('visible');
      return;
    }

    if (empty) empty.classList.remove('visible');

    currentPlaylist.forEach((track, idx) => {
      const item = document.createElement('div');
      item.className = 'playlist-item';

      const num = document.createElement('span');
      num.className = 'playlist-number';
      num.textContent = idx + 1;

      const info = document.createElement('div');
      info.className = 'playlist-track-info';
      const name = document.createElement('div');
      name.className = 'playlist-track-name';
      name.textContent = track.name || 'Sem nome';
      const url = document.createElement('div');
      url.className = 'playlist-track-url';
      url.textContent = track.url;
      info.appendChild(name);
      info.appendChild(url);

      const removeBtn = document.createElement('button');
      removeBtn.className = 'playlist-remove-btn';
      removeBtn.title = 'Remover';
      removeBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
      removeBtn.addEventListener('click', () => removeTrack(idx));

      item.appendChild(num);
      item.appendChild(info);
      item.appendChild(removeBtn);
      list.appendChild(item);
    });
  }

  function initPlaylistForm() {
    const addBtn = document.getElementById('btn-add-track');
    const urlInput = document.getElementById('playlist-url-input');
    const nameInput = document.getElementById('playlist-name-input');

    if (addBtn) {
      addBtn.addEventListener('click', () => addTrack());
    }

    if (urlInput) {
      urlInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') addTrack();
      });
    }
  }

  async function addTrack() {
    const urlInput = document.getElementById('playlist-url-input');
    const nameInput = document.getElementById('playlist-name-input');
    const url = urlInput.value.trim();

    if (!url) {
      showToast(t('invalidUrl'));
      return;
    }

    try {
      new URL(url);
    } catch {
      showToast(t('invalidUrl'));
      return;
    }

    currentPlaylist.push({
      url: url,
      name: nameInput.value.trim() || url.split('/').pop().split('?')[0] || 'Música',
      id: Date.now()
    });

    urlInput.value = '';
    nameInput.value = '';

    await msg('setMusicPlaylist', { playlist: currentPlaylist });
    renderPlaylist();
    showToast(t('playlistAdd'));
  }

  async function removeTrack(idx) {
    currentPlaylist.splice(idx, 1);
    await msg('setMusicPlaylist', { playlist: currentPlaylist });
    renderPlaylist();
    showToast(t('playlistRemove'));
  }

  /* --------------------------------------------------------
     Language
     -------------------------------------------------------- */
  function applyLanguageUI() {
    const options = document.querySelectorAll('.language-option');
    options.forEach(opt => {
      const isActive = opt.dataset.lang === currentLanguage;
      opt.classList.toggle('active', isActive);
      const radio = opt.querySelector('.language-radio');
      if (radio) radio.checked = isActive;
    });
  }

  function initLanguage() {
    const container = document.getElementById('language-options');
    if (!container) return;

    container.addEventListener('click', async (e) => {
      const option = e.target.closest('.language-option');
      if (!option) return;

      const lang = option.dataset.lang;
      if (lang === currentLanguage) return;

      currentLanguage = lang;
      currentSettings.language = lang;
      applyLanguageUI();

      const topbarTitle = document.getElementById('mobile-topbar-title');
      const activeNav = document.querySelector('.nav-item.active');
      if (topbarTitle && activeNav) {
        topbarTitle.textContent = t(activeNav.dataset.section);
      }

      await msg('updateSettings', { settings: { language: lang } });
      showToast(t('saved'));
    });
  }

  /* --------------------------------------------------------
     Reset to Defaults
     -------------------------------------------------------- */
  function initResetButton() {
    const resetBtn = document.getElementById('btn-reset-settings');
    if (!resetBtn) return;

    resetBtn.addEventListener('click', async () => {
      const confirmed = await showConfirm(t('resetTitle'), t('resetConfirm'));
      if (!confirmed) return;

      currentSettings = { ...DEFAULT_SETTINGS };
      await msg('updateSettings', { settings: DEFAULT_SETTINGS });
      applySettingsToUI();
      showToast(t('resetDone'));
    });
  }

  /* --------------------------------------------------------
     Export / Import Settings
     -------------------------------------------------------- */
  function initExportImport() {
    const exportBtn = document.getElementById('btn-export');
    const importBtn = document.getElementById('btn-import');
    const fileInput = document.getElementById('import-file-input');

    if (exportBtn) {
      exportBtn.addEventListener('click', () => exportSettings());
    }

    if (importBtn) {
      importBtn.addEventListener('click', () => fileInput.click());
    }

    if (fileInput) {
      fileInput.addEventListener('change', (e) => importSettings(e));
    }
  }

  async function exportSettings() {
    const data = {
      version: 1,
      exportedAt: new Date().toISOString(),
      theme: currentThemeId,
      settings: currentSettings,
      playlist: currentPlaylist
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mikufy-settings.json';
    a.click();
    URL.revokeObjectURL(url);

    showToast(t('exportDone'));
  }

  async function importSettings(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = JSON.parse(e.target.result);

        if (data.theme) {
          await msg('changeTheme', { themeId: data.theme, notify: false });
          currentThemeId = data.theme;
          applyThemeToElement(document.documentElement, getTheme(data.theme));
        }

        if (data.settings) {
          currentSettings = { ...DEFAULT_SETTINGS, ...data.settings };
          await msg('updateSettings', { settings: currentSettings });
        }

        if (data.playlist) {
          currentPlaylist = data.playlist;
          await msg('setMusicPlaylist', { playlist: currentPlaylist });
        }

        applySettingsToUI();
        showToast(t('importSuccess'));
      } catch (err) {
        console.error('[Mikufy] Import error:', err);
        showToast(t('importError'));
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  }

  /* --------------------------------------------------------
     Version Display
     -------------------------------------------------------- */
  function loadVersion() {
    const el = document.getElementById('about-version');
    if (el) {
      const manifest = browser.runtime.getManifest();
      if (manifest && manifest.version) {
        el.textContent = 'v' + manifest.version;
      }
    }
  }

  /* --------------------------------------------------------
     Storage Change Listener
     -------------------------------------------------------- */
  function listenForUpdates() {
    browser.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local') return;

      if (changes[STORAGE_KEYS.ACTIVE_THEME]) {
        const newTheme = changes[STORAGE_KEYS.ACTIVE_THEME].newValue;
        if (newTheme && newTheme !== currentThemeId) {
          currentThemeId = newTheme;
          applyThemePreviewUI(newTheme);
          applyColorPickersFromTheme(newTheme);
        }
      }

      if (changes[STORAGE_KEYS.SETTINGS]) {
        const newSettings = changes[STORAGE_KEYS.SETTINGS].newValue;
        if (newSettings) {
          currentSettings = { ...currentSettings, ...newSettings };
        }
      }

      if (changes[STORAGE_KEYS.MUSIC_PLAYLIST]) {
        const newPlaylist = changes[STORAGE_KEYS.MUSIC_PLAYLIST].newValue;
        if (newPlaylist) {
          currentPlaylist = newPlaylist;
          renderPlaylist();
        }
      }
    });
  }

  /* --------------------------------------------------------
     Initialization
     -------------------------------------------------------- */
  async function init() {
    loadVersion();

    await loadAllSettings();
    applyThemeToElement(document.documentElement, getTheme(currentThemeId));

    initSidebar();
    initToggles();
    initSelects();
    initSliders();
    initThemePreview();
    initColorPickers();
    initSiteBulkActions();
    initPlaylistForm();
    initLanguage();
    initResetButton();
    initExportImport();

    applySettingsToUI();
    listenForUpdates();

    const topbarTitle = document.getElementById('mobile-topbar-title');
    if (topbarTitle) topbarTitle.textContent = t('geral');
  }

  document.addEventListener('DOMContentLoaded', init);
})();
