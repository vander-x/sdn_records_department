// Dedicated browser flow: mid-run dashboard -> "Open EP" planner jump; post-game targets;
// actionable trophy checklist; desktop + mobile screenshots.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { startStaticServer, launchPage, wait } from './harness.mjs';
import { makeSamplePermalink, COMPLETED_STATS, MIDRUN_STATS } from './fixtures.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const artifactsDir = process.env.ARTIFACTS_DIR || path.join(root, 'test-artifacts');
fs.mkdirSync(artifactsDir, { recursive: true });

const { server, baseUrl } = await startStaticServer(root);
const page = await launchPage({ url: 'about:blank' });
try {
    // ── Mid-run dashboard ──────────────────────────────────────────────
    await page.navigate(await makeSamplePermalink(baseUrl, MIDRUN_STATS));
    const mid = JSON.parse(await page.evalJs(`JSON.stringify({
        activeTab: document.querySelector('.paper-tab.active')?.dataset.tab || '',
        hasNext: Boolean(document.querySelector('#runDebriefCard .debrief-next')),
        hasPost: Boolean(document.querySelector('#runDebriefCard .debrief-post')),
        personaOpen: document.getElementById('personaDetails')?.open,
        extrasOpen: document.getElementById('profileExtras')?.open,
        personaCardExists: Boolean(document.getElementById('playerProfileCard')),
        duplicateExtras: Boolean(document.getElementById('rarestCard')),
        progress: document.querySelector('.debrief-progress-head strong')?.textContent || '',
        nextButtons: [...document.querySelectorAll('#runDebriefCard .debrief-next [data-jump-episode]')].map(b => b.dataset.jumpEpisode),
        lockedChoiceActions: document.querySelectorAll('.trophy-card--locked .trophy-action[data-open-planner="true"]').length,
        kpiTiles: document.querySelectorAll('#runDebriefCard .debrief-grid .debrief-tile').length,
        facts: document.querySelectorAll('#runDebriefCard .debrief-facts .debrief-fact').length,
        moreClosed: !document.getElementById('debriefMore')?.open,
        visibleNextRows: document.querySelectorAll('#runDebriefCard .debrief-next > .debrief-next-list > .debrief-next-row').length,
        extraNextDetails: Boolean(document.querySelector('#runDebriefCard .debrief-next .debrief-more-actions')),
        visibleTrophyCards: document.querySelectorAll('#trophyGrid .trophy-card').length,
    })`));
    assert.equal(mid.activeTab, 'profile-analysis', 'Summary tab should be default');
    assert.equal(mid.hasNext, true, 'mid-run dashboard missing next steps');
    assert.equal(mid.hasPost, false, 'mid-run dashboard should not show post-game targets');
    assert.equal(mid.personaOpen, false, 'persona should start collapsed');
    assert.equal(mid.extrasOpen, false, 'extras should start collapsed');
    assert.equal(mid.personaCardExists, true, 'persona card should remain in DOM inside details');
    assert.equal(mid.duplicateExtras, false, 'duplicate rarest card should be gone');
    assert.ok(mid.nextButtons.includes('5'), `expected an EP 5 action, got ${mid.nextButtons}`);
    assert.equal(mid.kpiTiles, 4, 'summary should show 4 executive KPI tiles');
    assert.ok(mid.facts >= 3, `summary facts strip too short: ${mid.facts}`);
    assert.equal(mid.moreClosed, true, 'detailed dossier should start collapsed');
    assert.ok(mid.visibleNextRows >= 1 && mid.visibleNextRows <= 3, `next moves should be capped at 3, got ${mid.visibleNextRows}`);
    assert.equal(mid.extraNextDetails, true, 'extra next moves should live in a disclosure');
    assert.ok(mid.visibleTrophyCards <= 6, `trophy grid should cap first view at 6, got ${mid.visibleTrophyCards}`);

    await page.evalJs(`document.querySelector('#runDebriefCard .debrief-next [data-jump-episode="5"]')?.click()`);
    await wait(400);
    const jump = JSON.parse(await page.evalJs(`JSON.stringify({
        activeTab: document.querySelector('.paper-tab.active')?.dataset.tab || '',
        planner: Boolean(document.getElementById('plannerMode')?.checked),
        mode: document.querySelector('.choice-mode-btn.active')?.dataset.choiceMode || '',
        activeEpisode: document.querySelector('#choiceEpisodeFilters .choice-episode-btn.active')?.textContent?.trim() || '',
        openEpisodes: [...document.querySelectorAll('#choicesList .planner-episode[open] > summary .journey-episode-title')].map(el => el.textContent.trim()),
        cardCount: document.querySelectorAll('#choicesList .planner-card').length,
        nextStep: Boolean(document.getElementById('plannerNextStep')),
        search: document.getElementById('choiceSearch')?.value || '',
    })`));
    assert.equal(jump.activeTab, 'dialogue-choices', 'Open EP should activate Choices tab');
    assert.equal(jump.planner, true, 'Open EP should enable full catalog mode');
    assert.equal(jump.mode, 'planner', 'segmented control should show Full catalog');
    assert.match(jump.activeEpisode, /EP 5\b/, 'episode filter should be EP 5');
    assert.ok(jump.cardCount > 0, 'planner should show episode cards');
    assert.equal(jump.search, '', 'search should be cleared by Open EP');
    assert.ok(jump.nextStep, 'planner next-step panel should render');

    await page.evalJs(`document.querySelector('.paper-tab[data-tab="profile-analysis"]')?.click()`);
    await page.evalJs(`document.getElementById('runDebriefCard')?.scrollIntoView({ block: 'start' })`);
    await wait(150);
    await page.screenshot(path.join(artifactsDir, 'midrun-desktop.png'));

    await page.setViewport(390, 844, true);
    await wait(150);
    const mobileOverflow = await page.evalJs(`document.documentElement.scrollWidth - window.innerWidth`);
    assert.ok(mobileOverflow <= 1, `mid-run mobile horizontal overflow: ${mobileOverflow}px`);
    await page.evalJs(`window.scrollTo(0, 0)`);
    await wait(100);
    await page.screenshot(path.join(artifactsDir, 'midrun-mobile.png'));
    await page.setViewport(1440, 1000, false);

    // ── Actionable trophies ────────────────────────────────────────────
    await page.evalJs(`document.querySelector('.paper-tab[data-tab="trophy-case"]')?.click()`);
    await page.evalJs(`document.querySelector('[data-trophy-filter="missing"]')?.click()`);
    await wait(150);
    const trophy = JSON.parse(await page.evalJs(`JSON.stringify({
        missingActive: document.querySelector('.trophy-filter.active')?.dataset.trophyFilter || '',
        cards: document.querySelectorAll('#trophyGrid .trophy-card').length,
        cardsWithAction: document.querySelectorAll('#trophyGrid .trophy-action').length,
        plannerLinks: document.querySelectorAll('#trophyGrid .trophy-action[data-open-planner="true"]').length,
    })`));
    assert.equal(trophy.missingActive, 'missing', 'Missing filter should be active');
    assert.ok(trophy.cards > 0 && trophy.cardsWithAction > 0, 'Missing trophies need actionable buttons');
    assert.ok(trophy.plannerLinks > 0, 'Missing choice trophies should link to the planner');
    await page.evalJs(`document.querySelector('#trophyGrid .trophy-action[data-open-planner="true"]')?.click()`);
    await wait(350);
    const trophyJump = JSON.parse(await page.evalJs(`JSON.stringify({
        activeTab: document.querySelector('.paper-tab.active')?.dataset.tab || '',
        planner: Boolean(document.getElementById('plannerMode')?.checked),
    })`));
    assert.equal(trophyJump.activeTab, 'dialogue-choices');
    assert.equal(trophyJump.planner, true);
    await page.screenshot(path.join(artifactsDir, 'trophies-check.png'));

    // ── Post-game dashboard ────────────────────────────────────────────
    await page.navigate(await makeSamplePermalink(baseUrl, COMPLETED_STATS));
    const post = JSON.parse(await page.evalJs(`JSON.stringify({
        activeTab: document.querySelector('.paper-tab.active')?.dataset.tab || '',
        hasPost: Boolean(document.querySelector('#runDebriefCard .debrief-post')),
        hasNext: Boolean(document.querySelector('#runDebriefCard .debrief-next')),
        archive: Boolean(document.querySelector('#runDebriefCard #routeArchiveCard')),
        ctas: document.querySelectorAll('#runDebriefCard .debrief-post .debrief-cta').length,
        replayRows: document.querySelectorAll('#runDebriefCard .debrief-replay-list li').length,
        hasCompare: Boolean(document.getElementById('dashboardCompareBtn')),
        kpiTiles: document.querySelectorAll('#runDebriefCard .debrief-grid .debrief-tile').length,
        visibleReplayRows: document.querySelectorAll('#runDebriefCard .debrief-post > .debrief-replay-list > li').length,
        extraReplayDetails: Boolean(document.querySelector('#runDebriefCard .debrief-post .debrief-more-actions')),
        moreClosed: !document.getElementById('debriefMore')?.open,
    })`));
    assert.equal(post.activeTab, 'profile-analysis');
    assert.equal(post.hasPost, true, 'post-game dashboard section missing');
    assert.equal(post.hasNext, false, 'post-game should not show mid-run next steps');
    assert.equal(post.archive, true, 'route archive should be part of the dashboard');
    assert.ok(post.ctas >= 3, `expected >=3 post-game CTAs, got ${post.ctas}`);
    assert.ok(post.replayRows > 0, 'post-game replay targets should list forks');
    assert.equal(post.hasCompare, true, 'post-game compare CTA missing');
    assert.equal(post.kpiTiles, 4, 'post-game summary should show 4 KPI tiles');
    assert.ok(post.visibleReplayRows >= 1 && post.visibleReplayRows <= 3, `post-game targets should cap at 3, got ${post.visibleReplayRows}`);
    assert.equal(post.extraReplayDetails, true, 'extra replay targets should live in a disclosure');
    assert.equal(post.moreClosed, true, 'post-game dossier details should start collapsed');
    await page.evalJs(`document.getElementById('runDebriefCard')?.scrollIntoView({ block: 'start' })`);
    await wait(150);
    await page.screenshot(path.join(artifactsDir, 'postgame-desktop.png'));

    await page.evalJs(`document.querySelector('#runDebriefCard .debrief-post [data-jump-tab="dialogue-choices"][data-open-planner="true"]')?.click()`);
    await wait(400);
    const planNext = JSON.parse(await page.evalJs(`JSON.stringify({
        activeTab: document.querySelector('.paper-tab.active')?.dataset.tab || '',
        planner: Boolean(document.getElementById('plannerMode')?.checked),
        mode: document.querySelector('.choice-mode-btn.active')?.dataset.choiceMode || '',
        activeEpisode: document.querySelector('#choiceEpisodeFilters .choice-episode-btn.active')?.dataset.episode || '',
    })`));
    assert.equal(planNext.activeTab, 'dialogue-choices');
    assert.equal(planNext.planner, true);
    assert.equal(planNext.mode, 'planner');
    assert.equal(planNext.activeEpisode, 'all');

    await page.evalJs(`document.querySelector('.paper-tab[data-tab="profile-analysis"]')?.click()`);
    await page.evalJs(`window.scrollTo(0, 0)`);
    await wait(120);
    await page.setViewport(390, 844, true);
    await wait(150);
    const postMobileOverflow = await page.evalJs(`document.documentElement.scrollWidth - window.innerWidth`);
    assert.ok(postMobileOverflow <= 1, `post-game mobile horizontal overflow: ${postMobileOverflow}px`);
    await page.evalJs(`window.scrollTo(0, 0)`);
    await wait(100);
    await page.screenshot(path.join(artifactsDir, 'postgame-mobile.png'));

    assert.deepEqual(page.exceptions, [], `page exceptions: ${page.exceptions.join(' | ')}`);
    assert.deepEqual(page.consoleErrors, [], `console errors: ${page.consoleErrors.join(' | ')}`);
    console.log(`ok: dashboard flow passed (mid-run Open EP5 -> planner EP5; trophies missing -> planner; post-game CTAs/replay; screenshots in ${artifactsDir})`);
} finally {
    await page.close();
    server.close();
}
