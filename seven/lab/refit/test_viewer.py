"""Exercise every comparison and the navigation controls in Chromium."""

from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

here = Path(__file__).resolve().parent
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium"))
    for width in [1100, 375]:
        page = browser.new_page(viewport={"width": width, "height": 850})
        errors = []
        page.on("pageerror", lambda err: errors.append(str(err)))
        page.set_default_timeout(5000)
        page.set_content((here / "compare.html").read_text())
        page.wait_for_timeout(200)
        assert "447" in page.inner_text("#title")
        assert "1.98763" in page.inner_text("#d1")
        assert "0.12778" in page.inner_text("#bound")
        assert page.evaluate(
            "cases.filter(c=>c.lower>0).length===13 && cases.filter(c=>c.triple).length===53"
        )
        page.select_option("#sites", "557")
        assert "557" in page.inner_text("#title")
        assert "0.1036" in page.inner_text("#d0")
        assert "1.000000" in page.inner_text("#d1")
        assert page.evaluate("document.documentElement.scrollWidth") == width
        assert page.locator("#rim button").count() == 385
        page.evaluate("""()=>{
          for(const c of cases) {
            select(c)
            if (!el('title').textContent.startsWith('Site '+c.i) ||
              !c.models.every((m,j)=>m.T.filter(t=>t.includes(m.labels[0])).length===c.counts[j]
              && m.labels.every(k=>k>=0 && k<m.P.length)
              && m.T.every(f=>f.every(k=>k>=0 && k<m.P.length)))) throw Error(c.i)
            if(c.lower && !(distance(c.models[1])>=Math.sqrt(3)+2*c.lower/1e8))throw Error(c.i)
            if(c.anchors.length && c.models[1].anchors.length!==2)throw Error(c.i)
            if(c.models[1].added.filter((on,k)=>on&&c.models[1].T[k].includes(c.models[1].labels[0])).length!==c.faces.length)throw Error(c.i)
          }
        }""")
        for group in page.locator("#filters button").all():
            group.click()
            assert page.evaluate(
                "list.length>0 && list.includes(selected) && list.every(groups[[...el('filters').children].indexOf(el('filters').querySelector('[aria-pressed=true]'))][1])"
            )
            site = page.input_value("#sites")
            page.click("#next")
            page.click("#prev")
            assert page.input_value("#sites") == site
        page.click('#rim button[value="332"]')
        assert "332" in page.inner_text("#title") and "complete" in page.inner_text("#title")
        page.select_option("#sites", "246")
        assert "246" in page.inner_text("#title")
        page.click("#closest")
        assert "403" in page.inner_text("#title") and "open" in page.inner_text("#title")
        for control in ["#context", "#chord", "#reset"]:
            page.click(control)
        page.locator("#oldmesh").press("ArrowLeft")
        page.wait_for_timeout(200)
        for canvas in ["#mesh", "#oldmesh"]:
            assert page.locator(canvas).evaluate("""cv => cv.getContext('2d')
                .getImageData(0,0,cv.width,cv.height).data.some(x=>x!==0)""")
        assert not errors, errors
        print("385 sites and controls passed at", width, "px")
        page.close()
    browser.close()
