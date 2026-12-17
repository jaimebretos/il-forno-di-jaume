window.ifjAuthReady = (async () => {
  const response = await fetch('/api/auth/config', {cache:'no-store'});
  if (!response.ok) return null;
  const {url,key,providers} = await response.json();
  window.IFJ_AUTH_PROVIDERS = providers || {};
  if (!url || !key) return null;
  if (!window.supabase) {
    await new Promise((resolve,reject) => {
      const sdk = document.createElement('script');
      sdk.onload = resolve;
      sdk.onerror = reject;
      sdk.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
      document.head.append(sdk);
    });
  }
  return window.supabase.createClient(url,key,{auth:{
    flowType:'pkce', detectSessionInUrl:false
  }});
})().catch(() => null);
