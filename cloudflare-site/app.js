/* DompetKu PWA — Zero-build offline-first personal finance web app */
(() => {
  'use strict';

  const STORAGE_KEY = 'dompetku_pwa_state_v1';
  const ALL_WALLETS = '__ALL__';
  const ALL_CATEGORIES = '__ALL__';

  const MONTHS_ID = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];
  const MONTHS_SHORT = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
  ];
  const DAYS_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const DAYS_SHORT = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

  const DEFAULT_CATEGORIES = {
    expense: [
      { id: 'jajan', name: 'Jajan', icon: '🧋', color: '#FF9800' },
      { id: 'makanan', name: 'Makanan', icon: '🍽️', color: '#E55353' },
      { id: 'kebersihan', name: 'Kebersihan', icon: '🧴', color: '#26A69A' },
      { id: 'transportasi', name: 'Transportasi', icon: '🛵', color: '#3F51B5' },
      { id: 'belanja', name: 'Belanja', icon: '🛍️', color: '#EC407A' },
      { id: 'tagihan', name: 'Tagihan', icon: '🧾', color: '#78909C' },
      { id: 'hiburan', name: 'Hiburan', icon: '🎬', color: '#AB47BC' },
      { id: 'kesehatan', name: 'Kesehatan', icon: '💊', color: '#EF5350' },
      { id: 'pendidikan', name: 'Pendidikan', icon: '📚', color: '#5C6BC0' },
      { id: 'hutang', name: 'Hutang', icon: '🤝', color: '#8D6E63' },
      { id: 'lainnya_exp', name: 'Lainnya', icon: '📦', color: '#607D8B' }
    ],
    income: [
      { id: 'gaji', name: 'Gaji', icon: '💰', color: '#2563EB' },
      { id: 'bonus', name: 'Bonus', icon: '🎁', color: '#0288D1' },
      { id: 'investasi', name: 'Investasi', icon: '📈', color: '#0D9488' },
      { id: 'pinjaman', name: 'Pinjaman', icon: '🏦', color: '#7C3AED' },
      { id: 'lainnya_inc', name: 'Lainnya', icon: '✨', color: '#059669' }
    ]
  };

  const TRANSFER_CATEGORY = { id: 'transfer', name: 'Transfer', icon: '⇄', color: '#0284C7' };

  const CAT_EMOJIS = [
    '🍽️', '🧋', '☕', '🛒', '🛍️', '🛵',
    '🚗', '⛽', '🏠', '🧾', '⚡', '📶',
    '💊', '🏥', '📚', '🎓', '🎬', '🎮',
    '✈️', '🧴', '👕', '🐾', '🎁', '📦',
    '💰', '💵', '📈', '🏦', '🤝', '✨'
  ];

  const GOAL_EMOJIS = [
    '🎯', '🏠', '🛵', '🚗', '📱', '💻',
    '✈️', '🎓', '💍', '🛡️', '🏥', '👶',
    '🛒', '🎁', '🕌', '📈', '💰', '✨'
  ];

  const CAT_COLORS = [
    '#2563EB', '#0284C7', '#0D9488', '#059669', '#E55353', '#FF9800',
    '#F59E0B', '#3F51B5', '#5C6BC0', '#7C3AED', '#AB47BC', '#EC407A',
    '#8D6E63', '#607D8B'
  ];

  const WALLET_TYPES = [
    { id: 'CASH', label: 'Tunai' },
    { id: 'BANK', label: 'Bank' },
    { id: 'EWALLET', label: 'E-Wallet' },
    { id: 'SAVINGS', label: 'Tabungan' }
  ];

  const WALLET_ICONS = [
    { id: 'wallet', glyph: '👛' },
    { id: 'bank', glyph: '🏦' },
    { id: 'card', glyph: '💳' },
    { id: 'phone', glyph: '📱' },
    { id: 'piggy', glyph: '🐷' },
    { id: 'cash', glyph: '💵' }
  ];

  const WALLET_COLORS = [
    '#2563EB', '#0284C7', '#0D9488', '#7C3AED', '#E67E22', '#E11D48', '#3F51B5'
  ];

  const WALLET_PRESETS = [
    { name: 'Dompet Besar', type: 'CASH', color: '#E67E22', icon: 'wallet' },
    { name: 'Bank BCA', type: 'BANK', color: '#2563EB', icon: 'bank' },
    { name: 'Bank Mandiri', type: 'BANK', color: '#3F51B5', icon: 'bank' },
    { name: 'GoPay', type: 'EWALLET', color: '#0284C7', icon: 'phone' },
    { name: 'OVO', type: 'EWALLET', color: '#7C3AED', icon: 'phone' },
    { name: 'DANA', type: 'EWALLET', color: '#0EA5E9', icon: 'card' },
    { name: 'Tabungan', type: 'SAVINGS', color: '#059669', icon: 'piggy' }
  ];

  /* -------------------- Utilities -------------------- */
  const $ = id => document.getElementById(id);

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function uid(prefix = 'id') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function cloneDefaultCategories() {
    return {
      expense: DEFAULT_CATEGORIES.expense.map(c => ({ ...c })),
      income: DEFAULT_CATEGORIES.income.map(c => ({ ...c }))
    };
  }

  function ensureCategories(cats) {
    const fallback = cloneDefaultCategories();
    if (!cats || typeof cats !== 'object') return fallback;
    const exp = Array.isArray(cats.expense) && cats.expense.length ? cats.expense : fallback.expense;
    const inc = Array.isArray(cats.income) && cats.income.length ? cats.income : fallback.income;
    if (!exp.some(c => c.id === 'lainnya_exp')) {
      exp.push({ id: 'lainnya_exp', name: 'Lainnya', icon: '📦', color: '#607D8B' });
    }
    if (!inc.some(c => c.id === 'lainnya_inc')) {
      inc.push({ id: 'lainnya_inc', name: 'Lainnya', icon: '✨', color: '#43A047' });
    }
    return { expense: exp, income: inc };
  }

  function getCategoryList(type = 'EXPENSE') {
    const cats = state?.categories || DEFAULT_CATEGORIES;
    return type === 'INCOME' ? cats.income : cats.expense;
  }

  function getCategory(id, type = 'EXPENSE') {
    if (type === 'TRANSFER') return TRANSFER_CATEGORY;
    const cats = state?.categories || DEFAULT_CATEGORIES;
    const all = type === 'INCOME' ? [...cats.income, ...cats.expense] : [...cats.expense, ...cats.income];
    return all.find(c => c.id === id)
      || (type === 'INCOME'
        ? cats.income.find(c => c.id === 'lainnya_inc') || DEFAULT_CATEGORIES.income[4]
        : cats.expense.find(c => c.id === 'lainnya_exp') || DEFAULT_CATEGORIES.expense[10]);
  }

  function getWalletGlyph(iconId) {
    const found = WALLET_ICONS.find(i => i.id === iconId);
    return found ? found.glyph : '👛';
  }

  function getWalletTypeLabel(typeId) {
    const found = WALLET_TYPES.find(t => t.id === typeId);
    return found ? found.label : 'Tunai';
  }

  function toDateStr(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function parseDateStr(str) {
    const [y, m, d] = (str || '').split('-').map(Number);
    if (!y || !m || !d) return new Date();
    return new Date(y, m - 1, d);
  }

  function toMonthKey(year, month0) {
    return `${year}-${String(month0 + 1).padStart(2, '0')}`;
  }

  function currentMonthKey() {
    const now = new Date();
    return toMonthKey(now.getFullYear(), now.getMonth());
  }

  function shiftMonth(monthKey, delta) {
    const [y, m] = monthKey.split('-').map(Number);
    const dt = new Date(y, m - 1 + delta, 1);
    return toMonthKey(dt.getFullYear(), dt.getMonth());
  }

  function formatMonthLabel(monthKey) {
    const [y, m] = monthKey.split('-').map(Number);
    return `${MONTHS_ID[m - 1] || ''} ${y}`;
  }

  function formatMonthShortLabel(monthKey) {
    const [y, m] = monthKey.split('-').map(Number);
    const now = new Date();
    if (y === now.getFullYear() && m - 1 === now.getMonth()) return 'BULAN INI';
    const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    if (y === prev.getFullYear() && m - 1 === prev.getMonth()) return 'BULAN LALU';
    return `${MONTHS_SHORT[m - 1]} ${String(y).slice(2)}`;
  }

  function formatRupiah(amount, opts = {}) {
    const { signed = false, forceHide = false } = opts;
    if (forceHide && state.settings.hideBalance) return 'Rp ••••••';
    const n = Math.round(Number(amount) || 0);
    const abs = Math.abs(n).toLocaleString('id-ID');
    if (n < 0) return `-Rp ${abs}`;
    if (signed && n > 0) return `+Rp ${abs}`;
    return `Rp ${abs}`;
  }

  function formatNumberPlain(amount) {
    return Math.round(Number(amount) || 0).toLocaleString('id-ID');
  }

  function formatCompact(amount) {
    const n = Math.abs(Number(amount) || 0);
    const sign = amount < 0 ? '-' : '';
    if (n >= 1_000_000_000) return `${sign}${(n / 1_000_000_000).toFixed(1).replace(/\.0$/, '').replace('.', ',')} M`;
    if (n >= 1_000_000) return `${sign}${(n / 1_000_000).toFixed(1).replace(/\.0$/, '').replace('.', ',')} jt`;
    if (n >= 1_000) return `${sign}${Math.round(n / 1_000)} rb`;
    return `${sign}${Math.round(n)}`;
  }

  function formatRelativeDateTitle(dateStr) {
    const today = toDateStr(new Date());
    const ydt = new Date();
    ydt.setDate(ydt.getDate() - 1);
    const yesterday = toDateStr(ydt);
    if (dateStr === today) return 'Hari ini';
    if (dateStr === yesterday) return 'Kemarin';
    return DAYS_ID[parseDateStr(dateStr).getDay()];
  }

  function formatDateSubtitle(dateStr) {
    const d = parseDateStr(dateStr);
    return `${MONTHS_ID[d.getMonth()]} ${d.getFullYear()}`;
  }

  function daysInMonth(monthKey) {
    const [y, m] = monthKey.split('-').map(Number);
    return new Date(y, m, 0).getDate();
  }

  function remainingDaysInMonth(monthKey) {
    const now = new Date();
    const cur = currentMonthKey();
    if (monthKey < cur) return 0;
    const total = daysInMonth(monthKey);
    if (monthKey > cur) return total;
    return Math.max(0, total - now.getDate() + 1);
  }

  /* Safe recursive-descent expression parser (NO eval) */
  function evalExpression(raw) {
    const cleaned = String(raw || '')
      .replace(/,/g, '.')
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/−/g, '-')
      .replace(/\s+/g, '');
    if (!cleaned) return 0;
    if (!/^[0-9+\-*/.]+$/.test(cleaned)) return NaN;

    let pos = 0;
    const peek = () => cleaned[pos];
    const consume = () => cleaned[pos++];

    function parseNumber() {
      let start = pos;
      let dotSeen = false;
      while (pos < cleaned.length) {
        const ch = cleaned[pos];
        if (ch >= '0' && ch <= '9') pos++;
        else if (ch === '.' && !dotSeen) { dotSeen = true; pos++; }
        else break;
      }
      if (start === pos) return NaN;
      const val = Number(cleaned.slice(start, pos));
      return Number.isFinite(val) ? val : NaN;
    }

    function parseFactor() {
      if (peek() === '+') { consume(); return parseFactor(); }
      if (peek() === '-') { consume(); return -parseFactor(); }
      return parseNumber();
    }

    function parseTerm() {
      let left = parseFactor();
      while (peek() === '*' || peek() === '/') {
        const op = consume();
        const right = parseFactor();
        if (!Number.isFinite(right)) return NaN;
        if (op === '*') left *= right;
        else left = right === 0 ? 0 : left / right;
      }
      return left;
    }

    function parseExpr() {
      let left = parseTerm();
      while (peek() === '+' || peek() === '-') {
        const op = consume();
        const right = parseTerm();
        if (!Number.isFinite(right)) return NaN;
        left = op === '+' ? left + right : left - right;
      }
      return left;
    }

    const res = parseExpr();
    if (pos !== cleaned.length || !Number.isFinite(res)) return NaN;
    return res;
  }

  function hasOperator(expr) {
    return /[+\-*/]/.test(String(expr || '').slice(1));
  }

  function formatExpressionDisplay(expr) {
    if (!expr) return '0';
    return String(expr)
      .replace(/\*/g, ' × ')
      .replace(/\//g, ' ÷ ')
      .replace(/\+/g, ' + ')
      .replace(/(?!^)-/g, ' − ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /* -------------------- Offline Photo Store (IndexedDB) -------------------- */
  const PhotoStore = (() => {
    const DB_NAME = 'dompetku_photos_db';
    const STORE = 'photos';
    const memFallback = new Map();
    let dbPromise = null;

    function openDb() {
      if (typeof indexedDB === 'undefined') return Promise.resolve(null);
      if (dbPromise) return dbPromise;
      dbPromise = new Promise(resolve => {
        try {
          const req = indexedDB.open(DB_NAME, 1);
          req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
          };
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => resolve(null);
        } catch {
          resolve(null);
        }
      });
      return dbPromise;
    }

    async function put(id, dataUrl) {
      if (!id || !dataUrl) return;
      memFallback.set(id, dataUrl);
      const db = await openDb();
      if (!db) return;
      return new Promise(resolve => {
        try {
          const tx = db.transaction(STORE, 'readwrite');
          tx.objectStore(STORE).put(dataUrl, id);
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        } catch {
          resolve();
        }
      });
    }

    async function get(id) {
      if (!id) return null;
      if (memFallback.has(id)) return memFallback.get(id);
      const db = await openDb();
      if (!db) return null;
      return new Promise(resolve => {
        try {
          const tx = db.transaction(STORE, 'readonly');
          const req = tx.objectStore(STORE).get(id);
          req.onsuccess = () => {
            if (req.result) memFallback.set(id, req.result);
            resolve(req.result || null);
          };
          req.onerror = () => resolve(null);
        } catch {
          resolve(null);
        }
      });
    }

    async function remove(id) {
      if (!id) return;
      memFallback.delete(id);
      const db = await openDb();
      if (!db) return;
      return new Promise(resolve => {
        try {
          const tx = db.transaction(STORE, 'readwrite');
          tx.objectStore(STORE).delete(id);
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        } catch {
          resolve();
        }
      });
    }

    async function getAll() {
      const db = await openDb();
      const out = {};
      memFallback.forEach((v, k) => { out[k] = v; });
      if (!db) return out;
      return new Promise(resolve => {
        try {
          const tx = db.transaction(STORE, 'readonly');
          const store = tx.objectStore(STORE);
          const req = store.openCursor();
          req.onsuccess = () => {
            const cursor = req.result;
            if (cursor) {
              out[cursor.key] = cursor.value;
              memFallback.set(cursor.key, cursor.value);
              cursor.continue();
            } else {
              resolve(out);
            }
          };
          req.onerror = () => resolve(out);
        } catch {
          resolve(out);
        }
      });
    }

    async function clear() {
      memFallback.clear();
      const db = await openDb();
      if (!db) return;
      return new Promise(resolve => {
        try {
          const tx = db.transaction(STORE, 'readwrite');
          tx.objectStore(STORE).clear();
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        } catch {
          resolve();
        }
      });
    }

    return { put, get, remove, getAll, clear };
  })();

  function compressImageFile(file, maxSide = 960, quality = 0.72) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Gagal membaca foto'));
      reader.onload = () => {
        const rawUrl = String(reader.result || '');
        const img = new Image();
        img.onerror = () => reject(new Error('Format gambar tidak didukung'));
        img.onload = () => {
          let { width, height } = img;
          if (width > maxSide || height > maxSide) {
            if (width >= height) {
              height = Math.round((height * maxSide) / width);
              width = maxSide;
            } else {
              width = Math.round((width * maxSide) / height);
              height = maxSide;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, width);
          canvas.height = Math.max(1, height);
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          try {
            resolve(canvas.toDataURL('image/jpeg', quality));
          } catch {
            resolve(rawUrl);
          }
        };
        img.src = rawUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  /* -------------------- State & Persistence -------------------- */
  function defaultState() {
    return {
      wallets: [
        {
          id: 'w_default',
          name: 'Dompet Besar',
          type: 'CASH',
          color: '#E67E22',
          icon: 'wallet',
          initialBalance: 0,
          includeInTotal: true,
          createdAt: Date.now()
        }
      ],
      categories: cloneDefaultCategories(),
      transactions: [],
      budgets: [],
      goals: [],
      recurring: [],
      settings: {
        hideBalance: false,
        darkMode: false,
        pwaBannerDismissed: false
      }
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.wallets) || !Array.isArray(parsed.transactions) || !Array.isArray(parsed.budgets)) {
        return defaultState();
      }
      return {
        wallets: parsed.wallets.length ? parsed.wallets : defaultState().wallets,
        categories: ensureCategories(parsed.categories),
        transactions: parsed.transactions,
        budgets: parsed.budgets,
        goals: Array.isArray(parsed.goals) ? parsed.goals : [],
        recurring: Array.isArray(parsed.recurring) ? parsed.recurring : [],
        settings: {
          hideBalance: Boolean(parsed.settings?.hideBalance),
          darkMode: Boolean(parsed.settings?.darkMode),
          pwaBannerDismissed: Boolean(parsed.settings?.pwaBannerDismissed)
        }
      };
    } catch {
      return defaultState();
    }
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      showToast('Gagal menyimpan data lokal (memori penuh)');
    }
  }

  /* UI ephemeral state */
  const ui = {
    route: 'overview',
    prevRoute: 'overview',
    routeHistory: [],
    selectedWalletId: ALL_WALLETS,
    ovMetric: 'EXPENSE', // EXPENSE | INCOME
    ovChartPage: 0,      // 0 = trend, 1 = category
    ovSelectedDay: null, // 1..31
    txMonth: currentMonthKey(),
    txShowCalendar: false,
    txSelectedDate: null,
    txTypeFilter: 'ALL', // ALL | EXPENSE | INCOME | TRANSFER
    bgMonth: currentMonthKey(),
    repMonth: currentMonthKey(),
    repMetric: 'EXPENSE',
    repRange: 6, // 6 | 12
    catTab: 'EXPENSE',
    deferredInstallPrompt: null,
    swOfflineReady: false
  };

  /* Transaction modal draft */
  const txDraft = {
    editingId: null,
    type: 'EXPENSE',
    walletId: '',
    toWalletId: '',
    categoryId: 'makanan',
    expr: '',
    note: '',
    date: toDateStr(new Date()),
    photoId: null,
    origPhotoId: null,
    photoDataUrl: null,
    photoDirty: false
  };

  /* -------------------- Derived Calculations -------------------- */
  function getWalletById(id) {
    return state.wallets.find(w => w.id === id) || null;
  }

  function computeWalletBalances() {
    const map = {};
    state.wallets.forEach(w => { map[w.id] = Number(w.initialBalance) || 0; });
    state.transactions.forEach(tx => {
      const amt = Number(tx.amount) || 0;
      if (tx.type === 'INCOME' && tx.walletId in map) {
        map[tx.walletId] += amt;
      } else if (tx.type === 'EXPENSE' && tx.walletId in map) {
        map[tx.walletId] -= amt;
      } else if (tx.type === 'TRANSFER') {
        if (tx.walletId in map) map[tx.walletId] -= amt;
        if (tx.toWalletId && tx.toWalletId in map) map[tx.toWalletId] += amt;
      }
    });
    return map;
  }

  function computeTotalBalance(balances = computeWalletBalances()) {
    return state.wallets
      .filter(w => w.includeInTotal !== false)
      .reduce((sum, w) => sum + (balances[w.id] || 0), 0);
  }

  function filterTransactions(monthKey, walletId = ui.selectedWalletId) {
    return state.transactions
      .filter(tx => tx.date && tx.date.startsWith(monthKey))
      .filter(tx => {
        if (walletId === ALL_WALLETS) return true;
        return tx.walletId === walletId || (tx.type === 'TRANSFER' && tx.toWalletId === walletId);
      })
      .sort((a, b) => {
        if (a.date !== b.date) return b.date.localeCompare(a.date);
        return (b.createdAt || 0) - (a.createdAt || 0);
      });
  }

  function summarizeMonth(monthKey, walletId = ALL_WALLETS) {
    const txs = filterTransactions(monthKey, walletId);
    let income = 0;
    let expense = 0;
    txs.forEach(tx => {
      const amt = Number(tx.amount) || 0;
      if (tx.type === 'INCOME') income += amt;
      else if (tx.type === 'EXPENSE') expense += amt;
    });
    return { income, expense, net: income - expense, txs };
  }

  function computeCategoryTotals(monthKey, type, walletId = ui.selectedWalletId) {
    const txs = filterTransactions(monthKey, walletId).filter(tx => tx.type === type);
    const map = {};
    let total = 0;
    txs.forEach(tx => {
      const amt = Number(tx.amount) || 0;
      total += amt;
      map[tx.categoryId] = (map[tx.categoryId] || 0) + amt;
    });
    const items = Object.entries(map)
      .map(([categoryId, amount]) => ({
        category: getCategory(categoryId, type),
        amount,
        ratio: total > 0 ? amount / total : 0
      }))
      .sort((a, b) => b.amount - a.amount);
    return { total, items };
  }

  function computeCumulativeDaily(monthKey, type, walletId = ui.selectedWalletId) {
    const totalDays = daysInMonth(monthKey);
    const daily = new Array(totalDays).fill(0);
    filterTransactions(monthKey, walletId).forEach(tx => {
      if (tx.type !== type) return;
      const day = Number(tx.date.slice(8, 10));
      if (day >= 1 && day <= totalDays) daily[day - 1] += Number(tx.amount) || 0;
    });
    const cum = [];
    let running = 0;
    for (let i = 0; i < totalDays; i++) {
      running += daily[i];
      cum.push(running);
    }
    return cum;
  }

  function computeBudgetProgress(monthKey, walletId = ALL_WALLETS) {
    const monthBudgets = state.budgets.filter(b => b.monthKey === monthKey)
      .filter(b => walletId === ALL_WALLETS || b.walletId === ALL_WALLETS || b.walletId === walletId);
    const expenseTxs = state.transactions.filter(tx => tx.type === 'EXPENSE' && tx.date && tx.date.startsWith(monthKey));

    return monthBudgets.map(b => {
      const spent = expenseTxs.reduce((sum, tx) => {
        const walletOk = b.walletId === ALL_WALLETS || tx.walletId === b.walletId;
        const catOk = b.categoryId === ALL_CATEGORIES || tx.categoryId === b.categoryId;
        return walletOk && catOk ? sum + (Number(tx.amount) || 0) : sum;
      }, 0);
      const limit = Number(b.limitAmount) || 0;
      const ratio = limit > 0 ? spent / limit : 0;
      const remaining = limit - spent;
      const status = ratio >= 1 ? 'OVER' : ratio >= 0.8 ? 'WARNING' : 'SAFE';
      return { budget: b, spent, limit, ratio, remaining, status };
    }).sort((a, b) => b.ratio - a.ratio);
  }

  function getActiveAlerts() {
    const cur = currentMonthKey();
    return computeBudgetProgress(cur, ALL_WALLETS).filter(item => item.status !== 'SAFE');
  }

  /* -------------------- Toast -------------------- */
  let toastTimer = null;
  function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  /* -------------------- Custom In-App Confirm Dialog -------------------- */
  let confirmCallback = null;

  function showConfirmDialog({
    title = 'Konfirmasi',
    message = 'Apakah Anda yakin?',
    confirmText = 'Hapus',
    cancelText = 'Batal',
    icon = '🗑️',
    danger = true,
    onConfirm
  }) {
    const backdrop = $('confirm-backdrop');
    if (!backdrop) return;
    $('confirm-title').textContent = title;
    $('confirm-message').textContent = message;
    const iconEl = $('confirm-icon');
    iconEl.textContent = icon;
    iconEl.className = `confirm-icon ${danger ? 'danger' : 'primary'}`;
    const okBtn = $('confirm-ok');
    okBtn.textContent = confirmText;
    okBtn.className = `confirm-btn ok ${danger ? 'danger' : 'primary'}`;
    $('confirm-cancel').textContent = cancelText;
    confirmCallback = typeof onConfirm === 'function' ? onConfirm : null;

    const wasOpen = backdrop.classList.contains('open');
    backdrop.classList.add('open');
    if (!wasOpen) pushNavHistory('confirm');
  }

  function closeConfirmDialog(fromPopState = false) {
    const backdrop = $('confirm-backdrop');
    if (!backdrop || !backdrop.classList.contains('open')) return;
    backdrop.classList.remove('open');
    confirmCallback = null;
    if (!fromPopState) popNavHistorySafely();
  }

  /* -------------------- Theme & PWA -------------------- */
  function applyTheme() {
    document.documentElement.dataset.theme = state.settings.darkMode ? 'dark' : 'light';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', state.settings.darkMode ? '#0B1220' : '#2563EB');
  }

  function isStandalonePwa() {
    return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  }

  function isIosDevice() {
    return /iphone|ipad|ipod/i.test(navigator.userAgent);
  }

  function updatePwaUi() {
    const standalone = isStandalonePwa();
    const banner = $('pwa-banner');
    const statusText = $('pwa-status-text');
    const installBtn = $('btn-account-install-pwa');

    if (standalone) {
      banner.classList.add('hidden');
      statusText.textContent = 'Sudah terpasang sebagai aplikasi di perangkat ini';
      installBtn.textContent = '✓ Aplikasi Sudah Terpasang';
      installBtn.disabled = true;
    } else {
      installBtn.disabled = false;
      installBtn.textContent = 'Pasang ke Layar Utama';
      if (ui.deferredInstallPrompt) {
        statusText.textContent = 'Siap dipasang langsung ke layar utama Anda';
      } else if (isIosDevice()) {
        statusText.textContent = 'Buka menu Bagikan Safari → Tambahkan ke Layar Utama';
      } else {
        statusText.textContent = 'Pasang di layar utama seperti aplikasi asli';
      }
      if (!state.settings.pwaBannerDismissed) {
        banner.classList.remove('hidden');
      } else {
        banner.classList.add('hidden');
      }
    }
  }

  async function triggerPwaInstall() {
    if (isStandalonePwa()) {
      showToast('DompetKu sudah terpasang!');
      return;
    }
    if (ui.deferredInstallPrompt) {
      ui.deferredInstallPrompt.prompt();
      const { outcome } = await ui.deferredInstallPrompt.userChoice;
      ui.deferredInstallPrompt = null;
      if (outcome === 'accepted') {
        showToast('Memasang DompetKu ke layar utama...');
        state.settings.pwaBannerDismissed = true;
        saveState();
      }
      updatePwaUi();
      return;
    }
    openInstallGuideSheet();
  }

  function updateOfflineStatus() {
    const pill = $('offline-status-pill');
    if (!pill) return;
    const online = typeof navigator.onLine === 'boolean' ? navigator.onLine : true;
    if (!online) {
      pill.classList.add('offline');
      pill.textContent = ui.swOfflineReady
        ? '📴 Mode Offline Aktif • Semua fitur tetap jalan'
        : '📴 Sedang Offline • Data tersimpan di perangkat';
    } else if (ui.swOfflineReady) {
      pill.classList.remove('offline');
      pill.textContent = '✅ Siap dipakai tanpa internet (Offline Ready)';
    } else {
      pill.classList.remove('offline');
      pill.textContent = '⏳ Menyiapkan penyimpanan offline...';
    }
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) {
      updateOfflineStatus();
      return;
    }
    const doRegister = () => {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).then(reg => {
        reg.update().catch(() => {});
      }).catch(() => {
        /* ignore registration errors on unsupported previews */
      });
      if (navigator.serviceWorker.ready) {
        navigator.serviceWorker.ready.then(() => {
          ui.swOfflineReady = true;
          updateOfflineStatus();
        }).catch(() => {});
      }
    };
    if (document.readyState === 'complete') {
      doRegister();
    } else {
      window.addEventListener('load', doRegister, { once: true });
    }
  }

  /* -------------------- Navigation & Back Gesture Stack -------------------- */
  const SUB_ROUTES = new Set(['wallets', 'reports', 'categories', 'goals', 'recurring']);
  let navHistoryDepth = 0;
  let ignorePopCount = 0;

  function canUseHistory() {
    return typeof window !== 'undefined' && window.history && typeof window.history.pushState === 'function';
  }

  function pushNavHistory(tag) {
    if (!canUseHistory()) return;
    try {
      window.history.pushState({ dk: tag, depth: ++navHistoryDepth }, '');
    } catch {
      /* ignore in restricted sandboxes */
    }
  }

  function popNavHistorySafely() {
    if (!canUseHistory() || navHistoryDepth <= 0) return;
    navHistoryDepth--;
    ignorePopCount++;
    try {
      window.history.back();
    } catch {
      ignorePopCount = Math.max(0, ignorePopCount - 1);
    }
  }

  function handleBackPress(fromPopState = false) {
    if ($('confirm-backdrop')?.classList.contains('open')) {
      closeConfirmDialog(fromPopState);
      return true;
    }
    if ($('photo-lightbox')?.classList.contains('open')) {
      closeLightbox(fromPopState);
      return true;
    }
    if ($('sheet-backdrop')?.classList.contains('open')) {
      closeSheet(fromPopState);
      return true;
    }
    if ($('tx-modal')?.classList.contains('open')) {
      closeTxModal(fromPopState);
      return true;
    }
    if (ui.routeHistory.length > 0) {
      const target = ui.routeHistory.pop();
      applyRoute(target);
      if (!fromPopState) popNavHistorySafely();
      return true;
    }
    if (ui.route !== 'overview') {
      applyRoute('overview');
      if (!fromPopState) popNavHistorySafely();
      return true;
    }
    return false;
  }

  function applyRoute(route) {
    const isSub = SUB_ROUTES.has(route);
    ui.route = route;

    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const target = $(`page-${route}`);
    if (target) target.classList.add('active');

    const bottomNav = $('bottom-nav');
    if (isSub) {
      bottomNav.classList.add('hidden');
    } else {
      bottomNav.classList.remove('hidden');
      document.querySelectorAll('.nav-item[data-route]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.route === route);
      });
    }

    if (typeof window.scrollTo === 'function') {
      window.scrollTo(0, 0);
    }
    renderAll();
  }

  function navigate(route) {
    if (route === ui.route) return;
    const isSub = SUB_ROUTES.has(route);
    if (route === 'overview' && !isSub) {
      ui.routeHistory = [];
      ui.prevRoute = 'overview';
      applyRoute('overview');
      return;
    }
    ui.prevRoute = ui.route;
    ui.routeHistory.push(ui.route);
    if (ui.routeHistory.length > 15) ui.routeHistory.shift();
    pushNavHistory(`route:${route}`);
    applyRoute(route);
  }

  /* -------------------- Wallet Chip Rendering -------------------- */
  function renderWalletChip(el) {
    if (!el) return;
    if (ui.selectedWalletId === ALL_WALLETS) {
      el.innerHTML = `
        <span class="wallet-chip-globe">🌐</span>
        <span class="name">Total</span>
        <span style="font-size:11px;color:var(--muted);">▾</span>
      `;
      return;
    }
    const w = getWalletById(ui.selectedWalletId);
    if (!w) {
      ui.selectedWalletId = ALL_WALLETS;
      renderWalletChip(el);
      return;
    }
    el.innerHTML = `
      <span class="wallet-avatar sm"><span class="wallet-avatar-inner" style="background:${escapeHtml(w.color)}">${getWalletGlyph(w.icon)}</span></span>
      <span class="name">${escapeHtml(w.name)}</span>
      <span style="font-size:11px;color:var(--muted);">▾</span>
    `;
  }

  /* -------------------- Canvas Charts -------------------- */
  function getCssColor(varName) {
    return getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  }

  function sizeCanvas(canvas, cssHeight) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(120, (canvas.parentElement ? canvas.parentElement.clientWidth : 0) || canvas.clientWidth || 300);
    const height = Math.max(60, cssHeight || canvas.clientHeight || 155);
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w: width, h: height };
  }

  function fillRoundedTopRect(ctx, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height);
    ctx.beginPath();
    ctx.moveTo(x, y + height);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.lineTo(x + width - r, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + r);
    ctx.lineTo(x + width, y + height);
    ctx.closePath();
    ctx.fill();
  }

  function drawTrendChart() {
    const canvas = $('trend-canvas');
    if (!canvas || ui.route !== 'overview' || ui.ovChartPage !== 0) return;

    const curKey = currentMonthKey();
    const prevKey = shiftMonth(curKey, -1);
    const curSeries = computeCumulativeDaily(curKey, ui.ovMetric, ALL_WALLETS);
    const prevSeries = computeCumulativeDaily(prevKey, ui.ovMetric, ALL_WALLETS);
    const totalDays = curSeries.length;
    const now = new Date();
    const todayIdx = Math.min(now.getDate() - 1, totalDays - 1);

    const activeIdx = ui.ovSelectedDay != null
      ? Math.min(Math.max(ui.ovSelectedDay - 1, 0), todayIdx)
      : todayIdx;

    const [, cm] = curKey.split('-').map(Number);
    const curVal = curSeries[activeIdx] || 0;
    const prevVal = prevSeries[Math.min(activeIdx, prevSeries.length - 1)] || 0;

    $('ov-tip-date').textContent = `${String(activeIdx + 1).padStart(2, '0')}/${String(cm).padStart(2, '0')}`;
    $('ov-tip-val').textContent = formatRupiah(curVal, { forceHide: true });
    $('ov-tip-val').className = ui.ovMetric === 'EXPENSE' ? 'text-expense' : 'text-income';
    $('ov-tip-prev').textContent = formatRupiah(prevVal, { forceHide: true });
    $('ov-axis-start').textContent = `01/${String(cm).padStart(2, '0')}`;
    $('ov-axis-end').textContent = `${String(totalDays).padStart(2, '0')}/${String(cm).padStart(2, '0')}`;
    $('ov-legend-dot').style.background = ui.ovMetric === 'EXPENSE' ? 'var(--expense)' : 'var(--income)';

    const { ctx, w, h } = sizeCanvas(canvas, 155);
    ctx.clearRect(0, 0, w, h);

    const padLeft = 4;
    const padRight = 46;
    const padTop = 10;
    const padBottom = 10;
    const chartW = Math.max(10, w - padLeft - padRight);
    const chartH = Math.max(10, h - padTop - padBottom);

    const maxVal = Math.max(
      10000,
      ...curSeries.slice(0, todayIdx + 1),
      ...prevSeries
    ) * 1.15;

    const outlineCol = getCssColor('--outline');
    const mutedCol = getCssColor('--muted');
    const lineCol = getCssColor(ui.ovMetric === 'EXPENSE' ? '--expense' : '--income');
    const prevCol = getCssColor('--outline-strong');

    ctx.font = '10px Inter, sans-serif';
    ctx.fillStyle = mutedCol;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    // Gridlines
    for (let i = 0; i <= 3; i++) {
      const y = padTop + (chartH / 3) * i;
      const val = maxVal * (1 - i / 3);
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(w - padRight, y);
      ctx.stroke();
      ctx.fillText(state.settings.hideBalance ? '••' : formatCompact(val), w - padRight + 6, y);
    }

    const xFor = (idx, len) => padLeft + (len <= 1 ? 0 : (idx / (len - 1)) * chartW);
    const yFor = val => padTop + chartH - (val / maxVal) * chartH;

    // Previous month line
    ctx.strokeStyle = prevCol;
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    prevSeries.forEach((v, i) => {
      const x = xFor(i, prevSeries.length);
      const y = yFor(v);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.setLineDash([]);

    // Current month area + line
    const visibleCur = curSeries.slice(0, todayIdx + 1);
    const grad = ctx.createLinearGradient(0, padTop, 0, padTop + chartH);
    grad.addColorStop(0, ui.ovMetric === 'EXPENSE' ? 'rgba(229,83,83,0.22)' : 'rgba(2,136,209,0.22)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');

    ctx.beginPath();
    visibleCur.forEach((v, i) => {
      const x = xFor(i, totalDays);
      const y = yFor(v);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    const lastX = xFor(visibleCur.length - 1, totalDays);
    ctx.lineTo(lastX, padTop + chartH);
    ctx.lineTo(padLeft, padTop + chartH);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.strokeStyle = lineCol;
    ctx.lineWidth = 2.6;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    visibleCur.forEach((v, i) => {
      const x = xFor(i, totalDays);
      const y = yFor(v);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Vertical marker for selected day
    const ax = xFor(activeIdx, totalDays);
    const ay = yFor(curVal);
    ctx.strokeStyle = lineCol;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(ax, padTop);
    ctx.lineTo(ax, padTop + chartH);
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.fillStyle = getCssColor('--surface');
    ctx.strokeStyle = lineCol;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(ax, ay, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Store geometry for click/tap inspect
    canvas._chartMeta = { padLeft, chartW, totalDays, todayIdx };
  }

  function drawDonutChart(canvasId, items) {
    const canvas = $(canvasId);
    if (!canvas) return;
    const size = 164;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    const cx = size / 2;
    const cy = size / 2;
    const radius = 64;
    const lineW = 20;

    if (!items.length) {
      ctx.strokeStyle = getCssColor('--surface-variant');
      ctx.lineWidth = lineW;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();
      return;
    }

    let start = -Math.PI / 2;
    items.forEach(item => {
      const sweep = Math.max(0.02, item.ratio * Math.PI * 2);
      ctx.strokeStyle = item.category.color;
      ctx.lineWidth = lineW;
      ctx.lineCap = 'butt';
      ctx.beginPath();
      ctx.arc(cx, cy, radius, start, start + sweep - (items.length > 1 ? 0.02 : 0));
      ctx.stroke();
      start += item.ratio * Math.PI * 2;
    });
  }

  function drawSixMonthBars() {
    const canvas = $('bars-canvas');
    if (!canvas || ui.route !== 'reports') return;

    const { ctx, w, h } = sizeCanvas(canvas, 150);
    ctx.clearRect(0, 0, w, h);

    const months = [];
    for (let i = 5; i >= 0; i--) {
      const mk = shiftMonth(ui.repMonth, -i);
      const sum = summarizeMonth(mk, ui.selectedWalletId);
      const [, m] = mk.split('-').map(Number);
      months.push({ label: MONTHS_SHORT[m - 1], inc: sum.income, exp: sum.expense });
    }

    const maxVal = Math.max(10000, ...months.flatMap(m => [m.inc, m.exp])) * 1.15;
    const padTop = 10;
    const padBottom = 24;
    const chartH = Math.max(10, h - padTop - padBottom);
    const groupW = w / months.length;
    const barW = Math.min(18, groupW * 0.28);

    const incCol = getCssColor('--income');
    const expCol = getCssColor('--expense');
    const mutedCol = getCssColor('--muted');
    const outlineCol = getCssColor('--outline');

    ctx.strokeStyle = outlineCol;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, padTop + chartH);
    ctx.lineTo(w, padTop + chartH);
    ctx.stroke();

    ctx.font = '11px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    months.forEach((m, idx) => {
      const centerX = groupW * idx + groupW / 2;
      const incH = (m.inc / maxVal) * chartH;
      const expH = (m.exp / maxVal) * chartH;

      ctx.fillStyle = incCol;
      fillRoundedTopRect(ctx, centerX - barW - 2, padTop + chartH - Math.max(2, incH), barW, Math.max(2, incH), 5);

      ctx.fillStyle = expCol;
      fillRoundedTopRect(ctx, centerX + 2, padTop + chartH - Math.max(2, expH), barW, Math.max(2, expH), 5);

      ctx.fillStyle = mutedCol;
      ctx.fillText(m.label, centerX, padTop + chartH + 6);
    });
  }

  function getIncludedWalletIds(walletId = ui.selectedWalletId) {
    if (walletId === ALL_WALLETS) {
      return new Set(state.wallets.filter(w => w.includeInTotal !== false).map(w => w.id));
    }
    return new Set([walletId]);
  }

  function computeMonthlyRecap(endMonthKey = ui.repMonth, count = ui.repRange || 6, walletId = ui.selectedWalletId) {
    const included = getIncludedWalletIds(walletId);
    const monthsCount = count === 12 ? 12 : 6;
    const firstMonthKey = shiftMonth(endMonthKey, -(monthsCount - 1));

    let runningBalance = 0;
    state.wallets.forEach(w => {
      if (included.has(w.id)) runningBalance += Number(w.initialBalance) || 0;
    });

    const monthlyMap = {};
    for (let i = monthsCount - 1; i >= 0; i--) {
      const mk = shiftMonth(endMonthKey, -i);
      monthlyMap[mk] = { income: 0, expense: 0, transferDelta: 0 };
    }

    state.transactions.forEach(tx => {
      if (!tx.date || tx.date.length < 7) return;
      const mk = tx.date.slice(0, 7);
      const amt = Number(tx.amount) || 0;
      const fromInc = included.has(tx.walletId);
      const toInc = Boolean(tx.toWalletId && included.has(tx.toWalletId));

      let delta = 0;
      if (tx.type === 'INCOME' && fromInc) delta = amt;
      else if (tx.type === 'EXPENSE' && fromInc) delta = -amt;
      else if (tx.type === 'TRANSFER') {
        if (fromInc) delta -= amt;
        if (toInc) delta += amt;
      }

      if (mk < firstMonthKey) {
        runningBalance += delta;
      } else if (mk in monthlyMap) {
        const bucket = monthlyMap[mk];
        if (tx.type === 'INCOME' && fromInc) bucket.income += amt;
        else if (tx.type === 'EXPENSE' && fromInc) bucket.expense += amt;
        else if (tx.type === 'TRANSFER') bucket.transferDelta += delta;
      }
    });

    const rows = [];
    let totalIncome = 0;
    let totalExpense = 0;
    let totalDiff = 0;

    for (let i = monthsCount - 1; i >= 0; i--) {
      const mk = shiftMonth(endMonthKey, -i);
      const [yy, mm] = mk.split('-').map(Number);
      const b = monthlyMap[mk];
      const net = b.income - b.expense;
      const balanceDiff = net + b.transferDelta;
      const startBalance = runningBalance;
      runningBalance += balanceDiff;

      totalIncome += b.income;
      totalExpense += b.expense;
      totalDiff += balanceDiff;

      rows.push({
        monthKey: mk,
        shortLabel: MONTHS_SHORT[mm - 1],
        label: `${MONTHS_SHORT[mm - 1]} '${String(yy).slice(2)}`,
        fullLabel: `${MONTHS_ID[mm - 1]} ${yy}`,
        income: b.income,
        expense: b.expense,
        net,
        transferDelta: b.transferDelta,
        balanceDiff,
        startBalance,
        endingBalance: runningBalance
      });
    }

    return {
      rows,
      totalIncome,
      totalExpense,
      totalDiff,
      finalBalance: runningBalance
    };
  }

  function drawBalanceHistoryChart(recapRows = null) {
    const canvas = $('balance-history-canvas');
    if (!canvas || ui.route !== 'reports') return;
    const rows = recapRows || computeMonthlyRecap(ui.repMonth, ui.repRange, ui.selectedWalletId).rows;
    if (!rows.length) return;

    const { ctx, w, h } = sizeCanvas(canvas, 168);
    ctx.clearRect(0, 0, w, h);

    const primaryCol = getCssColor('--primary') || '#2563EB';
    const outlineCol = getCssColor('--outline') || '#DCE4F0';
    const mutedCol = getCssColor('--muted') || '#64748B';
    const surfaceCol = getCssColor('--surface') || '#FFFFFF';

    const values = rows.map(r => r.endingBalance);
    let minV = Math.min(0, ...values);
    let maxV = Math.max(10000, ...values);
    if (minV === maxV) maxV = minV + 10000;
    const span = maxV - minV;
    const padTop = 18;
    const padBottom = 26;
    const padLeft = 10;
    const padRight = 54;
    const chartW = Math.max(20, w - padLeft - padRight);
    const chartH = Math.max(20, h - padTop - padBottom);

    const yFor = v => padTop + chartH - ((v - minV) / span) * chartH;
    const xFor = i => rows.length === 1 ? padLeft + chartW / 2 : padLeft + (chartW * i) / (rows.length - 1);

    // Horizontal grid lines + Y-axis labels
    ctx.font = '10px Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const gridSteps = 3;
    for (let s = 0; s <= gridSteps; s++) {
      const val = minV + (span * s) / gridSteps;
      const y = yFor(val);
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(padLeft + chartW, y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = mutedCol;
      const lbl = state.settings.hideBalance ? '•••' : formatCompact(val);
      ctx.fillText(lbl, padLeft + chartW + 6, y);
    }

    // Zero baseline if chart crosses negative
    if (minV < 0 && maxV > 0) {
      const zy = yFor(0);
      ctx.strokeStyle = mutedCol;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(padLeft, zy);
      ctx.lineTo(padLeft + chartW, zy);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Area gradient under balance line
    const grad = ctx.createLinearGradient(0, padTop, 0, padTop + chartH);
    grad.addColorStop(0, 'rgba(37, 99, 235, 0.24)');
    grad.addColorStop(1, 'rgba(37, 99, 235, 0.01)');

    ctx.beginPath();
    rows.forEach((r, i) => {
      const x = xFor(i);
      const y = yFor(r.endingBalance);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.lineTo(xFor(rows.length - 1), padTop + chartH);
    ctx.lineTo(xFor(0), padTop + chartH);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Balance line
    ctx.beginPath();
    rows.forEach((r, i) => {
      const x = xFor(i);
      const y = yFor(r.endingBalance);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = primaryCol;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Dots & X-axis labels
    const labelEvery = rows.length > 6 ? 2 : 1;
    ctx.font = '10px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    const metaPoints = [];
    rows.forEach((r, i) => {
      const x = xFor(i);
      const y = yFor(r.endingBalance);
      const isSelected = r.monthKey === ui.repMonth;
      metaPoints.push({ x, y, monthKey: r.monthKey });

      if (isSelected) {
        ctx.beginPath();
        ctx.arc(x, y, 7, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(37, 99, 235, 0.22)';
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(x, y, isSelected ? 4.4 : 3.2, 0, Math.PI * 2);
      ctx.fillStyle = primaryCol;
      ctx.fill();
      ctx.strokeStyle = surfaceCol;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      if (i % labelEvery === 0 || i === rows.length - 1 || isSelected) {
        ctx.fillStyle = isSelected ? primaryCol : mutedCol;
        ctx.fillText(r.shortLabel, x, padTop + chartH + 8);
      }
    });

    canvas._recapMeta = { points: metaPoints };
  }

  function renderMonthlyRecap() {
    const tbody = $('rep-recap-tbody');
    const tfoot = $('rep-recap-tfoot');
    if (!tbody || !tfoot) return;

    const btn6 = $('rep-range-6');
    const btn12 = $('rep-range-12');
    if (btn6) btn6.classList.toggle('active', ui.repRange !== 12);
    if (btn12) btn12.classList.toggle('active', ui.repRange === 12);

    const recap = computeMonthlyRecap(ui.repMonth, ui.repRange, ui.selectedWalletId);
    const activeRow = recap.rows[recap.rows.length - 1];

    const endLabel = $('rep-end-label');
    if (endLabel && activeRow) endLabel.textContent = `Saldo akhir ${activeRow.fullLabel}`;
    const endBal = $('rep-end-balance');
    if (endBal && activeRow) {
      endBal.textContent = formatRupiah(activeRow.endingBalance, { forceHide: true });
      endBal.className = `recap-kpi-val ${activeRow.endingBalance < 0 ? 'text-expense' : ''}`;
    }
    const deltaEl = $('rep-end-delta');
    if (deltaEl && activeRow) {
      const d = activeRow.balanceDiff;
      const cls = d > 0 ? 'up' : d < 0 ? 'down' : 'neutral';
      deltaEl.className = `recap-delta-pill ${cls}`;
      deltaEl.textContent = state.settings.hideBalance
        ? '•••'
        : `${d > 0 ? '▲ +' : d < 0 ? '▼ ' : ''}${formatCompact(d)} vs bln lalu`;
    }

    const fmtNum = (val, signed = false) => {
      if (state.settings.hideBalance) return '•••';
      if (val === 0) return '0';
      return formatCompact(val, signed);
    };

    const rowsDesc = [...recap.rows].reverse();
    tbody.innerHTML = rowsDesc.map(r => {
      const diffCls = r.balanceDiff > 0 ? 'text-income' : r.balanceDiff < 0 ? 'text-expense' : 'text-muted';
      const balCls = r.endingBalance < 0 ? 'text-expense' : '';
      return `
        <tr class="${r.monthKey === ui.repMonth ? 'active' : ''}" data-recap-month="${escapeHtml(r.monthKey)}">
          <td class="fw-semibold">${escapeHtml(r.label)}</td>
          <td class="num text-income">${fmtNum(r.income)}</td>
          <td class="num text-expense">${fmtNum(r.expense)}</td>
          <td class="num fw-bold ${diffCls}">
            ${r.balanceDiff > 0 && !state.settings.hideBalance ? '+' : ''}${fmtNum(r.balanceDiff)}
            ${r.transferDelta !== 0 && !state.settings.hideBalance ? `<span class="recap-sub-trf">trf ${r.transferDelta > 0 ? '+' : ''}${formatCompact(r.transferDelta)}</span>` : ''}
          </td>
          <td class="num fw-bold ${balCls}">${state.settings.hideBalance ? '•••' : formatCompact(r.endingBalance)}</td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('[data-recap-month]').forEach(tr => {
      tr.addEventListener('click', () => {
        ui.repMonth = tr.dataset.recapMonth;
        renderReportsPage();
      });
    });

    const totDiffCls = recap.totalDiff > 0 ? 'text-income' : recap.totalDiff < 0 ? 'text-expense' : '';
    tfoot.innerHTML = `
      <tr>
        <td>Total</td>
        <td class="num text-income">${fmtNum(recap.totalIncome)}</td>
        <td class="num text-expense">${fmtNum(recap.totalExpense)}</td>
        <td class="num ${totDiffCls}">${recap.totalDiff > 0 && !state.settings.hideBalance ? '+' : ''}${fmtNum(recap.totalDiff)}</td>
        <td class="num ${recap.finalBalance < 0 ? 'text-expense' : ''}">${state.settings.hideBalance ? '•••' : formatCompact(recap.finalBalance)}</td>
      </tr>
    `;

    requestAnimationFrame(() => drawBalanceHistoryChart(recap.rows));
  }

  function exportRecapCsv() {
    const recap = computeMonthlyRecap(ui.repMonth, ui.repRange, ui.selectedWalletId);
    const header = ['Bulan', 'Saldo Awal', 'Pemasukan', 'Pengeluaran', 'Transfer Bersih', 'Selisih', 'Saldo Akhir'];
    const lines = [header.join(',')];
    recap.rows.forEach(r => {
      lines.push([
        r.fullLabel,
        r.startBalance,
        r.income,
        r.expense,
        r.transferDelta,
        r.balanceDiff,
        r.endingBalance
      ].map(csvCell).join(','));
    });
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dompetku-rekap-bulanan-${ui.repRange}bln-${ui.repMonth}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`Rekap ${ui.repRange} bulan berhasil diunduh`);
  }

  function renderCategoryList(containerId, items, type) {
    const el = $(containerId);
    if (!el) return;
    if (!items.length) {
      el.innerHTML = `<div style="text-align:center;color:var(--muted);font-size:13px;padding:12px 0;">Belum ada transaksi ${type === 'EXPENSE' ? 'pengeluaran' : 'pemasukan'} bulan ini.</div>`;
      return;
    }
    el.innerHTML = items.map(item => `
      <div style="display:flex;align-items:center;gap:12px;padding:8px 0;">
        <div class="cat-badge sm" style="background:${escapeHtml(item.category.color)}">${item.category.icon}</div>
        <div style="flex:1;min-width:0;">
          <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px;">
            <strong class="font-display">${escapeHtml(item.category.name)}</strong>
            <span><strong>${formatRupiah(item.amount, { forceHide: true })}</strong> <span class="text-muted">(${Math.round(item.ratio * 100)}%)</span></span>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${Math.min(100, item.ratio * 100)}%;background:${escapeHtml(item.category.color)};"></div></div>
        </div>
      </div>
    `).join('');
  }

  function getGreeting() {
    const h = new Date().getHours();
    if (h < 11) return 'Selamat pagi ☀️';
    if (h < 15) return 'Selamat siang 🌤️';
    if (h < 18) return 'Selamat sore 🌇';
    return 'Selamat malam 🌙';
  }

  function getRecurringStatus(item, curKey = currentMonthKey()) {
    if (item.lastLoggedMonth === curKey) return 'paid';
    const now = new Date();
    const todayDay = now.getDate();
    const dueDay = Math.max(1, Math.min(31, Number(item.dueDay) || 1));
    if (todayDay > dueDay) return 'overdue';
    if (dueDay - todayDay <= 5) return 'due';
    return 'upcoming';
  }

  function getDueRecurringItems(curKey = currentMonthKey()) {
    return (state.recurring || []).filter(item => {
      const st = getRecurringStatus(item, curKey);
      return st === 'overdue' || st === 'due';
    });
  }

  /* -------------------- Page Renderers -------------------- */
  function renderOverview() {
    const curKey = currentMonthKey();
    const sum = summarizeMonth(curKey, ALL_WALLETS);
    const balances = computeWalletBalances();
    const total = computeTotalBalance(balances);

    const greetEl = $('ov-greeting');
    if (greetEl) greetEl.textContent = getGreeting();

    $('ov-total-balance').textContent = formatRupiah(total, { forceHide: true });
    const heroInc = $('ov-hero-income');
    const heroExp = $('ov-hero-expense');
    if (heroInc) heroInc.textContent = formatRupiah(sum.income, { forceHide: true });
    if (heroExp) heroExp.textContent = formatRupiah(sum.expense, { forceHide: true });

    $('eye-icon').innerHTML = state.settings.hideBalance
      ? '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/>'
      : '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>';

    const alerts = getActiveAlerts();
    const dueRecs = getDueRecurringItems(curKey);
    const totalAlerts = alerts.length + dueRecs.length;
    const badge = $('alert-badge');
    if (totalAlerts > 0) {
      badge.textContent = String(totalAlerts);
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
    const qaRecBadge = $('qa-recurring-badge');
    if (qaRecBadge) qaRecBadge.classList.toggle('hidden', dueRecs.length === 0);

    // Show ALL wallets as attractive mini bank cards (no minimizing/truncation)
    const shadeHex = (hex, pct) => {
      const m = String(hex || '').replace('#', '').match(/^([0-9a-f]{6})$/i);
      if (!m) return '#1E3A8A';
      const num = parseInt(m[1], 16);
      const clamp = v => Math.max(0, Math.min(255, Math.round(v)));
      const f = 1 + pct / 100;
      const r = clamp(((num >> 16) & 255) * f);
      const g = clamp(((num >> 8) & 255) * f);
      const b = clamp((num & 255) * f);
      return `rgb(${r}, ${g}, ${b})`;
    };

    const walletsCountEl = $('ov-wallets-count');
    if (walletsCountEl) walletsCountEl.textContent = `${state.wallets.length}`;

    const walletsEl = $('ov-wallets-list');
    const totalPositive = state.wallets
      .filter(w => w.includeInTotal !== false)
      .reduce((s, w) => s + Math.max(0, balances[w.id] || 0), 0);
    const isOdd = state.wallets.length % 2 === 1;

    let html = state.wallets.map((w, idx) => {
      const bal = balances[w.id] || 0;
      const baseColor = /^#[0-9a-f]{6}$/i.test(w.color || '') ? w.color : '#2563EB';
      const darkColor = shadeHex(baseColor, -28);
      const isWide = isOdd && idx === state.wallets.length - 1;
      const excluded = w.includeInTotal === false;
      const pct = (!excluded && totalPositive > 0 && bal > 0)
        ? Math.min(100, Math.round((bal / totalPositive) * 100))
        : null;

      let metaHtml = '';
      if (bal < 0) {
        metaHtml = `<div class="ov-wcard-meta"><span class="ov-wcard-flag">Saldo minus</span></div>`;
      } else if (excluded) {
        metaHtml = `<div class="ov-wcard-meta"><span class="ov-wcard-flag">Di luar total</span></div>`;
      } else if (pct !== null) {
        metaHtml = `
          <div class="ov-wcard-meta">
            <div class="ov-wcard-track"><div class="ov-wcard-fill" style="width:${pct}%;"></div></div>
            <span class="ov-wcard-pct">${pct}%</span>
          </div>
        `;
      }

      return `
        <button class="ov-wcard ${isWide ? 'wide' : ''} ${excluded ? 'is-excluded' : ''}"
          style="background:linear-gradient(135deg, ${escapeHtml(baseColor)} 0%, ${darkColor} 100%);"
          data-open-wallet="${escapeHtml(w.id)}"
          aria-label="Dompet ${escapeHtml(w.name)}">
          <div class="ov-wcard-top">
            <span class="ov-wcard-icon">${getWalletGlyph(w.icon)}</span>
            <span class="ov-wcard-type">${escapeHtml(getWalletTypeLabel(w.type))}</span>
          </div>
          <div class="ov-wcard-bottom">
            <div class="ov-wcard-name">${escapeHtml(w.name)}</div>
            <div class="ov-wcard-bal">${formatRupiah(bal, { forceHide: true })}</div>
            ${metaHtml}
          </div>
        </button>
      `;
    }).join('');

    if (state.wallets.length <= 1) {
      html += `
        <div class="ov-wcard-setup">
          <button id="btn-setup-3-wallets" class="btn-outline btn-block">
            + Siapkan 3 Dompet (Tunai, BCA, GoPay)
          </button>
        </div>
      `;
    }
    walletsEl.innerHTML = html;

    walletsEl.querySelectorAll('[data-open-wallet]').forEach(btn => {
      btn.addEventListener('click', () => {
        ui.selectedWalletId = btn.dataset.openWallet;
        navigate('transactions');
      });
    });
    const quickSetup = $('btn-setup-3-wallets');
    if (quickSetup) {
      quickSetup.addEventListener('click', () => {
        const names = new Set(state.wallets.map(w => w.name.toLowerCase()));
        [
          { name: 'Bank BCA', type: 'BANK', color: '#2563EB', icon: 'bank' },
          { name: 'GoPay', type: 'EWALLET', color: '#0284C7', icon: 'phone' }
        ].forEach(p => {
          if (!names.has(p.name.toLowerCase())) {
            state.wallets.push({ id: uid('w'), ...p, initialBalance: 0, includeInTotal: true, createdAt: Date.now() });
          }
        });
        saveState();
        showToast('Bank BCA & GoPay berhasil ditambahkan!');
        renderAll();
      });
    }

    // Monthly report card
    $('ov-expense-total').textContent = formatRupiah(sum.expense, { forceHide: true });
    $('ov-income-total').textContent = formatRupiah(sum.income, { forceHide: true });
    $('ov-tab-expense').classList.toggle('active', ui.ovMetric === 'EXPENSE');
    $('ov-tab-income').classList.toggle('active', ui.ovMetric === 'INCOME');

    $('ov-chart-trend').classList.toggle('hidden', ui.ovChartPage !== 0);
    $('ov-chart-category').classList.toggle('hidden', ui.ovChartPage !== 1);
    $('ov-pager-title').textContent = ui.ovChartPage === 0 ? 'Laporan tren' : 'Laporan kategori';
    $('dot-0').classList.toggle('active', ui.ovChartPage === 0);
    $('dot-1').classList.toggle('active', ui.ovChartPage === 1);

    if (ui.ovChartPage === 0) {
      requestAnimationFrame(drawTrendChart);
    } else {
      const catData = computeCategoryTotals(curKey, ui.ovMetric, ALL_WALLETS);
      $('ov-donut-label').textContent = ui.ovMetric === 'EXPENSE' ? 'Pengeluaran' : 'Pemasukan';
      $('ov-donut-val').textContent = state.settings.hideBalance ? '•••' : formatCompact(catData.total);
      drawDonutChart('ov-donut-canvas', catData.items);
      renderCategoryList('ov-cat-list', catData.items, ui.ovMetric);
    }

    // Mini goals card
    const gBody = $('ov-goals-body');
    const gAction = $('ov-goals-action');
    if (gBody && gAction) {
      const goals = state.goals || [];
      gAction.textContent = goals.length ? 'Lihat semua' : 'Buat';
      if (!goals.length) {
        gBody.innerHTML = `<div style="font-size:13px;color:var(--muted);line-height:1.45;">Wujudkan impian Anda! Buat target tabungan seperti dana darurat, liburan, atau gadget baru.</div>`;
      } else {
        gBody.innerHTML = goals.slice(0, 2).map(g => {
          const target = Math.max(1, Number(g.targetAmount) || 1);
          const saved = Math.max(0, Number(g.savedAmount) || 0);
          const pct = Math.min(100, Math.round((saved / target) * 100));
          return `
            <div style="margin-top:8px;">
              <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:5px;gap:8px;">
                <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(g.icon || '🎯')} <strong>${escapeHtml(g.name)}</strong></span>
                <span class="text-primary fw-bold" style="white-space:nowrap;">${pct}%</span>
              </div>
              <div class="progress-track"><div class="progress-fill" style="width:${pct}%;background:${escapeHtml(g.color || '#2563EB')};"></div></div>
            </div>
          `;
        }).join('');
      }
    }

    // Mini budget card
    const bList = computeBudgetProgress(curKey, ALL_WALLETS);
    const bBody = $('ov-budget-body');
    $('ov-budget-action').textContent = bList.length ? 'Lihat semua' : 'Atur';
    if (!bList.length) {
      bBody.innerHTML = `<div style="font-size:13px;color:var(--muted);line-height:1.45;">Belum ada anggaran bulan ini. Ketuk untuk mengatur batas pengeluaran agar lebih terkontrol.</div>`;
    } else {
      bBody.innerHTML = bList.slice(0, 2).map(item => {
        const cat = item.budget.categoryId === ALL_CATEGORIES
          ? { name: 'Semua Kategori', icon: '📊', color: '#2563EB' }
          : getCategory(item.budget.categoryId, 'EXPENSE');
        const barCol = item.status === 'OVER' ? 'var(--expense)' : item.status === 'WARNING' ? 'var(--warning)' : 'var(--primary)';
        return `
          <div style="margin-top:8px;">
            <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:5px;">
              <span>${cat.icon} <strong>${escapeHtml(cat.name)}</strong></span>
              <span class="${item.status === 'OVER' ? 'text-expense fw-bold' : 'text-muted'}">${formatRupiah(item.spent, { forceHide: true })} / ${formatCompact(item.limit)}</span>
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${Math.min(100, item.ratio * 100)}%;background:${barCol};"></div></div>
          </div>
        `;
      }).join('');
    }
  }

  function renderTxWalletTabs() {
    const el = $('tx-wallet-tabs');
    if (!el) return;
    if (ui.selectedWalletId !== ALL_WALLETS && !getWalletById(ui.selectedWalletId)) {
      ui.selectedWalletId = ALL_WALLETS;
    }
    const items = [
      { id: ALL_WALLETS, name: 'Total', isAll: true, color: '' },
      ...state.wallets.map(w => ({ id: w.id, name: w.name, isAll: false, color: w.color || '#2563EB' }))
    ];
    el.innerHTML = items.map(item => {
      const active = ui.selectedWalletId === item.id;
      const prefix = item.isAll
        ? `<span style="font-size:12px;line-height:1;">🌐</span>`
        : `<span class="tx-wallet-tab-dot" style="background:${escapeHtml(item.color)};"></span>`;
      return `
        <button type="button" role="tab" aria-selected="${active ? 'true' : 'false'}"
          class="tx-wallet-tab ${active ? 'active' : ''}" data-tx-wallet-tab="${escapeHtml(item.id)}">
          ${prefix}
          <span>${escapeHtml(item.name)}</span>
        </button>
      `;
    }).join('');

    el.querySelectorAll('[data-tx-wallet-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        const wid = btn.dataset.txWalletTab;
        if (ui.selectedWalletId === wid) return;
        ui.selectedWalletId = wid;
        renderTransactions();
      });
    });

    const activeBtn = el.querySelector('.tx-wallet-tab.active');
    if (activeBtn && typeof activeBtn.scrollIntoView === 'function') {
      activeBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }

  function renderTransactions() {
    renderTxWalletTabs();
    const balances = computeWalletBalances();
    const activeWallet = ui.selectedWalletId === ALL_WALLETS ? null : getWalletById(ui.selectedWalletId);
    const saldoLbl = $('tx-saldo-label');
    if (saldoLbl) saldoLbl.textContent = activeWallet ? `Saldo ${activeWallet.name}` : 'Total Saldo';
    const saldo = activeWallet
      ? (balances[activeWallet.id] || 0)
      : computeTotalBalance(balances);
    $('tx-saldo').textContent = formatRupiah(saldo, { forceHide: true });

    // Month tabs (prev, selected, next)
    const tabsEl = $('tx-month-tabs');
    const tabKeys = [shiftMonth(ui.txMonth, -1), ui.txMonth, shiftMonth(ui.txMonth, 1)];
    tabsEl.innerHTML = tabKeys.map(mk => `
      <button class="month-tab ${mk === ui.txMonth ? 'active' : ''}" data-tx-month="${mk}">
        <span>${formatMonthShortLabel(mk)}</span>
        <span class="bar"></span>
      </button>
    `).join('');
    tabsEl.querySelectorAll('[data-tx-month]').forEach(btn => {
      btn.addEventListener('click', () => {
        ui.txMonth = btn.dataset.txMonth;
        ui.txSelectedDate = null;
        renderTransactions();
      });
    });

    const sum = summarizeMonth(ui.txMonth, ui.selectedWalletId);
    $('tx-sum-income').textContent = formatRupiah(sum.income, { forceHide: true });
    $('tx-sum-expense').textContent = formatRupiah(sum.expense, { forceHide: true });
    const netEl = $('tx-sum-net');
    netEl.textContent = formatRupiah(sum.net, { signed: true, forceHide: true });
    netEl.className = `tx-net-row ${sum.net > 0 ? 'text-income' : sum.net < 0 ? 'text-expense' : ''}`;

    // Calendar panel
    const calPanel = $('calendar-panel');
    calPanel.classList.toggle('hidden', !ui.txShowCalendar);
    $('cal-toggle-label').textContent = ui.txShowCalendar ? 'Tutup kalender' : 'Tampilkan kalender';
    if (ui.txShowCalendar) renderCalendar(sum.txs);

    const filterBar = $('cal-filter-bar');
    if (ui.txSelectedDate) {
      filterBar.classList.remove('hidden');
      const d = parseDateStr(ui.txSelectedDate);
      $('cal-filter-label').textContent = `Filter: ${d.getDate()} ${MONTHS_ID[d.getMonth()]} ${d.getFullYear()}`;
    } else {
      filterBar.classList.add('hidden');
    }

    document.querySelectorAll('.filter-chip[data-tx-filter]').forEach(chip => {
      chip.classList.toggle('active', chip.dataset.txFilter === ui.txTypeFilter);
    });

    let visibleTxs = ui.txSelectedDate ? sum.txs.filter(t => t.date === ui.txSelectedDate) : sum.txs;
    if (ui.txTypeFilter !== 'ALL') {
      visibleTxs = visibleTxs.filter(t => t.type === ui.txTypeFilter);
    }

    const listEl = $('tx-groups-list');
    if (!visibleTxs.length) {
      const filterMsg = ui.txTypeFilter !== 'ALL'
        ? 'Tidak ada transaksi untuk filter ini.'
        : ui.txSelectedDate
          ? 'Tidak ada catatan pada tanggal yang dipilih.'
          : 'Catat pemasukan atau pengeluaran pertama Anda dengan tombol + di bawah.';
      listEl.innerHTML = `
        <div class="empty-state">
          <div style="font-size:48px;margin-bottom:10px;">🧾</div>
          <h3>Belum ada transaksi</h3>
          <p>${filterMsg}</p>
          <button class="btn-primary" id="btn-empty-add-tx">+ Tambah Transaksi</button>
        </div>
      `;
      $('btn-empty-add-tx').addEventListener('click', () => openTxModal());
      return;
    }

    const groups = {};
    visibleTxs.forEach(tx => {
      if (!groups[tx.date]) groups[tx.date] = [];
      groups[tx.date].push(tx);
    });

    listEl.innerHTML = Object.keys(groups).sort((a, b) => b.localeCompare(a)).map(dateStr => {
      const items = groups[dateStr];
      let dayNet = 0;
      items.forEach(tx => {
        if (tx.type === 'INCOME') dayNet += Number(tx.amount) || 0;
        else if (tx.type === 'EXPENSE') dayNet -= Number(tx.amount) || 0;
      });
      const dayNum = String(Number(dateStr.slice(8, 10))).padStart(2, '0');
      const rows = items.map((tx, idx) => {
        const cat = getCategory(tx.categoryId, tx.type);
        const w = getWalletById(tx.walletId);
        const w2 = tx.toWalletId ? getWalletById(tx.toWalletId) : null;
        const subParts = [];
        if (tx.type === 'TRANSFER') {
          subParts.push(`${w ? w.name : 'Dompet'} → ${w2 ? w2.name : 'Dompet'}`);
        } else if (w) {
          subParts.push(w.name);
        }
        if (tx.note) subParts.push(tx.note);

        const valClass = tx.type === 'INCOME' ? 'text-income' : tx.type === 'EXPENSE' ? 'text-expense' : 'text-transfer';
        const valText = tx.type === 'TRANSFER'
          ? formatRupiah(tx.amount, { forceHide: true })
          : formatRupiah(tx.type === 'EXPENSE' ? -tx.amount : tx.amount, { signed: true, forceHide: true });

        return `
          ${idx > 0 ? '<div class="divider divider-inset"></div>' : ''}
          <button class="list-row" data-edit-tx="${escapeHtml(tx.id)}">
            <div class="cat-badge" style="background:${escapeHtml(cat.color)}">
              ${cat.icon}
              ${w ? `<span class="mini-wallet" style="background:${escapeHtml(w.color)}">${getWalletGlyph(w.icon)}</span>` : ''}
            </div>
            <div class="list-row-main">
              <div class="list-row-title">${escapeHtml(cat.name)}</div>
              <div class="list-row-sub">${escapeHtml(subParts.join(' • ') || 'Tanpa catatan')}</div>
            </div>
            ${tx.photoId ? `<span class="photo-badge-btn" role="button" tabindex="0" data-view-photo="${escapeHtml(tx.photoId)}" aria-label="Lihat foto bukti">📷</span>` : ''}
            <div class="list-row-val ${valClass}">${valText}</div>
          </button>
        `;
      }).join('');

      return `
        <div class="day-group">
          <div class="day-group-head">
            <div class="day-num">${dayNum}</div>
            <div class="day-meta">
              <div class="title">${formatRelativeDateTitle(dateStr)}</div>
              <div class="sub">${formatDateSubtitle(dateStr)}</div>
            </div>
            <div class="day-net ${dayNet > 0 ? 'text-income' : dayNet < 0 ? 'text-expense' : ''}">
              ${formatRupiah(dayNet, { signed: true, forceHide: true })}
            </div>
          </div>
          ${rows}
        </div>
      `;
    }).join('');

    listEl.querySelectorAll('[data-view-photo]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        openPhotoLightboxById(btn.dataset.viewPhoto);
      });
    });

    listEl.querySelectorAll('[data-edit-tx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const tx = state.transactions.find(t => t.id === btn.dataset.editTx);
        if (tx) openTxModal(tx);
      });
    });
  }

  function renderCalendar(monthTxs) {
    const grid = $('calendar-grid');
    const [y, m] = ui.txMonth.split('-').map(Number);
    const firstDow = new Date(y, m - 1, 1).getDay();
    const totalDays = daysInMonth(ui.txMonth);

    const hasInc = new Set();
    const hasExp = new Set();
    monthTxs.forEach(tx => {
      if (tx.type === 'INCOME') hasInc.add(tx.date);
      else if (tx.type === 'EXPENSE') hasExp.add(tx.date);
    });

    let html = DAYS_SHORT.map(d => `<div class="cal-head">${d}</div>`).join('');
    for (let i = 0; i < firstDow; i++) html += '<div></div>';
    for (let day = 1; day <= totalDays; day++) {
      const ds = `${ui.txMonth}-${String(day).padStart(2, '0')}`;
      const sel = ui.txSelectedDate === ds;
      html += `
        <button class="cal-cell ${sel ? 'selected' : ''}" data-cal-day="${ds}">
          <span>${day}</span>
          <span class="cal-dots">
            ${hasInc.has(ds) ? '<span class="cal-dot" style="background:var(--income);"></span>' : ''}
            ${hasExp.has(ds) ? '<span class="cal-dot" style="background:var(--expense);"></span>' : ''}
          </span>
        </button>
      `;
    }
    grid.innerHTML = html;
    grid.querySelectorAll('[data-cal-day]').forEach(btn => {
      btn.addEventListener('click', () => {
        const ds = btn.dataset.calDay;
        ui.txSelectedDate = ui.txSelectedDate === ds ? null : ds;
        renderTransactions();
      });
    });
  }

  function renderBudgets() {
    renderWalletChip($('bg-wallet-chip'));
    $('bg-month-label').textContent = formatMonthLabel(ui.bgMonth);
    const container = $('budgets-content');
    const items = computeBudgetProgress(ui.bgMonth, ui.selectedWalletId);
    const prevItems = state.budgets.filter(b => b.monthKey === shiftMonth(ui.bgMonth, -1));

    if (!items.length) {
      container.innerHTML = `
        <div class="empty-state">
          <img src="./img-empty-budget.jpg" alt="Anggaran kosong" />
          <h3>Belum ada anggaran berjalan</h3>
          <p>Atur batas pengeluaran bulanan per kategori agar keuangan Anda tetap aman dan terencana.</p>
          <button id="btn-create-budget-empty" class="btn-primary btn-block" style="max-width:280px;">Buat Anggaran Baru</button>
          ${prevItems.length ? `<button id="btn-copy-prev-empty" class="btn-outline btn-block" style="max-width:280px;margin-top:10px;">Salin dari ${formatMonthLabel(shiftMonth(ui.bgMonth, -1))}</button>` : ''}
        </div>
      `;
      $('btn-create-budget-empty').addEventListener('click', () => openBudgetSheet());
      const cp = $('btn-copy-prev-empty');
      if (cp) cp.addEventListener('click', copyBudgetsFromPrev);
      return;
    }

    const totalLimit = items.reduce((s, x) => s + x.limit, 0);
    const totalSpent = items.reduce((s, x) => s + x.spent, 0);
    const totalRem = totalLimit - totalSpent;
    const totalRatio = totalLimit > 0 ? totalSpent / totalLimit : 0;
    const remDays = remainingDaysInMonth(ui.bgMonth);
    const statusCol = totalRatio >= 1 ? 'var(--expense)' : totalRatio >= 0.8 ? 'var(--warning)' : 'var(--primary)';

    let html = `
      <div class="card bg-summary-card">
        <div style="font-size:11.5px;color:var(--muted);">Sisa Anggaran Bulan Ini</div>
        <div class="font-display fw-bold ${totalRem < 0 ? 'text-expense' : ''}" style="font-size:22px;margin:2px 0 7px;">
          ${formatRupiah(totalRem, { forceHide: true })}
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${Math.min(100, totalRatio * 100)}%;background:${statusCol};"></div></div>
        <div style="display:flex;justify-content:space-between;font-size:11.5px;color:var(--muted);margin-top:7px;">
          <span>Terpakai: <strong style="color:var(--text);">${formatRupiah(totalSpent, { forceHide: true })}</strong></span>
          <span>Batas: <strong style="color:var(--text);">${formatRupiah(totalLimit, { forceHide: true })}</strong></span>
        </div>
        ${remDays > 0 ? `<div style="font-size:11px;color:var(--primary);margin-top:5px;font-weight:600;">Sisa ${remDays} hari • Ideal max ${formatRupiah(Math.max(0, totalRem) / remDays, { forceHide: true })}/hari</div>` : ''}
      </div>
      <div style="padding:0 18px 6px;display:flex;justify-content:space-between;align-items:center;">
        <span class="text-muted fw-semibold" style="font-size:12px;">Daftar Anggaran (${items.length})</span>
        <button class="link-btn" style="font-size:12.5px;" id="btn-add-budget-inline">+ Tambah</button>
      </div>
    `;

    html += items.map(item => {
      const cat = item.budget.categoryId === ALL_CATEGORIES
        ? { name: 'Semua Kategori', icon: '📊', color: '#2563EB' }
        : getCategory(item.budget.categoryId, 'EXPENSE');
      const w = item.budget.walletId === ALL_WALLETS ? null : getWalletById(item.budget.walletId);
      const barCol = item.status === 'OVER' ? 'var(--expense)' : item.status === 'WARNING' ? 'var(--warning)' : 'var(--primary)';
      const badgeLabel = item.status === 'OVER' ? 'Melebihi batas!' : item.status === 'WARNING' ? 'Hampir habis' : `Sisa ${formatRupiah(item.remaining, { forceHide: true })}`;
      const badgeCls = item.status === 'OVER' ? 'text-expense' : item.status === 'WARNING' ? 'text-warning' : 'text-primary';

      return `
        <div class="card bg-card">
          <button class="list-row" data-edit-budget="${escapeHtml(item.budget.id)}">
            <div class="cat-badge" style="background:${escapeHtml(cat.color)}">${cat.icon}</div>
            <div class="list-row-main">
              <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;">
                <span class="list-row-title">${escapeHtml(cat.name)}</span>
                <span class="font-display fw-bold" style="font-size:12px;">${Math.round(item.ratio * 100)}%</span>
              </div>
              <div class="list-row-sub">
                ${w ? escapeHtml(w.name) : 'Semua Dompet'}${item.budget.repeatMonthly ? ' • Berulang' : ''}
              </div>
              <div class="progress-track"><div class="progress-fill" style="width:${Math.min(100, item.ratio * 100)}%;background:${barCol};"></div></div>
              <div style="display:flex;justify-content:space-between;font-size:10.5px;margin-top:4px;">
                <span class="text-muted">${formatRupiah(item.spent, { forceHide: true })} / ${formatRupiah(item.limit, { forceHide: true })}</span>
                <span class="fw-bold ${badgeCls}">${badgeLabel}</span>
              </div>
            </div>
          </button>
        </div>
      `;
    }).join('');

    container.innerHTML = html;
    $('btn-add-budget-inline').addEventListener('click', () => openBudgetSheet());
    container.querySelectorAll('[data-edit-budget]').forEach(btn => {
      btn.addEventListener('click', () => {
        const b = state.budgets.find(x => x.id === btn.dataset.editBudget);
        if (b) openBudgetSheet(b);
      });
    });
  }

  function renderAccount() {
    updatePwaUi();
    updateOfflineStatus();
    $('acc-wallets-count').textContent = `${state.wallets.length} dompet aktif`;
    const totalCats = state.categories.expense.length + state.categories.income.length;
    $('acc-categories-count').textContent = `${state.categories.expense.length} keluar • ${state.categories.income.length} masuk (${totalCats})`;
    const curBudgets = state.budgets.filter(b => b.monthKey === currentMonthKey()).length;
    $('acc-budgets-count').textContent = `${curBudgets} anggaran bulan ini`;
    const gCountEl = $('acc-goals-count');
    if (gCountEl) gCountEl.textContent = `${(state.goals || []).length} target aktif`;
    const rCountEl = $('acc-recurring-count');
    if (rCountEl) rCountEl.textContent = `${(state.recurring || []).length} jadwal bulanan`;
    $('toggle-hide-balance').checked = state.settings.hideBalance;
    $('toggle-dark-mode').checked = state.settings.darkMode;
  }

  function renderGoalsPage() {
    const el = $('goals-content');
    if (!el) return;
    const goals = state.goals || [];
    const totalSaved = goals.reduce((s, g) => s + Math.max(0, Number(g.savedAmount) || 0), 0);
    const totalTarget = goals.reduce((s, g) => s + Math.max(0, Number(g.targetAmount) || 0), 0);
    const overallPct = totalTarget > 0 ? Math.min(100, Math.round((totalSaved / totalTarget) * 100)) : 0;

    if (!goals.length) {
      el.innerHTML = `
        <div class="empty-state">
          <div style="font-size:52px;margin-bottom:10px;">🎯</div>
          <h3>Belum ada target tabungan</h3>
          <p>Tetapkan tujuan keuangan Anda dan pantau progresnya langkah demi langkah.</p>
          <button class="btn-primary" id="btn-empty-add-goal">+ Buat Target Pertama</button>
        </div>
      `;
      $('btn-empty-add-goal').addEventListener('click', () => openGoalSheet());
      return;
    }

    let html = `
      <div class="wallet-hero" style="margin-top:4px;">
        <div class="lbl">Total Dana Terkumpul (${overallPct}%)</div>
        <div class="num">${formatRupiah(totalSaved, { forceHide: true })}</div>
        <div class="progress-track" style="margin-top:12px;background:rgba(255,255,255,0.24);">
          <div class="progress-fill" style="width:${overallPct}%;background:#FFFFFF;"></div>
        </div>
        <div class="wallet-hero-foot">
          <span>Target: ${formatRupiah(totalTarget, { forceHide: true })}</span>
          <span>${goals.length} target</span>
        </div>
      </div>
    `;

    html += goals.map(g => {
      const target = Math.max(1, Number(g.targetAmount) || 1);
      const saved = Math.max(0, Number(g.savedAmount) || 0);
      const rem = Math.max(0, target - saved);
      const pct = Math.min(100, Math.round((saved / target) * 100));
      const done = saved >= target;
      let deadlineText = '';
      if (g.deadline && !done) {
        const diffDays = Math.ceil((parseDateStr(g.deadline) - new Date().setHours(0, 0, 0, 0)) / 86400000);
        if (diffDays > 0) {
          deadlineText = `Batas ${diffDays} hari lagi • ~${formatCompact(rem / diffDays)}/hari`;
        } else {
          deadlineText = 'Melewati tanggal target';
        }
      } else if (done) {
        deadlineText = '🎉 Target tercapai!';
      }

      return `
        <div class="card card-pad" style="margin-bottom:12px;">
          <div style="display:flex;align-items:center;gap:12px;">
            <div class="cat-badge" style="background:${escapeHtml(g.color || '#2563EB')};">${escapeHtml(g.icon || '🎯')}</div>
            <div style="flex:1;min-width:0;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <div class="font-display fw-bold" style="font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(g.name)}</div>
                <span class="status-pill ${done ? 'paid' : ''}" style="${done ? '' : 'background:var(--primary-soft);color:var(--on-primary-soft);'}">${pct}%</span>
              </div>
              <div style="font-size:12px;color:var(--muted);margin-top:2px;">
                ${formatRupiah(saved, { forceHide: true })} / ${formatRupiah(target, { forceHide: true })}
              </div>
            </div>
          </div>
          <div class="progress-track" style="margin-top:12px;">
            <div class="progress-fill" style="width:${pct}%;background:${done ? 'var(--income)' : escapeHtml(g.color || '#2563EB')};"></div>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;font-size:12px;color:var(--muted);">
            <span>${done ? 'Selesai' : `Kurang ${formatRupiah(rem, { forceHide: true })}`}</span>
            ${deadlineText ? `<span>${escapeHtml(deadlineText)}</span>` : ''}
          </div>
          <div class="goal-actions">
            <button class="btn-soft-blue" style="flex:1;" data-goal-deposit="${escapeHtml(g.id)}">+ Setor Tabungan</button>
            <button class="btn-outline" style="min-height:40px;padding:0 16px;" data-goal-edit="${escapeHtml(g.id)}">Edit</button>
          </div>
        </div>
      `;
    }).join('');

    html += `
      <div style="padding:4px 16px 24px;">
        <button id="btn-add-goal-bottom" class="btn-primary btn-block">+ Tambah Target Baru</button>
      </div>
    `;

    el.innerHTML = html;
    el.querySelector('#btn-add-goal-bottom').addEventListener('click', () => openGoalSheet());
    el.querySelectorAll('[data-goal-deposit]').forEach(btn => {
      btn.addEventListener('click', () => {
        const g = (state.goals || []).find(x => x.id === btn.dataset.goalDeposit);
        if (g) openGoalDepositSheet(g);
      });
    });
    el.querySelectorAll('[data-goal-edit]').forEach(btn => {
      btn.addEventListener('click', () => {
        const g = (state.goals || []).find(x => x.id === btn.dataset.goalEdit);
        if (g) openGoalSheet(g);
      });
    });
  }

  function renderRecurringPage() {
    const el = $('recurring-content');
    if (!el) return;
    const items = [...(state.recurring || [])].sort((a, b) => (Number(a.dueDay) || 1) - (Number(b.dueDay) || 1));
    const curKey = currentMonthKey();

    if (!items.length) {
      el.innerHTML = `
        <div class="empty-state">
          <div style="font-size:52px;margin-bottom:10px;">🔁</div>
          <h3>Belum ada tagihan rutin</h3>
          <p>Simpan jadwal rutin seperti listrik, Wi-Fi, kos, langganan, atau gaji agar bisa dicatat 1 klik tiap bulan.</p>
          <button class="btn-primary" id="btn-empty-add-rec">+ Tambah Jadwal Rutin</button>
        </div>
      `;
      $('btn-empty-add-rec').addEventListener('click', () => openRecurringSheet());
      return;
    }

    const totalExp = items.filter(i => i.type !== 'INCOME').reduce((s, i) => s + (Number(i.amount) || 0), 0);
    const unpaidExp = items.filter(i => i.type !== 'INCOME' && i.lastLoggedMonth !== curKey).reduce((s, i) => s + (Number(i.amount) || 0), 0);

    let html = `
      <div class="card rec-summary-card">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div style="font-size:11px;color:var(--muted);">Tagihan rutin bulan ini</div>
            <div class="font-display fw-bold" style="font-size:18px;margin-top:1px;">${formatRupiah(totalExp, { forceHide: true })}</div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:10.5px;color:var(--muted);">Belum dicatat</div>
            <div class="font-display fw-bold ${unpaidExp > 0 ? 'text-expense' : 'text-income'}" style="font-size:14.5px;margin-top:1px;">${formatRupiah(unpaidExp, { forceHide: true })}</div>
          </div>
        </div>
      </div>
    `;

    html += items.map(item => {
      const cat = getCategory(item.categoryId, item.type || 'EXPENSE');
      const w = getWalletById(item.walletId);
      const st = getRecurringStatus(item, curKey);
      const stLabel = st === 'paid'
        ? '✓ Sudah dicatat'
        : st === 'overdue'
          ? `Terlewat • Tgl ${item.dueDay}`
          : st === 'due'
            ? `Segera • Tgl ${item.dueDay}`
            : `Tiap tgl ${item.dueDay}`;
      const stCls = st === 'paid' ? 'paid' : st === 'overdue' ? 'overdue' : st === 'due' ? 'due' : '';

      return `
        <div class="rec-card">
          <div class="rec-card-top">
            <div class="cat-badge" style="background:${escapeHtml(cat.color)};">${escapeHtml(cat.icon)}</div>
            <div style="flex:1;min-width:0;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <div class="font-display fw-bold" style="font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(item.name)}</div>
                <div class="font-display fw-bold ${item.type === 'INCOME' ? 'text-income' : 'text-expense'}" style="font-size:13px;white-space:nowrap;">${item.type === 'INCOME' ? '+' : '-'}${formatRupiah(item.amount, { forceHide: true })}</div>
              </div>
              <div style="display:flex;align-items:center;gap:6px;margin-top:2px;flex-wrap:wrap;">
                <span class="status-pill ${stCls}" style="padding:2px 7px;font-size:10px;${stCls ? '' : 'background:var(--surface-variant);color:var(--muted);'}">${escapeHtml(stLabel)}</span>
                ${w ? `<span style="font-size:10.5px;color:var(--muted);">${escapeHtml(w.name)}</span>` : ''}
              </div>
            </div>
          </div>
          <div class="rec-actions">
            ${st === 'paid'
              ? `<button class="rec-btn-undo" data-rec-undo="${escapeHtml(item.id)}">Tandai Belum Dicatat</button>`
              : `<button class="rec-btn-log" data-rec-log="${escapeHtml(item.id)}">✓ Catat Sekarang</button>`
            }
            <button class="rec-btn-edit" data-rec-edit="${escapeHtml(item.id)}">Edit</button>
          </div>
        </div>
      `;
    }).join('');

    html += `
      <div style="padding:4px 16px 24px;">
        <button id="btn-add-rec-bottom" class="btn-primary btn-block">+ Tambah Jadwal Rutin</button>
      </div>
    `;

    el.innerHTML = html;
    el.querySelector('#btn-add-rec-bottom').addEventListener('click', () => openRecurringSheet());
    el.querySelectorAll('[data-rec-edit]').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = (state.recurring || []).find(x => x.id === btn.dataset.recEdit);
        if (item) openRecurringSheet(item);
      });
    });
    el.querySelectorAll('[data-rec-log]').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = (state.recurring || []).find(x => x.id === btn.dataset.recLog);
        if (!item) return;
        const wid = getWalletById(item.walletId) ? item.walletId : (state.wallets[0]?.id || '');
        if (!wid) { showToast('Tambahkan dompet terlebih dahulu'); return; }
        state.transactions.push({
          id: uid('tx'),
          type: item.type || 'EXPENSE',
          amount: Number(item.amount) || 0,
          walletId: wid,
          toWalletId: '',
          categoryId: item.categoryId || (item.type === 'INCOME' ? 'lainnya_inc' : 'tagihan'),
          date: toDateStr(new Date()),
          note: `${item.name} (Rutin)`,
          photoId: null,
          createdAt: Date.now()
        });
        item.lastLoggedMonth = curKey;
        saveState();
        showToast(`${item.name} dicatat ke transaksi!`);
        renderAll();
      });
    });
    el.querySelectorAll('[data-rec-undo]').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = (state.recurring || []).find(x => x.id === btn.dataset.recUndo);
        if (!item) return;
        item.lastLoggedMonth = '';
        saveState();
        showToast('Status direset ke belum dicatat');
        renderAll();
      });
    });
  }

  function renderCategoriesPage() {
    $('cat-tab-exp').classList.toggle('active', ui.catTab === 'EXPENSE');
    $('cat-tab-inc').classList.toggle('active', ui.catTab === 'INCOME');
    const list = getCategoryList(ui.catTab);
    const listEl = $('categories-manage-list');
    listEl.innerHTML = `
      <div class="card">
        ${list.map((c, idx) => {
          const isFallback = c.id === 'lainnya_exp' || c.id === 'lainnya_inc';
          const txCount = state.transactions.filter(t => t.categoryId === c.id && t.type === ui.catTab).length;
          return `
            ${idx > 0 ? '<div class="divider divider-inset"></div>' : ''}
            <button class="list-row" data-edit-cat="${escapeHtml(c.id)}">
              <div class="cat-badge" style="background:${escapeHtml(c.color)};">${escapeHtml(c.icon)}</div>
              <div class="list-row-main">
                <div class="list-row-title">${escapeHtml(c.name)}</div>
                <div class="list-row-sub">${txCount} transaksi${isFallback ? ' • Bawaan' : ''}</div>
              </div>
              <span class="text-primary fw-bold" style="font-size:13px;">Edit</span>
            </button>
          `;
        }).join('')}
      </div>
    `;
    listEl.querySelectorAll('[data-edit-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cat = list.find(c => c.id === btn.dataset.editCat);
        if (cat) openCategorySheet(ui.catTab, cat);
      });
    });
  }

  function renderWalletsPage() {
    const balances = computeWalletBalances();
    const total = computeTotalBalance(balances);
    $('wallets-total-balance').textContent = formatRupiah(total, { forceHide: true });
    $('wallets-count-label').textContent = `${state.wallets.length} dompet terdaftar`;
    $('btn-start-transfer').classList.toggle('hidden', state.wallets.length < 2);

    const listEl = $('wallets-manage-list');
    listEl.innerHTML = `
      <div class="card">
        ${state.wallets.map((w, idx) => `
          ${idx > 0 ? '<div class="divider divider-inset"></div>' : ''}
          <button class="list-row" data-edit-wallet="${escapeHtml(w.id)}">
            <div class="wallet-avatar"><div class="wallet-avatar-inner" style="background:${escapeHtml(w.color)}">${getWalletGlyph(w.icon)}</div></div>
            <div class="list-row-main">
              <div class="list-row-title">${escapeHtml(w.name)}</div>
              <div class="list-row-sub">${getWalletTypeLabel(w.type)}${w.includeInTotal === false ? ' • Tidak masuk total' : ''}</div>
            </div>
            <div class="list-row-val ${(balances[w.id] || 0) < 0 ? 'text-expense' : ''}">${formatRupiah(balances[w.id] || 0, { forceHide: true })}</div>
          </button>
        `).join('')}
      </div>
    `;
    listEl.querySelectorAll('[data-edit-wallet]').forEach(btn => {
      btn.addEventListener('click', () => {
        const w = getWalletById(btn.dataset.editWallet);
        if (w) openWalletSheet(w);
      });
    });
  }

  function renderReportsPage() {
    renderWalletChip($('rep-wallet-chip'));
    $('rep-month-label').textContent = formatMonthLabel(ui.repMonth);
    const sum = summarizeMonth(ui.repMonth, ui.selectedWalletId);
    $('rep-sum-inc').textContent = state.settings.hideBalance ? '•••' : formatCompact(sum.income);
    $('rep-sum-exp').textContent = state.settings.hideBalance ? '•••' : formatCompact(sum.expense);
    const netEl = $('rep-sum-net');
    netEl.textContent = state.settings.hideBalance ? '•••' : formatCompact(sum.net);
    netEl.className = `font-display fw-bold ${sum.net > 0 ? 'text-income' : sum.net < 0 ? 'text-expense' : 'text-primary'}`;

    $('rep-tab-exp').classList.toggle('active', ui.repMetric === 'EXPENSE');
    $('rep-tab-inc').classList.toggle('active', ui.repMetric === 'INCOME');

    requestAnimationFrame(drawSixMonthBars);
    renderMonthlyRecap();

    const catData = computeCategoryTotals(ui.repMonth, ui.repMetric, ui.selectedWalletId);
    $('rep-donut-label').textContent = ui.repMetric === 'EXPENSE' ? 'Total Keluar' : 'Total Masuk';
    $('rep-donut-val').textContent = state.settings.hideBalance ? '•••' : formatCompact(catData.total);
    drawDonutChart('rep-donut-canvas', catData.items);
    renderCategoryList('rep-cat-list', catData.items, ui.repMetric);
  }

  function renderAll() {
    applyTheme();
    if (ui.route === 'overview') renderOverview();
    else if (ui.route === 'transactions') renderTransactions();
    else if (ui.route === 'budgets') renderBudgets();
    else if (ui.route === 'account') renderAccount();
    else if (ui.route === 'wallets') renderWalletsPage();
    else if (ui.route === 'categories') renderCategoriesPage();
    else if (ui.route === 'goals') renderGoalsPage();
    else if (ui.route === 'recurring') renderRecurringPage();
    else if (ui.route === 'reports') renderReportsPage();
  }

  /* -------------------- Lightbox -------------------- */
  function openPhotoLightbox(dataUrl) {
    if (!dataUrl) return;
    $('photo-lightbox-img').src = dataUrl;
    const wasOpen = $('photo-lightbox').classList.contains('open');
    $('photo-lightbox').classList.add('open');
    if (!wasOpen) pushNavHistory('lightbox');
  }

  async function openPhotoLightboxById(photoId) {
    const dataUrl = await PhotoStore.get(photoId);
    if (!dataUrl) {
      showToast('Foto tidak ditemukan di penyimpanan perangkat');
      return;
    }
    openPhotoLightbox(dataUrl);
  }

  function closeLightbox(fromPopState = false) {
    const el = $('photo-lightbox');
    if (!el.classList.contains('open')) return;
    el.classList.remove('open');
    $('photo-lightbox-img').src = '';
    if (!fromPopState) popNavHistorySafely();
  }

  /* -------------------- Generic Bottom Sheet -------------------- */
  function openSheet(title, bodyHtml, headerAction = null) {
    $('sheet-title').textContent = title;
    $('sheet-body').innerHTML = bodyHtml;
    const actBtn = $('sheet-header-action');
    if (headerAction) {
      actBtn.textContent = headerAction.label;
      actBtn.classList.remove('hidden');
      actBtn.onclick = headerAction.onClick;
    } else {
      actBtn.classList.add('hidden');
      actBtn.onclick = null;
    }
    const wasOpen = $('sheet-backdrop').classList.contains('open');
    $('sheet-backdrop').classList.add('open');
    if (!wasOpen) pushNavHistory('sheet');
  }

  function closeSheet(fromPopState = false) {
    const el = $('sheet-backdrop');
    if (!el.classList.contains('open')) return;
    el.classList.remove('open');
    if (!fromPopState) popNavHistorySafely();
  }

  function openInstallGuideSheet() {
    const isIos = isIosDevice();
    openSheet('Pasang DompetKu (PWA)', `
      <div style="display:flex;align-items:center;gap:12px;background:var(--primary-soft);padding:14px;border-radius:16px;">
        <img src="./icon-192.png" alt="DompetKu" style="width:44px;height:44px;border-radius:12px;" />
        <div style="font-size:13px;color:var(--on-primary-soft);line-height:1.4;">
          <strong>Tanpa APK, langsung dari browser!</strong><br/>Bisa dibuka layar penuh &amp; tetap jalan saat offline.
        </div>
      </div>
      ${isIos ? `
        <div style="font-size:14px;line-height:1.6;">
          <strong>Cara pasang di iPhone / iPad (Safari):</strong><br/>
          1. Ketuk tombol <strong>Bagikan (ikon kotak panah atas)</strong> di bawah layar Safari.<br/>
          2. Gulir lalu pilih <strong>Tambahkan ke Layar Utama</strong>.<br/>
          3. Ketuk <strong>Tambah</strong> — ikon DompetKu akan muncul seperti aplikasi asli!
        </div>
      ` : `
        <div style="font-size:14px;line-height:1.6;">
          <strong>Cara pasang di Android (Chrome):</strong><br/>
          1. Ketuk ikon <strong>titik tiga (⋮)</strong> di pojok kanan atas Chrome.<br/>
          2. Pilih <strong>Tambahkan ke layar utama</strong> atau <strong>Pasang aplikasi</strong>.<br/>
          3. Ketuk <strong>Pasang</strong> — selesai!
        </div>
      `}
      <button class="btn-primary btn-block" id="btn-guide-ok">Mengerti</button>
    `);
    $('btn-guide-ok').addEventListener('click', closeSheet);
  }

  function openWalletPicker({ includeAll = false, currentId = ALL_WALLETS, title = 'Pilih Dompet', onPick }) {
    const balances = computeWalletBalances();
    const total = computeTotalBalance(balances);
    let html = '';
    if (includeAll) {
      html += `
        <button class="list-row" style="padding:10px 4px;border-radius:14px;${currentId === ALL_WALLETS ? 'background:var(--primary-soft);' : ''}" data-pick-w="${ALL_WALLETS}">
          <div class="wallet-chip-globe" style="width:42px;height:42px;font-size:20px;">🌐</div>
          <div class="list-row-main">
            <div class="list-row-title">Semua Dompet (Total)</div>
            <div class="list-row-sub">${state.wallets.length} dompet</div>
          </div>
          <div class="list-row-val">${formatRupiah(total, { forceHide: true })}</div>
        </button>
      `;
    }
    html += state.wallets.map(w => `
      <button class="list-row" style="padding:10px 4px;border-radius:14px;${currentId === w.id ? 'background:var(--primary-soft);' : ''}" data-pick-w="${escapeHtml(w.id)}">
        <div class="wallet-avatar"><div class="wallet-avatar-inner" style="background:${escapeHtml(w.color)}">${getWalletGlyph(w.icon)}</div></div>
        <div class="list-row-main">
          <div class="list-row-title">${escapeHtml(w.name)}</div>
          <div class="list-row-sub">${getWalletTypeLabel(w.type)}</div>
        </div>
        <div class="list-row-val">${formatRupiah(balances[w.id] || 0, { forceHide: true })}</div>
      </button>
    `).join('');

    openSheet(title, html, includeAll ? {
      label: 'Kelola',
      onClick: () => { closeSheet(true); navigate('wallets'); }
    } : null);

    $('sheet-body').querySelectorAll('[data-pick-w]').forEach(btn => {
      btn.addEventListener('click', () => {
        closeSheet();
        onPick(btn.dataset.pickW);
      });
    });
  }

  function openCategorySheet(type = 'EXPENSE', editing = null) {
    const isFallback = editing && (editing.id === 'lainnya_exp' || editing.id === 'lainnya_inc');
    let draft = editing
      ? { ...editing }
      : { id: null, name: '', icon: type === 'INCOME' ? '💰' : '🍽️', color: type === 'INCOME' ? '#2563EB' : '#E55353' };

    const renderForm = () => {
      openSheet(editing ? 'Edit Kategori' : `Tambah Kategori ${type === 'INCOME' ? 'Pemasukan' : 'Pengeluaran'}`, `
        <div style="display:flex;align-items:center;gap:12px;padding:6px 0;">
          <div class="cat-badge" id="cf-preview" style="width:52px;height:52px;font-size:24px;background:${escapeHtml(draft.color)};">${escapeHtml(draft.icon)}</div>
          <div style="flex:1;">
            <label class="form-label">Nama Kategori</label>
            <input type="text" id="cf-name" class="form-input" maxlength="28" placeholder="Mis. Kopi, Parkir, Freelance" value="${escapeHtml(draft.name)}" />
          </div>
        </div>
        <div>
          <label class="form-label">Ikon Emoji (pilih atau ketik sendiri)</label>
          <input type="text" id="cf-icon-input" class="form-input" maxlength="4" value="${escapeHtml(draft.icon)}" style="margin-bottom:8px;text-align:center;font-size:20px;width:78px;" />
          <div class="emoji-grid">
            ${CAT_EMOJIS.map(em => `<button type="button" class="emoji-swatch ${draft.icon === em ? 'active' : ''}" data-cemoji="${em}">${em}</button>`).join('')}
          </div>
        </div>
        <div>
          <label class="form-label">Warna</label>
          <div class="cat-color-grid">
            ${CAT_COLORS.map(c => `<button type="button" class="color-swatch ${draft.color === c ? 'active' : ''}" style="background:${c};" data-ccolor="${c}" aria-label="Pilih warna"></button>`).join('')}
          </div>
        </div>
        <button id="cf-save" class="btn-primary btn-block">${editing ? 'Simpan Perubahan' : 'Simpan Kategori'}</button>
        ${editing && !isFallback ? `<button id="cf-delete" class="btn-danger-soft btn-block">Hapus Kategori Ini</button>` : ''}
      `);

      const body = $('sheet-body');
      const syncFields = () => {
        draft.name = $('cf-name').value;
        const customIcon = $('cf-icon-input').value.trim();
        if (customIcon) draft.icon = customIcon;
      };
      $('cf-icon-input').addEventListener('input', () => {
        const val = $('cf-icon-input').value.trim();
        if (val) {
          draft.icon = val;
          $('cf-preview').textContent = val;
        }
      });
      body.querySelectorAll('[data-cemoji]').forEach(btn => {
        btn.addEventListener('click', () => { syncFields(); draft.icon = btn.dataset.cemoji; renderForm(); });
      });
      body.querySelectorAll('[data-ccolor]').forEach(btn => {
        btn.addEventListener('click', () => { syncFields(); draft.color = btn.dataset.ccolor; renderForm(); });
      });
      $('cf-save').addEventListener('click', () => {
        syncFields();
        const name = draft.name.trim();
        if (!name) { showToast('Nama kategori wajib diisi'); return; }
        const icon = draft.icon.trim() || '📦';
        const key = type === 'INCOME' ? 'income' : 'expense';
        if (editing) {
          const idx = state.categories[key].findIndex(c => c.id === editing.id);
          if (idx >= 0) state.categories[key][idx] = { ...state.categories[key][idx], name, icon, color: draft.color };
          showToast('Kategori diperbarui');
        } else {
          state.categories[key].push({ id: uid('cat'), name, icon, color: draft.color });
          showToast('Kategori baru ditambahkan');
        }
        saveState();
        closeSheet();
        renderAll();
      });
      const del = $('cf-delete');
      if (del) {
        del.addEventListener('click', () => {
          const fallbackId = type === 'INCOME' ? 'lainnya_inc' : 'lainnya_exp';
          const usedTx = state.transactions.filter(t => t.categoryId === editing.id).length;
          const usedBg = state.budgets.filter(b => b.categoryId === editing.id).length;
          const note = (usedTx || usedBg)
            ? ` ${usedTx} transaksi dan ${usedBg} anggaran terkait akan dipindahkan ke "Lainnya".`
            : '';
          showConfirmDialog({
            title: 'Hapus Kategori?',
            message: `Kategori "${editing.name}" akan dihapus.${note}`,
            confirmText: 'Hapus',
            icon: '🗑️',
            danger: true,
            onConfirm: () => {
              const key = type === 'INCOME' ? 'income' : 'expense';
              state.categories[key] = state.categories[key].filter(c => c.id !== editing.id);
              state.transactions.forEach(t => { if (t.categoryId === editing.id) t.categoryId = fallbackId; });
              state.budgets.forEach(b => { if (b.categoryId === editing.id) b.categoryId = fallbackId; });
              if (txDraft.categoryId === editing.id) txDraft.categoryId = fallbackId;
              saveState();
              closeSheet();
              showToast('Kategori dihapus');
              renderAll();
            }
          });
        });
      }
    };
    renderForm();
  }

  function openCategoryPicker({ type = 'EXPENSE', includeAll = false, currentId = '', onPick }) {
    const list = getCategoryList(type);
    let html = '<div class="cat-grid">';
    if (includeAll) {
      html += `
        <button class="cat-tile ${currentId === ALL_CATEGORIES ? 'active' : ''}" data-pick-c="${ALL_CATEGORIES}">
          <div class="cat-badge" style="background:#2563EB;">📊</div>
          <span>Semua</span>
        </button>
      `;
    }
    html += list.map(c => `
      <button class="cat-tile ${currentId === c.id ? 'active' : ''}" data-pick-c="${escapeHtml(c.id)}">
        <div class="cat-badge" style="background:${escapeHtml(c.color)};">${escapeHtml(c.icon)}</div>
        <span>${escapeHtml(c.name)}</span>
      </button>
    `).join('') + '</div>';

    openSheet('Pilih Kategori', html, {
      label: 'Kelola',
      onClick: () => {
        closeSheet(true);
        ui.catTab = type === 'INCOME' ? 'INCOME' : 'EXPENSE';
        if ($('tx-modal').classList.contains('open')) closeTxModal(true);
        navigate('categories');
      }
    });
    $('sheet-body').querySelectorAll('[data-pick-c]').forEach(btn => {
      btn.addEventListener('click', () => {
        closeSheet();
        onPick(btn.dataset.pickC);
      });
    });
  }

  function openSearchSheet() {
    openSheet('Cari Transaksi', `
      <input type="text" id="search-input" class="form-input" placeholder="Ketik catatan, kategori, atau dompet..." />
      <div id="search-results" style="display:flex;flex-direction:column;gap:4px;"></div>
    `);
    const input = $('search-input');
    const resultsEl = $('search-results');

    const runSearch = () => {
      const q = input.value.trim().toLowerCase();
      const matches = [...state.transactions]
        .sort((a, b) => b.date.localeCompare(a.date))
        .filter(tx => {
          if (!q) return true;
          const cat = getCategory(tx.categoryId, tx.type);
          const w = getWalletById(tx.walletId);
          return (tx.note || '').toLowerCase().includes(q)
            || cat.name.toLowerCase().includes(q)
            || (w && w.name.toLowerCase().includes(q));
        })
        .slice(0, 30);

      if (!matches.length) {
        resultsEl.innerHTML = '<div style="text-align:center;color:var(--muted);padding:18px 0;font-size:13px;">Tidak ditemukan transaksi yang cocok.</div>';
        return;
      }
      resultsEl.innerHTML = matches.map(tx => {
        const cat = getCategory(tx.categoryId, tx.type);
        const valCls = tx.type === 'INCOME' ? 'text-income' : tx.type === 'EXPENSE' ? 'text-expense' : 'text-transfer';
        return `
          <button class="list-row" style="padding:10px 4px;" data-search-edit="${escapeHtml(tx.id)}">
            <div class="cat-badge sm" style="background:${escapeHtml(cat.color)};">${escapeHtml(cat.icon)}</div>
            <div class="list-row-main">
              <div class="list-row-title">${escapeHtml(cat.name)}</div>
              <div class="list-row-sub">${tx.date}${tx.note ? ' • ' + escapeHtml(tx.note) : ''}</div>
            </div>
            ${tx.photoId ? `<span class="photo-badge-btn" role="button" data-search-photo="${escapeHtml(tx.photoId)}" aria-label="Lihat foto">📷</span>` : ''}
            <div class="list-row-val ${valCls}">${formatRupiah(tx.type === 'EXPENSE' ? -tx.amount : tx.amount, { signed: tx.type !== 'TRANSFER', forceHide: true })}</div>
          </button>
        `;
      }).join('');
      resultsEl.querySelectorAll('[data-search-photo]').forEach(btn => {
        btn.addEventListener('click', e => {
          e.stopPropagation();
          openPhotoLightboxById(btn.dataset.searchPhoto);
        });
      });
      resultsEl.querySelectorAll('[data-search-edit]').forEach(btn => {
        btn.addEventListener('click', () => {
          const tx = state.transactions.find(t => t.id === btn.dataset.searchEdit);
          if (tx) { closeSheet(true); openTxModal(tx); }
        });
      });
    };

    input.addEventListener('input', runSearch);
    runSearch();
    setTimeout(() => input.focus(), 80);
  }

  function openAlertsSheet() {
    const alerts = getActiveAlerts();
    const dueRecs = getDueRecurringItems();
    if (!alerts.length && !dueRecs.length) {
      openSheet('Pengingat & Tagihan', `
        <div style="text-align:center;padding:24px 8px;">
          <div style="font-size:40px;margin-bottom:8px;">✅</div>
          <div class="font-display fw-bold" style="font-size:16px;margin-bottom:4px;">Semua aman terkendali!</div>
          <div style="font-size:13px;color:var(--muted);">Tidak ada anggaran melebihi 80% dan tidak ada tagihan rutin yang mendekati jatuh tempo.</div>
        </div>
      `);
      return;
    }
    let html = '';
    if (dueRecs.length) {
      html += `<span class="form-label">Tagihan Rutin Perlu Dicatat (${dueRecs.length})</span>`;
      html += dueRecs.map(item => {
        const cat = getCategory(item.categoryId, item.type || 'EXPENSE');
        const st = getRecurringStatus(item);
        return `
          <div style="padding:12px;border-radius:16px;background:var(--surface-variant);display:flex;gap:12px;align-items:center;">
            <div class="cat-badge sm" style="background:${escapeHtml(cat.color)};">${escapeHtml(cat.icon)}</div>
            <div style="flex:1;">
              <div class="font-display fw-bold" style="font-size:14px;">${escapeHtml(item.name)} — Tgl ${item.dueDay}</div>
              <div style="font-size:12px;color:var(--muted);margin-top:2px;">
                ${st === 'overdue' ? 'Sudah melewati jatuh tempo' : 'Segera jatuh tempo'} • ${formatRupiah(item.amount, { forceHide: true })}
              </div>
            </div>
          </div>
        `;
      }).join('') + `<button class="btn-soft-blue btn-block" id="btn-alerts-open-rec">Buka Tagihan &amp; Rutin</button>`;
    }
    if (alerts.length) {
      html += `<span class="form-label" style="margin-top:${dueRecs.length ? '6px' : '0'};">Anggaran (${alerts.length})</span>`;
      html += alerts.map(item => {
        const cat = item.budget.categoryId === ALL_CATEGORIES
          ? { name: 'Semua Kategori', icon: '📊', color: '#2563EB' }
          : getCategory(item.budget.categoryId, 'EXPENSE');
        return `
          <div style="padding:12px;border-radius:16px;background:var(--surface-variant);display:flex;gap:12px;align-items:center;">
            <div class="cat-badge sm" style="background:${escapeHtml(cat.color)};">${escapeHtml(cat.icon)}</div>
            <div style="flex:1;">
              <div class="font-display fw-bold" style="font-size:14px;">${escapeHtml(cat.name)} — ${Math.round(item.ratio * 100)}%</div>
              <div style="font-size:12px;color:var(--muted);margin-top:2px;">
                ${item.status === 'OVER' ? 'Melebihi batas' : 'Hampir habis'} (${formatRupiah(item.spent, { forceHide: true })} / ${formatRupiah(item.limit, { forceHide: true })})
              </div>
            </div>
          </div>
        `;
      }).join('') + `<button class="btn-primary btn-block" id="btn-alerts-open-bg">Kelola Anggaran</button>`;
    }
    openSheet('Pengingat & Tagihan', html);
    const recBtn = $('btn-alerts-open-rec');
    if (recBtn) recBtn.addEventListener('click', () => { closeSheet(true); navigate('recurring'); });
    const bgBtn = $('btn-alerts-open-bg');
    if (bgBtn) bgBtn.addEventListener('click', () => { closeSheet(true); navigate('budgets'); });
  }

  function openGoalSheet(editing = null) {
    let draft = editing
      ? { ...editing }
      : { id: null, name: '', icon: '🎯', color: '#2563EB', targetAmount: 1000000, savedAmount: 0, deadline: '' };

    const renderForm = () => {
      openSheet(editing ? 'Edit Target Tabungan' : 'Tambah Target Tabungan', `
        <div style="display:flex;align-items:center;gap:12px;">
          <div class="cat-badge" id="gf-preview" style="width:52px;height:52px;font-size:24px;background:${escapeHtml(draft.color)};">${escapeHtml(draft.icon)}</div>
          <div style="flex:1;">
            <label class="form-label">Nama Target</label>
            <input type="text" id="gf-name" class="form-input" maxlength="36" placeholder="Mis. Dana Darurat, Laptop, Liburan" value="${escapeHtml(draft.name)}" />
          </div>
        </div>
        <div>
          <label class="form-label">Nominal Target (Rp)</label>
          <input type="number" id="gf-target" class="form-input" min="1" value="${Number(draft.targetAmount) || ''}" placeholder="1000000" />
        </div>
        <div>
          <label class="form-label">Sudah Terkumpul (Rp)</label>
          <input type="number" id="gf-saved" class="form-input" min="0" value="${Number(draft.savedAmount) || 0}" />
        </div>
        <div>
          <label class="form-label">Tanggal Target (Opsional)</label>
          <input type="date" id="gf-deadline" class="form-input" value="${escapeHtml(draft.deadline || '')}" />
        </div>
        <div>
          <label class="form-label">Ikon</label>
          <div class="emoji-grid">
            ${GOAL_EMOJIS.map(em => `<button type="button" class="emoji-swatch ${draft.icon === em ? 'active' : ''}" data-gemoji="${em}">${em}</button>`).join('')}
          </div>
        </div>
        <div>
          <label class="form-label">Warna</label>
          <div class="cat-color-grid">
            ${CAT_COLORS.slice(0, 8).map(c => `<button type="button" class="color-swatch ${draft.color === c ? 'active' : ''}" style="background:${c};" data-gcol="${c}" aria-label="Pilih warna"></button>`).join('')}
          </div>
        </div>
        <button class="btn-primary btn-block" id="gf-save">${editing ? 'Simpan Perubahan' : 'Buat Target'}</button>
        ${editing ? `<button class="btn-danger-soft" id="gf-delete">Hapus Target</button>` : ''}
      `);

      const syncDraft = () => {
        draft.name = $('gf-name').value;
        draft.targetAmount = Number($('gf-target').value) || 0;
        draft.savedAmount = Math.max(0, Number($('gf-saved').value) || 0);
        draft.deadline = $('gf-deadline').value || '';
      };

      document.querySelectorAll('[data-gemoji]').forEach(btn => {
        btn.addEventListener('click', () => {
          syncDraft();
          draft.icon = btn.dataset.gemoji;
          renderForm();
        });
      });
      document.querySelectorAll('[data-gcol]').forEach(btn => {
        btn.addEventListener('click', () => {
          syncDraft();
          draft.color = btn.dataset.gcol;
          renderForm();
        });
      });

      $('gf-save').addEventListener('click', () => {
        syncDraft();
        const name = draft.name.trim();
        if (!name) { showToast('Nama target tidak boleh kosong'); return; }
        if (draft.targetAmount <= 0) { showToast('Nominal target harus lebih dari 0'); return; }
        if (!Array.isArray(state.goals)) state.goals = [];
        if (editing) {
          const idx = state.goals.findIndex(x => x.id === editing.id);
          if (idx >= 0) state.goals[idx] = { ...state.goals[idx], ...draft, name };
          showToast('Target tabungan diperbarui');
        } else {
          state.goals.push({ ...draft, id: uid('goal'), name, createdAt: Date.now() });
          showToast('Target tabungan berhasil dibuat!');
        }
        saveState();
        closeSheet();
        renderAll();
      });

      const delBtn = $('gf-delete');
      if (delBtn) {
        delBtn.addEventListener('click', () => {
          showConfirmDialog({
            title: 'Hapus Target?',
            message: `Target tabungan "${editing.name}" akan dihapus dari daftar Anda.`,
            confirmText: 'Hapus',
            icon: '🎯',
            danger: true,
            onConfirm: () => {
              state.goals = (state.goals || []).filter(x => x.id !== editing.id);
              saveState();
              closeSheet();
              showToast('Target dihapus');
              renderAll();
            }
          });
        });
      }
    };
    renderForm();
  }

  function openGoalDepositSheet(goal) {
    let selectedWalletId = state.wallets[0]?.id || '';
    openSheet(`Setor ke ${goal.name}`, `
      <div style="font-size:13px;color:var(--muted);">
        Saat ini: <strong style="color:var(--text);">${formatRupiah(goal.savedAmount || 0, { forceHide: true })}</strong> dari ${formatRupiah(goal.targetAmount, { forceHide: true })}
      </div>
      <div>
        <label class="form-label">Nominal Setoran (Rp)</label>
        <input type="number" id="gd-amount" class="form-input" min="1" placeholder="100000" value="100000" />
        <div class="chip-row" style="margin-top:8px;">
          ${[50000, 100000, 250000, 500000].map(v => `<button type="button" class="choice-chip" data-gd-quick="${v}">${formatCompact(v)}</button>`).join('')}
        </div>
      </div>
      <label class="toggle-row" style="cursor:pointer;padding:6px 0;">
        <div>
          <div class="font-display fw-semibold" style="font-size:13px;">Catat sebagai pengeluaran</div>
          <div style="font-size:11.5px;color:var(--muted);">Kurangi saldo dari dompet yang dipilih</div>
        </div>
        <span class="switch">
          <input type="checkbox" id="gd-log-tx" />
          <span class="switch-slider"></span>
        </span>
      </label>
      <div id="gd-wallet-wrap" class="hidden">
        <label class="form-label">Ambil dari Dompet</label>
        <select id="gd-wallet" class="form-input">
          ${state.wallets.map(w => `<option value="${escapeHtml(w.id)}" ${w.id === selectedWalletId ? 'selected' : ''}>${escapeHtml(w.name)}</option>`).join('')}
        </select>
      </div>
      <button class="btn-primary btn-block" id="gd-save">Tambahkan Setoran</button>
    `);

    document.querySelectorAll('[data-gd-quick]').forEach(btn => {
      btn.addEventListener('click', () => { $('gd-amount').value = btn.dataset.gdQuick; });
    });
    $('gd-log-tx').addEventListener('change', e => {
      $('gd-wallet-wrap').classList.toggle('hidden', !e.target.checked);
    });
    $('gd-save').addEventListener('click', () => {
      const amt = Number($('gd-amount').value) || 0;
      if (amt <= 0) { showToast('Nominal setoran harus lebih dari 0'); return; }
      const targetGoal = (state.goals || []).find(x => x.id === goal.id);
      if (!targetGoal) return;
      targetGoal.savedAmount = Math.max(0, Number(targetGoal.savedAmount) || 0) + amt;
      if ($('gd-log-tx').checked && $('gd-wallet')?.value) {
        state.transactions.push({
          id: uid('tx'),
          type: 'EXPENSE',
          amount: amt,
          walletId: $('gd-wallet').value,
          toWalletId: '',
          categoryId: 'lainnya_exp',
          date: toDateStr(new Date()),
          note: `Setoran target: ${targetGoal.name}`,
          photoId: null,
          createdAt: Date.now()
        });
      }
      saveState();
      closeSheet();
      showToast(targetGoal.savedAmount >= targetGoal.targetAmount ? '🎉 Selamat! Target tabungan tercapai!' : `Setoran ${formatRupiah(amt)} ditambahkan!`);
      renderAll();
    });
  }

  function openRecurringSheet(editing = null) {
    let draft = editing
      ? { ...editing }
      : {
          id: null,
          name: '',
          type: 'EXPENSE',
          amount: 100000,
          categoryId: 'tagihan',
          walletId: state.wallets[0]?.id || '',
          dueDay: Math.min(28, new Date().getDate()),
          lastLoggedMonth: ''
        };

    const renderForm = () => {
      const cat = getCategory(draft.categoryId, draft.type);
      openSheet(editing ? 'Edit Jadwal Rutin' : 'Tambah Tagihan / Rutin', `
        <div class="seg-tabs" style="margin:0;">
          <button type="button" class="seg-tab ${draft.type === 'EXPENSE' ? 'active' : ''}" data-rtype="EXPENSE">Pengeluaran</button>
          <button type="button" class="seg-tab ${draft.type === 'INCOME' ? 'active' : ''}" data-rtype="INCOME">Pemasukan</button>
        </div>
        <div>
          <label class="form-label">Nama Jadwal</label>
          <input type="text" id="rf-name" class="form-input" maxlength="36" placeholder="Mis. Listrik, Wi-Fi, Kos, Gaji" value="${escapeHtml(draft.name)}" />
        </div>
        <div style="display:flex;gap:10px;">
          <div style="flex:1;">
            <label class="form-label">Nominal (Rp)</label>
            <input type="number" id="rf-amount" class="form-input" min="1" value="${Number(draft.amount) || ''}" />
          </div>
          <div style="width:110px;">
            <label class="form-label">Tanggal (1–31)</label>
            <input type="number" id="rf-day" class="form-input" min="1" max="31" value="${Number(draft.dueDay) || 1}" />
          </div>
        </div>
        <div>
          <label class="form-label">Kategori</label>
          <button type="button" class="form-input" id="rf-pick-cat" style="display:flex;align-items:center;gap:10px;text-align:left;">
            <span class="cat-badge sm" style="background:${escapeHtml(cat.color)};">${escapeHtml(cat.icon)}</span>
            <span class="fw-semibold">${escapeHtml(cat.name)}</span>
          </button>
        </div>
        <div>
          <label class="form-label">Dompet</label>
          <select id="rf-wallet" class="form-input">
            ${state.wallets.map(w => `<option value="${escapeHtml(w.id)}" ${w.id === draft.walletId ? 'selected' : ''}>${escapeHtml(w.name)}</option>`).join('')}
          </select>
        </div>
        <button class="btn-primary btn-block" id="rf-save">${editing ? 'Simpan Perubahan' : 'Simpan Jadwal'}</button>
        ${editing ? `<button class="btn-danger-soft" id="rf-delete">Hapus Jadwal</button>` : ''}
      `);

      const syncDraft = () => {
        draft.name = $('rf-name').value;
        draft.amount = Number($('rf-amount').value) || 0;
        draft.dueDay = Math.max(1, Math.min(31, Number($('rf-day').value) || 1));
        draft.walletId = $('rf-wallet').value || draft.walletId;
      };

      document.querySelectorAll('[data-rtype]').forEach(btn => {
        btn.addEventListener('click', () => {
          syncDraft();
          draft.type = btn.dataset.rtype;
          draft.categoryId = draft.type === 'INCOME'
            ? (state.categories.income[0]?.id || 'lainnya_inc')
            : (state.categories.expense.find(c => c.id === 'tagihan')?.id || state.categories.expense[0]?.id || 'lainnya_exp');
          renderForm();
        });
      });

      $('rf-pick-cat').addEventListener('click', () => {
        syncDraft();
        openCategoryPicker({
          type: draft.type,
          includeAll: false,
          currentId: draft.categoryId,
          onPick: cid => { draft.categoryId = cid; renderForm(); }
        });
      });

      $('rf-save').addEventListener('click', () => {
        syncDraft();
        const name = draft.name.trim();
        if (!name) { showToast('Nama jadwal tidak boleh kosong'); return; }
        if (draft.amount <= 0) { showToast('Nominal harus lebih dari 0'); return; }
        if (!Array.isArray(state.recurring)) state.recurring = [];
        if (editing) {
          const idx = state.recurring.findIndex(x => x.id === editing.id);
          if (idx >= 0) state.recurring[idx] = { ...state.recurring[idx], ...draft, name };
          showToast('Jadwal rutin diperbarui');
        } else {
          state.recurring.push({ ...draft, id: uid('rec'), name, createdAt: Date.now() });
          showToast('Jadwal rutin ditambahkan!');
        }
        saveState();
        closeSheet();
        renderAll();
      });

      const delBtn = $('rf-delete');
      if (delBtn) {
        delBtn.addEventListener('click', () => {
          showConfirmDialog({
            title: 'Hapus Jadwal Rutin?',
            message: `Jadwal "${editing.name}" tidak akan muncul lagi setiap bulan.`,
            confirmText: 'Hapus',
            icon: '🔁',
            danger: true,
            onConfirm: () => {
              state.recurring = (state.recurring || []).filter(x => x.id !== editing.id);
              saveState();
              closeSheet();
              showToast('Jadwal rutin dihapus');
              renderAll();
            }
          });
        });
      }
    };
    renderForm();
  }

  function openWalletSheet(editing = null) {
    let draft = editing
      ? { ...editing }
      : { id: null, name: '', type: 'CASH', color: WALLET_COLORS[0], icon: 'wallet', initialBalance: 0, includeInTotal: true };

    const renderForm = () => {
      openSheet(editing ? 'Edit Dompet' : 'Tambah Dompet', `
        ${!editing ? `
          <span class="form-label">Pilih cepat</span>
          <div class="chip-row">
            ${WALLET_PRESETS.map((p, i) => `<button class="choice-chip" data-preset="${i}">${escapeHtml(p.name)}</button>`).join('')}
          </div>
        ` : ''}
        <div>
          <label class="form-label">Nama Dompet</label>
          <input type="text" id="wf-name" class="form-input" maxlength="40" placeholder="Mis. Dompet Utama, BCA" value="${escapeHtml(draft.name)}" />
        </div>
        <div>
          <label class="form-label">Jenis Dompet</label>
          <div class="chip-row">
            ${WALLET_TYPES.map(t => `<button class="choice-chip ${draft.type === t.id ? 'active' : ''}" data-wtype="${t.id}">${t.label}</button>`).join('')}
          </div>
        </div>
        <div>
          <label class="form-label">Saldo Awal (Rp)</label>
          <input type="number" id="wf-init" class="form-input" value="${draft.initialBalance}" />
        </div>
        <div>
          <label class="form-label">Ikon</label>
          <div class="icon-row">
            ${WALLET_ICONS.map(ic => `<button class="icon-swatch ${draft.icon === ic.id ? 'active' : ''}" style="${draft.icon === ic.id ? `background:${draft.color};` : ''}" data-wicon="${ic.id}">${ic.glyph}</button>`).join('')}
          </div>
        </div>
        <div>
          <label class="form-label">Warna</label>
          <div class="color-row">
            ${WALLET_COLORS.map(c => `<button class="color-swatch ${draft.color === c ? 'active' : ''}" style="background:${c};" data-wcolor="${c}" aria-label="Pilih warna"></button>`).join('')}
          </div>
        </div>
        <div class="toggle-row">
          <div>
            <div class="font-display fw-bold" style="font-size:14px;">Sertakan dalam Total Saldo</div>
            <div style="font-size:12px;color:var(--muted);">Matikan jika ini rekening tabungan terpisah</div>
          </div>
          <label class="switch">
            <input type="checkbox" id="wf-include" ${draft.includeInTotal !== false ? 'checked' : ''} />
            <span class="switch-slider"></span>
          </label>
        </div>
        <button id="wf-save" class="btn-primary btn-block">${editing ? 'Simpan Perubahan' : 'Simpan Dompet'}</button>
        ${editing && state.wallets.length > 1 ? `<button id="wf-delete" class="btn-danger-soft btn-block">Hapus Dompet Ini</button>` : ''}
      `);

      const body = $('sheet-body');
      const syncFields = () => {
        draft.name = $('wf-name').value;
        draft.initialBalance = Number($('wf-init').value) || 0;
        draft.includeInTotal = $('wf-include').checked;
      };
      body.querySelectorAll('[data-preset]').forEach(btn => {
        btn.addEventListener('click', () => {
          const p = WALLET_PRESETS[Number(btn.dataset.preset)];
          draft = { ...draft, name: p.name, type: p.type, color: p.color, icon: p.icon };
          renderForm();
        });
      });
      body.querySelectorAll('[data-wtype]').forEach(btn => {
        btn.addEventListener('click', () => { syncFields(); draft.type = btn.dataset.wtype; renderForm(); });
      });
      body.querySelectorAll('[data-wicon]').forEach(btn => {
        btn.addEventListener('click', () => { syncFields(); draft.icon = btn.dataset.wicon; renderForm(); });
      });
      body.querySelectorAll('[data-wcolor]').forEach(btn => {
        btn.addEventListener('click', () => { syncFields(); draft.color = btn.dataset.wcolor; renderForm(); });
      });
      $('wf-save').addEventListener('click', () => {
        syncFields();
        const name = draft.name.trim();
        if (!name) { showToast('Nama dompet wajib diisi'); return; }
        if (editing) {
          const idx = state.wallets.findIndex(w => w.id === editing.id);
          if (idx >= 0) state.wallets[idx] = { ...state.wallets[idx], ...draft, name };
          showToast('Dompet diperbarui');
        } else {
          state.wallets.push({
            id: uid('w'),
            name,
            type: draft.type,
            color: draft.color,
            icon: draft.icon,
            initialBalance: draft.initialBalance,
            includeInTotal: draft.includeInTotal,
            createdAt: Date.now()
          });
          showToast('Dompet baru ditambahkan');
        }
        saveState();
        closeSheet();
        renderAll();
      });
      const delBtn = $('wf-delete');
      if (delBtn) {
        delBtn.addEventListener('click', () => {
          showConfirmDialog({
            title: 'Hapus Dompet?',
            message: `Dompet "${editing.name}" beserta seluruh transaksi dan anggaran terkait akan dihapus.`,
            confirmText: 'Hapus',
            icon: '💼',
            danger: true,
            onConfirm: () => {
              state.wallets = state.wallets.filter(w => w.id !== editing.id);
              state.transactions = state.transactions.filter(t => t.walletId !== editing.id && t.toWalletId !== editing.id);
              state.budgets = state.budgets.filter(b => b.walletId !== editing.id);
              if (ui.selectedWalletId === editing.id) ui.selectedWalletId = ALL_WALLETS;
              saveState();
              closeSheet();
              showToast('Dompet dihapus');
              renderAll();
            }
          });
        });
      }
    };
    renderForm();
  }

  function openBudgetSheet(editing = null) {
    let draft = editing
      ? { ...editing }
      : {
          id: null,
          monthKey: ui.bgMonth,
          categoryId: 'makanan',
          walletId: ui.selectedWalletId === ALL_WALLETS ? ALL_WALLETS : ui.selectedWalletId,
          limitAmount: 500000,
          repeatMonthly: true
        };

    const renderForm = () => {
      const cat = draft.categoryId === ALL_CATEGORIES
        ? { name: 'Semua Kategori', icon: '📊', color: '#2563EB' }
        : getCategory(draft.categoryId, 'EXPENSE');
      const w = draft.walletId === ALL_WALLETS ? null : getWalletById(draft.walletId);

      openSheet(editing ? 'Edit Anggaran' : 'Buat Anggaran', `
        <div>
          <label class="form-label">Kategori</label>
          <button class="form-input" id="bf-pick-cat" style="display:flex;align-items:center;gap:10px;text-align:left;">
            <span class="cat-badge sm" style="background:${cat.color};">${cat.icon}</span>
            <span class="fw-semibold">${escapeHtml(cat.name)}</span>
          </button>
        </div>
        <div>
          <label class="form-label">Dompet</label>
          <button class="form-input" id="bf-pick-wallet" style="display:flex;align-items:center;gap:10px;text-align:left;">
            <span style="font-size:18px;">${w ? getWalletGlyph(w.icon) : '🌐'}</span>
            <span class="fw-semibold">${w ? escapeHtml(w.name) : 'Semua Dompet'}</span>
          </button>
        </div>
        <div>
          <label class="form-label">Batas Anggaran Bulan ${formatMonthLabel(draft.monthKey)} (Rp)</label>
          <input type="number" id="bf-limit" class="form-input" value="${draft.limitAmount}" min="1000" step="10000" />
          <div class="chip-row" style="margin-top:8px;">
            ${[250000, 500000, 1000000, 2000000, 3000000].map(v => `<button class="choice-chip" data-blimit="${v}">${formatCompact(v)}</button>`).join('')}
          </div>
        </div>
        <div class="toggle-row">
          <div>
            <div class="font-display fw-bold" style="font-size:14px;">Ulangi tiap bulan</div>
            <div style="font-size:12px;color:var(--muted);">Memudahkan saat menyalin ke bulan berikutnya</div>
          </div>
          <label class="switch">
            <input type="checkbox" id="bf-repeat" ${draft.repeatMonthly ? 'checked' : ''} />
            <span class="switch-slider"></span>
          </label>
        </div>
        <button id="bf-save" class="btn-primary btn-block">${editing ? 'Simpan Perubahan' : 'Simpan Anggaran'}</button>
        ${editing ? `<button id="bf-delete" class="btn-danger-soft btn-block">Hapus Anggaran</button>` : ''}
      `);

      $('bf-pick-cat').addEventListener('click', () => {
        draft.limitAmount = Number($('bf-limit').value) || 0;
        draft.repeatMonthly = $('bf-repeat').checked;
        openCategoryPicker({
          type: 'EXPENSE',
          includeAll: true,
          currentId: draft.categoryId,
          onPick: cid => { draft.categoryId = cid; renderForm(); }
        });
      });
      $('bf-pick-wallet').addEventListener('click', () => {
        draft.limitAmount = Number($('bf-limit').value) || 0;
        draft.repeatMonthly = $('bf-repeat').checked;
        openWalletPicker({
          includeAll: true,
          currentId: draft.walletId,
          title: 'Berlaku untuk Dompet',
          onPick: wid => { draft.walletId = wid; renderForm(); }
        });
      });
      $('sheet-body').querySelectorAll('[data-blimit]').forEach(btn => {
        btn.addEventListener('click', () => {
          $('bf-limit').value = btn.dataset.blimit;
        });
      });
      $('bf-save').addEventListener('click', () => {
        const limit = Number($('bf-limit').value) || 0;
        if (limit <= 0) { showToast('Batas anggaran harus lebih dari 0'); return; }
        draft.limitAmount = Math.round(limit);
        draft.repeatMonthly = $('bf-repeat').checked;
        if (editing) {
          const idx = state.budgets.findIndex(b => b.id === editing.id);
          if (idx >= 0) state.budgets[idx] = { ...state.budgets[idx], ...draft };
          showToast('Anggaran diperbarui');
        } else {
          state.budgets.push({ ...draft, id: uid('bg'), createdAt: Date.now() });
          showToast('Anggaran berhasil dibuat');
        }
        saveState();
        closeSheet();
        renderAll();
      });
      const del = $('bf-delete');
      if (del) {
        del.addEventListener('click', () => {
          state.budgets = state.budgets.filter(b => b.id !== editing.id);
          saveState();
          closeSheet();
          showToast('Anggaran dihapus');
          renderAll();
        });
      }
    };
    renderForm();
  }

  function copyBudgetsFromPrev() {
    const prevKey = shiftMonth(ui.bgMonth, -1);
    const prev = state.budgets.filter(b => b.monthKey === prevKey);
    if (!prev.length) {
      showToast(`Tidak ada anggaran di ${formatMonthLabel(prevKey)}`);
      return;
    }
    const existingKeys = new Set(
      state.budgets.filter(b => b.monthKey === ui.bgMonth).map(b => `${b.categoryId}__${b.walletId}`)
    );
    let added = 0;
    prev.forEach(b => {
      const k = `${b.categoryId}__${b.walletId}`;
      if (!existingKeys.has(k)) {
        state.budgets.push({
          ...b,
          id: uid('bg'),
          monthKey: ui.bgMonth,
          createdAt: Date.now()
        });
        added++;
      }
    });
    if (added > 0) {
      saveState();
      showToast(`${added} anggaran disalin dari ${formatMonthLabel(prevKey)}`);
      renderAll();
    } else {
      showToast('Semua anggaran bulan lalu sudah ada');
    }
  }

  /* -------------------- Fullscreen Add / Edit Transaction -------------------- */
  function openTxModal(editingTx = null, presetType = 'EXPENSE') {
    if (!state.wallets.length) {
      showToast('Tambahkan dompet terlebih dahulu');
      return;
    }
    if (editingTx) {
      txDraft.editingId = editingTx.id;
      txDraft.type = editingTx.type;
      txDraft.walletId = editingTx.walletId;
      txDraft.toWalletId = editingTx.toWalletId || (state.wallets.find(w => w.id !== editingTx.walletId)?.id || '');
      txDraft.categoryId = editingTx.categoryId;
      txDraft.expr = String(Math.round(Number(editingTx.amount) || 0));
      txDraft.note = editingTx.note || '';
      txDraft.date = editingTx.date;
      txDraft.photoId = editingTx.photoId || null;
      txDraft.origPhotoId = editingTx.photoId || null;
      txDraft.photoDataUrl = null;
      txDraft.photoDirty = false;
      if (txDraft.photoId) {
        const expectedId = txDraft.photoId;
        PhotoStore.get(expectedId).then(url => {
          if (txDraft.photoId === expectedId && url) {
            txDraft.photoDataUrl = url;
            renderTxPhotoUi();
          }
        });
      }
    } else {
      txDraft.editingId = null;
      txDraft.type = presetType;
      const defaultW = ui.selectedWalletId !== ALL_WALLETS && getWalletById(ui.selectedWalletId)
        ? ui.selectedWalletId
        : state.wallets[0].id;
      txDraft.walletId = defaultW;
      txDraft.toWalletId = state.wallets.find(w => w.id !== defaultW)?.id || '';
      const defExpCat = state.categories.expense[0]?.id || 'lainnya_exp';
      const defIncCat = state.categories.income[0]?.id || 'lainnya_inc';
      txDraft.categoryId = presetType === 'INCOME' ? defIncCat : presetType === 'TRANSFER' ? 'transfer' : defExpCat;
      txDraft.expr = '';
      txDraft.note = '';
      txDraft.date = ui.txSelectedDate || toDateStr(new Date());
      txDraft.photoId = null;
      txDraft.origPhotoId = null;
      txDraft.photoDataUrl = null;
      txDraft.photoDirty = false;
    }

    $('tx-modal-title').textContent = editingTx ? 'Edit transaksi' : 'Tambah transaksi';
    $('tx-modal-delete').classList.toggle('hidden', !editingTx);
    $('tx-note-input').value = txDraft.note;
    $('tx-date-input').value = txDraft.date;
    $('tx-form-error').classList.add('hidden');
    const wasOpen = $('tx-modal').classList.contains('open');
    $('tx-modal').classList.add('open');
    if (!wasOpen) pushNavHistory('tx-modal');
    renderTxDraft();
  }

  function closeTxModal(fromPopState = false) {
    const el = $('tx-modal');
    if (!el.classList.contains('open')) return;
    el.classList.remove('open');
    if (!fromPopState) popNavHistorySafely();
  }

  function renderTxPhotoUi() {
    const section = $('tx-photo-section');
    if (!section) return;
    if (txDraft.type !== 'EXPENSE') {
      section.classList.add('hidden');
      return;
    }
    section.classList.remove('hidden');
    const actions = $('tx-photo-actions');
    const previewWrap = $('tx-photo-preview-wrap');
    const img = $('tx-photo-preview-img');
    if (txDraft.photoDataUrl) {
      actions.classList.add('hidden');
      previewWrap.classList.remove('hidden');
      img.src = txDraft.photoDataUrl;
    } else {
      actions.classList.remove('hidden');
      previewWrap.classList.add('hidden');
      img.src = '';
    }
  }

  async function handleTxPhotoPicked(file) {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Pilih file gambar (JPG/PNG)');
      return;
    }
    try {
      showToast('Memproses foto...');
      const compressed = await compressImageFile(file, 960, 0.72);
      txDraft.photoId = uid('ph');
      txDraft.photoDataUrl = compressed;
      txDraft.photoDirty = true;
      renderTxPhotoUi();
      showToast('Foto bukti siap disimpan');
    } catch (err) {
      showToast(err?.message || 'Gagal memuat foto');
    }
  }

  function renderTxDraft() {
    document.querySelectorAll('.seg-tab[data-tx-type]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.txType === txDraft.type);
    });

    const w = getWalletById(txDraft.walletId) || state.wallets[0];
    $('tx-pick-wallet').innerHTML = `
      <div class="wallet-avatar sm"><div class="wallet-avatar-inner" style="background:${escapeHtml(w.color)}">${getWalletGlyph(w.icon)}</div></div>
      <div style="flex:1;min-width:0;">
        <div style="font-size:11px;color:var(--muted);">${txDraft.type === 'TRANSFER' ? 'Dari dompet' : 'Dompet'}</div>
        <div class="font-display fw-bold" style="font-size:15px;">${escapeHtml(w.name)}</div>
      </div>
      <span class="text-muted">›</span>
    `;

    const toRow = $('tx-pick-to-wallet');
    if (txDraft.type === 'TRANSFER') {
      toRow.classList.remove('hidden');
      const w2 = getWalletById(txDraft.toWalletId);
      toRow.innerHTML = w2 ? `
        <div class="wallet-avatar sm"><div class="wallet-avatar-inner" style="background:${escapeHtml(w2.color)}">${getWalletGlyph(w2.icon)}</div></div>
        <div style="flex:1;min-width:0;">
          <div style="font-size:11px;color:var(--muted);">Ke dompet tujuan</div>
          <div class="font-display fw-bold" style="font-size:15px;">${escapeHtml(w2.name)}</div>
        </div>
        <span class="text-muted">›</span>
      ` : `
        <div class="wallet-avatar sm"><div class="wallet-avatar-inner" style="background:var(--muted)">?</div></div>
        <div style="flex:1;color:var(--expense);font-weight:600;font-size:14px;">Pilih dompet tujuan (butuh ≥ 2 dompet)</div>
      `;
    } else {
      toRow.classList.add('hidden');
    }

    const catRow = $('tx-pick-category');
    if (txDraft.type === 'TRANSFER') {
      catRow.classList.add('hidden');
    } else {
      catRow.classList.remove('hidden');
      const cat = getCategory(txDraft.categoryId, txDraft.type);
      catRow.innerHTML = `
        <div class="cat-badge sm" style="background:${escapeHtml(cat.color)};">${escapeHtml(cat.icon)}</div>
        <div style="flex:1;min-width:0;">
          <div style="font-size:11px;color:var(--muted);">Kategori</div>
          <div class="font-display fw-bold" style="font-size:15px;">${escapeHtml(cat.name)}</div>
        </div>
        <span class="text-muted">›</span>
      `;
    }

    renderTxPhotoUi();

    const expr = txDraft.expr;
    const isFormula = hasOperator(expr);
    const val = evalExpression(expr);
    const displayEl = $('tx-amount-display');
    const previewEl = $('tx-amount-preview');

    if (!expr) {
      displayEl.textContent = '0';
    } else if (isFormula) {
      displayEl.textContent = formatExpressionDisplay(expr);
    } else {
      displayEl.textContent = Number.isFinite(val) ? formatNumberPlain(val) : expr;
    }

    if (isFormula && Number.isFinite(val)) {
      previewEl.textContent = `= Rp ${formatNumberPlain(val)}`;
      previewEl.classList.remove('hidden');
    } else {
      previewEl.classList.add('hidden');
    }

    const actionBtn = $('kp-action-btn');
    actionBtn.textContent = isFormula ? '=' : '✓';
    actionBtn.classList.toggle('eq', isFormula);

    const canSave = Number.isFinite(val) && val > 0 && (txDraft.type !== 'TRANSFER' || (txDraft.toWalletId && txDraft.toWalletId !== txDraft.walletId));
    $('btn-save-tx').disabled = !canSave;
  }

  function handleKeypad(key) {
    $('tx-form-error').classList.add('hidden');
    if (key === 'C') {
      txDraft.expr = '';
    } else if (key === 'DEL') {
      txDraft.expr = txDraft.expr.slice(0, -1);
    } else if (key === 'ACTION') {
      if (hasOperator(txDraft.expr)) {
        const res = evalExpression(txDraft.expr);
        if (Number.isFinite(res) && res >= 0) {
          txDraft.expr = String(Math.round(res));
        } else {
          showTxError('Perhitungan tidak valid');
        }
      } else {
        saveTxDraft();
        return;
      }
    } else if (['+', '-', '*', '/'].includes(key)) {
      if (!txDraft.expr) return;
      if (['+', '-', '*', '/'].includes(txDraft.expr.slice(-1))) {
        txDraft.expr = txDraft.expr.slice(0, -1) + key;
      } else {
        txDraft.expr += key;
      }
    } else if (key === '.') {
      const lastSeg = txDraft.expr.split(/[+\-*/]/).pop();
      if (!lastSeg.includes('.')) txDraft.expr += lastSeg ? '.' : '0.';
    } else if (txDraft.expr.length < 18) {
      txDraft.expr += key;
    }
    renderTxDraft();
  }

  function showTxError(msg) {
    const el = $('tx-form-error');
    el.textContent = msg;
    el.classList.remove('hidden');
  }

  function saveTxDraft() {
    const val = Math.round(evalExpression(txDraft.expr));
    if (!Number.isFinite(val) || val <= 0) {
      showTxError('Masukkan nominal lebih dari Rp 0');
      return;
    }
    if (txDraft.type === 'TRANSFER') {
      if (state.wallets.length < 2 || !txDraft.toWalletId) {
        showTxError('Tambahkan minimal 2 dompet untuk transfer');
        return;
      }
      if (txDraft.toWalletId === txDraft.walletId) {
        showTxError('Dompet tujuan harus berbeda');
        return;
      }
    }

    const keepPhotoId = txDraft.type === 'EXPENSE' ? txDraft.photoId : null;
    if (txDraft.origPhotoId && txDraft.origPhotoId !== keepPhotoId) {
      PhotoStore.remove(txDraft.origPhotoId);
    }
    if (keepPhotoId && txDraft.photoDirty && txDraft.photoDataUrl) {
      PhotoStore.put(keepPhotoId, txDraft.photoDataUrl);
    }

    const record = {
      id: txDraft.editingId || uid('tx'),
      type: txDraft.type,
      walletId: txDraft.walletId,
      toWalletId: txDraft.type === 'TRANSFER' ? txDraft.toWalletId : null,
      categoryId: txDraft.type === 'TRANSFER' ? 'transfer' : txDraft.categoryId,
      amount: val,
      note: $('tx-note-input').value.trim(),
      date: $('tx-date-input').value || toDateStr(new Date()),
      photoId: keepPhotoId,
      createdAt: Date.now()
    };

    if (txDraft.editingId) {
      const idx = state.transactions.findIndex(t => t.id === txDraft.editingId);
      if (idx >= 0) {
        record.createdAt = state.transactions[idx].createdAt || record.createdAt;
        state.transactions[idx] = record;
      }
      showToast('Transaksi diperbarui');
    } else {
      state.transactions.push(record);
      showToast('Transaksi tersimpan');
    }

    saveState();
    ui.txMonth = record.date.slice(0, 7);
    closeTxModal();
    renderAll();
  }

  function csvCell(val) {
    const s = String(val ?? '');
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }

  function exportCsv() {
    const sorted = [...state.transactions].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const header = ['Tanggal', 'Tipe', 'Kategori', 'Dompet', 'Dompet Tujuan', 'Nominal', 'Catatan'];
    const lines = [header.join(',')];
    sorted.forEach(tx => {
      const cat = getCategory(tx.categoryId, tx.type);
      const w = getWalletById(tx.walletId);
      const w2 = tx.toWalletId ? getWalletById(tx.toWalletId) : null;
      const tipe = tx.type === 'INCOME' ? 'Pemasukan' : tx.type === 'TRANSFER' ? 'Transfer' : 'Pengeluaran';
      lines.push([
        tx.date || '',
        tipe,
        cat.name || '',
        w ? w.name : '',
        w2 ? w2.name : '',
        Number(tx.amount) || 0,
        tx.note || ''
      ].map(csvCell).join(','));
    });
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dompetku-transaksi-${toDateStr(new Date())}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`Ekspor CSV (${sorted.length} transaksi) berhasil diunduh`);
  }

  /* -------------------- Backup Export / Import -------------------- */
  async function exportBackup() {
    const photos = await PhotoStore.getAll();
    const payload = JSON.stringify({
      app: 'DompetKu PWA',
      version: 3,
      exportedAt: new Date().toISOString(),
      ...state,
      photos
    }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dompetku-backup-${toDateStr(new Date())}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Backup JSON (termasuk foto) berhasil diunduh');
  }

  function importBackup(file) {
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        if (!parsed || !Array.isArray(parsed.wallets) || !Array.isArray(parsed.transactions) || !Array.isArray(parsed.budgets)) {
          showToast('Format file backup tidak valid');
          return;
        }
        if (!parsed.wallets.length) {
          showToast('File backup tidak memiliki dompet');
          return;
        }
        showConfirmDialog({
          title: 'Pulihkan Backup?',
          message: `Pulihkan ${parsed.wallets.length} dompet, ${parsed.transactions.length} transaksi, dan ${parsed.budgets.length} anggaran? Data saat ini akan diganti.`,
          confirmText: 'Pulihkan',
          icon: '📥',
          danger: false,
          onConfirm: async () => {
            state = {
              wallets: parsed.wallets,
              categories: ensureCategories(parsed.categories),
              transactions: parsed.transactions,
              budgets: parsed.budgets,
              goals: Array.isArray(parsed.goals) ? parsed.goals : [],
              recurring: Array.isArray(parsed.recurring) ? parsed.recurring : [],
              settings: {
                ...state.settings,
                hideBalance: Boolean(parsed.settings?.hideBalance),
                darkMode: Boolean(parsed.settings?.darkMode)
              }
            };
            if (parsed.photos && typeof parsed.photos === 'object') {
              await PhotoStore.clear();
              const entries = Object.entries(parsed.photos);
              for (const [id, dataUrl] of entries) {
                if (typeof dataUrl === 'string' && dataUrl.startsWith('data:image/')) {
                  await PhotoStore.put(id, dataUrl);
                }
              }
            }
            ui.selectedWalletId = ALL_WALLETS;
            saveState();
            renderAll();
            showToast('Backup berhasil dipulihkan!');
          }
        });
      } catch {
        showToast('Gagal membaca file JSON');
      }
    };
    reader.readAsText(file);
  }

  /* -------------------- Event Wiring -------------------- */
  function bindEvents() {
    // Bottom nav
    document.querySelectorAll('.nav-item[data-route]').forEach(btn => {
      btn.addEventListener('click', () => navigate(btn.dataset.route));
    });
    $('btn-fab-add').addEventListener('click', () => openTxModal());

    // Overview
    $('btn-toggle-eye').addEventListener('click', () => {
      state.settings.hideBalance = !state.settings.hideBalance;
      saveState();
      renderAll();
    });
    $('btn-ov-search').addEventListener('click', openSearchSheet);
    $('btn-ov-alerts').addEventListener('click', openAlertsSheet);
    $('btn-see-all-wallets').addEventListener('click', () => navigate('wallets'));
    $('btn-ov-reports').addEventListener('click', () => navigate('reports'));
    $('ov-goals-card').addEventListener('click', () => navigate('goals'));
    $('ov-budget-card').addEventListener('click', () => navigate('budgets'));
    $('qa-transfer').addEventListener('click', () => {
      if (state.wallets.length < 2) {
        showToast('Tambahkan minimal 2 dompet untuk melakukan transfer');
        navigate('wallets');
        return;
      }
      openTxModal(null, 'TRANSFER');
    });
    $('qa-goals').addEventListener('click', () => navigate('goals'));
    $('qa-recurring').addEventListener('click', () => navigate('recurring'));
    $('qa-reports').addEventListener('click', () => navigate('reports'));

    $('ov-tab-expense').addEventListener('click', () => { ui.ovMetric = 'EXPENSE'; ui.ovSelectedDay = null; renderOverview(); });
    $('ov-tab-income').addEventListener('click', () => { ui.ovMetric = 'INCOME'; ui.ovSelectedDay = null; renderOverview(); });
    $('btn-chart-prev').addEventListener('click', () => { ui.ovChartPage = ui.ovChartPage === 0 ? 1 : 0; renderOverview(); });
    $('btn-chart-next').addEventListener('click', () => { ui.ovChartPage = ui.ovChartPage === 0 ? 1 : 0; renderOverview(); });

    $('trend-canvas').addEventListener('click', e => {
      const canvas = $('trend-canvas');
      const meta = canvas._chartMeta;
      if (!meta) return;
      const rect = canvas.getBoundingClientRect();
      const relX = e.clientX - rect.left - meta.padLeft;
      const ratio = Math.max(0, Math.min(1, relX / meta.chartW));
      const idx = Math.round(ratio * (meta.totalDays - 1));
      ui.ovSelectedDay = Math.min(idx, meta.todayIdx) + 1;
      drawTrendChart();
    });

    // PWA install controls
    $('btn-pwa-install-banner').addEventListener('click', triggerPwaInstall);
    $('btn-pwa-dismiss').addEventListener('click', () => {
      state.settings.pwaBannerDismissed = true;
      saveState();
      updatePwaUi();
    });
    $('btn-account-install-pwa').addEventListener('click', triggerPwaInstall);

    // Transactions
    $('btn-tx-search').addEventListener('click', openSearchSheet);
    $('btn-tx-reports').addEventListener('click', () => navigate('reports'));
    $('btn-toggle-calendar').addEventListener('click', () => {
      ui.txShowCalendar = !ui.txShowCalendar;
      renderTransactions();
    });
    $('btn-cal-clear').addEventListener('click', () => {
      ui.txSelectedDate = null;
      renderTransactions();
    });
    document.querySelectorAll('.filter-chip[data-tx-filter]').forEach(chip => {
      chip.addEventListener('click', () => {
        ui.txTypeFilter = chip.dataset.txFilter || 'ALL';
        renderTransactions();
      });
    });

    // Budgets
    $('bg-wallet-chip').addEventListener('click', () => {
      openWalletPicker({
        includeAll: true,
        currentId: ui.selectedWalletId,
        onPick: id => { ui.selectedWalletId = id; renderAll(); }
      });
    });
    $('btn-bg-copy').addEventListener('click', copyBudgetsFromPrev);
    $('bg-prev-month').addEventListener('click', () => { ui.bgMonth = shiftMonth(ui.bgMonth, -1); renderBudgets(); });
    $('bg-next-month').addEventListener('click', () => { ui.bgMonth = shiftMonth(ui.bgMonth, 1); renderBudgets(); });

    // Account
    $('acc-open-wallets').addEventListener('click', () => navigate('wallets'));
    $('acc-open-categories').addEventListener('click', () => navigate('categories'));
    $('acc-open-goals').addEventListener('click', () => navigate('goals'));
    $('acc-open-recurring').addEventListener('click', () => navigate('recurring'));
    $('acc-open-budgets').addEventListener('click', () => navigate('budgets'));
    $('acc-open-reports').addEventListener('click', () => navigate('reports'));
    $('toggle-hide-balance').addEventListener('change', e => {
      state.settings.hideBalance = e.target.checked;
      saveState();
      renderAll();
    });
    $('toggle-dark-mode').addEventListener('change', e => {
      state.settings.darkMode = e.target.checked;
      saveState();
      applyTheme();
      renderAll();
    });
    $('btn-export-json').addEventListener('click', () => { exportBackup(); });
    $('btn-export-csv').addEventListener('click', () => { exportCsv(); });
    $('btn-import-json').addEventListener('click', () => $('import-file-input').click());
    $('import-file-input').addEventListener('change', e => {
      const file = e.target.files?.[0];
      if (file) importBackup(file);
      e.target.value = '';
    });
    $('btn-reset-data').addEventListener('click', () => {
      showConfirmDialog({
        title: 'Hapus Semua Data?',
        message: 'Semua dompet, kategori khusus, transaksi, foto, target tabungan, jadwal rutin, dan anggaran di perangkat ini akan dihapus permanen.',
        confirmText: 'Hapus Semua',
        icon: '⚠️',
        danger: true,
        onConfirm: async () => {
          state = defaultState();
          await PhotoStore.clear();
          ui.selectedWalletId = ALL_WALLETS;
          saveState();
          renderAll();
          showToast('Semua data telah direset');
        }
      });
    });

    // Wallets sub-page
    $('wallets-back').addEventListener('click', () => handleBackPress(false));
    $('btn-add-wallet-top').addEventListener('click', () => openWalletSheet());
    $('btn-add-wallet-bottom').addEventListener('click', () => openWalletSheet());
    $('btn-start-transfer').addEventListener('click', () => openTxModal(null, 'TRANSFER'));

    // Categories sub-page
    $('categories-back').addEventListener('click', () => handleBackPress(false));
    $('cat-tab-exp').addEventListener('click', () => { ui.catTab = 'EXPENSE'; renderCategoriesPage(); });
    $('cat-tab-inc').addEventListener('click', () => { ui.catTab = 'INCOME'; renderCategoriesPage(); });
    $('btn-add-category-top').addEventListener('click', () => openCategorySheet(ui.catTab));
    $('btn-add-category-bottom').addEventListener('click', () => openCategorySheet(ui.catTab));

    // Goals sub-page
    $('goals-back').addEventListener('click', () => handleBackPress(false));
    $('btn-add-goal-top').addEventListener('click', () => openGoalSheet());

    // Recurring sub-page
    $('recurring-back').addEventListener('click', () => handleBackPress(false));
    $('btn-add-recurring-top').addEventListener('click', () => openRecurringSheet());

    // Reports sub-page
    $('reports-back').addEventListener('click', () => handleBackPress(false));
    $('rep-wallet-chip').addEventListener('click', () => {
      openWalletPicker({
        includeAll: true,
        currentId: ui.selectedWalletId,
        onPick: id => { ui.selectedWalletId = id; renderAll(); }
      });
    });
    $('rep-prev-month').addEventListener('click', () => { ui.repMonth = shiftMonth(ui.repMonth, -1); renderReportsPage(); });
    $('rep-next-month').addEventListener('click', () => { ui.repMonth = shiftMonth(ui.repMonth, 1); renderReportsPage(); });
    $('rep-tab-exp').addEventListener('click', () => { ui.repMetric = 'EXPENSE'; renderReportsPage(); });
    $('rep-tab-inc').addEventListener('click', () => { ui.repMetric = 'INCOME'; renderReportsPage(); });
    $('rep-range-6').addEventListener('click', () => { ui.repRange = 6; renderMonthlyRecap(); });
    $('rep-range-12').addEventListener('click', () => { ui.repRange = 12; renderMonthlyRecap(); });
    $('btn-export-recap-csv').addEventListener('click', () => exportRecapCsv());
    $('balance-history-canvas').addEventListener('click', e => {
      const canvas = $('balance-history-canvas');
      const meta = canvas?._recapMeta;
      if (!meta?.points?.length) return;
      const rect = canvas.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      let nearest = meta.points[0];
      let bestDist = Math.abs(clickX - nearest.x);
      for (const pt of meta.points) {
        const dist = Math.abs(clickX - pt.x);
        if (dist < bestDist) { bestDist = dist; nearest = pt; }
      }
      if (nearest?.monthKey && nearest.monthKey !== ui.repMonth) {
        ui.repMonth = nearest.monthKey;
        renderReportsPage();
      }
    });

    // Fullscreen Transaction Modal
    $('tx-modal-close').addEventListener('click', () => closeTxModal(false));
    $('tx-modal-delete').addEventListener('click', () => {
      if (!txDraft.editingId) return;
      showConfirmDialog({
        title: 'Hapus Transaksi?',
        message: 'Transaksi ini akan dihapus permanen dan saldo dompet akan disesuaikan kembali.',
        confirmText: 'Hapus',
        icon: '🗑️',
        danger: true,
        onConfirm: () => {
          const target = state.transactions.find(t => t.id === txDraft.editingId);
          if (target?.photoId) PhotoStore.remove(target.photoId);
          state.transactions = state.transactions.filter(t => t.id !== txDraft.editingId);
          saveState();
          closeTxModal(false);
          showToast('Transaksi dihapus');
          renderAll();
        }
      });
    });

    // Custom confirm dialog buttons
    $('confirm-cancel').addEventListener('click', () => closeConfirmDialog(false));
    $('confirm-backdrop').addEventListener('click', e => {
      if (e.target === $('confirm-backdrop')) closeConfirmDialog(false);
    });
    $('confirm-ok').addEventListener('click', () => {
      const fn = confirmCallback;
      confirmCallback = null;
      closeConfirmDialog(false);
      if (typeof fn === 'function') fn();
    });
    document.querySelectorAll('.seg-tab[data-tx-type]').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextType = btn.dataset.txType;
        if (nextType === 'TRANSFER' && state.wallets.length < 2) {
          showToast('Tambahkan minimal 2 dompet untuk transfer');
          return;
        }
        txDraft.type = nextType;
        const defExpCat = state.categories.expense[0]?.id || 'lainnya_exp';
        const defIncCat = state.categories.income[0]?.id || 'lainnya_inc';
        txDraft.categoryId = nextType === 'INCOME' ? defIncCat : nextType === 'TRANSFER' ? 'transfer' : defExpCat;
        if (nextType === 'TRANSFER' && (!txDraft.toWalletId || txDraft.toWalletId === txDraft.walletId)) {
          txDraft.toWalletId = state.wallets.find(w => w.id !== txDraft.walletId)?.id || '';
        }
        renderTxDraft();
      });
    });
    $('tx-pick-wallet').addEventListener('click', () => {
      openWalletPicker({
        includeAll: false,
        currentId: txDraft.walletId,
        title: txDraft.type === 'TRANSFER' ? 'Dari Dompet' : 'Pilih Dompet',
        onPick: wid => {
          txDraft.walletId = wid;
          if (txDraft.type === 'TRANSFER' && txDraft.toWalletId === wid) {
            txDraft.toWalletId = state.wallets.find(w => w.id !== wid)?.id || '';
          }
          renderTxDraft();
        }
      });
    });
    $('tx-pick-to-wallet').addEventListener('click', () => {
      openWalletPicker({
        includeAll: false,
        currentId: txDraft.toWalletId,
        title: 'Ke Dompet Tujuan',
        onPick: wid => { txDraft.toWalletId = wid; renderTxDraft(); }
      });
    });
    $('tx-pick-category').addEventListener('click', () => {
      openCategoryPicker({
        type: txDraft.type,
        includeAll: false,
        currentId: txDraft.categoryId,
        onPick: cid => { txDraft.categoryId = cid; renderTxDraft(); }
      });
    });
    $('tx-day-prev').addEventListener('click', () => {
      const dt = parseDateStr($('tx-date-input').value);
      dt.setDate(dt.getDate() - 1);
      $('tx-date-input').value = toDateStr(dt);
    });
    $('tx-day-next').addEventListener('click', () => {
      const dt = parseDateStr($('tx-date-input').value);
      dt.setDate(dt.getDate() + 1);
      $('tx-date-input').value = toDateStr(dt);
    });

    // Expense receipt photo controls
    $('btn-tx-photo-cam').addEventListener('click', () => $('tx-photo-cam-input').click());
    $('btn-tx-photo-pick').addEventListener('click', () => $('tx-photo-input').click());
    $('tx-photo-cam-input').addEventListener('change', e => {
      const file = e.target.files?.[0];
      if (file) handleTxPhotoPicked(file);
      e.target.value = '';
    });
    $('tx-photo-input').addEventListener('change', e => {
      const file = e.target.files?.[0];
      if (file) handleTxPhotoPicked(file);
      e.target.value = '';
    });
    $('tx-photo-preview-img').addEventListener('click', () => {
      if (txDraft.photoDataUrl) openPhotoLightbox(txDraft.photoDataUrl);
    });
    $('btn-tx-photo-remove').addEventListener('click', () => {
      txDraft.photoId = null;
      txDraft.photoDataUrl = null;
      txDraft.photoDirty = true;
      renderTxPhotoUi();
    });

    // Photo lightbox close
    $('photo-lightbox-close').addEventListener('click', () => closeLightbox(false));
    $('photo-lightbox').addEventListener('click', e => {
      if (e.target === $('photo-lightbox')) closeLightbox(false);
    });

    $('btn-save-tx').addEventListener('click', saveTxDraft);

    document.querySelectorAll('.quick-chip[data-quick]').forEach(btn => {
      btn.addEventListener('click', () => {
        txDraft.expr = btn.dataset.quick;
        renderTxDraft();
      });
    });
    document.querySelectorAll('.kp-key[data-kp]').forEach(btn => {
      btn.addEventListener('click', () => handleKeypad(btn.dataset.kp));
    });

    // Sheet close
    $('sheet-close').addEventListener('click', () => closeSheet(false));
    $('sheet-backdrop').addEventListener('click', e => {
      if (e.target === $('sheet-backdrop')) closeSheet(false);
    });

    // Hardware Back button / Swipe-back gesture handler
    window.addEventListener('popstate', () => {
      if (ignorePopCount > 0) {
        ignorePopCount--;
        return;
      }
      if (navHistoryDepth > 0) navHistoryDepth--;
      handleBackPress(true);
    });

    // Escape key closes active lightbox, sheet, or modal
    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      handleBackPress(false);
    });

    // Online/offline live status events
    window.addEventListener('online', updateOfflineStatus);
    window.addEventListener('offline', updateOfflineStatus);

    // Redraw responsive canvases on resize
    window.addEventListener('resize', () => {
      if (ui.route === 'overview' && ui.ovChartPage === 0) drawTrendChart();
      if (ui.route === 'reports') {
        drawSixMonthBars();
        drawBalanceHistoryChart();
      }
    });

    // PWA install events
    window.addEventListener('beforeinstallprompt', e => {
      e.preventDefault();
      ui.deferredInstallPrompt = e;
      updatePwaUi();
    });
    window.addEventListener('appinstalled', () => {
      ui.deferredInstallPrompt = null;
      state.settings.pwaBannerDismissed = true;
      saveState();
      updatePwaUi();
      showToast('DompetKu berhasil dipasang ke layar utama!');
    });
  }

  /* -------------------- Boot -------------------- */
  function init() {
    if (canUseHistory()) {
      try {
        window.history.replaceState({ dk: 'root', depth: 0 }, '');
      } catch {
        /* ignore */
      }
    }
    applyTheme();
    bindEvents();
    registerServiceWorker();
    renderAll();
    updatePwaUi();
    updateOfflineStatus();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
