// ==========================================
// Tailwind Inspector — Popup Script
// ==========================================

(function () {
  'use strict';

  const DOM = {
    toggle:       document.getElementById('toggleInspector'),
    statusDot:    document.getElementById('statusDot'),
    statusText:   document.getElementById('statusText'),
    preview:      document.getElementById('elementPreview'),
    previewTag:   document.getElementById('previewTag'),
    previewClasses: document.getElementById('previewClasses'),
    previewCount: document.getElementById('previewCount'),
    btnCopy:      document.getElementById('btnCopy'),
    btnSettings:  document.getElementById('btnSettings'),
    settingsPanel: document.getElementById('settingsPanel'),
    toast:        document.getElementById('toast'),
  };

  let currentTabId = null;
  let isActive = false;
  let lastClasses = '';

  // ---- Toast ----
  function showToast(msg, duration) {
    DOM.toast.textContent = msg;
    DOM.toast.classList.add('visible');
    clearTimeout(DOM.toast._timer);
    DOM.toast._timer = setTimeout(() => {
      DOM.toast.classList.remove('visible');
    }, duration || 1800);
  }

  // ---- Get current tab ----
  async function getCurrentTab() {
    try {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      return tabs[0] || null;
    } catch {
      return null;
    }
  }

  // ---- Send message to content script ----
  async function sendToTab(action, payload) {
    if (!currentTabId) {
      const tab = await getCurrentTab();
      if (!tab) return null;
      currentTabId = tab.id;
    }
    try {
      return await chrome.tabs.sendMessage(currentTabId, { action, ...payload });
    } catch (err) {
      // Content script might not be injected yet
      console.warn('[Tailwind Inspector] sendToTab error:', err.message);
      return null;
    }
  }

  // ---- Update UI based on status ----
  function updateUI(active) {
    isActive = active;
    DOM.toggle.checked = active;
    DOM.statusDot.classList.toggle('active', active);
    DOM.statusText.classList.toggle('active', active);
    DOM.statusText.textContent = active
      ? 'Active — hover any element'
      : 'Inactive — hover any element';
    DOM.btnCopy.disabled = !active;
  }

  // ---- Toggle inspector ----
  async function toggleInspector() {
    const tab = await getCurrentTab();
    if (!tab) {
      showToast('No active tab found', 2000);
      return;
    }
    currentTabId = tab.id;

    const resp = await sendToTab('toggle');
    if (resp) {
      updateUI(resp.active);
      showToast(resp.active ? 'Inspector activated' : 'Inspector deactivated');
      // Request initial status after a beat
      if (resp.active) {
        setTimeout(requestStatus, 300);
      } else {
        DOM.preview.classList.remove('visible');
      }
    } else {
      // Content script not loaded — inject it manually
      showToast('Reload the page and try again', 2500);
      updateUI(false);
    }
  }

  // ---- Request current status from content script ----
  async function requestStatus() {
    const resp = await sendToTab('getStatus');
    if (resp) {
      updateUI(resp.active);
      if (resp.lastElement) {
        updatePreview(resp.lastElement);
      }
    }
  }

  // ---- Update preview with element info ----
  function updatePreview(elementInfo) {
    if (!elementInfo) return;
    DOM.preview.classList.add('visible');
    DOM.previewTag.textContent = '<' + (elementInfo.tag || 'div') + '>';
    if (elementInfo.classes) {
      DOM.previewClasses.textContent = elementInfo.classes;
      lastClasses = elementInfo.classes;
    }
    DOM.previewCount.textContent = (elementInfo.count || 0) + ' classes';
    DOM.btnCopy.disabled = false;
  }

  // ---- Copy classes ----
  async function copyClasses() {
    if (lastClasses) {
      try {
        await navigator.clipboard.writeText(lastClasses);
        showToast('Copied ' + lastClasses.split(' ').length + ' classes');
      } catch {
        showToast('Failed to copy', 2000);
      }
    } else {
      const resp = await sendToTab('copyClasses');
      if (resp && resp.classes) {
        lastClasses = resp.classes;
        try {
          await navigator.clipboard.writeText(resp.classes);
          showToast('Copied ' + resp.count + ' classes');
        } catch {
          showToast('Failed to copy', 2000);
        }
      } else {
        showToast('No element selected', 1500);
      }
    }
  }

  // ---- Toggle settings panel ----
  function toggleSettings() {
    DOM.settingsPanel.classList.toggle('visible');
  }

  // ---- Save settings ----
  function saveSettings() {
    const settings = {
      exactMatch: document.getElementById('exactMatch').checked,
      showExisting: document.getElementById('showExisting').checked,
    };
    chrome.storage.sync.set({ twInspectorSettings: settings });
  }

  // ---- Load settings ----
  function loadSettings() {
    chrome.storage.sync.get('twInspectorSettings', (data) => {
      if (data.twInspectorSettings) {
        document.getElementById('exactMatch').checked = data.twInspectorSettings.exactMatch || false;
        document.getElementById('showExisting').checked = data.twInspectorSettings.showExisting !== false;
      }
    });
  }

  // ---- Listen for messages from content script ----
  chrome.runtime.onMessage.addListener((request, sender) => {
    if (request.action === 'deactivated') {
      updateUI(false);
      DOM.preview.classList.remove('visible');
    }
    if (request.action === 'elementUpdate' && request.data) {
      updatePreview(request.data);
    }
  });

  // ---- Init ----
  async function init() {
    loadSettings();

    // Get current state from content script
    const tab = await getCurrentTab();
    if (tab) {
      currentTabId = tab.id;
      const resp = await sendToTab('getStatus');
      if (resp) {
        updateUI(resp.active);
      }
    }

    // ---- Event listeners ----
    DOM.toggle.addEventListener('change', toggleInspector);
    DOM.btnCopy.addEventListener('click', copyClasses);
    DOM.btnSettings.addEventListener('click', toggleSettings);

    document.getElementById('exactMatch').addEventListener('change', saveSettings);
    document.getElementById('showExisting').addEventListener('change', saveSettings);
  }

  // Run on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
