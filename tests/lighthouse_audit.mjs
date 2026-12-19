// Lighthouse performance/accessibility/best-practices/SEO budgets for the start screen and a loaded dashboard.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
import { startStaticServer, findChrome } from './harness.mjs';
import { makeSamplePermalink, COMPLETED_STATS } from './fixtures.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const artifactsDir = process.env.ARTIFACTS_DIR || path.join(os.tmpdir(), 'sdn-lighthouse-artifacts');
fs.mkdirSync(artifactsDir, { recursive: true });

const BUDGETS = {
    performance: 0.8,
    accessibility: 0.95,
    'best-practices': 0.9,
    seo: 0.9,
};
const METRIC_BUDGETS = {
    // Local runs sit around 1.5s; shared CI runners can add ~2x variance.
    'largest-contentful-paint': 4000,
    'cumulative-layout-shift': 0.15,
    'total-blocking-time': 400,
    'total-byte-weight': 2_200_000,
};

const chromePath = findChrome();
if (!chromePath) {
    console.log('lighthouse audit: skipped (no Chrome/Chromium executable found)');
    process.exit(0);
}
process.env.CHROME_PATH = chromePath;

const rawBase = process.env.BASE_URL || process.env.LIGHTHOUSE_BASE_URL || '';
const publishedBase = rawBase ? rawBase.replace(/\/?$/, '/') : '';
let server = null;
let baseUrl = publishedBase;
if (!baseUrl) {
    const started = await startStaticServer(root);
    server = started.server;
    baseUrl = started.baseUrl;
}
const chrome = await chromeLauncher.launch({
    chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--lang=en-US', '--accept-lang=en-US'],
});
let failed = false;
try {
    const targets = [
        { label: 'start-screen', url: `${baseUrl}/` },
        { label: 'dashboard', url: await makeSamplePermalink(baseUrl, COMPLETED_STATS) },
    ];
    for (const target of targets) {
        const result = await lighthouse(target.url, {
            port: chrome.port,
            output: 'json',
            logLevel: 'error',
            onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
        });
        const lhr = result.lhr;
        fs.writeFileSync(path.join(artifactsDir, `lighthouse-${target.label}.json`), JSON.stringify(lhr, null, 2));
        const scores = Object.fromEntries(Object.entries(lhr.categories).map(([key, cat]) => [key, Math.round((cat.score ?? 0) * 100)]));
        console.log(`${target.label} scores:`, JSON.stringify(scores));
        for (const [category, minScore] of Object.entries(BUDGETS)) {
            const score = lhr.categories[category]?.score ?? 0;
            if (score < minScore) {
                console.error(`  FAIL budget ${category}: ${Math.round(score * 100)} < ${Math.round(minScore * 100)}`);
                failed = true;
            }
        }
        for (const [auditId, maxValue] of Object.entries(METRIC_BUDGETS)) {
            const value = lhr.audits[auditId]?.numericValue ?? 0;
            console.log(`  ${auditId}: ${Math.round(value)} (budget <= ${maxValue})`);
            if (value > maxValue) {
                console.error(`  FAIL metric budget ${auditId}: ${Math.round(value)} > ${maxValue}`);
                failed = true;
            }
        }
    }
    if (!failed) console.log(`ok: lighthouse budgets passed (${targets.length} pages, reports in ${artifactsDir})`);
    else process.exitCode = 1;
} finally {
    try { await chrome.kill(); } catch {}
    if (server) server.close();
}
