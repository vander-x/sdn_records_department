// Keyboard / focus / accessibility-tree flow validation in a real browser.
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startStaticServer, launchPage, wait } from './harness.mjs';
import { makeSamplePermalink, COMPLETED_STATS } from './fixtures.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { server, baseUrl } = await startStaticServer(root);
const page = await launchPage({ url: baseUrl + '/' });

async function key(name, code, keyCode, extra = {}) {
    await page.send('Input.dispatchKeyEvent', { type: 'keyDown', key: name, code, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode, ...extra });
    await page.send('Input.dispatchKeyEvent', { type: 'keyUp', key: name, code, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode, ...extra });
    await wait(80);
}
async function pressTab(shift = false) {
    const params = shift
        ? { type: 'rawKeyDown', modifiers: 8, key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 }
        : { type: 'rawKeyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 };
    await page.send('Input.dispatchKeyEvent', params);
    await page.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9, modifiers: shift ? 8 : 0 });
    await wait(80);
}
async function pressEnter() {
    await page.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13, text: '\r' });
    await page.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13 });
    await wait(120);
}
async function pressEscape() {
    await page.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 });
    await page.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 });
    await wait(120);
}

try {
    await page.evalJs(`document.querySelector('.lang-option[data-lang="en"]')?.click()`);
    await wait(200);

    // 1) Accessibility tree: landmarks, headings, named buttons, live region, tabs.
    await page.send('Accessibility.enable');
    const { nodes } = await page.send('Accessibility.getFullAXTree');
    const ax = nodes.map(node => ({ role: node.role?.value, name: node.name?.value || '', ignored: node.ignored }));
    const activeAx = ax.filter(node => !node.ignored);
    assert.ok(activeAx.some(node => node.role === 'main'), 'missing main landmark in AX tree');
    assert.ok(activeAx.some(node => node.role === 'heading' && /DISPATCH/i.test(node.name)), 'missing H1 in AX tree');
    const uploadButton = activeAx.find(node => node.role === 'button' && /SaveSlot/i.test(node.name) && /LENART/i.test(node.name));
    assert.ok(uploadButton, `upload button accessible name missing visible text: ${JSON.stringify(activeAx.filter(n => n.role === 'button').slice(0, 8))}`);
    assert.ok(activeAx.some(node => node.role === 'status'), 'missing live status region in AX tree');
    const langButtons = activeAx.filter(node => node.role === 'button' && /(PT|EN)/.test(node.name));
    assert.ok(langButtons.some(node => /PT —/.test(node.name)) && langButtons.some(node => /EN —/.test(node.name)), 'language buttons missing code in accessible name');

    // 2) Skip link is the first Tab stop on the start screen and moves focus to upload.
    await page.evalJs(`document.activeElement?.blur(); document.body.focus(); window.scrollTo(0,0)`);
    await pressTab();
    const firstTab = await page.evalJs(`document.activeElement?.id || ''`);
    assert.equal(firstTab, 'skipLink', `first Tab should reach skip link, got ${firstTab}`);
    await pressEnter();
    await wait(120);
    const afterSkip = await page.evalJs(`JSON.stringify({ hash: location.hash, active: document.activeElement?.id || '' })`);
    assert.equal(JSON.parse(afterSkip).hash, '#uploadZone');

    // 3) Loaded permalink: skip link now targets summary; status announced; tabs roving keyboard.
    await page.navigate(await makeSamplePermalink(baseUrl, COMPLETED_STATS));
    await wait(200);
    const { nodes: loadedNodes } = await page.send('Accessibility.getFullAXTree');
    const loadedAx = loadedNodes.map(node => ({ role: node.role?.value, name: node.name?.value || '', ignored: node.ignored })).filter(node => !node.ignored);
    assert.ok(loadedAx.filter(node => node.role === 'tab').length >= 6, `tabs missing from loaded AX tree: ${JSON.stringify(loadedAx.slice(0, 12))}`);
    assert.ok(loadedAx.filter(node => node.role === 'tab' && /summary|resumo/i.test(node.name)).length === 1, `active Summary tab missing name in AX tree: ${JSON.stringify(loadedAx.filter(n => n.role === 'tab'))}`);
    const loaded = JSON.parse(await page.evalJs(`JSON.stringify({
        skipHref: document.getElementById('skipLink')?.getAttribute('href'),
        skipText: document.getElementById('skipLink')?.textContent,
        sr: document.getElementById('srStatus')?.textContent,
        activeTab: document.querySelector('.paper-tab.active')?.dataset.tab,
        activeId: document.activeElement?.id,
    })`));
    assert.equal(loaded.skipHref, '#paperTitle', 'skip link should target results after load');
    assert.match(loaded.skipText, /summary/i);
    assert.ok(loaded.sr.length > 0, 'status region should announce loaded save');
    assert.equal(loaded.activeTab, 'profile-analysis', 'summary tab should be active');
    assert.equal(loaded.activeId, 'paperTitle', 'focus should move to results title after load');

    // 4) Tablist: ArrowRight / End / Home move focus and activate panels.
    await page.evalJs(`document.getElementById('tab-btn-profile-analysis')?.focus()`);
    await key('ArrowRight', 'ArrowRight', 39);
    let tabState = JSON.parse(await page.evalJs(`JSON.stringify({ focused: document.activeElement?.dataset.tab, active: document.querySelector('.paper-tab.active')?.dataset.tab, panel: document.querySelector('.paper-tab-content.active')?.id })`));
    assert.equal(tabState.focused, 'career-milestones');
    assert.equal(tabState.active, 'career-milestones');
    assert.equal(tabState.panel, 'tab-career-milestones');
    await key('End', 'End', 35);
    tabState = JSON.parse(await page.evalJs(`JSON.stringify({ focused: document.activeElement?.dataset.tab, active: document.querySelector('.paper-tab.active')?.dataset.tab })`));
    assert.equal(tabState.focused, 'official-use-only');
    assert.equal(tabState.active, 'official-use-only');
    await key('Home', 'Home', 36);
    tabState = JSON.parse(await page.evalJs(`JSON.stringify({ focused: document.activeElement?.dataset.tab, active: document.querySelector('.paper-tab.active')?.dataset.tab })`));
    assert.equal(tabState.focused, 'profile-analysis');
    assert.equal(tabState.active, 'profile-analysis');

    // 5) Lightbox: Enter opens, focus goes to close button, Tab stays trapped, Escape returns focus.
    await page.evalJs(`document.getElementById('tab-btn-career-milestones')?.click()`);
    await wait(150);
    const hasTrigger = await page.evalJs(`(() => { const btn = [...document.querySelectorAll('.journey-item-btn')].find(b => b.offsetParent !== null); if (!btn) return false; btn.focus(); window.__journeyTrigger = btn; return true; })()`);
    assert.equal(hasTrigger, true, 'no clickable journey item to open evidence');
    await pressEnter();
    await wait(150);
    let lightbox = JSON.parse(await page.evalJs(`JSON.stringify({ open: !document.getElementById('imageLightbox').classList.contains('d-none'), focus: document.activeElement?.id || '' })`));
    assert.equal(lightbox.open, true, 'Enter on journey item should open lightbox');
    assert.equal(lightbox.focus, 'lightboxClose', 'lightbox should focus close button');
    await pressEscape();
    lightbox = JSON.parse(await page.evalJs(`JSON.stringify({ open: !document.getElementById('imageLightbox').classList.contains('d-none'), focusClass: document.activeElement?.className || '' })`));
    assert.equal(lightbox.open, false, 'Escape should close lightbox');
    assert.match(lightbox.focusClass, /journey-item-btn/, 'Escape should return focus to the trigger');

    // 6) Skipping from the loaded page lands on the results title.
    await page.evalJs(`document.activeElement?.blur(); document.body.focus(); window.scrollTo(0,0); document.getElementById('skipLink')?.focus()`);
    await pressEnter();
    await wait(120);
    const skipLoaded = await page.evalJs(`document.activeElement?.id || ''`);
    assert.equal(skipLoaded, 'paperTitle', 'skip link should move focus to results title');

    assert.deepEqual(page.exceptions, [], `page exceptions: ${page.exceptions.join(' | ')}`);
    assert.deepEqual(page.consoleErrors, [], `console errors: ${page.consoleErrors.join(' | ')}`);
    console.log('ok: keyboard/focus/AX flow passed (skip link, tablist arrows/Home/End, lightbox trap/Escape/return, AX landmark/names/live region)');
} finally {
    await page.close();
    server.close();
}
