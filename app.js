(function () {
  'use strict';

  const L = window.EduGameLogic;
  if (!L) {
    throw new Error('EduGameLogic must be loaded before app.js');
  }

  const STORAGE_KEY = 'bitshift_save_v1';

  const ALL_PAIRS = [
    [2, 10],
    [10, 2],
    [2, 8],
    [8, 2],
    [2, 16],
    [16, 2],
    [10, 8],
    [8, 10],
    [10, 16],
    [16, 10],
    [8, 16],
    [16, 8],
  ];

  // ---------- Persistence ----------
  function defaultSave() {
    return {
      unlockedLevel: 1,
      campaign: {}, // { [levelId]: { passed: boolean, bestAccuracy: number } }
      practice: {
        totalSolved: 0,
      },
    };
  }

  function loadSave() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultSave();
      const parsed = JSON.parse(raw);
      return {
        unlockedLevel: Math.max(1, Number(parsed.unlockedLevel) || 1),
        campaign: parsed.campaign && typeof parsed.campaign === 'object' ? parsed.campaign : {},
        practice: {
          totalSolved: Number(parsed.practice && parsed.practice.totalSolved) || 0,
        },
      };
    } catch (_err) {
      return defaultSave();
    }
  }

  function persistSave() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.save));
    } catch (_err) {
      // Ignore storage quota or private mode failures
    }
  }

  // ---------- State ----------
  const state = {
    save: loadSave(),
    activeView: 'campaign',
    arcadeConfig: {
      presetId: 'beginner',
      customPairs: [],
    },
    run: null,
    labValue: 42,
  };

  // ---------- DOM Cache ----------
  const els = {
    navBtns: document.querySelectorAll('.nav-btn'),
    views: document.querySelectorAll('.view'),

    // Campaign / Lekce
    campaignGrid: document.getElementById('campaign-grid'),
    campaignUnlockedSummary: document.getElementById('campaign-unlocked-summary'),
    campaignProgressFill: document.getElementById('campaign-progress-fill'),

    // Arcade / Procvičování
    arcadeTotalSolved: document.getElementById('arcade-total-solved'),
    arcadePresets: document.getElementById('arcade-presets'),
    arcadePairChips: document.getElementById('arcade-pair-chips'),
    arcadeFilterReset: document.getElementById('arcade-filter-reset'),
    startArcadeBtn: document.getElementById('start-arcade-btn'),

    // Game Arena
    gameExitBtn: document.getElementById('game-exit-btn'),
    hudModeBadge: document.getElementById('hud-mode-badge'),
    hudTitle: document.getElementById('hud-title'),
    hudProgressBox: document.getElementById('hud-progress-box'),
    hudProgressLabel: document.getElementById('hud-progress-label'),
    hudProgressValue: document.getElementById('hud-progress-value'),
    hudCorrectValue: document.getElementById('hud-correct-value'),
    campaignTipBanner: document.getElementById('campaign-tip-banner'),
    campaignTipText: document.getElementById('campaign-tip-text'),
    fromBaseBadge: document.getElementById('from-base-badge'),
    toBaseBadge: document.getElementById('to-base-badge'),
    promptCaption: document.getElementById('prompt-caption'),
    promptValue: document.getElementById('prompt-value'),
    methodGuideTitle: document.getElementById('method-guide-title'),
    methodGuideSteps: document.getElementById('method-guide-steps'),
    answerForm: document.getElementById('answer-form'),
    answerInput: document.getElementById('answer-input'),
    hintBtn: document.getElementById('hint-btn'),
    submitBtn: document.getElementById('submit-btn'),
    inputError: document.getElementById('input-error'),
    keypad: document.getElementById('keypad'),
    hintBox: document.getElementById('hint-box'),
    hintTitle: document.getElementById('hint-title'),
    hintText: document.getElementById('hint-text'),
    hintDetail: document.getElementById('hint-detail'),
    feedbackBox: document.getElementById('feedback-box'),
    feedbackStatus: document.getElementById('feedback-status'),
    feedbackAnswerLine: document.getElementById('feedback-answer-line'),
    feedbackExplanation: document.getElementById('feedback-explanation'),
    nextQuestionBtn: document.getElementById('next-question-btn'),

    // Summary
    summaryTitle: document.getElementById('summary-title'),
    summarySubtitle: document.getElementById('summary-subtitle'),
    summaryCorrect: document.getElementById('summary-correct'),
    summaryAccuracy: document.getElementById('summary-accuracy'),
    summaryHints: document.getElementById('summary-hints'),
    summaryMistakesWrap: document.getElementById('summary-mistakes-wrap'),
    summaryMistakesList: document.getElementById('summary-mistakes-list'),
    summaryPrimaryBtn: document.getElementById('summary-primary-btn'),
    summaryRetryBtn: document.getElementById('summary-retry-btn'),
    summaryMenuBtn: document.getElementById('summary-menu-btn'),

    // Lab
    labMinusBtn: document.getElementById('lab-minus-btn'),
    labPlusBtn: document.getElementById('lab-plus-btn'),
    labRandomBtn: document.getElementById('lab-random-btn'),
    labZeroBtn: document.getElementById('lab-zero-btn'),
    labBitSwitches: document.getElementById('lab-bit-switches'),
    labActiveSum: document.getElementById('lab-active-sum'),
    labInputs: [
      document.getElementById('lab-input-2'),
      document.getElementById('lab-input-8'),
      document.getElementById('lab-input-10'),
      document.getElementById('lab-input-16'),
    ],
    labOctGroups: document.getElementById('lab-oct-groups'),
    labHexGroups: document.getElementById('lab-hex-groups'),
    refTableBody: document.getElementById('ref-table-body'),
  };

  // ---------- View Routing ----------
  function switchView(viewId) {
    state.activeView = viewId;
    els.views.forEach((v) => {
      v.classList.toggle('active', v.id === 'view-' + viewId);
    });
    const navTarget = viewId === 'game' || viewId === 'summary' ? (state.run && state.run.mode === 'arcade' ? 'arcade' : 'campaign') : viewId;
    els.navBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === navTarget);
    });

    if (viewId === 'campaign') renderCampaign();
    if (viewId === 'arcade') renderArcadeSetup();
    if (viewId === 'lab') renderLab();
  }

  // ---------- Campaign / Lekce View ----------
  function renderCampaign() {
    els.campaignGrid.textContent = '';
    let passedCount = 0;

    L.CAMPAIGN_LEVELS.forEach((lvl) => {
      const progress = state.save.campaign[lvl.id] || { passed: false, bestAccuracy: 0 };
      if (progress.passed) passedCount += 1;
      const isUnlocked = lvl.id <= state.save.unlockedLevel;

      const card = document.createElement('article');
      card.className = 'level-card' + (isUnlocked ? '' : ' locked');

      const top = document.createElement('div');
      top.className = 'level-top';
      const chapter = document.createElement('span');
      chapter.className = 'level-chapter';
      chapter.textContent = `${lvl.id}. ${lvl.chapter}`;
      const status = document.createElement('span');
      status.className = 'lesson-status' + (progress.passed ? ' done' : '');
      status.textContent = progress.passed ? '✓ Splněno' : isUnlocked ? 'Otevřeno' : 'Zamčeno';
      top.append(chapter, status);

      const body = document.createElement('div');
      const h3 = document.createElement('h3');
      h3.textContent = lvl.title;
      const sub = document.createElement('p');
      sub.className = 'level-subtitle';
      sub.textContent = lvl.subtitle;
      const desc = document.createElement('p');
      desc.className = 'level-desc';
      desc.textContent = lvl.description;
      body.append(h3, sub, desc);

      const footer = document.createElement('div');
      footer.className = 'level-footer';
      const best = document.createElement('span');
      best.className = 'level-best';
      best.textContent =
        progress.bestAccuracy > 0 ? `Úspěšnost: ${progress.bestAccuracy} %` : `${lvl.questionCount} úloh`;

      const actionBtn = document.createElement('button');
      actionBtn.type = 'button';
      actionBtn.className = isUnlocked ? 'btn btn-primary btn-sm' : 'btn btn-ghost btn-sm';
      actionBtn.disabled = !isUnlocked;
      actionBtn.textContent = isUnlocked ? (progress.passed ? 'Procvičit znovu' : 'Otevřít lekci') : '🔒 Zamčeno';
      if (isUnlocked) {
        actionBtn.addEventListener('click', () => startCampaignLevel(lvl.id));
      }

      footer.append(best, actionBtn);
      card.append(top, body, footer);
      els.campaignGrid.appendChild(card);
    });

    els.campaignUnlockedSummary.textContent = `Splněno: ${passedCount} / ${L.CAMPAIGN_LEVELS.length} lekcí`;
    els.campaignProgressFill.style.width = `${Math.round((passedCount / L.CAMPAIGN_LEVELS.length) * 100)}%`;
  }

  // ---------- Arcade / Procvičování Setup View ----------
  function renderArcadeSetup() {
    els.arcadeTotalSolved.textContent = `${state.save.practice.totalSolved} úloh`;

    els.arcadePresets.textContent = '';
    Object.values(L.ARCADE_PRESETS).forEach((preset) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset-btn' + (state.arcadeConfig.presetId === preset.id ? ' selected' : '');
      const head = document.createElement('div');
      head.className = 'preset-btn-head';
      const title = document.createElement('strong');
      title.textContent = preset.label;
      const range = document.createElement('span');
      range.className = 'preset-time';
      range.textContent = `${preset.minVal}–${preset.maxVal}`;
      head.append(title, range);

      const desc = document.createElement('p');
      desc.className = 'muted small';
      desc.textContent = preset.description;

      btn.append(head, desc);
      btn.addEventListener('click', () => {
        state.arcadeConfig.presetId = preset.id;
        renderArcadeSetup();
      });
      els.arcadePresets.appendChild(btn);
    });

    els.arcadePairChips.textContent = '';
    ALL_PAIRS.forEach(([fromBase, toBase]) => {
      const key = `${fromBase}-${toBase}`;
      const isSelected = state.arcadeConfig.customPairs.includes(key);
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'pair-chip' + (isSelected ? ' active' : '');
      chip.textContent = `${L.BASES[fromBase].code} → ${L.BASES[toBase].code}`;
      chip.addEventListener('click', () => {
        const idx = state.arcadeConfig.customPairs.indexOf(key);
        if (idx >= 0) {
          state.arcadeConfig.customPairs.splice(idx, 1);
        } else {
          state.arcadeConfig.customPairs.push(key);
        }
        renderArcadeSetup();
      });
      els.arcadePairChips.appendChild(chip);
    });
  }

  // ---------- Active Game Engine ----------
  function startCampaignLevel(levelId) {
    const level = L.CAMPAIGN_LEVELS.find((l) => l.id === levelId);
    if (!level) return;

    state.run = {
      mode: 'campaign',
      level,
      title: `${level.id}. ${level.title}`,
      config: {
        pairs: level.pairs,
        minVal: level.minVal,
        maxVal: level.maxVal,
      },
      totalQuestions: level.questionCount,
      answered: 0,
      correctCount: 0,
      hintsUsedTotal: 0,
      hintUsedThisQ: false,
      recentValues: [],
      mistakes: [],
      currentQuestion: null,
      awaitingNext: false,
    };

    switchView('game');
    loadNextQuestion();
  }

  function startArcadeRun() {
    const preset = L.ARCADE_PRESETS[state.arcadeConfig.presetId] || L.ARCADE_PRESETS.beginner;
    let pairs = preset.pairs;
    if (state.arcadeConfig.customPairs.length > 0) {
      pairs = state.arcadeConfig.customPairs.map((k) => k.split('-').map(Number));
    }

    state.run = {
      mode: 'arcade',
      preset,
      title: `Procvičování: ${preset.label}`,
      config: {
        pairs,
        minVal: preset.minVal,
        maxVal: preset.maxVal,
      },
      totalQuestions: null,
      answered: 0,
      correctCount: 0,
      hintsUsedTotal: 0,
      hintUsedThisQ: false,
      recentValues: [],
      mistakes: [],
      currentQuestion: null,
      awaitingNext: false,
    };

    switchView('game');
    loadNextQuestion();
  }

  function updateGameHUD() {
    const run = state.run;
    if (!run) return;

    els.hudModeBadge.textContent = run.mode === 'campaign' ? 'LEKCE' : 'PROCVIČOVÁNÍ';
    els.hudTitle.textContent = run.title;

    if (run.mode === 'campaign') {
      els.gameExitBtn.textContent = '← Zpět';
      els.hudProgressLabel.textContent = 'Úloha';
      const displayIdx = Math.min(run.answered + (run.awaitingNext ? 0 : 1), run.totalQuestions);
      els.hudProgressValue.textContent = `${displayIdx} / ${run.totalQuestions}`;
      els.campaignTipBanner.classList.remove('hidden');
      els.campaignTipText.textContent = run.level.tip;
    } else {
      els.gameExitBtn.textContent = run.answered > 0 ? 'Dokončit' : '← Zpět';
      els.hudProgressLabel.textContent = 'Vyřešeno';
      els.hudProgressValue.textContent = String(run.answered);
      els.campaignTipBanner.classList.add('hidden');
    }

    els.hudCorrectValue.textContent = String(run.correctCount);
  }

  function setBasePill(el, base) {
    const info = L.BASES[base];
    el.className = `base-pill base-${info.accent}`;
    el.textContent = `${info.code} (${info.base})`;
  }

  function renderKeypad(targetBase) {
    const digits = L.BASES[targetBase].digits.split('');
    els.keypad.textContent = '';
    digits.forEach((d) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'key-btn';
      btn.textContent = d;
      btn.addEventListener('click', () => {
        if (!state.run || state.run.awaitingNext) return;
        els.answerInput.value += d;
        els.answerInput.focus();
      });
      els.keypad.appendChild(btn);
    });

    const backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'key-btn key-action';
    backBtn.textContent = '⌫ Smazat';
    backBtn.addEventListener('click', () => {
      if (!state.run || state.run.awaitingNext) return;
      els.answerInput.value = els.answerInput.value.slice(0, -1);
      els.answerInput.focus();
    });

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'key-btn key-action';
    clearBtn.textContent = 'Vyčistit';
    clearBtn.addEventListener('click', () => {
      if (!state.run || state.run.awaitingNext) return;
      els.answerInput.value = '';
      els.answerInput.focus();
    });

    els.keypad.append(backBtn, clearBtn);
  }

  function loadNextQuestion() {
    const run = state.run;
    if (!run) return;

    if (run.mode === 'campaign' && run.answered >= run.totalQuestions) {
      finishRun();
      return;
    }

    const q = L.generateQuestion(run.config, run.recentValues);
    run.currentQuestion = q;
    run.recentValues.push(q.value);
    if (run.recentValues.length > 6) run.recentValues.shift();
    run.hintUsedThisQ = false;
    run.awaitingNext = false;

    updateGameHUD();
    setBasePill(els.fromBaseBadge, q.fromBase);
    setBasePill(els.toBaseBadge, q.toBase);

    const fromName = L.BASES[q.fromBase].genitiveName;
    const toName = L.BASES[q.toBase].genitiveName;
    els.promptCaption.textContent = `Převeď z ${fromName} (${q.fromBase}) do ${toName} (${q.toBase}) soustavy:`;
    els.promptValue.textContent = q.promptDisplay;

    const guide = L.buildMethodGuide(q.fromBase, q.toBase);
    els.methodGuideTitle.textContent = `Jak na to — ${guide.title}`;
    els.methodGuideSteps.textContent = '';
    guide.steps.forEach((stepText) => {
      const li = document.createElement('li');
      li.textContent = stepText;
      els.methodGuideSteps.appendChild(li);
    });

    els.answerInput.value = '';
    els.answerInput.disabled = false;
    els.answerInput.className = 'answer-input';
    els.answerInput.placeholder = `Znaky: ${L.BASES[q.toBase].digits}`;
    els.inputError.classList.add('hidden');
    els.hintBox.classList.add('hidden');
    els.feedbackBox.classList.add('hidden');
    els.hintBtn.disabled = false;
    els.submitBtn.disabled = false;

    renderKeypad(q.toBase);
    els.answerInput.focus();
  }

  function showHint() {
    const run = state.run;
    if (!run || !run.currentQuestion || run.awaitingNext) return;

    if (!run.hintUsedThisQ) {
      run.hintUsedThisQ = true;
      run.hintsUsedTotal += 1;
    }

    const q = run.currentQuestion;
    const hint = L.buildHint(q.value, q.fromBase, q.toBase);
    els.hintTitle.textContent = hint.title;
    els.hintText.textContent = hint.text;
    els.hintDetail.textContent = hint.detail;
    els.hintBox.classList.remove('hidden');
    els.answerInput.focus();
  }

  function renderExplanation(explanation) {
    els.feedbackExplanation.textContent = '';
    const ul = document.createElement('ul');
    explanation.steps.forEach((step) => {
      const li = document.createElement('li');
      li.textContent = step;
      ul.appendChild(li);
    });
    const formula = document.createElement('div');
    formula.className = 'feedback-formula';
    formula.textContent = explanation.formula;
    els.feedbackExplanation.append(ul, formula);
  }

  function submitAnswer(e) {
    if (e) e.preventDefault();
    const run = state.run;
    if (!run || !run.currentQuestion) return;

    if (run.awaitingNext) {
      loadNextQuestion();
      return;
    }

    const q = run.currentQuestion;
    const result = L.validateAnswer(els.answerInput.value, q.value, q.toBase);
    if (!result.validFormat) {
      els.inputError.textContent = result.error;
      els.inputError.classList.remove('hidden');
      els.answerInput.focus();
      return;
    }

    els.inputError.classList.add('hidden');
    run.awaitingNext = true;
    run.answered += 1;

    els.answerInput.disabled = true;
    els.hintBtn.disabled = true;
    els.submitBtn.disabled = true;

    const explanation = L.buildExplanation(q.value, q.fromBase, q.toBase);

    if (result.isCorrect) {
      run.correctCount += 1;

      els.answerInput.classList.add('is-correct');
      els.feedbackBox.className = 'feedback-box correct';
      els.feedbackStatus.textContent = 'Správně!';
      els.feedbackAnswerLine.textContent = `${q.promptRaw} (${L.BASES[q.fromBase].code}) = ${q.expectedRaw} (${L.BASES[q.toBase].code})`;
    } else {
      run.mistakes.push({
        fromCode: L.BASES[q.fromBase].code,
        toCode: L.BASES[q.toBase].code,
        prompt: q.promptRaw,
        given: result.normalized,
        expected: q.expectedRaw,
      });

      els.answerInput.classList.add('is-wrong');
      els.feedbackBox.className = 'feedback-box wrong';
      els.feedbackStatus.textContent = 'Ještě ne — podívej se na konkrétní postup níže:';
      els.feedbackAnswerLine.textContent = `Tvoje odpověď: ${result.normalized} | Správně: ${q.expectedRaw} (${L.BASES[q.toBase].code})`;
    }

    renderExplanation(explanation);
    els.feedbackBox.classList.remove('hidden');
    updateGameHUD();

    const isRunOver = run.mode === 'campaign' && run.answered >= run.totalQuestions;
    els.nextQuestionBtn.textContent = isRunOver ? 'Zobrazit přehled ↵' : 'Další úloha ↵';
    els.nextQuestionBtn.focus();
  }

  function finishRun() {
    const run = state.run;
    if (!run) return;

    const accuracy = run.answered > 0 ? Math.round((run.correctCount / run.answered) * 100) : 0;

    if (run.mode === 'campaign') {
      const passed = L.isLessonPassed(run.correctCount, run.totalQuestions);
      const prev = state.save.campaign[run.level.id] || { passed: false, bestAccuracy: 0 };
      state.save.campaign[run.level.id] = {
        passed: Boolean(prev.passed || passed),
        bestAccuracy: Math.max(prev.bestAccuracy || 0, accuracy),
      };
      if (passed && state.save.unlockedLevel < run.level.id + 1) {
        state.save.unlockedLevel = Math.min(L.CAMPAIGN_LEVELS.length, run.level.id + 1);
      }
      persistSave();

      if (passed) {
        els.summaryTitle.textContent = `Lekce „${run.level.title}“ zvládnuta!`;
        els.summarySubtitle.textContent = 'Skvělá práce, můžeš pokračovat na další lekci.';
      } else {
        els.summaryTitle.textContent = 'Lekce k zopakování';
        els.summarySubtitle.textContent = 'Pro odemčení další lekce zkus dosáhnout alespoň 60 % správných odpovědí.';
      }

      const nextLevel = L.CAMPAIGN_LEVELS.find((l) => l.id === run.level.id + 1);
      if (passed && nextLevel) {
        els.summaryPrimaryBtn.classList.remove('hidden');
        els.summaryPrimaryBtn.textContent = `Další lekce: ${nextLevel.title} ▶`;
        els.summaryPrimaryBtn.onclick = () => startCampaignLevel(nextLevel.id);
      } else {
        els.summaryPrimaryBtn.classList.add('hidden');
      }
      els.summaryRetryBtn.classList.remove('hidden');
      els.summaryRetryBtn.onclick = () => startCampaignLevel(run.level.id);
      els.summaryMenuBtn.onclick = () => switchView('campaign');
    } else {
      state.save.practice.totalSolved += run.answered;
      persistSave();

      els.summaryTitle.textContent = 'Procvičování dokončeno';
      els.summarySubtitle.textContent = `Vyřešeno celkem ${run.answered} úloh (${run.correctCount} správně).`;

      els.summaryPrimaryBtn.classList.remove('hidden');
      els.summaryPrimaryBtn.textContent = 'Procvičovat dál ▶';
      els.summaryPrimaryBtn.onclick = () => startArcadeRun();
      els.summaryRetryBtn.classList.add('hidden');
      els.summaryMenuBtn.onclick = () => switchView('arcade');
    }

    els.summaryCorrect.textContent = `${run.correctCount} / ${run.answered}`;
    els.summaryAccuracy.textContent = `${accuracy} %`;
    els.summaryHints.textContent = String(run.hintsUsedTotal);

    if (run.mistakes.length > 0) {
      els.summaryMistakesWrap.classList.remove('hidden');
      els.summaryMistakesList.textContent = '';
      run.mistakes.forEach((m) => {
        const li = document.createElement('li');
        li.textContent = `${m.prompt} (${m.fromCode} → ${m.toCode}): zadáno "${m.given}", správně "${m.expected}"`;
        els.summaryMistakesList.appendChild(li);
      });
    } else {
      els.summaryMistakesWrap.classList.add('hidden');
    }

    switchView('summary');
  }

  function handleGameExit() {
    const run = state.run;
    if (run && run.mode === 'arcade' && run.answered > 0) {
      finishRun();
      return;
    }
    switchView(run && run.mode === 'arcade' ? 'arcade' : 'campaign');
  }

  // ---------- Interactive Lab & Cheat Sheet ----------
  function renderLab(sourceBase) {
    const val = Math.max(0, Math.min(65535, state.labValue));
    state.labValue = val;

    // 8-bit switches
    els.labBitSwitches.textContent = '';
    const byteVal = val & 255;
    const activeWeights = [];

    for (let bitIdx = 7; bitIdx >= 0; bitIdx--) {
      const weight = 1 << bitIdx;
      const isOn = (val & weight) !== 0;
      if (isOn) activeWeights.push(weight);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bit-switch' + (isOn ? ' on' : '');
      const wSpan = document.createElement('span');
      wSpan.className = 'bit-weight';
      wSpan.textContent = String(weight);
      const vSpan = document.createElement('span');
      vSpan.className = 'bit-val';
      vSpan.textContent = isOn ? '1' : '0';
      btn.append(wSpan, vSpan);

      btn.addEventListener('click', () => {
        state.labValue = val ^ weight;
        renderLab();
      });
      els.labBitSwitches.appendChild(btn);
    }

    if (val > 255) {
      els.labActiveSum.textContent = `Hodnota ${val} přesahuje 8 bitů (registr ukazuje spodních 8 bitů = ${byteVal}).`;
    } else if (activeWeights.length > 0) {
      els.labActiveSum.textContent = `${activeWeights.join(' + ')} = ${val}`;
    } else {
      els.labActiveSum.textContent = '0 (všechny bity jsou vypnuté)';
    }

    // Base inputs
    els.labInputs.forEach((input) => {
      const base = Number(input.dataset.base);
      input.classList.remove('invalid');
      if (base === sourceBase) return;
      if (base === 2) {
        const raw = L.formatInBase(val, 2);
        input.value = val <= 255 ? raw.padStart(8, '0') : raw;
      } else {
        input.value = L.formatInBase(val, base);
      }
    });

    // Grouping visualizers
    const binStr = L.formatInBase(val, 2);
    renderGroupRow(els.labOctGroups, binStr, 3, 8, 'var(--oct)');
    renderGroupRow(els.labHexGroups, binStr, 4, 16, 'var(--hex)');
  }

  function renderGroupRow(container, binStr, groupSize, targetBase, colorCss) {
    container.textContent = '';
    const groups = L.groupBitsFromRight(binStr, groupSize);
    groups.forEach((g) => {
      const chip = document.createElement('div');
      chip.className = 'group-chip';

      const bitsEl = document.createElement('span');
      bitsEl.className = 'group-chip-bits';
      bitsEl.textContent = g;

      const arrowEl = document.createElement('span');
      arrowEl.className = 'group-chip-arrow';
      arrowEl.textContent = '↓';

      const digitEl = document.createElement('strong');
      digitEl.className = 'group-chip-digit';
      digitEl.style.color = colorCss;
      digitEl.textContent = parseInt(g, 2).toString(targetBase).toUpperCase();

      chip.append(bitsEl, arrowEl, digitEl);
      container.appendChild(chip);
    });
  }

  function populateReferenceTable() {
    els.refTableBody.textContent = '';
    for (let i = 0; i < 16; i++) {
      const tr = document.createElement('tr');
      const cells = [
        String(i),
        i.toString(2).padStart(4, '0'),
        i.toString(8),
        i.toString(16).toUpperCase(),
      ];
      cells.forEach((txt) => {
        const td = document.createElement('td');
        td.textContent = txt;
        tr.appendChild(td);
      });
      els.refTableBody.appendChild(tr);
    }
  }

  // ---------- Event Wiring ----------
  function initEvents() {
    els.navBtns.forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    els.arcadeFilterReset.addEventListener('click', () => {
      state.arcadeConfig.customPairs = [];
      renderArcadeSetup();
    });

    els.startArcadeBtn.addEventListener('click', startArcadeRun);
    els.gameExitBtn.addEventListener('click', handleGameExit);
    els.hintBtn.addEventListener('click', showHint);
    els.answerForm.addEventListener('submit', submitAnswer);
    els.nextQuestionBtn.addEventListener('click', () => {
      const run = state.run;
      if (!run) return;
      if (run.mode === 'campaign' && run.answered >= run.totalQuestions) {
        finishRun();
      } else {
        loadNextQuestion();
      }
    });

    // Global shortcut: H for hint when in game and not awaiting next
    document.addEventListener('keydown', (e) => {
      if (state.activeView !== 'game' || !state.run) return;
      if (e.key.toLowerCase() === 'h' && !state.run.awaitingNext) {
        // Avoid interfering if user actually needs 'H' (no base uses H, max is F)
        e.preventDefault();
        showHint();
      }
    });

    // Lab controls
    els.labMinusBtn.addEventListener('click', () => {
      state.labValue = Math.max(0, state.labValue - 1);
      renderLab();
    });
    els.labPlusBtn.addEventListener('click', () => {
      state.labValue = Math.min(65535, state.labValue + 1);
      renderLab();
    });
    els.labRandomBtn.addEventListener('click', () => {
      state.labValue = Math.floor(Math.random() * 256);
      renderLab();
    });
    els.labZeroBtn.addEventListener('click', () => {
      state.labValue = 0;
      renderLab();
    });

    els.labInputs.forEach((input) => {
      input.addEventListener('input', () => {
        const base = Number(input.dataset.base);
        const clean = L.normalizeInput(input.value);
        if (!clean) {
          state.labValue = 0;
          renderLab(base);
          return;
        }
        if (!L.BASES[base].regex.test(clean)) {
          input.classList.add('invalid');
          return;
        }
        const parsed = parseInt(clean, base);
        if (Number.isNaN(parsed) || parsed > 65535) {
          input.classList.add('invalid');
          return;
        }
        state.labValue = parsed;
        renderLab(base);
      });
    });
  }

  // ---------- Boot ----------
  populateReferenceTable();
  initEvents();
  renderCampaign();
  renderLab();
})();
