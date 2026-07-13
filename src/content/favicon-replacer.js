/* Mikufy Favicon Replacer v2 - Robust favicon replacement */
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
  let iconName = null;

  function getIconUrl(name) {
    return browser.runtime.getURL(`src/icons/png/${name}-32.png`);
  }

  function getSiteKey(hostname) {
    if (!hostname) return null;
    const lower = hostname.toLowerCase();

    if (DOMAIN_ICON_MAP[lower]) return DOMAIN_ICON_MAP[lower];

    for (const domain of Object.keys(DOMAIN_ICON_MAP)) {
      if (lower.endsWith('.' + domain)) {
        return DOMAIN_ICON_MAP[domain];
      }
    }
    return null;
  }

  function isFaviconLink(el) {
    if (!(el instanceof HTMLLinkElement)) return false;
    const rel = (el.getAttribute('rel') || '').toLowerCase();
    return rel.includes('icon') || rel === 'shortcut icon';
  }

  function removeAllOriginalFavicons() {
    const links = document.querySelectorAll('link[rel~="icon"]');
    links.forEach(link => {
      if (!link.hasAttribute(MIKUFY_ATTR)) {
        link.setAttribute('data-mikufy-original-href', link.href || '');
        link.setAttribute('data-mikufy-original-rel', link.getAttribute('rel') || '');
        link.remove();
      }
    });
  }

  function setMikufyFavicon(name) {
    const url = getIconUrl(name);

    let link = document.querySelector(`link[rel="icon"][${MIKUFY_ATTR}]`);
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      link.type = 'image/png';
      link.href = url;
      link.setAttribute(MIKUFY_ATTR, 'true');
      (document.head || document.documentElement).appendChild(link);
    } else if (link.href !== url) {
      link.href = url;
    }
  }

  function applyFavicon() {
    if (!enabled || !iconName) return;

    removeAllOriginalFavicons();
    setMikufyFavicon(iconName);
  }

  function removeMikufyFavicon() {
    const link = document.querySelector(`link[rel="icon"][${MIKUFY_ATTR}]`);
    if (link) link.remove();

    document.querySelectorAll('link[data-mikufy-original-href]').forEach(link => {
      const origHref = link.getAttribute('data-mikufy-original-href');
      const origRel = link.getAttribute('data-mikufy-original-rel') || 'icon';
      if (origHref) {
        link.href = origHref;
        link.rel = origRel;
      }
    });
  }

  function startObserver() {
    if (observer) return;

    observer = new MutationObserver((mutations) => {
      if (!enabled || !iconName) return;

      let needsReapply = false;

      for (const mutation of mutations) {
        if (mutation.type === 'childList') {
          for (const node of mutation.addedNodes) {
            if (node instanceof HTMLLinkElement && isFaviconLink(node)) {
              needsReapply = true;
              break;
            }
          }
        } else if (mutation.type === 'attributes' && mutation.attributeName === 'href') {
          if (isFaviconLink(mutation.target) && !mutation.target.hasAttribute(MIKUFY_ATTR)) {
            needsReapply = true;
          }
        }
        if (needsReapply) break;
      }

      if (needsReapply) {
        applyFavicon();
      }
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['href', 'rel']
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
    iconName = getSiteKey(window.location.hostname);
    if (enabled && iconName) {
      applyFavicon();
      startObserver();
    } else {
      stopObserver();
      removeMikufyFavicon();
    }
  }

  browser.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    if (changes['mikufy_settings']) {
      const settings = changes['mikufy_settings'].newValue || {};
      const wasEnabled = enabled;
      enabled = settings.enableFavicons !== false;
      if (wasEnabled !== enabled) {
        apply();
      }
    }
  });

  loadSettings().then(apply);
})();
