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
assert.equal(estp.archetype.name, 'The Daredevil');
assert.deepEqual(estp.axes.map(axis => axis.side), ['E', 'S', 'T', 'P']);
assert.equal(estp.axes[0].confidence, 'thin');
assert.equal(estp.axes[0].sample, '5 trust checks');
assert.equal(estp.axes[1].sample, '6 rated picks');
assert.equal(estp.axes[2].sample, '34 alignment pts + finale');
assert.equal(estp.axes[3].sample, '5 impulse checks');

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
assert.equal(empty.hasUnknown, true);
assert.equal(empty.knownAxes, 0);
assert.equal(empty.archetype.name, 'Unclassified');
assert.equal(empty.axes.length, 4);

console.log(`ok: player profile cases passed (${estp.code} / ${enfj.code} / unknown-safe)`);
