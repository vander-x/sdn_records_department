// Robert's end-of-game personality gates, verified from the game's
// ChoiceStat_108_RobertPersonality asset (HeroThreshold = AntiheroThreshold = 20.0):
// - Hero counter >= 20 -> True Hero
// - Antihero counter >= 20 -> Antihero
// - Both counters < 20 -> Everyman
// Edited/debug saves can have both >= 20; use the higher counter as a tiebreaker.
export const HERO_ENDING_THRESHOLD = 20;
export const ANTIHERO_ENDING_THRESHOLD = 20;

const DESCRIPTIONS = {
    'true-hero': 'A true hero: always tried to do the right thing at the right time.',
    antihero: "An antihero: didn't always take the moral high ground, but mostly meant well.",
    everyman: "An everyman: always kept everyone guessing what he'll say or do next.",
    unknown: 'No alignment counters found in this save.',
};

const LABELS = {
    'true-hero': 'True Hero',
    antihero: 'Antihero',
    everyman: 'Everyman',
    unknown: 'Unknown',
};

function numberOrNull(value) {
    if (value == null || value === '') return null;
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
}

export function robertPersonality(stats = {}) {
    const hero = numberOrNull(stats['NV_Robert Hero']);
    const antihero = numberOrNull(stats['NV_Robert Antihero']);
    const heroVal = hero ?? 0;
    const antiVal = antihero ?? 0;
    const total = heroVal + antiVal;
    const heroShare = total > 0 ? Math.round((heroVal / total) * 100) : null;
    const heroMet = heroVal >= HERO_ENDING_THRESHOLD;
    const antiheroMet = antiVal >= ANTIHERO_ENDING_THRESHOLD;

    let key = 'unknown';
    if (hero != null || antihero != null) {
        if (heroMet && antiheroMet) {
            if (heroVal > antiVal) key = 'true-hero';
            else if (antiVal > heroVal) key = 'antihero';
            else key = 'everyman';
        } else if (heroMet) {
            key = 'true-hero';
        } else if (antiheroMet) {
            key = 'antihero';
        } else {
            key = 'everyman';
        }
    }

    return {
        key,
        label: LABELS[key],
        description: DESCRIPTIONS[key],
        hero,
        antihero,
        heroMet: key !== 'unknown' && heroMet,
        antiheroMet: key !== 'unknown' && antiheroMet,
        total,
        heroShare,
        thresholds: {
            hero: HERO_ENDING_THRESHOLD,
            antihero: ANTIHERO_ENDING_THRESHOLD,
        },
    };
}
