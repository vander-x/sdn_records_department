// 200% zoom / 320px reflow and typography checks on the loaded dashboard.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startStaticServer, launchPage, wait } from './harness.mjs';
import { makeSamplePermalink, COMPLETED_STATS } from './fixtures.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const artifactsDir = process.env.ARTIFACTS_DIR || path.join(root, 'test-artifacts');
fs.mkdirSync(artifactsDir, { recursive: true });
const { server, baseUrl } = await startStaticServer(root);
const page = await launchPage({ url: 'about:blank', width: 1440, height: 1000 });
try {
    await page.navigate(await makeSamplePermalink(baseUrl, COMPLETED_STATS));
    await wait(250);

    // 200% browser zoom on a 1440px desktop -> 720 CSS px viewport.
    await page.setViewport(720, 500, false);
    await page.send('Emulation.setDeviceMetricsOverride', { width: 720, height: 500, deviceScaleFactor: 2, mobile: false });
    await wait(200);
    const zoomChecks = [];
    for (const tab of ['profile-analysis', 'career-milestones', 'interpersonal', 'trophy-case', 'dialogue-choices', 'official-use-only']) {
        await page.evalJs(`document.querySelector('.paper-tab[data-tab="${tab}"]')?.click()`);
        await wait(150);
        const m = JSON.parse(await page.evalJs(`JSON.stringify({
            tab: document.querySelector('.paper-tab.active')?.dataset.tab,
            innerWidth: window.innerWidth,
            scrollWidth: document.documentElement.scrollWidth,
            bodyScroll: document.body.scrollWidth,
        })`));
        zoomChecks.push(m);
        assert.ok(m.scrollWidth <= m.innerWidth + 1, `200% zoom overflow on ${tab}: ${m.scrollWidth} > ${m.innerWidth}`);
    }
    await page.evalJs(`document.querySelector('.paper-tab[data-tab="profile-analysis"]')?.click(); window.scrollTo(0,0)`);
    await wait(150);
    await page.screenshot(path.join(artifactsDir, 'zoom-200-summary.png'));

    // 320 CSS px reflow (WCAG 1.4.10 equivalent viewport).
    await page.send('Emulation.clearDeviceMetricsOverride');
    await page.setViewport(320, 640, true);
    await wait(200);
    const reflowChecks = [];
    for (const tab of ['profile-analysis', 'career-milestones', 'interpersonal', 'trophy-case', 'dialogue-choices', 'official-use-only']) {
        await page.evalJs(`document.querySelector('.paper-tab[data-tab="${tab}"]')?.click()`);
        await wait(150);
        const m = JSON.parse(await page.evalJs(`JSON.stringify({
            tab: document.querySelector('.paper-tab.active')?.dataset.tab,
            innerWidth: window.innerWidth,
            scrollWidth: document.documentElement.scrollWidth,
        })`));
        reflowChecks.push(m);
        assert.ok(m.scrollWidth <= m.innerWidth + 1, `320px reflow overflow on ${tab}: ${m.scrollWidth} > ${m.innerWidth}`);
    }
    await page.evalJs(`document.querySelector('.paper-tab[data-tab="dialogue-choices"]')?.click(); document.querySelector('[data-choice-mode="planner"]')?.click()`);
    await wait(200);
    const plannerOverflow = await page.evalJs(`document.documentElement.scrollWidth - window.innerWidth`);
    assert.ok(plannerOverflow <= 1, `320px planner overflow: ${plannerOverflow}px`);
    await page.evalJs(`document.querySelector('.paper-tab[data-tab="profile-analysis"]')?.click(); window.scrollTo(0,0)`);
    await wait(150);
    await page.screenshot(path.join(artifactsDir, 'reflow-320-summary.png'));

    // Typography floor: tabs >= 11px, body copy >= 12px.
    const typography = JSON.parse(await page.evalJs(`JSON.stringify({
        tab: parseFloat(getComputedStyle(document.querySelector('.paper-tab')).fontSize),
        copy: parseFloat(getComputedStyle(document.querySelector('.analysis-copy')).fontSize),
        nextRow: parseFloat(getComputedStyle(document.querySelector('.debrief-tile-note, .analysis-copy')).fontSize),
    })`));
    assert.ok(typography.tab >= 11, `tab font too small: ${typography.tab}px`);
    assert.ok(typography.copy >= 12, `analysis copy too small: ${typography.copy}px`);

    assert.deepEqual(page.exceptions, [], `page exceptions: ${page.exceptions.join(' | ')}`);
    assert.deepEqual(page.consoleErrors, [], `console errors: ${page.consoleErrors.join(' | ')}`);
    console.log(`ok: zoom/reflow passed (200% zoom 6 tabs, 320px reflow 6 tabs + planner, tabs ${typography.tab}px / copy ${typography.copy}px)`);
} finally {
    await page.close();
    server.close();
}
