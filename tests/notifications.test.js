const path = require('path');
const fs = require('fs');

eval(fs.readFileSync(path.resolve(__dirname, '../src/utils/notifications.js'), 'utf-8'));

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  console.error.mockRestore();
});

describe('sendNotification', () => {
  test('creates browser notification with correct structure', () => {
    sendNotification('Test Title', 'Test Message');
    expect(browser.notifications.create).toHaveBeenCalledTimes(1);
    const [id, options] = browser.notifications.create.mock.calls[0];
    expect(options).toHaveProperty('type', 'basic');
    expect(options).toHaveProperty('message', 'Test Message');
    expect(options).toHaveProperty('priority', 2);
  });

  test('prepends [Mikufy] to title', () => {
    sendNotification('Hello', 'World');
    const [, options] = browser.notifications.create.mock.calls[0];
    expect(options.title).toBe('[Mikufy] Hello');
  });

  test('uses correct icon URL', () => {
    sendNotification('Title', 'Message');
    const [, options] = browser.notifications.create.mock.calls[0];
    expect(options.iconUrl).toBe('moz-extension://fake/icons/icon-48.png');
    expect(browser.runtime.getURL).toHaveBeenCalledWith('icons/icon-48.png');
  });

  test('returns a notification ID string', () => {
    const id = sendNotification('Title', 'Message');
    expect(typeof id).toBe('string');
    expect(id).toMatch(/^mikufy-/);
  });

  test('returns unique IDs on each call', () => {
    const id1 = sendNotification('Title1', 'Msg1');
    const id2 = sendNotification('Title2', 'Msg2');
    expect(id1).not.toBe(id2);
  });

  test('uses info type by default', () => {
    sendNotification('Title', 'Message');
    expect(browser.runtime.getURL).toHaveBeenCalledWith('icons/icon-48.png');
  });

  test('passes correct arguments to browser.notifications.create', () => {
    sendNotification('My Title', 'My Message', 'warning');
    expect(browser.notifications.create).toHaveBeenCalledWith(
      expect.stringMatching(/^mikufy-/),
      {
        type: 'basic',
        iconUrl: 'moz-extension://fake/icons/icon-48.png',
        title: '[Mikufy] My Title',
        message: 'My Message',
        priority: 2
      }
    );
  });
});

describe('sendThemeChangeNotification', () => {
  test('creates notification with theme name', () => {
    sendThemeChangeNotification('Classic Miku');
    expect(browser.notifications.create).toHaveBeenCalledTimes(1);
    const [, options] = browser.notifications.create.mock.calls[0];
    expect(options.message).toContain('Classic Miku');
  });

  test('uses success type icon', () => {
    sendThemeChangeNotification('Vampire Miku');
    expect(browser.runtime.getURL).toHaveBeenCalledWith('icons/icon-48.png');
  });

  test('returns notification ID', () => {
    const id = sendThemeChangeNotification('Brazilian Miku');
    expect(typeof id).toBe('string');
    expect(id).toMatch(/^mikufy-/);
  });

  test('title contains theme change text', () => {
    sendThemeChangeNotification('Teto');
    const [, options] = browser.notifications.create.mock.calls[0];
    expect(options.title).toContain('Tema alterado');
  });
});

describe('sendSongNotification', () => {
  test('creates notification with song info', () => {
    sendSongNotification('World is Mine', 'ryo (supercell)');
    expect(browser.notifications.create).toHaveBeenCalledTimes(1);
    const [, options] = browser.notifications.create.mock.calls[0];
    expect(options.message).toBe('World is Mine - ryo (supercell)');
  });

  test('returns notification ID', () => {
    const id = sendSongNotification('Melt', 'ryo (supercell)');
    expect(typeof id).toBe('string');
    expect(id).toMatch(/^mikufy-/);
  });

  test('title contains now playing text', () => {
    sendSongNotification('Senbonzakura', 'WhiteFlame');
    const [, options] = browser.notifications.create.mock.calls[0];
    expect(options.title).toContain('Tocando agora');
  });
});

describe('sendWelcomeNotification', () => {
  test('creates welcome notification', () => {
    sendWelcomeNotification();
    expect(browser.notifications.create).toHaveBeenCalledTimes(1);
    const [, options] = browser.notifications.create.mock.calls[0];
    expect(options.title).toContain('Bem-vindo ao Mikufy');
    expect(options.message).toContain('extensão Miku está ativa');
  });

  test('returns notification ID', () => {
    const id = sendWelcomeNotification();
    expect(typeof id).toBe('string');
    expect(id).toMatch(/^mikufy-/);
  });
});

describe('notification types and icons', () => {
  test('all types resolve to correct icon URL', () => {
    const types = ['info', 'success', 'warning', 'error', 'muzik'];
    types.forEach(type => {
      browser.runtime.getURL.mockClear();
      sendNotification('Title', 'Message', type);
      expect(browser.runtime.getURL).toHaveBeenCalledWith('icons/icon-48.png');
    });
  });

  test('unknown type falls back to info icon', () => {
    sendNotification('Title', 'Message', 'unknown_type');
    expect(browser.runtime.getURL).toHaveBeenCalledWith('icons/icon-48.png');
  });
});
