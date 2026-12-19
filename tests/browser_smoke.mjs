import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { stats_to_hash_map } from '../gvas_parser/permalink_map.js';
import { encodeChoiceIds } from '../gvas_parser/choice_decoder.js';
import { choice_node_catalog } from '../choice_nodes.js';
import { choice_catalog } from '../choice_catalog.js';
import { choice_global_stats } from '../choice_global_stats.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function findChrome() {
    const candidates = [
        process.env.CHROME_PATH,
        '/usr/bin/google-chrome-stable',
        '/usr/bin/google-chrome',
        '/usr/bin/chromium',
        '/usr/bin/chromium-browser',
        '/opt/google/chrome/chrome',
    ].filter(Boolean);
    for (const candidate of candidates) if (fs.existsSync(candidate)) return candidate;
    for (const name of ['google-chrome-stable', 'google-chrome', 'chromium', 'chromium-browser']) {
        const found = spawnSync('which', [name], { encoding: 'utf8' });
        if (found.status === 0 && found.stdout.trim()) return found.stdout.trim();
    }
    return null;
}

const chromePath = findChrome();
if (!chromePath) {
    console.log('browser smoke: skipped (no Chrome/Chromium executable found)');
    process.exit(0);
}

async function makePermalink(baseUrl) {
    const stats = {
        'NV_Robert Hero': 20,
        'NV_Robert Antihero': 6,
        'NV_RobertMentorCounter': 42,
        'NV_SweetExitCounter': 9,
        'BV_Told Team Robert': 0,
        'BV_Untie Invisigal': 1,
        'BV_Save ZTeamer': 1,
        'BV_Blamed Visi': 0,
        'BV_102 Fist Bump Royd': 1,
        'BV_Robert Killed Shroud': 0,
        'BV_104 Kissed Blazer': 1,
        'BV_Chose Invisigal': 0,
        'BV_BackedOutBlazer': 0,
        'BV_Leaned In': 0,
    };
    let bp = 0n;
    let bv = 0n;
    const parts = [];
    for (const [name, value] of Object.entries(stats)) {
        const entry = stats_to_hash_map[name];
        if (!entry) continue;
        if (entry.type === 'boolean') {
            const bit = 1n << BigInt(entry.id);
            bp |= bit;
            if (value) bv |= bit;
        } else {
            parts.push(`${entry.id}:${value}`);
        }
    }
    const choices = [];
    for (const [node, meta] of Object.entries(choice_node_catalog)) {
        const optionIds = meta.options ?? [];
        const rated = optionIds
            .map(id => ({ id, percent: choice_global_stats[id]?.percent }))
            .filter(item => typeof item.percent === 'number' && choice_catalog[item.id]);
        if (!rated.length) continue;
        const avg = rated.reduce((sum, item) => sum + item.percent, 0) / rated.length;
        const popular = rated.find(item => item.percent >= avg) ?? rated[0];
        choices.push({ node, optionId: popular.id });
        if (choices.length >= 6) break;
    }
    const choicePart = await encodeChoiceIds(choices);
    const payload = [`bp:${bp}`, `bv:${bv}`, ...parts];
    if (choicePart) payload.push(`c:${choicePart}`);
    return `${baseUrl}/?s=${Buffer.from(payload.join('|')).toString('base64')}`;
}

const mime = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.webmanifest': 'application/manifest+json',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.woff2': 'font/woff2',
    '.ico': 'image/x-icon',
    '.txt': 'text/plain; charset=utf-8',
    '.xml': 'application/xml; charset=utf-8',
};

const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    let relative = decodeURIComponent(url.pathname);
    if (relative === '/') relative = '/index.html';
    const filePath = path.resolve(root, `.${relative}`);
    if (!filePath.startsWith(root) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
    }
    res.writeHead(200, { 'Content-Type': mime[path.extname(filePath)] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;
const baseUrl = `http://127.0.0.1:${port}`;
const permalink = await makePermalink(baseUrl);

const debugPort = 9400 + Math.floor(Math.random() * 200);
const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sdn-browser-smoke-'));
const chrome = spawn(chromePath, [
    '--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
    '--no-first-run', '--no-default-browser-check', '--window-size=1440,1000',
    `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profileDir}`, 'about:blank',
], { stdio: ['ignore', 'ignore', 'pipe'] });
let chromeStderr = '';
chrome.stderr.on('data', chunk => { chromeStderr += chunk.toString().slice(-4000); });
chrome.on('exit', code => { if (code != null && code !== 0) chromeStderr += `\n[chrome exited with code ${code}]`; });

async function getTarget() {
    for (let i = 0; i < 160; i++) {
        try {
            const list = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
            const page = list.find(item => item.type === 'page');
            if (page) return page;
        } catch {}
        await sleep(150);
    }
    throw new Error(`Chrome target did not start (${chromePath}). stderr: ${chromeStderr.slice(-1500)}`);
}

let ws;
try {
    const target = await getTarget();
    ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
    let nextId = 0;
    const pending = new Map();
    const exceptions = [];
    let loadEventResolve = null;
    ws.onmessage = event => {
        const msg = JSON.parse(event.data);
        if (msg.method === 'Runtime.exceptionThrown') exceptions.push(msg.params.exceptionDetails.text);
        if (msg.method === 'Page.loadEventFired' && loadEventResolve) {
            loadEventResolve();
            loadEventResolve = null;
        }
        if (msg.id && pending.has(msg.id)) {
            const { resolve, reject } = pending.get(msg.id);
            pending.delete(msg.id);
            msg.error ? reject(new Error(JSON.stringify(msg.error))) : resolve(msg.result);
        }
    };
    const send = (method, params = {}) => new Promise((resolve, reject) => {
        const id = ++nextId;
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
    });
    const evalJs = async expression => {
        const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
        if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
        return result.result.value;
    };
    await send('Runtime.enable');
    await send('Page.enable');
    const loaded = new Promise(resolve => {
        loadEventResolve = resolve;
        setTimeout(resolve, 5000);
    });
    await send('Page.navigate', { url: permalink });
    await loaded;
    await sleep(500);

    const state = JSON.parse(await evalJs(`(async () => {
        const sleep = ms => new Promise(r => setTimeout(r, ms));
        await sleep(200);
        document.getElementById('tab-btn-profile-analysis').click();
        await sleep(100);
        const persona = document.querySelector('#playerProfileCard .player-profile-letters')?.textContent || '';
        document.getElementById('tab-btn-dialogue-choices').click();
        await sleep(100);
        const defaultChoices = document.querySelectorAll('#choicesList .choice-card').length;
        document.getElementById('plannerMode').click();
        await sleep(100);
        const plannerCards = document.querySelectorAll('#choicesList .planner-card').length;
        const pickedCards = document.querySelectorAll('#choicesList .planner-card--picked').length;
        const nextStepGroups = document.querySelectorAll('#plannerNextStep .planner-next-group').length;
        const nextStepButtons = document.querySelectorAll('#plannerNextStep [data-planner-episode]').length;
        const guard = document.getElementById('spoilerGuard');
        guard.value = '2';
        guard.dispatchEvent(new Event('change', { bubbles: true }));
        await sleep(100);
        const guardedTitles = [...document.querySelectorAll('#choicesList .journey-episode-title')].map(el => el.textContent);
        guard.value = 'all';
        guard.dispatchEvent(new Event('change', { bubbles: true }));
        document.getElementById('plannerMode').click();
        await sleep(100);
        window.__png = { clicked: null, size: 0 };
        const origCreate = URL.createObjectURL.bind(URL);
        URL.createObjectURL = blob => { window.__png.size = blob.size; return origCreate(blob); };
        HTMLAnchorElement.prototype.click = function () { window.__png.clicked = this.download; };
        document.getElementById('exportPngBtn').click();
        for (let i = 0; i < 100 && !window.__png.clicked; i++) await sleep(50);
        document.querySelector('.lang-option[data-lang="pt-BR"]').click();
        await sleep(150);
        const ptSelector = {
            buttons: [...document.querySelectorAll('.lang-option')].map(btn => ({
                code: btn.querySelector('.lang-code')?.textContent,
                active: btn.classList.contains('is-active'),
                pressed: btn.getAttribute('aria-pressed'),
                hasFlag: Boolean(btn.querySelector('.lang-flag')),
            })),
        };
        return JSON.stringify({
            errorVisible: !document.getElementById('errorDisplay').classList.contains('d-none'),
            persona,
            defaultChoices,
            plannerCards,
            pickedCards,
            nextStepGroups,
            nextStepButtons,
            guardedTitles,
            png: window.__png,
            lang: document.documentElement.lang,
            ptTab: document.querySelector('.paper-tab[data-tab="trophy-case"]')?.textContent,
            ptChoice: document.querySelector('#choicesList .choice-picked-text')?.textContent?.trim(),
            ptProfileLabel: document.querySelector('#tab-profile-analysis .analysis-kicker')?.textContent,
            ptDebriefLabel: document.querySelector('#runDebriefCard .analysis-kicker')?.textContent,
            ptReplayLabel: document.querySelector('#replayRadarCard .analysis-kicker')?.textContent,
            ptArchiveLabel: document.querySelector('#routeArchiveCard .analysis-kicker')?.textContent,
            cards: {
                debrief: Boolean(document.getElementById('runDebriefCard')),
                replay: Boolean(document.getElementById('replayRadarCard')),
                archive: Boolean(document.getElementById('routeArchiveCard')),
                recap: Boolean(document.getElementById('runRecapCard')),
            },
            ptSelector,
            dashboardMode: document.querySelector('#runDebriefCard .debrief-post')
                ? 'post'
                : (document.querySelector('#runDebriefCard .debrief-next') ? 'mid' : 'none'),
            dashboardCtas: document.querySelectorAll('#runDebriefCard .debrief-cta').length,
        });
    })()`));
    const backState = JSON.parse(await evalJs(`(async () => {
        document.querySelector('.lang-option[data-lang="en"]').click();
        await new Promise(r => setTimeout(r, 150));
        return JSON.stringify({
            lang: document.documentElement.lang,
            tab: document.querySelector('.paper-tab[data-tab="trophy-case"]')?.textContent,
            profileLabel: document.querySelector('#tab-profile-analysis .analysis-kicker')?.textContent,
            activeCode: document.querySelector('.lang-option.is-active .lang-code')?.textContent,
        });
    })()`));
    if (state.errorVisible) throw new Error('Error panel is visible');
    if (!state.persona || state.persona.includes('?')) throw new Error(`Bad persona code: ${state.persona}`);
    if (state.defaultChoices < 1) throw new Error('No dialogue choices rendered');
    if (state.plannerCards < 400 || state.pickedCards < 1) throw new Error(`Planner incomplete: ${state.plannerCards}/${state.pickedCards}`);
    if (!state.nextStepGroups || !state.nextStepButtons) throw new Error(`Planner next step missing: ${state.nextStepGroups}/${state.nextStepButtons}`);
    if (!state.guardedTitles.every(title => /^(Episode|Episódio) (1|2)\b/.test(title))) throw new Error(`Spoiler guard leaked: ${state.guardedTitles.join(', ')}`);
    if (state.png.clicked !== 'dispatch-profile-card.png' || state.png.size < 1000) throw new Error(`PNG export failed: ${JSON.stringify(state.png)}`);
    if (state.lang !== 'pt-BR' || state.ptTab !== 'Troféus') throw new Error('PT-BR toggle failed');
    if (state.ptSelector.buttons.length !== 2 || !state.ptSelector.buttons.every(btn => btn.hasFlag)) throw new Error('Language selector missing flag options');
    if (!state.ptSelector.buttons.find(btn => btn.code === 'PT')?.active) throw new Error('PT flag selector not active');
    if (state.ptProfileLabel !== 'Debrief da run // avaliação final de desempenho') throw new Error(`PT-BR dynamic analysis not translated: ${state.ptProfileLabel}`);
    if (state.ptReplayLabel !== 'Radar de replay // caminhos não vistos') throw new Error(`PT-BR replay label not translated: ${state.ptReplayLabel}`);
    if (state.ptArchiveLabel !== 'Arquivo de finais e rotas') throw new Error(`PT-BR archive label not translated: ${state.ptArchiveLabel}`);
    if (Object.values(state.cards).some(value => !value)) throw new Error(`Missing post-game cards: ${JSON.stringify(state.cards)}`);
    if (!state.ptChoice || state.ptChoice === 'He\'s gone.') throw new Error(`PT-BR game choice not translated: ${state.ptChoice}`);
    if (state.dashboardMode !== 'post' || state.dashboardCtas < 2) throw new Error(`Post-game dashboard incomplete: ${state.dashboardMode} / ${state.dashboardCtas} CTAs`);
    if (backState.lang !== 'en' || backState.tab !== 'Trophy Case' || backState.profileLabel !== 'Run debrief // final performance review' || backState.activeCode !== 'EN') {
        throw new Error(`EN restore failed: ${JSON.stringify(backState)}`);
    }
    const menuState = JSON.parse(await evalJs(`(async () => {
        const btn = document.getElementById('exportMenuBtn');
        btn.click();
        await new Promise(r => setTimeout(r, 30));
        const opened = document.getElementById('exportMenu').classList.contains('is-open');
        btn.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
        await new Promise(r => setTimeout(r, 30));
        const focusedItem = document.activeElement?.classList.contains('export-menu-item');
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        await new Promise(r => setTimeout(r, 30));
        return JSON.stringify({
            opened,
            focusedItem,
            closed: !document.getElementById('exportMenu').classList.contains('is-open'),
            focusReturned: document.activeElement === btn,
        });
    })()`));
    if (!menuState.opened || !menuState.closed || !menuState.focusedItem || !menuState.focusReturned) {
        throw new Error(`Export menu keyboard failed: ${JSON.stringify(menuState)}`);
    }
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await sleep(150);
    const mobile = JSON.parse(await evalJs(`JSON.stringify({
        innerWidth: window.innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
        smallTabs: [...document.querySelectorAll('.paper-tab')].filter(tab => tab.getBoundingClientRect().height < 40).length,
    })`));
    await send('Emulation.clearDeviceMetricsOverride');
    if (mobile.scrollWidth > mobile.innerWidth + 1) throw new Error(`Mobile horizontal overflow: ${mobile.scrollWidth} > ${mobile.innerWidth}`);
    if (mobile.smallTabs > 0) throw new Error(`Mobile tabs below touch target: ${JSON.stringify(mobile)}`);
    if (exceptions.length) throw new Error(`Page exceptions: ${exceptions.join('; ')}`);
    console.log(`ok: browser smoke passed (persona ${state.persona}, ${state.defaultChoices} choices, ${state.plannerCards} planner options, PNG ${state.png.size} bytes, export menu keyboard, mobile 390px no overflow)`);
} finally {
    try { ws?.close(); } catch {}
    chrome.kill('SIGTERM');
    server.close();
    await sleep(100);
    try { fs.rmSync(profileDir, { recursive: true, force: true }); } catch {}
}
