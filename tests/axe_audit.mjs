// External accessibility audit with axe-core (WCAG 2.0/2.1 A + AA tags).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startStaticServer, launchPage } from './harness.mjs';
import { makeSamplePermalink, COMPLETED_STATS } from './fixtures.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const axeSource = fs.readFileSync(path.join(root, 'node_modules/axe-core/axe.min.js'), 'utf8');
const { server, baseUrl } = await startStaticServer(root);
const page = await launchPage({ url: baseUrl + '/', injectedScript: axeSource });

async function audit(label) {
    const raw = await page.evalJs(`(async () => {
        if (!window.axe) return JSON.stringify([{ id: 'axe-missing', impact: 'critical', nodes: 1, samples: [] }]);
        const result = await axe.run(document, {
            runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
            resultTypes: ['violations'],
        });
        return JSON.stringify(result.violations.map(v => ({
            id: v.id,
            impact: v.impact,
            help: v.help,
            nodes: v.nodes.length,
            samples: v.nodes.slice(0, 3).map(n => ({
                target: n.target.join(' '),
                summary: (n.failureSummary || '').replace(/\\s+/g, ' ').slice(0, 190),
            })),
        })));
    })()`);
    const violations = JSON.parse(raw);
    return { label, violations };
}

const results = [];
try {
    results.push(await audit('start-screen'));
    const permalink = await makeSamplePermalink(baseUrl, COMPLETED_STATS);
    await page.navigate(permalink);
    results.push(await audit('summary'));
    await page.evalJs(`document.getElementById('personaDetails')?.setAttribute('open',''); document.getElementById('profileExtras')?.setAttribute('open','')`);
    await new Promise(r => setTimeout(r, 120));
    results.push(await audit('summary-expanded'));
    for (const tab of ['career-milestones', 'interpersonal', 'trophy-case', 'dialogue-choices', 'official-use-only']) {
        await page.evalJs(`document.querySelector('.paper-tab[data-tab="${tab}"]')?.click()`);
        await new Promise(r => setTimeout(r, 120));
        results.push(await audit(`tab-${tab}`));
    }
    await page.evalJs(`document.querySelector('.paper-tab[data-tab="trophy-case"]')?.click(); document.querySelector('[data-trophy-filter="missing"]')?.click()`);
    await new Promise(r => setTimeout(r, 120));
    results.push(await audit('trophies-missing'));
    await page.evalJs(`document.querySelector('.paper-tab[data-tab="dialogue-choices"]')?.click(); document.querySelector('[data-choice-mode="planner"]')?.click()`);
    await new Promise(r => setTimeout(r, 180));
    results.push(await audit('choices-planner'));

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
        console.log(`ok: axe audit passed (${results.length} views, 0 violations)`);
    }
} finally {
    await page.close();
    server.close();
}
