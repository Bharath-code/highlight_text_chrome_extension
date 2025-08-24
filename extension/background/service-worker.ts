import type { ChromeMessage, SaveHighlightMessage, Highlight } from '../common/types.js';
import { Storage } from '../common/storage.js';

// Handle messages from content scripts
chrome.runtime.onMessage.addListener(
  (message: ChromeMessage, sender: chrome.runtime.MessageSender, sendResponse: (response?: any) => void) => {
    if (message.type === 'SAVE_HIGHLIGHT') {
      const saveMessage = message as SaveHighlightMessage;
      handleSaveHighlight(saveMessage.payload)
        .then(() => sendResponse({ success: true }))
        .catch((error) => {
          console.error('Failed to save highlight:', error);
          sendResponse({ success: false, error: error.message });
        });
      return true; // Keep the message channel open for async response
    }
  }
);

async function handleSaveHighlight(highlight: Highlight) {
  try {
    await Storage.saveHighlight(highlight);
    console.log('Highlight saved successfully:', highlight.id);
  } catch (error) {
    console.error('Error saving highlight:', error);
    throw error;
  }
}

// Extension installation/update handler
chrome.runtime.onInstalled.addListener((details: chrome.runtime.InstalledDetails) => {
  if (details.reason === 'install') {
    console.log('Highlight Saver extension installed');
  } else if (details.reason === 'update') {
    console.log('Highlight Saver extension updated');
  }
});

// Extension startup handler
chrome.runtime.onStartup.addListener(() => {
  console.log('Highlight Saver extension started');
});

// Keep service worker alive with periodic pings
let keepAliveInterval: number | null = null;

function startKeepAlive() {
  if (keepAliveInterval) {
    clearInterval(keepAliveInterval);
  }
  
  // Ping every 20 seconds to keep service worker alive
  keepAliveInterval = setInterval(() => {
    chrome.runtime.getPlatformInfo(() => {
      if (chrome.runtime.lastError) {
        console.log('Keep-alive ping failed:', chrome.runtime.lastError);
      }
    });
  }, 20000);
}

// Start keep-alive on startup
startKeepAlive();

chrome.runtime.onConnect.addListener((port) => {
  console.log('Port connected:', port.name);
  
  // Restart keep-alive when new connections are made
  startKeepAlive();
  
  port.onDisconnect.addListener(() => {
    console.log('Port disconnected:', port.name);
  });
});

// Handle extension context invalidation gracefully
self.addEventListener('unload', () => {
  console.log('Service worker unloading');
  if (keepAliveInterval) {
    clearInterval(keepAliveInterval);
  }
});

// Additional keep-alive using chrome.alarms API
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'keep-alive') {
    console.log('Keep-alive alarm triggered');
  }
});

// Create a keep-alive alarm
chrome.alarms.create('keep-alive', { periodInMinutes: 1 });