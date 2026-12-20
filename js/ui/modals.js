/**
 * Accessible Modal & Drawer Manager (Mission Intro, 3-Tier Hints, Victory, Confirm Reset).
 * Supports Escape-to-close and clean focus restoration.
 */

import { h, clear } from './dom.js';
import { icon } from './icons.js';
import { transpileToCpp } from '../engine/cppGen.js';

let lastFocused = null;
let onEscapeClose = null;

function ensureEscListener() {
  if (ensureEscListener.bound) return;
  ensureEscListener.bound = true;
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && onEscapeClose) {
      e.preventDefault();
      closeModal();
    }
  });
}

export function openModal(cardEl, { onClose } = {}) {
  ensureEscListener();
  const root = document.getElementById('modal-root');
  if (!root) return;
  if (!root.classList.contains('open')) {
    lastFocused = document.activeElement;
  }
  onEscapeClose = onClose || null;
  clear(root);
  root.appendChild(cardEl);
  root.classList.add('open');
  root.setAttribute('aria-hidden', 'false');

  const firstBtn = cardEl.querySelector('button, input');
  if (firstBtn && typeof firstBtn.focus === 'function') {
    firstBtn.focus();
  }
}

export function closeModal() {
  const root = document.getElementById('modal-root');
  if (!root) return;
  root.classList.remove('open');
  root.setAttribute('aria-hidden', 'true');
  clear(root);
  const cb = onEscapeClose;
  onEscapeClose = null;
  if (typeof cb === 'function') cb();
  if (lastFocused && typeof lastFocused.focus === 'function') {
    lastFocused.focus();
    lastFocused = null;
  }
}

export function showMissionIntroModal(mission) {
  const card = h(
    'div',
    { className: 'modal-card', role: 'dialog', 'aria-modal': 'true', 'aria-label': `${mission.title} briefing` },
    h(
      'div',
      { className: 'modal-header' },
      h('div', null, h('div', { className: 'mission-num', text: `World ${mission.world} • Mission ${mission.order}` }), h('h2', { text: mission.title })),
      h('span', { className: 'par-badge', text: `Par: ${mission.parBlocks} blocks` })
    ),
    h(
      'div',
      { className: 'byte-bubble' },
      h('div', { className: 'byte-avatar' }, icon('byte', 'icon-lg')),
      h('div', null, h('strong', { text: 'Byte says:' }), h('p', { style: { margin: '4px 0 0' }, text: mission.story }))
    ),
    h(
      'div',
      null,
      h('strong', { style: { display: 'block', marginBottom: '6px', fontSize: '0.88rem' }, text: 'Objectives' }),
      h(
        'ul',
        { style: { margin: 0, paddingLeft: '20px', color: 'var(--text-secondary)' } },
        mission.objectives.map((o) => h('li', { text: o }))
      )
    ),
    h(
      'div',
      { className: 'chip-row' },
      mission.concepts.map((c) => h('span', { className: 'tag-chip', text: `#${c}` }))
    ),
    h(
      'div',
      { className: 'modal-actions' },
      h('button', { type: 'button', className: 'btn btn-primary', onClick: () => closeModal() }, icon('play', 'icon-sm'), "Let's Solve!")
    )
  );
  openModal(card);
}

export function showHintsModal(mission, currentTier, onRevealNext) {
  const render = (tier) => {
    const labels = ['Hint 1 — Direction Nudge', 'Hint 2 — Concept Pointer', 'Hint 3 — Step Guidance (uses Independent star)'];
    const list = h('div', { className: 'hint-list' });

    for (let i = 0; i < tier && i < mission.hints.length; i++) {
      list.appendChild(
        h('div', { className: 'hint-card' }, h('strong', { text: labels[i] || `Hint ${i + 1}` }), h('span', { text: mission.hints[i] }))
      );
    }

    if (tier === 0) {
      list.appendChild(
        h('div', { className: 'hint-card' }, 'Need a nudge? Reveal one hint at a time so you can keep solving independently.')
      );
    }

    const canReveal = tier < mission.hints.length;
    const nextIsTier3 = tier + 1 >= 3;

    const card = h(
      'div',
      { className: 'modal-card', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Hints' },
      h(
        'div',
        { className: 'modal-header' },
        h('h2', { text: `Hints (${tier}/${mission.hints.length})` }),
        h('button', { type: 'button', className: 'btn btn-ghost btn-icon', 'aria-label': 'Close hints', onClick: () => closeModal() }, '×')
      ),
      list,
      h(
        'div',
        { className: 'modal-actions' },
        canReveal
          ? h(
              'button',
              {
                type: 'button',
                className: nextIsTier3 ? 'btn btn-gold' : 'btn btn-primary',
                onClick: () => {
                  const next = onRevealNext();
                  render(next);
                }
              },
              icon('hint', 'icon-sm'),
              nextIsTier3 ? 'Reveal Hint 3' : `Reveal Hint ${tier + 1}`
            )
          : null,
        h('button', { type: 'button', className: 'btn', onClick: () => closeModal() }, 'Back to Puzzle')
      )
    );
    openModal(card);
  };

  render(currentTier);
}

export function showVictoryModal({ mission, ast, stars, xpDelta, crystalsDelta, blockCount, hasNext, onReplay, onNext, onMap }) {
  const cpp = transpileToCpp(ast, { showBoilerplate: true });
  const starItem = (earned, label) =>
    h(
      'div',
      { className: `victory-star-item${earned ? ' earned' : ''}` },
      icon('star', 'icon-lg', { filled: earned }),
      h('span', { text: label })
    );

  const card = h(
    'div',
    { className: 'modal-card', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Mission Complete' },
    h(
      'div',
      { style: { textAlign: 'center' } },
      h('div', { className: 'mission-num', text: mission.type === 'boss' ? 'World 1 Shard Restored!' : 'Mission Complete!' }),
      h('h2', { style: { margin: '4px 0 0', fontFamily: 'var(--font-display)' }, text: mission.title })
    ),
    h(
      'div',
      { className: 'victory-stars' },
      starItem(stars.solved, 'Solved'),
      starItem(stars.independent, 'No Final Hint'),
      starItem(stars.efficient, `Par ≤ ${mission.parBlocks}`)
    ),
    h(
      'div',
      { className: 'reward-row' },
      h('span', { className: 'stat-pill cyan', text: xpDelta > 0 ? `+${xpDelta} XP` : 'XP already claimed' }),
      h('span', { className: 'stat-pill gold', text: crystalsDelta > 0 ? `+${crystalsDelta} Crystals` : 'Crystals already claimed' }),
      h('span', { className: 'stat-pill', text: `${blockCount} blocks used` })
    ),
    h(
      'div',
      { className: 'byte-bubble' },
      h('div', { className: 'byte-avatar' }, icon('byte', 'icon-lg')),
      h(
        'div',
        null,
        h('strong', { text: 'C++ Concept Unlocked' }),
        h('p', { style: { margin: '4px 0 0', fontSize: '0.88rem' }, text: mission.cppBridge.intro }),
        h('p', { style: { margin: '6px 0 0', fontSize: '0.84rem', color: 'var(--text-muted)' }, text: mission.cppBridge.highlightConcept })
      )
    ),
    h('pre', { className: 'modal-code-box', text: cpp.code }),
    h(
      'div',
      { className: 'modal-actions' },
      h('button', { type: 'button', className: 'btn', onClick: () => { closeModal(); onMap(); } }, 'Missions'),
      h('button', { type: 'button', className: 'btn', onClick: () => { closeModal(); onReplay(); } }, 'Replay'),
      hasNext
        ? h('button', { type: 'button', className: 'btn btn-primary', onClick: () => { closeModal(); onNext(); } }, 'Next Mission →')
        : h('button', { type: 'button', className: 'btn btn-gold', onClick: () => { closeModal(); onMap(); } }, 'World Map')
    )
  );
  openModal(card);
}

export function showConfirmModal({ title, message, confirmLabel = 'Confirm', onConfirm }) {
  const card = h(
    'div',
    { className: 'modal-card', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
    h('div', { className: 'modal-header' }, h('h2', { text: title })),
    h('p', { style: { margin: 0, color: 'var(--text-secondary)' }, text: message }),
    h(
      'div',
      { className: 'modal-actions' },
      h('button', { type: 'button', className: 'btn', onClick: () => closeModal() }, 'Cancel'),
      h(
        'button',
        {
          type: 'button',
          className: 'btn btn-danger',
          onClick: () => {
            closeModal();
            onConfirm();
          }
        },
        confirmLabel
      )
    )
  );
  openModal(card);
}
