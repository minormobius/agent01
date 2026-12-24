const choices=[...document.querySelectorAll('.choice button')]
const paths=[
 ['M177 56Q245 141 313 56M177 192Q245 107 313 192','A to B, then C to D. Follow the curve from A and you return to A after visiting all four ends.'],
 ['M177 56Q264 124 177 192M313 56Q226 124 313 192','A to D, and B to C. Matching the outside pairing produces two separate loops.'],
 ['M177 56L313 192M177 192L313 56','A to C, and B to D. The endpoints alternate around the boundary, so the two paths must intersect.']
]
function render(i){
 choices.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 document.getElementById('inner').setAttribute('d',paths[i][0])
 document.getElementById('comment').textContent=paths[i][1]
}
choices.forEach((b,i)=>b.addEventListener('click',()=>render(i)))
render(0)
const anchors=[...document.querySelectorAll('.toc a')]
function scrollMark(){
 const visible=anchors.filter(a=>document.querySelector(a.hash)?.getBoundingClientRect().top<135)
 const active=visible.at(-1)||anchors[0]
 for(const a of anchors)a.classList.toggle('here',a===active)
}
addEventListener('scroll',scrollMark,{passive:true})
scrollMark()
