importScripts(
  '../utils/storage.js',
  '../utils/notifications.js',
  '../themes/base.js',
  '../themes/themes.js'
);

browser.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === 'install') {
    await setActiveTheme('classic');
    await updateSettings(DEFAULT_SETTINGS);
    await setQuickLinks(DEFAULT_QUICK_LINKS);
    await setTodos([]);
    await setNotes([]);
    await setMusicState({ playing: false, currentTrack: 0, volume: 0.5 });

    sendWelcomeNotification();

    browser.tabs.create({
      url: browser.runtime.getURL('src/newtab/newtab.html')
    });
  }
});

browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch (message.action) {
    case 'getTheme':
      getActiveTheme().then(theme => sendResponse({ theme }));
      return true;

    case 'changeTheme':
      changeTheme(message.themeId).then(success => {
        if (success && message.notify) {
          const themeDef = getThemeDefinition(message.themeId);
          sendThemeChangeNotification(themeDef.name['pt-br']);
        }
        sendResponse({ success });
      });
      return true;

    case 'getSettings':
      getSettings().then(settings => sendResponse({ settings }));
      return true;

    case 'updateSettings':
      updateSettings(message.settings).then(success => sendResponse({ success }));
      return true;

    case 'getQuickLinks':
      getQuickLinks().then(links => sendResponse({ links }));
      return true;

    case 'setQuickLinks':
      setQuickLinks(message.links).then(success => sendResponse({ success }));
      return true;

    case 'getTodos':
      getTodos().then(todos => sendResponse({ todos }));
      return true;

    case 'setTodos':
      setTodos(message.todos).then(success => sendResponse({ success }));
      return true;

    case 'getNotes':
      getNotes().then(notes => sendResponse({ notes }));
      return true;

    case 'setNotes':
      setNotes(message.notes).then(success => sendResponse({ success }));
      return true;

    case 'getMusicState':
      getMusicState().then(state => sendResponse({ state }));
      return true;

    case 'setMusicState':
      setMusicState(message.state).then(success => sendResponse({ success }));
      return true;

    case 'getMusicPlaylist':
      getMusicPlaylist().then(playlist => sendResponse({ playlist }));
      return true;

    case 'setMusicPlaylist':
      setMusicPlaylist(message.playlist).then(success => sendResponse({ success }));
      return true;

    case 'getRandomPhrase':
      const phrase = getRandomPhrase();
      sendResponse({ phrase });
      return false;

    case 'sendNotification':
      sendNotification(message.title, message.message, message.type);
      sendResponse({ success: true });
      return false;
  }
});

browser.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status === 'loading') {
    const settings = await getSettings();
    if (!settings.enableColorTheme) return;

    const activeTheme = await getActiveTheme();
    const theme = getTheme(activeTheme);
    const css = generateThemeCSS(theme);

    try {
      await browser.tabs.insertCSS(tabId, { code: css, runAt: 'document_start' });
    } catch (e) {
      // Ignore
    }
  }
});

browser.alarms.create('mikufy-phrase-rotate', { periodInMinutes: 30 });
browser.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'mikufy-phrase-rotate') {
    const settings = await getSettings();
    if (settings.enableNotifications) {
      const phrase = getRandomPhrase();
      sendNotification(
        phrase.song,
        `${phrase.text} - ${phrase.translation}`,
        'info'
      );
    }
  }
});
