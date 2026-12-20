/**
 * LogicQuest Main Application Bootstrap & Playback Controller (MVP).
 * Coordinates SPA views, pure-JS engine playback, LocalStorage, keyboard map, and audio.
 */

import { WORLDS } from './data/worlds.js';
import { simulate } from './engine/simulator.js';
import { evaluateStars, mergeBestProgress } from './engine/validator.js';
import {
  loadSave,
  persistSave,
  persistSaveDebounced,
  clearAllSaveData,
  exportSaveJson,
  importSaveJson
} from './state/storage.js';
import { h, clear, announce, showToast } from './ui/dom.js';
import { icon } from './ui/icons.js';
import { setMuted, sfx } from './ui/audio.js';
import { createGridView } from './ui/gridView.js';
import { createBlockEditor } from './ui/blockEditor.js';
import { createCodePanel } from './ui/codePanel.js';
import {
  renderTopBar,
  renderWelcomeView,
  renderWorldMapView,
  renderMissionSelectView,
  renderSettingsView
} from './ui/views.js';
import {
  showMissionIntroModal,
  showHintsModal,
  showVictoryModal,
  showConfirmModal
} from './ui/modals.js';

const appRoot = document.getElementById('app');

let { save, recoveredFromCorruption } = loadSave();
let world1Missions = [];
let currentView = 'welcome';
let previousView = 'map';
let activeMissionId = null;
let mobileTab = 'blocks';

// Active play-screen cleanup handles
let activeCleanup = null;

function applyThemeAndPrefs() {
  document.documentElement.dataset.theme = save.settings.theme === 'light' ? 'light' : 'dark';
  document.documentElement.dataset.reducedMotion = save.settings.reducedMotion ? 'true' : 'false';
  setMuted(save.settings.muted);
}

function teardownCurrentView() {
  if (typeof activeCleanup === 'function') {
    activeCleanup();
    activeCleanup = null;
  }
}

function navigate(view, opts = {}) {
  teardownCurrentView();
  if (view === 'settings' && currentView !== 'settings') {
    previousView = currentView;
  }
  currentView = view;
  if (opts.missionId) activeMissionId = opts.missionId;

  clear(appRoot);

  if (view === 'welcome') {
    appRoot.appendChild(
      renderWelcomeView({
        save,
        onStart: ({ name, avatar }) => {
          sfx.click();
          save.profile.name = name;
          save.profile.avatar = avatar;
          persistSave(save);
          navigate('map');
        }
      })
    );
    return;
  }

  if (view === 'map') {
    appRoot.appendChild(
      renderWorldMapView({
        worlds: WORLDS,
        world1Missions,
        save,
        onOpenWorld: () => {
          sfx.click();
          navigate('missions');
        },
        onToggleMute: toggleMuteAndRerender,
        onOpenSettings: () => navigate('settings')
      })
    );
    return;
  }

  if (view === 'missions') {
    appRoot.appendChild(
      renderMissionSelectView({
        world: WORLDS[0],
        missions: world1Missions,
        save,
        onBackMap: () => {
          sfx.click();
          navigate('map');
        },
        onPlayMission: (id) => {
          sfx.click();
          navigate('play', { missionId: id });
        },
        onToggleMute: toggleMuteAndRerender,
        onOpenSettings: () => navigate('settings')
      })
    );
    return;
  }

  if (view === 'settings') {
    appRoot.appendChild(
      renderSettingsView({
        save,
        onBack: () => {
          sfx.click();
          navigate(previousView === 'play' && activeMissionId ? 'play' : previousView || 'map');
        },
        onUpdateSetting: (key, value) => {
          save.settings[key] = value;
          persistSave(save);
          applyThemeAndPrefs();
          sfx.click();
          navigate('settings');
        },
        onExportSave: () => {
          const blob = new Blob([exportSaveJson(save)], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `logicquest-save-${new Date().toISOString().slice(0, 10)}.json`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          URL.revokeObjectURL(url);
          showToast('Progress exported as JSON backup!');
        },
        onImportSave: (text) => {
          const res = importSaveJson(text);
          if (!res.ok) {
            showToast(res.error, 'error');
            return;
          }
          save = res.save;
          applyThemeAndPrefs();
          showToast('Progress imported successfully!');
          navigate('settings');
        },
        onRequestReset: () => {
          showConfirmModal({
            title: 'Reset All Progress?',
            message: 'This clears your Explorer name, completed missions, stars, XP, Knowledge Crystals, and saved drafts. Consider exporting a JSON backup first.',
            confirmLabel: 'Reset Everything',
            onConfirm: () => {
              save = clearAllSaveData();
              applyThemeAndPrefs();
              showToast('Progress reset.');
              navigate('welcome');
            }
          });
        },
        onToggleMute: toggleMuteAndRerender,
        onOpenSettings: () => {}
      })
    );
    return;
  }

  if (view === 'play') {
    const mission = world1Missions.find((m) => m.id === activeMissionId) || world1Missions[0];
    if (!mission) {
      navigate('map');
      return;
    }
    mountPlayView(mission);
  }
}

function toggleMuteAndRerender() {
  save.settings.muted = !save.settings.muted;
  persistSave(save);
  applyThemeAndPrefs();
  if (!save.settings.muted) sfx.click();
  if (currentView !== 'play') {
    navigate(currentView);
  } else {
    const btn = document.querySelector('[data-mute-btn="true"]');
    if (btn) {
      clear(btn);
      btn.appendChild(icon(save.settings.muted ? 'sound_off' : 'sound_on', 'icon'));
      btn.setAttribute('aria-label', save.settings.muted ? 'Unmute sound effects' : 'Mute sound effects');
    }
  }
}

function mountPlayView(mission) {
  const missionIndex = world1Missions.findIndex((m) => m.id === mission.id);
  const nextMission = missionIndex >= 0 && missionIndex < world1Missions.length - 1 ? world1Missions[missionIndex + 1] : null;
  const hasIo = mission.allowedBlocks.includes('read_input') || mission.allowedBlocks.includes('say');

  let playbackTimer = null;
  let simResult = null;
  let frameIndex = -1;
  let isPlaying = false;
  let isStepping = false;
  let sessionHintTier = save.hintTiers[mission.id] || 0;

  const initialAst = save.drafts[mission.id] || (Array.isArray(mission.initialProgram) ? mission.initialProgram : []);

  const gridView = createGridView(mission, {
    avatar: save.profile.avatar,
    fast: save.settings.speed === '2x'
  });

  const codePanel = createCodePanel({
    showBoilerplate: Boolean(mission.cppBridge?.showBoilerplateByDefault)
  });

  const blockEditor = createBlockEditor({
    mission,
    initialAst,
    onChange: (nextAst) => {
      save.drafts[mission.id] = nextAst;
      persistSaveDebounced(save);
      codePanel.update(nextAst);
      if (simResult || frameIndex >= 0) resetPlayback();
    },
    onSfx: (name) => {
      if (sfx[name]) sfx[name]();
    }
  });

  codePanel.update(blockEditor.getAst());

  // Feedback banner & optional I/O console
  const feedbackEl = h('div', { className: 'feedback-banner info', role: 'status' }, icon('byte', 'icon-sm'), h('span', { text: 'Arrange commands and press Run or Step!' }));
  const inputValEl = h('span', { className: 'io-value', text: hasIo ? `"${(mission.inputQueue || []).join(', ')}"` : '' });
  const runeValEl = h('span', { className: 'io-value', text: '(empty)' });
  const outValEl = h('span', { className: 'io-value', text: '(none)' });
  const ioConsoleEl = hasIo
    ? h(
        'div',
        { className: 'io-console', 'aria-label': 'Input and Output Console' },
        h('div', { className: 'io-console-group' }, h('span', { className: 'io-label', text: 'cin:' }), inputValEl),
        h('div', { className: 'io-console-group' }, h('span', { className: 'io-label', text: 'rune:' }), runeValEl),
        h('div', { className: 'io-console-group' }, h('span', { className: 'io-label', text: 'cout:' }), outValEl)
      )
    : null;

  function setFeedback(kind, message) {
    feedbackEl.className = `feedback-banner ${kind}`;
    clear(feedbackEl);
    feedbackEl.append(icon(kind === 'success' ? 'check' : kind === 'error' ? 'hint' : 'byte', 'icon-sm'), h('span', { text: message }));
    announce(message);
  }

  function updateIoDisplay(snapshot) {
    if (!hasIo) return;
    runeValEl.textContent = snapshot?.rune !== null && snapshot?.rune !== undefined ? `"${snapshot.rune}"` : '(empty)';
    outValEl.textContent = snapshot?.outputs?.length ? snapshot.outputs.map((v) => `"${v}"`).join(', ') : '(none)';
  }

  // Playback buttons
  const runBtn = h('button', { type: 'button', className: 'btn btn-primary', onClick: () => toggleRunPause() }, icon('play', 'icon-sm'), 'Run');
  const stepBtn = h('button', { type: 'button', className: 'btn', onClick: () => stepOnce() }, icon('step', 'icon-sm'), 'Step');
  const resetBtn = h('button', { type: 'button', className: 'btn', onClick: () => resetPlayback() }, icon('reset', 'icon-sm'), 'Reset');
  const speedBtn = h(
    'button',
    {
      type: 'button',
      className: 'btn btn-sm',
      title: 'Toggle animation speed',
      onClick: () => {
        save.settings.speed = save.settings.speed === '1x' ? '2x' : '1x';
        persistSave(save);
        gridView.setSpeed(save.settings.speed === '2x');
        speedBtn.textContent = save.settings.speed;
        sfx.click();
      }
    },
    save.settings.speed
  );

  function updateRunButton() {
    clear(runBtn);
    if (isPlaying) {
      runBtn.append(icon('pause', 'icon-sm'), 'Pause');
    } else {
      runBtn.append(icon('play', 'icon-sm'), simResult && frameIndex >= 0 && frameIndex < simResult.trace.length - 1 ? 'Resume' : 'Run');
    }
  }

  function clearTimer() {
    if (playbackTimer) {
      window.clearTimeout(playbackTimer);
      playbackTimer = null;
    }
  }

  function resetPlayback() {
    clearTimer();
    isPlaying = false;
    isStepping = false;
    simResult = null;
    frameIndex = -1;
    blockEditor.setDisabled(false);
    blockEditor.setHighlight(null, null);
    codePanel.setHighlight(null, null);
    gridView.reset();
    updateIoDisplay(null);
    updateRunButton();
    setFeedback('info', 'Ready! Press Run or Step to test your logic.');
  }

  function ensureSimulation() {
    if (simResult) return simResult;
    const ast = blockEditor.getAst();
    simResult = simulate(mission, ast);
    frameIndex = -1;

    if (simResult.trace.length === 0) {
      setFeedback('error', simResult.message);
      sfx.bump();
      if (simResult.failedBlockId) {
        blockEditor.setHighlight(null, simResult.failedBlockId);
        codePanel.setHighlight(null, simResult.failedBlockId);
      }
      const res = simResult;
      simResult = null;
      return res;
    }
    return simResult;
  }

  function playFrameSfx(event) {
    if (event === 'COLLECT_CRYSTAL' || event === 'COLLECT_KEY') sfx.collect();
    else if (event === 'DOOR_OPENED') sfx.door();
    else if (event === 'READ_INPUT' || event === 'OUTPUT_SENT') sfx.io();
    else if (event === 'MOVE_OK' || event === 'COLLECT_EMPTY') sfx.step();
    else sfx.bump();
  }

  function finishSimulation() {
    clearTimer();
    isPlaying = false;
    blockEditor.setDisabled(false);
    updateRunButton();

    const res = simResult;
    if (!res) return;

    if (res.passed) {
      sfx.victory();
      gridView.renderState(res.finalState, { mode: 'victory' });
      blockEditor.setHighlight(null, null);
      codePanel.setHighlight(null, null);
      setFeedback('success', res.message);

      const currentAst = blockEditor.getAst();
      const stars = evaluateStars({
        passed: true,
        maxHintTierUsed: sessionHintTier,
        blockCount: res.stats.blockCount,
        parBlocks: mission.parBlocks
      });
      const merged = mergeBestProgress(
        save.missions[mission.id],
        stars,
        mission.rewards,
        res.stats.blockCount
      );
      save.missions[mission.id] = merged.record;
      save.stats.xp += merged.xpDelta;
      save.stats.crystals += merged.crystalsDelta;
      // Clear active draft once completed? Keep it so Replay shows their solution!
      persistSave(save);
      refreshHeaderStats();

      const delay = save.settings.reducedMotion ? 120 : 580;
      playbackTimer = window.setTimeout(() => {
        showVictoryModal({
          mission,
          ast: currentAst,
          stars,
          xpDelta: merged.xpDelta,
          crystalsDelta: merged.crystalsDelta,
          blockCount: res.stats.blockCount,
          hasNext: Boolean(nextMission),
          onReplay: () => resetPlayback(),
          onNext: () => {
            if (nextMission) navigate('play', { missionId: nextMission.id });
          },
          onMap: () => navigate('missions')
        });
      }, delay);
    } else {
      const lastFrame = res.trace[res.trace.length - 1];
      gridView.renderState(res.finalState, { mode: 'error', errorTarget: lastFrame?.target || null });
      blockEditor.setHighlight(null, res.failedBlockId);
      codePanel.setHighlight(null, res.failedBlockId);
      setFeedback('error', res.message);
    }
  }

  function advanceFrame() {
    if (!simResult) return false;
    frameIndex += 1;
    if (frameIndex >= simResult.trace.length) {
      finishSimulation();
      return false;
    }

    const frame = simResult.trace[frameIndex];
    const isErrFrame =
      ['COLLISION_WALL', 'OUT_OF_BOUNDS', 'DOOR_LOCKED', 'NO_DOOR_NEARBY', 'KEY_REQUIRED', 'NO_INPUT_LEFT', 'RUNE_EMPTY', 'INFINITE_LOOP_DETECTED'].includes(frame.event);

    gridView.renderState(frame.state, {
      mode: isErrFrame ? 'error' : 'running',
      errorTarget: frame.target || null
    });
    updateIoDisplay(frame.state);
    blockEditor.setHighlight(isErrFrame ? null : frame.blockId, isErrFrame ? frame.blockId : null);
    codePanel.setHighlight(isErrFrame ? null : frame.blockId, isErrFrame ? frame.blockId : null);
    setFeedback(isErrFrame ? 'error' : 'info', frame.message);
    playFrameSfx(frame.event);

    if (frameIndex === simResult.trace.length - 1 && isErrFrame) {
      finishSimulation();
      return false;
    }
    return true;
  }

  function scheduleNextTick() {
    if (!isPlaying) return;
    const ms = save.settings.speed === '2x' ? 190 : 380;
    playbackTimer = window.setTimeout(() => {
      if (!isPlaying) return;
      const keepGoing = advanceFrame();
      if (keepGoing) {
        if (frameIndex >= simResult.trace.length - 1) {
          playbackTimer = window.setTimeout(finishSimulation, ms);
        } else {
          scheduleNextTick();
        }
      }
    }, ms);
  }

  function toggleRunPause() {
    if (isPlaying) {
      isPlaying = false;
      clearTimer();
      blockEditor.setDisabled(false);
      updateRunButton();
      setFeedback('info', 'Paused. Press Resume or Step to continue.');
      return;
    }

    // If finished previously, start fresh
    if (simResult && frameIndex >= simResult.trace.length - 1) {
      simResult = null;
      frameIndex = -1;
      gridView.reset();
      updateIoDisplay(null);
    }

    const res = ensureSimulation();
    if (!res || res.trace.length === 0) return;

    isPlaying = true;
    isStepping = false;
    blockEditor.setDisabled(true);
    updateRunButton();

    const ok = advanceFrame();
    if (ok) {
      if (frameIndex >= simResult.trace.length - 1) {
        const ms = save.settings.speed === '2x' ? 190 : 380;
        playbackTimer = window.setTimeout(finishSimulation, ms);
      } else {
        scheduleNextTick();
      }
    }
  }

  function stepOnce() {
    if (isPlaying) {
      isPlaying = false;
      clearTimer();
      updateRunButton();
    }

    if (simResult && frameIndex >= simResult.trace.length - 1) {
      resetPlayback();
      return;
    }

    const res = ensureSimulation();
    if (!res || res.trace.length === 0) return;

    isStepping = true;
    blockEditor.setDisabled(true);
    const ok = advanceFrame();
    if (ok && frameIndex >= simResult.trace.length - 1) {
      finishSimulation();
    }
  }

  // Header & mobile info panel
  const xpPill = h('span', { className: 'stat-pill cyan', text: `${save.stats.xp} XP` });
  const crysPill = h('span', { className: 'stat-pill gold' }, icon('crystal', 'icon-sm', { fill: '#fbbf24', stroke: '#fef3c7' }), String(save.stats.crystals));

  function refreshHeaderStats() {
    xpPill.textContent = `${save.stats.xp} XP`;
    clear(crysPill);
    crysPill.append(icon('crystal', 'icon-sm', { fill: '#fbbf24', stroke: '#fef3c7' }), String(save.stats.crystals));
  }

  const muteBtn = h(
    'button',
    {
      type: 'button',
      className: 'btn btn-ghost btn-icon',
      dataset: { muteBtn: 'true' },
      'aria-label': save.settings.muted ? 'Unmute sound effects' : 'Mute sound effects',
      onClick: toggleMuteAndRerender
    },
    icon(save.settings.muted ? 'sound_off' : 'sound_on', 'icon')
  );

  const openHints = () => {
    sfx.click();
    showHintsModal(mission, sessionHintTier, () => {
      sessionHintTier = Math.min(mission.hints.length, sessionHintTier + 1);
      save.hintTiers[mission.id] = Math.max(save.hintTiers[mission.id] || 0, sessionHintTier);
      persistSave(save);
      return sessionHintTier;
    });
  };

  const playHeader = h(
    'header',
    { className: 'top-bar' },
    h(
      'div',
      { className: 'top-bar-left' },
      h('button', { type: 'button', className: 'btn btn-ghost btn-icon', 'aria-label': 'Back to missions', onClick: () => navigate('missions') }, icon('back', 'icon')),
      h(
        'div',
        { className: 'play-header-title' },
        h('strong', { text: `${mission.order}. ${mission.title}` }),
        h('span', { text: `World ${mission.world} • Village of Instructions` })
      )
    ),
    h(
      'div',
      { className: 'top-bar-right' },
      xpPill,
      crysPill,
      h('button', { type: 'button', className: 'btn btn-sm', onClick: openHints }, icon('hint', 'icon-sm'), 'Hints'),
      muteBtn,
      h('button', { type: 'button', className: 'btn btn-ghost btn-icon', 'aria-label': 'Settings', onClick: () => navigate('settings') }, icon('settings', 'icon'))
    )
  );

  const objectiveStrip = h(
    'div',
    { className: 'objective-strip' },
    h(
      'div',
      { className: 'objective-list' },
      mission.objectives.map((o) => h('span', { className: 'objective-item' }, icon('check', 'icon-sm'), o))
    ),
    h('button', { type: 'button', className: 'par-badge', title: 'View mission briefing', onClick: () => showMissionIntroModal(mission) }, `Par ≤ ${mission.parBlocks}`)
  );

  const playbackBar = h(
    'div',
    { className: 'playback-bar', role: 'toolbar', 'aria-label': 'Playback controls' },
    runBtn,
    stepBtn,
    resetBtn,
    speedBtn
  );

  const stagePane = h(
    'div',
    { className: 'stage-pane' },
    objectiveStrip,
    gridView.root,
    ioConsoleEl,
    feedbackEl,
    playbackBar
  );

  // Mobile info section
  const mobileInfoSection = h(
    'section',
    { className: 'mobile-info-section', 'aria-label': 'Mission details' },
    h('div', { className: 'byte-bubble' }, h('div', { className: 'byte-avatar' }, icon('byte', 'icon-lg')), h('p', { style: { margin: 0 }, text: mission.story })),
    h('div', null,
      h('strong', { text: 'Objectives' }),
      h('ul', { style: { margin: '4px 0 0', paddingLeft: '18px', color: 'var(--text-secondary)' } }, mission.objectives.map((o) => h('li', { text: o })))
    ),
    h('div', null, h('strong', { text: 'Learning Goal' }), h('p', { style: { margin: '4px 0 0', color: 'var(--text-secondary)' }, text: mission.learningObjective })),
    h('button', { type: 'button', className: 'btn btn-primary', onClick: openHints }, icon('hint', 'icon-sm'), 'Open Progressive Hints')
  );

  const workbenchPane = h(
    'aside',
    { className: 'workbench-pane', dataset: { mobileTab } },
    blockEditor.root,
    codePanel.root,
    mobileInfoSection
  );

  const tabBtns = [];
  const mobileTabs = h('div', { className: 'mobile-tabs', role: 'tablist', 'aria-label': 'Workbench tabs' });
  [
    { id: 'blocks', label: 'Blocks' },
    { id: 'cpp', label: 'C++ Code' },
    { id: 'info', label: 'Goal / Hints' }
  ].forEach((tab) => {
    const b = h(
      'button',
      {
        type: 'button',
        className: `mobile-tab${mobileTab === tab.id ? ' active' : ''}`,
        role: 'tab',
        'aria-selected': mobileTab === tab.id ? 'true' : 'false',
        onClick: () => {
          mobileTab = tab.id;
          workbenchPane.dataset.mobileTab = mobileTab;
          for (const entry of tabBtns) {
            const active = entry.id === mobileTab;
            entry.btn.classList.toggle('active', active);
            entry.btn.setAttribute('aria-selected', active ? 'true' : 'false');
          }
        }
      },
      tab.label
    );
    tabBtns.push({ id: tab.id, btn: b });
    mobileTabs.appendChild(b);
  });

  const playShell = h(
    'div',
    { className: 'play-shell' },
    playHeader,
    h('main', { className: 'play-main' }, stagePane, mobileTabs, workbenchPane)
  );

  appRoot.appendChild(playShell);

  // Global keyboard shortcuts (disabled inside text inputs & open modals)
  const onKeyDown = (e) => {
    const modalOpen = document.getElementById('modal-root')?.classList.contains('open');
    const tag = document.activeElement?.tagName;
    if (modalOpen || tag === 'INPUT' || tag === 'TEXTAREA') return;

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
      e.preventDefault();
      blockEditor.undo();
    } else if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) {
      e.preventDefault();
      blockEditor.redo();
    } else if (e.key.toLowerCase() === 'r' && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      resetPlayback();
    } else if (e.key.toLowerCase() === 's' && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      stepOnce();
    }
  };
  document.addEventListener('keydown', onKeyDown);

  // Show intro briefing automatically on first uncompleted entry
  if (!save.missions[mission.id]?.completed && (!save.drafts[mission.id] || save.drafts[mission.id].length === 0)) {
    window.setTimeout(() => showMissionIntroModal(mission), 80);
  }

  activeCleanup = () => {
    clearTimer();
    document.removeEventListener('keydown', onKeyDown);
    gridView.destroy();
  };
}

async function init() {
  applyThemeAndPrefs();

  try {
    const resp = await fetch('./js/data/missions/world1.json');
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const pack = await resp.json();
    world1Missions = Array.isArray(pack.missions) ? pack.missions : [];
  } catch (err) {
    clear(appRoot);
    appRoot.appendChild(
      h(
        'main',
        { className: 'welcome-view' },
        h(
          'div',
          { className: 'welcome-card' },
          h('h1', { className: 'welcome-title', text: 'LogicQuest' }),
          h('p', {
            className: 'welcome-tagline',
            text: 'Could not load mission data. If you opened index.html directly via file://, start a tiny local server (e.g., python -m http.server) or use Live Server.'
          }),
          h('p', { style: { fontSize: '0.82rem', color: 'var(--text-muted)' }, text: `Details: ${err.message}` })
        )
      )
    );
    return;
  }

  if (recoveredFromCorruption) {
    showToast('Previous save data was corrupted and safely reset (backup stored).', 'error', 4200);
  }

  navigate(save.profile.name ? 'map' : 'welcome');
}

init();
