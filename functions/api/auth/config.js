export function onRequestGet({env}) {
  const key = env.SUPABASE_ANON_KEY || '';
  let publishable = key.startsWith('sb_publishable_');
  if (!publishable) {
    try {
      const payload = JSON.parse(atob(key.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));
      publishable = payload.role === 'anon';
    } catch { /* An empty or invalid key disables sign-in. */ }
  }
  let url;
  try { url = new URL(env.SUPABASE_URL); } catch { /* Awaiting configuration. */ }
  const enabled = publishable && url?.protocol === 'https:';
  return Response.json(enabled ? {url:url.origin,key} : {}, {headers:{'Cache-Control':'no-store'}});
}
