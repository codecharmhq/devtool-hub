// ============================================================
// Tailwind Inspector v1.0.0 — Content Script
// Reverse-engineers computed CSS styles into Tailwind utility
// classes via a floating inspector panel.
// ============================================================

// ------------------------------------------------------------------
// 1. TAILWIND CONFIGURATION DATABASE
// ------------------------------------------------------------------

const TAILWIND = {
  // ---- Color Palette: 20 colors x 11 shades each ----
  COLORS: {
    slate:   {50:'#f8fafc',100:'#f1f5f9',200:'#e2e8f0',300:'#cbd5e1',400:'#94a3b8',500:'#64748b',600:'#475569',700:'#334155',800:'#1e293b',900:'#0f172a',950:'#020617'},
    gray:    {50:'#f9fafb',100:'#f3f4f6',200:'#e5e7eb',300:'#d1d5db',400:'#9ca3af',500:'#6b7280',600:'#4b5563',700:'#374151',800:'#1f2937',900:'#111827',950:'#030712'},
    zinc:    {50:'#fafafa',100:'#f4f4f5',200:'#e4e4e7',300:'#d4d4d8',400:'#a1a1aa',500:'#71717a',600:'#52525b',700:'#3f3f46',800:'#27272a',900:'#18181b',950:'#09090b'},
    neutral: {50:'#fafafa',100:'#f5f5f5',200:'#e5e5e5',300:'#d4d4d4',400:'#a3a3a3',500:'#737373',600:'#525252',700:'#404040',800:'#262626',900:'#171717',950:'#0a0a0a'},
    stone:   {50:'#fafaf9',100:'#f5f5f4',200:'#e7e5e4',300:'#d6d3d1',400:'#a8a29e',500:'#78716c',600:'#57534e',700:'#44403c',800:'#292524',900:'#1c1917',950:'#0c0a09'},
    red:     {50:'#fef2f2',100:'#fee2e2',200:'#fecaca',300:'#fca5a5',400:'#f87171',500:'#ef4444',600:'#dc2626',700:'#b91c1c',800:'#991b1b',900:'#7f1d1d',950:'#450a0a'},
    orange:  {50:'#fff7ed',100:'#ffedd5',200:'#fed7aa',300:'#fdba74',400:'#fb923c',500:'#f97316',600:'#ea580c',700:'#c2410c',800:'#9a3412',900:'#7c2d12',950:'#431407'},
    amber:   {50:'#fffbeb',100:'#fef3c7',200:'#fde68a',300:'#fcd34d',400:'#fbbf24',500:'#f59e0b',600:'#d97706',700:'#b45309',800:'#92400e',900:'#78350f',950:'#451a03'},
    yellow:  {50:'#fefce8',100:'#fef9c3',200:'#fef08a',300:'#fde047',400:'#facc15',500:'#eab308',600:'#ca8a04',700:'#a16207',800:'#854d0e',900:'#713f12',950:'#422006'},
    lime:    {50:'#f7fee7',100:'#ecfccb',200:'#d9f99d',300:'#bef264',400:'#a3e635',500:'#84cc16',600:'#65a30d',700:'#4d7c0f',800:'#3f6212',900:'#365314',950:'#1a2e05'},
    green:   {50:'#f0fdf4',100:'#dcfce7',200:'#bbf7d0',300:'#86efac',400:'#4ade80',500:'#22c55e',600:'#16a34a',700:'#15803d',800:'#166534',900:'#14532d',950:'#052e16'},
    emerald: {50:'#ecfdf5',100:'#d1fae5',200:'#a7f3d0',300:'#6ee7b7',400:'#34d399',500:'#10b981',600:'#059669',700:'#047857',800:'#065f46',900:'#064e3b',950:'#022c22'},
    teal:    {50:'#f0fdfa',100:'#ccfbf1',200:'#99f6e4',300:'#5eead4',400:'#2dd4bf',500:'#14b8a6',600:'#0d9488',700:'#0f766e',800:'#115e59',900:'#134e4a',950:'#042f2e'},
    cyan:    {50:'#ecfeff',100:'#cffafe',200:'#a5f3fc',300:'#67e8f9',400:'#22d3ee',500:'#06b6d4',600:'#0891b2',700:'#0e7490',800:'#155e75',900:'#164e63',950:'#083344'},
    sky:     {50:'#f0f9ff',100:'#e0f2fe',200:'#bae6fd',300:'#7dd3fc',400:'#38bdf8',500:'#0ea5e9',600:'#0284c7',700:'#0369a1',800:'#075985',900:'#0c4a6e',950:'#082f49'},
    blue:    {50:'#eff6ff',100:'#dbeafe',200:'#bfdbfe',300:'#93c5fd',400:'#60a5fa',500:'#3b82f6',600:'#2563eb',700:'#1d4ed8',800:'#1e40af',900:'#1e3a8a',950:'#172554'},
    indigo:  {50:'#eef2ff',100:'#e0e7ff',200:'#c7d2fe',300:'#a5b4fc',400:'#818cf8',500:'#6366f1',600:'#4f46e5',700:'#4338ca',800:'#3730a3',900:'#312e81',950:'#1e1b4b'},
    violet:  {50:'#f5f3ff',100:'#ede9fe',200:'#ddd6fe',300:'#c4b5fd',400:'#a78bfa',500:'#8b5cf6',600:'#7c3aed',700:'#6d28d9',800:'#5b21b6',900:'#4c1d95',950:'#2e1065'},
    purple:  {50:'#faf5ff',100:'#f3e8ff',200:'#e9d5ff',300:'#d8b4fe',400:'#c084fc',500:'#a855f7',600:'#9333ea',700:'#7e22ce',800:'#6b21a8',900:'#581c87',950:'#3b0764'},
    fuchsia: {50:'#fdf4ff',100:'#fae8ff',200:'#f5d0fe',300:'#f0abfc',400:'#e879f9',500:'#d946ef',600:'#c026d3',700:'#a21caf',800:'#86198f',900:'#701a75',950:'#4a044e'},
    pink:    {50:'#fdf2f8',100:'#fce7f3',200:'#fbcfe8',300:'#f9a8d4',400:'#f472b6',500:'#ec4899',600:'#db2777',700:'#be185d',800:'#9d174d',900:'#831843',950:'#500724'},
    rose:    {50:'#fff1f2',100:'#ffe4e6',200:'#fecdd3',300:'#fda4af',400:'#fb7185',500:'#f43f5e',600:'#e11d48',700:'#be123c',800:'#9f1239',900:'#881337',950:'#4c0519'}
  },

  // ---- Spacing Scale (rem) ----
  SPACING: {
    0:0,   0.5:0.125,  1:0.25,   1.5:0.375,  2:0.5,
    2.5:0.625,  3:0.75,   3.5:0.875,  4:1,      5:1.25,
    6:1.5,    7:1.75,   8:2,      9:2.25,   10:2.5,
    11:2.75,  12:3,     14:3.5,   16:4,     20:5,
    24:6,     28:7,     32:8,     36:9,     40:10,
    44:11,    48:12,    52:13,    56:14,    60:15,
    64:16,    72:18,    80:20,    96:24
  },

  // ---- Font Sizes (rem) ----
  FONT_SIZES: {
    'xs':0.75, 'sm':0.875, 'base':1, 'lg':1.125, 'xl':1.25,
    '2xl':1.5, '3xl':1.875, '4xl':2.25, '5xl':3, '6xl':3.75,
    '7xl':4.5, '8xl':6, '9xl':8
  },

  // ---- Line Heights ----
  LINE_HEIGHTS: {
    'none':1, 'tight':1.25, 'snug':1.375, 'normal':1.5,
    'relaxed':1.625, 'loose':2,
    '3':0.75, '4':1, '5':1.25, '6':1.5, '7':1.75,
    '8':2, '9':2.25, '10':2.5
  },

  // ---- Border Radius (rem) ----
  BORDER_RADIUS: {
    'none':0, 'sm':0.125, 'DEFAULT':0.25, 'md':0.375,
    'lg':0.5, 'xl':0.75, '2xl':1, '3xl':1.5, 'full':9999
  },

  // ---- Font Weights ----
  FONT_WEIGHTS: {
    'thin':100, 'extralight':200, 'light':300, 'normal':400,
    'medium':500, 'semibold':600, 'bold':700, 'extrabold':800,
    'black':900
  },

  // ---- Letter Spacing (em) ----
  LETTER_SPACING: {
    'tighter':-0.05, 'tight':-0.025, 'normal':0,
    'wide':0.025, 'wider':0.05, 'widest':0.1
  },

  // ---- Opacity Values ----
  OPACITY: {
    '0':0, '5':0.05, '10':0.1, '15':0.15, '20':0.2,
    '25':0.25, '30':0.3, '35':0.35, '40':0.4, '45':0.45,
    '50':0.5, '55':0.55, '60':0.6, '65':0.65, '70':0.7,
    '75':0.75, '80':0.8, '85':0.85, '90':0.9, '95':0.95,
    '100':1
  },

  // ---- Z-Index Values ----
  Z_INDEX: {
    '0':0, '10':10, '20':20, '30':30, '40':40, '50':50,
    'auto':'auto'
  },

  // ---- Box Shadows ----
  SHADOWS: {
    'sm': '0 1px 2px 0 rgba(0,0,0,0.05)',
    'DEFAULT': '0 1px 3px 0 rgba(0,0,0,0.1), 0 1px 2px -1px rgba(0,0,0,0.1)',
    'md': '0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1)',
    'lg': '0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -4px rgba(0,0,0,0.1)',
    'xl': '0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)',
    '2xl': '0 25px 50px -12px rgba(0,0,0,0.25)',
    'inner': 'inset 0 2px 4px 0 rgba(0,0,0,0.05)',
    'none': '0 0 transparent'
  },

  // ---- Display Values ----
  DISPLAY_MAP: {
    'none': 'hidden', 'block': 'block', 'inline-block': 'inline-block',
    'inline': 'inline', 'flex': 'flex', 'inline-flex': 'inline-flex',
    'grid': 'grid', 'inline-grid': 'inline-grid',
    'flow-root': 'flow-root', 'contents': 'contents',
    'table': 'table', 'table-cell': 'table-cell', 'table-row': 'table-row'
  },

  // ---- Position Values ----
  POSITION_MAP: {
    'static': 'static', 'fixed': 'fixed', 'absolute': 'absolute',
    'relative': 'relative', 'sticky': 'sticky'
  },

  // ---- Overflow Values ----
  OVERFLOW_MAP: {
    'visible': 'overflow-visible', 'hidden': 'overflow-hidden',
    'clip': 'overflow-clip', 'scroll': 'overflow-scroll',
    'auto': 'overflow-auto'
  },

  // ---- Cursor Values ----
  CURSOR_MAP: {
    'auto': 'cursor-auto', 'default': 'cursor-default',
    'pointer': 'cursor-pointer', 'wait': 'cursor-wait',
    'text': 'cursor-text', 'move': 'cursor-move',
    'not-allowed': 'cursor-not-allowed', 'crosshair': 'cursor-crosshair',
    'help': 'cursor-help', 'grab': 'cursor-grab', 'grabbing': 'cursor-grabbing'
  },

  // ---- White Space Values ----
  WHITESPACE_MAP: {
    'normal': 'whitespace-normal', 'nowrap': 'whitespace-nowrap',
    'pre': 'whitespace-pre', 'pre-line': 'whitespace-pre-line',
    'pre-wrap': 'whitespace-pre-wrap'
  },

  // ---- Text Align ----
  TEXT_ALIGN_MAP: {
    'left': 'text-left', 'center': 'text-center', 'right': 'text-right',
    'justify': 'text-justify', 'start': 'text-start', 'end': 'text-end'
  },

  // ---- Vertical Align ----
  VERTICAL_ALIGN_MAP: {
    'baseline': 'align-baseline', 'top': 'align-top',
    'middle': 'align-middle', 'bottom': 'align-bottom',
    'text-top': 'align-text-top', 'text-bottom': 'align-text-bottom',
    'sub': 'align-sub', 'super': 'align-super'
  },

  // ---- Flex Direction ----
  FLEX_DIRECTION: {
    'row': 'flex-row', 'row-reverse': 'flex-row-reverse',
    'column': 'flex-col', 'column-reverse': 'flex-col-reverse'
  },

  // ---- Flex Wrap ----
  FLEX_WRAP: {
    'nowrap': 'flex-nowrap', 'wrap': 'flex-wrap',
    'wrap-reverse': 'flex-wrap-reverse'
  },

  // ---- Align Items ----
  ALIGN_ITEMS: {
    'start': 'items-start', 'end': 'items-end',
    'center': 'items-center', 'baseline': 'items-baseline',
    'stretch': 'items-stretch'
  },

  // ---- Justify Content ----
  JUSTIFY_CONTENT: {
    'start': 'justify-start', 'end': 'justify-end',
    'center': 'justify-center', 'between': 'justify-between',
    'around': 'justify-around', 'evenly': 'justify-evenly'
  },

  // ---- Align Content ----
  ALIGN_CONTENT: {
    'start': 'content-start', 'end': 'content-end',
    'center': 'content-center', 'between': 'content-between',
    'around': 'content-around', 'evenly': 'content-evenly'
  },

  // ---- Justify Items ----
  JUSTIFY_ITEMS: {
    'start': 'justify-items-start', 'end': 'justify-items-end',
    'center': 'justify-items-center', 'stretch': 'justify-items-stretch'
  },

  // ---- Justify Self ----
  JUSTIFY_SELF: {
    'auto': 'justify-self-auto', 'start': 'justify-self-start',
    'end': 'justify-self-end', 'center': 'justify-self-center',
    'stretch': 'justify-self-stretch'
  },

  // ---- Align Self ----
  ALIGN_SELF: {
    'auto': 'self-auto', 'start': 'self-start', 'end': 'self-end',
    'center': 'self-center', 'stretch': 'self-stretch',
    'baseline': 'self-baseline'
  },

  // ---- Flex Grow/Shrink ----
  FLEX_GROW: { '0':'flex-grow-0', '1':'flex-grow' },
  FLEX_SHRINK: { '0':'flex-shrink-0', '1':'flex-shrink' },

  // ---- Grid Template Columns (simplified) ----
  GRID_COLS: {
    'none':'grid-cols-none', '1':'grid-cols-1', '2':'grid-cols-2',
    '3':'grid-cols-3', '4':'grid-cols-4', '5':'grid-cols-5',
    '6':'grid-cols-6', '7':'grid-cols-7', '8':'grid-cols-8',
    '9':'grid-cols-9', '10':'grid-cols-10', '11':'grid-cols-11',
    '12':'grid-cols-12'
  },

  // ---- Grid Template Rows (simplified) ----
  GRID_ROWS: {
    'none':'grid-rows-none', '1':'grid-rows-1', '2':'grid-rows-2',
    '3':'grid-rows-3', '4':'grid-rows-4', '5':'grid-rows-5',
    '6':'grid-rows-6'
  },

  // ---- Object Fit ----
  OBJECT_FIT: {
    'contain':'object-contain', 'cover':'object-cover',
    'fill':'object-fill', 'none':'object-none',
    'scale-down':'object-scale-down'
  },

  // ---- Object Position ----
  OBJECT_POSITION: {
    'bottom':'object-bottom', 'center':'object-center',
    'left':'object-left', 'left-bottom':'object-left-bottom',
    'left-top':'object-left-top', 'right':'object-right',
    'right-bottom':'object-right-bottom',
    'right-top':'object-right-top', 'top':'object-top'
  }
};


// ------------------------------------------------------------------
// 2. UTILITY FUNCTIONS
// ------------------------------------------------------------------

/** Parse a pixel value like "16px" → 16, or "0" → 0 */
function parsePx(value) {
  if (typeof value === 'number') return value;
  if (!value) return 0;
  const m = String(value).match(/^([\d.]+)px$/);
  return m ? parseFloat(m[1]) : parseFloat(value) || 0;
}

/** Parse a rem value like "1.5rem" → 1.5 */
function parseRem(value) {
  if (!value) return 0;
  const m = String(value).match(/^([\d.]+)rem$/);
  return m ? parseFloat(m[1]) : 0;
}

/** Parse an em value like "0.025em" → 0.025 */
function parseEm(value) {
  if (!value) return 0;
  const m = String(value).match(/^([\d.-]+)em$/);
  return m ? parseFloat(m[1]) : 0;
}

/** Parse rgb/rgba string → {r,g,b,a} */
function parseRgb(str) {
  if (!str) return null;
  const m = str.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)$/);
  if (!m) return null;
  return { r: +m[1], g: +m[2], b: +m[3], a: m[4] !== undefined ? +m[4] : 1 };
}

/** Hex → {r,g,b} */
function hexToRgb(hex) {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return m ? { r: parseInt(m[1],16), g: parseInt(m[2],16), b: parseInt(m[3],16) } : null;
}

/** Euclidean distance in RGB space */
function colorDist(a, b) {
  return Math.sqrt((a.r-b.r)**2 + (a.g-b.g)**2 + (a.b-b.b)**2);
}

/** Get current root font-size in px */
function getRootFontSize() {
  return parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
}

/**
 * Pre-compute all Tailwind colors in RGB for fast comparison.
 * Returns [{colorName, shade, r, g, b}, ...]
 */
function buildColorLookup() {
  const lookup = [];
  for (const [name, shades] of Object.entries(TAILWIND.COLORS)) {
    for (const [shade, hex] of Object.entries(shades)) {
      const rgb = hexToRgb(hex);
      if (rgb) lookup.push({ colorName: name, shade: +shade, ...rgb });
    }
  }
  return lookup;
}
const COLOR_LOOKUP = buildColorLookup();

/** Find the closest Tailwind color to a given (r,g,b) */
function findClosestColor(r, g, b) {
  let best = null, bestDist = Infinity;
  for (const c of COLOR_LOOKUP) {
    const d = colorDist(c, {r,g,b});
    if (d < bestDist) { bestDist = d; best = c; }
  }
  // Only return if distance is reasonable (under ~60 in RGB space)
  return bestDist < 60 ? best : null;
}

/**
 * Find closest match in a rem-based scale.
 * @param {number} remValue - value in rem
 * @param {Object} scale - map of key→rem
 * @returns {string|null} the matching key
 */
function findClosestInScale(remValue, scale) {
  let bestKey = null, bestDiff = Infinity;
  for (const [key, val] of Object.entries(scale)) {
    const diff = Math.abs(remValue - val);
    if (diff < bestDiff) { bestDiff = diff; bestKey = key; }
  }
  // reject if too far (threshold depends on scale granularity)
  return bestDiff < 0.1 ? bestKey : null;
}

/** Match a px value to the spacing scale → canonical key */
function spacingFromPx(pxValue, rootFs) {
  const rem = pxValue / rootFs;
  return findClosestInScale(rem, TAILWIND.SPACING);
}

/** Build a spacing class name: p-*, pt-*, px-*, etc. */
function buildSpacingClass(prefix, sides, rootFs) {
  // sides: { top, right, bottom, left } in px
  const vals = {};
  for (const [side, px] of Object.entries(sides)) {
    vals[side] = spacingFromPx(px, rootFs);
  }
  // All sides same → single class
  if (vals.top === vals.right && vals.right === vals.bottom && vals.bottom === vals.left && vals.top !== null) {
    return [prefix + vals.top];
  }
  // Top=bottom, left=right
  const classes = [];
  if (vals.top === vals.bottom && vals.top !== null) classes.push(prefix + 'y-' + vals.top);
  if (vals.left === vals.right && vals.left !== null) classes.push(prefix + 'x-' + vals.left);
  // Individual
  if (vals.top !== null && !(vals.top === vals.bottom && classes.length)) classes.push(prefix + 't-' + vals.top);
  if (vals.right !== null && !(vals.right === vals.left && classes.length)) classes.push(prefix + 'r-' + vals.right);
  if (vals.bottom !== null && !(vals.bottom === vals.top && classes.length)) classes.push(prefix + 'b-' + vals.bottom);
  if (vals.left !== null && !(vals.left === vals.right && classes.length)) classes.push(prefix + 'l-' + vals.left);
  return classes;
}

/** Normalize a shadow string for comparison */
function normalizeShadow(shadow) {
  return shadow.replace(/\s+/g, ' ').replace(/,\s+/g, ', ').trim().toLowerCase();
}

// Pre-compute normalized shadow map
const SHADOW_MAP = {};
for (const [key, val] of Object.entries(TAILWIND.SHADOWS)) {
  SHADOW_MAP[normalizeShadow(val)] = key;
}


// ------------------------------------------------------------------
// 3. ELEMENT ANALYSIS ENGINE
// ------------------------------------------------------------------

const TW_CLASS_PATTERN = /^(?:(?:[mp][trblxy]?|gap|w|h|min-w|max-w|min-h|max-h|text|font|leading|tracking|bg|border|rounded|shadow|opacity|z|flex|grid|col|row|items|justify|content|self|order|gap|space|inset|top|right|bottom|left|overflow|cursor|select|blur|brightness|contrast|grayscale|hue-rotate|invert|saturate|sepia|transition|delay|duration|ease|animate|ring|outline|divide|placeholder|caret|accent|scroll|list|break|whitespace|truncate|underline|line-through|no-underline|uppercase|lowercase|capitalize|normal-case|italic|not-italic|antialiased|subpixel-antialiased|static|fixed|absolute|relative|sticky|visible|invisible|hidden|block|inline|inline-block|flow-root|flex|inline-flex|grid|inline-grid|table|table-caption|table-cell|table-column|table-column-group|table-footer-group|table-header-group|table-row-group|table-row|contents|list-item|float|clear|object|sr-only|not-sr-only|box-border|box-content|origin|rotate|scale|skew|translate|transform|filter|backdrop|will-change|resize|appearance|columns|break-before|break-inside|break-after|isolate|isolation|col-span|col-start|col-end|row-span|row-start|row-end|auto-cols|auto-rows|basis)-\S+/;

/**
 * Check if a class name looks like a Tailwind utility class.
 */
function isTailwindClass(name) {
  return TW_CLASS_PATTERN.test(name);
}

/**
 * Main analysis: given a DOM element, produce the set of matching
 * Tailwind utility classes by category.
 *
 * @param {Element} el
 * @param {Object}  options
 * @returns {{ category: string, classes: { className: string, property: string, value: string }[] }}
 */
function analyzeElement(el, options = {}) {
  const cs = getComputedStyle(el);
  const rootFs = getRootFontSize();
  const results = [];

  // Helper to add a result
  function add(category, className, property, value) {
    results.push({ category, className, property, value });
  }

  // --------------- Layout ---------------
  // Display
  const display = cs.display;
  if (TAILWIND.DISPLAY_MAP[display]) {
    add('Layout', TAILWIND.DISPLAY_MAP[display], 'display', display);
  }

  // Position
  const position = cs.position;
  if (TAILWIND.POSITION_MAP[position]) {
    add('Layout', TAILWIND.POSITION_MAP[position], 'position', position);
  }

  // Overflow (on each axis)
  const overflowX = cs.overflowX;
  const overflowY = cs.overflowY;
  if (overflowX === overflowY && TAILWIND.OVERFLOW_MAP[overflowX]) {
    add('Layout', 'overflow-' + overflowX, 'overflow', overflowX);
  } else {
    if (TAILWIND.OVERFLOW_MAP[overflowX]) add('Layout', 'overflow-x-' + overflowX, 'overflow-x', overflowX);
    if (TAILWIND.OVERFLOW_MAP[overflowY]) add('Layout', 'overflow-y-' + overflowY, 'overflow-y', overflowY);
  }

  // Z-index
  const zIndex = cs.zIndex;
  if (zIndex !== 'auto' && zIndex !== '0') {
    add('Layout', 'z-' + zIndex, 'z-index', zIndex);
  }

  // --------------- Flex/Grid ---------------
  // Flex direction
  if (display === 'flex' || display === 'inline-flex') {
    const fd = cs.flexDirection;
    if (TAILWIND.FLEX_DIRECTION[fd]) {
      add('Flex/Grid', TAILWIND.FLEX_DIRECTION[fd], 'flex-direction', fd);
    }
    const fw = cs.flexWrap;
    if (TAILWIND.FLEX_WRAP[fw]) {
      add('Flex/Grid', TAILWIND.FLEX_WRAP[fw], 'flex-wrap', fw);
    }
    const fg = cs.flexGrow;
    if (fg !== '0') add('Flex/Grid', 'flex-grow', 'flex-grow', fg);
    const fs = cs.flexShrink;
    if (fs !== '1') add('Flex/Grid', 'flex-shrink-' + fs, 'flex-shrink', fs);
  }

  // Align items
  const ai = cs.alignItems;
  if (ai !== 'normal' && TAILWIND.ALIGN_ITEMS[ai]) {
    add('Flex/Grid', TAILWIND.ALIGN_ITEMS[ai], 'align-items', ai);
  }

  // Justify content
  const jc = cs.justifyContent;
  if (jc !== 'normal' && TAILWIND.JUSTIFY_CONTENT[jc]) {
    add('Flex/Grid', TAILWIND.JUSTIFY_CONTENT[jc], 'justify-content', jc);
  }

  // Gap
  const gap = cs.gap;
  if (gap !== 'normal' && gap !== '0px') {
    const gapRem = parsePx(gap) / rootFs;
    const gapKey = findClosestInScale(gapRem, TAILWIND.SPACING);
    if (gapKey) {
      const gapX = cs.columnGap, gapY = cs.rowGap;
      if (gapX === gapY) {
        add('Flex/Grid', 'gap-' + gapKey, 'gap', gap);
      } else {
        const gapXKey = findClosestInScale(parsePx(gapX)/rootFs, TAILWIND.SPACING);
        const gapYKey = findClosestInScale(parsePx(gapY)/rootFs, TAILWIND.SPACING);
        if (gapXKey) add('Flex/Grid', 'gap-x-' + gapXKey, 'column-gap', gapX);
        if (gapYKey) add('Flex/Grid', 'gap-y-' + gapYKey, 'row-gap', gapY);
      }
    }
  }

  // Grid columns
  if (display === 'grid' || display === 'inline-grid') {
    const gtc = cs.gridTemplateColumns;
    if (gtc && gtc.startsWith('repeat(')) {
      const m2 = gtc.match(/repeat\((\d+)/);
      if (m2 && TAILWIND.GRID_COLS[m2[1]]) {
        add('Flex/Grid', TAILWIND.GRID_COLS[m2[1]], 'grid-template-columns', gtc);
      }
    } else if (gtc && gtc !== 'none') {
      const count = gtc.split(/\s+/).filter(s => s && s !== 'none').length;
      if (TAILWIND.GRID_COLS[String(count)]) {
        add('Flex/Grid', TAILWIND.GRID_COLS[String(count)], 'grid-template-columns', gtc);
      }
    }
  }

  // --------------- Spacing ---------------
  // Padding
  const padTop = parsePx(cs.paddingTop);
  const padRight = parsePx(cs.paddingRight);
  const padBottom = parsePx(cs.paddingBottom);
  const padLeft = parsePx(cs.paddingLeft);
  const padClasses = buildSpacingClass('p', { top:padTop, right:padRight, bottom:padBottom, left:padLeft }, rootFs);
  for (const cls of padClasses) add('Spacing', cls, 'padding', '');

  // Margin
  const marginTop = parsePx(cs.marginTop);
  const marginRight = parsePx(cs.marginRight);
  const marginBottom = parsePx(cs.marginBottom);
  const marginLeft = parsePx(cs.marginLeft);
  const marClasses = buildSpacingClass('m', { top:marginTop, right:marginRight, bottom:marginBottom, left:marginLeft }, rootFs);
  for (const cls of marClasses) add('Spacing', cls, 'margin', '');

  // --------------- Sizing ---------------
  // Width
  const width = cs.width;
  if (width && !width.includes('auto') && width !== '0px') {
    const wPx = parsePx(width);
    if (wPx > 0) {
      const wRem = wPx / rootFs;
      const wKey = findClosestInScale(wRem, TAILWIND.SPACING);
      if (wKey) add('Sizing', 'w-' + wKey, 'width', width);
      else if (width === '100%') add('Sizing', 'w-full', 'width', width);
    }
  } else if (width === 'auto') {
    add('Sizing', 'w-auto', 'width', width);
  }

  // Height
  const height = cs.height;
  if (height && !height.includes('auto') && height !== '0px') {
    const hPx = parsePx(height);
    if (hPx > 0) {
      const hRem = hPx / rootFs;
      const hKey = findClosestInScale(hRem, TAILWIND.SPACING);
      if (hKey) add('Sizing', 'h-' + hKey, 'height', height);
      else if (height === '100%') add('Sizing', 'h-full', 'height', height);
    }
  } else if (height === 'auto') {
    add('Sizing', 'h-auto', 'height', height);
  }

  // Min/Max width
  const minW = cs.minWidth;
  if (minW && minW !== '0px' && minW !== 'auto') {
    const mw = parsePx(minW);
    if (mw > 0) {
      const mwRem = mw / rootFs;
      const mwKey = findClosestInScale(mwRem, TAILWIND.SPACING);
      if (mwKey) add('Sizing', 'min-w-' + mwKey, 'min-width', minW);
    }
  }

  // --------------- Typography ---------------
  // Font size
  const fontSize = cs.fontSize;
  if (fontSize) {
    const fsPx = parsePx(fontSize);
    const fsRem = fsPx / rootFs;
    const fsKey = findClosestInScale(fsRem, TAILWIND.FONT_SIZES);
    if (fsKey) add('Typography', 'text-' + fsKey, 'font-size', fontSize);
  }

  // Font weight
  const fontWeight = cs.fontWeight;
  if (fontWeight && fontWeight !== '400') {
    const fw = parsePx(fontWeight) || parseInt(fontWeight);
    let bestFw = null, bestFwDiff = 100;
    for (const [name, val] of Object.entries(TAILWIND.FONT_WEIGHTS)) {
      const diff = Math.abs(fw - val);
      if (diff < bestFwDiff) { bestFwDiff = diff; bestFw = name; }
    }
    if (bestFw && bestFwDiff < 50) {
      add('Typography', 'font-' + bestFw, 'font-weight', fontWeight);
    }
  }

  // Text align
  const textAlign = cs.textAlign;
  if (textAlign && textAlign !== 'start' && TAILWIND.TEXT_ALIGN_MAP[textAlign]) {
    add('Typography', TAILWIND.TEXT_ALIGN_MAP[textAlign], 'text-align', textAlign);
  }

  // Line height
  const lineHeight = cs.lineHeight;
  if (lineHeight && lineHeight !== 'normal') {
    const lhVal = parseFloat(lineHeight);
    let bestLh = null, bestLhDiff = 10;
    for (const [name, val] of Object.entries(TAILWIND.LINE_HEIGHTS)) {
      const diff = Math.abs(lhVal - val);
      if (diff < bestLhDiff) { bestLhDiff = diff; bestLh = name; }
    }
    if (bestLh && bestLhDiff < 0.3) {
      add('Typography', 'leading-' + bestLh, 'line-height', lineHeight);
    }
  }

  // Letter spacing
  const letterSpacing = cs.letterSpacing;
  if (letterSpacing && letterSpacing !== '0px' && letterSpacing !== 'normal') {
    const lsEm = parseEm(letterSpacing);
    if (!isNaN(lsEm)) {
      let bestLs = null, bestLsDiff = 1;
      for (const [name, val] of Object.entries(TAILWIND.LETTER_SPACING)) {
        const diff = Math.abs(lsEm - val);
        if (diff < bestLsDiff) { bestLsDiff = diff; bestLs = name; }
      }
      if (bestLs && bestLsDiff < 0.03) {
        add('Typography', 'tracking-' + bestLs, 'letter-spacing', letterSpacing);
      }
    }
  }

  // Text color
  const color = cs.color;
  if (color && color !== 'rgb(0, 0, 0)' && color !== '#000000') {
    const parsed = parseRgb(color);
    if (parsed && !(parsed.r === 0 && parsed.g === 0 && parsed.b === 0)) {
      const match = findClosestColor(parsed.r, parsed.g, parsed.b);
      if (match) add('Typography', `text-${match.colorName}-${match.shade}`, 'color', color);
    }
  }

  // Text decoration & transform
  const td = cs.textDecorationLine;
  if (td === 'underline') add('Typography', 'underline', 'text-decoration', td);
  if (td === 'line-through') add('Typography', 'line-through', 'text-decoration', td);
  if (td === 'none' && (cs.textDecoration !== 'none')) {
    // don't emit no-underline unless element is an <a>
    if (el.tagName === 'A') add('Typography', 'no-underline', 'text-decoration', td);
  }

  const tt = cs.textTransform;
  if (tt === 'uppercase') add('Typography', 'uppercase', 'text-transform', tt);
  if (tt === 'lowercase') add('Typography', 'lowercase', 'text-transform', tt);
  if (tt === 'capitalize') add('Typography', 'capitalize', 'text-transform', tt);

  // Font style
  if (cs.fontStyle === 'italic') add('Typography', 'italic', 'font-style', 'italic');

  // Font family
  const ff = cs.fontFamily;
  if (ff) {
    const ffLower = ff.toLowerCase();
    if (ffLower.includes('mono')) add('Typography', 'font-mono', 'font-family', ff);
    else if (ffLower.includes('serif')) add('Typography', 'font-serif', 'font-family', ff);
    else if (ffLower.includes('sans') || ffLower.includes('arial') || ffLower.includes('helvetica')) add('Typography', 'font-sans', 'font-family', ff);
  }

  // --------------- Backgrounds ---------------
  const bgColor = cs.backgroundColor;
  if (bgColor && bgColor !== 'rgba(0, 0, 0, 0)' && bgColor !== 'transparent') {
    const parsed = parseRgb(bgColor);
    if (parsed) {
      // Check if it has meaningful alpha
      if (parsed.a !== undefined && parsed.a < 1) {
        // Semi-transparent bg (too complex for simple match, skip)
      }
      if (!(parsed.r === 0 && parsed.g === 0 && parsed.b === 0 && parsed.a === 0)) {
        const match = findClosestColor(parsed.r, parsed.g, parsed.b);
        if (match) add('Background', `bg-${match.colorName}-${match.shade}`, 'background-color', bgColor);
      }
    }
  }

  // --------------- Borders ---------------
  // Border radius
  const brTL = parsePx(cs.borderTopLeftRadius);
  const brTR = parsePx(cs.borderTopRightRadius);
  const brBL = parsePx(cs.borderBottomLeftRadius);
  const brBR = parsePx(cs.borderBottomRightRadius);
  const brValues = [brTL, brTR, brBL, brBR];
  const allSame = brValues.every(v => v === brValues[0]);
  if (brValues[0] > 0 && allSame) {
    const brRem = brValues[0] / rootFs;
    const brKey = findClosestInScale(brRem, TAILWIND.BORDER_RADIUS);
    if (brKey) add('Borders', brKey === 'DEFAULT' ? 'rounded' : 'rounded-' + brKey, 'border-radius', cs.borderTopLeftRadius);
  } else if (!allSame) {
    // individual corners
    const corners = { 'tl':brTL, 'tr':brTR, 'bl':brBL, 'br':brBR };
    for (const [corner, val] of Object.entries(corners)) {
      if (val > 0) {
        const crRem = val / rootFs;
        const crKey = findClosestInScale(crRem, TAILWIND.BORDER_RADIUS);
        if (crKey) add('Borders', 'rounded-' + corner + '-' + (crKey === 'DEFAULT' ? 'md' : crKey), 'border-radius', val + 'px');
      }
    }
  }

  // Border width
  const bt = parsePx(cs.borderTopWidth);
  const br = parsePx(cs.borderRightWidth);
  const bb = parsePx(cs.borderBottomWidth);
  const bl = parsePx(cs.borderLeftWidth);
  const bAll = [bt,br,bb,bl];
  const bAllSame = bAll.every(v => v === bAll[0]);

  if (bAll[0] > 0) {
    if (bAllSame) {
      add('Borders', bAll[0] === 1 ? 'border' : 'border-' + bAll[0], 'border-width', cs.borderTopWidth);
    } else {
      if (bt > 0) add('Borders', 'border-t-' + bt, 'border-top-width', cs.borderTopWidth);
      if (br > 0) add('Borders', 'border-r-' + br, 'border-right-width', cs.borderRightWidth);
      if (bb > 0) add('Borders', 'border-b-' + bb, 'border-bottom-width', cs.borderBottomWidth);
      if (bl > 0) add('Borders', 'border-l-' + bl, 'border-left-width', cs.borderLeftWidth);
    }
  }

  // Border color
  const bColor = cs.borderColor;
  if (bColor && !bColor.includes('rgb(0,0,0)') && !bColor.includes('currentcolor') && bAll[0] > 0) {
    const parsed = parseRgb(bColor);
    if (parsed) {
      const match = findClosestColor(parsed.r, parsed.g, parsed.b);
      if (match) add('Borders', `border-${match.colorName}-${match.shade}`, 'border-color', bColor);
    }
  }

  // --------------- Effects ---------------
  // Box shadow
  const shadow = cs.boxShadow;
  if (shadow && shadow !== 'none') {
    const norm = normalizeShadow(shadow);
    const found = SHADOW_MAP[norm];
    if (found === 'DEFAULT') add('Effects', 'shadow', 'box-shadow', shadow);
    else if (found) add('Effects', 'shadow-' + found, 'box-shadow', shadow);
    else if (shadow !== 'none') add('Effects', 'shadow', 'box-shadow', shadow);
  }

  // Opacity
  const opacity = cs.opacity;
  if (opacity && opacity !== '1') {
    const opVal = parseFloat(opacity);
    let bestOp = null, bestOpDiff = 1;
    for (const [key, val] of Object.entries(TAILWIND.OPACITY)) {
      const diff = Math.abs(opVal - val);
      if (diff < bestOpDiff) { bestOpDiff = diff; bestOp = key; }
    }
    if (bestOp && bestOpDiff < 0.06) {
      add('Effects', 'opacity-' + bestOp, 'opacity', opacity);
    }
  }

  // Cursor
  const cursor = cs.cursor;
  if (cursor && cursor !== 'auto' && TAILWIND.CURSOR_MAP[cursor]) {
    add('Effects', TAILWIND.CURSOR_MAP[cursor], 'cursor', cursor);
  }

  // --------------- Misc ---------------
  // Object fit
  const of = cs.objectFit;
  if (of && of !== 'none' && TAILWIND.OBJECT_FIT[of]) {
    add('Misc', TAILWIND.OBJECT_FIT[of], 'object-fit', of);
  }

  // Whitespace
  const ws = cs.whiteSpace;
  if (ws && ws !== 'normal' && TAILWIND.WHITESPACE_MAP[ws]) {
    add('Misc', TAILWIND.WHITESPACE_MAP[ws], 'white-space', ws);
  }

  // Align self
  const as = cs.alignSelf;
  if (as && as !== 'auto' && TAILWIND.ALIGN_SELF[as]) {
    add('Misc', TAILWIND.ALIGN_SELF[as], 'align-self', as);
  }

  // Vertical align
  const va = cs.verticalAlign;
  if (va && va !== 'baseline' && TAILWIND.VERTICAL_ALIGN_MAP[va]) {
    add('Misc', TAILWIND.VERTICAL_ALIGN_MAP[va], 'vertical-align', va);
  }

  return results;
}


// ------------------------------------------------------------------
// 4. OVERLAY + HIGHLIGHT
// ------------------------------------------------------------------

/**
 * Creates/resets the transparent overlay that captures mouse events.
 */
function createOverlay() {
  let overlay = document.getElementById('tw-inspector-overlay');
  if (overlay) return overlay;

  overlay = document.createElement('div');
  overlay.id = 'tw-inspector-overlay';
  overlay.style.cssText =
    'position:fixed;top:0;left:0;width:100%;height:100%;' +
    'z-index:2147483646;cursor:crosshair;' +
    'pointer-events:auto;';
  document.body.appendChild(overlay);
  return overlay;
}

function removeOverlay() {
  const el = document.getElementById('tw-inspector-overlay');
  if (el) el.remove();
}

/**
 * Highlight box that follows the hovered element.
 */
let highlightBox = null;

function createHighlight() {
  if (!highlightBox) {
    highlightBox = document.createElement('div');
    highlightBox.id = 'tw-inspector-highlight';
    highlightBox.style.cssText =
      'position:fixed;pointer-events:none;z-index:2147483645;' +
      'border:2px solid #6366f1;background:rgba(99,102,241,0.08);' +
      'transition:all 0.08s ease;border-radius:2px;';
    document.body.appendChild(highlightBox);
  }
}

function updateHighlight(el) {
  if (!highlightBox) return;
  const rect = el.getBoundingClientRect();
  highlightBox.style.left = rect.left + 'px';
  highlightBox.style.top = rect.top + 'px';
  highlightBox.style.width = rect.width + 'px';
  highlightBox.style.height = rect.height + 'px';
  highlightBox.style.display = 'block';
}

function removeHighlight() {
  if (highlightBox) {
    highlightBox.style.display = 'none';
  }
}


// ------------------------------------------------------------------
// 5. FLOATING INSPECTOR PANEL
// ------------------------------------------------------------------

let panelEl = null;

function createPanel() {
  if (panelEl) {
    panelEl.style.display = 'block';
    return panelEl;
  }

  panelEl = document.createElement('div');
  panelEl.id = 'tw-inspector-panel';
  panelEl.innerHTML = `
    <div class="tw-panel-header">
      <div class="tw-panel-title">
        <span class="tw-panel-icon">TW</span>
        <span class="tw-panel-label">Inspector</span>
      </div>
      <div class="tw-panel-actions">
        <button class="tw-btn tw-btn-copy" title="Copy all classes">📋</button>
        <button class="tw-btn tw-btn-pin" title="Pin element">📌</button>
        <button class="tw-btn tw-btn-close" title="Close (Esc)">✕</button>
      </div>
    </div>
    <div class="tw-panel-element">
      <span class="tw-tag" id="tw-el-tag"></span>
      <span class="tw-id" id="tw-el-id"></span>
    </div>
    <div class="tw-panel-classes" id="tw-el-classes"></div>
    <div class="tw-panel-divider"></div>
    <div class="tw-panel-results" id="tw-el-results"></div>
    <div class="tw-panel-footer">
      <span class="tw-count" id="tw-result-count">0 classes</span>
      <span class="tw-hint">Esc to exit</span>
    </div>
  `;

  // --- Styles ---
  const style = document.createElement('style');
  style.textContent = `
    #tw-inspector-panel {
      all: initial;
      position: fixed;
      z-index: 2147483647;
      min-width: 260px;
      max-width: 380px;
      max-height: 70vh;
      overflow-y: auto;
      background: #1e1e2e;
      border: 1px solid #313244;
      border-radius: 10px;
      box-shadow: 0 25px 50px -12px rgba(0,0,0,0.6);
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
      font-size: 13px;
      line-height: 1.4;
      color: #cdd6f4;
      pointer-events: auto;
      user-select: text;
    }

    #tw-inspector-panel * {
      all: revert;
      box-sizing: border-box;
    }

    .tw-panel-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 12px;
      background: #181825;
      border-radius: 10px 10px 0 0;
      border-bottom: 1px solid #313244;
    }

    .tw-panel-title {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .tw-panel-icon {
      background: #6366f1;
      color: #fff;
      font-weight: 700;
      font-size: 10px;
      padding: 2px 6px;
      border-radius: 4px;
      letter-spacing: 0.5px;
    }

    .tw-panel-label {
      font-weight: 600;
      font-size: 12px;
      color: #a6adc8;
    }

    .tw-panel-actions {
      display: flex;
      gap: 4px;
    }

    .tw-btn {
      all: unset;
      cursor: pointer;
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 13px;
      line-height: 1;
      color: #9399b2;
      transition: all 0.15s;
    }

    .tw-btn:hover {
      background: #313244;
      color: #cdd6f4;
    }
    .tw-btn:active { transform: scale(0.92); }
    .tw-btn.tw-btn-pin.active { color: #f5c2e7; }

    .tw-panel-element {
      padding: 8px 12px 4px;
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .tw-tag {
      display: inline-block;
      background: #45475a;
      color: #cdd6f4;
      font-family: 'SF Mono', 'Fira Code', 'Cascadia Code', monospace;
      font-size: 11px;
      font-weight: 600;
      padding: 2px 7px;
      border-radius: 4px;
      text-transform: lowercase;
    }

    .tw-id {
      color: #89b4fa;
      font-family: 'SF Mono', 'Fira Code', 'Cascadia Code', monospace;
      font-size: 11px;
    }

    .tw-panel-classes {
      padding: 4px 12px 6px;
    }

    .tw-panel-classes .tw-class-chip {
      display: inline-block;
      background: #313244;
      color: #a6e3a1;
      font-family: 'SF Mono', 'Fira Code', 'Cascadia Code', monospace;
      font-size: 10px;
      padding: 1px 6px;
      border-radius: 3px;
      margin: 1px 2px;
    }

    .tw-panel-divider {
      height: 1px;
      background: #313244;
      margin: 0 12px;
    }

    .tw-panel-results {
      padding: 6px 12px 8px;
    }

    .tw-result-category {
      margin-bottom: 6px;
    }

    .tw-category-label {
      display: block;
      font-size: 10px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: #6c7086;
      margin-bottom: 3px;
    }

    .tw-result-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 2px 4px;
      border-radius: 3px;
      cursor: pointer;
      transition: background 0.1s;
    }

    .tw-result-item:hover {
      background: #313244;
    }

    .tw-result-class {
      font-family: 'SF Mono', 'Fira Code', 'Cascadia Code', monospace;
      font-size: 11px;
      color: #89dceb;
    }

    .tw-result-value {
      font-size: 10px;
      color: #6c7086;
      margin-left: 8px;
      font-family: 'SF Mono', 'Fira Code', 'Cascadia Code', monospace;
    }

    .tw-panel-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 6px 12px 8px;
      border-top: 1px solid #313244;
    }

    .tw-count {
      font-size: 11px;
      color: #a6adc8;
    }

    .tw-hint {
      font-size: 10px;
      color: #585b70;
    }

    .tw-copy-toast {
      position: fixed;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: #a6e3a1;
      color: #1e1e2e;
      padding: 8px 20px;
      border-radius: 8px;
      font-weight: 600;
      font-size: 13px;
      z-index: 2147483647;
      box-shadow: 0 4px 12px rgba(0,0,0,0.4);
      animation: tw-fade-in 0.2s ease;
    }

    @keyframes tw-fade-in {
      from { opacity: 0; transform: translateX(-50%) translateY(10px); }
      to   { opacity: 1; transform: translateX(-50%) translateY(0); }
    }

    #tw-inspector-panel::-webkit-scrollbar {
      width: 4px;
    }
    #tw-inspector-panel::-webkit-scrollbar-track {
      background: transparent;
    }
    #tw-inspector-panel::-webkit-scrollbar-thumb {
      background: #45475a;
      border-radius: 2px;
    }
  `;

  document.head.appendChild(style);
  document.body.appendChild(panelEl);

  // --- Event handlers ---
  // Copy button
  panelEl.querySelector('.tw-btn-copy').addEventListener('click', () => {
    const allClasses = panelEl.querySelectorAll('.tw-result-class');
    const text = Array.from(allClasses).map(el => el.textContent).join(' ');
    if (text) {
      navigator.clipboard.writeText(text).then(() => {
        showToast('Copied ' + allClasses.length + ' classes');
      });
    }
  });

  // Pin button
  panelEl.querySelector('.tw-btn-pin').addEventListener('click', () => {
    inspector.togglePin();
  });

  // Close button
  panelEl.querySelector('.tw-btn-close').addEventListener('click', () => {
    inspector.deactivate();
  });

  // Make panel draggable
  makeDraggable(panelEl);

  return panelEl;
}

/** Show a toast notification */
function showToast(msg) {
  const existing = document.querySelector('.tw-copy-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'tw-copy-toast';
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; toast.style.transition = 'opacity 0.3s'; }, 1500);
  setTimeout(() => toast.remove(), 1800);
}

/** Make an element draggable */
function makeDraggable(el) {
  const header = el.querySelector('.tw-panel-header');
  let isDragging = false, startX, startY, origX, origY;

  header.style.cursor = 'grab';

  header.addEventListener('mousedown', (e) => {
    if (e.target.closest('.tw-btn')) return;
    isDragging = true;
    header.style.cursor = 'grabbing';
    const rect = el.getBoundingClientRect();
    startX = e.clientX;
    startY = e.clientY;
    origX = rect.left;
    origY = rect.top;
    e.preventDefault();
  });

  document.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    el.style.left = (origX + dx) + 'px';
    el.style.top = (origY + dy) + 'px';
  });

  document.addEventListener('mouseup', () => {
    if (isDragging) {
      isDragging = false;
      header.style.cursor = 'grab';
    }
  });
}

/** Position the panel near the element, keeping it within viewport */
function positionPanel(el, panel) {
  const rect = el.getBoundingClientRect();
  const pw = panel.offsetWidth || 300;
  const ph = panel.offsetHeight || 200;
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  let left, top;

  // Prefer positioning to the right
  if (rect.right + pw + 12 < vw) {
    left = rect.right + 8;
    top = rect.top;
  } else if (rect.left - pw - 12 > 0) {
    left = rect.left - pw - 8;
    top = rect.top;
  } else {
    left = Math.max(8, Math.min(vw - pw - 8, rect.right - pw / 2));
    top = rect.bottom + 8;
  }

  // Ensure within viewport vertically
  if (top + ph > vh - 8) {
    top = Math.max(8, vh - ph - 8);
  }
  if (top < 8) top = 8;

  panel.style.left = left + 'px';
  panel.style.top = top + 'px';
}

/** Update the panel with analysis results */
function updatePanel(element) {
  const panel = createPanel();

  // Element info
  const tag = panel.querySelector('#tw-el-tag');
  const idEl = panel.querySelector('#tw-el-id');
  const classesEl = panel.querySelector('#tw-el-classes');
  const resultsEl = panel.querySelector('#tw-el-results');
  const countEl = panel.querySelector('#tw-result-count');

  tag.textContent = element.tagName.toLowerCase();

  const id = element.id;
  idEl.textContent = id ? '#' + id : '';
  idEl.style.display = id ? '' : 'none';

  // Show existing Tailwind-like classes
  classesEl.innerHTML = '';
  const existingClasses = Array.from(element.classList);
  const twExisting = existingClasses.filter(c => isTailwindClass(c));
  for (const cls of twExisting) {
    const span = document.createElement('span');
    span.className = 'tw-class-chip';
    span.textContent = cls;
    classesEl.appendChild(span);
  }

  // Analyze computed styles
  const results = analyzeElement(element);

  // Group by category
  const grouped = {};
  for (const r of results) {
    if (!grouped[r.category]) grouped[r.category] = [];
    grouped[r.category].push(r);
  }

  resultsEl.innerHTML = '';
  let totalClasses = 0;

  const categoryOrder = ['Layout', 'Flex/Grid', 'Spacing', 'Sizing', 'Typography', 'Background', 'Borders', 'Effects', 'Misc'];

  for (const cat of categoryOrder) {
    if (!grouped[cat]) continue;
    const items = grouped[cat];
    totalClasses += items.length;

    const section = document.createElement('div');
    section.className = 'tw-result-category';

    const label = document.createElement('span');
    label.className = 'tw-category-label';
    label.textContent = cat;
    section.appendChild(label);

    for (const item of items) {
      const row = document.createElement('div');
      row.className = 'tw-result-item';

      const clsSpan = document.createElement('span');
      clsSpan.className = 'tw-result-class';
      clsSpan.textContent = item.className;
      row.appendChild(clsSpan);

      // Click to copy individual class
      row.addEventListener('click', () => {
        navigator.clipboard.writeText(item.className).then(() => {
          showToast('Copied: ' + item.className);
        });
      });

      if (item.value) {
        const valSpan = document.createElement('span');
        valSpan.className = 'tw-result-value';
        valSpan.textContent = item.value;
        row.appendChild(valSpan);
      }

      section.appendChild(row);
    }

    resultsEl.appendChild(section);
  }

  countEl.textContent = totalClasses + (twExisting.length ? ' (+' + twExisting.length + ' existing)' : '');

  // Position panel
  positionPanel(element, panel);

  // Update highlight
  updateHighlight(element);
}


// ------------------------------------------------------------------
// 6. INSPECTOR CONTROLLER
// ------------------------------------------------------------------

class TailwindInspector {
  constructor() {
    this.active = false;
    this.pinned = false;
    this.pinnedElement = null;
    this.currentElement = null;
    this.overlay = null;
    this._boundMouseMove = this._onMouseMove.bind(this);
    this._boundClick = this._onClick.bind(this);
    this._boundKeyDown = this._onKeyDown.bind(this);
    this._boundScroll = this._onScroll.bind(this);
    this._debounceTimer = null;
  }

  activate() {
    if (this.active) return;
    this.active = true;
    this.pinned = false;

    // Create overlay
    this.overlay = createOverlay();

    // Create highlight box
    createHighlight();

    // Create panel (hidden initially)
    createPanel();
    panelEl.style.display = 'none';

    // Add event listeners on overlay
    this.overlay.addEventListener('mousemove', this._boundMouseMove);
    this.overlay.addEventListener('click', this._boundClick);
    document.addEventListener('keydown', this._boundKeyDown);
    window.addEventListener('scroll', this._boundScroll, true);

    console.log('[Tailwind Inspector] Activated');
  }

  deactivate() {
    if (!this.active) return;
    this.active = false;
    this.pinned = false;
    this.pinnedElement = null;
    this.currentElement = null;

    removeOverlay();
    removeHighlight();
    if (panelEl) panelEl.style.display = 'none';

    document.removeEventListener('keydown', this._boundKeyDown);
    window.removeEventListener('scroll', this._boundScroll, true);

    console.log('[Tailwind Inspector] Deactivated');
  }

  togglePin() {
    this.pinned = !this.pinned;
    const btn = panelEl?.querySelector('.tw-btn-pin');
    if (btn) btn.classList.toggle('active', this.pinned);

    if (this.pinned && this.currentElement) {
      this.pinnedElement = this.currentElement;
    } else {
      this.pinnedElement = null;
    }
  }

  getStatus() {
    return { active: this.active, pinned: this.pinned };
  }

  _onMouseMove(e) {
    if (this.pinned) return;

    // Temporarily make overlay transparent to get element under cursor
    this.overlay.style.pointerEvents = 'none';
    const el = document.elementFromPoint(e.clientX, e.clientY);
    this.overlay.style.pointerEvents = 'auto';

    if (!el || el === this.overlay || el === panelEl || el.closest('#tw-inspector-panel')) return;
    if (el === this.currentElement) return;

    this.currentElement = el;

    // Debounce the analysis (50ms)
    if (this._debounceTimer) clearTimeout(this._debounceTimer);
    this._debounceTimer = setTimeout(() => {
      if (this.active && this.currentElement) {
        updatePanel(this.currentElement);
      }
    }, 50);
  }

  _onClick(e) {
    if (!this.active) return;

    // Pin on click
    if (this.currentElement && !this.pinned) {
      this.togglePin();
    }
  }

  _onKeyDown(e) {
    if (e.key === 'Escape') {
      if (this.pinned) {
        this.togglePin();
      } else {
        this.deactivate();
      }
      // Also tell popup if open
      chrome.runtime.sendMessage({ action: 'deactivated' }).catch(() => {});
    }
  }

  _onScroll() {
    if (this.pinned && this.pinnedElement) {
      updatePanel(this.pinnedElement);
    } else if (this.currentElement) {
      updateHighlight(this.currentElement);
    }
  }
}


// ------------------------------------------------------------------
// 7. MESSAGING
// ------------------------------------------------------------------

const inspector = new TailwindInspector();

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  switch (request.action) {
    case 'activate':
      inspector.activate();
      sendResponse({ status: 'ok', active: true });
      break;

    case 'deactivate':
      inspector.deactivate();
      sendResponse({ status: 'ok', active: false });
      break;

    case 'toggle':
      if (inspector.active) {
        inspector.deactivate();
        sendResponse({ status: 'ok', active: false });
      } else {
        inspector.activate();
        sendResponse({ status: 'ok', active: true });
      }
      break;

    case 'getStatus':
      sendResponse(inspector.getStatus());
      break;

    case 'copyClasses':
      if (inspector.currentElement) {
        const results = analyzeElement(inspector.currentElement);
        const text = results.map(r => r.className).join(' ');
        sendResponse({ classes: text, count: results.length });
      } else {
        sendResponse({ classes: '', count: 0 });
      }
      break;
  }

  return true; // Keep channel open for async response
});

// Notify popup if page unloads
window.addEventListener('beforeunload', () => {
  if (inspector.active) {
    chrome.runtime.sendMessage({ action: 'pageUnloaded' }).catch(() => {});
  }
});
