/**
 * PaintCraft — Studio Híbrido Controller
 * Wires live-as-you-type painting, 4 physical art mediums, sculpted porcelain
 * pigment palette interaction, Atelier/Museum themes, MoMA full-screen exhibition,
 * 30-day watercolor horizon ribbon + monthly mosaic, voice dictation, and AI modal.
 */

(function () {
  'use strict';

  const STORAGE_ENTRIES = 'emotion_journal_entries_v1';
  const STORAGE_AI = 'emotion_journal_ai_v1';
  const STORAGE_LANG = 'emotion_journal_lang_v1';
  const STORAGE_THEME = 'paintcraft_theme_v1';
  const STORAGE_MEDIUM = 'paintcraft_medium_v1';

  const MEDIUM_NAMES = {
    pt: { watercolor: 'Aquarela', oil: 'Óleo', ink: 'Nanquim', pastel: 'Pastel' },
    en: { watercolor: 'Watercolor', oil: 'Oil', ink: 'Sumi-e Ink', pastel: 'Pastel' }
  };

  const COPY = {
    pt: {
      pageTitle: 'PaintCraft — Como foi o seu dia?',
      morning: 'Bom dia.',
      afternoon: 'Boa tarde.',
      evening: 'Boa noite.',
      question: 'Como foi o seu dia?',
      subtitle: 'Desabafe à vontade — as partes boas e as bagunçadas. A tela floresce enquanto você conta.',
      textareaPlaceholder: 'Escreva livremente sobre o seu dia, ou clique em "Ditar" para falar...',
      micIdle: 'Ditar',
      micListening: 'Ouvindo…',
      liveToggle: 'Ao vivo',
      liveActive: 'Ao vivo',
      paintBtn: 'Pintar meu dia',
      paintingBtn: 'Pintando…',
      exampleBtn: 'dia de exemplo',
      placeholderCanvas: 'Sua pintura florescerá aqui',
      paintingLive: 'pintando…',
      heardHeading: 'O QUE EU OUVI',
      clearFocus: 'mostrar todas',
      paletteEmptyHint: 'Os pigmentos do seu dia aparecerão na porcelana.',
      paletteClickHint: 'Clique em um pigmento para destacar sua emoção na tela.',
      paletteFocusedPrefix: 'Destacando: ',
      intensityLabel: 'Intensidade',
      keepBtn: 'Guardar este dia',
      keptBtn: 'Dia guardado ✓',
      downloadBtn: 'baixar quadro',
      replayBtn: 'ver pintar de novo',
      anotherBtn: 'limpar página',
      themeToMuseum: 'Museu',
      themeToAtelier: 'Atelier',
      exhibitionBtn: 'Exposição',
      exDownload: 'baixar edição museu',
      exWrite: 'Contar meu dia',
      horizonTitle: '30 Dias em Aquarela',
      openMosaic: 'ver mosaico',
      gallerySub: 'MEMÓRIA VISUAL',
      galleryTitle: 'Sua coleção',
      tabGallery: 'Galeria',
      tabMosaic: 'Mosaico 30 Dias',
      mosaicIntro: 'Cada quadrado guarda o pigmento principal de um dia salvo. Clique para revisitar.',
      galleryEmpty: 'Nenhum dia guardado ainda.\nPinte o seu dia e clique em "Guardar este dia" para montar sua exposição.',
      emptyGuidance: 'Dica: experimente clicar em "dia de exemplo" para ver a aquarela nascer, depois teste alternar entre Aquarela, Óleo, Nanquim e Pastel.',
      deleteDay: 'remover',
      micUnsupported: 'Ditado por voz não suportado neste navegador.',
      aiModalSub: 'MOTOR EMOCIONAL',
      aiModalTitle: 'Como o PaintCraft escuta você',
      aiModalDesc: 'Por padrão, tudo funciona instantaneamente no navegador sem chave. Se quiser, conecte sua própria chave de IA para leitura ainda mais profunda das entrelinhas.',
      providerLabel: 'Provedor',
      apiKeyLabel: 'Chave de API',
      modelLabel: 'Modelo (opcional)',
      privacyHint: 'Sua chave fica salva apenas no localStorage do seu navegador e é enviada diretamente à API escolhida.',
      saveAiBtn: 'Salvar preferência',
      fallbackPrefix: 'Motor local utilizado (API indisponível: ',
      speechLang: 'pt-BR',
      dateLocale: 'pt-BR'
    },
    en: {
      pageTitle: 'PaintCraft — How was your day?',
      morning: 'Good morning.',
      afternoon: 'Good afternoon.',
      evening: 'Good evening.',
      question: 'How was your day?',
      subtitle: 'Ramble freely — the bright parts and the messy parts. Your canvas blooms as you tell it.',
      textareaPlaceholder: 'Write freely about your day, or click "Dictate" to speak...',
      micIdle: 'Dictate',
      micListening: 'Listening…',
      liveToggle: 'Live',
      liveActive: 'Live',
      paintBtn: 'Paint my day',
      paintingBtn: 'Painting…',
      exampleBtn: 'example day',
      placeholderCanvas: 'Your painting will bloom here',
      paintingLive: 'painting…',
      heardHeading: 'WHAT I HEARD',
      clearFocus: 'show all',
      paletteEmptyHint: 'Your emotional pigments will mix in the porcelain wells.',
      paletteClickHint: 'Click any pigment well to spotlight that emotion on the canvas.',
      paletteFocusedPrefix: 'Spotlighting: ',
      intensityLabel: 'Intensity',
      keepBtn: 'Keep this day',
      keptBtn: 'Day kept ✓',
      downloadBtn: 'download print',
      replayBtn: 'watch it paint again',
      anotherBtn: 'new page',
      themeToMuseum: 'Museum',
      themeToAtelier: 'Atelier',
      exhibitionBtn: 'Exhibition',
      exDownload: 'download museum print',
      exWrite: 'Tell my day',
      horizonTitle: '30 Days in Watercolor',
      openMosaic: 'view mosaic',
      gallerySub: 'VISUAL ARCHIVE',
      galleryTitle: 'Your collection',
      tabGallery: 'Gallery',
      tabMosaic: '30-Day Mosaic',
      mosaicIntro: 'Each tile holds the dominant pigment of a kept day. Click any painted tile to revisit.',
      galleryEmpty: 'No days kept yet.\nPaint your day and click "Keep this day" to build your visual exhibition.',
      emptyGuidance: 'Tip: click "example day" to watch a painting bloom, then try switching between Watercolor, Oil, Sumi-e Ink, and Pastel.',
      deleteDay: 'remove',
      micUnsupported: 'Voice dictation is not supported in this browser.',
      aiModalSub: 'EMOTION ENGINE',
      aiModalTitle: 'How PaintCraft listens',
      aiModalDesc: 'Runs instantly in your browser with zero setup. Optionally connect your own AI key for live LLM nuance detection.',
      providerLabel: 'Provider',
      apiKeyLabel: 'API Key',
      modelLabel: 'Model (optional)',
      privacyHint: 'Your key stays strictly in your browser localStorage and is only sent directly to your chosen provider.',
      saveAiBtn: 'Save preference',
      fallbackPrefix: 'Used local engine (API unavailable: ',
      speechLang: 'en-US',
      dateLocale: 'en-US'
    }
  };

  const els = {
    ambientWash: document.getElementById('ambientWash'),
    brandReset: document.getElementById('brandReset'),
    brandDot: document.getElementById('brandDot'),
    liveStatePill: document.getElementById('liveStatePill'),
    themeToggle: document.getElementById('themeToggle'),
    themeIcon: document.getElementById('themeIcon'),
    themeLabel: document.getElementById('themeLabel'),
    exhibitionBtn: document.getElementById('exhibitionBtn'),
    exhibitionLabel: document.getElementById('exhibitionLabel'),
    langToggle: document.getElementById('langToggle'),
    aiBtn: document.getElementById('aiBtn'),
    aiDot: document.getElementById('aiDot'),
    galleryBtn: document.getElementById('galleryBtn'),
    galleryBadge: document.getElementById('galleryBadge'),

    dateDisplay: document.getElementById('dateDisplay'),
    greetingLine: document.getElementById('greetingLine'),
    promptQuestion: document.getElementById('promptQuestion'),
    subtitleCopy: document.getElementById('subtitleCopy'),
    entryInput: document.getElementById('entryInput'),
    micBtn: document.getElementById('micBtn'),
    micLabel: document.getElementById('micLabel'),
    liveCheckbox: document.getElementById('liveCheckbox'),
    liveToggleLabel: document.getElementById('liveToggleLabel'),
    dictationStatus: document.getElementById('dictationStatus'),
    exampleBtn: document.getElementById('exampleBtn'),
    paintBtn: document.getElementById('paintBtn'),
    paintBtnLabel: document.getElementById('paintBtnLabel'),

    reflectionPanel: document.getElementById('reflectionPanel'),
    editionMeta: document.getElementById('editionMeta'),
    paintingTitle: document.getElementById('paintingTitle'),
    engineTag: document.getElementById('engineTag'),
    paintingDesc: document.getElementById('paintingDesc'),
    heardHeading: document.getElementById('heardHeading'),
    clearFocusBtn: document.getElementById('clearFocusBtn'),
    emotionList: document.getElementById('emotionList'),
    resultNotice: document.getElementById('resultNotice'),
    emptyGuidance: document.getElementById('emptyGuidance'),
    emptyGuidanceText: document.getElementById('emptyGuidanceText'),

    paintingCanvas: document.getElementById('paintingCanvas'),
    emptyCanvasOverlay: document.getElementById('emptyCanvasOverlay'),
    placeholderCopy: document.getElementById('placeholderCopy'),
    paintingVeil: document.getElementById('paintingVeil'),

    porcelainTray: document.getElementById('porcelainTray'),
    paletteHint: document.getElementById('paletteHint'),
    mediumPills: document.getElementById('mediumPills'),
    intensityLabel: document.getElementById('intensityLabel'),
    intensityRange: document.getElementById('intensityRange'),
    intensityValue: document.getElementById('intensityValue'),
    keepBtn: document.getElementById('keepBtn'),
    replayBtn: document.getElementById('replayBtn'),
    downloadBtn: document.getElementById('downloadBtn'),
    anotherBtn: document.getElementById('anotherBtn'),

    horizonTitle: document.getElementById('horizonTitle'),
    openMosaicBtn: document.getElementById('openMosaicBtn'),
    horizonDays: document.getElementById('horizonDays'),
    horizonCanvas: document.getElementById('horizonCanvas'),
    horizonHitLayer: document.getElementById('horizonHitLayer'),

    exhibitionOverlay: document.getElementById('exhibitionOverlay'),
    exhibitionDownloadBtn: document.getElementById('exhibitionDownloadBtn'),
    closeExhibitionBtn: document.getElementById('closeExhibitionBtn'),
    exPrevBtn: document.getElementById('exPrevBtn'),
    exNextBtn: document.getElementById('exNextBtn'),
    exhibitionCanvas: document.getElementById('exhibitionCanvas'),
    exPlacardMeta: document.getElementById('exPlacardMeta'),
    exPlacardTitle: document.getElementById('exPlacardTitle'),
    exPlacardDesc: document.getElementById('exPlacardDesc'),
    exEmotionCapsules: document.getElementById('exEmotionCapsules'),
    exWriteBtn: document.getElementById('exWriteBtn'),
    exWriteLabel: document.getElementById('exWriteLabel'),
    exGalleryStrip: document.getElementById('exGalleryStrip'),

    galleryBackdrop: document.getElementById('galleryBackdrop'),
    galleryDrawer: document.getElementById('galleryDrawer'),
    gallerySubLabel: document.getElementById('gallerySubLabel'),
    galleryTitle: document.getElementById('galleryTitle'),
    tabGallery: document.getElementById('tabGallery'),
    tabMosaic: document.getElementById('tabMosaic'),
    galleryBody: document.getElementById('galleryBody'),
    closeGalleryBtn: document.getElementById('closeGalleryBtn'),

    aiBackdrop: document.getElementById('aiBackdrop'),
    aiModalSub: document.getElementById('aiModalSub'),
    aiModalTitle: document.getElementById('aiModalTitle'),
    aiModalDesc: document.getElementById('aiModalDesc'),
    providerLabel: document.getElementById('providerLabel'),
    providerSelect: document.getElementById('providerSelect'),
    apiKeyGroup: document.getElementById('apiKeyGroup'),
    apiKeyLabel: document.getElementById('apiKeyLabel'),
    apiKeyInput: document.getElementById('apiKeyInput'),
    modelLabel: document.getElementById('modelLabel'),
    modelInput: document.getElementById('modelInput'),
    privacyHint: document.getElementById('privacyHint'),
    saveAiBtn: document.getElementById('saveAiBtn'),
    closeAiBtn: document.getElementById('closeAiBtn')
  };

  // Application state
  let lang = localStorage.getItem(STORAGE_LANG) || 'pt';
  let theme = localStorage.getItem(STORAGE_THEME) || 'atelier';
  let activeMedium = localStorage.getItem(STORAGE_MEDIUM) || 'watercolor';
  let activeIntensity = 0.74;
  let focusedEmotionIdx = null;
  let exampleIdx = 0;
  let drawerTab = 'gallery';
  let currentEntry = null;
  let savedEntries = loadEntries();
  let aiConfig = loadAiConfig();
  let exhibitionIndex = 0;
  let liveTimer = null;
  let lastLiveSeed = null;
  let isAnalyzing = false;
  let isRecording = false;
  let recognition = null;

  const mainPainter = window.WatercolorEngine.createPainter(els.paintingCanvas);
  const exhibitionPainter = window.WatercolorEngine.createPainter(els.exhibitionCanvas);

  function loadEntries() {
    try {
      const raw = localStorage.getItem(STORAGE_ENTRIES);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function persistEntries() {
    try {
      localStorage.setItem(STORAGE_ENTRIES, JSON.stringify(savedEntries));
    } catch {
      if (savedEntries.length > 1) {
        savedEntries = savedEntries.slice(0, 24);
        localStorage.setItem(STORAGE_ENTRIES, JSON.stringify(savedEntries));
      }
    }
    updateGalleryBadge();
    renderHorizonTimeline();
  }

  function loadAiConfig() {
    try {
      const raw = localStorage.getItem(STORAGE_AI);
      return raw ? JSON.parse(raw) : { provider: 'local', apiKey: '', model: '' };
    } catch {
      return { provider: 'local', apiKey: '', model: '' };
    }
  }

  function hexToRgba(hex, alpha) {
    const clean = (hex || '#7c869a').replace('#', '');
    const n = parseInt(clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean, 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
  }

  function formatToday(locale) {
    const formatted = new Date().toLocaleDateString(locale, {
      weekday: 'long', month: 'long', day: 'numeric'
    });
    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  }

  function formatShortDate(iso, locale) {
    const d = iso ? new Date(iso) : new Date();
    return d.toLocaleDateString(locale, { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();
  }

  function getGreeting(c) {
    const h = new Date().getHours();
    if (h < 12) return c.morning;
    if (h < 18) return c.afternoon;
    return c.evening;
  }

  function applyTheme(nextTheme) {
    theme = nextTheme === 'museum' ? 'museum' : 'atelier';
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_THEME, theme);
    const c = COPY[lang] || COPY.pt;
    els.themeIcon.textContent = theme === 'museum' ? '☀' : '☾';
    els.themeLabel.textContent = theme === 'museum' ? c.themeToAtelier : c.themeToMuseum;
  }

  function applyLanguageCopy() {
    const c = COPY[lang] || COPY.pt;
    document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR';
    document.title = c.pageTitle;
    els.langToggle.textContent = lang.toUpperCase();

    els.themeIcon.textContent = theme === 'museum' ? '☀' : '☾';
    els.themeLabel.textContent = theme === 'museum' ? c.themeToAtelier : c.themeToMuseum;
    els.exhibitionLabel.textContent = c.exhibitionBtn;

    els.dateDisplay.textContent = formatToday(c.dateLocale);
    els.greetingLine.textContent = getGreeting(c);
    els.promptQuestion.textContent = c.question;
    els.subtitleCopy.textContent = c.subtitle;
    els.entryInput.placeholder = c.textareaPlaceholder;
    els.micLabel.textContent = isRecording ? c.micListening : c.micIdle;
    els.liveToggleLabel.textContent = c.liveToggle;
    els.exampleBtn.textContent = c.exampleBtn;
    els.paintBtnLabel.textContent = isAnalyzing ? c.paintingBtn : c.paintBtn;
    els.placeholderCopy.textContent = c.placeholderCanvas;
    els.emptyGuidanceText.textContent = c.emptyGuidance;

    els.heardHeading.textContent = c.heardHeading;
    els.clearFocusBtn.textContent = c.clearFocus;
    els.intensityLabel.textContent = c.intensityLabel;
    els.downloadBtn.textContent = c.downloadBtn;
    els.replayBtn.textContent = c.replayBtn;
    els.anotherBtn.textContent = c.anotherBtn;

    els.horizonTitle.textContent = c.horizonTitle;
    els.openMosaicBtn.textContent = c.openMosaic;
    els.gallerySubLabel.textContent = c.gallerySub;
    els.galleryTitle.textContent = c.galleryTitle;
    els.tabGallery.textContent = c.tabGallery;
    els.tabMosaic.textContent = c.tabMosaic;

    els.exhibitionDownloadBtn.textContent = c.exDownload;
    els.exWriteLabel.textContent = c.exWrite;

    els.aiModalSub.textContent = c.aiModalSub;
    els.aiModalTitle.textContent = c.aiModalTitle;
    els.aiModalDesc.textContent = c.aiModalDesc;
    els.providerLabel.textContent = c.providerLabel;
    els.apiKeyLabel.textContent = c.apiKeyLabel;
    els.modelLabel.textContent = c.modelLabel;
    els.privacyHint.textContent = c.privacyHint;
    els.saveAiBtn.textContent = c.saveAiBtn;

    // Update 4 medium pill names
    const mNames = MEDIUM_NAMES[lang] || MEDIUM_NAMES.pt;
    els.mediumPills.querySelectorAll('.medium-pill').forEach(btn => {
      const m = btn.dataset.medium;
      btn.textContent = mNames[m] || m;
      btn.classList.toggle('is-active', m === activeMedium);
    });

    updatePaletteHint();
    updateKeepButtonState();
    updateAiIndicator();
    renderDrawerContent();
    if (currentEntry) updateEditionMeta();
  }

  function updateAmbientWash(emotions) {
    if (!emotions || !emotions.length) {
      els.ambientWash.classList.remove('is-visible');
      els.brandDot.style.backgroundColor = '#c96f55';
      return;
    }
    const primary = emotions[0].color;
    const secondary = (emotions[1] || emotions[0]).color;
    els.brandDot.style.backgroundColor = primary;
    document.documentElement.style.setProperty('--wash-a', hexToRgba(primary, theme === 'museum' ? 0.16 : 0.20));
    document.documentElement.style.setProperty('--wash-b', hexToRgba(secondary, theme === 'museum' ? 0.11 : 0.14));
    els.ambientWash.classList.add('is-visible');
  }

  function updateGalleryBadge() {
    const count = savedEntries.length;
    els.galleryBadge.textContent = String(count);
    els.galleryBadge.hidden = count === 0;
  }

  function updateAiIndicator() {
    const hasLive = aiConfig.provider !== 'local' && Boolean(aiConfig.apiKey && aiConfig.apiKey.trim());
    els.aiDot.hidden = !hasLive;
  }

  function isCurrentEntrySaved() {
    return Boolean(currentEntry && savedEntries.some(e => e.id === currentEntry.id));
  }

  function updateKeepButtonState() {
    const c = COPY[lang] || COPY.pt;
    const hasEntry = Boolean(currentEntry);
    const kept = isCurrentEntrySaved();
    els.keepBtn.textContent = kept ? c.keptBtn : c.keepBtn;
    els.keepBtn.classList.toggle('is-kept', kept);
    els.keepBtn.disabled = !hasEntry;
    els.replayBtn.disabled = !hasEntry;
    els.downloadBtn.disabled = !hasEntry;
    els.anotherBtn.disabled = !hasEntry && !els.entryInput.value.trim();
  }

  function updateEditionMeta() {
    if (!currentEntry) return;
    const c = COPY[lang] || COPY.pt;
    const mNames = MEDIUM_NAMES[lang] || MEDIUM_NAMES.pt;
    const savedIdx = savedEntries.findIndex(e => e.id === currentEntry.id);
    const num = savedIdx >= 0 ? savedEntries.length - savedIdx : savedEntries.length + 1;
    const padNum = String(num).padStart(3, '0');
    const dateStr = formatShortDate(currentEntry.createdAt, c.dateLocale);
    const medStr = (mNames[activeMedium] || activeMedium).toUpperCase();
    els.editionMeta.textContent = `NO. ${padNum} · ${dateStr} · ${medStr}`;
  }

  function updatePaletteHint() {
    const c = COPY[lang] || COPY.pt;
    if (!currentEntry || !currentEntry.analysis?.emotions?.length) {
      els.paletteHint.textContent = c.paletteEmptyHint;
      els.clearFocusBtn.hidden = true;
      return;
    }
    if (focusedEmotionIdx !== null && currentEntry.analysis.emotions[focusedEmotionIdx]) {
      els.paletteHint.textContent = c.paletteFocusedPrefix + currentEntry.analysis.emotions[focusedEmotionIdx].name;
      els.clearFocusBtn.hidden = false;
    } else {
      els.paletteHint.textContent = c.paletteClickHint;
      els.clearFocusBtn.hidden = true;
    }
  }

  /**
   * Render the 4 sculpted porcelain watercolor palette wells below the canvas
   */
  function renderPorcelainPalette(emotions, seed) {
    els.porcelainTray.innerHTML = '';
    const list = emotions || [];

    for (let i = 0; i < 4; i++) {
      const emo = list[i] || null;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'porcelain-well-btn' + (focusedEmotionIdx === i ? ' is-active' : '');
      btn.disabled = !emo;
      if (emo) {
        btn.title = `${emo.name} (${Math.round((emo.weight || 0.25) * 100)}%)`;
        btn.setAttribute('aria-label', emo.name);
      }

      const canvas = document.createElement('canvas');
      canvas.className = 'porcelain-well-canvas';
      window.WatercolorEngine.renderPorcelainWell(
        canvas,
        emo ? emo.color : null,
        emo ? emo.undertone : null,
        (seed || 100) + i * 31
      );
      btn.appendChild(canvas);

      if (emo) {
        btn.addEventListener('click', () => toggleFocusEmotion(i));
      }
      els.porcelainTray.appendChild(btn);
    }

    updatePaletteHint();
  }

  function toggleFocusEmotion(idx) {
    if (!currentEntry) return;
    focusedEmotionIdx = (focusedEmotionIdx === idx) ? null : idx;
    syncEmotionFocusUI();
    paintCurrentCanvas({ instant: true });
  }

  function syncEmotionFocusUI() {
    const hasFocus = focusedEmotionIdx !== null;
    els.emotionList.classList.toggle('has-focus', hasFocus);
    els.emotionList.querySelectorAll('.emotion-item').forEach((li, i) => {
      li.classList.toggle('is-focused', i === focusedEmotionIdx);
    });
    els.porcelainTray.querySelectorAll('.porcelain-well-btn').forEach((btn, i) => {
      btn.classList.toggle('is-active', i === focusedEmotionIdx);
    });
    updatePaletteHint();
  }

  function renderReflectionUI(entry) {
    const c = COPY[lang] || COPY.pt;
    const analysis = entry.analysis;

    els.emptyGuidance.hidden = true;
    els.reflectionPanel.hidden = false;
    updateEditionMeta();

    els.paintingTitle.textContent = analysis.title;
    els.paintingDesc.textContent = analysis.description;

    if (analysis.source && analysis.source !== 'local') {
      els.engineTag.textContent = analysis.source;
      els.engineTag.hidden = false;
    } else {
      els.engineTag.hidden = true;
    }

    if (analysis.fallbackNotice) {
      els.resultNotice.textContent = `${c.fallbackPrefix}${analysis.fallbackNotice})`;
      els.resultNotice.hidden = false;
    } else {
      els.resultNotice.hidden = true;
    }

    els.emotionList.innerHTML = '';
    els.emotionList.classList.toggle('has-focus', focusedEmotionIdx !== null);

    (analysis.emotions || []).forEach((emo, idx) => {
      const li = document.createElement('li');
      li.className = 'emotion-item' + (focusedEmotionIdx === idx ? ' is-focused' : '');

      const swatch = document.createElement('canvas');
      swatch.className = 'emotion-swatch';
      swatch.setAttribute('aria-hidden', 'true');
      window.WatercolorEngine.renderSwatch(swatch, emo.color, emo.undertone, (analysis.seed || 99) + idx * 71);

      const content = document.createElement('div');
      const head = document.createElement('div');
      head.className = 'emotion-head';

      const nameEl = document.createElement('span');
      nameEl.className = 'emotion-name';
      nameEl.textContent = emo.name;

      const weightEl = document.createElement('span');
      weightEl.className = 'emotion-weight';
      weightEl.textContent = `${Math.round((emo.weight || 0.25) * 100)}%`;

      head.appendChild(nameEl);
      head.appendChild(weightEl);

      const insightEl = document.createElement('p');
      insightEl.className = 'emotion-insight';
      insightEl.textContent = emo.insight;

      content.appendChild(head);
      content.appendChild(insightEl);

      if (emo.quote) {
        const quoteEl = document.createElement('p');
        quoteEl.className = 'emotion-quote';
        quoteEl.textContent = `“${emo.quote}”`;
        content.appendChild(quoteEl);
      }

      li.appendChild(swatch);
      li.appendChild(content);
      li.addEventListener('click', () => toggleFocusEmotion(idx));
      els.emotionList.appendChild(li);
    });

    renderPorcelainPalette(analysis.emotions, analysis.seed);
    updateAmbientWash(analysis.emotions);
    updateKeepButtonState();
  }

  function paintCurrentCanvas(opts) {
    const o = opts || {};
    const c = COPY[lang] || COPY.pt;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!currentEntry || !currentEntry.analysis) {
      els.emptyCanvasOverlay.classList.remove('is-hidden');
      els.paintingVeil.hidden = true;
      mainPainter.paint(null, { medium: activeMedium, intensity: activeIntensity, instant: true });
      return;
    }

    els.emptyCanvasOverlay.classList.add('is-hidden');
    const instant = Boolean(o.instant || reduced);
    els.paintingVeil.textContent = c.paintingLive;
    els.paintingVeil.hidden = instant;

    requestAnimationFrame(() => {
      mainPainter.paint(currentEntry.analysis, {
        medium: activeMedium,
        intensity: activeIntensity,
        highlightEmoIdx: focusedEmotionIdx,
        instant,
        fast: Boolean(o.fast),
        onComplete: () => {
          els.paintingVeil.hidden = true;
        }
      });
    });
  }

  function loadEntryOnEasel(entry, paintOpts) {
    currentEntry = entry;
    focusedEmotionIdx = null;
    if (entry.medium) {
      activeMedium = entry.medium;
      localStorage.setItem(STORAGE_MEDIUM, activeMedium);
      els.mediumPills.querySelectorAll('.medium-pill').forEach(btn => {
        btn.classList.toggle('is-active', btn.dataset.medium === activeMedium);
      });
    }
    if (entry.intensity) {
      activeIntensity = entry.intensity;
      els.intensityRange.value = String(Math.round(activeIntensity * 100));
      els.intensityValue.textContent = activeIntensity.toFixed(1);
    }
    renderReflectionUI(entry);
    paintCurrentCanvas(paintOpts || { instant: false });
  }

  /* ---- Explicit "Pintar meu dia" & Live-as-you-Type ---- */
  async function handlePaintClick() {
    const text = els.entryInput.value.trim();
    if (!text || isAnalyzing) {
      els.entryInput.focus();
      return;
    }
    stopDictation();
    clearTimeout(liveTimer);
    const c = COPY[lang] || COPY.pt;
    isAnalyzing = true;
    els.paintBtn.disabled = true;
    els.paintBtnLabel.textContent = c.paintingBtn;

    try {
      const analysis = await window.EmotionEngine.analyze(text, lang, aiConfig);
      const entry = {
        id: 'day_' + Date.now() + '_' + Math.floor(Math.random() * 9999),
        text,
        medium: activeMedium,
        intensity: activeIntensity,
        dateLabel: formatToday(c.dateLocale),
        createdAt: new Date().toISOString(),
        analysis
      };
      lastLiveSeed = analysis.seed;
      loadEntryOnEasel(entry, { instant: false, fast: false });
    } finally {
      isAnalyzing = false;
      els.paintBtn.disabled = false;
      els.paintBtnLabel.textContent = c.paintBtn;
    }
  }

  function scheduleLivePreview() {
    const text = els.entryInput.value.trim();
    els.anotherBtn.disabled = !currentEntry && !text;

    if (!els.liveCheckbox.checked) return;

    clearTimeout(liveTimer);
    if (text.length < 3) {
      els.liveStatePill.hidden = true;
      return;
    }

    const c = COPY[lang] || COPY.pt;
    els.liveStatePill.textContent = c.liveActive;
    els.liveStatePill.hidden = false;

    liveTimer = setTimeout(() => {
      const liveText = els.entryInput.value.trim();
      if (liveText.length < 3 || isAnalyzing) return;

      const analysis = window.EmotionEngine.analyzeLive(liveText, lang);
      const isSameSeed = currentEntry && currentEntry.analysis?.seed === analysis.seed && currentEntry.text.length > 0;

      const entry = {
        id: (currentEntry && !isCurrentEntrySaved()) ? currentEntry.id : ('day_' + Date.now()),
        text: liveText,
        medium: activeMedium,
        intensity: activeIntensity,
        dateLabel: formatToday(c.dateLocale),
        createdAt: new Date().toISOString(),
        analysis
      };

      currentEntry = entry;
      focusedEmotionIdx = null;
      renderReflectionUI(entry);
      if (!isSameSeed || lastLiveSeed !== analysis.seed) {
        lastLiveSeed = analysis.seed;
        paintCurrentCanvas({ instant: false, fast: true });
      }
    }, 520);
  }

  function handleExampleClick() {
    const list = window.EmotionEngine.EXAMPLE_DAYS[lang] || window.EmotionEngine.EXAMPLE_DAYS.pt;
    const sample = list[exampleIdx % list.length];
    exampleIdx++;
    els.entryInput.value = sample;
    els.entryInput.focus();
    handlePaintClick();
  }

  function handleClearPage() {
    clearTimeout(liveTimer);
    stopDictation();
    els.entryInput.value = '';
    currentEntry = null;
    focusedEmotionIdx = null;
    lastLiveSeed = null;
    els.reflectionPanel.hidden = true;
    els.emptyGuidance.hidden = false;
    els.liveStatePill.hidden = true;
    renderPorcelainPalette([], 0);
    updateAmbientWash([]);
    updateKeepButtonState();
    paintCurrentCanvas({ instant: true });
    els.entryInput.focus();
  }

  function handleKeepDay() {
    if (!currentEntry || isCurrentEntrySaved()) return;
    const record = {
      ...currentEntry,
      medium: activeMedium,
      intensity: activeIntensity,
      thumb: window.WatercolorEngine.renderStaticDataURL(currentEntry.analysis, 440, 285, {
        medium: activeMedium,
        intensity: activeIntensity,
        withFrame: false
      })
    };
    savedEntries.unshift(record);
    persistEntries();
    updateKeepButtonState();
    updateEditionMeta();
    renderDrawerContent();
  }

  function downloadEntry(entry, forceDark) {
    if (!entry) return;
    const med = entry.medium || activeMedium;
    const inten = entry.intensity || activeIntensity;
    const payload = { ...entry.analysis, dateLabel: entry.dateLabel, medium: med, intensity: inten };
    const dataUrl = window.WatercolorEngine.renderStaticDataURL(payload, 1600, 1280, {
      medium: med,
      intensity: inten,
      withFrame: true,
      darkFrame: forceDark ?? (theme === 'museum')
    });
    const slug = (entry.analysis.title || 'paintcraft')
      .toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const link = document.createElement('a');
    link.download = `${slug || 'paintcraft'}-${med}.png`;
    link.href = dataUrl;
    link.click();
  }

  /* ---- 30-Day Watercolor Horizon Ribbon (Footer) ---- */
  function build30DaySlots() {
    // Map saved entries onto a 30-slot timeline (oldest -> newest from left to right, up to 30 slots)
    const slots = new Array(30).fill(null);
    const recent = savedEntries.slice(0, 30).reverse();
    recent.forEach((entry, idx) => {
      const top = entry.analysis?.emotions?.[0];
      slots[idx] = {
        entry,
        color: top?.color || '#7a8a9e',
        undertone: top?.undertone || top?.color || '#566478',
        title: entry.analysis?.title || '',
        dateLabel: entry.dateLabel || ''
      };
    });
    return slots;
  }

  function renderHorizonTimeline() {
    const slots = build30DaySlots();

    // Render 01..30 day numbers & clickable hit regions
    els.horizonDays.innerHTML = '';
    els.horizonHitLayer.innerHTML = '';

    for (let i = 0; i < 30; i++) {
      const s = slots[i];
      const num = document.createElement('span');
      num.className = 'horizon-day-num' + (s ? ' has-entry' : '');
      num.textContent = String(i + 1).padStart(2, '0');
      els.horizonDays.appendChild(num);

      const hit = document.createElement('button');
      hit.type = 'button';
      hit.className = 'horizon-slot-btn' + (s ? ' is-saved' : '');
      if (s) {
        hit.title = `${s.title} — ${s.dateLabel}`;
        hit.addEventListener('click', () => {
          els.entryInput.value = s.entry.text || '';
          loadEntryOnEasel(s.entry, { instant: false, fast: false });
        });
      }
      els.horizonHitLayer.appendChild(hit);
    }

    requestAnimationFrame(() => {
      window.WatercolorEngine.renderHorizonRibbon(els.horizonCanvas, slots);
    });
  }

  /* ---- Full-Screen MoMA Dark Exhibition Mode ---- */
  function getExhibitionPool() {
    const pool = [...savedEntries];
    if (currentEntry && !pool.some(e => e.id === currentEntry.id)) {
      pool.unshift({ ...currentEntry, medium: activeMedium, intensity: activeIntensity });
    }
    return pool;
  }

  function renderExhibitionSlide() {
    const pool = getExhibitionPool();
    if (!pool.length) return;
    exhibitionIndex = Math.max(0, Math.min(pool.length - 1, exhibitionIndex));
    const item = pool[exhibitionIndex];
    const c = COPY[lang] || COPY.pt;
    const mNames = MEDIUM_NAMES[lang] || MEDIUM_NAMES.pt;
    const med = item.medium || activeMedium;
    const inten = item.intensity || activeIntensity;
    const num = String(pool.length - exhibitionIndex).padStart(3, '0');

    els.exPlacardMeta.textContent = `NO. ${num} · ${formatShortDate(item.createdAt, c.dateLocale)} · ${(mNames[med] || med).toUpperCase()}`;
    els.exPlacardTitle.textContent = item.analysis?.title || '';
    els.exPlacardDesc.textContent = item.analysis?.description || '';

    els.exEmotionCapsules.innerHTML = '';
    (item.analysis?.emotions || []).forEach(emo => {
      const pct = Math.round((emo.weight || 0.25) * 100);
      const cap = document.createElement('div');
      cap.className = 'placard-capsule';
      cap.innerHTML = `
        <span class="capsule-dot" style="background:${emo.color};box-shadow:0 0 8px ${emo.color}88"></span>
        <span>${emo.name}</span>
        <span class="capsule-bar"><i style="width:${pct}%;background:${emo.color}"></i></span>
      `;
      els.exEmotionCapsules.appendChild(cap);
    });

    els.exPrevBtn.disabled = exhibitionIndex <= 0;
    els.exNextBtn.disabled = exhibitionIndex >= pool.length - 1;

    requestAnimationFrame(() => {
      exhibitionPainter.paint(item.analysis, { medium: med, intensity: inten, instant: false, fast: true });
    });

    // Bottom museum miniature strip
    els.exGalleryStrip.innerHTML = '';
    pool.forEach((p, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ex-thumb-btn' + (idx === exhibitionIndex ? ' is-current' : '');
      btn.title = p.analysis?.title || '';
      const img = document.createElement('img');
      img.alt = p.analysis?.title || '';
      img.src = p.thumb || window.WatercolorEngine.renderStaticDataURL(p.analysis, 200, 130, {
        medium: p.medium || activeMedium,
        intensity: p.intensity || activeIntensity,
        withFrame: false
      });
      btn.appendChild(img);
      btn.addEventListener('click', () => {
        exhibitionIndex = idx;
        renderExhibitionSlide();
      });
      els.exGalleryStrip.appendChild(btn);
    });
  }

  function openExhibition() {
    let pool = getExhibitionPool();
    if (!pool.length) {
      // Auto-paint first curated example so MoMA Exhibition always showcases art immediately
      const list = window.EmotionEngine.EXAMPLE_DAYS[lang] || window.EmotionEngine.EXAMPLE_DAYS.pt;
      const sample = list[1] || list[0];
      els.entryInput.value = sample;
      const analysis = window.EmotionEngine.analyzeLocally(sample, lang);
      const entry = {
        id: 'day_' + Date.now(),
        text: sample,
        medium: activeMedium,
        intensity: activeIntensity,
        dateLabel: formatToday((COPY[lang] || COPY.pt).dateLocale),
        createdAt: new Date().toISOString(),
        analysis
      };
      loadEntryOnEasel(entry, { instant: true });
      pool = getExhibitionPool();
    }
    exhibitionIndex = 0;
    els.exhibitionOverlay.hidden = false;
    els.exhibitionOverlay.setAttribute('aria-hidden', 'false');
    renderExhibitionSlide();
  }

  function closeExhibition() {
    exhibitionPainter.stop();
    els.exhibitionOverlay.hidden = true;
    els.exhibitionOverlay.setAttribute('aria-hidden', 'true');
  }

  /* ---- Gallery & 30-Day Monthly Mosaic Drawer ---- */
  function openGallery(initialTab) {
    if (initialTab) drawerTab = initialTab;
    syncDrawerTabs();
    renderDrawerContent();
    els.galleryBackdrop.hidden = false;
    requestAnimationFrame(() => {
      els.galleryBackdrop.classList.add('is-open');
      els.galleryDrawer.classList.add('is-open');
      els.galleryDrawer.setAttribute('aria-hidden', 'false');
    });
  }

  function closeGallery() {
    els.galleryBackdrop.classList.remove('is-open');
    els.galleryDrawer.classList.remove('is-open');
    els.galleryDrawer.setAttribute('aria-hidden', 'true');
    setTimeout(() => { els.galleryBackdrop.hidden = true; }, 320);
  }

  function syncDrawerTabs() {
    els.tabGallery.classList.toggle('is-active', drawerTab === 'gallery');
    els.tabGallery.setAttribute('aria-selected', String(drawerTab === 'gallery'));
    els.tabMosaic.classList.toggle('is-active', drawerTab === 'mosaic');
    els.tabMosaic.setAttribute('aria-selected', String(drawerTab === 'mosaic'));
  }

  function renderDrawerContent() {
    const c = COPY[lang] || COPY.pt;
    els.galleryBody.innerHTML = '';

    if (drawerTab === 'mosaic') {
      const intro = document.createElement('p');
      intro.className = 'mosaic-intro';
      intro.textContent = c.mosaicIntro;
      els.galleryBody.appendChild(intro);

      const grid = document.createElement('div');
      grid.className = 'mosaic-grid';
      const slots = build30DaySlots();

      for (let i = 0; i < 30; i++) {
        const s = slots[i];
        const tile = document.createElement('button');
        tile.type = 'button';
        tile.className = 'mosaic-tile' + (s ? ' is-filled' : '');
        tile.textContent = String(i + 1);

        if (s) {
          const c1 = hexToRgba(s.color, 0.56);
          const c2 = hexToRgba(s.undertone, 0.34);
          tile.style.background = `radial-gradient(circle at 34% 32%, ${c1}, ${c2} 72%, rgba(240,235,224,0.45))`;
          tile.title = `${s.title} — ${s.dateLabel}`;
          tile.addEventListener('click', () => {
            closeGallery();
            els.entryInput.value = s.entry.text || '';
            loadEntryOnEasel(s.entry, { instant: false, fast: false });
          });
        }
        grid.appendChild(tile);
      }
      els.galleryBody.appendChild(grid);
      return;
    }

    if (!savedEntries.length) {
      const empty = document.createElement('p');
      empty.className = 'gallery-empty';
      empty.textContent = c.galleryEmpty;
      empty.style.whiteSpace = 'pre-line';
      els.galleryBody.appendChild(empty);
      return;
    }

    savedEntries.forEach(entry => {
      const card = document.createElement('article');
      card.className = 'gallery-card';

      const img = document.createElement('img');
      img.className = 'gallery-thumb';
      img.alt = entry.analysis?.title || '';
      img.src = entry.thumb || window.WatercolorEngine.renderStaticDataURL(entry.analysis, 440, 285, {
        medium: entry.medium || 'watercolor',
        intensity: entry.intensity || 0.74,
        withFrame: false
      });

      const meta = document.createElement('div');
      meta.className = 'gallery-meta';

      const top = document.createElement('div');
      top.className = 'gallery-card-top';

      const title = document.createElement('h4');
      title.className = 'gallery-card-title';
      title.textContent = entry.analysis?.title || '';

      const delBtn = document.createElement('button');
      delBtn.className = 'gallery-delete';
      delBtn.type = 'button';
      delBtn.textContent = c.deleteDay;
      delBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        savedEntries = savedEntries.filter(x => x.id !== entry.id);
        persistEntries();
        renderDrawerContent();
        updateKeepButtonState();
      });

      top.appendChild(title);
      top.appendChild(delBtn);

      const date = document.createElement('p');
      date.className = 'gallery-card-date';
      const medLabel = (MEDIUM_NAMES[lang]?.[entry.medium || 'watercolor']) || 'Aquarela';
      date.textContent = `${entry.dateLabel || ''} · ${medLabel}`;

      const excerpt = document.createElement('p');
      excerpt.className = 'gallery-card-excerpt';
      excerpt.textContent = entry.text || '';

      meta.appendChild(top);
      meta.appendChild(date);
      meta.appendChild(excerpt);
      card.appendChild(img);
      card.appendChild(meta);

      card.addEventListener('click', () => {
        closeGallery();
        els.entryInput.value = entry.text || '';
        loadEntryOnEasel(entry, { instant: false, fast: false });
      });

      els.galleryBody.appendChild(card);
    });
  }

  /* ---- Voice Dictation (Web Speech API) ---- */
  function stopDictation() {
    if (recognition && isRecording) {
      try { recognition.stop(); } catch {}
    }
    isRecording = false;
    els.micBtn.classList.remove('is-recording');
    els.micLabel.textContent = (COPY[lang] || COPY.pt).micIdle;
    els.dictationStatus.hidden = true;
  }

  function toggleDictation() {
    const c = COPY[lang] || COPY.pt;
    if (isRecording) {
      stopDictation();
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      els.dictationStatus.textContent = c.micUnsupported;
      els.dictationStatus.hidden = false;
      setTimeout(() => { els.dictationStatus.hidden = true; }, 3600);
      return;
    }

    recognition = new SpeechRecognition();
    recognition.lang = c.speechLang;
    recognition.continuous = true;
    recognition.interimResults = true;

    const baseText = els.entryInput.value.trim();
    let finalTranscript = '';

    recognition.onstart = () => {
      isRecording = true;
      els.micBtn.classList.add('is-recording');
      els.micLabel.textContent = c.micListening;
    };

    recognition.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const piece = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalTranscript += piece + ' ';
        else interim += piece;
      }
      const prefix = baseText ? baseText + ' ' : '';
      els.entryInput.value = (prefix + finalTranscript + interim).trim();
      scheduleLivePreview();
    };

    recognition.onerror = () => stopDictation();
    recognition.onend = () => stopDictation();
    recognition.start();
  }

  /* ---- AI Modal ---- */
  const MODEL_PLACEHOLDERS = {
    gemini: 'gemini-2.5-flash',
    anthropic: 'claude-3-5-sonnet-latest',
    openai: 'gpt-4o-mini'
  };

  function syncAiModalFields() {
    const prov = els.providerSelect.value;
    els.apiKeyGroup.hidden = prov === 'local';
    els.modelInput.placeholder = MODEL_PLACEHOLDERS[prov] || '';
  }

  function openAiModal() {
    els.providerSelect.value = aiConfig.provider || 'local';
    els.apiKeyInput.value = aiConfig.apiKey || '';
    els.modelInput.value = aiConfig.model || '';
    syncAiModalFields();
    els.aiBackdrop.hidden = false;
  }

  function closeAiModal() {
    els.aiBackdrop.hidden = true;
  }

  function saveAiSettings() {
    aiConfig = {
      provider: els.providerSelect.value,
      apiKey: els.apiKeyInput.value.trim(),
      model: els.modelInput.value.trim()
    };
    localStorage.setItem(STORAGE_AI, JSON.stringify(aiConfig));
    updateAiIndicator();
    closeAiModal();
  }

  /* ---- Event Bindings ---- */
  els.brandReset.addEventListener('click', (e) => {
    e.preventDefault();
    handleClearPage();
  });

  els.themeToggle.addEventListener('click', () => {
    applyTheme(theme === 'museum' ? 'atelier' : 'museum');
    if (currentEntry) updateAmbientWash(currentEntry.analysis.emotions);
  });

  els.exhibitionBtn.addEventListener('click', openExhibition);
  els.closeExhibitionBtn.addEventListener('click', closeExhibition);
  els.exPrevBtn.addEventListener('click', () => { exhibitionIndex--; renderExhibitionSlide(); });
  els.exNextBtn.addEventListener('click', () => { exhibitionIndex++; renderExhibitionSlide(); });
  els.exhibitionDownloadBtn.addEventListener('click', () => {
    const pool = getExhibitionPool();
    if (pool[exhibitionIndex]) downloadEntry(pool[exhibitionIndex], true);
  });
  els.exWriteBtn.addEventListener('click', () => {
    closeExhibition();
    els.entryInput.focus();
  });

  els.entryInput.addEventListener('input', scheduleLivePreview);
  els.entryInput.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handlePaintClick();
    }
  });

  els.paintBtn.addEventListener('click', handlePaintClick);
  els.exampleBtn.addEventListener('click', handleExampleClick);
  els.micBtn.addEventListener('click', toggleDictation);
  els.clearFocusBtn.addEventListener('click', () => {
    focusedEmotionIdx = null;
    syncEmotionFocusUI();
    paintCurrentCanvas({ instant: true });
  });

  // 4 Medium pills
  els.mediumPills.addEventListener('click', (e) => {
    const btn = e.target.closest('.medium-pill');
    if (!btn) return;
    activeMedium = btn.dataset.medium;
    localStorage.setItem(STORAGE_MEDIUM, activeMedium);
    els.mediumPills.querySelectorAll('.medium-pill').forEach(b => {
      b.classList.toggle('is-active', b === btn);
    });
    if (currentEntry) {
      currentEntry.medium = activeMedium;
      updateEditionMeta();
      paintCurrentCanvas({ instant: false, fast: true });
    } else {
      paintCurrentCanvas({ instant: true });
    }
  });

  // Tactile Intensity slider
  els.intensityRange.addEventListener('input', () => {
    activeIntensity = Number(els.intensityRange.value) / 100;
    els.intensityValue.textContent = activeIntensity.toFixed(1);
    if (currentEntry) {
      currentEntry.intensity = activeIntensity;
      paintCurrentCanvas({ instant: true });
    }
  });

  els.keepBtn.addEventListener('click', handleKeepDay);
  els.replayBtn.addEventListener('click', () => paintCurrentCanvas({ instant: false, fast: false }));
  els.downloadBtn.addEventListener('click', () => downloadEntry(currentEntry));
  els.anotherBtn.addEventListener('click', handleClearPage);

  els.langToggle.addEventListener('click', () => {
    lang = lang === 'pt' ? 'en' : 'pt';
    localStorage.setItem(STORAGE_LANG, lang);
    applyLanguageCopy();
  });

  els.galleryBtn.addEventListener('click', () => openGallery('gallery'));
  els.openMosaicBtn.addEventListener('click', () => openGallery('mosaic'));
  els.closeGalleryBtn.addEventListener('click', closeGallery);
  els.galleryBackdrop.addEventListener('click', closeGallery);
  els.tabGallery.addEventListener('click', () => { drawerTab = 'gallery'; syncDrawerTabs(); renderDrawerContent(); });
  els.tabMosaic.addEventListener('click', () => { drawerTab = 'mosaic'; syncDrawerTabs(); renderDrawerContent(); });

  els.aiBtn.addEventListener('click', openAiModal);
  els.closeAiBtn.addEventListener('click', closeAiModal);
  els.aiBackdrop.addEventListener('click', (e) => { if (e.target === els.aiBackdrop) closeAiModal(); });
  els.providerSelect.addEventListener('change', syncAiModalFields);
  els.saveAiBtn.addEventListener('click', saveAiSettings);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeExhibition();
      closeGallery();
      closeAiModal();
    } else if (!els.exhibitionOverlay.hidden) {
      if (e.key === 'ArrowLeft') { exhibitionIndex--; renderExhibitionSlide(); }
      if (e.key === 'ArrowRight') { exhibitionIndex++; renderExhibitionSlide(); }
    }
  });

  window.addEventListener('resize', () => {
    renderHorizonTimeline();
    paintCurrentCanvas({ instant: true });
  });

  // Boot Studio Híbrido
  applyTheme(theme);
  applyLanguageCopy();
  renderPorcelainPalette([], 0);
  updateGalleryBadge();
  renderHorizonTimeline();
  paintCurrentCanvas({ instant: true });
})();
