import { act, newFarm } from './game-rules.js';

const key = 'ifj_fattoria_invitado_v1';

export async function guestTurn(command) {
  function update() {
    const saved = localStorage.getItem(key);
    const game = saved ? JSON.parse(saved) : { farm: newFarm(), revision: 0 };
    const now = Date.now();
    if (command) {
      if (command.revision !== game.revision)
        throw Error('La partida ha cambiado en otra pestaña. Revisa tus parcelas.');
      if (!act(game.farm, command, now))
        throw Error('Comprueba los recursos y el tiempo que falta.');
      game.revision += 1;
    }
    if (!saved || command) localStorage.setItem(key, JSON.stringify(game));
    return { ...game, mode: 'guest', now };
  }
  return navigator.locks ? navigator.locks.request(key, async () => update()) : update();
}
