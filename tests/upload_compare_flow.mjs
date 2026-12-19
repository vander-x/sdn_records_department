// Real upload flow: invalid .sav error state, valid .sav upload, compare panel (EN + PT-BR),
// with axe checks and screenshots.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startStaticServer, launchPage, wait } from './harness.mjs';
import { makeMinimalSavBuffer } from './fixtures.mjs';
import { loadAxeSource, runAxe, setLanguage } from './audit_utils.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const artifactsDir = process.env.ARTIFACTS_DIR || path.join(root, 'test-artifacts');
fs.mkdirSync(artifactsDir, { recursive: true });
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sdn-sav-fixtures-'));
const validA = path.join(tempDir, 'SaveSlot0.sav');
const validB = path.join(tempDir, 'SaveSlot1.sav');
const broken = path.join(tempDir, 'broken.sav');
const wrongExt = path.join(tempDir, 'notes.txt');
const validBytes = makeMinimalSavBuffer();
fs.writeFileSync(validA, validBytes);
fs.writeFileSync(validB, validBytes);
fs.writeFileSync(broken, Buffer.from('this is definitely not a GVAS save file'));
fs.writeFileSync(wrongExt, Buffer.from('plain text'));

const { server, baseUrl } = await startStaticServer(root);
const page = await launchPage({ url: baseUrl + '/', injectedScript: loadAxeSource(root) });

async function upload(selector, filePath) {
    const doc = await page.send('DOM.getDocument', { depth: -1 });
    const node = await page.send('DOM.querySelector', { nodeId: doc.root.nodeId, selector });
    assert.ok(node.nodeId, `input ${selector} not found`);
    await page.send('DOM.setFileInputFiles', { nodeId: node.nodeId, files: [filePath] });
    await page.evalJs(`document.querySelector('${selector}')?.dispatchEvent(new Event('change', { bubbles: true }))`);
    await wait(450);
}
async function pressEscape() {
    await page.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 });
    await page.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 });
    await wait(150);
}
async function auditExpectZero(label) {
    const violations = await runAxe(page);
    if (violations.length) {
        console.error(`${label}: ${violations.length} axe violation(s)`);
        for (const v of violations) console.error(`  - [${v.impact}] ${v.id}: ${v.nodes} — ${v.samples.map(s => `${s.target} (${s.summary})`).join(' | ')}`);
    }
    assert.equal(violations.length, 0, `${label} should have 0 axe violations`);
}

try {
    // ── PT-BR: invalid .sav parse error, wrong extension, retry, real upload, compare ──
    await setLanguage(page, 'pt-BR');
    await upload('#fileInput', wrongExt);
    let state = JSON.parse(await page.evalJs(`JSON.stringify({
        error: !document.getElementById('errorDisplay').classList.contains('d-none'),
        message: document.getElementById('errorMessage')?.textContent || '',
        focus: document.activeElement?.id || '',
        uploadHidden: document.getElementById('uploadZone').classList.contains('d-none'),
    })`));
    assert.equal(state.error, true, 'wrong extension should show error');
    assert.match(state.message, /Escolha um arquivo \.sav de Dispatch/, `PT wrong-extension message: ${state.message}`);
    await auditExpectZero('pt-BR:error-wrong-extension');

    await page.evalJs(`document.getElementById('ejectBtn')?.click()`);
    await wait(150);
    await upload('#fileInput', broken);
    state = JSON.parse(await page.evalJs(`JSON.stringify({
        error: !document.getElementById('errorDisplay').classList.contains('d-none'),
        message: document.getElementById('errorMessage')?.textContent || '',
        focus: document.activeElement?.id || '',
        retry: document.getElementById('retryUploadBtn')?.textContent || '',
        sr: document.getElementById('srStatus')?.textContent || '',
    })`));
    assert.equal(state.error, true, 'invalid .sav should show error');
    assert.match(state.message, /Não foi possível ler este arquivo como um save do Dispatch/, `PT parse error should be friendly/localized: ${state.message}`);
    assert.equal(state.focus, 'errorDisplay', 'error panel should receive focus');
    assert.match(state.retry, /Escolher outro arquivo \.sav/);
    assert.ok(state.sr.length > 0, 'screen-reader status should announce error');
    await page.evalJs(`window.scrollTo(0, 0)`);
    await page.screenshot(path.join(artifactsDir, 'upload-error-pt.png'));
    await auditExpectZero('pt-BR:error-broken-sav');

    // Real upload of a valid .sav through the hidden file input.
    await page.evalJs(`document.getElementById('retryUploadBtn')?.click()`);
    await wait(150);
    await page.evalJs(`document.getElementById('fileInput')?.dispatchEvent(new Event('cancel'))`);
    await page.evalJs(`document.getElementById('ejectBtn')?.click()`);
    await wait(150);
    await upload('#fileInput', validA);
    state = JSON.parse(await page.evalJs(`JSON.stringify({
        error: !document.getElementById('errorDisplay').classList.contains('d-none'),
        fileInfo: !document.getElementById('fileInfoSection').classList.contains('d-none'),
        fileName: document.getElementById('fileName')?.textContent || '',
        skipHref: document.getElementById('skipLink')?.getAttribute('href'),
        skipText: document.getElementById('skipLink')?.textContent || '',
        focus: document.activeElement?.id || '',
        sr: document.getElementById('srStatus')?.textContent || '',
        activeTab: document.querySelector('.paper-tab.active')?.dataset.tab || '',
        uploadHidden: document.getElementById('uploadZone').classList.contains('d-none'),
        finderHidden: document.getElementById('saveFinder').classList.contains('d-none'),
    })`));
    assert.equal(state.error, false, `valid upload should not error: ${JSON.stringify(state)}`);
    assert.equal(state.fileInfo, true, 'file info should be visible after upload');
    assert.equal(state.fileName, 'SaveSlot0.sav');
    assert.equal(state.skipHref, '#paperTitle');
    assert.match(state.skipText, /resumo do save/i);
    assert.equal(state.focus, 'paperTitle', 'focus should move to dossier title after upload');
    assert.match(state.sr, /Save carregado: SaveSlot0\.sav/);
    assert.equal(state.activeTab, 'profile-analysis');
    assert.equal(state.uploadHidden, true);
    assert.equal(state.finderHidden, true);
    await page.screenshot(path.join(artifactsDir, 'upload-loaded-pt.png'));
    await auditExpectZero('pt-BR:uploaded-save');

    // Compare panel opened with a real second .sav via compareInput.
    await upload('#compareInput', validB);
    state = JSON.parse(await page.evalJs(`JSON.stringify({
        open: !document.getElementById('comparePanel').classList.contains('d-none'),
        focus: document.activeElement?.id || '',
        kicker: document.querySelector('#comparePanel .analysis-kicker')?.textContent || '',
        close: document.getElementById('compareCloseBtn')?.textContent || '',
        text: document.getElementById('comparePanel')?.innerText?.replace(/\\s+/g, ' ').slice(0, 360) || '',
        focusedPanel: document.activeElement === document.getElementById('comparePanel'),
    })`));
    assert.equal(state.open, true, 'compare panel should open after choosing second save');
    assert.equal(state.focusedPanel, true, 'compare panel should receive focus');
    assert.equal(state.kicker, 'Comparação de saves');
    assert.match(state.close, /Fechar/);
    assert.match(state.text, /SaveSlot1\.sav/);
    assert.doesNotMatch(state.text, /Save comparison|Changed stats|Only in current save/);
    await page.evalJs(`document.getElementById('comparePanel')?.scrollIntoView({ block: 'start' })`);
    await wait(120);
    await page.screenshot(path.join(artifactsDir, 'compare-panel-pt.png'));
    await auditExpectZero('pt-BR:compare-panel');
    await pressEscape();
    state = JSON.parse(await page.evalJs(`JSON.stringify({
        open: !document.getElementById('comparePanel').classList.contains('d-none'),
        focus: document.activeElement?.id || '',
    })`));
    assert.equal(state.open, false, 'Escape should close compare panel');
    assert.equal(state.focus, 'exportMenuBtn', 'Escape should return focus to the visible export menu trigger');

    // ── EN: error and compare panel strings ─────────────────────────────
    await page.navigate(baseUrl + '/');
    await setLanguage(page, 'en');
    await upload('#fileInput', broken);
    state = JSON.parse(await page.evalJs(`JSON.stringify({
        error: !document.getElementById('errorDisplay').classList.contains('d-none'),
        message: document.getElementById('errorMessage')?.textContent || '',
        retry: document.getElementById('retryUploadBtn')?.textContent || '',
    })`));
    assert.equal(state.error, true);
    assert.match(state.message, /Could not read this file as a Dispatch save/);
    assert.match(state.retry, /Choose another \.sav file/);
    await page.evalJs(`window.scrollTo(0, 0)`);
    await page.screenshot(path.join(artifactsDir, 'upload-error-en.png'));
    await auditExpectZero('en:error-broken-sav');

    await page.evalJs(`document.getElementById('ejectBtn')?.click()`);
    await wait(150);
    await upload('#fileInput', validA);
    await upload('#compareInput', validB);
    state = JSON.parse(await page.evalJs(`JSON.stringify({
        open: !document.getElementById('comparePanel').classList.contains('d-none'),
        kicker: document.querySelector('#comparePanel .analysis-kicker')?.textContent || '',
        text: document.getElementById('comparePanel')?.innerText?.replace(/\\s+/g, ' ').slice(0, 300) || '',
    })`));
    assert.equal(state.open, true);
    assert.equal(state.kicker, 'Save comparison');
    assert.match(state.text, /SaveSlot1\.sav/);
    await page.evalJs(`document.getElementById('comparePanel')?.scrollIntoView({ block: 'start' })`);
    await wait(120);
    await page.screenshot(path.join(artifactsDir, 'compare-panel-en.png'));
    await auditExpectZero('en:compare-panel');

    assert.deepEqual(page.exceptions, [], `page exceptions: ${page.exceptions.join(' | ')}`);
    assert.deepEqual(page.consoleErrors, [], `console errors: ${page.consoleErrors.join(' | ')}`);
    console.log(`ok: upload/compare/error flow passed (EN + PT-BR, axe 0 violations; screenshots in ${artifactsDir})`);
} finally {
    await page.close();
    server.close();
    try { fs.rmSync(tempDir, { recursive: true, force: true }); } catch {}
}
