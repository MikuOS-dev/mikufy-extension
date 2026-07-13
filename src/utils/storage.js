const STORAGE_KEYS = {
  ACTIVE_THEME: 'mikufy_active_theme',
  SETTINGS: 'mikufy_settings',
  TODOS: 'mikufy_todos',
  NOTES: 'mikufy_notes',
  QUICK_LINKS: 'mikufy_quick_links',
  MUSIC_PLAYLIST: 'mikufy_music_playlist',
  MUSIC_STATE: 'mikufy_music_state',
  PHRASE_INDEX: 'mikufy_phrase_index',
  WEATHER_CITY: 'mikufy_weather_city',
  CUSTOM_CSS: 'mikufy_custom_css'
};

const DEFAULT_SETTINGS = {
  enabledSites: {
    google: true,
    youtube: true,
    twitter: true,
    instagram: true,
    discord: true,
    github: true,
    reddit: true,
    tiktok: true,
    twitch: true,
    spotify: true,
    wikipedia: true,
    whatsapp: true,
    linkedin: true,
    chatgpt: true
  },
  enableFavicons: true,
  enableColorTheme: true,
  enableNotifications: true,
  enableNewTab: true,
  enableMusicPlayer: true,
  language: 'pt-br',
  animationsEnabled: true,
  clockFormat: '24h',
  showSeconds: false
};

const DEFAULT_QUICK_LINKS = [
  { id: 'google', name: 'Google', url: 'https://www.google.com', icon: 'google' },
  { id: 'youtube', name: 'YouTube', url: 'https://www.youtube.com', icon: 'youtube' },
  { id: 'twitter', name: 'Twitter/X', url: 'https://twitter.com', icon: 'twitter' },
  { id: 'instagram', name: 'Instagram', url: 'https://www.instagram.com', icon: 'instagram' },
  { id: 'discord', name: 'Discord', url: 'https://discord.com', icon: 'discord' },
  { id: 'github', name: 'GitHub', url: 'https://github.com', icon: 'github' },
  { id: 'reddit', name: 'Reddit', url: 'https://reddit.com', icon: 'reddit' },
  { id: 'spotify', name: 'Spotify', url: 'https://open.spotify.com', icon: 'spotify' },
  { id: 'twitch', name: 'Twitch', url: 'https://twitch.tv', icon: 'twitch' },
  { id: 'tiktok', name: 'TikTok', url: 'https://tiktok.com', icon: 'tiktok' },
  { id: 'wikipedia', name: 'Wikipedia', url: 'https://wikipedia.org', icon: 'wikipedia' },
  { id: 'chatgpt', name: 'ChatGPT', url: 'https://chat.openai.com', icon: 'chatgpt' }
];

async function storageGet(key) {
  try {
    const result = await browser.storage.local.get(key);
    return result[key] ?? null;
  } catch (e) {
    console.error('[Mikufy] Storage get error:', e);
    return null;
  }
}

async function storageSet(key, value) {
  try {
    await browser.storage.local.set({ [key]: value });
    return true;
  } catch (e) {
    console.error('[Mikufy] Storage set error:', e);
    return false;
  }
}

async function storageRemove(key) {
  try {
    await browser.storage.local.remove(key);
    return true;
  } catch (e) {
    console.error('[Mikufy] Storage remove error:', e);
    return false;
  }
}

async function getActiveTheme() {
  const theme = await storageGet(STORAGE_KEYS.ACTIVE_THEME);
  return theme || 'classic';
}

async function setActiveTheme(themeId) {
  return storageSet(STORAGE_KEYS.ACTIVE_THEME, themeId);
}

async function getSettings() {
  const settings = await storageGet(STORAGE_KEYS.SETTINGS);
  return { ...DEFAULT_SETTINGS, ...settings };
}

async function updateSettings(partial) {
  const current = await getSettings();
  const updated = { ...current, ...partial };
  return storageSet(STORAGE_KEYS.SETTINGS, updated);
}

async function getQuickLinks() {
  const links = await storageGet(STORAGE_KEYS.QUICK_LINKS);
  return links || DEFAULT_QUICK_LINKS;
}

async function setQuickLinks(links) {
  return storageSet(STORAGE_KEYS.QUICK_LINKS, links);
}

async function getTodos() {
  const todos = await storageGet(STORAGE_KEYS.TODOS);
  return todos || [];
}

async function setTodos(todos) {
  return storageSet(STORAGE_KEYS.TODOS, todos);
}

async function getNotes() {
  const notes = await storageGet(STORAGE_KEYS.NOTES);
  return notes || [];
}

async function setNotes(notes) {
  return storageSet(STORAGE_KEYS.NOTES, notes);
}

async function getMusicPlaylist() {
  const playlist = await storageGet(STORAGE_KEYS.MUSIC_PLAYLIST);
  return playlist || [];
}

async function setMusicPlaylist(playlist) {
  return storageSet(STORAGE_KEYS.MUSIC_PLAYLIST, playlist);
}

async function getMusicState() {
  const state = await storageGet(STORAGE_KEYS.MUSIC_STATE);
  return state || { playing: false, currentTrack: 0, volume: 0.5 };
}

async function setMusicState(state) {
  return storageSet(STORAGE_KEYS.MUSIC_STATE, state);
}
