const el = id => document.getElementById(id)
const power = el('power'), margin = el('margin')
const show = n => (n/10000).toFixed(4)
const tests = [
  ['All edge corrections',1554,1554],
  ['Linear in the angle',1659,1659],
  ['Earlier formula F₁',2886,2903],
  ['Current formula F₂',2594,2611]
]
const targets = [2612,2720,2834,2952,3075,3201]
const samples = ['0.0010205','0.0072300','0.0115413','0.0156798','0.0196384','0.0228464']
const buttons = targets.map(v => {
  const b = document.createElement('button')
  b.type = 'button'
  b.textContent = show(v)
  b.onclick = () => {power.value = v; render()}
  el('grid').append(b)
  return b
})
function render() {
  const n = Number(power.value)
  el('powerOut').value = show(n)
  power.setAttribute('aria-valuetext',show(n))
  el('bars').style.setProperty('--pos',(n/34)+'%')
  const k = margin.checked ? 2 : 1
  el('bars').innerHTML = tests.map(row => {
    const fails = n <= row[k]
    return '<div class="'+(fails?'active':'')+'"><div class="name"><span>'+row[0]+'</span><small>'+
      (fails?'Fails':'Open here')+' · '+show(row[k])+'</small></div><div class="track"><span style="width:'+
      (row[k]/34)+'%"></span></div></div>'
  }).join('')
  const i = targets.indexOf(n)
  buttons.forEach((b,j) => b.setAttribute('aria-pressed',j===i))
  let msg = ''
  if(i>=0) msg = 'At '+show(n)+', the smallest normalized F₂ value found was '+samples[i]+'. A proof needs a bound over every allowed face.'
  else if(n<=1554) msg = 'The twelve faces cancel every allowed edge correction. A proof here needs information beyond this single-face test.'
  else if(n<=1659) msg = 'The weighted pair defeats every correction linear in the inclination difference with the specified edge weights.'
  else if(n<=tests[3][k]) msg = 'Both formulas fail the selected test. Other formulas could still work.'
  else if(n<=tests[2][k]) msg = 'The earlier formula fails. The example for F₂ no longer decides the selected test.'
  else msg = 'These examples leave both formulas undecided here. Select a target to see the numerical search.'
  el('comment').textContent = msg
}
power.oninput = margin.onchange = render
el('reset').onclick = () => {power.value = 2600; margin.checked = true; render()}
render()
