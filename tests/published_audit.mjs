// Runs axe (WCAG 2.0/2.1 A+AA) and desktop/mobile screenshots in EN and PT-BR
// against the published GitHub Pages build.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchPage, wait } from './harness.mjs';
import { makeSamplePermalink, COMPLETED_STATS } from './fixtures.mjs';
import { loadAxeSource, runAxe, setLanguage } from './audit_utils.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const baseUrl = (process.env.BASE_URL || 'https://vander-x.github.io/sdn_records_department/').replace(/\/?$/, '/');
const artifactsDir = process.env.ARTIFACTS_DIR || path.join(root, 'test-artifacts-published');
fs.mkdirSync(artifactsDir, { recursive: true });

const axeSource = loadAxeSource(root);
const page = await launchPage({ url: 'about:blank', injectedScript: axeSource, width: 1440, height: 1000 });
const results = [];
async function audit(label) {
    results.push({ label, violations: await runAxe(page) });
}

try {
    for (const lang of ['en', 'pt-BR']) {
        await page.navigate(baseUrl);
        await setLanguage(page, lang);
        await audit(`${lang}:start-screen`);
        await page.evalJs(`window.scrollTo(0, 0)`);
        await page.screenshot(path.join(artifactsDir, `published-${lang}-start-desktop.png`));

        const permalink = await makeSamplePermalink(baseUrl, COMPLETED_STATS);
        await page.navigate(permalink);
        await setLanguage(page, lang);
        await audit(`${lang}:summary`);
        await page.evalJs(`document.getElementById('personaDetails')?.setAttribute('open',''); document.getElementById('profileExtras')?.setAttribute('open','')`);
        await wait(120);
        await audit(`${lang}:summary-expanded`);
        for (const tab of ['career-milestones', 'interpersonal', 'trophy-case', 'dialogue-choices', 'official-use-only']) {
            await page.evalJs(`document.querySelector('.paper-tab[data-tab="${tab}"]')?.click()`);
            await wait(120);
            await audit(`${lang}:tab-${tab}`);
        }
        await page.evalJs(`document.querySelector('.paper-tab[data-tab="trophy-case"]')?.click(); document.querySelector('[data-trophy-filter="missing"]')?.click()`);
        await wait(120);
        await audit(`${lang}:trophies-missing`);
        await page.evalJs(`document.querySelector('.paper-tab[data-tab="dialogue-choices"]')?.click(); document.querySelector('[data-choice-mode="planner"]')?.click()`);
        await wait(180);
        await audit(`${lang}:choices-planner`);

        // Desktop + mobile screenshots of the summary dashboard.
        await page.evalJs(`document.querySelector('.paper-tab[data-tab="profile-analysis"]')?.click(); window.scrollTo(0,0); document.getElementById('runDebriefCard')?.scrollIntoView({ block: 'start' })`);
        await wait(200);
        await page.screenshot(path.join(artifactsDir, `published-${lang}-desktop.png`));

        await page.setViewport(390, 844, true);
        await wait(180);
        const overflow = await page.evalJs(`document.documentElement.scrollWidth - window.innerWidth`);
        assert.ok(overflow <= 1, `${lang}: mobile horizontal overflow on published build: ${overflow}px`);
        await page.evalJs(`window.scrollTo(0, 0)`);
        await wait(120);
        await page.screenshot(path.join(artifactsDir, `published-${lang}-mobile.png`));
        await page.setViewport(1440, 1000, false);
        await wait(120);
    }

    const total = results.reduce((sum, item) => sum + item.violations.length, 0);
    for (const item of results) {
        if (item.violations.length) {
            console.log(`${item.label}: ${item.violations.length} violation(s)`);
            for (const violation of item.violations) {
                console.log(`  - [${violation.impact}] ${violation.id}: ${violation.nodes} node(s) — ${violation.help}`);
                for (const sample of violation.samples) console.log(`      ${sample.target}: ${sample.summary}`);
            }
        }
    }
    assert.deepEqual(page.exceptions, [], `page exceptions: ${page.exceptions.join(' | ')}`);
    assert.deepEqual(page.consoleErrors, [], `console errors: ${page.consoleErrors.join(' | ')}`);
    assert.equal(total, 0, `axe violations on published build: ${total}`);
    console.log(`ok: published audit passed (${baseUrl}; ${results.length} axe views across EN + PT-BR, 0 violations; screenshots in ${artifactsDir})`);
} finally {
    await page.close();
}
