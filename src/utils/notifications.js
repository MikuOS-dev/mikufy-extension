const NOTIFICATION_TYPES = {
  INFO: 'info',
  SUCCESS: 'success',
  WARNING: 'warning',
  ERROR: 'error',
  MUZIK: 'muzik'
};

const NOTIFICATION_ICONS = {
  info: 'icons/icon-48.png',
  success: 'icons/icon-48.png',
  warning: 'icons/icon-48.png',
  error: 'icons/icon-48.png',
  muzik: 'icons/icon-48.png'
};

function sendNotification(title, message, type = NOTIFICATION_TYPES.INFO) {
  const iconUrl = browser.runtime.getURL(NOTIFICATION_ICONS[type] || NOTIFICATION_ICONS.info);

  const notificationId = `mikufy-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  browser.notifications.create(notificationId, {
    type: 'basic',
    iconUrl: iconUrl,
    title: `[Mikufy] ${title}`,
    message: message,
    priority: 2
  });

  return notificationId;
}

function sendThemeChangeNotification(themeName) {
  return sendNotification(
    '🎵 Tema alterado!',
    `Tema trocado para: ${themeName}`,
    NOTIFICATION_TYPES.SUCCESS
  );
}

function sendSongNotification(songName, artist) {
  return sendNotification(
    '🎶 Tocando agora',
    `${songName} - ${artist}`,
    NOTIFICATION_TYPES.MUZIK
  );
}

function sendWelcomeNotification() {
  return sendNotification(
    '✨ Bem-vindo ao Mikufy!',
    'Sua extensão Miku está ativa. Divirta-se!',
    NOTIFICATION_TYPES.SUCCESS
  );
}
