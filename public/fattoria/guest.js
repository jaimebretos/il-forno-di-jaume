import { act, newFarm, DEFAULTS } from './game-rules.js';

const key = 'ifj_fattoria_invitado_v1';

export async function guestTurn(command, config=DEFAULTS) {
  function update() {
    const saved = localStorage.getItem(key);
    const game = saved ? JSON.parse(saved) : { farm: newFarm(), revision: 0 };
    const now = Date.now();
    if (command) {
      if (command.revision !== game.revision)
        throw Error('La partida ha cambiado en otra pestaña. Revisa tus parcelas.');
      if (!act(game.farm, command, now, config))
        throw Error('Comprueba los recursos y el tiempo que falta.');
      game.revision += 1;
      if(command.kind==='box' && game.farm.lastBox.won) {
        const code='DEMO-'+crypto.randomUUID().slice(0,8).toUpperCase();
        game.farm.lastBox.code=code;
        game.farm.prizes.push({code,demo:true,at:now});
      }
    }
    if (!saved || command) localStorage.setItem(key, JSON.stringify(game));
    return { ...game, mode: 'guest', config, now };
  }
  return navigator.locks ? navigator.locks.request(key, async () => update()) : update();
}
