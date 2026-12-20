/**
 * Safe DOM helpers for LogicQuest.
 * Strictly avoids unsanitized innerHTML to eliminate XSS risks (DP-10, NFR-SE-01).
 */

/**
 * Create an HTML element safely using textContent / createTextNode for all text.
 * @param {string} tag
 * @param {Record<string, any> | null} props
 * @param  {...any} children
 * @returns {HTMLElement}
 */
export function h(tag, props = null, ...children) {
  const el = document.createElement(tag);
  if (props) {
    for (const [key, val] of Object.entries(props)) {
      if (val === undefined || val === null || val === false) continue;
      if (key === 'className') {
        el.className = String(val);
      } else if (key === 'text') {
        el.textContent = String(val);
      } else if (key === 'dataset' && typeof val === 'object') {
        for (const [dk, dv] of Object.entries(val)) {
          if (dv !== undefined && dv !== null) el.dataset[dk] = String(dv);
        }
      } else if (key === 'style' && typeof val === 'object') {
        for (const [sk, sv] of Object.entries(val)) {
          if (sk.startsWith('--')) {
            el.style.setProperty(sk, String(sv));
          } else {
            el.style[sk] = String(sv);
          }
        }
      } else if (key.startsWith('on') && typeof val === 'function') {
        el.addEventListener(key.slice(2).toLowerCase(), val);
      } else if (val === true) {
        el.setAttribute(key, '');
      } else {
        el.setAttribute(key, String(val));
      }
    }
  }
  appendChildren(el, children);
  return el;
}

function appendChildren(parent, children) {
  for (const child of children) {
    if (child === undefined || child === null || child === false) continue;
    if (Array.isArray(child)) {
      appendChildren(parent, child);
    } else if (child instanceof Node) {
      parent.appendChild(child);
    } else {
      parent.appendChild(document.createTextNode(String(child)));
    }
  }
}

/**
 * Remove all child nodes cleanly.
 * @param {Element} el
 */
export function clear(el) {
  while (el.firstChild) {
    el.removeChild(el.firstChild);
  }
}

/**
 * Announce a polite screen-reader message.
 * @param {string} text
 */
export function announce(text) {
  const region = document.getElementById('sr-announcer');
  if (!region) return;
  region.textContent = '';
  requestAnimationFrame(() => {
    region.textContent = String(text);
  });
}

let toastSeq = 0;

/**
 * Display a brief non-blocking toast notification.
 * @param {string} message
 * @param {'info' | 'error'} [kind]
 * @param {number} [durationMs]
 */
export function showToast(message, kind = 'info', durationMs = 2800) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const id = `toast_${++toastSeq}`;
  const toast = h('div', {
    id,
    className: `toast${kind === 'error' ? ' error' : ''}`,
    role: 'status',
    text: message
  });
  root.appendChild(toast);
  window.setTimeout(() => {
    toast.remove();
  }, durationMs);
}
