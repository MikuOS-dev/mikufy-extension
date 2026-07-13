/* Mikufy Browser API Polyfill
   Ensures browser.* APIs work in all extension contexts (newtab, popup, options, content)
   Falls back to chrome.* if browser is not available */
(function() {
  'use strict';
  if (typeof browser === 'undefined') {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      window.browser = chrome;
    } else {
      window.browser = {
        storage: {
          local: {
            get: function(keys) { return new Promise(function(r) { chrome.storage.local.get(keys, r); }); },
            set: function(items) { return new Promise(function(r) { chrome.storage.local.set(items, r); }); },
            remove: function(keys) { return new Promise(function(r) { chrome.storage.local.remove(keys, r); }); }
          },
          onChanged: { addListener: function(fn) { chrome.storage.onChanged.addListener(fn); } }
        },
        runtime: {
          sendMessage: function(msg) { return new Promise(function(r) { chrome.runtime.sendMessage(msg, r); }); },
          getURL: function(p) { return chrome.runtime.getURL(p); },
          openOptionsPage: function() { return new Promise(function(r) { chrome.runtime.openOptionsPage(r); }); },
          onMessage: { addListener: function(fn) { chrome.runtime.onMessage.addListener(fn); } },
          onInstalled: { addListener: function(fn) { chrome.runtime.onInstalled.addListener(fn); } }
        },
        tabs: {
          query: function(q) { return new Promise(function(r) { chrome.tabs.query(q, r); }); },
          insertCSS: function(id, opts) { return new Promise(function(r) { chrome.tabs.insertCSS(id, opts, r); }); },
          create: function(opts) { return new Promise(function(r) { chrome.tabs.create(opts, r); }); },
          onUpdated: { addListener: function(fn) { chrome.tabs.onUpdated.addListener(fn); } }
        },
        notifications: {
          create: function(id, opts) { return new Promise(function(r) { chrome.notifications.create(id, opts, r); }); }
        },
        alarms: {
          create: function(name, opts) { chrome.alarms.create(name, opts); },
          onAlarm: { addListener: function(fn) { chrome.alarms.onAlarm.addListener(fn); } }
        }
      };
    }
  }
})();
