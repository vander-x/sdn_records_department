import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const pt = fs.readFileSync(path.join(root, 'pt_ui_texts.js'), 'utf8');

// Unique IDs in the static document.
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
assert.deepEqual(duplicates, [], `duplicate static ids: ${duplicates.join(', ')}`);

// Core accessibility hooks.
assert.match(html, /class="skip-link"/, 'missing skip link');
assert.match(html, /id="srStatus"[^>]*role="status"[^>]*aria-live="polite"/, 'missing live status region');
assert.match(html, /id="errorDisplay"[^>]*tabindex="-1"/, 'error panel should be focusable');
assert.match(html, /id="retryUploadBtn"/, 'missing retry upload action');
assert.match(html, /id="paperTitle"[^>]*tabindex="-1"/, 'results title should receive focus');
assert.ok(html.includes('<th scope="col" style="width:50%;">'), 'sortable headers need scope=col');
assert.match(html, /data-sort="name"/, 'missing sortable name header');

// The auto-rotating ticker must not spam assistive tech.
const tickerTag = html.match(/<div[^>]*id="dispatchTicker"[^>]*>/)?.[0] ?? '';
assert.doesNotMatch(tickerTag, /aria-live|role="status"/, 'ticker must not be a live region');

// Localized strings for previously leaked runtime states.
assert.match(app, /L\('Save comparison', 'Comparação de saves'\)/);
assert.match(app, /L\('Changed stats', 'Estatísticas alteradas'\)/);
assert.match(app, /L\('Only in current save', 'Só no save atual'\)/);
assert.match(app, /L\('No career records on file\. Someone filed them under “later\.”', 'Nenhum registro de carreira no arquivo\. Alguém arquivou tudo em “depois”\.'\)/);
assert.match(app, /L\('No records match\. Try a less creative filter\.', 'Nenhum registro corresponde\. Tente um filtro menos criativo\.'\)/);
assert.match(app, /L\('SDN HELP DESK \/\/ LOCAL FILE', 'SDN HELP DESK \/\/ ARQUIVO LOCAL'\)/);
assert.match(app, /copiar o stat bruto/);
assert.match(pt, /"Please choose a Dispatch \.sav file/);
assert.match(pt, /"That file is too large to be a Dispatch save file\.": "Esse arquivo é grande demais/);

// Accessibility behaviours expected in app logic.
assert.match(app, /aria-sort/, 'missing aria-sort handling');
assert.match(app, /beforeprint/, 'print should open details');
assert.match(app, /prefers-reduced-motion/, 'missing reduced-motion handling');
assert.match(app, /function localizeMessage/, 'missing fatal-error localization');
assert.match(app, /aria-label="\$\{escapeHtml\(L\('Trophy summary'/);

// Layout and typography safeguards.
assert.match(css, /\.hero-grid\s*\{[^}]*grid-template-columns/s, 'hero should be two columns on desktop');
assert.match(css, /\.paper-tabs\s*\{[^}]*overflow-x:\s*auto/s, 'tabs should scroll horizontally');
assert.match(css, /min-height:\s*44px/, 'touch targets should be 44px on mobile');
assert.match(css, /content-visibility:\s*auto/, 'planner lists should use content-visibility');
assert.match(html, /<main id="mainContent">/, 'missing main landmark');
assert.match(html, /modulepreload/, 'modulepreload hints missing');
assert.match(html, /data-static="en-linux"/, 'static finder body missing');
assert.match(app, /function updateSkipLink/, 'dynamic skip link missing');
assert.match(css, /font-display:\s*optional/, 'font-display optional missing');
assert.doesNotMatch(css, /\.what-if-/, 'dead what-if CSS should be gone');
assert.match(app, /trophy-filter.*data-trophy-filter="\$\{value\}"|data-trophy-filter=/);
assert.match(app, /trophyFilter === 'missing'/, 'trophy missing filter should exist');
assert.match(app, /trophy-action/, 'trophies need actionable buttons');
assert.match(app, /class="choice-more"/, 'choices list needs a show-all disclosure');
assert.match(app, /function buildEndingPlannerHtml/, 'ending planner UI missing');
assert.match(app, /id="endingPlanner"/, 'ending planner container missing');
assert.match(app, /id="endingTargetSelect"/, 'ending target select missing');
assert.match(app, /trophy-guide/, 'trophy unlock guides missing');
assert.match(app, /MENTOR_HERO_THRESHOLD = 45;/, 'Mentor threshold should be 45');
assert.match(app, /SWEET_EXIT_THRESHOLD = 10;/, 'Sweet Exit threshold should be 10');
assert.match(app, /const visibleLimit = 6;/, 'dashboard lists should cap the first view');
assert.doesNotMatch(html, /id="showContext"\s+checked/, 'preceding-line context should start collapsed/off');
assert.match(app, /Resumo do turno \/\/ avaliação de desempenho/, 'dashboard copy should use natural PT shift wording');
assert.doesNotMatch(app, /Debrief da run|Leanou/, 'anglicisms/awkward PT copy should not return');
const ptKeys = [...pt.matchAll(/^\s{4}"((?:[^"\\]|\\.)+)":/gm)].map(m => m[1]);
assert.equal(new Set(ptKeys).size, ptKeys.length, 'pt_ui_texts must not contain duplicate keys');

console.log('ok: ui quality checks passed (ids, a11y hooks, i18n leaks, touch/typography, copy)');
