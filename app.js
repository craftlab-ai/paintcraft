/**
 * Diário de Pintura Emocional — Application Controller
 * Handles bilingual UI (PT-BR / EN), dictation via Web Speech API,
 * animated watercolor rendering, persistent visual journal gallery,
 * PNG archival export, and optional LLM provider settings.
 */

(function () {
  'use strict';

  const STORAGE_ENTRIES = 'emotion_journal_entries_v1';
  const STORAGE_AI = 'emotion_journal_ai_v1';
  const STORAGE_LANG = 'emotion_journal_lang_v1';

  const COPY = {
    pt: {
      pageTitle: 'Como foi o seu dia? — Diário de Pintura Emocional',
      morning: 'Bom dia.',
      afternoon: 'Boa tarde.',
      evening: 'Boa noite.',
      question: 'Como foi o seu dia?',
      subtitle: 'Desabafe à vontade — as partes boas e as bagunçadas. Vou ouvir o que você sentiu e pintar para você.',
      textareaPlaceholder: 'Escreva livremente sobre o seu dia, ou clique no microfone para falar...',
      paintBtn: 'Pintar meu dia',
      paintingBtn: 'Ouvindo e pintando…',
      exampleBtn: 'ou experimentar um dia de exemplo',
      placeholderCanvas: 'Sua pintura aparecerá aqui',
      paintingLive: 'pintando…',
      heardHeading: 'O QUE EU OUVI',
      keepBtn: 'Guardar este dia',
      keptBtn: 'Dia guardado ✓',
      downloadBtn: 'baixar pintura',
      replayBtn: 'ver pintar de novo',
      anotherBtn: 'escrever outro dia',
      gallerySub: 'DIÁRIO VISUAL',
      galleryTitle: 'Meus dias guardados',
      galleryEmpty: 'Nenhum dia guardado ainda.\nQuando uma pintura traduzir bem o seu momento, clique em "Guardar este dia" para montar sua parede de memórias.',
      deleteDay: 'remover',
      dictating: 'Ouvindo… clique para parar',
      micUnsupported: 'Ditado por voz não suportado neste navegador.',
      aiModalSub: 'MOTOR EMOCIONAL',
      aiModalTitle: 'Como o diário escuta você',
      aiModalDesc: 'Por padrão, tudo funciona instantaneamente no seu navegador sem precisar de chave. Se quiser, conecte sua própria chave de IA para leitura ainda mais profunda das entrelinhas.',
      providerLabel: 'Provedor',
      apiKeyLabel: 'Chave de API',
      modelLabel: 'Modelo (opcional)',
      privacyHint: 'Sua chave fica salva apenas no navegador (localStorage) e só é enviada diretamente à API escolhida.',
      saveAiBtn: 'Salvar preferência',
      fallbackPrefix: 'Usando o motor local (API indisponível: ',
      localEngineLabel: 'Leitura local',
      speechLang: 'pt-BR',
      dateLocale: 'pt-BR'
    },
    en: {
      pageTitle: 'How was your day? — Emotion-Painting Journal',
      morning: 'Good morning.',
      afternoon: 'Good afternoon.',
      evening: 'Good evening.',
      question: 'How was your day?',
      subtitle: 'Ramble about it, the good parts and the messy parts. I\'ll listen for what you felt and paint it for you.',
      textareaPlaceholder: 'Write freely about your day, or tap the mic to dictate...',
      paintBtn: 'Paint my day',
      paintingBtn: 'Listening & painting…',
      exampleBtn: 'or try an example day',
      placeholderCanvas: 'Your painting will appear here',
      paintingLive: 'painting…',
      heardHeading: 'WHAT I HEARD',
      keepBtn: 'Keep this day',
      keptBtn: 'Day kept ✓',
      downloadBtn: 'download it',
      replayBtn: 'watch it paint again',
      anotherBtn: 'write another day',
      gallerySub: 'VISUAL JOURNAL',
      galleryTitle: 'Kept days',
      galleryEmpty: 'No days kept yet.\nWhen a painting captures how you felt, click "Keep this day" to build your visual journal.',
      deleteDay: 'remove',
      dictating: 'Listening… click to stop',
      micUnsupported: 'Voice dictation is not supported in this browser.',
      aiModalSub: 'EMOTION ENGINE',
      aiModalTitle: 'How the journal listens',
      aiModalDesc: 'By default, analysis runs instantly right inside your browser with zero setup. Optionally connect your own AI key for live LLM nuance detection.',
      providerLabel: 'Provider',
      apiKeyLabel: 'API Key',
      modelLabel: 'Model (optional)',
      privacyHint: 'Your key stays strictly in your browser\'s localStorage and is only sent directly to your chosen provider.',
      saveAiBtn: 'Save preference',
      fallbackPrefix: 'Used local engine (API unavailable: ',
      localEngineLabel: 'Local reading',
      speechLang: 'en-US',
      dateLocale: 'en-US'
    }
  };

  // DOM references
  const els = {
    ambientWash: document.getElementById('ambientWash'),
    langToggle: document.getElementById('langToggle'),
    aiBtn: document.getElementById('aiBtn'),
    aiDot: document.getElementById('aiDot'),
    galleryBtn: document.getElementById('galleryBtn'),
    galleryBadge: document.getElementById('galleryBadge'),

    writeView: document.getElementById('writeView'),
    resultView: document.getElementById('resultView'),

    dateDisplay: document.getElementById('dateDisplay'),
    greetingLine: document.getElementById('greetingLine'),
    promptQuestion: document.getElementById('promptQuestion'),
    subtitleCopy: document.getElementById('subtitleCopy'),
    entryInput: document.getElementById('entryInput'),
    micBtn: document.getElementById('micBtn'),
    dictationStatus: document.getElementById('dictationStatus'),
    paintBtn: document.getElementById('paintBtn'),
    paintBtnLabel: document.getElementById('paintBtnLabel'),
    exampleBtn: document.getElementById('exampleBtn'),
    placeholderCopy: document.getElementById('placeholderCopy'),

    paintingCanvas: document.getElementById('paintingCanvas'),
    paintingVeil: document.getElementById('paintingVeil'),
    paintingTitle: document.getElementById('paintingTitle'),
    engineTag: document.getElementById('engineTag'),
    paintingDesc: document.getElementById('paintingDesc'),
    heardHeading: document.getElementById('heardHeading'),
    emotionList: document.getElementById('emotionList'),
    keepBtn: document.getElementById('keepBtn'),
    downloadBtn: document.getElementById('downloadBtn'),
    replayBtn: document.getElementById('replayBtn'),
    anotherBtn: document.getElementById('anotherBtn'),
    resultNotice: document.getElementById('resultNotice'),

    galleryBackdrop: document.getElementById('galleryBackdrop'),
    galleryDrawer: document.getElementById('galleryDrawer'),
    gallerySubLabel: document.getElementById('gallerySubLabel'),
    galleryTitle: document.getElementById('galleryTitle'),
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

  // App state
  let lang = localStorage.getItem(STORAGE_LANG) || 'pt';
  let exampleIdx = 0;
  let currentEntry = null; // { id, text, dateLabel, createdAt, analysis }
  let savedEntries = loadEntries();
  let aiConfig = loadAiConfig();
  let painter = window.WatercolorEngine.createPainter(els.paintingCanvas);
  let recognition = null;
  let isRecording = false;
  let isAnalyzing = false;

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
    } catch (e) {
      console.warn('Storage quota exceeded, trimming older thumbnails.');
      if (savedEntries.length > 1) {
        savedEntries = savedEntries.slice(0, 24);
        localStorage.setItem(STORAGE_ENTRIES, JSON.stringify(savedEntries));
      }
    }
    updateGalleryBadge();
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
    const n = parseInt(clean.length === 3
      ? clean.split('').map(c => c + c).join('')
      : clean, 16);
    const r = (n >> 16) & 255;
    const g = (n >> 8) & 255;
    const b = n & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function formatToday(locale) {
    const now = new Date();
    const formatted = now.toLocaleDateString(locale, {
      weekday: 'long',
      month: 'long',
      day: 'numeric'
    });
    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  }

  function getGreeting(c) {
    const h = new Date().getHours();
    if (h < 12) return c.morning;
    if (h < 18) return c.afternoon;
    return c.evening;
  }

  function applyLanguageCopy() {
    const c = COPY[lang] || COPY.pt;
    document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR';
    document.title = c.pageTitle;
    els.langToggle.textContent = lang.toUpperCase();

    els.dateDisplay.textContent = formatToday(c.dateLocale);
    els.greetingLine.textContent = getGreeting(c);
    els.promptQuestion.textContent = c.question;
    els.subtitleCopy.textContent = c.subtitle;
    els.entryInput.placeholder = c.textareaPlaceholder;
    els.paintBtnLabel.textContent = isAnalyzing ? c.paintingBtn : c.paintBtn;
    els.exampleBtn.textContent = c.exampleBtn;
    els.placeholderCopy.textContent = c.placeholderCanvas;

    els.heardHeading.textContent = c.heardHeading;
    els.downloadBtn.textContent = c.downloadBtn;
    els.replayBtn.textContent = c.replayBtn;
    els.anotherBtn.textContent = c.anotherBtn;

    els.gallerySubLabel.textContent = c.gallerySub;
    els.galleryTitle.textContent = c.galleryTitle;

    els.aiModalSub.textContent = c.aiModalSub;
    els.aiModalTitle.textContent = c.aiModalTitle;
    els.aiModalDesc.textContent = c.aiModalDesc;
    els.providerLabel.textContent = c.providerLabel;
    els.apiKeyLabel.textContent = c.apiKeyLabel;
    els.modelLabel.textContent = c.modelLabel;
    els.privacyHint.textContent = c.privacyHint;
    els.saveAiBtn.textContent = c.saveAiBtn;

    updateKeepButtonState();
    updateAiIndicator();
    renderGalleryList();
  }

  function updateAmbientWash(emotions) {
    if (!emotions || !emotions.length) {
      els.ambientWash.classList.remove('is-visible');
      return;
    }
    const primary = emotions[0].color;
    const secondary = (emotions[1] || emotions[0]).color;
    document.documentElement.style.setProperty('--wash-a', hexToRgba(primary, 0.22));
    document.documentElement.style.setProperty('--wash-b', hexToRgba(secondary, 0.16));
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
    const kept = isCurrentEntrySaved();
    els.keepBtn.textContent = kept ? c.keptBtn : c.keepBtn;
    els.keepBtn.classList.toggle('is-kept', kept);
  }

  function showWriteView() {
    painter.stop();
    els.resultView.hidden = true;
    els.writeView.hidden = false;
    els.writeView.classList.remove('view-enter');
    void els.writeView.offsetWidth;
    els.writeView.classList.add('view-enter');
    els.ambientWash.classList.remove('is-visible');
    els.entryInput.focus();
  }

  function renderResultView(entry, instant) {
    const c = COPY[lang] || COPY.pt;
    currentEntry = entry;
    const analysis = entry.analysis;

    els.writeView.hidden = true;
    els.resultView.hidden = false;
    els.resultView.classList.remove('view-enter');
    void els.resultView.offsetWidth;
    els.resultView.classList.add('view-enter');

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

    // Build nuanced emotion rows with hand-painted watercolor blotch swatches
    els.emotionList.innerHTML = '';
    (analysis.emotions || []).forEach((emo, idx) => {
      const li = document.createElement('li');
      li.className = 'emotion-item';
      li.style.animationDelay = `${140 + idx * 120}ms`;

      const swatch = document.createElement('canvas');
      swatch.className = 'emotion-swatch';
      swatch.setAttribute('aria-hidden', 'true');
      window.WatercolorEngine.renderSwatch(
        swatch,
        emo.color,
        emo.undertone,
        (analysis.seed || 99) + idx * 71
      );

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
      els.emotionList.appendChild(li);
    });

    updateAmbientWash(analysis.emotions);
    updateKeepButtonState();

    // Start live animated watercolor canvas after layout settles
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const renderInstant = Boolean(instant || reduced);

    els.paintingVeil.textContent = c.paintingLive;
    els.paintingVeil.hidden = renderInstant;

    requestAnimationFrame(() => {
      painter.paint(analysis, {
        instant: renderInstant,
        onComplete: () => {
          els.paintingVeil.hidden = true;
        }
      });
    });
  }

  async function handlePaintClick() {
    const text = els.entryInput.value.trim();
    if (!text || isAnalyzing) {
      els.entryInput.focus();
      return;
    }

    stopDictation();
    const c = COPY[lang] || COPY.pt;
    isAnalyzing = true;
    els.paintBtn.disabled = true;
    els.paintBtnLabel.textContent = c.paintingBtn;

    try {
      const analysis = await window.EmotionEngine.analyze(text, lang, aiConfig);
      const entry = {
        id: 'day_' + Date.now() + '_' + Math.floor(Math.random() * 9999),
        text,
        dateLabel: formatToday(c.dateLocale),
        createdAt: new Date().toISOString(),
        analysis
      };
      renderResultView(entry, false);
    } finally {
      isAnalyzing = false;
      els.paintBtn.disabled = false;
      els.paintBtnLabel.textContent = c.paintBtn;
    }
  }

  function handleExampleClick() {
    const list = window.EmotionEngine.EXAMPLE_DAYS[lang] || window.EmotionEngine.EXAMPLE_DAYS.pt;
    const sample = list[exampleIdx % list.length];
    exampleIdx++;
    els.entryInput.value = sample;
    els.entryInput.focus();
  }

  function handleKeepDay() {
    if (!currentEntry || isCurrentEntrySaved()) return;
    // Generate compact archival thumbnail for the gallery wall
    const thumb = window.WatercolorEngine.renderStaticDataURL(currentEntry.analysis, 440, 275, false);
    const record = {
      ...currentEntry,
      thumb
    };
    savedEntries.unshift(record);
    persistEntries();
    updateKeepButtonState();
    renderGalleryList();
  }

  function handleDownload() {
    if (!currentEntry) return;
    const payload = {
      ...currentEntry.analysis,
      dateLabel: currentEntry.dateLabel
    };
    const dataUrl = window.WatercolorEngine.renderStaticDataURL(payload, 1600, 1280, true);
    const link = document.createElement('a');
    const slug = (currentEntry.analysis.title || 'pintura-do-dia')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    link.download = `${slug || 'meu-dia'}.png`;
    link.href = dataUrl;
    link.click();
  }

  function handleReplay() {
    if (!currentEntry) return;
    const c = COPY[lang] || COPY.pt;
    els.paintingVeil.textContent = c.paintingLive;
    els.paintingVeil.hidden = false;
    painter.paint(currentEntry.analysis, {
      instant: false,
      onComplete: () => {
        els.paintingVeil.hidden = true;
      }
    });
  }

  function handleWriteAnother() {
    els.entryInput.value = '';
    currentEntry = null;
    showWriteView();
  }

  /* ---- Voice Dictation (Web Speech API) ---- */
  function stopDictation() {
    if (recognition && isRecording) {
      try { recognition.stop(); } catch {}
    }
    isRecording = false;
    els.micBtn.classList.remove('is-recording');
    els.dictationStatus.textContent = '';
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
      setTimeout(() => { els.dictationStatus.textContent = ''; }, 3600);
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
      els.dictationStatus.textContent = c.dictating;
    };

    recognition.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const piece = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += piece + ' ';
        } else {
          interim += piece;
        }
      }
      const prefix = baseText ? baseText + ' ' : '';
      els.entryInput.value = (prefix + finalTranscript + interim).trim();
    };

    recognition.onerror = () => stopDictation();
    recognition.onend = () => stopDictation();
    recognition.start();
  }

  /* ---- Visual Journal Gallery Drawer ---- */
  function openGallery() {
    renderGalleryList();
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

  function renderGalleryList() {
    const c = COPY[lang] || COPY.pt;
    els.galleryBody.innerHTML = '';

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
      img.src = entry.thumb || window.WatercolorEngine.renderStaticDataURL(entry.analysis, 440, 275, false);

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
        renderGalleryList();
        updateKeepButtonState();
      });

      top.appendChild(title);
      top.appendChild(delBtn);

      const date = document.createElement('p');
      date.className = 'gallery-card-date';
      date.textContent = entry.dateLabel || '';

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
        renderResultView(entry, false);
      });

      els.galleryBody.appendChild(card);
    });
  }

  /* ---- Optional AI Provider Modal ---- */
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
  els.paintBtn.addEventListener('click', handlePaintClick);
  els.exampleBtn.addEventListener('click', handleExampleClick);
  els.micBtn.addEventListener('click', toggleDictation);
  els.keepBtn.addEventListener('click', handleKeepDay);
  els.downloadBtn.addEventListener('click', handleDownload);
  els.replayBtn.addEventListener('click', handleReplay);
  els.anotherBtn.addEventListener('click', handleWriteAnother);

  // Ctrl+Enter or Cmd+Enter shortcut to paint directly from notebook
  els.entryInput.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handlePaintClick();
    }
  });

  els.langToggle.addEventListener('click', () => {
    lang = lang === 'pt' ? 'en' : 'pt';
    localStorage.setItem(STORAGE_LANG, lang);
    applyLanguageCopy();
  });

  els.galleryBtn.addEventListener('click', openGallery);
  els.closeGalleryBtn.addEventListener('click', closeGallery);
  els.galleryBackdrop.addEventListener('click', closeGallery);

  els.aiBtn.addEventListener('click', openAiModal);
  els.closeAiBtn.addEventListener('click', closeAiModal);
  els.aiBackdrop.addEventListener('click', (e) => {
    if (e.target === els.aiBackdrop) closeAiModal();
  });
  els.providerSelect.addEventListener('change', syncAiModalFields);
  els.saveAiBtn.addEventListener('click', saveAiSettings);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeGallery();
      closeAiModal();
    }
  });

  // Boot
  applyLanguageCopy();
  updateGalleryBadge();
})();
