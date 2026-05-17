// ==========================================
// Tailwind Inspector - Service Worker
// ==========================================

// Track which tabs have the inspector active
const activeTabs = new Set();

chrome.runtime.onInstalled.addListener(() => {
  console.log('[Tailwind Inspector] Installed v1.0.0');
});

// Handle messages from popup that need background processing
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getActiveTabs') {
    sendResponse({ tabs: Array.from(activeTabs) });
  }
});
