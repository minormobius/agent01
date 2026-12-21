#set document(title:"How much does thicker ice rise?", author:"Inventing Europa")
#let ink=rgb("#142f43")
#let linecol=rgb("#c4d6dd")
#let blue=rgb("#087674")
#let warm=rgb("#b74426")
#let atlas="https://eu.mino.mobi/map/"
#let ref(url,body)=text(fill:blue)[#link(url)[#underline(body)]]
#let small(x)=text(font:"Noto Sans",size:8.9pt,fill:rgb("#425d71"),x)
#let label(x)=text(font:"Noto Sans",size:8.5pt,weight:700,fill:blue,tracking:0.6pt,x)
#let head(x)=block(above:14pt,below:7pt)[#text(size:12pt,weight:650,font:"Noto Sans",fill:blue,x)]
#let tit(x)=block(above:6pt,below:9pt)[#text(size:25pt,weight:700,x)]
#let key(x)=block(fill:rgb("#e9f5f4"),inset:10pt,stroke:(left:2pt+blue),width:100%)[#text(font:"Noto Sans",size:10pt,x)]
#set page(paper:"a4",margin:(x:19mm,y:21mm),
header:[#label[INVENTING EUROPA] #h(1fr) #small[MODEL NOTE   /   21 DEC 2026]
#line(length:100%,stroke:.55pt+linecol)],
footer:context [#line(length:100%,stroke:.55pt+linecol)
#small[Flexural isostasy   ·   Supplement to working draft 0.4] #h(1fr) #label[#counter(page).display()  /  2]])
#set text(font:"Libertinus Serif",size:11.6pt,fill:ink,lang:"en")
#set par(leading:6.5pt,spacing:9pt)
#label[01   /   GEOMETRY]
#tit[How much does thicker ice rise?]
#key[Where the shell thickens from below, a floating column stands 83 m higher for each extra kilometre of ice. Elastic support can reduce that rise. The width of the feature matters as much as its height.]
#head[The same thickness contrast at different wavelengths]
A broad swell lifts an elastic plate more readily than a narrow bump. For an effective elastic thickness of 2 km, a sinusoidal perturbation with 1 km amplitude raises the surface by 36.5 m at a wavelength of 50 km and 76.9 m at 100 km. Try the #ref(atlas+"?layer=flex&te=2&guide=1")[interactive cross-section].
#let trace(te, col) = {
  let points = range(0,401).map(i=>{
    let w=10*calc.pow(40,i/400)
    let h=1/(1+calc.pow(31.6032782634*calc.pow(te,0.75)/w,4))
    (i*1pt, (1-h)*107pt)
  })
  curve(curve.move(points.first()),..points.slice(1).map(p=>curve.line(p)),stroke:1.8pt+col)
}
#align(center)[#box(width:465pt,height:160pt)[
 #for (t,s) in ((0,[83 m]),(.5,[41.5 m]),(1,[0 m])) {
   place(top+left,dx:44pt,dy:21pt+107pt*t,line(length:400pt,stroke:.5pt+linecol))
   place(top+left,dx:1pt,dy:17pt+107pt*t,small(s))
 }
 #for k in (10,25,50,100,200,400) {
   let x = 44pt+400pt*calc.ln(k/10)/calc.ln(40)
   place(top+left,dx:x,dy:21pt,line(end:(0pt,107pt),stroke:.5pt+linecol))
   place(top+left,dx:x - 18pt,dy:136pt,box(width:36pt,align(center,small[#k km])))
 }
 #for (i,te,c) in ((0,1,rgb("#5088b2")),(1,2,blue),(2,5,warm),(3,10,ink)) {
   place(top+left,dx:44pt,dy:21pt,trace(te,c))
   place(top+left,dx:44pt+102pt*i,dy:1pt,text(font:"Noto Sans",size:9pt,weight:700,fill:c)[#te km lid])
 }
]]
#small[Predicted surface rise against wavelength on a logarithmic axis. The plateau at 83 m is the floating limit. Curves use the continuous plate equation. The global grid cannot resolve the shortest waves shown.]
#head[From basal growth to surface relief]
Let $Delta H$ be the thickness anomaly and $z$ the outward surface shift. The extra submerged ice displaces $rho_w g (Delta H - z)$ in pressure units, while the extra ice weighs $rho_i g Delta H$ per area. Balancing their difference against the bending load gives
$ D nabla^4 z + rho_w g z = (rho_w - rho_i) g Delta H, quad D = (E T_e^3)/(12 (1 - nu^2)). $
We take $rho_i=917$ and $rho_w=1000$ kg/m³, $g=1.315$ m/s², Young’s modulus $E=9$ GPa and Poisson’s ratio $nu=0.33$. Effective elastic thickness $T_e$ parametrizes rigidity. It need not equal total ice thickness. At wavelength $lambda$, the fraction of floating rise is $1/(1+(lambda_(50)/lambda)^4)$, with $lambda_(50)=2 pi (D/(rho_w g))^(1/4)$.
#head[Which boundaries move?]
The #ref(atlas+"?layer=flex&te=2")[map] holds the seafloor fixed and shifts both ice interfaces by $z$ from their generated positions. The base anomaly is $z-Delta H$ and the water column changes by $z$. A superposition of waves can raise an individual point relative to free flotation even as the overall relief weakens. At the #ref(atlas+"?layer=flex&te=2&view=9,86,4&pin=8.981645,85.720824")[Conamara pin] for early draw 110, the prediction changes from +157.1 to +159.3 m. Both are anomalies relative to the model mean.
#head[How well is the plate resolved?]
The map uses a spherical Laplacian twice on a 540 × 270 grid with cells about 18 km wide at the equator. A test with a degree-60 spherical harmonic gave maximum errors of 8.02%, 1.95% and 0.48% of input amplitude on grids 270, 540 and 1,080 cells wide. The 1 km lid’s half-response wavelength of 31.6 km falls below two equatorial cells. The shortest waves require a finer grid.
#pagebreak()
#label[02   /   STEREO TEST]
#tit[Can the surveys distinguish bending?]
#key[The apparent improvement is small. A control that simply rescales the floating relief performs about as well. The available stereo comparison gives us no convincing estimate of elastic thickness.]
#head[The comparison]
We regenerated 540 paired histories with early and late tidal onset. For each of 1,080 endpoints we tested five fixed elastic thicknesses. We intersected valid pixels from ten archived Galileo stereo grids with the ⅔° atlas cells by spherical area. Five surveys had at least two cells with at least half their area observed. The 92 retained cells cover 21,984 km² of valid data.

We removed one area-weighted mean per survey from each field, then pooled squared differences by valid area. A constant height within each survey gives a root mean square error (RMSE) of 99.69 m. The Conamara detail lies inside one model cell. Its measured heights constrain the walkthrough by construction and contribute no within-survey contrast at this scale.
#let rows=csv("summary.csv",row-type:dictionary).filter(r=>r.case=="main")
#let val(x)=str(calc.round(float(x),digits:2))
#block(above:9pt,below:6pt)[
#set text(font:"Noto Sans",size:9pt)
#table(columns:(auto,1fr,1fr,1fr,1fr,1fr),align:(left,right,right,right,right,right),
inset:(x:5pt,y:6pt),stroke:(x,y)=>(bottom:.45pt+linecol),fill:(x,y)=>if y==0 {rgb("#e9f5f4")},
[*Elastic lid*],[*Draw 110*],[*Median*],[*Beats flat*],[*Beats free*],[*Beats scaled*],
..rows.enumerate().map(((i,r))=>{
 ([#r.te_km km],[#val(r.draw110_m) m],[#val(r.median_m) m],[#r.better_than_flat],if i==0 {[—]} else {[#r.better_than_free]},if i==0 {[—]} else {[#r.better_than_scaled]})
}).flatten())]
#small[Draw 110 uses early onset. The first two numerical columns give RMSE. Counts show strictly smaller errors than a constant per survey, free flotation, or the amplitude control. Each count has 1,080 possible endpoints. Paired histories share a landscape. These counts have no probability interpretation.]
#head[An amplitude control changes the interpretation]
For each endpoint, we scaled the free-floating prediction to the root mean square amplitude of the corresponding flexed field over the same area after centering. This uses no measured heights to choose the multiplier. At 2 km the median paired error falls by 0.104 m against free flotation, but rises by 0.035 m against this control. Without Agenor Linea, early draw 110 gives 61.61 m against a flat baseline of 58.93 m. A good regional slope match can dominate the pooled score.
#head[Limits and next observation]
The plate bends on a spherical grid with uniform rigidity. We omit membrane stress, faults, density gradients, self-gravity, relaxation and tidal heave. The existing ocean circulation and ice motion calculations retain their own geometry. Independent ice thickness contrasts and heights at the same wavelengths and with a common gravity reference would give a more discriminating test.

Individual paired ridges are below the grid scale. #ref("https://doi.org/10.1038/s41467-022-29458-3")[Culberg et al. (2022)] describe a Greenland example consistent with a shallow water sheet freezing, developing a central plug and lifting the flanks. #ref("https://doi.org/10.1029/2000JE001476")[Nimmo and Gaidos (2002)] model heating by lateral slip. Neither mechanism is resolved by this calculation.
#small[Sources and replay  ·  #ref(atlas+"isostasy.zip")[Code and results]  ·  #ref("https://eu.mino.mobi/paper/europa.zip")[Draft 0.4 data]  ·  #ref("https://doi.org/10.3390/rs13245097")[Bland et al.]  ·  #ref("https://doi.org/10.17632/fdzhc3wywr.1")[Steinbrügge v1, CC BY 4.0]  ·  #ref("https://doi.org/10.1016/j.icarus.2005.06.019")[Ridge loading]]
