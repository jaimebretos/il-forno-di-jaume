export async function onRequestGet({env}) {
  const key = env.SUPABASE_ANON_KEY || '';
  let publishable = key.startsWith('sb_publishable_');
  if (!publishable) {
    try {
      const payload = JSON.parse(atob(key.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));
      publishable = payload.role === 'anon';
    } catch { /* Awaiting configuration. */ }
  }
  let url;
  try { url = new URL(env.SUPABASE_URL); } catch { /* Awaiting configuration. */ }
  if (!publishable || url?.protocol !== 'https:')
    return Response.json({}, {headers:{'Cache-Control':'no-store'}});
  let providers;
  try {
    const response = await fetch(new URL('/auth/v1/settings',url), {
      headers:{apikey:key},signal:AbortSignal.timeout(4000)
    });
    if (response.ok) {
      const settings = await response.json();
      providers = {
        google: settings.external?.google === true,
        apple: settings.external?.apple === true,
        email: settings.external?.email === true
      };
    }
  } catch { /* Session restoration remains available during a settings outage. */ }
  return Response.json({url:url.origin,key,providers}, {headers:{'Cache-Control':'no-store'}});
}
