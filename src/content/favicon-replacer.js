/* Mikufy Favicon Replacer - Replaces site favicons with Miku-themed versions */
(() => {
  'use strict';

  const DOMAIN_ICON_MAP = {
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

  const MIKUFY_ATTR = 'data-mikufy-favicon';
  let enabled = true;
  let observer = null;

  function getPngUrl(iconName) {
    return browser.runtime.getURL(`src/icons/png/${iconName}-32.png`);
  }

  function getFullUrl(iconName) {
    return browser.runtime.getURL(`src/icons/png/${iconName}.png`);
  }

  function getIconUrl(iconName) {
    return getPngUrl(iconName);
  }

  function getSiteKey(hostname) {
    const lower = hostname.toLowerCase();
    if (DOMAIN_ICON_MAP[lower]) return DOMAIN_ICON_MAP[lower];

    for (const domain of Object.keys(DOMAIN_ICON_MAP)) {
      if (lower.endsWith('.' + domain) || lower === domain) {
        return DOMAIN_ICON_MAP[domain];
      }
    }
    return null;
  }

  function replaceLinkIcon(iconName) {
    const url = getIconUrl(iconName);

    const mikufyLink = document.querySelector(`link[rel~="icon"][${MIKUFY_ATTR}]`);
    if (mikufyLink && mikufyLink.href === url) return;

    if (!mikufyLink) {
      const link = document.createElement('link');
      link.rel = 'icon';
      link.type = 'image/png';
      link.href = url;
      link.setAttribute(MIKUFY_ATTR, 'true');
      (document.head || document.documentElement).appendChild(link);
    } else {
      mikufyLink.href = url;
      mikufyLink.type = 'image/png';
    }
  }

  function restoreOriginalFavicon() {
    const mikufyLink = document.querySelector(`link[rel~="icon"][${MIKUFY_ATTR}]`);
    if (mikufyLink) mikufyLink.remove();
  }

  function processExistingIcons() {
    if (!enabled) return;

    const iconName = getSiteKey(window.location.hostname);
    if (!iconName) return;

    const icons = document.querySelectorAll('link[rel~="icon"]');
    icons.forEach(icon => {
      if (!icon.hasAttribute(MIKUFY_ATTR)) {
        icon.setAttribute('data-mikufy-original-href', icon.href);
      }
    });

    replaceLinkIcon(iconName);
  }

  function startObserver() {
    if (observer) return;

    observer = new MutationObserver((mutations) => {
      if (!enabled) return;

      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (node.nodeName === 'LINK' && node.rel && node.rel.includes('icon')) {
            const iconName = getSiteKey(window.location.hostname);
            if (iconName) {
              node.setAttribute('data-mikufy-original-href', node.href);
              replaceLinkIcon(iconName);
            }
          }
        }
      }
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  }

  function stopObserver() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
  }

  async function loadSettings() {
    try {
      const result = await browser.storage.local.get('mikufy_settings');
      const settings = result['mikufy_settings'] || {};
      enabled = settings.enableFavicons !== false;
    } catch (e) {
      enabled = true;
    }
  }

  function apply() {
    if (enabled) {
      processExistingIcons();
      startObserver();
    } else {
      stopObserver();
      restoreOriginalFavicon();
    }
  }

  browser.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    if (changes['mikufy_settings']) {
      const settings = changes['mikufy_settings'].newValue || {};
      enabled = settings.enableFavicons !== false;
      apply();
    }
  });

  loadSettings().then(apply);
})();
