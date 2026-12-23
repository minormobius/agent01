from playwright.sync_api import sync_playwright
from pathlib import Path

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox"])
    for width in (1160, 375):
        p = b.new_page(viewport=dict(width=width, height=940), device_scale_factor=1.6)
        errors = []
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.set_default_timeout(4800)
        p.set_content(Path("paper.html").read_text())
        p.wait_for_timeout(270)
        assert not errors, errors
        assert p.evaluate("document.documentElement.scrollWidth") == width
        p.screenshot(path="screen%d.png" % width, full_page=True, scale="css")

        def btn(n, k):
            p.click('[data-%s="%d"]' % (n, k))

        assert "Site 297" == p.inner_text("#name")
        assert "1.93364" in p.inner_text("#sequence")
        p.locator("#oldmesh").screenshot(path=f"before{width}.png")
        p.locator("#mesh").screenshot(path=f"after{width}.png")
        if width == 1160:
            p.locator("#map").screenshot(path="fig-map.png")
            p.add_style_tag(
                content=".stage{background: white} .pair,.hint{visibility:hidden} #compare.dual #oldmesh{border:0}"
            )
            p.wait_for_timeout(150)
            p.locator("#oldmesh").screenshot(path="fig-before.png")
            p.locator("#mesh").screenshot(path="fig-after.png")

        def click(s):
            p.locator("#tools button").get_by_text(s, exact=True).click()

        click("Next closure")
        click("Neighbors")
        click("Fan only")
        p.evaluate(
            """()=>{for(let j=385;j>0;j--){setVal(j);if(visible.length!==counts[j-1]||oldScene.T.length!==old[j-1])throw Error(j)}}"""
        )
        p.select_option("#siteid", "297")
        p.click("#closegap")
        assert "1.00101" in p.inner_text("#sequence")
        p.click("#gap")
        p.click("#metric")
        p.click("#wide")
        assert "Site 297" == p.inner_text("#name")
        btn("m", 0)
        assert p.evaluate("visible.length===T.length")
        click("Previous")
        assert p.evaluate("visible.length") == 2544
        click("Refit")
        p.wait_for_timeout(160)
        if width == 1160:
            p.locator("#mesh").screenshot(path="fig-frame.png")
        btn("m", 1)
        assert p.evaluate(
            """()=>[1,2,3,4,5,6].map(i=>{setVal(i);return visible.length===actual[i]}).every(Boolean)"""
        )
        click("Band only")
        assert p.evaluate("visible.length===T.length-1482")
        btn("m", 2)
        click("Path")
        p.evaluate(
            """()=>{for(let j=69;j>0;j--){setVal(j);if(path[0]!==0||path.at(-1)!==0||path.length>19)throw Error(j)}}"""
        )
        click("Strip")
        p.evaluate(
            """()=>{for(let j=69;j>0;j--){setVal(j);if(visible.length!==strips[j-1][1]-strips[j-1][0])throw Error(j)}}"""
        )
        btn("m", 3)
        p.click("#map", position={"x": 3, "y": 4})
        p.click("#frommap")
        assert p.evaluate("fan") == 0
        p.click("#next")
        p.click("#prev")
        p.click("#fit")
        assert not errors, errors
        assert p.evaluate("document.documentElement.scrollWidth") == width
        print("PASS", width, "px. Six rings, 69 bridges and 385 paired fans.")
        p.close()
    b.close()
