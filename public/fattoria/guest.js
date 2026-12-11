const legacyKey = 'ifj_fattoria_invitado_v1';
const welcomeKey = 'ifj_fattoria_welcome';

export function legacyBackup() {
  try { return localStorage.getItem(legacyKey); } catch { return null; }
}

export function clearLegacySave() {
  try { localStorage.removeItem(legacyKey); } catch { /* Storage may be unavailable. */ }
}

export function welcomeFlag(value) {
  try {
    if (value === true) localStorage.setItem(welcomeKey, 'true');
    if (value === false) localStorage.removeItem(welcomeKey);
    return localStorage.getItem(welcomeKey) === 'true';
  } catch { return false; }
}
