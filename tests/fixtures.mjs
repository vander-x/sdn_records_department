// Sample save fixtures encoded as permalinks for browser audits/tests.
import { stats_to_hash_map } from '../gvas_parser/permalink_map.js';
import { encodeChoiceIds } from '../gvas_parser/choice_decoder.js';
import { choice_node_catalog } from '../choice_nodes.js';
import { choice_catalog } from '../choice_catalog.js';
import { choice_global_stats } from '../choice_global_stats.js';

export const COMPLETED_STATS = {
    'NV_Robert Hero': 20,
    'NV_Robert Antihero': 6,
    'NV_RobertMentorCounter': 42,
    'NV_SweetExitCounter': 9,
    'BV_Told Team Robert': 0,
    'BV_Untie Invisigal': 1,
    'BV_Save ZTeamer': 1,
    'BV_Blamed Visi': 0,
    'BV_102 Fist Bump Royd': 1,
    'BV_Robert Killed Shroud': 0,
    'BV_104 Kissed Blazer': 1,
    'BV_Chose Invisigal': 0,
    'BV_BackedOutBlazer': 0,
    'BV_Leaned In': 0,
};

export const MIDRUN_STATS = {
    'NV_Robert Hero': 7,
    'NV_Robert Antihero': 7,
    'NV_RobertMentorCounter': 14,
    'NV_SweetExitCounter': 1,
    'BV_102 Fist Bump Royd': 0,
    'BV_Cut Sonar': 1,
    'BV_Chose Waterboy': 1,
    'BV_104 Kissed Blazer': 1,
    'BV_Chose Invisigal': 0,
    'BV_BackedOutBlazer': 0,
};

export async function makeSamplePermalink(baseUrl, stats) {
    let bp = 0n;
    let bv = 0n;
    const parts = [];
    for (const [name, value] of Object.entries(stats)) {
        const entry = stats_to_hash_map[name];
        if (!entry) continue;
        if (entry.type === 'boolean') {
            const bit = 1n << BigInt(entry.id);
            bp |= bit;
            if (value) bv |= bit;
        } else {
            parts.push(`${entry.id}:${value}`);
        }
    }
    const choices = [];
    for (const [node, meta] of Object.entries(choice_node_catalog)) {
        const optionIds = meta.options ?? [];
        const rated = optionIds
            .map(id => ({ id, percent: choice_global_stats[id]?.percent }))
            .filter(item => typeof item.percent === 'number' && choice_catalog[item.id]);
        if (!rated.length) continue;
        const avg = rated.reduce((sum, item) => sum + item.percent, 0) / rated.length;
        const popular = rated.find(item => item.percent >= avg) ?? rated[0];
        choices.push({ node, optionId: popular.id });
        if (choices.length >= 4) break;
    }
    const choicePart = await encodeChoiceIds(choices);
    const payload = [`bp:${bp}`, `bv:${bv}`, ...parts];
    if (choicePart) payload.push(`c:${choicePart}`);
    return `${baseUrl}/?s=${Buffer.from(payload.join('|')).toString('base64')}`;
}
