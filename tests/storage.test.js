const path = require('path');
const fs = require('fs');

eval(fs.readFileSync(path.resolve(__dirname, '../src/utils/storage.js'), 'utf-8'));

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  console.error.mockRestore();
});

describe('storageGet', () => {
  test('returns null when key does not exist', async () => {
    browser.storage.local.get.mockResolvedValue({});
    const result = await storageGet('nonexistent_key');
    expect(result).toBeNull();
  });

  test('returns value when key exists', async () => {
    browser.storage.local.get.mockResolvedValue({ myKey: 'myValue' });
    const result = await storageGet('myKey');
    expect(result).toBe('myValue');
  });

  test('returns array value when key exists', async () => {
    const arr = [1, 2, 3];
    browser.storage.local.get.mockResolvedValue({ list: arr });
    const result = await storageGet('list');
    expect(result).toEqual(arr);
  });

  test('returns null on error', async () => {
    browser.storage.local.get.mockRejectedValue(new Error('Storage error'));
    const result = await storageGet('key');
    expect(result).toBeNull();
    expect(console.error).toHaveBeenCalled();
  });
});

describe('storageSet', () => {
  test('calls browser.storage.local.set correctly', async () => {
    browser.storage.local.set.mockResolvedValue();
    const result = await storageSet('myKey', 'myValue');
    expect(browser.storage.local.set).toHaveBeenCalledWith({ myKey: 'myValue' });
    expect(result).toBe(true);
  });

  test('returns true on success', async () => {
    browser.storage.local.set.mockResolvedValue();
    const result = await storageSet('key', { nested: true });
    expect(result).toBe(true);
  });

  test('returns false on error', async () => {
    browser.storage.local.set.mockRejectedValue(new Error('Storage error'));
    const result = await storageSet('key', 'value');
    expect(result).toBe(false);
    expect(console.error).toHaveBeenCalled();
  });
});

describe('storageRemove', () => {
  test('calls browser.storage.local.remove correctly', async () => {
    browser.storage.local.remove.mockResolvedValue();
    const result = await storageRemove('myKey');
    expect(browser.storage.local.remove).toHaveBeenCalledWith('myKey');
    expect(result).toBe(true);
  });

  test('returns false on error', async () => {
    browser.storage.local.remove.mockRejectedValue(new Error('Storage error'));
    const result = await storageRemove('key');
    expect(result).toBe(false);
  });
});

describe('getActiveTheme and setActiveTheme', () => {
  test("getActiveTheme returns 'classic' as default when nothing stored", async () => {
    browser.storage.local.get.mockResolvedValue({});
    const result = await getActiveTheme();
    expect(result).toBe('classic');
  });

  test('getActiveTheme returns stored theme', async () => {
    browser.storage.local.get.mockResolvedValue({ mikufy_active_theme: 'vampire' });
    const result = await getActiveTheme();
    expect(result).toBe('vampire');
  });

  test('setActiveTheme saves theme id', async () => {
    browser.storage.local.set.mockResolvedValue();
    await setActiveTheme('brazilian');
    expect(browser.storage.local.set).toHaveBeenCalledWith({ mikufy_active_theme: 'brazilian' });
  });
});

describe('getSettings and updateSettings', () => {
  test('getSettings returns defaults when nothing stored', async () => {
    browser.storage.local.get.mockResolvedValue({});
    const result = await getSettings();
    expect(result).toHaveProperty('language', 'pt-br');
    expect(result).toHaveProperty('enableFavicons', true);
    expect(result).toHaveProperty('enableColorTheme', true);
    expect(result).toHaveProperty('clockFormat', '24h');
    expect(result).toHaveProperty('showSeconds', false);
    expect(result).toHaveProperty('animationsEnabled', true);
  });

  test('getSettings merges with stored settings', async () => {
    browser.storage.local.get.mockResolvedValue({
      mikufy_settings: { language: 'en', clockFormat: '12h' }
    });
    const result = await getSettings();
    expect(result.language).toBe('en');
    expect(result.clockFormat).toBe('12h');
    expect(result.enableFavicons).toBe(true);
    expect(result.enableColorTheme).toBe(true);
  });

  test('updateSettings merges partial settings', async () => {
    browser.storage.local.get.mockResolvedValue({});
    browser.storage.local.set.mockResolvedValue();
    await updateSettings({ language: 'en' });
    expect(browser.storage.local.set).toHaveBeenCalledWith({
      mikufy_settings: expect.objectContaining({ language: 'en' })
    });
  });

  test('updateSettings preserves existing settings', async () => {
    browser.storage.local.get.mockResolvedValue({
      mikufy_settings: { language: 'en', enableFavicons: false }
    });
    browser.storage.local.set.mockResolvedValue();
    await updateSettings({ clockFormat: '12h' });
    const savedSettings = browser.storage.local.set.mock.calls[0][0].mikufy_settings;
    expect(savedSettings.language).toBe('en');
    expect(savedSettings.enableFavicons).toBe(false);
    expect(savedSettings.clockFormat).toBe('12h');
  });
});

describe('getQuickLinks and setQuickLinks', () => {
  test('getQuickLinks returns defaults when nothing stored', async () => {
    browser.storage.local.get.mockResolvedValue({});
    const result = await getQuickLinks();
    expect(result).toHaveLength(12);
    expect(result[0]).toHaveProperty('id', 'google');
    expect(result[0]).toHaveProperty('url', 'https://www.google.com');
  });

  test('getQuickLinks returns stored links', async () => {
    const customLinks = [{ id: 'custom', name: 'Custom', url: 'https://custom.com', icon: 'custom' }];
    browser.storage.local.get.mockResolvedValue({ mikufy_quick_links: customLinks });
    const result = await getQuickLinks();
    expect(result).toEqual(customLinks);
  });

  test('setQuickLinks saves links', async () => {
    browser.storage.local.set.mockResolvedValue();
    const links = [{ id: 'test', name: 'Test', url: 'https://test.com', icon: 'test' }];
    await setQuickLinks(links);
    expect(browser.storage.local.set).toHaveBeenCalledWith({ mikufy_quick_links: links });
  });
});

describe('getTodos and setTodos', () => {
  test('getTodos returns empty array default', async () => {
    browser.storage.local.get.mockResolvedValue({});
    const result = await getTodos();
    expect(result).toEqual([]);
  });

  test('getTodos returns stored todos', async () => {
    const todos = [{ text: 'task1', done: false }];
    browser.storage.local.get.mockResolvedValue({ mikufy_todos: todos });
    const result = await getTodos();
    expect(result).toEqual(todos);
  });

  test('setTodos saves todos', async () => {
    browser.storage.local.set.mockResolvedValue();
    const todos = [{ text: 'task1', done: false }, { text: 'task2', done: true }];
    await setTodos(todos);
    expect(browser.storage.local.set).toHaveBeenCalledWith({ mikufy_todos: todos });
  });
});

describe('getNotes and setNotes', () => {
  test('getNotes returns empty array default', async () => {
    browser.storage.local.get.mockResolvedValue({});
    const result = await getNotes();
    expect(result).toEqual([]);
  });

  test('getNotes returns stored notes', async () => {
    const notes = [{ content: 'note1' }];
    browser.storage.local.get.mockResolvedValue({ mikufy_notes: notes });
    const result = await getNotes();
    expect(result).toEqual(notes);
  });

  test('setNotes saves notes', async () => {
    browser.storage.local.set.mockResolvedValue();
    const notes = [{ content: 'hello' }];
    await setNotes(notes);
    expect(browser.storage.local.set).toHaveBeenCalledWith({ mikufy_notes: notes });
  });
});

describe('getMusicState and setMusicState', () => {
  test('getMusicState returns default state', async () => {
    browser.storage.local.get.mockResolvedValue({});
    const result = await getMusicState();
    expect(result).toEqual({ playing: false, currentTrack: 0, volume: 0.5 });
  });

  test('getMusicState returns stored state', async () => {
    const state = { playing: true, currentTrack: 3, volume: 0.8 };
    browser.storage.local.get.mockResolvedValue({ mikufy_music_state: state });
    const result = await getMusicState();
    expect(result).toEqual(state);
  });

  test('setMusicState saves state', async () => {
    browser.storage.local.set.mockResolvedValue();
    const state = { playing: true, currentTrack: 5, volume: 0.7 };
    await setMusicState(state);
    expect(browser.storage.local.set).toHaveBeenCalledWith({ mikufy_music_state: state });
  });
});

describe('error handling', () => {
  test('getActiveTheme returns default on storage error', async () => {
    browser.storage.local.get.mockRejectedValue(new Error('fail'));
    const result = await getActiveTheme();
    expect(result).toBe('classic');
  });

  test('getSettings returns defaults on storage error', async () => {
    browser.storage.local.get.mockRejectedValue(new Error('fail'));
    const result = await getSettings();
    expect(result).toHaveProperty('language', 'pt-br');
    expect(result).toHaveProperty('enableFavicons', true);
  });

  test('getQuickLinks returns defaults on storage error', async () => {
    browser.storage.local.get.mockRejectedValue(new Error('fail'));
    const result = await getQuickLinks();
    expect(result).toHaveLength(12);
  });

  test('getTodos returns empty array on storage error', async () => {
    browser.storage.local.get.mockRejectedValue(new Error('fail'));
    const result = await getTodos();
    expect(result).toEqual([]);
  });

  test('getNotes returns empty array on storage error', async () => {
    browser.storage.local.get.mockRejectedValue(new Error('fail'));
    const result = await getNotes();
    expect(result).toEqual([]);
  });

  test('getMusicState returns default on storage error', async () => {
    browser.storage.local.get.mockRejectedValue(new Error('fail'));
    const result = await getMusicState();
    expect(result).toEqual({ playing: false, currentTrack: 0, volume: 0.5 });
  });
});
