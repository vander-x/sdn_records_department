// External accessibility audit with axe-core (WCAG 2.0/2.1 A + AA tags) in EN and PT-BR.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startStaticServer, launchPage } from './harness.mjs';
import { makeSamplePermalink, COMPLETED_STATS } from './fixtures.mjs';
import { loadAxeSource, runAxe, setLanguage } from './audit_utils.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const axeSource = loadAxeSource(root);
const { server, baseUrl } = await startStaticServer(root);
const page = await launchPage({ url: 'about:blank', injectedScript: axeSource });
const results = [];

async function audit(label) {
    results.push({ label, violations: await runAxe(page) });
}

async function auditLoadedViews(lang) {
    const permalink = await makeSamplePermalink(baseUrl, COMPLETED_STATS);
    await page.navigate(permalink);
    await setLanguage(page, lang);
    await audit(`${lang}:summary`);
    await page.evalJs(`document.getElementById('personaDetails')?.setAttribute('open',''); document.getElementById('profileExtras')?.setAttribute('open','')`);
    await new Promise(r => setTimeout(r, 120));
    await audit(`${lang}:summary-expanded`);
    for (const tab of ['career-milestones', 'interpersonal', 'trophy-case', 'dialogue-choices', 'official-use-only']) {
        await page.evalJs(`document.querySelector('.paper-tab[data-tab="${tab}"]')?.click()`);
        await new Promise(r => setTimeout(r, 120));
        await audit(`${lang}:tab-${tab}`);
    }
    await page.evalJs(`document.querySelector('.paper-tab[data-tab="trophy-case"]')?.click(); document.querySelector('[data-trophy-filter="missing"]')?.click()`);
    await new Promise(r => setTimeout(r, 120));
    await page.evalJs(`document.querySelector('#trophyGrid .trophy-guide')?.setAttribute('open', '')`);
    await new Promise(r => setTimeout(r, 80));
    await audit(`${lang}:trophies-missing`);
    await page.evalJs(`document.querySelector('.paper-tab[data-tab="dialogue-choices"]')?.click(); document.querySelector('[data-choice-mode="planner"]')?.click()`);
    await new Promise(r => setTimeout(r, 180));
    await audit(`${lang}:choices-planner`);
    await page.evalJs(`document.querySelector('#endingPlanner .ending-route-details')?.setAttribute('open', '')`);
    await new Promise(r => setTimeout(r, 80));
    await audit(`${lang}:ending-planner-expanded`);
}

try {
    for (const lang of ['en', 'pt-BR']) {
        await page.navigate(`${baseUrl}/`);
        await setLanguage(page, lang);
        await audit(`${lang}:start-screen`);
        await auditLoadedViews(lang);
    }
    const total = results.reduce((sum, item) => sum + item.violations.length, 0);
    for (const item of results) {
        console.log(`${item.label}: ${item.violations.length} violation(s)`);
        for (const violation of item.violations) {
            console.log(`  - [${violation.impact}] ${violation.id}: ${violation.nodes} node(s) — ${violation.help}`);
            for (const sample of violation.samples) console.log(`      ${sample.target}: ${sample.summary}`);
        }
    }
    if (page.exceptions.length) {
        console.error('Page exceptions:', page.exceptions.join(' | '));
        process.exitCode = 1;
    }
    if (total > 0) {
        console.error(`axe audit failed: ${total} violation group(s) across ${results.length} views`);
        process.exitCode = 1;
    } else {
        console.log(`ok: axe audit passed (${results.length} views across EN + PT-BR, 0 violations)`);
    }
} finally {
    await page.close();
    server.close();
}
