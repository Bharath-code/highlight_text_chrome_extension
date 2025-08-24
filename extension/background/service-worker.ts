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