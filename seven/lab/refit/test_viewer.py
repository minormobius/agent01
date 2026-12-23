"""Optional browser smoke test. Requires Playwright and Chromium."""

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
        page.set_default_timeout(4000)
        page.set_content((here / "compare.html").read_text())
        page.wait_for_timeout(200)
        assert "557" in page.inner_text("#title")
        assert "0.1036" in page.inner_text("#d0")
        assert "1.000000" in page.inner_text("#d1")
        assert page.evaluate("document.documentElement.scrollWidth") == width
        for site in page.locator("#sites button").all():
            site.click()
            assert page.inner_text("#title").startswith("Site " + site.get_attribute("value"))
            assert page.evaluate(
                "selected.models.every((m,j) => m.T.filter(t=>t.includes(m.labels[0])).length===selected.counts[j])"
            )
        assert "403" in page.inner_text("#title") and "open" in page.inner_text("#title")
        for control in ["#context", "#chord", "#reset"]:
            page.click(control)
        page.locator("#oldmesh").press("ArrowLeft")
        page.wait_for_timeout(200)
        for canvas in ["#mesh", "#oldmesh"]:
            assert page.locator(canvas).evaluate("""cv => cv.getContext('2d')
                .getImageData(0,0,cv.width,cv.height).data.some(x=>x!==0)""")
        assert not errors, errors
        print("Viewer passed at", width, "px")
        page.close()
    browser.close()
