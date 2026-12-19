import assert from 'node:assert/strict';
import { ROUTE_TARGETS, buildEndingPlan, ROUTE_THRESHOLDS } from '../ending_routes.js';
import { choice_catalog } from '../choice_catalog.js';
import { choice_node_catalog } from '../choice_nodes.js';

assert.deepEqual(ROUTE_THRESHOLDS, { hero: 20, antihero: 20, mentor: 45, sweetExit: 10 });

// Every route step must reference real nodes and option GUIDs that belong to those nodes.
for (const target of ROUTE_TARGETS) {
    const plan = buildEndingPlan(target.id, { stats: {} });
    assert.ok(plan.steps.length > 0, `${target.id} has no steps`);
    for (const step of plan.steps) {
        for (const node of step.nodes) {
            assert.ok(choice_node_catalog[node], `missing node ${node}`);
        }
        const catalogIds = new Set(step.nodes.flatMap(node => choice_node_catalog[node].options || []));
        for (const id of step.recommended.ids) {
            assert.ok(catalogIds.has(id), `${target.id}/${step.id}: option ${id} not in node options`);
            assert.ok(choice_catalog[id]?.text, `missing option text for ${id}`);
        }
    }
    assert.ok(plan.steps.every(step => ['upcoming', 'missing'].includes(step.status)));
}

const hero = buildEndingPlan('true-hero', { stats: {}, choices: [] });
assert.ok(hero.projected.hero >= 20, `hero route only projects ${hero.projected.hero} hero`);
assert.ok(hero.steps.some(step => step.id === 'ep8_toxic' && /Come and claim it|Where's Shroud/.test(step.recommended.text)));

const anti = buildEndingPlan('antihero', { stats: {}, choices: [] });
assert.ok(anti.projected.antihero >= 20, `antihero route only projects ${anti.projected.antihero} antihero`);

const everyman = buildEndingPlan('everyman', { stats: {}, choices: [] });
assert.ok(everyman.projected.hero < 20 && everyman.projected.antihero < 20,
    `everyman route projects ${everyman.projected.hero}/${everyman.projected.antihero}`);
assert.ok(everyman.steps.some(step => step.id === 'ep8_untie'));

const visi = buildEndingPlan('visi-hero', { stats: {}, choices: [] });
assert.ok(visi.steps.some(step => step.id === 'ep7_vote' && step.recommended.text === '[Defend Her]'));
assert.ok(visi.steps.some(step => step.id === 'ep8_untie' && step.recommended.text === '[Untie Her]'));
assert.ok(visi.gameplay.some(item => item.id === 'train_invisigal'));
assert.ok(visi.projected.mentor > 0);
assert.ok(visi.warningPt.includes('45'));

const spare = buildEndingPlan('spare-shroud', { stats: {}, choices: [] });
assert.ok(spare.steps.some(step => step.id === 'ep8_shroud' && step.recommended.text === '[Spare Him]' && step.recommended.effects.hero === 5));
const kill = buildEndingPlan('kill-shroud', { stats: {}, choices: [] });
assert.ok(kill.steps.some(step => step.id === 'ep8_shroud' && step.recommended.text === '[Kill Him]' && step.recommended.effects.antihero === 5));

const blazer = buildEndingPlan('romance-blazer', { stats: {}, choices: [] });
assert.ok(blazer.steps.some(step => step.id === 'ep4_date' && step.recommended.text === '[Dinner with Blazer]'));
assert.ok(blazer.steps.some(step => step.id === 'ep4_dinner_kiss' && step.recommended.text === '[Kiss Her]'));

const visiRomance = buildEndingPlan('romance-invisigal', { stats: {}, choices: [] });
assert.ok(visiRomance.steps.some(step => step.id === 'ep4_date' && step.recommended.text === '[Movie with Invisigal]'));
assert.ok(visiRomance.steps.some(step => step.id === 'ep7_lean' && step.recommended.text === '[Lean In]'));
assert.ok(visiRomance.steps.some(step => step.id === 'ep8_untie' && step.recommended.text === '[Untie Her]'));
assert.ok(visiRomance.projected.sweet >= 10);

const noRomance = buildEndingPlan('no-romance', { stats: {}, choices: [] });
assert.ok(noRomance.steps.some(step => step.id === 'ep4_dinner_kiss' && step.recommended.text !== '[Kiss Her]'));
assert.ok(noRomance.steps.some(step => step.id === 'ep5_second_date' && step.recommended.text.includes('pump the brakes')));

// Saved-choice matching marks done/different for current run.
const savedHero = buildEndingPlan('true-hero', {
    stats: { 'NV_Robert Hero': 7, 'NV_Robert Antihero': 7 },
    choices: [
        { node: 'Node_SDN_EP01_SQ0010-0030x_Choice', optionId: '806E0C2404DD46969B7CAC8FB6CC89B9', episode: 1 }, // Pull Him Back (matches)
        { node: 'Node_SDN_EP01_SQ0015-0200x_Choice', optionId: '1337635D07964B1EB94C00541274461E', episode: 1 }, // Prepare to die (different)
    ],
});
assert.equal(savedHero.steps.find(step => step.id === 'ep1_goon').status, 'done');
const diff = savedHero.steps.find(step => step.id === 'ep1_line');
assert.equal(diff.status, 'different');
assert.ok(diff.chosen.text.includes('Prepare to die'));

// Tables follow the current patch thresholds in copy.
assert.equal(ROUTE_TARGETS.find(target => target.id === 'true-hero').titleEn.includes('True Hero'), true);

console.log(`ok: ending routes passed (${ROUTE_TARGETS.length} targets, ${hero.steps.length} hero steps, everyman ${everyman.projected.hero}/${everyman.projected.antihero})`);
