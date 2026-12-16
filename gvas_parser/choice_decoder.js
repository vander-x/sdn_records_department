import { choice_catalog } from '../choice_catalog.js';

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

export function extractPlayerChoices(properties) {
    const choices = [];
    const seen = new Set();

    for (const prop of properties) {
        if (prop.type !== 'ArrayProperty' || prop.name !== 'SceneSnapshots') continue;
        for (const snapshot of prop.value) {
            for (const [name, values] of snapshot[1].value) {
                if (!name.startsWith('CHOICE_')) continue;
                const optionId = decodeChoiceOptionId(values?.[0]?.value);
                if (!optionId || seen.has(optionId)) continue;
                const meta = choice_catalog[optionId];
                if (!meta) continue;
                seen.add(optionId);
                choices.push({ optionId, text: meta.text, episode: meta.episode });
            }
        }
    }

    return choices;
}
