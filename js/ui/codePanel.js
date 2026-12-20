/**
 * Synchronized C++ Code Mirror Panel.
 * Renders safely via DOM text nodes & spans (zero innerHTML).
 * Highlights active/error lines in exact sync with visual blocks and grid playback.
 */

import { h, clear } from './dom.js';
import { icon } from './icons.js';
import { transpileToCpp } from '../engine/cppGen.js';

/**
 * Safely tokenize a single line of LogicQuest C++ into colored <span> elements.
 * @param {string} text
 * @returns {Array<Node>}
 */
function highlightCppLine(text) {
  if (!text) return [document.createTextNode(' ')];
  const trimmed = text.trimStart();
  if (trimmed.startsWith('//')) {
    return [h('span', { className: 'tok-cmt', text })];
  }
  if (trimmed.startsWith('#include')) {
    return [h('span', { className: 'tok-pre', text })];
  }

  const regex = /(\b(?:using|namespace|int|string|return)\b|\b(?:cin|cout|std)\b|\b(?:moveRight|moveLeft|moveUp|moveDown|collect|openDoor|main)\b|\b\d+\b)/g;
  const nodes = [];
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(document.createTextNode(text.slice(lastIndex, match.index)));
    }
    const tok = match[0];
    let cls = 'tok-kw';
    if (tok === 'cin' || tok === 'cout' || tok === 'std') cls = 'tok-io';
    else if (['moveRight', 'moveLeft', 'moveUp', 'moveDown', 'collect', 'openDoor', 'main'].includes(tok)) cls = 'tok-fn';
    else if (/^\d+$/.test(tok)) cls = 'tok-num';
    nodes.push(h('span', { className: cls, text: tok }));
    lastIndex = match.index + tok.length;
  }

  if (lastIndex < text.length) {
    nodes.push(document.createTextNode(text.slice(lastIndex)));
  }
  return nodes;
}

/**
 * Create the live C++ Code Mirror panel.
 * @param {{ showBoilerplate?: boolean }} [opts]
 */
export function createCodePanel(opts = {}) {
  let showBoilerplate = Boolean(opts.showBoilerplate);
  let lastAst = [];
  let activeBlockId = null;
  let errorBlockId = null;
  let selectedExplanation = 'Click any C++ line to learn what it does!';

  const frameCheckbox = h('input', {
    type: 'checkbox',
    checked: showBoilerplate ? 'checked' : undefined,
    'aria-label': 'Show full C++ program frame',
    onChange: (e) => {
      showBoilerplate = Boolean(e.target.checked);
      render();
    }
  });
  if (showBoilerplate) frameCheckbox.checked = true;

  const linesContainer = h('div', {
    className: 'code-lines',
    role: 'region',
    'aria-label': 'Generated C++ code'
  });

  const explainEl = h('div', {
    className: 'code-explain',
    text: selectedExplanation
  });

  const root = h(
    'section',
    { className: 'code-section', 'aria-label': 'C++ Code Mirror' },
    h(
      'div',
      { className: 'code-header' },
      h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px' } }, icon('code', 'icon-sm'), '2. C++ Code Mirror'),
      h('label', { className: 'code-toggle' }, frameCheckbox, 'Full C++ Frame')
    ),
    linesContainer,
    explainEl
  );

  function render() {
    const out = transpileToCpp(lastAst, { showBoilerplate });
    clear(linesContainer);

    for (const line of out.lines) {
      const isActive = line.blockId && line.blockId === activeBlockId;
      const isError = line.blockId && line.blockId === errorBlockId;

      const row = h(
        'div',
        {
          className: `code-line${line.isFrame ? ' frame-line' : ''}${isActive ? ' active-line' : ''}${isError ? ' error-line' : ''}`,
          role: 'button',
          tabindex: '0',
          dataset: line.blockId ? { blockId: line.blockId } : {},
          onClick: () => {
            selectedExplanation = `Line ${line.lineNum}: ${line.explanation}`;
            explainEl.textContent = selectedExplanation;
          },
          onKeydown: (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              selectedExplanation = `Line ${line.lineNum}: ${line.explanation}`;
              explainEl.textContent = selectedExplanation;
            }
          }
        },
        h('span', { className: 'code-ln', text: String(line.lineNum), 'aria-hidden': 'true' }),
        h('span', { className: 'code-text' }, highlightCppLine(line.text))
      );

      linesContainer.appendChild(row);
    }

    if (errorBlockId || activeBlockId) {
      const targetId = errorBlockId || activeBlockId;
      const lineObj = out.lines.find((l) => l.blockId === targetId);
      if (lineObj) {
        explainEl.textContent = `Line ${lineObj.lineNum}: ${lineObj.explanation}`;
      }
      const el = linesContainer.querySelector(`[data-block-id="${targetId}"]`);
      if (el && typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ block: 'nearest' });
      }
    }
  }

  return {
    root,
    update(ast) {
      lastAst = Array.isArray(ast) ? ast : [];
      render();
    },
    setHighlight(blockId, errId = null) {
      activeBlockId = blockId;
      errorBlockId = errId;
      render();
    }
  };
}
