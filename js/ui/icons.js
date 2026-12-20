/**
 * Safe inline SVG Icon & Sprite factory (uses createElementNS, zero innerHTML).
 * Provides crisp, colorblind-friendly fantasy shapes at any resolution.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, String(v));
  }
  return node;
}

/**
 * Avatar cloak color options for Explorer customization.
 */
export const AVATAR_PRESETS = [
  { id: 'cyan', label: 'Sky Explorer', cloak: '#06b6d4', trim: '#fde68a' },
  { id: 'emerald', label: 'Forest Scout', cloak: '#10b981', trim: '#fef08a' },
  { id: 'violet', label: 'Rune Mage', cloak: '#8b5cf6', trim: '#67e8f9' },
  { id: 'amber', label: 'Sun Knight', cloak: '#f59e0b', trim: '#fef3c7' }
];

/**
 * Create an accessible inline SVG icon.
 * @param {string} name
 * @param {string} [className]
 * @param {object} [opts]
 * @returns {SVGSVGElement}
 */
export function icon(name, className = 'icon', opts = {}) {
  const svg = svgEl('svg', {
    viewBox: '0 0 24 24',
    class: className,
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': '2',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'aria-hidden': 'true'
  });

  switch (name) {
    case 'crystal':
      svg.append(
        svgEl('polygon', {
          points: '12,2 19,9 12,22 5,9',
          fill: opts.fill || '#22d3ee',
          stroke: opts.stroke || '#cffafe',
          'stroke-width': '1.6'
        }),
        svgEl('polyline', {
          points: '5,9 12,11 19,9',
          stroke: '#ecfeff',
          'stroke-width': '1.2'
        })
      );
      break;

    case 'key':
      svg.append(
        svgEl('circle', {
          cx: '8',
          cy: '12',
          r: '4',
          fill: '#fbbf24',
          stroke: '#fef3c7',
          'stroke-width': '1.5'
        }),
        svgEl('line', { x1: '12', y1: '12', x2: '21', y2: '12', stroke: '#fde68a', 'stroke-width': '2.4' }),
        svgEl('line', { x1: '18', y1: '12', x2: '18', y2: '16', stroke: '#fde68a', 'stroke-width': '2.2' }),
        svgEl('line', { x1: '21', y1: '12', x2: '21', y2: '15', stroke: '#fde68a', 'stroke-width': '2.2' })
      );
      break;

    case 'door':
      svg.append(
        svgEl('rect', {
          x: '5',
          y: '3',
          width: '14',
          height: '18',
          rx: '3',
          fill: opts.open ? 'rgba(52,211,153,0.35)' : '#c2410c',
          stroke: opts.open ? '#6ee7b7' : '#fdba74',
          'stroke-width': '1.8'
        }),
        svgEl('line', { x1: '9', y1: '3', x2: '9', y2: '21', stroke: opts.open ? '#6ee7b7' : '#431407' }),
        svgEl('line', { x1: '15', y1: '3', x2: '15', y2: '21', stroke: opts.open ? '#6ee7b7' : '#431407' }),
        svgEl('circle', { cx: '12', cy: '13', r: '1.6', fill: opts.open ? '#a7f3d0' : '#fde68a' })
      );
      break;

    case 'goal':
      svg.append(
        svgEl('polygon', {
          points: '12,2 14.9,8.3 21.8,9 16.6,13.6 18.1,20.4 12,16.9 5.9,20.4 7.4,13.6 2.2,9 9.1,8.3',
          fill: '#facc15',
          stroke: '#fef9c3',
          'stroke-width': '1.4'
        })
      );
      break;

    case 'wall':
      svg.append(
        svgEl('rect', { x: '3', y: '5', width: '18', height: '14', rx: '3', fill: '#475569', stroke: '#94a3b8', 'stroke-width': '1.4' }),
        svgEl('line', { x1: '3', y1: '12', x2: '21', y2: '12', stroke: '#334155' }),
        svgEl('line', { x1: '12', y1: '5', x2: '12', y2: '12', stroke: '#334155' }),
        svgEl('line', { x1: '8', y1: '12', x2: '8', y2: '19', stroke: '#334155' }),
        svgEl('line', { x1: '16', y1: '12', x2: '16', y2: '19', stroke: '#334155' })
      );
      break;

    case 'arrow_right':
      svg.append(svgEl('path', { d: 'M5 12h14M13 6l6 6-6 6' }));
      break;
    case 'arrow_left':
      svg.append(svgEl('path', { d: 'M19 12H5M11 6l-6 6 6 6' }));
      break;
    case 'arrow_up':
      svg.append(svgEl('path', { d: 'M12 19V5M6 11l6-6 6 6' }));
      break;
    case 'arrow_down':
      svg.append(svgEl('path', { d: 'M12 5v14M6 13l6 6 6-6' }));
      break;

    case 'scroll_in':
      svg.append(
        svgEl('rect', { x: '4', y: '4', width: '16', height: '16', rx: '3', stroke: '#5eead4' }),
        svgEl('path', { d: 'M8 12h8M12 8l4 4-4 4', stroke: '#99f6e4' })
      );
      break;

    case 'scroll_out':
      svg.append(
        svgEl('path', { d: 'M4 6h16v10H9l-5 4V6z', stroke: '#5eead4' }),
        svgEl('path', { d: 'M9 11h6', stroke: '#99f6e4' })
      );
      break;

    case 'play':
      svg.append(svgEl('polygon', { points: '7,4 20,12 7,20', fill: 'currentColor', stroke: 'none' }));
      break;

    case 'pause':
      svg.append(
        svgEl('rect', { x: '6', y: '5', width: '4', height: '14', rx: '1', fill: 'currentColor', stroke: 'none' }),
        svgEl('rect', { x: '14', y: '5', width: '4', height: '14', rx: '1', fill: 'currentColor', stroke: 'none' })
      );
      break;

    case 'step':
      svg.append(
        svgEl('polygon', { points: '5,5 15,12 5,19', fill: 'currentColor', stroke: 'none' }),
        svgEl('rect', { x: '17', y: '5', width: '2.5', height: '14', rx: '1', fill: 'currentColor', stroke: 'none' })
      );
      break;

    case 'reset':
      svg.append(
        svgEl('path', { d: 'M3 12a9 9 0 1 0 3-6.7L3 8' }),
        svgEl('path', { d: 'M3 3v5h5' })
      );
      break;

    case 'undo':
      svg.append(svgEl('path', { d: 'M9 14L4 9l5-5' }), svgEl('path', { d: 'M4 9h10.5a5.5 5.5 0 0 1 0 11H11' }));
      break;

    case 'redo':
      svg.append(svgEl('path', { d: 'M15 14l5-5-5-5' }), svgEl('path', { d: 'M20 9H9.5a5.5 5.5 0 0 0 0 11H13' }));
      break;

    case 'trash':
      svg.append(
        svgEl('path', { d: 'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6' }),
        svgEl('line', { x1: '10', y1: '11', x2: '10', y2: '16' }),
        svgEl('line', { x1: '14', y1: '11', x2: '14', y2: '16' })
      );
      break;

    case 'hint':
      svg.append(
        svgEl('path', { d: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.7.5 1.1 1.2 1.2 2.1h4.6c.1-.9.5-1.6 1.2-2.1A6 6 0 0 0 12 3z' })
      );
      break;

    case 'star':
      svg.append(
        svgEl('polygon', {
          points: '12,2.5 14.9,8.4 21.4,9.3 16.7,13.9 17.8,20.4 12,17.3 6.2,20.4 7.3,13.9 2.6,9.3 9.1,8.4',
          fill: opts.filled ? 'currentColor' : 'none',
          stroke: 'currentColor',
          'stroke-width': '1.8'
        })
      );
      break;

    case 'lock':
      svg.append(
        svgEl('rect', { x: '5', y: '11', width: '14', height: '10', rx: '2' }),
        svgEl('path', { d: 'M8 11V7a4 4 0 0 1 8 0v4' })
      );
      break;

    case 'back':
      svg.append(svgEl('path', { d: 'M15 18l-6-6 6-6' }));
      break;

    case 'settings':
      svg.append(
        svgEl('circle', { cx: '12', cy: '12', r: '3' }),
        svgEl('path', { d: 'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1.02 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z' })
      );
      break;

    case 'sound_on':
      svg.append(
        svgEl('polygon', { points: '11,5 6,9 2,9 2,15 6,15 11,19', fill: 'currentColor', stroke: 'none' }),
        svgEl('path', { d: 'M15.5 8.5a5 5 0 0 1 0 7M19 5a9.5 9.5 0 0 1 0 14' })
      );
      break;

    case 'sound_off':
      svg.append(
        svgEl('polygon', { points: '11,5 6,9 2,9 2,15 6,15 11,19', fill: 'currentColor', stroke: 'none' }),
        svgEl('line', { x1: '22', y1: '9', x2: '16', y2: '15' }),
        svgEl('line', { x1: '16', y1: '9', x2: '22', y2: '15' })
      );
      break;

    case 'code':
      svg.append(svgEl('polyline', { points: '8,6 2,12 8,18' }), svgEl('polyline', { points: '16,6 22,12 16,18' }));
      break;

    case 'check':
      svg.append(svgEl('polyline', { points: '20,6 9,17 4,12' }));
      break;

    case 'byte':
      svg.append(
        svgEl('circle', { cx: '12', cy: '12', r: '9', fill: '#0891b2', stroke: '#a5f3fc', 'stroke-width': '1.8' }),
        svgEl('circle', { cx: '9', cy: '11', r: '1.5', fill: '#fef9c3', stroke: 'none' }),
        svgEl('circle', { cx: '15', cy: '11', r: '1.5', fill: '#fef9c3', stroke: 'none' }),
        svgEl('path', { d: 'M9.5 15a3.5 3.5 0 0 0 5 0', stroke: '#fef9c3', 'stroke-width': '1.6' })
      );
      break;

    case 'explorer': {
      const preset = AVATAR_PRESETS.find((p) => p.id === opts.avatar) || AVATAR_PRESETS[0];
      svg.append(
        svgEl('path', {
          d: 'M12 2 L19 9 L19 20 Q12 22 5 20 L5 9 Z',
          fill: preset.cloak,
          stroke: preset.trim,
          'stroke-width': '1.6'
        }),
        svgEl('circle', { cx: '12', cy: '10', r: '4.2', fill: '#0f172a', stroke: preset.trim, 'stroke-width': '1.2' }),
        svgEl('circle', { cx: '10.6', cy: '9.8', r: '1.05', fill: '#fef08a', stroke: 'none' }),
        svgEl('circle', { cx: '13.4', cy: '9.8', r: '1.05', fill: '#fef08a', stroke: 'none' }),
        svgEl('polygon', { points: '12,15 14,17.5 12,19 10,17.5', fill: preset.trim, stroke: 'none' })
      );
      break;
    }

    default:
      svg.append(svgEl('circle', { cx: '12', cy: '12', r: '8' }));
  }

  return svg;
}
