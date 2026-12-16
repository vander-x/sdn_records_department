import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
    decodeChoiceKeyHex,
    decodeChoiceOptionId,
    extractPlayerChoices,
    encodeChoiceIds,
    decodeChoiceIds,
} from '../gvas_parser/choice_decoder.js';
import { choice_catalog } from '../choice_catalog.js';
import { choice_node_catalog } from '../choice_nodes.js';
import { choice_node_keys } from '../choice_node_keys.js';
import { choice_scene_images } from '../choice_scene_images.js';
import { choice_node_scenes } from '../choice_node_scenes.js';
import { choice_global_stats } from '../choice_global_stats.js';
import {
    robertPersonality,
    HERO_ENDING_THRESHOLD,
    ANTIHERO_ENDING_THRESHOLD,
} from '../gvas_parser/personality.js';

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

// Robert personality gates: Hero >= 20, Antihero >= 20, both under 20 = Everyman.
assert.equal(HERO_ENDING_THRESHOLD, 20);
assert.equal(ANTIHERO_ENDING_THRESHOLD, 20);

const antihero = robertPersonality({ 'NV_Robert Hero': 8, 'NV_Robert Antihero': 26 });
assert.equal(antihero.key, 'antihero');
assert.equal(antihero.label, 'Antihero');
assert.match(antihero.description, /mostly meant well/i);
assert.equal(antihero.heroMet, false);
assert.equal(antihero.antiheroMet, true);

const trueHero = robertPersonality({ 'NV_Robert Hero': 20, 'NV_Robert Antihero': 0 });
assert.equal(trueHero.key, 'true-hero');
assert.equal(trueHero.label, 'True Hero');
assert.match(trueHero.description, /right thing at the right time/i);

const everyman = robertPersonality({ 'NV_Robert Hero': 12, 'NV_Robert Antihero': 14 });
assert.equal(everyman.key, 'everyman');
assert.equal(everyman.label, 'Everyman');
assert.match(everyman.description, /kept everyone guessing/i);

const antiheroBoundary = robertPersonality({ 'NV_Robert Hero': 19, 'NV_Robert Antihero': 20 });
assert.equal(antiheroBoundary.key, 'antihero');
const trueHeroBoundary = robertPersonality({ 'NV_Robert Hero': 20, 'NV_Robert Antihero': 19 });
assert.equal(trueHeroBoundary.key, 'true-hero');
const bothHighAnti = robertPersonality({ 'NV_Robert Hero': 21, 'NV_Robert Antihero': 30 });
assert.equal(bothHighAnti.key, 'antihero');
const bothHighHero = robertPersonality({ 'NV_Robert Hero': 31, 'NV_Robert Antihero': 21 });
assert.equal(bothHighHero.key, 'true-hero');
const tieHigh = robertPersonality({ 'NV_Robert Hero': 20, 'NV_Robert Antihero': 20 });
assert.equal(tieHigh.key, 'everyman');
const missing = robertPersonality({});
assert.equal(missing.key, 'unknown');
const onlyHero = robertPersonality({ 'NV_Robert Hero': 25 });
assert.equal(onlyHero.key, 'true-hero');
const onlyAnti = robertPersonality({ 'NV_Robert Antihero': 25 });
assert.equal(onlyAnti.key, 'antihero');
const numericStrings = robertPersonality({ 'NV_Robert Hero': '25', 'NV_Robert Antihero': '4' });
assert.equal(numericStrings.key, 'true-hero');

// Save extraction handles known choices, node-key disambiguation, and unknown future option IDs.
function optionBytes(hex) {
    const bytes = new Uint8Array(16);
    for (let i = 0; i < 16; i += 4) {
        const chunk = hex.slice(i * 2, (i + 4) * 2);
        for (let j = 0; j < 4; j++) {
            bytes[i + j] = parseInt(chunk.slice((3 - j) * 2, (4 - j) * 2), 16);
        }
    }
    return bytes;
}
function saveProperties(entries) {
    const mapValue = entries.map(([keyBytes, optionBytesValue]) => [
        `CHOICE_${Buffer.from(keyBytes).toString('base64url')}`,
        [{ value: optionBytesValue }],
    ]);
    return [{
        type: 'ArrayProperty',
        name: 'SceneSnapshots',
        value: [[null, { value: mapValue }]],
    }];
}
const knownNode = 'Node_SDN_EP01_SQ0010-0010x_Choice';
const keyForNode = node => Buffer.from(
    Object.entries(choice_node_keys).find(([, mapped]) => mapped === node)[0],
    'hex',
);
const knownKey = keyForNode(knownNode);
const duplicateKey = keyForNode(duplicateNode);
const unknownKey = Uint8Array.from({ length: 16 }, (_, i) => i + 1);
const unknownOption = new Uint8Array(16).fill(0xff);
const extracted = await extractPlayerChoices(saveProperties([
    [knownKey, optionBytes(choice_node_catalog[knownNode].options[1])],
    [duplicateKey, optionBytes(duplicateOption)],
    [unknownKey, unknownOption],
]));
assert.equal(extracted.length, 3);
assert.equal(extracted[0].node, knownNode);
assert.match(extracted[0].speaker, /Soothing Voice/i);
assert.equal(extracted[0].image, 'assets/img/choices/101_who_are_you.webp');
assert.equal(extracted[1].node, duplicateNode);
assert.equal(extracted[2].optionId, 'F'.repeat(32));
assert.equal(extracted[2].text, null);
assert.equal(extracted[2].image, null);
assert.equal(extracted[2].globalStats, null);

console.log(`ok: ${Object.keys(choice_catalog).length} options, ${Object.keys(choice_node_scenes).length} node scenes, ${Object.keys(choice_global_stats).length} global stats, personality + extraction cases passed`);
