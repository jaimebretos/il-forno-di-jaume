// El contexto se crea dentro del gesto del jugador, también tras una recarga.
export function crearSonido(view,button){
  const key='ifj_asia_farol_sonido_v1';
  const voices=new Set();
  let ctx,enabled=false,revision=0;
  try{enabled=view.localStorage.getItem(key)==='1'}catch{}

  function label(blocked=false){
    button.textContent=blocked?'Reintentar sonido':enabled?'Silenciar':'Activar sonido';
    button.setAttribute('aria-pressed',String(enabled));
  }
  function stop(){
    revision++;
    for(const osc of voices){osc.disconnect();osc.stop()}
    voices.clear();
  }
  function interrupted(){
    stop();
    enabled=false;
    label(true);
  }
  async function chime(notes,length=.4){
    if(!enabled||view.document.hidden)return;
    const id=++revision;
    try{
      // En iOS usar la salida multimedia para los efectos solicitados.
      try{
        const session=view.navigator.audioSession;
        if(session&&session.type!=='playback')session.type='playback';
      }catch{}
      if(!ctx||ctx.state==='closed')ctx=new (view.AudioContext||view.webkitAudioContext)();
      if(ctx.state!=='running'){
        let timer;
        try{
          await Promise.race([ctx.resume(),new Promise((_,reject)=>{
            timer=setTimeout(()=>reject(new Error('Audio en pausa')),1800);
          })]);
        }finally{clearTimeout(timer)}
      }
      if(id!==revision||!enabled||view.document.hidden)return;
      if(ctx.state!=='running')return interrupted();
      const now=ctx.currentTime+.012;
      notes.forEach((f,i)=>{
        const at=now+i*.13,o=ctx.createOscillator(),v=ctx.createGain();
        o.type=i%2?'triangle':'sine';
        o.frequency.value=f;
        v.gain.setValueAtTime(0,at);
        v.gain.linearRampToValueAtTime(.235,at+.015);
        v.gain.exponentialRampToValueAtTime(.001,at+length);
        o.connect(v);v.connect(ctx.destination);
        o.onended=()=>{voices.delete(o);o.disconnect();v.disconnect()};
        o.start(at);o.stop(at+length+.02);voices.add(o);
      });
    }catch{if(id===revision)interrupted()}
  }
  button.onclick=()=>{
    enabled=!enabled;
    try{view.localStorage.setItem(key,enabled?'1':'0')}catch{}
    label();
    if(enabled)chime([392,494,587],.65);
    else {
      stop();
      try{if(view.navigator.audioSession)view.navigator.audioSession.type='auto'}catch{}
    }
  };
  view.document.addEventListener('visibilitychange',()=>{
    if(view.document.hidden){
      stop();
      if(ctx?.state==='running')ctx.suspend().catch(()=>{});
    }
  });
  label();
  return chime;
}
