// One-Click Data Extractor - Popup Controller
(() => {
  'use strict';

  const toggle = document.getElementById('mainToggle');
  const toggleLabel = document.getElementById('toggleLabel');
  const toggleStatus = document.getElementById('toggleStatus');
  const resetBtn = document.getElementById('resetBtn');

  let isActive = false;
  let checkingState = false;

  // ── Query current state from content script ──
  function refreshState() {
    if (checkingState) return;
    checkingState = true;

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (!tabs || !tabs[0]) {
        setUnsupported('无法获取当前标签页');
        checkingState = false;
        return;
      }

      // Check if we're on a chrome:// or other restricted page
      const url = tabs[0].url || '';
      if (url.startsWith('chrome://') || url.startsWith('chrome-extension://') ||
          url.startsWith('about:') || url.startsWith('edge://') ||
          url.startsWith('devtools://') || !url.startsWith('http')) {
        setUnsupported('此页面不支持扩展运行');
        checkingState = false;
        return;
      }

      chrome.tabs.sendMessage(tabs[0].id, { action: 'getState' }, (res) => {
        checkingState = false;
        if (chrome.runtime.lastError) {
          // Content script not ready or not loaded
          setUnsupported('请刷新页面后重试');
          return;
        }
        if (res && typeof res.active === 'boolean') {
          isActive = res.active;
          updateUI();
          toggle.style.opacity = '1';
          toggle.style.pointerEvents = 'auto';
        }
      });
    });
  }

  function setUnsupported(msg) {
    isActive = false;
    toggle.classList.remove('active');
    toggleLabel.textContent = '不可用';
    toggleStatus.textContent = msg;
    toggleStatus.className = 'toggle-status';
    toggle.style.opacity = '0.4';
    toggle.style.pointerEvents = 'none';
  }

  function updateUI() {
    toggle.classList.toggle('active', isActive);
    toggleLabel.textContent = isActive ? '选择模式已启动' : '启动选择模式';
    toggleStatus.textContent = isActive
      ? '在页面上悬停预览，点击数据元素开始提取'
      : '点击开关启动选择模式';
    toggleStatus.className = 'toggle-status' + (isActive ? ' active-status' : '');
  }

  // ── Send action to content script ──
  function sendAction(action) {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (!tabs || !tabs[0]) return;
      chrome.tabs.sendMessage(tabs[0].id, { action }, () => {
        // Popup may close before response arrives — suppress error
        if (chrome.runtime.lastError) { /* ignore */ }
        window.close();
      });
    });
  }

  // ── Events ──
  toggle.addEventListener('click', () => {
    sendAction(isActive ? 'deactivate' : 'activate');
  });

  toggle.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      sendAction(isActive ? 'deactivate' : 'activate');
    }
  });

  resetBtn.addEventListener('click', () => {
    sendAction('deactivate');
  });

  // ── Init ──
  refreshState();
})();
