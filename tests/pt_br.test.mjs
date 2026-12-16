import assert from 'node:assert/strict';
import { choice_catalog } from '../choice_catalog.js';
import { choice_node_catalog } from '../choice_nodes.js';
import { pt_game_texts } from '../pt_game_texts.js';
import { pt_ui_texts, pt_ui_patterns } from '../pt_ui_texts.js';
import { pt_trophy_texts } from '../pt_trophy_texts.js';

const clean = value => value?.replace(/\s*\|\s*/g, ' ').replace(/\s+/g, ' ').trim();
const missingChoices = [];
for (const [optionId, meta] of Object.entries(choice_catalog)) {
    const english = clean(meta.text);
    if (!english) continue;
    if (!pt_game_texts[english]) missingChoices.push([optionId, english]);
}
assert.equal(missingChoices.length, 0, `untranslated choice texts: ${JSON.stringify(missingChoices.slice(0, 5))}`);

const missingContexts = [];
for (const [node, meta] of Object.entries(choice_node_catalog)) {
    const english = clean(meta.context);
    if (!english) continue;
    if (!pt_game_texts[english]) missingContexts.push([node, english]);
}
assert.equal(missingContexts.length, 0, `untranslated contexts: ${JSON.stringify(missingContexts.slice(0, 5))}`);

assert.equal(pt_game_texts['Medo.'], undefined);
assert.equal(pt_game_texts['Fear.'], 'Medo.');
assert.equal(pt_game_texts['Plain glazed.'], 'Cheio de cobertura.');
assert.ok(Object.keys(pt_game_texts).length > 450);
for (const [english, portuguese] of [...Object.entries(pt_ui_texts), ...Object.entries(pt_trophy_texts), ...Object.entries(pt_game_texts)]) {
    assert.ok(typeof portuguese === 'string' && portuguese.length > 0, `empty pt-BR for ${english}`);
}
assert.ok(Object.keys(pt_ui_texts).length > 100);
assert.ok(Object.keys(pt_trophy_texts).length > 100);
assert.ok(pt_ui_patterns.length > 20);

console.log(`ok: pt-BR passed (${Object.keys(pt_game_texts).length} game lines, ${Object.keys(pt_ui_texts).length} UI strings, ${Object.keys(pt_trophy_texts).length} trophy strings)`);
