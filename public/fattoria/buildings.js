const frame = body => '<svg viewBox="0 0 160 140" aria-hidden="true" fill="none" stroke="#2B1B14" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>';
export const star = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="m16 3 4 8 9 2-6 7 1 9-8-4-8 4 1-9-6-7 9-2Z" fill="#FFC93C" stroke="#8A4B24" stroke-width="2"/></svg>';
export function buildingArt(kind, running) {
  if (kind==='mill') return frame(
    '<ellipse cx="80" cy="128" rx="63" ry="7" fill="#D9B57B" stroke="none"/><path d="M47 125 58 47h44l12 78Z" fill="#FFF4E0"/><path d="m48 48 32-32 32 32Z" fill="#C8321E"/><path d="M70 125V96q10-16 20 0v29" fill="#8A4B24"/><path d="M65 70h10v13H65Z" fill="#FFC93C"/><g class="'+(running?'sails running':'sails')+'"><path d="M80 53 73 9H60l9 44M80 53l44-7V33l-44 9M80 53l7 44h13l-9-44M80 53l-44 7v13l44-9" fill="#F6DFB5"/><path d="m68 20 10-2m-8 12 10-2m28 10 2 10m8-12 2 10m-32 23 10-2m-8 12 10-2m-48-7-2-10m-8 12-2-10"/><circle cx="80" cy="53" r="7" fill="#FFC93C"/></g>');
  return frame(
    '<ellipse cx="80" cy="128" rx="62" ry="7" fill="#D9B57B" stroke="none"/><path d="M105 49V13h20v48" fill="#8A4B24"/><path d="M24 122V80a56 56 0 0 1 112 0v42Z" fill="#F29B26"/><path d="M44 122V84a36 36 0 0 1 72 0v38Z" fill="#2B1B14"/><path d="M29 70h18m8-28 9 17m16-34v25m24-8-9 17m19 11h18M24 96h20m72 0h20" stroke="#8A4B24"/><path d="M55 116q-7-20 8-33 0 15 12 17 2-23 13-27-2 23 14 29l-5 14Z" fill="#FFC93C" stroke="#C8321E" class="'+(running?'fire running':'fire')+'"/><path d="M40 122h80" stroke="#8A4B24" stroke-width="7"/>');
}
