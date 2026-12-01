import { JsonThemeDefinition, Language, MenuDataset } from '../types/menu';
import { resolveThemeById } from './themeEngine';

export function buildThemeTokensCss(dataset: MenuDataset): string {
  const theme: JsonThemeDefinition = resolveThemeById(dataset.settings.activeTheme);
  const tokens = theme.tokens;
  const isDark = dataset.settings.colorMode === 'dark';

  const base100 = isDark ? '#0E1014' : tokens['--color-base-100'];
  const base200 = isDark ? '#171A21' : tokens['--color-base-200'];
  const base300 = isDark ? '#272B36' : tokens['--color-base-300'];
  const baseContent = isDark ? '#F4F4F5' : tokens['--color-base-content'];

  return `/* Soufra QR Standalone Theme Kit (${theme.id} · ${theme.layoutType}) */
:root {
  --color-base-100: ${base100};
  --color-base-200: ${base200};
  --color-base-300: ${base300};
  --color-base-content: ${baseContent};
  --color-primary: ${dataset.settings.primaryColor || tokens['--color-primary']};
  --color-primary-content: ${tokens['--color-primary-content']};
  --color-secondary: ${dataset.settings.secondaryColor || tokens['--color-secondary']};
  --color-accent: ${dataset.settings.accentColor || tokens['--color-accent']};
  --radius-box: ${tokens['--radius-box']};
  --radius-btn: ${tokens['--radius-btn']};
  --font-ar: "${dataset.settings.arabicFont}", Cairo, sans-serif;
  --font-en: "${dataset.settings.englishFont}", "Plus Jakarta Sans", sans-serif;
}
`;
}

export function buildStandaloneHtmlMenu(dataset: MenuDataset, lang: Language): string {
  const theme = resolveThemeById(dataset.settings.activeTheme);
  const tokensCss = buildThemeTokensCss(dataset);
  const isAr = lang === 'ar';
  const r = dataset.restaurant;
  const cleanWa = r.whatsapp.replace(/[^\d]/g, '');

  const payloadJson = JSON.stringify({
    restaurant: r,
    categories: dataset.categories,
    items: dataset.items.filter((i) => i.isAvailable),
    lang,
    layoutType: theme.layoutType,
  }).replace(/<\//g, '<\\/');

  return `<!doctype html>
<html lang="${lang}" dir="${isAr ? 'rtl' : 'ltr'}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${isAr ? r.nameAr : r.nameEn} — Interactive Menu</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap" rel="stylesheet" />
  <style>
${tokensCss}
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: var(--color-base-100);
      color: var(--color-base-content);
      font-family: ${isAr ? 'var(--font-ar)' : 'var(--font-en)'};
      line-height: 1.5;
    }
    .container { max-width: 1120px; margin: 0 auto; padding: 20px; }
    header {
      background: var(--color-base-200);
      border-bottom: 1px solid var(--color-base-300);
      padding: 24px 0;
    }
    .tabs {
      display: flex; gap: 8px; overflow-x: auto; padding: 14px 0 6px;
      scrollbar-width: none;
    }
    .tab-btn {
      border: 1px solid var(--color-base-300);
      background: var(--color-base-200);
      color: var(--color-base-content);
      border-radius: var(--radius-btn);
      padding: 8px 14px; font-size: 13px; font-weight: 700;
      cursor: pointer; white-space: nowrap;
    }
    .tab-btn.active {
      background: var(--color-primary);
      color: var(--color-primary-content);
      border-color: transparent;
    }
    .grid {
      display: grid; gap: 18px;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      margin-top: 16px;
    }
    .card {
      background: var(--color-base-200);
      border: 1px solid var(--color-base-300);
      border-radius: var(--radius-box);
      overflow: hidden;
      display: flex; flex-direction: column;
    }
    .card img { width: 100%; aspect-ratio: 4/3; object-fit: cover; display: block; }
    .card-body { padding: 14px; flex: 1; display: flex; flex-direction: column; justify-content: space-between; }
    .card-footer {
      display: flex; align-items: center; justify-content: space-between;
      margin-top: 12px; padding-top: 10px;
      border-top: 1px solid var(--color-base-300);
    }
    .price { font-weight: 800; color: var(--color-primary); }
    .add-btn {
      background: var(--color-primary); color: var(--color-primary-content);
      border: 0; border-radius: var(--radius-btn);
      padding: 7px 14px; font-size: 12px; font-weight: 700; cursor: pointer;
    }
    .cart-bar {
      position: fixed; bottom: 16px; left: 50%; transform: translateX(-50%);
      background: var(--color-secondary); color: #fff;
      padding: 12px 20px; border-radius: 999px;
      display: none; align-items: center; gap: 14px;
      box-shadow: 0 12px 32px rgba(0,0,0,0.35); z-index: 40;
    }
    .wa-btn {
      background: #16a34a; color: #fff; text-decoration: none;
      padding: 7px 14px; border-radius: 999px; font-size: 12px; font-weight: 700;
    }
  </style>
</head>
<body>
  <header>
    <div class="container">
      <h1 style="margin:0;font-size:26px;font-weight:800;">${isAr ? r.nameAr : r.nameEn}</h1>
      <p style="margin:4px 0 0;opacity:0.75;font-size:14px;">${isAr ? r.taglineAr : r.taglineEn}</p>
      <p style="margin:4px 0 0;opacity:0.6;font-size:12px;">${isAr ? r.addressAr : r.addressEn} · ${isAr ? r.hoursAr : r.hoursEn}</p>
    </div>
  </header>
  <main class="container">
    <div id="tabs" class="tabs"></div>
    <div id="grid" class="grid"></div>
  </main>
  <div id="cartBar" class="cart-bar">
    <span id="cartSummary"></span>
    <a id="waLink" class="wa-btn" target="_blank" rel="noopener noreferrer">${isAr ? 'إرسال الطلب واتساب' : 'Send via WhatsApp'}</a>
  </div>
  <script>
    const DATA = ${payloadJson};
    const isAr = DATA.lang === 'ar';
    let activeCat = 'all';
    const cart = [];

    function renderTabs() {
      const wrap = document.getElementById('tabs');
      const cats = [{ id: 'all', nameAr: 'كل الأقسام', nameEn: 'All Sections' }, ...DATA.categories];
      wrap.innerHTML = cats.map(c =>
        '<button class="tab-btn ' + (activeCat === c.id ? 'active' : '') + '" onclick="setCat(\\'' + c.id + '\\')">' +
        (isAr ? c.nameAr : c.nameEn) + '</button>'
      ).join('');
    }
    function setCat(id) { activeCat = id; renderTabs(); renderGrid(); }
    function addItem(itemId) {
      const found = DATA.items.find(i => i.id === itemId);
      if (!found) return;
      const ex = cart.find(c => c.item.id === itemId);
      if (ex) ex.qty += 1; else cart.push({ item: found, qty: 1 });
      renderCart();
    }
    function renderCart() {
      const bar = document.getElementById('cartBar');
      if (!cart.length) { bar.style.display = 'none'; return; }
      bar.style.display = 'flex';
      const total = cart.reduce((s, e) => s + e.item.price * e.qty, 0);
      const count = cart.reduce((s, e) => s + e.qty, 0);
      const cur = isAr ? DATA.restaurant.currencyAr : DATA.restaurant.currencyEn;
      document.getElementById('cartSummary').textContent = count + ' · ' + total + ' ' + cur;
      const lines = cart.map(e => e.qty + 'x ' + (isAr ? e.item.nameAr : e.item.nameEn) + ' (' + (e.item.price * e.qty) + ' ' + cur + ')');
      const msg = (isAr ? 'طلب جديد من المنيو:\\n' : 'New Menu Order:\\n') + lines.join('\\n') + '\\nTotal: ' + total + ' ' + cur;
      document.getElementById('waLink').href = 'https://wa.me/${cleanWa}?text=' + encodeURIComponent(msg);
    }
    function renderGrid() {
      const grid = document.getElementById('grid');
      const list = activeCat === 'all' ? DATA.items : DATA.items.filter(i => i.categoryId === activeCat);
      const cur = isAr ? DATA.restaurant.currencyAr : DATA.restaurant.currencyEn;
      grid.innerHTML = list.map(i =>
        '<article class="card">' +
          '<img src="' + i.imageUrl + '" alt="" />' +
          '<div class="card-body">' +
            '<div><h3 style="margin:0;font-size:16px;">' + (isAr ? i.nameAr : i.nameEn) + '</h3>' +
            '<p style="margin:6px 0 0;font-size:12px;opacity:0.7;">' + (isAr ? i.descriptionAr : i.descriptionEn) + '</p></div>' +
            '<div class="card-footer"><span class="price">' + i.price + ' ' + cur + '</span>' +
            '<button class="add-btn" onclick="addItem(\\'' + i.id + '\\')">+ ' + (isAr ? 'أضف' : 'Add') + '</button></div>' +
          '</div></article>'
      ).join('');
    }
    renderTabs(); renderGrid();
  </script>
</body>
</html>`;
}

export function triggerFileDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
