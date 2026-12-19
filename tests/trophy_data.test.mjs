import assert from 'node:assert/strict';
import { trophy_catalog } from '../trophy_catalog.js';
import { buildTrophies } from '../trophy_logic.js';
import { choice_node_catalog } from '../choice_nodes.js';
import { extractGameplayData } from '../gvas_parser/gameplay.js';

assert.equal(trophy_catalog.length, 36);
assert.equal(new Set(trophy_catalog.map(item => item.id)).size, 36);
assert.equal(trophy_catalog.filter(item => item.category === 'Platinum').length, 1);

const donutNode = 'Node_SDN_EP02_SQ0060-0010x_Choice';
const storeNode = 'Node_SDN_EP07_SQ0010-0010x_Choice';
const donutPlenty = choice_node_catalog[donutNode].options[2];
const storeTwinkies = choice_node_catalog[storeNode].options[0];

const base = buildTrophies({
    stats: {
        'NV_RobertMentorCounter': 46,
        'BV_Robert Killed Shroud': 1,
        'BV_Cut Sonar': 0,
        'BV_Chose Waterboy': 1,
        'BV_Told Team Robert': 0,
        'BV_104 Kissed Blazer': 1,
        'BV_Chose Invisigal': 0,
        'BV_BackedOutBlazer': 0,
        'BV_Leaned In': 0,
    },
    choices: [
        { node: donutNode, optionId: donutPlenty, text: 'The long cream ones.', episode: 2 },
        { node: storeNode, optionId: storeTwinkies, text: '[Twinkies]', episode: 7 },
        { node: 'Node_SDN_EP08_SQ0100-0010x_Choice', optionId: 'TEST', text: 'Test', episode: 8 },
    ],
    gameplay: {
        hasSgp: true,
        careerRank: 4,
        hasPhd: true,
        finishedHackingLevels: ['LV_Hacking_101'],
        shifts: [
            { name: 'Shift_1', successes: 10, failures: 2, misses: 0, luckyStat: 1, perfectFit: 1 },
            { name: 'Shift_2', successes: 8, failures: 0, misses: 0, luckyStat: 0, perfectFit: 2 },
        ],
        heroes: [
            { level: 10, stats: [8, 8, 7, 7, 7], synergies: [{ synPoints: 2 }], discoveredCount: 3 },
            { level: 6, stats: [9, 7, 7, 7, 7], synergies: [{ synPoints: 3 }], discoveredCount: 2 },
            { level: 4, stats: [5, 5, 5, 5, 5], synergies: [], discoveredCount: 2 },
            { level: 2, stats: [3, 3, 3, 3, 3], synergies: [], discoveredCount: 2 },
            { level: 1, stats: [2, 2, 2, 2, 2], synergies: [], discoveredCount: 1 },
        ],
    },
});
const baseStatus = Object.fromEntries(base.items.map(item => [item.id, item.status]));
assert.equal(base.counts.total, 36);
assert.equal(baseStatus.ACH_HIRED, 'earned');
assert.equal(baseStatus.ACH_LISTEN, 'earned');
assert.equal(baseStatus.ACH_CONVOY, 'earned');
assert.equal(baseStatus.ACH_PERFORMANCE, 'earned');
assert.equal(baseStatus.ACH_KNIFE, 'earned');
assert.equal(baseStatus.ACH_TIE, 'locked');
assert.equal(baseStatus.ACH_FIRST_SHOT, 'earned');
assert.equal(baseStatus.ACH_SECOND_CHANCE, 'locked');
assert.equal(baseStatus.ACH_TRUTH_TOLD, 'earned');
assert.equal(baseStatus.ACH_TRUTH_HID, 'locked');
assert.equal(baseStatus.ACH_MENTOR_SUCCESS, 'earned');
assert.equal(baseStatus.ACH_MENTOR_FAIL, 'locked');
assert.equal(baseStatus.ACH_VENGEANCE, 'earned');
assert.equal(baseStatus.ACH_MERCY, 'locked');
assert.equal(baseStatus.ACH_CAR, 'earned');
assert.equal(baseStatus.ACH_STRETCHER, 'locked');
assert.equal(baseStatus.ACH_FRIENDS, 'locked');
assert.equal(baseStatus.ACH_DONUT, 'unknown');
assert.equal(baseStatus.ACH_STORE, 'unknown');
assert.equal(baseStatus.ACH_SCEN_SUCCESS, 'earned');
assert.equal(baseStatus.ACH_SCEN_PERFECT, 'earned');
assert.equal(baseStatus.ACH_HERO_MAX, 'earned');
assert.equal(baseStatus.ACH_STAT_MAX, 'locked');
assert.equal(baseStatus.ACH_SYNERGY, 'earned');
assert.equal(baseStatus.ACH_POWER, 'earned');
assert.equal(baseStatus.ACH_TRAIN, 'unknown'); // only 5 heroes in fixture
assert.equal(baseStatus.ACH_DISPATCH_ALL, 'locked');

const opposite = buildTrophies({
    stats: {
        'NV_RobertMentorCounter': 5,
        'BV_Robert Killed Shroud': 0,
        'BV_Cut Sonar': 1,
        'BV_Chose Waterboy': 0,
        'BV_Told Team Robert': 1,
        'BV_104 Kissed Blazer': 0,
        'BV_Chose Invisigal': 1,
        'BV_BackedOutBlazer': 1,
        'BV_Leaned In': 0,
    },
    choices: [],
    gameplay: {
        hasSgp: true,
        careerRank: 2,
        shifts: [{ name: 'Shift_1', successes: 6, failures: 3, misses: 0, luckyStat: 0, perfectFit: 0 }],
        heroes: [{ level: 3, stats: [4, 4, 4, 4, 4], synergies: [{ synPoints: 1 }], discoveredCount: 0 }],
        finishedHackingLevels: [],
    },
});
const oppositeStatus = Object.fromEntries(opposite.items.map(item => [item.id, item.status]));
assert.equal(oppositeStatus.ACH_TIE, 'earned');
assert.equal(oppositeStatus.ACH_KNIFE, 'locked');
assert.equal(oppositeStatus.ACH_SECOND_CHANCE, 'earned');
assert.equal(oppositeStatus.ACH_FIRST_SHOT, 'locked');
assert.equal(oppositeStatus.ACH_TRUTH_HID, 'earned');
assert.equal(oppositeStatus.ACH_TRUTH_TOLD, 'locked');
assert.equal(oppositeStatus.ACH_MENTOR_FAIL, 'earned');
assert.equal(oppositeStatus.ACH_MENTOR_SUCCESS, 'locked');
assert.equal(oppositeStatus.ACH_MERCY, 'locked');
assert.equal(oppositeStatus.ACH_VENGEANCE, 'locked');
assert.equal(oppositeStatus.ACH_CAR, 'locked');
assert.equal(oppositeStatus.ACH_FRIENDS, 'unknown');
assert.equal(oppositeStatus.ACH_PERFORMANCE, 'locked');
assert.equal(oppositeStatus.ACH_SCEN_SUCCESS, 'locked');
assert.equal(oppositeStatus.ACH_SCEN_PERFECT, 'locked');
assert.equal(oppositeStatus.ACH_HERO_MAX, 'locked');
assert.equal(oppositeStatus.ACH_STAT_MAX, 'locked');

for (const [mentor, expected] of [[44, 'locked'], [45, 'earned']]) {
    const check = buildTrophies({
        stats: { 'NV_RobertMentorCounter': mentor, 'BV_Robert Killed Shroud': 0 },
        choices: [],
        gameplay: null,
    });
    assert.equal(check.items.find(item => item.id === 'ACH_MENTOR_SUCCESS').status, expected);
}
for (const trophy of trophy_catalog) {
    assert.ok(trophy.guideEn && trophy.guideEn.length > 20, `missing EN guide: ${trophy.id}`);
    assert.ok(trophy.guidePt && trophy.guidePt.length > 20, `missing PT guide: ${trophy.id}`);
}

const empty = buildTrophies({ stats: {}, choices: [], gameplay: null });
assert.equal(empty.counts.total, 36);
assert.equal(empty.counts.earned, 0);
assert.equal(empty.items.find(item => item.id === 'ACH_DISPATCH_ALL').status, 'unknown');

const noGameplay = extractGameplayData([]);
assert.equal(noGameplay.hasSgp, false);
assert.equal(noGameplay.hasPhd, false);
assert.deepEqual(noGameplay.shifts, []);
assert.deepEqual(noGameplay.heroes, []);

console.log(`ok: ${trophy_catalog.length} trophies, base ${base.counts.earned}/${base.counts.locked}/${base.counts.unknown} earned/locked/unknown`);
