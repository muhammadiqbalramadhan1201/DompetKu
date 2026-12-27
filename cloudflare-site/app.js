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
      { id: 'gaji', name: 'Gaji', icon: '💰', color: '#1AAE64' },
      { id: 'bonus', name: 'Bonus', icon: '🎁', color: '#0288D1' },
      { id: 'investasi', name: 'Investasi', icon: '📈', color: '#00897B' },
      { id: 'pinjaman', name: 'Pinjaman', icon: '🏦', color: '#7E57C2' },
      { id: 'lainnya_inc', name: 'Lainnya', icon: '✨', color: '#43A047' }
    ]
  };

  const TRANSFER_CATEGORY = { id: 'transfer', name: 'Transfer', icon: '⇄', color: '#00897B' };

  const CAT_EMOJIS = [
    '🍽️', '🧋', '☕', '🛒', '🛍️', '🛵',
    '🚗', '⛽', '🏠', '🧾', '⚡', '📶',
    '💊', '🏥', '📚', '🎓', '🎬', '🎮',
    '✈️', '🧴', '👕', '🐾', '🎁', '📦',
    '💰', '💵', '📈', '🏦', '🤝', '✨'
  ];

  const CAT_COLORS = [
    '#E55353', '#FF9800', '#F59E0B', '#1AAE64', '#00897B', '#26A69A',
    '#0288D1', '#3F51B5', '#5C6BC0', '#7E57C2', '#AB47BC', '#EC407A',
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
    '#E67E22', '#1AAE64', '#0288D1', '#00897B', '#7E57C2', '#E55353', '#3F51B5'
  ];

  const WALLET_PRESETS = [
    { name: 'Dompet Besar', type: 'CASH', color: '#E67E22', icon: 'wallet' },
    { name: 'Bank BCA', type: 'BANK', color: '#0288D1', icon: 'bank' },
    { name: 'Bank Mandiri', type: 'BANK', color: '#3F51B5', icon: 'bank' },
    { name: 'GoPay', type: 'EWALLET', color: '#00897B', icon: 'phone' },
    { name: 'OVO', type: 'EWALLET', color: '#7E57C2', icon: 'phone' },
    { name: 'DANA', type: 'EWALLET', color: '#0288D1', icon: 'card' },
    { name: 'Tabungan', type: 'SAVINGS', color: '#1AAE64', icon: 'piggy' }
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
    bgMonth: currentMonthKey(),
    repMonth: currentMonthKey(),
    repMetric: 'EXPENSE',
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

  /* -------------------- Theme & PWA -------------------- */
  function applyTheme() {
    document.documentElement.dataset.theme = state.settings.darkMode ? 'dark' : 'light';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', state.settings.darkMode ? '#0F1512' : '#1AAE64');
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
  const SUB_ROUTES = new Set(['wallets', 'reports', 'categories']);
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

  /* -------------------- Page Renderers -------------------- */
  function renderOverview() {
    const balances = computeWalletBalances();
    const total = computeTotalBalance(balances);
    $('ov-total-balance').textContent = formatRupiah(total, { forceHide: true });
    $('eye-icon').innerHTML = state.settings.hideBalance
      ? '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/>'
      : '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>';

    const alerts = getActiveAlerts();
    const badge = $('alert-badge');
    if (alerts.length > 0) {
      badge.textContent = String(alerts.length);
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }

    // Wallets list (up to 3)
    const walletsEl = $('ov-wallets-list');
    const shown = state.wallets.slice(0, 3);
    let html = shown.map((w, idx) => `
      ${idx > 0 ? '<div class="divider divider-inset"></div>' : ''}
      <button class="list-row" data-open-wallet="${escapeHtml(w.id)}">
        <div class="wallet-avatar"><div class="wallet-avatar-inner" style="background:${escapeHtml(w.color)}">${getWalletGlyph(w.icon)}</div></div>
        <div class="list-row-main">
          <div class="list-row-title">${escapeHtml(w.name)}</div>
          <div class="list-row-sub">${getWalletTypeLabel(w.type)}${w.includeInTotal === false ? ' • Di luar total' : ''}</div>
        </div>
        <div class="list-row-val ${(balances[w.id] || 0) < 0 ? 'text-expense' : ''}">${formatRupiah(balances[w.id] || 0, { forceHide: true })}</div>
      </button>
    `).join('');

    if (state.wallets.length <= 1) {
      html += `
        <div style="padding:4px 16px 14px;">
          <button id="btn-setup-3-wallets" class="btn-outline btn-block" style="min-height:42px;font-size:13px;">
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
          { name: 'Bank BCA', type: 'BANK', color: '#0288D1', icon: 'bank' },
          { name: 'GoPay', type: 'EWALLET', color: '#00897B', icon: 'phone' }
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
    const curKey = currentMonthKey();
    const sum = summarizeMonth(curKey, ALL_WALLETS);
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

    // Mini budget card
    const bList = computeBudgetProgress(curKey, ALL_WALLETS);
    const bBody = $('ov-budget-body');
    $('ov-budget-action').textContent = bList.length ? 'Lihat semua' : 'Atur';
    if (!bList.length) {
      bBody.innerHTML = `<div style="font-size:13px;color:var(--muted);line-height:1.45;">Belum ada anggaran bulan ini. Ketuk untuk mengatur batas pengeluaran agar lebih terkontrol.</div>`;
    } else {
      bBody.innerHTML = bList.slice(0, 2).map(item => {
        const cat = item.budget.categoryId === ALL_CATEGORIES
          ? { name: 'Semua Kategori', icon: '📊', color: '#1AAE64' }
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

  function renderTransactions() {
    renderWalletChip($('tx-wallet-chip'));
    const balances = computeWalletBalances();
    const saldo = ui.selectedWalletId === ALL_WALLETS
      ? computeTotalBalance(balances)
      : (balances[ui.selectedWalletId] || 0);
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

    const visibleTxs = ui.txSelectedDate ? sum.txs.filter(t => t.date === ui.txSelectedDate) : sum.txs;
    const listEl = $('tx-groups-list');
    if (!visibleTxs.length) {
      listEl.innerHTML = `
        <div class="empty-state">
          <div style="font-size:48px;margin-bottom:10px;">🧾</div>
          <h3>Belum ada transaksi</h3>
          <p>${ui.txSelectedDate ? 'Tidak ada catatan pada tanggal yang dipilih.' : 'Catat pemasukan atau pengeluaran pertama Anda dengan tombol + hijau di bawah.'}</p>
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
      <div class="card card-pad" style="margin-top:14px;">
        <div style="font-size:12px;color:var(--muted);">Sisa Anggaran Bulan Ini</div>
        <div class="font-display fw-bold ${totalRem < 0 ? 'text-expense' : ''}" style="font-size:26px;margin:4px 0 10px;">
          ${formatRupiah(totalRem, { forceHide: true })}
        </div>
        <div class="progress-track lg"><div class="progress-fill" style="width:${Math.min(100, totalRatio * 100)}%;background:${statusCol};"></div></div>
        <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted);margin-top:10px;">
          <span>Terpakai: <strong style="color:var(--text);">${formatRupiah(totalSpent, { forceHide: true })}</strong></span>
          <span>Batas: <strong style="color:var(--text);">${formatRupiah(totalLimit, { forceHide: true })}</strong></span>
        </div>
        ${remDays > 0 ? `<div style="font-size:12px;color:var(--primary);margin-top:8px;font-weight:600;">Sisa ${remDays} hari • Ideal max ${formatRupiah(Math.max(0, totalRem) / remDays, { forceHide: true })}/hari</div>` : ''}
      </div>
      <div style="padding:0 18px 8px;display:flex;justify-content:space-between;align-items:center;">
        <span class="text-muted fw-semibold" style="font-size:13px;">Daftar Anggaran (${items.length})</span>
        <button class="link-btn" id="btn-add-budget-inline">+ Tambah</button>
      </div>
    `;

    html += items.map(item => {
      const cat = item.budget.categoryId === ALL_CATEGORIES
        ? { name: 'Semua Kategori', icon: '📊', color: '#1AAE64' }
        : getCategory(item.budget.categoryId, 'EXPENSE');
      const w = item.budget.walletId === ALL_WALLETS ? null : getWalletById(item.budget.walletId);
      const barCol = item.status === 'OVER' ? 'var(--expense)' : item.status === 'WARNING' ? 'var(--warning)' : 'var(--primary)';
      const badgeLabel = item.status === 'OVER' ? 'Melebihi batas!' : item.status === 'WARNING' ? 'Hampir habis' : `Sisa ${formatRupiah(item.remaining, { forceHide: true })}`;
      const badgeCls = item.status === 'OVER' ? 'text-expense' : item.status === 'WARNING' ? 'text-warning' : 'text-primary';

      return `
        <div class="card" style="margin-bottom:12px;">
          <button class="list-row" style="align-items:flex-start;" data-edit-budget="${escapeHtml(item.budget.id)}">
            <div class="cat-badge" style="background:${escapeHtml(cat.color)}">${cat.icon}</div>
            <div class="list-row-main">
              <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;">
                <span class="list-row-title">${escapeHtml(cat.name)}</span>
                <span class="font-display fw-bold" style="font-size:13px;">${Math.round(item.ratio * 100)}%</span>
              </div>
              <div class="list-row-sub" style="margin-bottom:8px;">
                ${w ? escapeHtml(w.name) : 'Semua Dompet'}${item.budget.repeatMonthly ? ' • Berulang' : ''}
              </div>
              <div class="progress-track"><div class="progress-fill" style="width:${Math.min(100, item.ratio * 100)}%;background:${barCol};"></div></div>
              <div style="display:flex;justify-content:space-between;font-size:11px;margin-top:6px;">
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
    $('toggle-hide-balance').checked = state.settings.hideBalance;
    $('toggle-dark-mode').checked = state.settings.darkMode;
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
      : { id: null, name: '', icon: type === 'INCOME' ? '💰' : '🍽️', color: type === 'INCOME' ? '#1AAE64' : '#E55353' };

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
          if (!confirm(`Hapus kategori "${editing.name}"?${note}`)) return;
          const key = type === 'INCOME' ? 'income' : 'expense';
          state.categories[key] = state.categories[key].filter(c => c.id !== editing.id);
          state.transactions.forEach(t => { if (t.categoryId === editing.id) t.categoryId = fallbackId; });
          state.budgets.forEach(b => { if (b.categoryId === editing.id) b.categoryId = fallbackId; });
          if (txDraft.categoryId === editing.id) txDraft.categoryId = fallbackId;
          saveState();
          closeSheet();
          showToast('Kategori dihapus');
          renderAll();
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
          <div class="cat-badge" style="background:#1AAE64;">📊</div>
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
    if (!alerts.length) {
      openSheet('Pengingat Anggaran', `
        <div style="text-align:center;padding:24px 8px;">
          <div style="font-size:40px;margin-bottom:8px;">✅</div>
          <div class="font-display fw-bold" style="font-size:16px;margin-bottom:4px;">Semua anggaran aman!</div>
          <div style="font-size:13px;color:var(--muted);">Belum ada pengeluaran bulan ini yang melewati 80% batas anggaran.</div>
        </div>
      `);
      return;
    }
    const html = alerts.map(item => {
      const cat = item.budget.categoryId === ALL_CATEGORIES
        ? { name: 'Semua Kategori', icon: '📊', color: '#1AAE64' }
        : getCategory(item.budget.categoryId, 'EXPENSE');
      return `
        <div style="padding:12px;border-radius:16px;background:var(--surface-variant);display:flex;gap:12px;align-items:center;">
          <div class="cat-badge sm" style="background:${cat.color};">${cat.icon}</div>
          <div style="flex:1;">
            <div class="font-display fw-bold" style="font-size:14px;">${escapeHtml(cat.name)} — ${Math.round(item.ratio * 100)}%</div>
            <div style="font-size:12px;color:var(--muted);margin-top:2px;">
              ${item.status === 'OVER' ? 'Melebihi batas' : 'Hampir habis'} (${formatRupiah(item.spent, { forceHide: true })} / ${formatRupiah(item.limit, { forceHide: true })})
            </div>
          </div>
        </div>
      `;
    }).join('') + `<button class="btn-primary btn-block" id="btn-alerts-open-bg">Kelola Anggaran</button>`;
    openSheet('Pengingat Anggaran', html);
    $('btn-alerts-open-bg').addEventListener('click', () => { closeSheet(true); navigate('budgets'); });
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
          if (!confirm(`Hapus dompet "${editing.name}" beserta transaksi terkait?`)) return;
          state.wallets = state.wallets.filter(w => w.id !== editing.id);
          state.transactions = state.transactions.filter(t => t.walletId !== editing.id && t.toWalletId !== editing.id);
          state.budgets = state.budgets.filter(b => b.walletId !== editing.id);
          if (ui.selectedWalletId === editing.id) ui.selectedWalletId = ALL_WALLETS;
          saveState();
          closeSheet();
          showToast('Dompet dihapus');
          renderAll();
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
        ? { name: 'Semua Kategori', icon: '📊', color: '#1AAE64' }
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

  /* -------------------- Backup Export / Import -------------------- */
  async function exportBackup() {
    const photos = await PhotoStore.getAll();
    const payload = JSON.stringify({
      app: 'DompetKu PWA',
      version: 2,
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
        if (!confirm(`Pulihkan ${parsed.wallets.length} dompet, ${parsed.transactions.length} transaksi, dan ${parsed.budgets.length} anggaran? Data saat ini akan diganti.`)) {
          return;
        }
        state = {
          wallets: parsed.wallets,
          categories: ensureCategories(parsed.categories),
          transactions: parsed.transactions,
          budgets: parsed.budgets,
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
    $('ov-budget-card').addEventListener('click', () => navigate('budgets'));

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
    $('tx-wallet-chip').addEventListener('click', () => {
      openWalletPicker({
        includeAll: true,
        currentId: ui.selectedWalletId,
        onPick: id => { ui.selectedWalletId = id; renderAll(); }
      });
    });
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
    $('btn-import-json').addEventListener('click', () => $('import-file-input').click());
    $('import-file-input').addEventListener('change', e => {
      const file = e.target.files?.[0];
      if (file) importBackup(file);
      e.target.value = '';
    });
    $('btn-reset-data').addEventListener('click', async () => {
      if (!confirm('Hapus semua dompet, kategori khusus, transaksi, foto, dan anggaran dari perangkat ini? Pastikan sudah ekspor backup jika perlu.')) return;
      state = defaultState();
      await PhotoStore.clear();
      ui.selectedWalletId = ALL_WALLETS;
      saveState();
      renderAll();
      showToast('Semua data telah direset');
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

    // Fullscreen Transaction Modal
    $('tx-modal-close').addEventListener('click', () => closeTxModal(false));
    $('tx-modal-delete').addEventListener('click', () => {
      if (!txDraft.editingId) return;
      if (!confirm('Hapus transaksi ini?')) return;
      const target = state.transactions.find(t => t.id === txDraft.editingId);
      if (target?.photoId) PhotoStore.remove(target.photoId);
      state.transactions = state.transactions.filter(t => t.id !== txDraft.editingId);
      saveState();
      closeTxModal(false);
      showToast('Transaksi dihapus');
      renderAll();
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
      if (ui.route === 'reports') drawSixMonthBars();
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
