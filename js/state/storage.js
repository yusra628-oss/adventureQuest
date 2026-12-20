/**
 * Versioned, Corruption-Safe LocalStorage Persistence Layer for LogicQuest.
 * Includes debounced draft saves and validated JSON export/import.
 */

export const STORAGE_KEY = 'logicquest_save_v1';
const CORRUPT_BACKUP_KEY = 'logicquest_corrupt_backup';
const MAX_IMPORT_BYTES = 200_000;

export function createDefaultSave() {
  return {
    schemaVersion: 1,
    profile: {
      name: '',
      avatar: 'cyan'
    },
    stats: {
      xp: 0,
      crystals: 0
    },
    settings: {
      muted: false,
      speed: '1x',
      theme: 'dark',
      reducedMotion: false
    },
    missions: {}, // { [missionId]: { completed, stars: { solved, independent, efficient, total }, bestBlocks } }
    drafts: {},   // { [missionId]: Array<{ id, type }> }
    hintTiers: {} // { [missionId]: number }
  };
}

/**
 * Sanitize and normalize a parsed save object so partial/tampered saves never crash.
 * @param {any} raw
 */
export function sanitizeSave(raw) {
  const base = createDefaultSave();
  if (!raw || typeof raw !== 'object') return base;

  if (raw.profile && typeof raw.profile === 'object') {
    base.profile.name = typeof raw.profile.name === 'string' ? raw.profile.name.trim().slice(0, 24) : '';
    base.profile.avatar = ['cyan', 'emerald', 'violet', 'amber'].includes(raw.profile.avatar)
      ? raw.profile.avatar
      : 'cyan';
  }

  if (raw.stats && typeof raw.stats === 'object') {
    base.stats.xp = Number.isFinite(raw.stats.xp) && raw.stats.xp >= 0 ? Math.floor(raw.stats.xp) : 0;
    base.stats.crystals =
      Number.isFinite(raw.stats.crystals) && raw.stats.crystals >= 0 ? Math.floor(raw.stats.crystals) : 0;
  }

  if (raw.settings && typeof raw.settings === 'object') {
    base.settings.muted = Boolean(raw.settings.muted);
    base.settings.speed = raw.settings.speed === '2x' ? '2x' : '1x';
    base.settings.theme = raw.settings.theme === 'light' ? 'light' : 'dark';
    base.settings.reducedMotion = Boolean(raw.settings.reducedMotion);
  }

  if (raw.missions && typeof raw.missions === 'object' && !Array.isArray(raw.missions)) {
    for (const [id, rec] of Object.entries(raw.missions)) {
      if (!rec || typeof rec !== 'object') continue;
      const st = rec.stars && typeof rec.stars === 'object' ? rec.stars : {};
      const solved = Boolean(st.solved);
      const independent = Boolean(st.independent);
      const efficient = Boolean(st.efficient);
      base.missions[id] = {
        completed: Boolean(rec.completed) || solved,
        stars: {
          solved,
          independent,
          efficient,
          total: (solved ? 1 : 0) + (independent ? 1 : 0) + (efficient ? 1 : 0)
        },
        bestBlocks: Number.isInteger(rec.bestBlocks) && rec.bestBlocks > 0 ? rec.bestBlocks : null
      };
    }
  }

  if (raw.drafts && typeof raw.drafts === 'object' && !Array.isArray(raw.drafts)) {
    for (const [id, list] of Object.entries(raw.drafts)) {
      if (!Array.isArray(list)) continue;
      base.drafts[id] = list
        .filter((b) => b && typeof b === 'object' && typeof b.id === 'string' && typeof b.type === 'string')
        .slice(0, 60)
        .map((b) => ({ id: b.id, type: b.type }));
    }
  }

  if (raw.hintTiers && typeof raw.hintTiers === 'object' && !Array.isArray(raw.hintTiers)) {
    for (const [id, tier] of Object.entries(raw.hintTiers)) {
      if (Number.isInteger(tier) && tier >= 0 && tier <= 3) {
        base.hintTiers[id] = tier;
      }
    }
  }

  return base;
}

/**
 * Load save safely from LocalStorage. Returns { save, recoveredFromCorruption }.
 */
export function loadSave() {
  try {
    const rawStr = window.localStorage.getItem(STORAGE_KEY);
    if (!rawStr) return { save: createDefaultSave(), recoveredFromCorruption: false };
    const parsed = JSON.parse(rawStr);
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Invalid save shape');
    }
    return { save: sanitizeSave(parsed), recoveredFromCorruption: false };
  } catch {
    try {
      const bad = window.localStorage.getItem(STORAGE_KEY);
      if (bad) window.localStorage.setItem(CORRUPT_BACKUP_KEY, bad.slice(0, 50_000));
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // LocalStorage unavailable (private browsing / quota)
    }
    return { save: createDefaultSave(), recoveredFromCorruption: true };
  }
}

export function persistSave(save) {
  if (draftTimer) {
    window.clearTimeout(draftTimer);
    draftTimer = null;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    return true;
  } catch {
    return false;
  }
}

let draftTimer = null;
export function persistSaveDebounced(save, delayMs = 250) {
  if (draftTimer) window.clearTimeout(draftTimer);
  draftTimer = window.setTimeout(() => {
    persistSave(save);
    draftTimer = null;
  }, delayMs);
}

export function clearAllSaveData() {
  if (draftTimer) {
    window.clearTimeout(draftTimer);
    draftTimer = null;
  }
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return createDefaultSave();
}

export function exportSaveJson(save) {
  return JSON.stringify(save, null, 2);
}

export function importSaveJson(jsonText) {
  if (typeof jsonText !== 'string' || jsonText.length === 0) {
    return { ok: false, error: 'Save file is empty.' };
  }
  if (jsonText.length > MAX_IMPORT_BYTES) {
    return { ok: false, error: 'Save file is too large.' };
  }
  try {
    const parsed = JSON.parse(jsonText);
    if (!parsed || typeof parsed !== 'object' || parsed.schemaVersion !== 1) {
      return { ok: false, error: 'Unrecognized LogicQuest save format.' };
    }
    const clean = sanitizeSave(parsed);
    persistSave(clean);
    return { ok: true, save: clean };
  } catch {
    return { ok: false, error: 'File does not contain valid JSON.' };
  }
}
