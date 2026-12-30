#!/usr/bin/env python3
"""Playwright Chromium QA & screenshot verification for Typography Studio (#014).
Usage:
  python3 apps/typography-studio/tests/verify_studio.py [--shots <dir>]
Author: gemini (Antigravity) · 2026-12-20
"""
import argparse
import functools
import http.server
import json
import os
import re
import socketserver
import sys
import threading
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../.."))
DEFAULT_SHOTS = os.path.abspath(os.path.join(ROOT, "../ai-brains/projects/design-catalog/handoff/reports/2026-12-20-gemini-typography-studio-shots"))


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def start_server():
    handler = functools.partial(QuietHandler, directory=ROOT)
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd, port


def wait_settled(page, timeout_ms=25000):
    page.wait_for_function(
        "() => { const b = document.getElementById('font-status-box'); return b && ['loaded', 'partial', 'failed'].includes(b.dataset.status); }",
        timeout=timeout_ms,
    )
    page.evaluate("() => document.fonts.ready")
    page.wait_for_timeout(200)


def platform_fonts(cdp, page, selector):
    doc_node = cdp.send("DOM.getDocument")["root"]
    node_id = cdp.send("DOM.querySelector", {"nodeId": doc_node["nodeId"], "selector": selector})["nodeId"]
    if not node_id:
        return []
    return cdp.send("CSS.getPlatformFontsForNode", {"nodeId": node_id}).get("fonts", [])


def check_fixture_sync():
    with open(os.path.join(ROOT, "apps/typography-studio/fixtures/specimens.json"), encoding="utf-8") as f:
        fixture = json.load(f)
    with open(os.path.join(ROOT, "apps/typography-studio/index.html"), encoding="utf-8") as f:
        html = f.read()
    m = re.search(r'<script id="specimens-data" type="application/json">(.*?)</script>', html, re.S)
    assert m, "Missing inline specimens-data script"
    inline = json.loads(m.group(1))
    assert fixture == inline, "fixtures/specimens.json and inline specimens-data differ"
    print("OK  fixture sync (specimens.json == inline)")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--shots", default=DEFAULT_SHOTS)
    args = parser.parse_args()
    os.makedirs(args.shots, exist_ok=True)

    check_fixture_sync()
    httpd, port = start_server()
    url = f"http://127.0.0.1:{port}/apps/typography-studio/index.html"

    errors = []
    report = {"presets": {}, "viewports": {}, "checks": []}

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            context = browser.new_context(viewport={"width": 1440, "height": 900})
            page = context.new_page()
            cdp = context.new_cdp_session(page)
            cdp.send("DOM.enable")
            cdp.send("CSS.enable")

            page.on("pageerror", lambda err: errors.append(f"pageerror: {err}"))
            page.on("console", lambda msg: errors.append(f"console.error: {msg.text}") if msg.type == "error" else None)

            page.goto(url, wait_until="domcontentloaded", timeout=30000)
            wait_settled(page)

            # 1. Verify starts on the shared default (azuma-default)
            state = page.evaluate("() => window.TypographyStudio.getState()")
            assert state["typography"]["presetId"] == "azuma-default", f"Expected azuma-default start, got {state['typography']['presetId']}"
            assert page.locator("#font-status-box").get_attribute("data-status") == "loaded", page.locator("#font-status-detail").inner_text()
            report["checks"].append("starts-on-default: OK")

            # Capture baseline locked preview box metrics (color, padding, margins)
            base_box = page.evaluate("""() => {
                const root = document.getElementById('preview-root');
                const p = document.querySelector('.sp-article p[data-tk-role="body"]');
                const h2 = document.querySelector('.sp-article h2[data-tk-role="title"]');
                const rs = getComputedStyle(root);
                const ps = getComputedStyle(p);
                const hs = getComputedStyle(h2);
                return {
                    pvBg: rs.backgroundColor,
                    pvColor: rs.color,
                    pvPadLeft: rs.paddingLeft,
                    pvPadTop: rs.paddingTop,
                    pMargin: ps.margin,
                    pColor: ps.color,
                    h2Margin: hs.margin,
                };
            }""")

            # 2. Test all 10 presets, font settlement, platform fonts, and locked spacing/color
            preset_ids = page.evaluate("() => window.TypographyKit.listPresets().map(p => p.id)")
            assert len(preset_ids) == 10
            shot_presets = {
                "original",
                "zen-kaku-current-latin",
                "technical-intelligence",
                "swiss-minimal",
                "experimental-editorial",
            }
            # 調整パネルは1つで、書体・役割・保存はタブ（2026-12-30）。先にタブを開く
            tab = lambda name: page.locator(f'#tyt-{name}').click()
            tab("pair")
            for pid in preset_ids:
                page.locator(f'[data-preset="{pid}"]').click()
                wait_settled(page)
                status = page.locator("#font-status-box").get_attribute("data-status")
                detail = page.locator("#font-status-detail").inner_text()
                assert status == "loaded", f"Preset {pid} failed to load all fonts: {status} ({detail})"
                assert not page.locator("#badge-custom").is_visible(), f"Preset {pid}: custom badge must be hidden"

                # Verify locked preview colors & margins unchanged
                cur_box = page.evaluate("""() => {
                    const root = document.getElementById('preview-root');
                    const p = document.querySelector('.sp-article p[data-tk-role="body"]');
                    const h2 = document.querySelector('.sp-article h2[data-tk-role="title"]');
                    const rs = getComputedStyle(root);
                    const ps = getComputedStyle(p);
                    const hs = getComputedStyle(h2);
                    return {
                        pvBg: rs.backgroundColor,
                        pvColor: rs.color,
                        pvPadLeft: rs.paddingLeft,
                        pvPadTop: rs.paddingTop,
                        pMargin: ps.margin,
                        pColor: ps.color,
                        h2Margin: hs.margin,
                    };
                }""")
                assert cur_box == base_box, f"Preset {pid} altered preview color/spacing: {cur_box} != {base_box}"

                # CDP platform fonts on mixed-script body and title
                body_pf = platform_fonts(cdp, page, '.sp-article p[data-tk-role="body"]')
                title_pf = platform_fonts(cdp, page, '.sp-headline h2[data-tk-role="title"]')
                meta_pf = platform_fonts(cdp, page, '.sp-headline p[data-tk-role="meta"]')
                resolved = page.evaluate("() => window.TypographyStudio.getResolved()")
                report["presets"][pid] = {
                    "status": status,
                    "bodyComputed": page.evaluate("() => { const s = getComputedStyle(document.querySelector('.sp-article p[data-tk-role=\"body\"]')); return { fontFamily: s.fontFamily, fontWeight: s.fontWeight, fontSize: s.fontSize, lineHeight: s.lineHeight, letterSpacing: s.letterSpacing }; }"),
                    "bodyPlatformFonts": body_pf,
                    "titlePlatformFonts": title_pf,
                    "metaPlatformFonts": meta_pf,
                    "compositePairs": resolved["compositePairs"],
                }

                # Check expected body lineHeight = 28px (16 * 1.75)
                assert report["presets"][pid]["bodyComputed"]["lineHeight"] == "28px", f"{pid}: expected 28px lineHeight"

                # Check actual loaded family names appear in platform fonts (not pure system fallback)
                expected_ja = resolved["roles"]["body"]["ja"]["family"]
                expected_lat = resolved["roles"]["body"]["latin"]["family"]
                body_families = " ".join(f["familyName"] for f in body_pf)
                assert expected_ja in body_families, f"{pid}: expected JA font {expected_ja} in {body_pf}"
                if expected_lat != expected_ja:
                    assert expected_lat in body_families, f"{pid}: expected Latin font {expected_lat} in {body_pf}"

                # For split-weight presets check composite alias created
                if pid in ("zen-kaku-current-latin", "swiss-minimal"):
                    assert len(resolved["compositePairs"]) >= 1, f"{pid}: expected compositePairs"

                if pid in shot_presets:
                    page.screenshot(path=os.path.join(args.shots, f"studio-1440-{pid}.png"), full_page=True)
                    page.screenshot(path=os.path.join(args.shots, f"studio-1440-{pid}-top.png"), full_page=False)

                print(f"OK  preset {pid:24s} | body fonts={[(f['familyName'], f['glyphCount']) for f in body_pf]}")

            # 3. Contract check: JP-only change keeps Latin fixed, tracking 0 overrides
            page.locator('[data-preset="technical-intelligence"]').click()
            wait_settled(page)
            tab("role")
            page.locator('[data-role-tab="body"]').click()
            page.locator('#sel-ja-family-pick').click()
            page.locator('.pk-pop input').fill("zen kaku")
            page.locator('.pk-pop input').press("Enter")
            wait_settled(page)
            page.locator('#btn-track-zero').click()
            page.wait_for_timeout(120)
            res = page.evaluate("() => window.TypographyStudio.getResolved()")
            assert res["roles"]["body"]["latin"]["family"] == "IBM Plex Mono"
            assert res["roles"]["body"]["ja"]["family"] == "Zen Kaku Gothic New"
            assert res["roles"]["body"]["trackingEm"] == 0
            ls_comp = page.evaluate("() => getComputedStyle(document.querySelector('.sp-article p[data-tk-role=\"body\"]')).letterSpacing")
            assert ls_comp in ("normal", "0px"), f"Expected 0px tracking, got {ls_comp}"
            assert page.locator("#badge-custom").is_visible()
            report["checks"].append("jp-only-and-track-zero: OK")

            # 4. Current Latin Locked mode holds Original Latin across presets
            tab("pair")
            page.locator("#mode-locked").click()
            page.locator('[data-preset="experimental-editorial"]').click()
            wait_settled(page)
            res_locked = page.evaluate("() => window.TypographyStudio.getResolved()")
            orig = page.evaluate("() => window.TypographyKit.getOriginalSnapshot()")
            for r in ["title", "heading", "body", "caption", "meta"]:
                assert res_locked["roles"][r]["latin"]["family"] == orig["roles"][r]["latin"]["family"]
                assert res_locked["roles"][r]["latin"]["weight"] == orig["roles"][r]["latin"]["weight"]
            assert res_locked["roles"]["body"]["ja"]["family"] == "LINE Seed JP"
            assert page.locator("#sel-latin-family").is_disabled()
            tab("role")
            assert page.locator("#latin-lock-note").is_visible()
            report["checks"].append("current-latin-locked: OK")

            # 5. Reload persistence
            page.reload(wait_until="domcontentloaded")
            wait_settled(page)
            reloaded = page.evaluate("() => window.TypographyStudio.getState()")
            assert reloaded["typography"]["presetId"] == "experimental-editorial"
            assert reloaded["typography"]["mode"] == "current-latin-locked"
            assert reloaded["typography"]["effective"]["roles"]["body"]["ja"]["family"] == "LINE Seed JP"
            report["checks"].append("reload-persistence: OK")

            # 6. JSON import: reject broken & unknown schemaVersion while preserving current state
            tab("state")
            page.locator("#btn-open-io").click()
            page.locator("#io-text").fill("{broken json")
            page.locator("#btn-apply-json").click()
            assert "Invalid JSON" in page.locator("#dlg-msg").inner_text()
            assert page.evaluate("() => window.TypographyStudio.getState().typography.presetId") == "experimental-editorial"

            page.locator("#io-text").fill(json.dumps({"schemaVersion": 99, "typography": {"presetId": "original"}}))
            page.locator("#btn-apply-json").click()
            assert "UNSUPPORTED_SCHEMA_VERSION" in page.locator("#dlg-msg").inner_text()
            assert page.evaluate("() => window.TypographyStudio.getState().typography.presetId") == "experimental-editorial"

            page.locator("#io-text").fill(json.dumps({"schemaVersion": 1, "typography": {"presetId": "functional-clarity", "roles": {"body": {"ja": {"weight": 300}}}}}))
            page.locator("#btn-apply-json").click()
            assert "UNSUPPORTED_WEIGHT" in page.locator("#dlg-msg").inner_text()
            assert page.evaluate("() => window.TypographyStudio.getState().typography.presetId") == "experimental-editorial"

            # Valid import WITH sibling namespace {"color": {"seed": "#075056"}}
            imported_doc = {
                "schemaVersion": 1,
                "color": {"seed": "#075056", "keep": True},
                "typography": {
                    "presetId": "swiss-minimal",
                    "mode": "full-pair",
                    "roles": {"body": {"sizePx": 16, "lineHeight": 1.75, "trackingEm": 0}},
                },
            }
            page.locator("#io-text").fill(json.dumps(imported_doc))
            page.locator("#btn-apply-json").click()
            wait_settled(page)
            page.locator("#btn-close-io").click()
            after_import = page.evaluate("() => window.TypographyStudio.getState()")
            assert after_import["color"] == {"seed": "#075056", "keep": True}
            assert after_import["typography"]["presetId"] == "swiss-minimal"
            assert "color" in page.locator("#preserved-ns-hint").inner_text()

            # 7. Reset to default preserves sibling namespace + UI theme/lang
            init_lang = page.evaluate("() => document.documentElement.lang")
            toggled_lang = "ja" if init_lang == "en" else "en"
            page.locator("#btn-theme").click()
            assert page.evaluate("() => document.documentElement.dataset.theme") == "dark"
            page.locator("#btn-lang").click()
            assert page.evaluate("() => document.documentElement.lang") == toggled_lang
            tab("pair")
            page.locator("#btn-reset-original").click()
            wait_settled(page)
            after_reset = page.evaluate("() => window.TypographyStudio.getState()")
            assert after_reset["typography"]["presetId"] == "azuma-default"
            assert after_reset["color"] == {"seed": "#075056", "keep": True}
            assert page.evaluate("() => document.documentElement.dataset.theme") == "dark"
            assert page.evaluate("() => document.documentElement.lang") == toggled_lang
            report["checks"].append("json-validation-and-reset-isolation: OK")

            # Set light + JA for responsive screenshots
            page.locator("#btn-theme").click()
            if page.evaluate("() => document.documentElement.lang") != "ja":
                page.locator("#btn-lang").click()
            page.locator('[data-preset="zen-kaku-current-latin"]').click()
            wait_settled(page)

            # 8. Responsive viewports (390, 768, 1024 landscape, 1440)
            vps = [
                (390, 844, "390"),
                (768, 1024, "768"),
                (1024, 768, "1024-land"),
                (1440, 900, "1440"),
            ]
            for w, h, label in vps:
                page.set_viewport_size({"width": w, "height": h})
                page.wait_for_timeout(200)
                geom = page.evaluate("""() => {
                    const overflow = document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;
                    const topbar = document.querySelector('.topbar');
                    const btns = [...topbar.querySelectorAll('button')].map(b => b.getBoundingClientRect());
                    let collide = false;
                    for (let i = 0; i < btns.length; i++) {
                        for (let j = i + 1; j < btns.length; j++) {
                            const a = btns[i], b = btns[j];
                            if (!(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top)) {
                                collide = true;
                            }
                        }
                    }
                    return {
                        scrollWidth: document.documentElement.scrollWidth,
                        clientWidth: document.documentElement.clientWidth,
                        overflow,
                        headerCollide: collide,
                    };
                }""")
                report["viewports"][label] = geom
                assert not geom["overflow"], f"Horizontal overflow at {label}: {geom}"
                assert not geom["headerCollide"], f"Header collision at {label}"
                if label in ("390", "768", "1024-land"):
                    page.screenshot(path=os.path.join(args.shots, f"studio-{label}-zen-kaku.png"), full_page=False)
                print(f"OK  viewport {label:10s} | scrollWidth={geom['scrollWidth']} <= clientWidth={geom['clientWidth']}")

            # Capture Swiss Minimal at 390 and 1024 landscape for comparison
            page.locator('[data-preset="swiss-minimal"]').click()
            wait_settled(page)
            page.set_viewport_size({"width": 390, "height": 844})
            page.wait_for_timeout(150)
            page.screenshot(path=os.path.join(args.shots, "studio-390-swiss-minimal.png"), full_page=False)
            page.set_viewport_size({"width": 1024, "height": 768})
            page.wait_for_timeout(150)
            page.screenshot(path=os.path.join(args.shots, "studio-1024-land-swiss-minimal.png"), full_page=False)
            # Dark mode screenshot at 1440
            page.set_viewport_size({"width": 1440, "height": 900})
            page.locator("#btn-theme").click()
            page.wait_for_timeout(150)
            page.screenshot(path=os.path.join(args.shots, "studio-1440-swiss-minimal-dark.png"), full_page=False)

            context.close()

            # 9. Font load failure simulation in fresh isolated context
            fail_ctx = browser.new_context(viewport={"width": 1440, "height": 900})
            fail_page = fail_ctx.new_page()
            fail_errors = []
            fail_page.on("pageerror", lambda err: fail_errors.append(str(err)))
            fail_page.route("**://fonts.googleapis.com/**", lambda route: route.abort())
            fail_page.route("**://fonts.gstatic.com/**", lambda route: route.abort())
            fail_page.goto(url, wait_until="domcontentloaded", timeout=30000)
            wait_settled(fail_page)
            fail_status = fail_page.locator("#font-status-box").get_attribute("data-status")
            fail_detail = fail_page.locator("#font-status-detail").inner_text()
            assert fail_status in ("failed", "partial"), f"Expected failed/partial when Google Fonts blocked, got {fail_status}"
            assert not fail_errors, f"Uncaught page errors during font failure: {fail_errors}"
            report["checks"].append(f"font-load-failure-fallback: OK ({fail_status}: {fail_detail[:120]})")
            print(f"OK  font failure simulation | status={fail_status}")
            fail_ctx.close()

            browser.close()
    finally:
        httpd.shutdown()

    # Save JSON QA report alongside screenshots
    with open(os.path.join(args.shots, "qa-summary.json"), "w", encoding="utf-8") as f:
        json.dump(report, f, ensure_ascii=False, indent=2)
        f.write("\n")

    if errors:
        print("ERRORS FOUND:")
        for e in errors:
            print(" ", e)
        sys.exit(1)
    print("ALL PLAYWRIGHT CHECKS PASSED (0 console/page errors)")


if __name__ == "__main__":
    main()
