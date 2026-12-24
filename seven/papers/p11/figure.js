const rows = JSON.parse(document.getElementById('data').textContent)
const el = id => document.getElementById(id)
const power = el('power')
const fmt = n => (n/1e10).toFixed(10)
let mode = 0

function choose(index) {
  const [s,eta,count] = rows[index]
  el('selected').textContent = (s/1e9).toFixed(9)
  el('eta').textContent = (eta/1e12).toFixed(12).replace(/0+$/,'')
  el('boxes').textContent = count.toLocaleString('en-US')
  Array.from(el('grid').children).forEach((b,j) => b.setAttribute('aria-pressed',j===index))
}
rows.forEach(([s],i) => {
  const b=document.createElement('button')
  b.type='button'
  b.textContent = i===0 ? 'A' : i===1 ? 'B' : (s/1e9).toFixed(4).replace(/0+$/,'').replace(/\.$/,'')
  b.setAttribute('aria-label','Exponent '+(s/1e9).toFixed(9))
  b.title=(s/1e9).toFixed(9)
  b.onclick=()=>choose(i)
  el('grid').append(b)
})
function render() {
  const lo=rows[mode][0]-1, n=Number(power.value)
  el('fail').textContent=(lo/1e9).toFixed(9)
  el('pass').textContent=((lo+1)/1e9).toFixed(9)
  const value=fmt(10*lo+n)
  el('powerOut').value=value
  power.setAttribute('aria-valuetext',value)
  document.querySelector('.range').style.setProperty('--pin',((n+20)*2)+'%')
  const which=mode ? 'a margin of 0.001' : 'a positive sum'
  el('comment').textContent=n<=0 ? 'The explicit triangle in Section 7 fails the test for '+which+' here.' :
    n<10 ? 'Unresolved. The two calculations leave this billionth open.' :
    'Every nonstationary face has '+which+' here. The sheet conclusion also requires the fold hypothesis.'
}
function change(i) {
  mode=i
  el('zero').setAttribute('aria-pressed',mode===0)
  el('strict').setAttribute('aria-pressed',mode===1)
  power.value=10
  choose(i)
  render()
}
el('zero').onclick=()=>change(0)
el('strict').onclick=()=>change(1)
el('fail').onclick=()=>{power.value=0;render()}
el('pass').onclick=()=>{power.value=10;render()}
power.oninput=render
change(0)
