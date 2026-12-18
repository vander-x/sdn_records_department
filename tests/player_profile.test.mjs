import assert from 'node:assert/strict';
import { buildPlayerProfile } from '../player_profile.js';
import { choice_node_catalog } from '../choice_nodes.js';
import { choice_global_stats } from '../choice_global_stats.js';

const summary = (overrides = {}) => ({
    alignment: { hero: 8, antihero: 26, ...(overrides.alignment ?? {}) },
    behavior: {
        trust: { total: 5, done: [{}, {}, {}], percent: 60, label: 'Reliable ally', ...(overrides.trust ?? {}) },
        impulse: { total: 5, done: [{}, {}, {}, {}, {}], percent: 100, label: 'Highly impulsive', ...(overrides.impulse ?? {}) },
    },
});

const donutNode = 'Node_SDN_EP02_SQ0060-0010x_Choice'; // options: 33%, 32%, 35% (avg 33.3%)
const storeNode = 'Node_SDN_EP07_SQ0010-0010x_Choice'; // options: 60%, 11%, 29% (avg 33.3%)
function choiceFor(node, index) {
    const optionId = choice_node_catalog[node].options[index];
    return { node, optionId, text: `Option ${index}`, globalStats: choice_global_stats[optionId] };
}
const repeat = (choice, count) => Array.from({ length: count }, () => ({ ...choice }));

const estp = buildPlayerProfile({
    summary: summary(),
    stats: { 'BV_Robert Killed Shroud': 1 },
    narrativeChoices: repeat(choiceFor(donutNode, 2), 6), // 35% vs 33.3% scene avg => S
});
assert.equal(estp.code, 'ESTP');
assert.equal(estp.displayCode, 'ESTP');
assert.equal(estp.partial, false);
assert.equal(estp.archetype.name, 'The Daredevil');
assert.deepEqual(estp.axes.map(axis => axis.side), ['E', 'S', 'T', 'P']);
assert.equal(estp.axes[0].confidence, 'thin');
assert.equal(estp.axes[0].provisional, false);
assert.equal(estp.axes[0].sample, '5/5 trust checks');
assert.equal(estp.axes[1].sample, '6 rated picks');
assert.equal(estp.axes[2].sample, '34 alignment pts + finale');
assert.equal(estp.axes[2].hasFinale, true);
assert.equal(estp.axes[3].sample, '5/5 impulse checks');

const enfj = buildPlayerProfile({
    summary: summary({
        alignment: { hero: 30, antihero: 4 },
        trust: { total: 5, done: [{}, {}, {}, {}, {}], percent: 100, label: 'High-trust leader' },
        impulse: { total: 5, done: [{}], percent: 20, label: 'Measured under pressure' },
    }),
    stats: { 'BV_Robert Killed Shroud': 0 },
    narrativeChoices: repeat(choiceFor(storeNode, 1), 6), // 11% vs 33.3% scene avg => N
});
assert.equal(enfj.code, 'ENFJ');
assert.equal(enfj.archetype.name, 'The Protagonist');
assert.deepEqual(enfj.axes.map(axis => axis.side), ['E', 'N', 'F', 'J']);

const empty = buildPlayerProfile({
    summary: { alignment: {}, behavior: { trust: {}, impulse: {} } },
    stats: {},
    narrativeChoices: [],
});
assert.equal(empty.code, '????');
assert.equal(empty.displayCode, '····');
assert.equal(empty.hasUnknown, true);
assert.equal(empty.partial, true);
assert.equal(empty.knownAxes, 0);
assert.equal(empty.archetype.name, 'Open dossier');
assert.equal(empty.candidateArchetypes.length, 16);
assert.equal(empty.possibleCodes.length, 16);
assert.equal(empty.axes.length, 4);
assert.equal(empty.axes[0].checksSeen, 0);
assert.equal(empty.axes[0].checksTotal, 5);

// Partial save matching a mid-run Steam save: 3 known axes, T/F tied and open.
const partial = buildPlayerProfile({
    summary: {
        alignment: { hero: 7, antihero: 7 },
        behavior: {
            trust: { total: 1, done: [], percent: 0, label: 'Guarded operator' },
            impulse: { total: 3, done: [{}, {}, {}], percent: 100, label: 'Highly impulsive' },
        },
    },
    stats: { 'BV_102 Fist Bump Royd': 0 },
    narrativeChoices: repeat(choiceFor(donutNode, 2), 6),
});
assert.equal(partial.code, 'IS?P');
assert.equal(partial.displayCode, 'IS·P');
assert.equal(partial.partial, true);
assert.equal(partial.knownAxes, 3);
assert.equal(partial.archetype.name, 'Partial read');
assert.deepEqual(partial.candidateArchetypes.map(item => item.code), ['ISTP', 'ISFP']);
assert.deepEqual(partial.candidateArchetypes.map(item => item.name), ['The Fixer', 'The Free Spirit']);
assert.equal(partial.axes[0].side, 'I');
assert.equal(partial.axes[0].provisional, true);
assert.equal(partial.axes[0].confidence, 'thin');
assert.equal(partial.axes[0].sample, '1/5 trust checks');
const partialTf = partial.axes.find(axis => axis.key === 'TF');
assert.equal(partialTf.side, '?');
assert.equal(partialTf.tied, true);
assert.equal(partialTf.hero, 7);
assert.equal(partialTf.antihero, 7);
assert.equal(partialTf.sample, '14 alignment pts');
assert.equal(partialTf.evidence, 'Hero 7 / Antihero 7 (tied — Shroud outcome missing).');
assert.equal(partial.axes[3].side, 'P');
assert.equal(partial.axes[3].sample, '3/5 impulse checks');

// The Shroud finale tiebreaker still settles T/F when counters are tied.
const tiedWithFinale = buildPlayerProfile({
    summary: summary({ alignment: { hero: 7, antihero: 7 } }),
    stats: { 'BV_Robert Killed Shroud': 1 },
    narrativeChoices: repeat(choiceFor(donutNode, 2), 4),
});
assert.equal(tiedWithFinale.axes.find(axis => axis.key === 'TF').side, 'T');
assert.equal(tiedWithFinale.axes.find(axis => axis.key === 'TF').tied, false);

// S/N with 1-2 rated picks shows a provisional tendency instead of "no data".
const provisionalSn = buildPlayerProfile({
    summary: { alignment: {}, behavior: { trust: {}, impulse: {} } },
    stats: {},
    narrativeChoices: [choiceFor(donutNode, 2)],
});
const snAxis = provisionalSn.axes.find(axis => axis.key === 'SN');
assert.equal(snAxis.side, 'S');
assert.equal(snAxis.provisional, true);
assert.equal(snAxis.confidence, 'thin');
assert.equal(snAxis.ratedPicks, 1);
assert.equal(snAxis.ratedNeeded, 2);

console.log(`ok: player profile cases passed (${estp.code} / ${enfj.code} / ${partial.code} partial / unknown-safe)`);
