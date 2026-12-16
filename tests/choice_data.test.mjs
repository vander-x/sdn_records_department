import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
    decodeChoiceKeyHex,
    decodeChoiceOptionId,
    encodeChoiceIds,
    decodeChoiceIds,
} from '../gvas_parser/choice_decoder.js';
import { choice_catalog } from '../choice_catalog.js';
import { choice_node_catalog } from '../choice_nodes.js';
import { choice_node_keys } from '../choice_node_keys.js';
import { choice_scene_images } from '../choice_scene_images.js';
import { choice_node_scenes } from '../choice_node_scenes.js';
import { choice_global_stats } from '../choice_global_stats.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Decoding helpers
assert.equal(decodeChoiceKeyHex('CHOICE_RWmJ9eNBn-hTT9CMoVycxQ'), '456989F5E3419FE8534FD08CA15C9CC5');
assert.equal(decodeChoiceOptionId(new Uint8Array([
    0xf9, 0x82, 0xfb, 0x06, 0xf8, 0x4e, 0x89, 0x10,
    0x35, 0x1e, 0x86, 0xa6, 0x24, 0x6e, 0x75, 0x6f,
])), '06FB82F910894EF8A6861E356F756E24');

// Data consistency
assert.ok(Object.keys(choice_catalog).length >= 420);
assert.equal(Object.keys(choice_node_scenes).length, 189);
assert.ok(Object.keys(choice_node_keys).length >= 180);

let missingImages = 0;
for (const node of Object.values(choice_scene_images)) {
    for (const file of Object.values(node)) {
        if (!fs.existsSync(path.join(root, 'assets/img/choices', file))) missingImages++;
        if (!fs.existsSync(path.join(root, 'assets/img/choices-320', file))) missingImages++;
    }
}
for (const file of Object.values(choice_node_scenes)) {
    if (!fs.existsSync(path.join(root, file))) missingImages++;
    const small = file.replace('/scenes/', '/scenes-320/');
    if (!fs.existsSync(path.join(root, small))) missingImages++;
}
assert.equal(missingImages, 0, 'every mapped 640px and 320px scene file should exist');

for (const [id, stat] of Object.entries(choice_global_stats)) {
    assert.ok(choice_catalog[id], `global stat ${id} should be in choice catalog`);
    assert.ok(Number.isFinite(stat.percent) && stat.percent >= 0 && stat.percent <= 100);
}

// Node-aware permalink roundtrip preserves duplicate-optionId context.
const duplicateNode = 'Node_SDN_EP03_SQ0070-0011b_Choice';
const duplicateOption = choice_node_catalog[duplicateNode].options[0];
const encoded = await encodeChoiceIds([{ optionId: duplicateOption, node: duplicateNode }]);
const decoded = await decodeChoiceIds(encoded);
assert.equal(decoded.length, 1);
assert.equal(decoded[0].optionId, duplicateOption);
assert.equal(decoded[0].node, duplicateNode);
assert.equal(decoded[0].context, choice_node_catalog[duplicateNode].context ?? null);
assert.equal(decoded[0].speaker, choice_node_catalog[duplicateNode].speaker ?? null);

// Legacy permalink without node suffix still decodes.
const legacy = await decodeChoiceIds((Object.keys(choice_catalog).sort().indexOf(duplicateOption)).toString(36));
assert.equal(legacy[0].optionId, duplicateOption);

console.log(`ok: ${Object.keys(choice_catalog).length} options, ${Object.keys(choice_node_scenes).length} node scenes, ${Object.keys(choice_global_stats).length} global stats`);
