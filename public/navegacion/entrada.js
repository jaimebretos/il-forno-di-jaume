// Solo en /pizzas/. Consume el puente de / o un enlace directo antes de cargar la cuenta.
const entradaPizzas = (() => {
  const puente = location.hash.startsWith('#entrada?');
  const params = new URLSearchParams(puente ? location.hash.slice('#entrada?'.length) : location.search);
  const ancla = puente ? params.get('seccion') : location.hash.slice(1);
  const manage = params.get('manage'), token = params.get('token');
  const codigo = params.get('codigo') || params.get('code');
  if (puente || manage || token || codigo) {
    const ruta = ['carta', 'pedido'].includes(ancla) ? '#' + ancla : '';
    history.replaceState(null, '', location.pathname + ruta);
  }
  return manage && token ? {manage, token} : {codigo};
})();
