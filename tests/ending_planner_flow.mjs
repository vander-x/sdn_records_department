// Dedicated browser flow: ending target planner (goal select, progress, next step,
// full route disclosure, jump to planner episode) + trophy unlock guides.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startStaticServer, launchPage, wait } from './harness.mjs';
import { setLanguage } from './audit_utils.mjs';
import { makeSamplePermalink, MIDRUN_STATS, COMPLETED_STATS } from './fixtures.mjs';
import { trophy_catalog } from '../trophy_catalog.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const artifactsDir = process.env.ARTIFACTS_DIR || path.join(root, 'test-artifacts');
fs.mkdirSync(artifactsDir, { recursive: true });

assert.equal(trophy_catalog.length, 36);
for (const trophy of trophy_catalog) {
    assert.ok(trophy.guideEn && trophy.guideEn.length > 20, `missing EN guide for ${trophy.id}`);
    assert.ok(trophy.guidePt && trophy.guidePt.length > 20, `missing PT guide for ${trophy.id}`);
}

const { server, baseUrl } = await startStaticServer(root);
const page = await launchPage({ url: 'about:blank' });
try {
    await page.navigate(await makeSamplePermalink(baseUrl, MIDRUN_STATS));
    await setLanguage(page, 'en');
    const ctaPresent = await page.evalJs(`Boolean(document.querySelector('#runDebriefCard .debrief-plan-btn'))`);
    assert.equal(ctaPresent, true, 'Summary should expose a Plan target ending CTA');
    await page.evalJs(`document.querySelector('#runDebriefCard .debrief-plan-btn')?.click()`);
    await wait(320);
    const ctaOpened = JSON.parse(await page.evalJs(`JSON.stringify({
        tab: document.querySelector('.paper-tab.active')?.dataset.tab || '',
        planner: Boolean(document.getElementById('plannerMode')?.checked),
        endingPlanner: Boolean(document.getElementById('endingPlanner')),
    })`));
    assert.equal(ctaOpened.tab, 'dialogue-choices');
    assert.equal(ctaOpened.planner, true);
    assert.equal(ctaOpened.endingPlanner, true);

    const initial = JSON.parse(await page.evalJs(`JSON.stringify({
        hasPlanner: Boolean(document.getElementById('endingPlanner')),
        targetOptions: [...document.querySelectorAll('#endingTargetSelect option')].map(o => o.value),
        selected: document.getElementById('endingTargetSelect')?.value || '',
        progress: document.querySelectorAll('#endingPlanner .ending-progress-chip').length,
        nextChoice: document.querySelector('#endingPlanner .ending-next .ending-choice-text')?.textContent?.trim() || '',
        effects: document.querySelectorAll('#endingPlanner .ending-next .ending-effect').length,
        nextNote: document.querySelector('#endingPlanner .ending-next .ending-note')?.textContent?.trim() || '',
        routeClosed: !document.querySelector('#endingPlanner .ending-route-details')?.open,
        openBtnEpisode: document.querySelector('#endingPlanner .ending-open-btn')?.dataset.jumpEpisode || '',
        plannerNextStep: Boolean(document.getElementById('plannerNextStep')),
    })`));
    assert.equal(initial.hasPlanner, true, 'ending planner should render in full catalog');
    assert.equal(initial.targetOptions.length, 10, 'expected 10 ending targets');
    for (const id of ['true-hero', 'antihero', 'everyman', 'visi-hero', 'visi-villain', 'spare-shroud', 'kill-shroud', 'romance-blazer', 'romance-invisigal', 'no-romance']) {
        assert.ok(initial.targetOptions.includes(id), `missing target ${id}`);
    }
    assert.equal(initial.selected, 'true-hero');
    assert.ok(initial.progress >= 2, 'progress chips should render');
    assert.ok(initial.nextChoice.length > 0, 'next route choice should render');
    assert.ok(initial.effects >= 1 || initial.nextNote.length > 0, 'next choice should show effect chips or a route note');
    assert.equal(initial.routeClosed, true, 'full route should start collapsed');
    assert.match(initial.openBtnEpisode, /^\d+$/);
    assert.equal(initial.plannerNextStep, true, 'existing next-step panel should remain');

    // Expand full route and verify episode grouping + gameplay/sources.
    await page.evalJs(`document.querySelector('#endingPlanner .ending-route-details').open = true`);
    await wait(100);
    const expanded = JSON.parse(await page.evalJs(`JSON.stringify({
        steps: document.querySelectorAll('#endingPlanner .ending-step').length,
        episodes: document.querySelectorAll('#endingPlanner .ending-episode-group').length,
        gameplayItems: document.querySelectorAll('#endingPlanner .ending-gameplay-list li').length,
        sources: Boolean(document.querySelector('#endingPlanner .ending-sources')),
    })`));
    assert.ok(expanded.steps > 20, `expected full route steps, got ${expanded.steps}`);
    assert.ok(expanded.episodes >= 8, `expected episode groups, got ${expanded.episodes}`);
    assert.ok(expanded.gameplayItems >= 1, 'gameplay source note should render');
    assert.equal(expanded.sources, true, 'sources note should render');

    // Change target to Invisigal romance and verify dynamic progress & route.
    await page.evalJs(`(() => { const s = document.getElementById('endingTargetSelect'); s.value = 'romance-invisigal'; s.dispatchEvent(new Event('change', { bubbles: true })); })()`);
    await wait(220);
    const visiRomance = JSON.parse(await page.evalJs(`JSON.stringify({
        selected: document.getElementById('endingTargetSelect')?.value || '',
        progressText: document.querySelector('#endingPlanner .ending-progress')?.textContent?.replace(/\\s+/g, ' ') || '',
        warning: document.querySelector('#endingPlanner .ending-warning')?.textContent?.trim() || '',
        routeText: document.querySelector('#endingPlanner .ending-route-details')?.textContent?.replace(/\\s+/g, ' ') || '',
        steps: document.querySelectorAll('#endingPlanner .ending-step').length,
    })`));
    assert.equal(visiRomance.selected, 'romance-invisigal');
    assert.match(visiRomance.progressText, /Química|Sweet Exit/i);
    assert.match(visiRomance.progressText, /Mentor/);
    assert.match(visiRomance.warning, /45/);
    assert.match(visiRomance.routeText, /Movie with Invisigal/);
    assert.match(visiRomance.routeText, /Lean In/);
    assert.match(visiRomance.routeText, /Untie Her/);

    // Change to Everyman and verify balanced route progress.
    await page.evalJs(`(() => { const s = document.getElementById('endingTargetSelect'); s.value = 'everyman'; s.dispatchEvent(new Event('change', { bubbles: true })); })()`);
    await wait(180);
    const everyman = JSON.parse(await page.evalJs(`JSON.stringify({
        selected: document.getElementById('endingTargetSelect')?.value || '',
        progressText: document.querySelector('#endingPlanner .ending-progress')?.textContent?.replace(/\\s+/g, ' ') || '',
        routeText: document.querySelector('#endingPlanner .ending-route-details')?.textContent?.replace(/\\s+/g, ' ') || '',
    })`));
    assert.equal(everyman.selected, 'everyman');
    assert.match(everyman.progressText, /Herói|Hero/);
    assert.match(everyman.progressText, /< 20/);

    // Every trophy guide should be present in catalog and render in trophy tab.
    await page.evalJs(`document.querySelector('.paper-tab[data-tab="trophy-case"]')?.click(); document.querySelector('[data-trophy-filter="missing"]')?.click()`);
    await wait(200);
    const trophy = JSON.parse(await page.evalJs(`JSON.stringify({
        guides: document.querySelectorAll('#trophyGrid .trophy-guide').length,
        guideSummary: document.querySelector('#trophyGrid .trophy-guide > summary')?.textContent?.trim() || '',
        firstGuide: document.querySelector('#trophyGrid .trophy-guide > p')?.textContent?.trim() || '',
    })`));
    assert.ok(trophy.guides > 0, 'trophy cards should show unlock guides');
    assert.equal(trophy.guideSummary, 'How to unlock');
    assert.ok(trophy.firstGuide.length > 20);
    await page.evalJs(`document.querySelector('#trophyGrid .trophy-guide')?.setAttribute('open','')`);
    await wait(100);

    // PT translation for route card & trophy guides.
    await page.evalJs(`document.querySelector('.lang-option[data-lang="pt-BR"]')?.click()`);
    await wait(250);
    const pt = JSON.parse(await page.evalJs(`JSON.stringify({
        lang: document.documentElement.lang,
        title: document.getElementById('endingPlannerTitle')?.textContent?.trim() || '',
        guideSummary: document.querySelector('#trophyGrid .trophy-guide > summary')?.textContent?.trim() || '',
        targets: [...document.querySelectorAll('#endingTargetSelect option')].map(o => o.textContent),
    })`));
    assert.equal(pt.lang, 'pt-BR');
    assert.match(pt.title, /final/i);
    assert.equal(pt.guideSummary, 'Como obter');
    assert.ok(pt.targets.some(label => /Herói de verdade/.test(label)));

    // Jump from ending planner route to planner episode.
    await page.evalJs(`document.querySelector('.paper-tab[data-tab="dialogue-choices"]')?.click()`);
    await wait(150);
    const jumpBtnEpisode = await page.evalJs(`document.querySelector('#endingPlanner .ending-open-btn')?.dataset.jumpEpisode || ''`);
    await page.evalJs(`document.querySelector('#endingPlanner .ending-open-btn')?.click()`);
    await wait(300);
    const jump = JSON.parse(await page.evalJs(`JSON.stringify({
        activeTab: document.querySelector('.paper-tab.active')?.dataset.tab || '',
        mode: document.querySelector('.choice-mode-btn.active')?.dataset.choiceMode || '',
        episode: document.querySelector('#choiceEpisodeFilters .choice-episode-btn.active')?.textContent?.trim() || '',
        cards: document.querySelectorAll('#choicesList .planner-card').length,
    })`));
    assert.equal(jump.activeTab, 'dialogue-choices');
    assert.equal(jump.mode, 'planner');
    assert.match(jump.episode, new RegExp(`EP ${jumpBtnEpisode}\\b`));
    assert.ok(jump.cards > 0);

    // Desktop + mobile screenshots of ending planner and trophy guide.
    await page.evalJs(`document.querySelector('#endingPlanner .ending-route-details').open = true`);
    await page.evalJs(`document.querySelector('#endingPlanner')?.scrollIntoView({ block: 'start' })`);
    await wait(150);
    await page.screenshot(path.join(artifactsDir, 'ending-planner-desktop.png'));
    await page.setViewport(390, 844, true);
    await wait(150);
    const overflow = await page.evalJs(`document.documentElement.scrollWidth - window.innerWidth`);
    assert.ok(overflow <= 1, `ending planner mobile horizontal overflow: ${overflow}px`);
    await page.screenshot(path.join(artifactsDir, 'ending-planner-mobile.png'));
    await page.setViewport(1440, 1000, false);
    await page.evalJs(`document.querySelector('.paper-tab[data-tab="trophy-case"]')?.click()`);
    await page.evalJs(`document.querySelector('#trophyGrid .trophy-guide')?.setAttribute('open','')`);
    await page.evalJs(`document.querySelector('#trophyGrid .trophy-card')?.scrollIntoView({ block: 'start' })`);
    await wait(150);
    await page.screenshot(path.join(artifactsDir, 'trophy-guide-desktop.png'));

    if (page.exceptions.length) throw new Error(`Page exceptions: ${page.exceptions.join(' | ')}`);
    console.log(`ok: ending planner flow passed (${initial.targetOptions.length} targets, ${expanded.steps} route steps, ${trophy.guides} trophy guides, PT labels, mobile no overflow)`);
} finally {
    await page.close();
    server.close();
}
