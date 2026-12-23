"""Check the offline comparison and all the certified intervals in Chromium."""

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
        assert "346" in page.inner_text("#title")
        assert "1.899051" in page.inner_text("#d0") and "1.731794" in page.inner_text("#d1")
        page.click("#ends")
        assert "1.000000" in page.inner_text("#d1")
        page.click("#anchors")
        page.select_option("#sites", "323")
        assert "1.684508" in page.inner_text("#d1")
        for k, n in enumerate([17, 11, 54, 1]):
            page.locator("#filters button").nth(k).click()
            assert page.locator("#sites option").count() == n
            if k == 1:
                assert "447" in page.inner_text("#title")
            assert page.evaluate("document.documentElement.scrollWidth") == width
            if n > 1:
                first = page.input_value("#sites")
                page.click("#next")
                page.click("#prev")
                assert page.input_value("#sites") == first
            page.evaluate("""()=>{
                for (const c of list) {
                    select(c)
                    if(!el('title').textContent.startsWith('Site '+c.i+' '))throw Error(c.i)
                    for (const [j,m] of c.models.entries()) {
                        if(!m.labels.every(h=>h>=0&&h<m.P.length)||
                           !m.T.flat().every(h=>h>=0&&h<m.P.length)) throw Error('IDs '+c.i)
                        const star=m.T.filter(t=>t.includes(m.labels[0]))
                        if(star.length!==(j?(c.face?7:6):(c.chain?2:6))) throw Error('star '+c.i)
                        if(!c.chain&&m.anchors.length!==2) throw Error('anchors '+c.i)
                        if(c.lower&&j===(c.face?0:1)&&distance(m)<=Math.sqrt(3)) throw Error('bound '+c.i)
                    }
                    display('ends')
                    if(c.face && Math.abs(distance(c.models[1])-1)>1e-9) throw Error('gap '+c.i)
                }
            }""")
        page.click("#test")
        assert page.is_visible("#range")
        assert page.evaluate("document.documentElement.scrollWidth") == width
        page.evaluate("""()=>{
          if(!testing||sweep.arcs.length!==54)throw Error('sweep')
          for(const [a,b,k] of sweep.arcs){
            const q=(a+b)/2
            el('range').value=String(q)
            trialView(el('mesh'),{theta:1.8,phi:.5,zoom:1,dx:0,dy:0},true)
            const expected=k?'Hits ('+sweep.obstacles[k-1].join(', ')+')':'Reversed at 410'
            if(el('d1').textContent!==expected)throw Error('interval '+a)
            for(const p of [p0,p1])if(Math.abs(Math.hypot(...sub(p,tip(q)))-1)>1e-9)throw Error(q)
          }
        }""")
        page.locator("#range").press("Home")
        page.wait_for_timeout(250)
        assert "Reversed" in page.inner_text("#d1")
        page.click("#test")
        assert "0.394279" in page.inner_text("#d1")
        page.click("#context")
        page.locator("#oldmesh").press("ArrowLeft")
        page.click("#reset")
        page.wait_for_timeout(250)
        for canvas in ["#mesh", "#oldmesh"]:
            assert page.locator(canvas).evaluate("""cv => cv.getContext('2d')
                .getImageData(0,0,cv.width,cv.height).data.some(x=>x!==0)""")
        assert not errors, errors
        print("83 sites and 54 intervals passed at", width, "px")
        page.close()
    browser.close()
