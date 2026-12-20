/**
 * Visual Block Palette & Program Workspace Editor.
 * Dual-mode: Tap-to-Add + Up/Down reorder buttons (primary, mobile-safe)
 * plus optional Pointer/HTML5 drag-and-drop reordering on desktop (DP-08).
 */

import { h, clear } from './dom.js';
import { icon } from './icons.js';
import { BLOCK_DEFS } from '../data/blocks.js';

let blockIdCounter = 1;
function makeBlockId() {
  return `blk_${Date.now().toString(36)}_${blockIdCounter++}`;
}

/**
 * Create the interactive block editor module.
 * @param {{
 *   mission: object,
 *   initialAst: Array<{ id: string, type: string }>,
 *   onChange: (ast: Array<{ id: string, type: string }>) => void,
 *   onSfx: (name: string) => void
 * }} opts
 */
export function createBlockEditor({ mission, initialAst, onChange, onSfx }) {
  let ast = Array.isArray(initialAst) ? initialAst.map((b) => ({ ...b })) : [];
  let undoStack = [];
  let redoStack = [];
  let activeBlockId = null;
  let errorBlockId = null;
  let disabled = false;
  let dragIndex = null;

  const root = h('section', { className: 'blocks-section', 'aria-label': 'Visual Command Blocks' });

  // Header + Palette
  const paletteArea = h('div', { className: 'palette-area', role: 'toolbar', 'aria-label': 'Command palette' });
  const paletteBtns = [];

  for (const type of mission.allowedBlocks) {
    const def = BLOCK_DEFS[type];
    if (!def) continue;
    const btn = h(
      'button',
      {
        type: 'button',
        className: 'palette-block',
        dataset: { category: def.category, blockType: type },
        title: `${def.description} (${def.cppPreview})`,
        'aria-label': `Add ${def.label} block`,
        onClick: () => addBlock(type)
      },
      icon(def.icon, 'icon-sm'),
      h('span', { text: def.label })
    );
    paletteBtns.push(btn);
    paletteArea.appendChild(btn);
  }

  // Workspace Toolbar
  const counterEl = h('span', { className: 'block-counter' });
  const undoBtn = h('button', {
    type: 'button',
    className: 'mini-btn',
    title: 'Undo (Ctrl+Z)',
    'aria-label': 'Undo last change',
    onClick: () => undo()
  }, icon('undo', 'icon-sm'));
  const redoBtn = h('button', {
    type: 'button',
    className: 'mini-btn',
    title: 'Redo (Ctrl+Y)',
    'aria-label': 'Redo change',
    onClick: () => redo()
  }, icon('redo', 'icon-sm'));
  const clearBtn = h('button', {
    type: 'button',
    className: 'mini-btn del',
    title: 'Clear all blocks',
    'aria-label': 'Clear all blocks',
    onClick: () => clearAll()
  }, icon('trash', 'icon-sm'));

  const toolbar = h(
    'div',
    { className: 'workspace-toolbar' },
    counterEl,
    h('div', { className: 'program-controls' }, undoBtn, redoBtn, clearBtn)
  );

  const listEl = h('div', {
    className: 'program-list',
    role: 'list',
    'aria-label': 'Your program sequence'
  });

  root.append(
    h('div', { className: 'section-header' }, h('span', { text: '1. Tap Blocks to Build Logic' }), h('span', { text: `Par: ${mission.parBlocks}` })),
    paletteArea,
    toolbar,
    listEl
  );

  function snapshot() {
    return ast.map((b) => ({ ...b }));
  }

  function pushUndo() {
    undoStack.push(snapshot());
    if (undoStack.length > 50) undoStack.shift();
    redoStack = [];
  }

  function emitChange() {
    onChange(snapshot());
    render();
  }

  function addBlock(type) {
    if (disabled) return;
    if (ast.length >= mission.maxBlocks) {
      onSfx('bump');
      return;
    }
    pushUndo();
    ast.push({ id: makeBlockId(), type });
    activeBlockId = null;
    errorBlockId = null;
    onSfx('click');
    emitChange();
    listEl.scrollTop = listEl.scrollHeight;
  }

  function moveBlock(index, delta) {
    if (disabled) return;
    const next = index + delta;
    if (next < 0 || next >= ast.length) return;
    pushUndo();
    const [item] = ast.splice(index, 1);
    ast.splice(next, 0, item);
    activeBlockId = null;
    errorBlockId = null;
    onSfx('click');
    emitChange();
  }

  function removeBlock(index) {
    if (disabled || index < 0 || index >= ast.length) return;
    pushUndo();
    ast.splice(index, 1);
    activeBlockId = null;
    errorBlockId = null;
    onSfx('click');
    emitChange();
  }

  function clearAll() {
    if (disabled || ast.length === 0) return;
    pushUndo();
    ast = [];
    activeBlockId = null;
    errorBlockId = null;
    onSfx('click');
    emitChange();
  }

  function undo() {
    if (disabled || undoStack.length === 0) return;
    redoStack.push(snapshot());
    ast = undoStack.pop();
    activeBlockId = null;
    errorBlockId = null;
    onSfx('click');
    emitChange();
  }

  function redo() {
    if (disabled || redoStack.length === 0) return;
    undoStack.push(snapshot());
    ast = redoStack.pop();
    activeBlockId = null;
    errorBlockId = null;
    onSfx('click');
    emitChange();
  }

  function render() {
    const count = ast.length;
    const max = mission.maxBlocks;
    counterEl.textContent = `Blocks: ${count} / ${max}`;
    counterEl.classList.toggle('over', count > max);
    counterEl.classList.toggle('par-met', count > 0 && count <= mission.parBlocks);

    const full = count >= max;
    for (const btn of paletteBtns) {
      btn.disabled = disabled || full;
    }
    undoBtn.disabled = disabled || undoStack.length === 0;
    redoBtn.disabled = disabled || redoStack.length === 0;
    clearBtn.disabled = disabled || count === 0;

    clear(listEl);

    if (count === 0) {
      listEl.appendChild(
        h('div', {
          className: 'program-empty',
          text: 'Your Rune Tablet is empty. Tap a command block above to build Byte’s path!'
        })
      );
      return;
    }

    ast.forEach((node, index) => {
      const def = BLOCK_DEFS[node.type];
      if (!def) return;

      const isActive = node.id === activeBlockId;
      const isError = node.id === errorBlockId;

      const item = h(
        'div',
        {
          className: `program-item${isActive ? ' active-step' : ''}${isError ? ' error-step' : ''}`,
          role: 'listitem',
          tabindex: '0',
          draggable: disabled ? 'false' : 'true',
          dataset: { category: def.category, blockId: node.id },
          'aria-current': isActive ? 'step' : undefined,
          onKeydown: (e) => {
            if (disabled) return;
            if (e.altKey && e.key === 'ArrowUp') {
              e.preventDefault();
              moveBlock(index, -1);
            } else if (e.altKey && e.key === 'ArrowDown') {
              e.preventDefault();
              moveBlock(index, 1);
            } else if (e.key === 'Delete' || e.key === 'Backspace') {
              e.preventDefault();
              removeBlock(index);
            }
          },
          onDragstart: () => {
            if (disabled) return;
            dragIndex = index;
            item.classList.add('dragging');
          },
          onDragend: () => {
            dragIndex = null;
            item.classList.remove('dragging');
          },
          onDragover: (e) => {
            if (disabled || dragIndex === null) return;
            e.preventDefault();
          },
          onDrop: (e) => {
            if (disabled || dragIndex === null || dragIndex === index) return;
            e.preventDefault();
            pushUndo();
            const [moved] = ast.splice(dragIndex, 1);
            ast.splice(index, 0, moved);
            dragIndex = null;
            activeBlockId = null;
            errorBlockId = null;
            onSfx('click');
            emitChange();
          }
        },
        h('span', { className: 'step-index', text: String(index + 1) }),
        h('span', { className: 'program-label' }, icon(def.icon, 'icon-sm'), def.label),
        h('span', { className: 'program-cpp-hint', text: def.cppPreview }),
        h(
          'div',
          { className: 'program-controls' },
          h('button', {
            type: 'button',
            className: 'mini-btn',
            disabled: disabled || index === 0,
            'aria-label': `Move step ${index + 1} up`,
            onClick: () => moveBlock(index, -1)
          }, '↑'),
          h('button', {
            type: 'button',
            className: 'mini-btn',
            disabled: disabled || index === count - 1,
            'aria-label': `Move step ${index + 1} down`,
            onClick: () => moveBlock(index, 1)
          }, '↓'),
          h('button', {
            type: 'button',
            className: 'mini-btn del',
            disabled,
            'aria-label': `Delete step ${index + 1}`,
            onClick: () => removeBlock(index)
          }, '×')
        )
      );

      listEl.appendChild(item);
    });

    if (activeBlockId || errorBlockId) {
      const targetId = errorBlockId || activeBlockId;
      const targetEl = listEl.querySelector(`[data-block-id="${targetId}"]`);
      if (targetEl && typeof targetEl.scrollIntoView === 'function') {
        targetEl.scrollIntoView({ block: 'nearest' });
      }
    }
  }

  render();

  return {
    root,
    getAst: () => snapshot(),
    setHighlight: (blockId, errId = null) => {
      activeBlockId = blockId;
      errorBlockId = errId;
      render();
    },
    setDisabled: (val) => {
      disabled = Boolean(val);
      render();
    },
    undo,
    redo,
    clearAll
  };
}
