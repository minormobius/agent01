const paths={
 orbit:'<circle cx="12" cy="12" r="6.8"/><ellipse cx="12" cy="12" rx="12" ry="3.3" transform="rotate(-38 12 12)"/>',
 mountain:'<path d="M1.5 19 9 5l5 9 3-6 5.5 11zM6 11l3 2 3-2"/>',
 book:'<path d="M12 6c-3-2-7-2-10-1v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1Zm0 0v14"/>',
 mute:'<path d="M11 4 5 9H2v6h3l6 5zM16 9l6 6m0-6-6 6"/>',
 audio:'<path d="M11 4 5 9H2v6h3l6 5zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
 expand:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
 shrink:'<path d="M9 3v6H3m18 0h-6V3M3 15h6v6m6 0v-6h6"/>',
 plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',
 focus:'<circle cx="12" cy="12" r="7.5"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/><circle cx="12" cy="12" r="2"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 prev:'<path d="M5 5v14" stroke-width="2.5"/><path fill="currentColor" d="M19 5 9 12l10 7z"/>',
 next:'<path d="M19 5v14" stroke-width="2.5"/><path fill="currentColor" d="M5 5l10 7-10 7z"/>',
 play:'<path fill="currentColor" d="M6.5 4 20 12 6.5 20z"/>',
 pause:'<path stroke-width="4" d="M8 5v14m8-14v14"/>',
 replay:'<path d="M5 8a8 8 0 1 1-1 7M4 3v6h6"/>',
 view:'<path d="M2 12q10-15 20 0-10 15-20 0z"/><circle cx="12" cy="12" r="3"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 check:'<path d="m4 12 5 5L20 6"/>'
}
export const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>'
document.querySelectorAll('i').forEach(i=>i.outerHTML=icon(i.dataset.icon))
