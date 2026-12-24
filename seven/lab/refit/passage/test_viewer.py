"""Check the comparison and the fold experiment in Chromium."""

from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

page_path = Path(__file__).resolve().with_name("compare.html")
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium"))
    for width in (1100, 375):
        page = browser.new_page(viewport=dict(width=width, height=850))
        page.set_default_timeout(5000)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.set_content(page_path.read_text())
        assert page.locator("#sites option").count() == 14
        assert page.inner_text("#title").startswith("Site 409 ")
        assert "0.394279" in page.inner_text("#d0") and "1.000000" in page.inner_text("#d1")
        page.evaluate("""()=>{
            const added=new Set()
            for (const c of sites) {
                select(c)
                if(!el('title').textContent.startsWith('Site '+c.i+' '))throw Error(c.i)
                for(const f of c.delta)added.add(f.join(','))
                for(const [j,m] of c.models.entries()){
                    if(![...m.labels,...m.T.flat()].every(k=>k>=0&&k<m.P.length))throw Error('IDs')
                    const star=m.T.filter(t=>t.includes(m.labels[0]))
                    if(star.length!==m.count)throw Error('fan '+c.i)
                    if(m.roles.filter(r=>r==='obstacle').length!==(c.i===409?3:0))throw Error('obstacles')
                    const count=m.roles.filter((r,k)=>r==='added'&&m.T[k].includes(m.labels[0])).length
                    if(count!==j*c.delta.length)throw Error('additions '+c.i)
                }
                if(c.delta.length!==c.models[1].count-c.models[0].count)throw Error(c.i)
            }
            if(added.size!==20)throw Error(added.size)
        }""")
        page.click("#join")
        for key in ["barriers", "context", "measure"]:
            button = page.locator("#" + key)
            before = button.get_attribute("aria-pressed")
            button.click()
            assert button.get_attribute("aria-pressed") != before
            button.click()
        page.locator("#oldmesh").press("ArrowLeft")
        page.click("#reset")
        page.click("#grow")
        assert page.is_visible("#fold")
        assert page.input_value("#angle") == "-2.893"
        assert "Rejected" in page.inner_text("#r0") and "Both positive" in page.inner_text("#r1")
        assert page.evaluate("document.documentElement.scrollWidth") == width
        page.evaluate("""()=>{
            for (let i=-90;i<=90;i++){
                el('angle').value=i
                el('angle').dispatchEvent(new Event('input'))
                if(el('r0').classList.contains('good'))throw Error(i)
                if(i===0&&el('r1').classList.contains('good'))throw Error('coincident faces')
            }
        }""")
        page.click("#actual")
        assert "Both positive" in page.inner_text("#r1")
        page.wait_for_function("""()=>{
            const cv=el('mesh'), d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data
            for(let i=0;i<d.length;i+=4)if(d[i]>150&&d[i+1]>80&&d[i+2]<75)return true
            return false
        }""")
        page.click("#more")
        assert not page.is_visible("#fold")
        page.click("#trial")
        assert page.is_visible("#tests") and page.input_value("#tests") == "251"
        assert "-0.256251" in page.inner_text("#d0") and "-0.193217" in page.inner_text("#d1")
        assert page.evaluate("document.documentElement.scrollWidth") == width
        page.click("#more")
        assert page.input_value("#tests") != "251"
        page.evaluate("""()=>{
            const used=new Set()
            if(data.tests.length!==19||data.metric.length!==7)throw Error('count')
            for(const c of data.tests){
                showTrial(c)
                for(const i of [c.a,c.b,c.i]){
                    if(used.has(i))throw Error('repeated vertex '+i)
                    used.add(i)
                }
                for(const m of selected.models){
                    if(!m.values.some(v=>v<0))throw Error('sign '+c.i)
                    for(const p of m.P.slice(0,3)){
                        if(Math.abs(Math.hypot(...sub(p,m.P[3]))-1)>1e-9)throw Error('unit '+c.i)
                    }
                }
            }
        }""")
        page.select_option("#tests", "251")
        page.click("#grow")
        page.select_option("#sites", "409")
        assert page.is_visible("#barriers")
        assert page.evaluate("document.documentElement.scrollWidth") == width
        assert not errors, errors
        print("14 fans, 20 additions, fold test and 38 branches passed at", width, "px")
        page.close()
    browser.close()
