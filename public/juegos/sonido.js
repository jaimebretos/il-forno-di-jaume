import {acentos} from './acentos.js';
// Banda sonora sintetizada en local. El primer gesto del jugador desbloquea el audio.
export function soundtrack(id){
  const festive=id==='navidad',score=acentos[id];
  const Audio=window.AudioContext||window.webkitAudioContext;
  let ctx,bus,beat=-1,enabled=true,paused=false;
  const bells=[76,79,83,81,79,0,74,78,79,78,76,71,74,0,71,74];
  const pulse=[40,40,47,40,43,43,50,43,36,36,43,36,38,38,45,38];
  const notes={
    campana:[84,91],bajo:[43,55],caja:[64,57,50],
    hit:festive?[79,83,86]:[52,64,71],launch:[68,76],miss:[48,43],
    warp:[43,55,67],super:festive?[76,79,83,86,91]:[40,47,55,64,71],
    soft:[67,71],final:festive?[71,74,79,83,86,91,95]:[40,52,55,59,64,71,76]
  };
  function unlock(){
    if(!enabled||paused||!Audio)return;
    try{
      if(!ctx){
        ctx=new Audio();
        bus=ctx.createGain();bus.gain.value=.45;bus.connect(ctx.destination)
      }
      if(ctx.state==='suspended')ctx.resume().catch(()=>{})
    }catch{enabled=false}
  }
  function note(n,delay,length,volume,type='sine',sweep=0){
    if(!n||!ctx||!bus||!enabled||paused)return;
    const osc=ctx.createOscillator(),v=ctx.createGain(),start=ctx.currentTime+delay;
    const freq=440*2**((n-69)/12);
    osc.type=type;osc.frequency.setValueAtTime(freq,start);
    if(sweep)osc.frequency.exponentialRampToValueAtTime(freq*2**(sweep/12),start+length);
    v.gain.setValueAtTime(.0001,start);
    v.gain.exponentialRampToValueAtTime(volume,start+.012);
    v.gain.exponentialRampToValueAtTime(.0001,start+length);
    osc.connect(v);v.connect(bus);osc.start(start);osc.stop(start+length+.02)
  }
  function play(name){
    if(!enabled||!ctx||paused)return;
    const sweep=name==='miss'?-7:name==='launch'||name==='warp'?9:0;
    for(const [i,n] of notes[name].entries()){
      note(n,i*(name==='final' ? .098 : .051),name==='final' ? .76 : .33,.16,festive?'sine':'triangle',sweep);
      if(festive)note(n+12,i*.06,.15,.043)
    }
    if(!festive&&['hit','miss','super','final'].includes(name))note(54,0,.33,.4,'sine',-24)
  }
  function tick(t){
    if(!enabled||!ctx||paused)return;
    if(score){
      const [,period,melody]=score;
      const next=Math.floor(t/period);
      if(next===beat)return;
      beat=next;
      const phase=next%16;
      const pitch=melody[phase];
      const soft=['amore','belen','fantasma','houston','sombra'].includes(id);
      note(pitch,0,period*(soft?1.85:.81),soft ? .086:.056,soft?'sine':'triangle');
      if(phase%4===0)note(melody[phase<8?0:8]-12,0,period*2,.082);
      if(id==='radio'&&phase%4===2||id==='premio'&&phase%2===0)note(59,0,.12,.17,'sine',-24);
      return
    }
    const next=festive?Math.floor(t/.33+Math.max(0,t-14)*.45+Math.max(0,t-30)*.62):Math.floor(t/.234);
    if(next===beat)return;
    beat=next;
    const i=next%16;
    if(festive){
      note(bells[i],0,.43,.048);
      if(t>=30&&i%2===0)note(bells[i]+12,0,.26,.026);
      if(t>=45&&i%4===0)note(bells[i]-12,.14,.56,.052,'triangle');
      if(i%4===0)note([52,55,48,50][i/4],0,1.15,.095,'triangle')
    }else{
      note(pulse[i],0,.32,.11,'triangle');
      if(i%4===0)note(55,0,.21,.23,'sine',-27);
      if(i%4===2||t>42&&i%2)note(pulse[i]+24,0,.62,.053)
    }
  }
  function volume(){if(bus)bus.gain.setTargetAtTime(enabled&&!paused ? .45 : 0,ctx.currentTime,.018)}
  return {
    unlock,play,tick,available:!!Audio,
    toggle(){enabled=!enabled;unlock();volume();if(enabled)play('soft');return enabled},
    pause(state){paused=state;volume();if(!state)unlock()},
    close(){if(ctx)ctx.close().catch(()=>{})}
  }
}
