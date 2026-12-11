// Cada panel conserva el foco del control que lo abrió, también desde otro panel.
(() => {
  const panels = [...document.querySelectorAll('[role="dialog"]')];
  const stack = [];
  const previous = new Map();
  const focusable = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]';
  const trigger = panel => [...panel.querySelectorAll(focusable)].filter(node => node.getClientRects().length);
  let overflow;
  function refresh() {
    const active = document.activeElement;
    const former = stack.at(-1);
    const opener = previous.get(former);
    for (const panel of [...stack]) {
      if (!panel.classList.contains('hidden')) continue;
      stack.splice(stack.indexOf(panel), 1);
      previous.delete(panel);
    }
    for (const panel of panels) {
      if (panel.classList.contains('hidden') || stack.includes(panel)) continue;
      previous.set(panel, active);
      stack.push(panel);
    }
    const current = stack.at(-1);
    if (!former && current) overflow = document.body.style.overflow;
    if (current) document.body.style.overflow = 'hidden';
    else if (former) document.body.style.overflow = overflow;
    for (const panel of panels) panel.inert = stack.includes(panel) && panel !== current;
    if (current === former) return;
    if (opener?.isConnected && opener.getClientRects().length && (!current || current.contains(opener))) opener.focus({preventScroll:true});
    else if (current) (trigger(current)[0] || current).focus({preventScroll:true});
  }
  const observer = new MutationObserver(refresh);
  panels.forEach(panel => observer.observe(panel,{attributes:true,attributeFilter:['class']}));
  document.addEventListener('keydown', event => {
    const panel = stack.at(-1);
    if (!panel) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      panel.classList.add('hidden');
      return;
    }
    if (event.key !== 'Tab') return;
    const controls = trigger(panel);
    const edge = event.shiftKey ? controls[0] : controls.at(-1);
    if (!panel.contains(document.activeElement) || document.activeElement === edge) {
      event.preventDefault();
      (event.shiftKey ? controls.at(-1) : controls[0])?.focus();
    }
  });
  document.addEventListener('focusin', event => {
    const top = stack.at(-1);
    if (top && !top.contains(event.target) && !top.classList.contains('hidden')) trigger(top)[0]?.focus();
  });
  refresh();
})();
