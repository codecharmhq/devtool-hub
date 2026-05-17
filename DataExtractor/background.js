// One-Click Data Extractor - Background Service Worker
(() => {
  'use strict';

  // Relay download requests from content script to chrome.downloads API.
  // Content scripts in MV3 cannot reliably trigger Blob downloads,
  // so we use the background worker as a proxy.
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.action === 'download' && msg.dataUrl && msg.filename) {
      chrome.downloads.download(
        {
          url: msg.dataUrl,
          filename: msg.filename,
          saveAs: true,
        },
        () => {
          if (chrome.runtime.lastError) {
            console.warn('Download failed:', chrome.runtime.lastError.message);
          }
        }
      );
      sendResponse({ ok: true });
      return false;
    }

    if (msg.action === 'inject' && msg.tabId) {
      // Re-inject content script if needed (e.g., after navigation)
      chrome.scripting.executeScript(
        {
          target: { tabId: msg.tabId },
          files: ['content.js'],
        },
        () => {
          sendResponse({ ok: !chrome.runtime.lastError });
        }
      );
      return true; // Keep channel open for async response
    }

    return false;
  });

  // Log install
  chrome.runtime.onInstalled.addListener(() => {
    console.log('[DataExtractor] Extension installed');
  });
})();
