// One-Click Data Extractor - Core Engine
// Manifest V3 content script injected into every page.
// Inactive until user activates via popup — zero overhead when idle.
(() => {
  'use strict';

  /* ================================================================
     STATE
     ================================================================ */
  const S = {
    active: false,              // Selection mode on/off
    hoveredEl: null,            // Element currently under cursor
    selectedEl: null,           // Element user clicked
    selectedSelector: null,     // CSS selector of selected element (for pagination re-query)
    matched: [],                // [{el, sim}] similar elements found
    columns: [],                // Extracted column names
    rows: [],                   // Extracted data rows
    pageBtnSelector: null,      // CSS selector for "next page" button
    markingPage: false,         // True while waiting for user to click page button
    overlayVisible: false,      // Whether overlay panel is shown
    allPagesRows: [],           // Accumulated rows across all pages
    totalPages: 1,              // Pages extracted so far
  };

  const HIGHLIGHTS = { hover: null, selected: null };
  let cursorStyle = null;

  /* ================================================================
     DOM UTILITIES
     ================================================================ */

  /** Depth of an element in the DOM tree. */
  function depth(el) {
    let d = 0;
    let n = el;
    while ((n = n.parentElement)) d++;
    return d;
  }

  /** Non-class/style attribute names of an element. */
  function attrNames(el) {
    const names = [];
    if (!el || !el.attributes) return names;
    for (let i = 0; i < el.attributes.length; i++) {
      const a = el.attributes[i];
      if (a.name !== 'class' && a.name !== 'style') names.push(a.name);
    }
    return names;
  }

  /** Generate a robust CSS selector for an element. */
  function makeSelector(el) {
    if (!el || el === document.body) return 'body';
    if (el.id) return '#' + CSS.escape(el.id);

    const parts = [];
    let cur = el;

    while (cur && cur !== document.body && cur !== document.documentElement) {
      let sel = cur.tagName.toLowerCase();

      if (cur.id) {
        parts.unshift('#' + CSS.escape(cur.id));
        break;
      }

      // Classes (excluding our own injected classes)
      const cls = Array.from(cur.classList).filter(
        (c) => !c.startsWith('data-extractor')
      );
      if (cls.length) {
        sel += '.' + cls.map((c) => CSS.escape(c)).join('.');
      }

      // nth-child to disambiguate
      const parent = cur.parentElement;
      if (parent) {
        const siblings = Array.from(parent.children);
        const idx = siblings.indexOf(cur) + 1;
        sel += ':nth-child(' + idx + ')';
      }

      parts.unshift(sel);
      cur = cur.parentElement;
    }

    return parts.join(' > ');
  }

  /** Escape HTML special characters. */
  function esc(str) {
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
  }

  /* ================================================================
     SIMILARITY ENGINE
     ================================================================ */

  /**
   * Compute structural similarity between two DOM elements (0..1).
   * Higher = more likely to be "same kind of data row".
   */
  function similarity(a, b) {
    if (!a || !b || a === b) return 0;
    let score = 0;
    let max = 0;

    // 1. Tag name (35%)
    max += 35;
    if (a.tagName === b.tagName) score += 35;

    // 2. Class list (25%)
    max += 25;
    const ca = Array.from(a.classList).filter((c) => !c.startsWith('data-extractor'));
    const cb = Array.from(b.classList).filter((c) => !c.startsWith('data-extractor'));
    const common = ca.filter((c) => cb.includes(c));
    const all = [...new Set([...ca, ...cb])];
    score += all.length ? (common.length / all.length) * 25 : 12.5;

    // 3. Parent tag name (10%)
    max += 10;
    if (a.parentElement?.tagName === b.parentElement?.tagName) score += 10;

    // 4. Children structure (20%)
    max += 20;
    const ac = Array.from(a.children);
    const bc = Array.from(b.children);
    const match = ac.filter((c, i) => bc[i] && c.tagName === bc[i].tagName).length;
    score += (match / Math.max(ac.length, bc.length, 1)) * 20;

    // 5. Attribute pattern (10%)
    max += 10;
    const pa = attrNames(a);
    const pb = attrNames(b);
    const commonA = pa.filter((n) => pb.includes(n));
    const allA = [...new Set([...pa, ...pb])];
    score += allA.length ? (commonA.length / allA.length) * 10 : 5;

    return max > 0 ? score / max : 0;
  }

  /**
   * Find all elements in the page structurally similar to `target`.
   * Filters by depth proximity and visibility.
   */
  function findSimilar(target, threshold) {
    if (threshold === undefined) threshold = 0.42;
    const targetDepth = depth(target);
    const all = document.body.querySelectorAll('*');
    const results = [];

    for (const el of all) {
      if (el === target || !el.parentElement) continue;

      // Skip invisible elements
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;

      // Depth must be within range
      if (Math.abs(depth(el) - targetDepth) > 3) continue;

      const sim = similarity(target, el);
      if (sim >= threshold) {
        results.push({ el, sim });
      }
    }

    results.sort((a, b) => b.sim - a.sim);
    return results;
  }

  /* ================================================================
     DATA EXTRACTION
     ================================================================ */

  /** Extract structured data from a single element. */
  function extractRow(el) {
    const row = {};

    // Primary text content
    const text = (el.textContent || '').trim().replace(/\s+/g, ' ');
    if (text) row['text'] = text;

    // Link
    const link = el.tagName === 'A' ? el : el.querySelector('a');
    if (link && link.href && !link.href.startsWith('javascript:')) {
      row['link'] = link.href;
    }

    // Image
    const img = el.tagName === 'IMG' ? el : el.querySelector('img');
    if (img) {
      if (img.src) row['image'] = img.src;
      if (img.alt) row['alt'] = img.alt;
    }

    // Title attribute
    if (el.title) row['title'] = el.title;

    // data-* attributes
    for (let i = 0; i < el.attributes.length; i++) {
      const a = el.attributes[i];
      if (a.name.startsWith('data-')) {
        row[a.name] = a.value;
      }
    }

    // Children text as sub-fields (for elements with multiple text spans)
    const childTexts = Array.from(el.children)
      .map((c) => (c.textContent || '').trim().replace(/\s+/g, ' '))
      .filter((t) => t && t !== text);
    childTexts.forEach((t, i) => {
      row['field_' + (i + 1)] = t;
    });

    return row;
  }

  /** Extract data from an array of elements. */
  function extractAll(elements) {
    if (!elements || !elements.length) return { columns: [], rows: [] };
    const rows = elements.map((e) => extractRow(e.el || e));
    // Compute columns from all row keys in order of first appearance
    const colSet = new Set();
    const cols = [];
    rows.forEach((r) => {
      Object.keys(r).forEach((k) => {
        if (!colSet.has(k)) {
          colSet.add(k);
          cols.push(k);
        }
      });
    });
    return { columns: cols, rows };
  }

  /* ================================================================
     HIGHLIGHT MANAGEMENT
     ================================================================ */

  function createHighlight(color) {
    const el = document.createElement('div');
    el.className = 'data-extractor-highlight';
    el.style.borderColor = color;
    el.style.backgroundColor = color + '18';
    el.style.display = 'none';
    document.body.appendChild(el);
    return el;
  }

  function placeHighlight(hl, domEl) {
    if (!hl) return;
    if (!domEl) {
      hl.style.display = 'none';
      return;
    }
    const r = domEl.getBoundingClientRect();
    hl.style.display = 'block';
    hl.style.left = r.left + 'px';
    hl.style.top = r.top + 'px';
    hl.style.width = r.width + 'px';
    hl.style.height = r.height + 'px';
  }

  /* ================================================================
     CURSOR
     ================================================================ */

  function enableCursor() {
    if (!cursorStyle) {
      cursorStyle = document.createElement('style');
      cursorStyle.textContent =
        '.data-extractor-active *:not(' +
        '.data-extractor-overlay *,' +
        '.data-extractor-highlight,' +
        '.data-extractor-toast' +
        ') { cursor: crosshair !important; }';
      document.head.appendChild(cursorStyle);
    }
    document.documentElement.classList.add('data-extractor-active');
  }

  function disableCursor() {
    document.documentElement.classList.remove('data-extractor-active');
  }

  /* ================================================================
     EVENT HANDLERS
     ================================================================ */

  function onMouseMove(e) {
    if (!S.active || S.markingPage) return;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    if (!el || el === S.hoveredEl) return;
    if (
      el.closest &&
      el.closest(
        '.data-extractor-overlay, .data-extractor-highlight, .data-extractor-toast'
      )
    )
      return;
    S.hoveredEl = el;
    placeHighlight(HIGHLIGHTS.hover, el);
  }

  function onClick(e) {
    if (!S.active) return;

    // Ignore clicks on our own UI
    if (
      e.target.closest &&
      e.target.closest(
        '.data-extractor-overlay, .data-extractor-highlight, .data-extractor-toast'
      )
    )
      return;

    e.preventDefault();
    e.stopPropagation();

    const el = e.target;

    // ── Marking "next page" button mode ──
    if (S.markingPage) {
      S.pageBtnSelector = makeSelector(el);
      S.markingPage = false;
      placeHighlight(HIGHLIGHTS.hover, null);
      showToast('已标记翻页按钮，可点击「自动翻页」提取多页');
      return;
    }

    // ── Normal selection ──
    S.selectedEl = el;
    S.selectedSelector = makeSelector(el);
    placeHighlight(HIGHLIGHTS.selected, el);

    // Find and extract
    const candidates = findSimilar(el);
    S.matched = candidates;
    const { columns, rows } = extractAll(candidates);
    S.columns = columns;
    S.rows = rows;

    showOverlay();
  }

  function onScroll() {
    if (!S.active) return;
    placeHighlight(HIGHLIGHTS.hover, S.hoveredEl);
    placeHighlight(HIGHLIGHTS.selected, S.selectedEl);
  }

  function onKeyDown(e) {
    if (e.key === 'Escape' && S.active) {
      deactivate();
    }
  }

  /* ================================================================
     OVERLAY UI
     ================================================================ */

  function showOverlay() {
    S.overlayVisible = true;
    let ov = document.querySelector('.data-extractor-overlay');
    if (!ov) ov = buildOverlay();
    renderTable(ov);
    ov.style.display = 'flex';
  }

  function hideOverlay() {
    const ov = document.querySelector('.data-extractor-overlay');
    if (ov) ov.style.display = 'none';
    S.overlayVisible = false;
  }

  function buildOverlay() {
    const div = document.createElement('div');
    div.className = 'data-extractor-overlay';
    div.innerHTML =
      '<div class="data-extractor-overlay-header">' +
      '  <span class="data-extractor-overlay-title">' +
      '    <span class="dot"></span> Data Extractor' +
      '  </span>' +
      '  <div class="data-extractor-overlay-controls">' +
      '    <button class="de-btn" data-cmd="page">标记翻页</button>' +
      '    <button class="de-btn" data-cmd="auto">自动翻页</button>' +
      '    <button class="de-btn primary" data-cmd="csv">CSV</button>' +
      '    <button class="de-btn primary" data-cmd="json">JSON</button>' +
      '    <button class="de-btn-close" data-cmd="close">&times;</button>' +
      '  </div>' +
      '</div>' +
      '<div class="data-extractor-overlay-body">' +
      '  <div class="data-extractor-info">' +
      '    匹配 <strong id="deCount">0</strong> 个元素' +
      '    <span class="data-extractor-page-status" id="dePageStatus">' +
      '      <span id="dePageNum">1</span> 页' +
      '    </span>' +
      '  </div>' +
      '  <div class="data-extractor-table-wrap">' +
      '    <table class="data-extractor-table">' +
      '      <thead><tr id="deThead"></tr></thead>' +
      '      <tbody id="deTbody"></tbody>' +
      '    </table>' +
      '  </div>' +
      '  <div id="deEmpty" class="data-extractor-empty" style="display:none">' +
      '    <div class="icon">🔍</div>' +
      '    未找到相似元素。请尝试点击页面中其他数据项。' +
      '  </div>' +
      '</div>';

    document.body.appendChild(div);

    // ── Draggable ──
    const header = div.querySelector('.data-extractor-overlay-header');
    let x1, y1;
    header.addEventListener('mousedown', (e) => {
      if (e.target.closest('[data-cmd]')) return;
      x1 = e.clientX;
      y1 = e.clientY;
      const onMove = (ev) => {
        const dx = x1 - ev.clientX;
        const dy = y1 - ev.clientY;
        x1 = ev.clientX;
        y1 = ev.clientY;
        div.style.top = div.offsetTop - dy + 'px';
        div.style.left = div.offsetLeft - dx + 'px';
      };
      const onUp = () => {
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onUp);
      };
      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onUp);
    });

    // ── Button dispatcher ──
    div.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cmd]');
      if (!btn) return;
      const cmd = btn.dataset.cmd;
      switch (cmd) {
        case 'close':
          hideOverlay();
          break;
        case 'csv':
          exportCSV();
          break;
        case 'json':
          exportJSON();
          break;
        case 'page':
          startPageMark();
          break;
        case 'auto':
          autoPaginate();
          break;
      }
    });

    return div;
  }

  function renderTable(ov) {
    const thead = ov.querySelector('#deThead');
    const tbody = ov.querySelector('#deTbody');
    const empty = ov.querySelector('#deEmpty');
    const count = ov.querySelector('#deCount');
    const pageStatus = ov.querySelector('#dePageStatus');
    const pageNum = ov.querySelector('#dePageNum');

    count.textContent = S.rows.length;

    // Show page count if >1 page
    if (S.totalPages > 1) {
      pageStatus.classList.add('visible');
      pageNum.textContent = S.totalPages;
    } else {
      pageStatus.classList.remove('visible');
    }

    if (!S.columns.length || !S.rows.length) {
      thead.innerHTML = '';
      tbody.innerHTML = '';
      empty.style.display = 'block';
      return;
    }
    empty.style.display = 'none';

    // Header
    thead.innerHTML = S.columns.map((c) => '<th>' + esc(c) + '</th>').join('');

    // Body - show first 200 rows
    const display = S.rows.slice(0, 200);
    tbody.innerHTML = display
      .map(
        (r) =>
          '<tr>' +
          S.columns
            .map((c) => {
              const v = r[c] !== undefined ? String(r[c]) : '';
              return '<td title="' + esc(v) + '">' + esc(v.substring(0, 300)) + '</td>';
            })
            .join('') +
          '</tr>'
      )
      .join('');

    // "More" row
    const wrap = ov.querySelector('.data-extractor-table-wrap');
    // Remove old more-indicator
    const oldMore = wrap.querySelector('.data-extractor-more');
    if (oldMore) oldMore.remove();

    if (S.rows.length > 200) {
      const more = document.createElement('div');
      more.className = 'data-extractor-more';
      more.textContent =
        '显示前 200 条，共 ' + S.rows.length + ' 条数据';
      wrap.appendChild(more);
    }
  }

  /* ================================================================
     EXPORT
     ================================================================ */

  function exportCSV() {
    if (!S.columns.length || !S.rows.length) return;
    let csv =
      S.columns.map((c) => '"' + csvEsc(c) + '"').join(',') + '\n';
    S.rows.forEach((r) => {
      csv +=
        S.columns
          .map((c) => '"' + csvEsc(r[c] !== undefined ? String(r[c]) : '') + '"')
          .join(',') + '\n';
    });
    doDownload(csv, 'data-extract.csv', 'text/csv;charset=utf-8');
  }

  function exportJSON() {
    if (!S.columns.length || !S.rows.length) return;
    doDownload(
      JSON.stringify(S.rows, null, 2),
      'data-extract.json',
      'application/json;charset=utf-8'
    );
  }

  function csvEsc(s) {
    return String(s).replace(/"/g, '""');
  }

  /**
   * Send file data to background worker for download.
   * Content scripts in MV3 cannot reliably trigger Blob downloads,
   * so we relay via the service worker.
   */
  function doDownload(content, filename, mimeType) {
    try {
      const blob = new Blob([content], { type: mimeType });
      const reader = new FileReader();
      reader.onloadend = () => {
        try {
          chrome.runtime.sendMessage({
            action: 'download',
            dataUrl: reader.result,
            filename: filename,
          });
        } catch (e) {
          // Fallback: direct Blob download
          fallbackDownload(content, filename, mimeType);
        }
      };
      reader.onerror = () => fallbackDownload(content, filename, mimeType);
      reader.readAsDataURL(blob);
    } catch (e) {
      fallbackDownload(content, filename, mimeType);
    }
  }

  /** Fallback: create a Blob URL and click an anchor. */
  function fallbackDownload(content, filename, mimeType) {
    try {
      const blob = new Blob([content], { type: mimeType + ';charset=utf-8' });
      // Use innerHTML to create anchor that fires in the page context
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(blob);
      }, 200);
    } catch (e) {
      console.warn('[DataExtractor] Download failed:', e);
    }
  }

  /* ================================================================
     PAGINATION
     ================================================================ */

  function startPageMark() {
    S.markingPage = true;
    placeHighlight(HIGHLIGHTS.hover, null);
    showToast('请点击页面中的「下一页」按钮');
  }

  async function autoPaginate() {
    if (!S.pageBtnSelector) {
      // Try to auto-detect common pagination selectors
      const auto = detectPageButton();
      if (auto) {
        S.pageBtnSelector = makeSelector(auto);
        showToast('自动识别翻页按钮');
      } else {
        showToast('请先点击「标记翻页」选择翻页按钮');
        return;
      }
    }

    if (!S.selectedSelector) {
      showToast('请先点击一个数据元素');
      return;
    }

    showToast('正在自动翻页...');

    // Accumulate current page data
    const allRows = [...S.rows];
    let page = 1;
    const MAX_PAGES = 30;

    while (page < MAX_PAGES) {
      const btn = findPageButton();
      if (!btn || isDisabled(btn)) {
        break;
      }

      btn.click();
      await waitForPageUpdate();

      // Re-query target element and find similar on new DOM
      const target = document.querySelector(S.selectedSelector);
      if (!target) break;

      const candidates = findSimilar(target);
      if (!candidates.length) break;

      const { rows } = extractAll(candidates);
      if (!rows.length) break;
      allRows.push(...rows);
      page++;

      // Update overlay incrementally
      S.rows = allRows;
      S.totalPages = page + 1;
      const ov = document.querySelector('.data-extractor-overlay');
      if (ov && ov.style.display !== 'none') {
        renderTable(ov);
      }
    }

    S.rows = allRows;
    S.totalPages = page + 1;
    const ov = document.querySelector('.data-extractor-overlay');
    if (ov) renderTable(ov);

    showToast(
      '翻页完成！共 ' +
        allRows.length +
        ' 条数据（' +
        (page + 1) +
        ' 页）'
    );
  }

  /** Try to find a "next page" button automatically. */
  function detectPageButton() {
    const texts = [
      '下一页',
      'Next',
      'NEXT',
      'next',
      '»',
      '›',
      '→',
      '>',
    ];
    const selectors = [
      '[rel="next"]',
      '.next',
      '.next-page',
      '.pagination .next a',
      '.pagination a.next',
      'a.next',
      'button.next',
      '[aria-label="Next"]',
      '[aria-label*="next" i]',
      '.page-item.next a',
      '.page-item.next',
    ];

    // Try selectors first
    for (const sel of selectors) {
      try {
        const el = document.querySelector(sel);
        if (el && el.offsetParent !== null) return el;
      } catch (_) {
        /* skip invalid selectors */
      }
    }

    // Try text content
    const candidates = document.querySelectorAll('a, button, span[role="button"]');
    for (const el of candidates) {
      const t = (el.textContent || '').trim();
      if (texts.includes(t) && el.offsetParent !== null) {
        return el;
      }
    }

    return null;
  }

  function findPageButton() {
    if (!S.pageBtnSelector) return null;
    try {
      const el = document.querySelector(S.pageBtnSelector);
      if (el && el.offsetParent !== null) return el;
    } catch (_) {
      /* selector invalid after DOM change */
    }
    return detectPageButton();
  }

  function isDisabled(el) {
    return (
      el.disabled ||
      el.classList.contains('disabled') ||
      el.getAttribute('aria-disabled') === 'true' ||
      el.closest('.disabled') !== null
    );
  }

  function waitForPageUpdate() {
    return new Promise((resolve) => {
      let timer = setTimeout(resolve, 2500);

      const obs = new MutationObserver(() => {
        clearTimeout(timer);
        timer = setTimeout(resolve, 700);
      });

      obs.observe(document.body, { childList: true, subtree: true });

      // Hard timeout at 10 seconds
      setTimeout(() => {
        obs.disconnect();
        resolve();
      }, 10000);
    });
  }

  /* ================================================================
     TOAST
     ================================================================ */

  function showToast(msg) {
    let t = document.querySelector('.data-extractor-toast');
    if (!t) {
      t = document.createElement('div');
      t.className = 'data-extractor-toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.display = 'block';
    clearTimeout(t._hide);
    t._hide = setTimeout(() => {
      t.style.display = 'none';
    }, 3000);
  }

  /* ================================================================
     ACTIVATE / DEACTIVATE
     ================================================================ */

  function activate() {
    if (S.active) return;
    S.active = true;

    // Ensure highlight elements exist
    if (!HIGHLIGHTS.hover) HIGHLIGHTS.hover = createHighlight('#2196F3');
    if (!HIGHLIGHTS.selected) HIGHLIGHTS.selected = createHighlight('#34A853');

    enableCursor();

    document.addEventListener('mousemove', onMouseMove, true);
    document.addEventListener('click', onClick, true);
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('scroll', onScroll, true);

    showToast('选择模式已启动 — 悬停预览，点击提取数据');
  }

  function deactivate() {
    if (!S.active) return;
    S.active = false;
    S.markingPage = false;
    S.hoveredEl = null;

    disableCursor();

    // Remove highlights
    if (HIGHLIGHTS.hover) {
      HIGHLIGHTS.hover.remove();
      HIGHLIGHTS.hover = null;
    }
    if (HIGHLIGHTS.selected) {
      HIGHLIGHTS.selected.remove();
      HIGHLIGHTS.selected = null;
    }

    document.removeEventListener('mousemove', onMouseMove, true);
    document.removeEventListener('click', onClick, true);
    document.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('scroll', onScroll, true);

    hideOverlay();
  }

  /* ================================================================
     MESSAGE HANDLER
     ================================================================ */

  chrome.runtime.onMessage.addListener((msg, sender, respond) => {
    switch (msg.action) {
      case 'activate':
        activate();
        respond({ active: true });
        break;
      case 'deactivate':
        deactivate();
        respond({ active: false });
        break;
      case 'getState':
        respond({ active: S.active });
        break;
      default:
        return false; // not handled
    }
    return true; // keep channel open in case respond is async
  });

  /* ================================================================
     INIT (passive — only sets up message listener)
     ================================================================ */
  console.log('[DataExtractor] Content script loaded (passive mode)');
})();
