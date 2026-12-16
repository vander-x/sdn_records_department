let choiceCatalogPromise = null;
let choiceIndexPromise = null;

export function loadChoiceCatalog() {
    if (!choiceCatalogPromise) {
        choiceCatalogPromise = import('../choice_catalog.js').then(module => module.choice_catalog);
    }
    return choiceCatalogPromise;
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

export async function extractPlayerChoices(properties) {
    const catalog = await loadChoiceCatalog();
    const choices = [];
    const seen = new Set();

    for (const prop of properties) {
        if (prop.type !== 'ArrayProperty' || prop.name !== 'SceneSnapshots') continue;
        for (const snapshot of prop.value) {
            for (const [name, values] of snapshot[1].value) {
                if (!name.startsWith('CHOICE_')) continue;
                const optionId = decodeChoiceOptionId(values?.[0]?.value);
                if (!optionId || seen.has(optionId)) continue;
                const meta = catalog[optionId];
                seen.add(optionId);
                choices.push({
                    optionId,
                    text: meta?.text ?? null,
                    episode: meta?.episode ?? 0,
                    node: meta?.node ?? null,
                    speaker: meta?.speaker ?? null,
                    context: meta?.context ?? null,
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
