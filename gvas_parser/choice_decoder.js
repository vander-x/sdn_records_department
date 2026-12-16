let choiceCatalogPromise = null;
let choiceIndexPromise = null;
let choiceNodeCatalogPromise = null;
let choiceNodeKeysPromise = null;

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

async function getChoiceIndex() {
    if (!choiceIndexPromise) {
        choiceIndexPromise = loadChoiceCatalog().then(catalog => {
            const ids = Object.keys(catalog).sort();
            return {
                catalog,
                ids,
                index: new Map(ids.map((id, i) => [id, i])),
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
    const [catalog, nodeCatalog, nodeKeys] = await Promise.all([
        loadChoiceCatalog(),
        loadChoiceNodeCatalog(),
        loadChoiceNodeKeys(),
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
                choices.push({
                    optionId,
                    text: meta?.text ?? null,
                    episode: exactMatch ? (nodeMeta.episode ?? 0) : (meta?.episode ?? 0),
                    node: exactMatch ? nodeName : (meta?.node ?? null),
                    speaker: exactMatch ? (nodeMeta.speaker ?? null) : (meta?.speaker ?? null),
                    context: exactMatch ? (nodeMeta.context ?? null) : (meta?.context ?? null),
                });
            }
        }
    }

    return choices;
}

// Compact permalink encoding: sorted catalog index in base 36, dot-separated.
export async function encodeChoiceIds(optionIds) {
    const { index } = await getChoiceIndex();
    const parts = [];
    for (const id of optionIds ?? []) {
        const i = index.get(id);
        if (i !== undefined) parts.push(i.toString(36));
    }
    return [...new Set(parts)].join('.');
}

export async function decodeChoiceIds(encoded) {
    if (!encoded) return [];
    const { catalog, ids } = await getChoiceIndex();
    const choices = [];
    const seen = new Set();
    for (const token of String(encoded).split('.')) {
        const i = parseInt(token, 36);
        if (!Number.isInteger(i) || i < 0 || i >= ids.length) continue;
        const optionId = ids[i];
        if (seen.has(optionId)) continue;
        seen.add(optionId);
        const meta = catalog[optionId];
        choices.push({
            optionId,
            text: meta.text,
            episode: meta.episode,
            node: meta.node ?? null,
            speaker: meta.speaker ?? null,
            context: meta.context ?? null,
        });
    }
    return choices;
}
