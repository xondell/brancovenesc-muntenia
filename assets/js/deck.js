/* ============================================================
   Брынковянский стиль · Мунтения · интерактивная презентация
   ============================================================ */
(function () {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const pad2 = (n) => String(n).padStart(2, '0');

  /* ---------- loading ---------- */
  const images = $$('img').filter((img) => !img.closest('.overview-grid'));
  let loaded = 0;
  const totalImages = images.length;
  let started = false;
  const loaderBar = $('#loaderBar');
  const loaderHint = $('#loaderHint');
  function paintProgress() {
    if (!loaderBar) return;
    const pct = totalImages ? Math.round((loaded / totalImages) * 100) : 100;
    loaderBar.style.width = pct + '%';
    if (loaderHint) loaderHint.textContent = pct < 100 ? 'подготовка изображений · ' + pct + '%' : 'готово';
  }
  function markReady() {
    if (started) return;
    started = true;
    paintProgress();
    document.body.classList.remove('is-loading');
    document.body.classList.add('is-ready');
    window.__deckReady = true;
    setTimeout(() => {
      const loader = $('#loader');
      if (loader) loader.style.display = 'none';
    }, 800);
  }
  if (images.length === 0) {
    markReady();
  } else {
    const countOne = () => { loaded += 1; paintProgress(); if (loaded >= totalImages) markReady(); };
    images.forEach((img) => {
      if (img.complete && img.naturalWidth > 0) countOne();
      else {
        img.addEventListener('load', countOne, { once: true });
        img.addEventListener('error', countOne, { once: true });
      }
    });
    setTimeout(markReady, 9000);
  }

  /* ---------- slides ---------- */
  const slides = $$('.slide');
  const total = slides.length;
  if (total !== 30) {
    console.warn('Ожидалось 30 слайдов, найдено: ' + total);
    const t = $('#counterLabel');
    if (t) t.textContent = 'Найдено ' + total + ' слайдов — проверьте сборку';
  }
  const progressBar = $('#progressBar');
  const currentEl = $('#counterCurrent');
  const labelEl = $('#counterLabel');
  const prevBtn = $('#prevBtn');
  const nextBtn = $('#nextBtn');
  let current = 0;

  function slideTitle(slide) {
    return slide?.dataset.title || 'Слайд';
  }
  function parseHash() {
    const raw = (location.hash || '').replace('#', '').trim();
    if (!raw) return null;
    const n = Number(raw);
    if (Number.isInteger(n) && n >= 1 && n <= total) return n - 1;
    const m = raw.match(/^slide-(\d+)$/i);
    if (m) {
      const k = Number(m[1]);
      if (k >= 1 && k <= total) return k - 1;
    }
    return null;
  }
  function updateChrome(index) {
    if (progressBar) progressBar.style.width = ((index + 1) / total) * 100 + '%';
    if (currentEl) currentEl.textContent = pad2(index + 1);
    if (labelEl) labelEl.textContent = slideTitle(slides[index]);
    if (prevBtn) prevBtn.disabled = index <= 0;
    if (nextBtn) nextBtn.disabled = index >= total - 1;
    const hint = $('#keyHint');
    if (hint) hint.style.opacity = index === 0 ? '1' : '0';
    document.title = pad2(index + 1) + ' / ' + pad2(total) + ' · ' + slideTitle(slides[index]) + ' — Брынковянский стиль';
  }
  function show(index, opts = {}) {
    const next = clamp(index, 0, total - 1);
    if (next === current && !opts.force) return;
    slides.forEach((slide, i) => {
      const active = i === next;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', active ? 'false' : 'true');
      if (active) slide.removeAttribute('inert');
      else slide.setAttribute('inert', '');
    });
    current = next;
    updateChrome(next);
    if (opts.hash !== false) {
      const h = '#' + (next + 1);
      if (location.hash !== h) history.replaceState(null, '', h);
    }
    const notesBody = $('#notesBody');
    if (notesBody && $('#notesDialog')?.open) fillNotes();
  }
  function go(index) {
    const next = clamp(index, 0, total - 1);
    if (next === current) return;
    const h = '#' + (next + 1);
    if (location.hash === h) show(next);
    else location.hash = h;
  }
  window.addEventListener('hashchange', () => {
    const index = parseHash();
    if (index !== null) show(index, { hash: false });
  });
  if (prevBtn) prevBtn.addEventListener('click', () => go(current - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => go(current + 1));

  /* ---------- copy panels ---------- */
  $$('.copy-panel').forEach((panel) => {
    const scene = panel.closest('.scene') || panel.closest('.slide');
    if (!scene) return;
    const collapse = scene.querySelector('[data-collapse]');
    const restore = scene.querySelector('[data-restore]');
    if (!collapse || !restore) return;
    function openPanel(open) {
      panel.hidden = !open;
      restore.hidden = open;
      collapse.setAttribute('aria-expanded', String(open));
    }
    collapse.addEventListener('click', () => {
      openPanel(false);
      restore.focus({ preventScroll: true });
    });
    restore.addEventListener('click', () => {
      openPanel(true);
      collapse.focus({ preventScroll: true });
    });
  });

  /* ---------- mobile: start interactive slides with the text panel collapsed ---------- */
  const autoCollapsed = [];
  const mobileMQ = window.matchMedia('(max-width: 860px)');
  function applyMobileCollapse() {
    if (mobileMQ.matches) {
      $$('[data-mobile-collapse]').forEach((section) => {
        const panel = section.querySelector('.copy-panel');
        const restore = section.querySelector('[data-restore]');
        if (!panel || !restore) return;
        panel.hidden = true;
        restore.hidden = false;
        autoCollapsed.push(section);
      });
    }
  }
  applyMobileCollapse();
  if (mobileMQ.addEventListener) {
    mobileMQ.addEventListener('change', (e) => {
      if (!e.matches) {
        autoCollapsed.forEach((section) => {
          const panel = section.querySelector('.copy-panel');
          const restore = section.querySelector('[data-restore]');
          if (panel && restore) { panel.hidden = false; restore.hidden = true; }
        });
      }
    });
  }

  /* ---------- tabs ---------- */
  const tabMap = new Map();
  $$('[data-tab-btn]').forEach((btn) => {
    const key = btn.dataset.tabBtn;
    if (!key) return;
    const [group] = key.split(':');
    if (!tabMap.has(group)) tabMap.set(group, { buttons: [], panels: [] });
    tabMap.get(group).buttons.push(btn);
    btn.addEventListener('click', () => setTab(group, key));
  });
  $$('[data-tab-panel]').forEach((panel) => {
    const key = panel.dataset.tabPanel;
    if (!key) return;
    const [group] = key.split(':');
    if (!tabMap.has(group)) tabMap.set(group, { buttons: [], panels: [] });
    tabMap.get(group).panels.push(panel);
  });
  function setTab(group, key) {
    const entry = tabMap.get(group);
    if (!entry) return;
    entry.buttons.forEach((b) => {
      const active = b.dataset.tabBtn === key;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    entry.panels.forEach((p) => {
      const active = p.dataset.tabPanel === key;
      p.classList.toggle('is-active', active);
      p.setAttribute('aria-hidden', active ? 'false' : 'true');
    });
  }

  /* ---------- map ---------- */
  const mapData = {
    muntenia: {
      name: 'Мунтения',
      html: '<strong>Мунтения</strong> — к востоку от Олта. Здесь Синая (Прахова) и Могошоая (Илфов).'
    },
    oltenia: {
      name: 'Олтения',
      html: '<strong>Олтения</strong> — к западу от Олта. Здесь Хурезь (Вылча); он включён для сравнения.'
    },
    wallachia: {
      name: 'Валахия',
      html: '<strong>Валахия</strong> — княжество между Карпатами и Дунаем; в XVII в. делилась на Мунтению и Олтению.'
    },
    transylvania: {
      name: 'Трансильвания',
      html: '<strong>Трансильвания</strong> — к северу от Карпат. Через неё шли мастера, книги и художественные импульсы.'
    },
    moldavia: {
      name: 'Молдавия',
      html: '<strong>Молдавия</strong> — соседнее княжество к северо-востоку; общие мастера, книжность и поствизантийские традиции.'
    },
    dobruja: {
      name: 'Добруджа',
      html: '<strong>Добруджа</strong> — область у Чёрного моря, к юго-востоку от Дуная; для общего ориентира.'
    }
  };
  function selectMap(region) {
    const data = mapData[region] || mapData.wallachia;
    $$('[data-map-region]').forEach((el) => {
      const r = el.dataset.mapRegion;
      if (region === 'wallachia') el.classList.toggle('is-active', r === 'muntenia' || r === 'oltenia');
      else el.classList.toggle('is-active', r === region);
      el.setAttribute('aria-pressed', String(region === 'wallachia' ? (r === 'muntenia' || r === 'oltenia') : r === region));
    });
    $$('[data-map-select]').forEach((btn) => {
      const active = btn.dataset.mapSelect === region;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    const note = $('#mapNote');
    if (note) note.innerHTML = data.html;
  }
  const mapButtons = $$('[data-map-select]');
  if (mapButtons.length) {
    mapButtons.forEach((btn) => btn.addEventListener('click', () => selectMap(btn.dataset.mapSelect)));
    $$('[data-map-region]').forEach((el) => {
      el.addEventListener('click', () => selectMap(el.dataset.mapRegion));
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectMap(el.dataset.mapRegion);
        }
      });
    });
    selectMap('muntenia');
  }

  /* ---------- timeline ---------- */
  const timelineData = {
    '1683': {
      title: 'Осада Вены',
      html: 'Османская армия разбита под Веной. В Европе начинается Великая Турецкая война; позиции Османов в Венгрии и Трансильвании слабеют.'
    },
    '1688': {
      title: 'Брынковяну у власти',
      html: '29 октября Константин Брынковяну становится господарем Валахии. Он лавирует между Портой, Габсбургами и Россией, а доходы направляет в том числе на строительство.'
    },
    '1690': {
      title: 'Хурезь и Синая',
      html: 'Основан монастырь Хурезь; строится старый монастырь Синая. Валахия остаётся османским вассалом, но сохраняет династию, веру и внутреннее управление.'
    },
    '1699': {
      title: 'Карловицкий мир',
      html: 'По итогам мира Венгрия и Трансильвания переходят к Габсбургам. Валахия не входит в число подписантов и остаётся в османской сфере.'
    },
    '1714': {
      title: 'Конец правления',
      html: 'Брынковяну свергнут и казнён в Константинополе вместе с сыновьями. Стиль, названный его именем, продолжает жить и после 1714 года.'
    }
  };
  const timelineButtons = $$('[data-timeline-year]');
  function setTimeline(year) {
    const data = timelineData[year] || timelineData['1688'];
    timelineButtons.forEach((b) => {
      const active = b.dataset.timelineYear === year;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    const detail = $('#timelineDetail');
    if (detail) {
      detail.innerHTML = '<span class="td-label">' + data.title + '</span><span class="td-year">' + year + '</span>' + data.html;
    }
  }
  if (timelineButtons.length) {
    timelineButtons.forEach((b) => b.addEventListener('click', () => setTimeline(b.dataset.timelineYear)));
    setTimeline('1688');
  }

  /* ---------- features polyptych ---------- */
  const featureData = {
    arcades: {
      name: 'Аркады',
      code: '01 · АРКАДЫ',
      html: '<strong>Аркады</strong> — ряд арок на колоннах. Открывают притвор и галереи, создают ритм и тень. В Синая и Хурезе они обрамляют вход и раскрывают роспись.'
    },
    columns: {
      name: 'Колонны',
      code: '02 · КОЛОННЫ',
      html: '<strong>Колонны</strong> — каменные опоры арок. Стволы бывают гладкими и витыми; капители украшают акантом, листьями и звериными мотивами. В Могошоае витые колонны поддерживают лоджию и фойшоры.'
    },
    carving: {
      name: 'Резной камень',
      code: '03 · РЕЗНОЙ КАМЕНЬ',
      html: '<strong>Резной камень</strong> — порталы, наличники, капители, балюстрады, панели. В Хурезе над входом вырезан двуглавый орёл; в Синая портал украшен фигурами Моисея и Аарона.'
    },
    loggia: {
      name: 'Лоджии',
      code: '04 · ЛОДЖИИ И ФОЙШОРЫ',
      html: '<strong>Лоджия</strong> — открытая парадная комната в дворце; <strong>фойшор</strong> — выступающий павильон. В Могошоае лоджия обращена к озеру, а большой фойшор — к двору. Это светская ветвь того же языка.'
    },
    painting: {
      name: 'Роспись',
      code: '05 · РОСПИСЬ',
      html: '<strong>Роспись</strong> — фрески и стенопись притвора, наоса и алтаря. В Синая Пырву Муту написал Страшный суд и сцены святых; в Хурезе сохранилась ктиторская галерея Брынковяну.'
    }
  };
  const featureButtons = $$('[data-feature]');
  function setFeature(key) {
    const data = featureData[key] || featureData.arcades;
    featureButtons.forEach((b) => {
      const active = b.dataset.feature === key;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    const detail = $('#featureDetail');
    if (detail) detail.innerHTML = '<span class="fd-kicker">' + data.code + '</span>' + data.html;
  }
  if (featureButtons.length) {
    featureButtons.forEach((b) => b.addEventListener('click', () => setFeature(b.dataset.feature)));
    setFeature('arcades');
  }

  /* ---------- plan ---------- */
  const planData = {
    porch: {
      title: 'Открытый притвор',
      html: 'Четвёртое помещение перед храмом. По данным монографии, свод опирается на семь полуциркульных арок и восемь каменных колонн; над притвором — квадратная колокольня.'
    },
    narthex: {
      title: 'Пранаос (нартекс)',
      html: 'Небольшое прямоугольное помещение с цилиндрическим сводом. На западной стене — ктиторская композиция; здесь же лестница на колокольню.'
    },
    nave: {
      title: 'Наос',
      html: 'Главное пространство для верующих. Почти круглый в плане, с четырьмя колоннами; барабан и купол поднимаются над центральной частью.'
    },
    altar: {
      title: 'Алтарь',
      html: 'Восточная часть, отделённая иконостасом. Внешне — прямоугольная апсида; внутри боковые апсиды сильно уплощены.'
    },
    apses: {
      title: 'Боковые апсиды',
      html: 'Снаружи три прямоугольных выступа образуют редкий для эпохи план, близкий к латинскому кресту. Внутри боковые апсиды почти сливаются с наосом.'
    }
  };
  const planRooms = $$('[data-plan-room]');
  function setPlanRoom(key) {
    planRooms.forEach((el) => {
      const active = el.dataset.planRoom === key;
      el.classList.toggle('is-active', active);
      el.setAttribute('aria-pressed', String(active));
    });
    const detail = $('#planDetail');
    const data = planData[key] || planData.nave;
    if (detail) detail.innerHTML = '<span class="fd-kicker">' + data.title + '</span>' + data.html;
  }
  if (planRooms.length) {
    planRooms.forEach((el) => {
      el.addEventListener('click', () => setPlanRoom(el.dataset.planRoom));
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setPlanRoom(el.dataset.planRoom);
        }
      });
    });
    setPlanRoom('nave');
  }

  /* ---------- overlays (slide 19) ---------- */
  const overlayButtons = $$('[data-overlay]');
  if (overlayButtons.length) {
    overlayButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.overlay;
        const active = btn.classList.toggle('is-active');
        btn.setAttribute('aria-pressed', String(active));
        $$('[data-overlay-layer="' + key + '"]').forEach((layer) => layer.classList.toggle('is-active', active));
      });
    });
  }

  /* ---------- route (slide 21) ---------- */
  const routeButtons = $$('[data-route-step]');
  function setRoute(step) {
    routeButtons.forEach((b) => {
      const active = b.dataset.routeStep === step;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    $$('[data-route-panel]').forEach((p) => {
      const active = p.dataset.routePanel === step;
      p.classList.toggle('is-active', active);
      p.setAttribute('aria-hidden', active ? 'false' : 'true');
    });
    $$('[data-route-caption]').forEach((p) => p.classList.toggle('is-active', p.dataset.routeCaption === step));
    $$('.route-progress i').forEach((i, idx) => i.classList.toggle('is-active', String(idx + 1) === String(step)));
  }
  if (routeButtons.length) {
    routeButtons.forEach((b) => b.addEventListener('click', () => setRoute(b.dataset.routeStep)));
    setRoute('1');
  }

  /* ---------- notes / overview / help ---------- */
  const notesDialog = $('#notesDialog');
  const overviewDialog = $('#overviewDialog');
  const helpDialog = $('#helpDialog');
  const notesBtn = $('#notesBtn');
  const overviewBtn = $('#overviewBtn');
  const helpBtn = $('#helpBtn');
  let lastFocus = null;

  function fillNotes() {
    const body = $('#notesBody');
    if (!body) return;
    const title = $('#notesTitle');
    if (title) title.textContent = 'Заметки · слайд ' + pad2(current + 1);
    const fromData = window.DECK_NOTES && window.DECK_NOTES[current + 1];
    if (fromData) { body.innerHTML = fromData; return; }
    const notes = slides[current]?.querySelector('.slide-notes');
    body.innerHTML = notes ? notes.innerHTML : '<p>Для этого слайда заметок пока нет.</p>';
  }
  function openDialog(dialog) {
    if (!dialog) return;
    lastFocus = document.activeElement;
    fillNotes();
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }
  function closeDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus({ preventScroll: true });
  }
  if (notesBtn) notesBtn.addEventListener('click', () => openDialog(notesDialog));
  if (overviewBtn) overviewBtn.addEventListener('click', () => { buildOverview(); openDialog(overviewDialog); });
  if (helpBtn) helpBtn.addEventListener('click', () => openDialog(helpDialog));
  $$('[data-close-dialog]').forEach((btn) => btn.addEventListener('click', () => closeDialog(btn.closest('dialog'))));
  [notesDialog, overviewDialog, helpDialog].forEach((dialog) => {
    if (!dialog) return;
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) closeDialog(dialog);
    });
    dialog.addEventListener('close', () => {
      if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus({ preventScroll: true });
    });
  });

  function thumbFor(slide) {
    if (slide.dataset.thumb) return slide.dataset.thumb;
    const img = slide.querySelector('img.photo');
    if (img && img.getAttribute('src')) return img.getAttribute('src');
    const panel = slide.querySelector('.visual-panel.is-active img');
    if (panel && panel.getAttribute('src')) return panel.getAttribute('src');
    return '';
  }
  function buildOverview() {
    const grid = $('#overviewGrid');
    if (!grid || grid.dataset.built === '1') return;
    grid.dataset.built = '1';
    slides.forEach((slide, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'overview-item' + (i === current ? ' is-active' : '');
      btn.dataset.index = String(i);
      const src = thumbFor(slide);
      const kicker = slide.dataset.kicker || '';
      btn.innerHTML =
        (src ? '<img loading="lazy" src="' + src + '" alt="">' : '<span class="overview-empty">' + pad2(i + 1) + '</span>') +
        '<span class="overview-item__num">' + pad2(i + 1) + '</span>' +
        '<span class="overview-item__body"><span class="overview-item__kicker">' + kicker + '</span><span class="overview-item__title">' + (slide.dataset.title || '') + '</span></span>';
      btn.addEventListener('click', () => {
        closeDialog(overviewDialog);
        go(i);
      });
      grid.appendChild(btn);
    });
  }
  // rebuild active state each time overview opens
  // update active when overview opens
  if (overviewDialog) {
    const obs = new MutationObserver(() => {
      if (!overviewDialog.open) return;
      $$('.overview-item', overviewDialog).forEach((item) => item.classList.toggle('is-active', Number(item.dataset.index) === current));
    });
    obs.observe(overviewDialog, { attributes: true, attributeFilter: ['open'] });
  }

  /* ---------- colour / monochrome comparison (slide 20) ---------- */
  const monoButtons = $$('[data-mono-toggle]');
  if (monoButtons.length) {
    monoButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.monoToggle;
        const img = $('#colorImage');
        if (img) img.classList.toggle('is-mono', mode === 'mono');
        monoButtons.forEach((b) => {
          const active = b.dataset.monoToggle === mode;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
      });
    });
  }

  /* ---------- fullscreen ---------- */
  const fsBtn = $('#fullscreenBtn');
  const fsIcon = $('#fullscreenIcon');
  const expandPath = '<path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/>';
  const compressPath = '<path d="M8 3v5H3M16 3v5h5M8 21v-5H3M16 21v-5h5"/>';
  function updateFs() {
    const on = !!(document.fullscreenElement || document.webkitFullscreenElement);
    if (fsBtn) {
      fsBtn.setAttribute('aria-label', on ? 'Выйти из полноэкранного режима' : 'Включить полноэкранный режим');
      fsBtn.title = on ? 'Выйти из полного экрана (F)' : 'Полный экран (F)';
    }
    if (fsIcon) fsIcon.innerHTML = on ? compressPath : expandPath;
  }
  async function toggleFullscreen() {
    try {
      if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        const el = document.documentElement;
        if (el.requestFullscreen) await el.requestFullscreen();
        else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
        else throw new Error('unsupported');
      } else if (document.exitFullscreen) await document.exitFullscreen();
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
    } catch (e) {
      toast('Полноэкранный режим недоступен — презентация остаётся в окне.');
    }
    updateFs();
  }
  if (fsBtn) fsBtn.addEventListener('click', toggleFullscreen);
  document.addEventListener('fullscreenchange', updateFs);
  document.addEventListener('webkitfullscreenchange', updateFs);
  updateFs();

  /* ---------- toast ---------- */
  let toastTimer = null;
  function toast(text) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = text;
    el.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => el.classList.remove('is-visible'), 3800);
  }

  /* ---------- blackout ---------- */
  const blackout = $('#blackout');
  function setBlackout(on) {
    if (!blackout) return;
    blackout.hidden = !on;
    if (on) blackout.focus();
    else document.body.focus({ preventScroll: true });
  }
  if (blackout) blackout.addEventListener('click', () => setBlackout(false));

  /* ---------- title fields ---------- */
  const fields = $$('[data-field]');
  if (fields.length) {
    try {
      const saved = JSON.parse(localStorage.getItem('brancovenesc-title-fields') || '{}');
      fields.forEach((field) => {
        if (saved[field.dataset.field]) field.textContent = saved[field.dataset.field];
      });
    } catch (e) { /* localStorage may be unavailable */ }
    fields.forEach((field) => {
      field.addEventListener('input', () => {
        const data = {};
        fields.forEach((f) => { data[f.dataset.field] = f.textContent.trim(); });
        try { localStorage.setItem('brancovenesc-title-fields', JSON.stringify(data)); } catch (e) { /* ignore */ }
      });
      field.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          field.blur();
        }
      });
    });
  }

  /* ---------- keyboard ---------- */
  function isTyping(e) {
    const t = e.target;
    if (!t) return false;
    return !!(t.isContentEditable || t.closest('input, textarea, select, [contenteditable="true"]'));
  }
  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented) return;
    if ($$('dialog[open]').length) return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (isTyping(e)) return;
    const key = e.key;
    if (key === 'ArrowRight' || key === 'ArrowDown' || key === 'PageDown') {
      e.preventDefault(); go(current + 1); return;
    }
    if (key === 'ArrowLeft' || key === 'ArrowUp' || key === 'PageUp') {
      e.preventDefault(); go(current - 1); return;
    }
    if (key === ' ' || key === 'Spacebar') {
      if (e.target.closest('button, a, input, select, textarea, [role="button"]')) return;
      e.preventDefault(); go(current + 1); return;
    }
    if (key === 'Home') { e.preventDefault(); go(0); return; }
    if (key === 'End') { e.preventDefault(); go(total - 1); return; }
    if (key === 'f' || key === 'F') { e.preventDefault(); toggleFullscreen(); return; }
    if (key === 'n' || key === 'N') { e.preventDefault(); openDialog(notesDialog); return; }
    if (key === 'o' || key === 'O') { e.preventDefault(); buildOverview(); openDialog(overviewDialog); return; }
    if (key === '?' ) { e.preventDefault(); openDialog(helpDialog); return; }
    if (key === 'b' || key === 'B') { e.preventDefault(); setBlackout(blackout && blackout.hidden); return; }
  });

  /* ---------- swipe ---------- */
  let touchStart = null;
  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    if (e.target.closest('button, a, input, select, textarea, .copy-panel, .feature, [role="button"], dialog')) return;
    touchStart = { x: e.clientX, y: e.clientY, t: Date.now() };
  }, { passive: true });
  document.addEventListener('pointerup', (e) => {
    if (!touchStart) return;
    const dx = e.clientX - touchStart.x;
    const dy = e.clientY - touchStart.y;
    const dt = Date.now() - touchStart.t;
    touchStart = null;
    if (dt > 800) return;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) go(current + 1);
      else go(current - 1);
    }
  }, { passive: true });

  /* ---------- boot ---------- */
  const initial = parseHash();
  if (initial !== null) {
    show(initial, { hash: false, force: true });
    if (location.hash !== '#' + (initial + 1)) history.replaceState(null, '', '#' + (initial + 1));
  } else {
    show(0, { hash: false, force: true });
    history.replaceState(null, '', '#1');
  }
  // make certain first panel is wired even if show() returns early
  updateChrome(current);

  window.__deck = {
    go,
    show,
    slides,
    get current() { return current; },
    get total() { return total; }
  };
})();
