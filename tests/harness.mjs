// Shared static server + headless Chrome CDP harness for browser audits.
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
export const wait = sleep;

const MIME = {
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

export function findChrome() {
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

export async function startStaticServer(root) {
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
        res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream' });
        fs.createReadStream(filePath).pipe(res);
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const port = server.address().port;
    return { server, port, baseUrl: `http://127.0.0.1:${port}` };
}

export async function launchPage({ url, width = 1440, height = 1000, injectedScript = '' } = {}) {
    const chromePath = findChrome();
    if (!chromePath) throw new Error('No Chrome/Chromium executable found');
    const debugPort = 9400 + Math.floor(Math.random() * 400);
    const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sdn-harness-'));
    const chrome = spawn(chromePath, [
        '--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
        '--no-first-run', '--no-default-browser-check', `--window-size=${width},${height}`,
        `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profileDir}`, 'about:blank',
    ], { stdio: ['ignore', 'ignore', 'pipe'] });
    let chromeStderr = '';
    chrome.stderr.on('data', chunk => { chromeStderr += chunk.toString().slice(-3000); });

    let target = null;
    for (let i = 0; i < 160 && !target; i++) {
        try {
            const list = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
            target = list.find(item => item.type === 'page');
        } catch {}
        if (!target) await sleep(150);
    }
    if (!target) {
        chrome.kill('SIGTERM');
        throw new Error(`Chrome target did not start. stderr: ${chromeStderr.slice(-1200)}`);
    }
    const ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
    let nextId = 0;
    const pending = new Map();
    const exceptions = [];
    const consoleErrors = [];
    let loadResolve = null;
    let loadEvents = 0;
    ws.onmessage = event => {
        const msg = JSON.parse(event.data);
        if (msg.method === 'Runtime.exceptionThrown') exceptions.push(msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text);
        if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
            consoleErrors.push(msg.params.args.map(arg => arg.value || arg.description || '').join(' '));
        }
        if (msg.method === 'Page.loadEventFired') {
            loadEvents += 1;
            if (loadResolve) { loadResolve(); loadResolve = null; }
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
    const waitForLoad = async () => {
        const targetEvents = loadEvents + 1;
        const started = Date.now();
        while (loadEvents < targetEvents && Date.now() - started < 8000) await sleep(40);
    };
    const navigate = async nextUrl => {
        const waitLoad = new Promise(resolve => {
            const previous = loadResolve;
            loadResolve = () => { if (previous) previous(); resolve(); };
            setTimeout(resolve, 8000);
        });
        await send('Page.navigate', { url: nextUrl });
        await waitLoad;
        await sleep(350);
    };
    const setViewport = (w, h, mobile = false) => send('Emulation.setDeviceMetricsOverride', {
        width: w, height: h, deviceScaleFactor: 1, mobile,
    });
    const screenshot = async filePath => {
        const shot = await send('Page.captureScreenshot', { format: 'png' });
        fs.mkdirSync(path.dirname(filePath), { recursive: true });
        fs.writeFileSync(filePath, Buffer.from(shot.data, 'base64'));
    };

    await send('Runtime.enable');
    await send('Page.enable');
    await send('Network.enable');
    if (injectedScript) await send('Page.addScriptToEvaluateOnNewDocument', { source: injectedScript });
    if (url) await navigate(url);

    return {
        send, evalJs, navigate, waitForLoad, setViewport, screenshot, exceptions, consoleErrors,
        async close() {
            try { ws.close(); } catch {}
            chrome.kill('SIGTERM');
            await sleep(120);
            try { fs.rmSync(profileDir, { recursive: true, force: true }); } catch {}
        },
    };
}
