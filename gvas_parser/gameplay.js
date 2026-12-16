import { SavReader } from './sav_reader.js';

/**
 * Extra save fields used for the Trophy Case.
 * Dispatch stores most stats as BV_/NV_ snapshot entries and two richer
 * gameplay records:
 *   SGP_* : shift stats, career rank, hacking levels, tutorials
 *   PHD_* : per-hero level, stats, abilities and synergies
 * Both are length-prefixed property streams inside SceneSnapshots.
 */

function toArrayBuffer(bytes) {
    return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
}

function parsePropertyStream(data, result = []) {
    if (!(data instanceof Uint8Array) || data.length <= 4) return result;
    const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
    const declared = view.getUint32(0, true);
    const end = Math.min(data.length, 4 + declared);
    const reader = new SavReader(toArrayBuffer(data.subarray(4, end)));
    try {
        while (reader.offset < reader.fileSize) {
            const prop = reader.readProperty();
            if (!prop) break;
            result.push(prop);
        }
    } catch {
        // Keep whatever was parsed before an unknown/newer property type.
    }
    return result;
}

function fieldMap(props) {
    const map = new Map();
    for (const prop of props ?? []) {
        if (prop?.name && !map.has(prop.name)) map.set(prop.name, prop.value);
    }
    return map;
}

function numberOrNull(value) {
    if (value == null || value === '') return null;
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
}

function mapEntries(valueOrProp) {
    const value = Array.isArray(valueOrProp) ? valueOrProp : valueOrProp?.value;
    if (!Array.isArray(value)) return [];
    return value.filter(entry => Array.isArray(entry) && entry.length >= 2);
}

function readSetStrings(value) {
    if (!(value instanceof Uint8Array)) return [];
    const text = new TextDecoder('utf-8').decode(value);
    return [...new Set(text.match(/LV_[A-Za-z0-9_]+/g) ?? [])];
}

function parseSgp(data) {
    const props = parsePropertyStream(data);
    if (!props.length) return null;
    const fields = fieldMap(props);

    const shifts = mapEntries(fields.get('SavedShiftStats')).map(([name, arr]) => {
        const values = fieldMap(Array.isArray(arr) ? arr : []);
        return {
            name: typeof name === 'string' ? name.replace(/^EShiftName::/, '') : String(name ?? 'Shift'),
            successes: numberOrNull(values.get('Successes')) ?? 0,
            failures: numberOrNull(values.get('Failures')) ?? 0,
            misses: numberOrNull(values.get('Misses')) ?? 0,
            powerActivation: numberOrNull(values.get('PowerActivation')) ?? 0,
            perfectFit: numberOrNull(values.get('PerfectFit')) ?? 0,
            luckyStat: numberOrNull(values.get('LuckyStat')) ?? 0,
            sabotageCount: numberOrNull(values.get('SabotageCount')) ?? 0,
            sabotageHandled: numberOrNull(values.get('SabotageHandled')) ?? 0,
        };
    });

    return {
        hasSgp: true,
        careerRank: numberOrNull(fields.get('CurrentCareerRank')),
        careerProgress: numberOrNull(fields.get('CurrentCareerProgressBar')),
        branchRating: numberOrNull(fields.get('BranchRating')),
        hackingLives: numberOrNull(fields.get('HackingLives')),
        phoenixUpAvailable: typeof fields.get('PhoenixUpAvailable') === 'boolean' ? fields.get('PhoenixUpAvailable') : null,
        finishedHackingLevels: readSetStrings(fields.get('FinishedHackingLevels')),
        shifts,
    };
}

function parsePhd(data, key) {
    const props = parsePropertyStream(data);
    if (!props.length) return null;
    const fields = fieldMap(props);

    const stats = mapEntries(fields.get('Stats')).map(([, value]) => numberOrNull(value)).filter(value => value != null);
    const synergies = mapEntries(fields.get('Synergies')).map(([partner, arr]) => {
        const values = fieldMap(Array.isArray(arr) ? arr : []);
        return {
            partner: typeof partner === 'string' ? partner.replace(/^EHeroName::/, '') : String(partner ?? ''),
            useCount: numberOrNull(values.get('UseCount')) ?? 0,
            synPoints: numberOrNull(values.get('SynPoints')) ?? 0,
        };
    });
    const countOf = value => {
        if (!(value instanceof Uint8Array) || value.length < 4) return 0;
        return new DataView(value.buffer, value.byteOffset, value.byteLength).getUint32(0, true);
    };
    const discoveredAbilities = fields.get('DiscoveredAbilities');
    const abilities = fields.get('Abilities');

    return {
        key,
        level: numberOrNull(fields.get('Level')),
        xp: numberOrNull(fields.get('CurrentXp')),
        injury: numberOrNull(fields.get('Injury')),
        stats,
        synergies,
        discoveredCount: countOf(discoveredAbilities),
        abilitiesCount: countOf(abilities),
    };
}

export function extractGameplayData(properties) {
    const empty = {
        hasSgp: false,
        hasPhd: false,
        careerRank: null,
        careerProgress: null,
        branchRating: null,
        hackingLives: null,
        phoenixUpAvailable: null,
        finishedHackingLevels: [],
        shifts: [],
        heroes: [],
    };
    if (!Array.isArray(properties)) return empty;

    const snapshotsProp = properties.find(prop => prop?.type === 'ArrayProperty' && prop?.name === 'SceneSnapshots');
    if (!Array.isArray(snapshotsProp?.value)) return empty;

    let lastSgpData = null;
    const heroData = new Map();

    for (const snapshot of snapshotsProp.value) {
        const entries = snapshot?.[1]?.value;
        if (!Array.isArray(entries)) continue;
        for (const [key, arr] of entries) {
            if (typeof key !== 'string') continue;
            if (!key.startsWith('SGP_') && !key.startsWith('PHD_')) continue;
            const data = Array.isArray(arr) ? arr.find(prop => prop?.name === 'Data')?.value : null;
            if (!(data instanceof Uint8Array)) continue;
            if (key.startsWith('SGP_')) lastSgpData = data;
            else heroData.set(key, data);
        }
    }

    const result = { ...empty };
    if (lastSgpData) {
        try {
            const sgp = parseSgp(lastSgpData);
            if (sgp) Object.assign(result, sgp);
        } catch {
            // Leave SGP fields empty when a save from another build can't be parsed.
        }
    }

    for (const [key, data] of heroData) {
        try {
            const hero = parsePhd(data, key);
            if (hero) result.heroes.push(hero);
        } catch {
            // Skip an individual malformed hero record.
        }
    }
    result.hasPhd = result.heroes.length > 0;
    return result;
}
