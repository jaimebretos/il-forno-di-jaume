window.ifjAuthReady = (async () => {
  const response = await fetch('/api/auth/config', {cache:'no-store'});
  if (!response.ok) return null;
  const {url,key} = await response.json();
  if (!url || !key || !window.supabase) return null;
  return window.supabase.createClient(url,key,{auth:{
    flowType:'pkce', detectSessionInUrl:false
  }});
})().catch(() => null);
