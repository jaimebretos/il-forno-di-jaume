// The v1/v2 local save remains a downloadable backup. The v3 server never reads its contents.
const legacyKey = 'ifj_fattoria_invitado_v1';
const welcomeKey = 'ifj_fattoria_welcome';

export function legacyBackup() {
  try { return localStorage.getItem(legacyKey); } catch { return null; }
}

export function welcomeFlag(value) {
  try {
    if (value === true) localStorage.setItem(welcomeKey, 'true');
    if (value === false) localStorage.removeItem(welcomeKey);
    return localStorage.getItem(welcomeKey) === 'true';
  } catch { return false; }
}
