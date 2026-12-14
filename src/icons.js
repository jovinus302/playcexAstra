const shapes = {
  compass: '<circle cx="12" cy="12" r="9.4"/><path d="m16.3 7.7-2.7 5.9-5.9 2.7 2.7-5.9z"/>',
  grid: [3, 14]
    .flatMap((x) => [3, 14].map((y) => `<rect x="${x}" y="${y}" width="7" height="7" rx="1.8"/>`))
    .join(''),
  plus: '<path d="M12 4v16M4 12h16"/>',
  sound: '<path d="M2 10v4m4-7v10m4-14v18m4-15v12m4-10v8m4-6v4"/>',
  mute: '<path d="M3 10v4m4-7v10m4-13v16m5-11 6 6m0-6-6 6"/>',
  spark: '<path d="M10 2c0 7-2 10-8 10 6 0 8 3 8 10 0-7 2-10 8-10-6 0-8-3-8-10ZM19 2v6m-3-3h6"/>',
  trace:
    '<circle cx="5" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8 11 7-5M8 13l7 5"/>',
  left: '<path d="M20 12H4m7-7-7 7 7 7"/>',
  right: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  reset: '<path d="M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6"/>',
  full: '<path d="M3 9V4h6m6 0h6v5m0 6v5h-6m-6 0H3v-5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.5"/>',
  mouse: '<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/>',
  x: '<path d="m5 5 14 14M19 5 5 19"/>',
  download: '<path d="M12 3v13m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  upload: '<path d="M12 16V3m-5 5 5-5 5 5M4 16v4h16v-4"/>',
  trash: '<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
}
export function icon(name) {
  return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[name]}</svg>`
}
document.querySelectorAll('i[data-icon]').forEach((el) => (el.outerHTML = icon(el.dataset.icon)))
