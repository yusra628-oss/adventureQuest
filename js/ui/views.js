/**
 * Secondary SPA Views: Welcome, World Selection Map, Mission Selection, Settings.
 * Uses safe DOM builders exclusively (zero unsafe innerHTML).
 */

import { h } from './dom.js';
import { icon, AVATAR_PRESETS } from './icons.js';

export function renderTopBar({ save, onGoMap, onToggleMute, onOpenSettings, leftExtra = null }) {
  return h(
    'header',
    { className: 'top-bar' },
    h(
      'div',
      { className: 'top-bar-left' },
      leftExtra ||
        h(
          'button',
          { type: 'button', className: 'btn btn-ghost', 'aria-label': 'Go to World Map', onClick: onGoMap },
          h('span', { className: 'brand-mark' }, icon('crystal', 'brand-crystal'), 'LogicQuest')
        )
    ),
    h(
      'div',
      { className: 'top-bar-right' },
      save.profile.name
        ? h('span', { className: 'stat-pill', title: `Explorer: ${save.profile.name}` }, icon('explorer', 'icon-sm', { avatar: save.profile.avatar }), save.profile.name)
        : null,
      h('span', { className: 'stat-pill cyan', 'aria-label': `${save.stats.xp} XP` }, `${save.stats.xp} XP`),
      h('span', { className: 'stat-pill gold', 'aria-label': `${save.stats.crystals} Knowledge Crystals` }, icon('crystal', 'icon-sm', { fill: '#fbbf24', stroke: '#fef3c7' }), String(save.stats.crystals)),
      h(
        'button',
        {
          type: 'button',
          className: 'btn btn-ghost btn-icon',
          'aria-label': save.settings.muted ? 'Unmute sound effects' : 'Mute sound effects',
          title: save.settings.muted ? 'Sound Off' : 'Sound On',
          onClick: onToggleMute
        },
        icon(save.settings.muted ? 'sound_off' : 'sound_on', 'icon')
      ),
      h(
        'button',
        {
          type: 'button',
          className: 'btn btn-ghost btn-icon',
          'aria-label': 'Open Settings',
          title: 'Settings',
          onClick: onOpenSettings
        },
        icon('settings', 'icon')
      )
    )
  );
}

export function renderWelcomeView({ save, onStart }) {
  let chosenAvatar = save.profile.avatar || 'cyan';
  const nameInput = h('input', {
    type: 'text',
    id: 'explorer-name',
    className: 'text-input',
    maxlength: '24',
    placeholder: 'e.g., Aria or Sam',
    value: save.profile.name || '',
    autocomplete: 'off'
  });

  const avatarButtons = [];
  const avatarRow = h('div', { className: 'avatar-row', role: 'radiogroup', 'aria-label': 'Choose explorer cloak' });

  for (const preset of AVATAR_PRESETS) {
    const btn = h(
      'button',
      {
        type: 'button',
        className: `avatar-option${preset.id === chosenAvatar ? ' selected' : ''}`,
        role: 'radio',
        'aria-checked': preset.id === chosenAvatar ? 'true' : 'false',
        'aria-label': preset.label,
        title: preset.label,
        onClick: () => {
          chosenAvatar = preset.id;
          for (const entry of avatarButtons) {
            const active = entry.id === chosenAvatar;
            entry.btn.classList.toggle('selected', active);
            entry.btn.setAttribute('aria-checked', active ? 'true' : 'false');
          }
        }
      },
      icon('explorer', 'icon-lg', { avatar: preset.id })
    );
    avatarButtons.push({ id: preset.id, btn });
    avatarRow.appendChild(btn);
  }

  const submit = (e) => {
    if (e) e.preventDefault();
    const cleaned = nameInput.value.trim().slice(0, 24) || 'Explorer';
    onStart({ name: cleaned, avatar: chosenAvatar });
  };

  const form = h(
    'form',
    { className: 'welcome-form', onSubmit: submit },
    h('label', { className: 'field-label', for: 'explorer-name', text: 'Choose your Explorer Name' }),
    nameInput,
    h('span', { className: 'field-label', text: 'Pick Your Cloak Color' }),
    avatarRow,
    h(
      'div',
      { className: 'welcome-actions' },
      h(
        'button',
        { type: 'submit', className: 'btn btn-primary' },
        icon('play', 'icon-sm'),
        save.profile.name ? 'Continue Quest' : 'Start Quest'
      )
    )
  );

  return h(
    'main',
    { className: 'welcome-view' },
    h(
      'div',
      { className: 'welcome-card' },
      h('div', { className: 'welcome-hero-icon' }, icon('crystal', 'icon-lg')),
      h('h1', { className: 'welcome-title', text: 'LogicQuest' }),
      h('p', {
        className: 'welcome-tagline',
        text: 'Restore the shattered Logic Crystal! Solve visual adventure puzzles first, then discover the real C++ code behind every move.'
      }),
      h(
        'div',
        { className: 'welcome-pillars' },
        h('div', { className: 'pillar-chip' }, icon('byte', 'icon'), 'Visual Logic First'),
        h('div', { className: 'pillar-chip' }, icon('code', 'icon'), 'Synced C++ Mirror'),
        h('div', { className: 'pillar-chip' }, icon('star', 'icon', { filled: true }), 'Zero-Penalty Play')
      ),
      form
    )
  );
}

export function renderWorldMapView({ worlds, world1Missions, save, onOpenWorld, onToggleMute, onOpenSettings }) {
  const completedW1 = world1Missions.filter((m) => save.missions[m.id]?.completed).length;
  const pctW1 = world1Missions.length ? Math.round((completedW1 / world1Missions.length) * 100) : 0;

  const cards = worlds.map((w) => {
    const isUnlocked = w.unlockedByDefault;
    const isW1 = w.id === 1;
    const restored = isW1 && completedW1 === world1Missions.length;

    return h(
      'article',
      { className: `world-card${isUnlocked ? ' unlocked' : ' locked'}` },
      h(
        'div',
        { className: 'world-card-header' },
        h('span', { className: `world-badge${isUnlocked ? ' live' : ''}`, text: isUnlocked ? (restored ? 'Shard Restored!' : 'Playable') : `Coming in ${w.phase}` }),
        isUnlocked ? icon('crystal', 'icon', { fill: restored ? '#facc15' : w.accent }) : icon('lock', 'icon')
      ),
      h('h2', { text: `World ${w.id}: ${w.name}` }),
      h('p', { text: w.tagline }),
      h(
        'div',
        { className: 'chip-row' },
        w.concepts.map((c) => h('span', { className: 'tag-chip', text: c }))
      ),
      h('p', { style: { fontSize: '0.82rem', color: 'var(--text-muted)' }, text: `C++: ${w.cppFocus}` }),
      isW1
        ? h(
            'div',
            { style: { display: 'flex', flexDirection: 'column', gap: '6px', marginTop: 'auto' } },
            h('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--text-secondary)' } },
              h('span', { text: `${completedW1} / ${world1Missions.length} missions` }),
              h('span', { text: `${pctW1}%` })
            ),
            h('div', { className: 'progress-track' }, h('div', { className: 'progress-fill', style: { width: `${pctW1}%` } })),
            h('button', { type: 'button', className: 'btn btn-primary', style: { marginTop: '6px' }, onClick: () => onOpenWorld(w.id) },
              icon('play', 'icon-sm'),
              completedW1 === 0 ? 'Enter Village' : completedW1 === world1Missions.length ? 'Replay Village' : 'Continue Village'
            )
          )
        : h(
            'button',
            { type: 'button', className: 'btn', disabled: true, style: { marginTop: 'auto' } },
            icon('lock', 'icon-sm'),
            'Locked'
          )
    );
  });

  return h(
    'div',
    { style: { display: 'flex', flexDirection: 'column', minHeight: '100dvh' } },
    renderTopBar({ save, onGoMap: () => {}, onToggleMute, onOpenSettings }),
    h(
      'main',
      { className: 'page-container' },
      h(
        'div',
        { className: 'page-hero' },
        h('div', null, h('h1', { text: 'The Realm of LogicLand' }), h('p', { text: 'Choose a world to repair the shattered Logic Crystal.' }))
      ),
      h('section', { className: 'worlds-grid', 'aria-label': 'Worlds' }, cards)
    )
  );
}

export function renderMissionSelectView({ world, missions, save, onBackMap, onPlayMission, onToggleMute, onOpenSettings }) {
  const isMissionUnlocked = (index) => {
    if (index === 0) return true;
    const prev = missions[index - 1];
    return Boolean(save.missions[prev.id]?.completed);
  };

  const cards = missions.map((m, idx) => {
    const unlocked = isMissionUnlocked(idx);
    const rec = save.missions[m.id];
    const earned = rec?.stars?.total || 0;

    return h(
      'button',
      {
        type: 'button',
        className: `mission-card${unlocked ? ' playable' : ' locked'}${rec?.completed ? ' completed' : ''}`,
        disabled: !unlocked,
        onClick: () => onPlayMission(m.id)
      },
      h(
        'div',
        { style: { display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' } },
        h('span', { className: 'mission-num', text: m.type === 'boss' ? `Mission ${m.order} • Boss` : `Mission ${m.order}` }),
        unlocked
          ? h(
              'span',
              { className: 'stars-row', 'aria-label': `${earned} of 3 stars earned` },
              [1, 2, 3].map((n) => icon('star', 'icon-sm ' + (n <= earned ? 'star-on' : 'star-off'), { filled: n <= earned }))
            )
          : icon('lock', 'icon-sm')
      ),
      h('h3', { text: m.title }),
      h('p', { style: { margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }, text: m.learningObjective }),
      h(
        'div',
        { className: 'chip-row', style: { marginTop: 'auto' } },
        h('span', { className: 'tag-chip', text: `Par: ${m.parBlocks}` }),
        rec?.bestBlocks ? h('span', { className: 'tag-chip', text: `Best: ${rec.bestBlocks}` }) : null,
        m.concepts.slice(0, 2).map((c) => h('span', { className: 'tag-chip', text: `#${c}` }))
      )
    );
  });

  return h(
    'div',
    { style: { display: 'flex', flexDirection: 'column', minHeight: '100dvh' } },
    renderTopBar({
      save,
      onGoMap: onBackMap,
      onToggleMute,
      onOpenSettings,
      leftExtra: h('button', { type: 'button', className: 'btn btn-ghost', onClick: onBackMap }, icon('back', 'icon-sm'), 'World Map')
    }),
    h(
      'main',
      { className: 'page-container' },
      h(
        'div',
        { className: 'page-hero' },
        h('div', null, h('h1', { text: `World ${world.id}: ${world.name}` }), h('p', { text: `C++ Focus: ${world.cppFocus}` }))
      ),
      h('section', { className: 'missions-grid', 'aria-label': 'Missions' }, cards)
    )
  );
}

export function renderSettingsView({
  save,
  onBack,
  onUpdateSetting,
  onExportSave,
  onImportSave,
  onRequestReset,
  onToggleMute,
  onOpenSettings
}) {
  const fileInput = h('input', {
    type: 'file',
    accept: '.json,application/json',
    style: { display: 'none' },
    onChange: (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => onImportSave(String(reader.result || ''));
      reader.readAsText(file);
      e.target.value = '';
    }
  });

  return h(
    'div',
    { style: { display: 'flex', flexDirection: 'column', minHeight: '100dvh' } },
    renderTopBar({
      save,
      onGoMap: onBack,
      onToggleMute,
      onOpenSettings,
      leftExtra: h('button', { type: 'button', className: 'btn btn-ghost', onClick: onBack }, icon('back', 'icon-sm'), 'Back')
    }),
    h(
      'main',
      { className: 'page-container', style: { maxWidth: '720px' } },
      h('div', { className: 'page-hero' }, h('div', null, h('h1', { text: 'Settings & Save Data' }), h('p', { text: 'Customize your learning workspace or back up your progress.' }))),
      h(
        'div',
        { className: 'settings-card' },
        h(
          'div',
          { className: 'setting-row' },
          h('div', { className: 'setting-copy' }, h('strong', { text: 'Sound Effects' }), h('span', { text: 'Synthesized clicks, crystal chimes, and victory fanfare.' })),
          h('button', { type: 'button', className: 'btn', onClick: () => onUpdateSetting('muted', !save.settings.muted) }, save.settings.muted ? 'Muted' : 'Sound On')
        ),
        h(
          'div',
          { className: 'setting-row' },
          h('div', { className: 'setting-copy' }, h('strong', { text: 'Execution Speed' }), h('span', { text: 'Choose default playback speed on Run.' })),
          h('button', { type: 'button', className: 'btn', onClick: () => onUpdateSetting('speed', save.settings.speed === '1x' ? '2x' : '1x') }, save.settings.speed)
        ),
        h(
          'div',
          { className: 'setting-row' },
          h('div', { className: 'setting-copy' }, h('strong', { text: 'Workbench Theme' }), h('span', { text: 'Switch between dark slate and bright light interface.' })),
          h('button', { type: 'button', className: 'btn', onClick: () => onUpdateSetting('theme', save.settings.theme === 'dark' ? 'light' : 'dark') }, save.settings.theme === 'dark' ? 'Dark' : 'Light')
        ),
        h(
          'div',
          { className: 'setting-row' },
          h('div', { className: 'setting-copy' }, h('strong', { text: 'Reduced Motion' }), h('span', { text: 'Disable floating, shaking, and hop animations.' })),
          h('button', { type: 'button', className: 'btn', onClick: () => onUpdateSetting('reducedMotion', !save.settings.reducedMotion) }, save.settings.reducedMotion ? 'On' : 'Off')
        ),
        h(
          'div',
          { className: 'setting-row' },
          h('div', { className: 'setting-copy' }, h('strong', { text: 'Backup & Restore (JSON)' }), h('span', { text: 'Save your progress offline before clearing browser data.' })),
          h(
            'div',
            { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } },
            h('button', { type: 'button', className: 'btn', onClick: onExportSave }, 'Export JSON'),
            h('button', { type: 'button', className: 'btn', onClick: () => fileInput.click() }, 'Import JSON'),
            fileInput
          )
        ),
        h(
          'div',
          { className: 'setting-row' },
          h('div', { className: 'setting-copy' }, h('strong', { text: 'Reset All Progress' }), h('span', { text: 'Clears nickname, stars, XP, crystals, and drafts.' })),
          h('button', { type: 'button', className: 'btn btn-danger', onClick: onRequestReset }, 'Reset Save')
        )
      )
    )
  );
}
