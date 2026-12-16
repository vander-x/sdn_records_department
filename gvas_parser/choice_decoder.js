let choiceCatalogPromise = null;
let choiceIndexPromise = null;
let choiceNodeCatalogPromise = null;
let choiceNodeKeysPromise = null;
let choiceSceneImagesPromise = null;
let choiceNodeScenesPromise = null;
let choiceGlobalStatsPromise = null;

export function loadChoiceCatalog() {
    if (!choiceCatalogPromise) {
        choiceCatalogPromise = import('../choice_catalog.js').then(module => module.choice_catalog);
    }
    return choiceCatalogPromise;
}

function loadChoiceNodeCatalog() {
    if (!choiceNodeCatalogPromise) {
        choiceNodeCatalogPromise = import('../choice_nodes.js').then(module => module.choice_node_catalog);
    }
    return choiceNodeCatalogPromise;
}

function loadChoiceNodeKeys() {
    if (!choiceNodeKeysPromise) {
        choiceNodeKeysPromise = import('../choice_node_keys.js').then(module => module.choice_node_keys);
    }
    return choiceNodeKeysPromise;
}

function loadChoiceSceneImages() {
    if (!choiceSceneImagesPromise) {
        choiceSceneImagesPromise = import('../choice_scene_images.js').then(module => module.choice_scene_images);
    }
    return choiceSceneImagesPromise;
}

function loadChoiceNodeScenes() {
    if (!choiceNodeScenesPromise) {
        choiceNodeScenesPromise = import('../choice_node_scenes.js').then(module => module.choice_node_scenes);
    }
    return choiceNodeScenesPromise;
}

function loadChoiceGlobalStats() {
    if (!choiceGlobalStatsPromise) {
        choiceGlobalStatsPromise = import('../choice_global_stats.js').then(module => module.choice_global_stats);
    }
    return choiceGlobalStatsPromise;
}

function sceneImageFor(sceneImages, node, optionId) {
    if (!node || !optionId) return null;
    const file = sceneImages?.[node]?.[optionId];
    return file ? `assets/img/choices/${file}` : null;
}

function nodeSceneFor(nodeScenes, node) {
    if (!node) return null;
    return nodeScenes?.[node] ?? null;
}

async function getChoiceIndex() {
    if (!choiceIndexPromise) {
        choiceIndexPromise = Promise.all([
            loadChoiceCatalog(),
            loadChoiceNodeCatalog(),
        ]).then(([catalog, nodeCatalog]) => {
            const ids = Object.keys(catalog).sort();
            const nodeIds = Object.keys(nodeCatalog).sort();
            return {
                catalog,
                ids,
                index: new Map(ids.map((id, i) => [id, i])),
                nodeCatalog,
                nodeIds,
                nodeIndex: new Map(nodeIds.map((name, i) => [name, i])),
            };
        });
    }
    return choiceIndexPromise;
}

// Save values store the option GUID as four little-endian 32-bit words,
// while choices.ts lists the same words in big-endian hex order.
export function decodeChoiceOptionId(bytes) {
    if (!bytes || bytes.length < 16) return null;
    const data = bytes.length > 16 ? bytes.slice(bytes.length - 16) : bytes;
    let hex = '';
    for (let i = 0; i < 16; i += 4) {
        for (let j = i + 3; j >= i; j--) {
            hex += data[j].toString(16).padStart(2, '0');
        }
    }
    return hex.toUpperCase();
}

// Save keys store CHOICE_ GUIDS as raw bytes (not 32-bit word-swapped).
export function decodeChoiceKeyHex(name) {
    if (!name || !name.startsWith('CHOICE_')) return null;
    const b64 = name.slice(7).replace(/-/g, '+').replace(/_/g, '/');
    const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
    let binary;
    try {
        binary = atob(padded);
    } catch {
        return null;
    }
    if (binary.length < 16) return null;
    let hex = '';
    for (let i = 0; i < 16; i++) {
        hex += binary.charCodeAt(i).toString(16).padStart(2, '0');
    }
    return hex.toUpperCase();
}

export async function extractPlayerChoices(properties) {
    const [catalog, nodeCatalog, nodeKeys, sceneImages, nodeScenes, globalStats] = await Promise.all([
        loadChoiceCatalog(),
        loadChoiceNodeCatalog(),
        loadChoiceNodeKeys(),
        loadChoiceSceneImages(),
        loadChoiceNodeScenes(),
        loadChoiceGlobalStats(),
    ]);
    const choices = [];
    const seen = new Set();

    for (const prop of properties) {
        if (prop.type !== 'ArrayProperty' || prop.name !== 'SceneSnapshots') continue;
        for (const snapshot of prop.value) {
            for (const [name, values] of snapshot[1].value) {
                if (!name.startsWith('CHOICE_')) continue;
                const optionId = decodeChoiceOptionId(values?.[0]?.value);
                if (!optionId) continue;
                const keyHex = decodeChoiceKeyHex(name);
                const dedupeId = keyHex || optionId;
                if (seen.has(dedupeId)) continue;
                seen.add(dedupeId);

                const meta = catalog[optionId];
                const nodeName = keyHex ? nodeKeys[keyHex] : null;
                const nodeMeta = nodeName ? nodeCatalog[nodeName] : null;
                const exactMatch = nodeMeta?.options?.includes(optionId);
                const resolvedNode = exactMatch ? nodeName : (meta?.node ?? null);
                const specificImage = sceneImageFor(sceneImages, resolvedNode, optionId);
                choices.push({
                    optionId,
                    text: meta?.text ?? null,
                    episode: exactMatch ? (nodeMeta.episode ?? 0) : (meta?.episode ?? 0),
                    node: resolvedNode,
                    speaker: exactMatch ? (nodeMeta.speaker ?? null) : (meta?.speaker ?? null),
                    context: exactMatch ? (nodeMeta.context ?? null) : (meta?.context ?? null),
                    image: specificImage ?? nodeSceneFor(nodeScenes, resolvedNode),
                    imageSpecific: Boolean(specificImage),
                    globalStats: globalStats?.[optionId] ?? null,
                });
            }
        }
    }

    return choices;
}

// Compact permalink encoding: sorted catalog index in base 36, dot-separated.
// Tokens may include "_<nodeIndex>" to preserve duplicate optionId context.
export async function encodeChoiceIds(items) {
    const { index, nodeIndex } = await getChoiceIndex();
    const parts = [];
    for (const item of items ?? []) {
        const id = typeof item === 'string' ? item : item?.optionId;
        const node = typeof item === 'string' ? null : item?.node;
        const i = index.get(id);
        if (i === undefined) continue;
        let token = i.toString(36);
        if (node && nodeIndex.has(node)) token += `_${nodeIndex.get(node).toString(36)}`;
        parts.push(token);
    }
    return [...new Set(parts)].join('.');
}

export async function decodeChoiceIds(encoded) {
    if (!encoded) return [];
    const [{ catalog, ids, nodeCatalog, nodeIds }, sceneImages, nodeScenes, globalStats] = await Promise.all([
        getChoiceIndex(),
        loadChoiceSceneImages(),
        loadChoiceNodeScenes(),
        loadChoiceGlobalStats(),
    ]);
    const choices = [];
    const seen = new Set();
    for (const token of String(encoded).split('.')) {
        const [optionToken, nodeToken] = token.split('_');
        const i = parseInt(optionToken, 36);
        if (!Number.isInteger(i) || i < 0 || i >= ids.length) continue;
        const optionId = ids[i];
        const meta = catalog[optionId];
        const nodeName = nodeToken != null ? nodeIds[parseInt(nodeToken, 36)] : null;
        const nodeMeta = nodeName ? nodeCatalog[nodeName] : null;
        const exactMatch = nodeMeta?.options?.includes(optionId);
        const resolvedNode = exactMatch ? nodeName : (meta.node ?? null);
        const dedupeId = exactMatch ? `${nodeName}:${optionId}` : optionId;
        if (seen.has(dedupeId)) continue;
        seen.add(dedupeId);
        const specificImage = sceneImageFor(sceneImages, resolvedNode, optionId);
        choices.push({
            optionId,
            text: meta.text,
            episode: exactMatch ? (nodeMeta.episode ?? 0) : meta.episode,
            node: resolvedNode,
            speaker: exactMatch ? (nodeMeta.speaker ?? null) : (meta.speaker ?? null),
            context: exactMatch ? (nodeMeta.context ?? null) : (meta.context ?? null),
            image: specificImage ?? nodeSceneFor(nodeScenes, resolvedNode),
            imageSpecific: Boolean(specificImage),
            globalStats: globalStats?.[optionId] ?? null,
        });
    }
    return choices;
}
