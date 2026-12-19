// Dedicated share-card (PNG export) flow: EN + PT-BR labels, canvas dimensions,
// real PNG bytes and artifacts for manual visual review.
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
const page = await launchPage({ url: 'about:blank' });

const installHooks = () => page.evalJs(`(() => {
    window.__share = null;
    window.__fill = [];
    if (!window.__shareHooks) {
        window.__shareHooks = true;
        const origFill = CanvasRenderingContext2D.prototype.fillText;
        CanvasRenderingContext2D.prototype.fillText = function(text, ...args) {
            try { window.__fill.push(String(text)); } catch {}
            return origFill.call(this, text, ...args);
        };
        const origToBlob = HTMLCanvasElement.prototype.toBlob;
        HTMLCanvasElement.prototype.toBlob = function(cb, ...args) {
            const canvas = this;
            const texts = (window.__fill || []).slice();
            return origToBlob.call(this, async blob => {
                if (!blob) { cb(blob); return; }
                const b64 = await new Promise((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onload = () => resolve(String(reader.result).split(',')[1]);
                    reader.onerror = reject;
                    reader.readAsDataURL(blob);
                });
                window.__share = { width: canvas.width, height: canvas.height, size: blob.size, texts, b64 };
                cb(blob);
            }, ...args);
        };
    }
    window.__fill = [];
})()`);

async function exportCard(lang, fileName) {
    await page.evalJs(`document.querySelector('.lang-option[data-lang="${lang}"]')?.click()`);
    await wait(450);
    await page.evalJs(`window.__share = null; window.__fill = [];`);
    await page.evalJs(`document.getElementById('exportPngBtn')?.click()`);
    let ready = false;
    for (let i = 0; i < 80 && !ready; i++) {
        await wait(100);
        ready = await page.evalJs(`Boolean(window.__share)`);
    }
    assert.ok(ready, `PNG export did not finish (${lang})`);
    const meta = JSON.parse(await page.evalJs(`JSON.stringify({
        width: window.__share.width,
        height: window.__share.height,
        size: window.__share.size,
        texts: window.__share.texts,
    })`));
    const b64 = await page.evalJs(`window.__share.b64`);
    const png = Buffer.from(b64, 'base64');
    fs.writeFileSync(path.join(artifactsDir, fileName), png);
    assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', `invalid PNG signature (${lang})`);
    assert.equal(png.readUInt32BE(16), meta.width, `PNG width mismatch (${lang})`);
    assert.equal(png.readUInt32BE(20), meta.height, `PNG height mismatch (${lang})`);
    assert.equal(meta.width, 1200, `unexpected canvas width (${lang})`);
    assert.equal(meta.height, 630, `unexpected canvas height (${lang})`);
    assert.ok(meta.size > 40000, `share card PNG too small: ${meta.size} bytes (${lang})`);
    return meta;
}

try {
    await page.navigate(await makeSamplePermalink(baseUrl, COMPLETED_STATS));
    await wait(700);
    await installHooks();

    const en = await exportCard('en', 'sharecard-en.png');
    assert.ok(en.texts.includes('SDN RECORDS DEPARTMENT // PERSONNEL FILE'), 'EN header missing');
    assert.ok(en.texts.includes('ROBERT ENDING'), `EN ending label missing: ${en.texts.slice(0, 8)}`);
    assert.ok(en.texts.includes('SDN HR VERDICT'), 'EN verdict label missing');
    assert.ok(en.texts.some(text => text.includes('TROPHIES') || text.includes('Trophies')), 'EN trophy line missing');
    assert.ok(en.texts.some(text => text.includes('Local-only parse')), 'EN local-only note missing');
    assert.ok(en.texts.some(text => text.includes('Fan-made local save analysis')), 'EN footer missing');

    const pt = await exportCard('pt-BR', 'sharecard-pt.png');
    assert.ok(pt.texts.includes('FINAL DO ROBERT'), `PT ending label missing: ${pt.texts.slice(0, 8)}`);
    assert.ok(pt.texts.includes('VEREDITO DO RH SDN'), 'PT verdict label missing');
    assert.ok(pt.texts.some(text => text.includes('Troféus')), 'PT trophy line missing');
    assert.ok(pt.texts.some(text => text.includes('Leitura local')), 'PT local-only note missing');
    assert.ok(pt.texts.some(text => text.includes('QUÍMICA COM A VISI')), `PT Sweet Exit label missing: ${pt.texts.slice(0, 20)}`);
    assert.ok(pt.texts.some(text => text.includes('Análise local feita por fã')), 'PT footer missing');
    assert.ok(pt.texts.some(text => /Herói de verdade|HERÓI DE VERDADE/i.test(text)), `PT ending title missing: ${pt.texts.slice(0, 12)}`);
    assert.ok(!pt.texts.includes('SDN HR VERDICT'), 'PT card leaked EN verdict heading');
    assert.ok(!pt.texts.includes('ROBERT ENDING'), 'PT card leaked EN ending heading');

    assert.deepEqual(page.exceptions, [], `page exceptions: ${page.exceptions.join('; ')}`);
    assert.deepEqual(page.consoleErrors, [], `console errors: ${page.consoleErrors.join('; ')}`);

    console.log(`ok: share card flow passed (EN ${en.size} bytes, PT ${pt.size} bytes, 1200x630, localized)`);
} finally {
    await page.close();
    server.close();
}
