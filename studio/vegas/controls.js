const icons={
 sound:'<path d="M4 10h3l5-5v14l-5-5H4zm12-2q4 4 0 8m2-11q7 7 0 14"/>',
 silent:'<path d="M4 10h3l5-5v14l-5-5H4zm12-1 6 6m0-6-6 6"/>',
 eye:'<path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>',
 eyeOff:'<path d="M3 3l18 18M9 5Q16 3 22 12l-3 4m-3 2Q9 22 2 12l3-4m5 2a3 3 0 0 0 4 4"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4L19 5"/>',
 moon:'<path d="M21 13.5A9 9 0 1 1 10.5 3a7 7 0 0 0 10.5 10.5Z"/>',
 full:'<path d="M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5"/>',
 exit:'<path d="M8 4v5H3m18 0h-5V4M3 15h5v5m8 0v-5h5"/>',
 info:'<circle cx="12" cy="12" r="9.5"/><path d="M11 11h1v5h1m-1-9v.5"/>',
 orbit:'<circle cx="12" cy="12" r="7.6"/><path d="M4 11C-4 18 5 19 14 15s12-12 3-9"/>',
 fly:'<path d="M2 4h14M9 4v4M3 8h8l4 4 6-2V7m-6 5-3 4H5a4 4 0 0 1-4-4zM5 16v4m6-4v4M2 20h13m-8-12v4H1"/>',
 drive:'<path d="m4 10 2.2-5h11.6L20 10m-16 0h16l1.5 2v5h-19v-5zM5 17v2m14-2v2M6 13h2m8 0h2"/>',
 wingsuit:'<circle cx="12" cy="4" r="2"/><path d="M9 7 2 5l1 6 6 3-1 7 4-2 4 2-1-7 6-3 1-6-7 2-3 4zM3 8l6 3m12-3-6 3m-3 1v7"/>',
 chute:'<path d="M2 12a10 10 0 0 1 20 0Q19 9 16 12Q12 9 8 12Q5 9 2 12ZM8 12C8 6 10 2 12 2s4 4 4 10M2 12l9 8m11-8-9 8m-5-8 3 8m5-8-3 8"/><circle cx="12" cy="21" r="1.3"/>',
 walk:'<circle cx="14" cy="4" r="2"/><path d="m5 13 2-4 5-1.5 3 4.5 4 1m-7-5.5-2 7 4 2 2.5 5M10 15l-1.5 4L5 22"/>',
 pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.75"/>',
 up:'<path d="m5 15 7-7 7 7"/>',plus:'<path d="M5 12h14m-7-7v14"/>',minus:'<path d="M5 12h14"/>',
 reset:'<path d="M3 10a9 9 0 1 1 1.5 7M3 4v6h6"/>',
 play:'<path d="M5 4a1 1 0 0 1 2-1l14 8a1 1 0 0 1 0 2L7 21a1 1 0 0 1-2-1Z"/>',
 pause:'<path d="M5 4h5v16H5zm9 0h5v16h-5z"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',right:'<path d="m9 5 7 7-7 7"/>',
 swap:'<path d="M3 7h17m-4-4 4 4-4 4M21 17H4m4-4-4 4 4 4"/>'
}
export const $=id=>document.getElementById(id)
export const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+icons[name]+'</svg>'
export function label(id,text){
 const b=$(id)
 b.title=text;b.setAttribute('aria-label',text)
}
for(const b of document.querySelectorAll('[data-icon]')){
 b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon))
 if(b.ariaLabel)b.title=b.ariaLabel
}
for(const dialog of document.querySelectorAll('dialog')){
 dialog.querySelector('button').onclick=()=>dialog.close()
 dialog.onclick=e=>{
  const r=dialog.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
 }
}
for(const a of $('guide').querySelectorAll('a[href^=https]')){
 a.target='_blank';a.rel='noopener'
}
$('info').onclick=()=>$('guide').showModal()
if(document.fullscreenEnabled){
 $('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
 document.onfullscreenchange=()=>{
  $('full').innerHTML=icon(document.fullscreenElement?'exit':'full')
  label('full',document.fullscreenElement?'Exit fullscreen':'Enter fullscreen')
 }
}else $('full').hidden=true

// name, setback along boulevard, lateral camera offset, yaw, pitch, eye height
export const spots={
 sign:['Welcome sign',17,0,0,.17],
 heliport:['Airport helipads',-19,461,2.96,-.21,6.5],
 mandalay:['Mandalay Bay',298,-15,-.61,.25,39],
 luxor:['Luxor',286,-16,-.78,.15,75],
 excalibur:['Excalibur',300,-10,-.59,.08,54],
 ny:['New York-New York',244,-11,-.58,.24,38],
 mgm:['MGM Grand',140,2,.17,.22],
 aria:['ARIA',240,-9,-.91,.14,111],
 cosmo:['The Cosmopolitan',203,-14,-.33,.43],
 balloon:['Paris balloon',83,10,.2,.32],
 paris:['Eiffel Tower',133,-10,.45,.55],
 bellagio:['Bellagio',160,-13,-.93,.22,16],
 caesars:['Caesars Palace',248,-4,-.66,.18,49],
 flamingo:['Flamingo',15.4,10,Math.PI/2,.126],
 wheel:['High Roller',380,5,.79,.005,195],
 venice:['The Venetian',134,13,.19,.35],
 sphere:['Sphere',372,10,1.27,.025,288],
 palazzo:['The Palazzo',302,4,.54,.19,134],
 wynn:['Wynn',266,12,.64,.34,55],
 encore:['Encore',261,12,.5,.29,50],
 resorts:['Resorts World',314,0,-.62,.29,33],
 fontaine:['Fontainebleau',302,12,.42,.33],
 strat:['The STRAT',392,-15,-.07,.49]
}
