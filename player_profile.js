import { choice_global_stats } from './choice_global_stats.js';
import { choice_node_catalog } from './choice_nodes.js';

const ARCHETYPES = {
    ISTJ: ['The Dispatcher', 'Ships every form on time and has a contingency plan for the contingency plan.'],
    ISFJ: ['The Caretaker', 'Remembers everyone’s coffee order and exactly how much emotional damage they are carrying.'],
    INFJ: ['The Mentor', 'Sees the potential in people. Unfortunately, they also see you.'],
    INTJ: ['The Architect', 'Has a five-step plan for a three-step problem.'],
    ISTP: ['The Fixer', 'Reads the manual only after taking it apart.'],
    ISFP: ['The Free Spirit', 'Goes wherever the cape looks coolest.'],
    INFP: ['The Idealist', 'Still believes the Z-Team can be saved with a heartfelt speech.'],
    INTP: ['The Analyst', 'Made a spreadsheet for this. The spreadsheet has a tab for the spreadsheet.'],
    ESTP: ['The Daredevil', 'Acts first; HR reviews the incident report later.'],
    ESFP: ['The Showstopper', 'Enters every room like a special effect.'],
    ENFP: ['The Enthusiast', 'Starts three new plotlines before breakfast.'],
    ENFJ: ['The Protagonist', 'Delivers a pep talk in the middle of a catastrophe.'],
    ESTJ: ['The Boss', 'Has opinions about your timesheet.'],
    ESFJ: ['The Host', 'Runs the team like a dinner party with stakes.'],
    ENTJ: ['The Commander', 'Delegates the rescue and attends the debrief.'],
    ENTP: ['The Debater', 'Will argue with both sides of a dialogue wheel.'],
};

const clampPct = value => Math.max(0, Math.min(100, Math.round(value)));

function marginConfidence(percent) {
    return Math.abs(percent - 50) <= 10 ? 'thin' : 'ok';
}

/**
 * Fan-made, gameplay-only MBTI-inspired readout.
 * Every axis names the actual save signal it measures; the 4-letter code is
 * decorative shorthand, not a psychological assessment.
 */
export function buildPlayerProfile({ summary, stats = {}, narrativeChoices = [] } = {}) {
    const behavior = summary?.behavior ?? {};
    const alignment = summary?.alignment ?? {};
    const trust = behavior.trust ?? {};
    const impulse = behavior.impulse ?? {};
    const rawKilledShroud = stats['BV_Robert Killed Shroud'];
    const killedShroud = rawKilledShroud == null || rawKilledShroud === '' || !Number.isFinite(Number(rawKilledShroud))
        ? null
        : Number(rawKilledShroud);

    // E / I (playful shorthand): positive team-trust signals vs guarded signals.
    let eiSide = '?';
    let eiLeftPct = 50;
    let eiEvidence = 'Team trust checks are not present in this save.';
    let eiSample = 'no checks';
    let eiConfidence = 'unknown';
    if (trust.total > 0) {
        eiLeftPct = clampPct(trust.percent ?? 0);
        eiSide = eiLeftPct >= 50 ? 'E' : 'I';
        eiConfidence = marginConfidence(eiLeftPct);
        eiSample = `${trust.total} trust checks`;
        eiEvidence = `Team trust: ${trust.done.length}/${trust.total} positive signals (${trust.label}).`;
    }

    // S / N: node-normalized pick rate (chosen option % / average % of options in the same node).
    const ratedChoices = (narrativeChoices ?? []).filter(choice =>
        choice?.node &&
        typeof choice?.globalStats?.percent === 'number' &&
        Number.isFinite(choice.globalStats.percent)
    );
    let snSide = '?';
    let snLeftPct = 50;
    let snEvidence = 'Not enough rated choices to compare against their scene averages.';
    let snSample = 'no rated picks';
    let snConfidence = 'unknown';
    let avgPick = null;
    let avgNodePick = null;
    const validRated = [];
    for (const choice of ratedChoices) {
        const optionPercents = (choice_node_catalog[choice.node]?.options ?? [])
            .map(optionId => choice_global_stats[optionId]?.percent)
            .filter(value => typeof value === 'number' && Number.isFinite(value));
        if (!optionPercents.length) continue;
        const nodeAvg = optionPercents.reduce((sum, value) => sum + value, 0) / optionPercents.length;
        if (nodeAvg <= 0) continue;
        validRated.push({ chosen: choice.globalStats.percent, nodeAvg, ratio: choice.globalStats.percent / nodeAvg });
    }
    if (validRated.length >= 3) {
        const n = validRated.length;
        const avgRatio = validRated.reduce((sum, item) => sum + item.ratio, 0) / n;
        const chosenAvg = validRated.reduce((sum, item) => sum + item.chosen, 0) / n;
        const nodeAvg = validRated.reduce((sum, item) => sum + item.nodeAvg, 0) / n;
        avgPick = Math.round(chosenAvg);
        avgNodePick = Math.round(nodeAvg);
        snSide = avgRatio >= 1 ? 'S' : 'N';
        snLeftPct = clampPct((avgRatio / 2) * 100);
        snConfidence = Math.abs(avgRatio - 1) <= 0.1 ? 'thin' : 'ok';
        snSample = `${n} rated picks`;
        snEvidence = `Avg pick ${avgPick}% vs ${avgNodePick}% scene average (${avgRatio.toFixed(2)}× across ${n} choices).`;
    }

    // T / F: Hero/Antihero balance, with the Shroud outcome as tiebreaker.
    const hero = Number.isFinite(Number(alignment.hero)) ? Number(alignment.hero) : null;
    const anti = Number.isFinite(Number(alignment.antihero)) ? Number(alignment.antihero) : null;
    let tfSide = '?';
    let tfLeftPct = 50;
    let tfEvidence = 'Hero/Antihero counters and the Shroud outcome are not present in this save.';
    let tfSample = 'no alignment data';
    let tfConfidence = 'unknown';
    if (hero != null || anti != null) {
        const h = hero ?? 0;
        const a = anti ?? 0;
        if (h + a > 0) {
            tfLeftPct = clampPct((a / (h + a)) * 100);
            tfConfidence = marginConfidence(tfLeftPct);
            if (a > h) tfSide = 'T';
            else if (h > a) tfSide = 'F';
            else if (killedShroud === 1) tfSide = 'T';
            else if (killedShroud === 0) tfSide = 'F';
        }
        const shroudText = killedShroud === 1 ? 'Killed Shroud' : killedShroud === 0 ? 'Spared Shroud' : null;
        tfSample = `${h + a} alignment pts${shroudText ? ' + finale' : ''}`;
        tfEvidence = `Hero ${hero ?? '—'} / Antihero ${anti ?? '—'}${shroudText ? ` · ${shroudText}` : ''}.`;
    } else if (killedShroud === 1 || killedShroud === 0) {
        tfSide = killedShroud === 1 ? 'T' : 'F';
        tfLeftPct = killedShroud === 1 ? 75 : 25;
        tfConfidence = 'ok';
        tfSample = 'finale choice';
        tfEvidence = killedShroud === 1 ? 'Killed Shroud (no alignment counters found).' : 'Spared Shroud (no alignment counters found).';
    }

    // J / P (playful shorthand): impulse-under-pressure ratio.
    let jpSide = '?';
    let jpLeftPct = 50;
    let jpEvidence = 'Impulse-under-pressure checks are not present in this save.';
    let jpSample = 'no checks';
    let jpConfidence = 'unknown';
    if (impulse.total > 0) {
        const impulsePct = clampPct(impulse.percent ?? 0);
        jpSide = impulsePct >= 50 ? 'P' : 'J';
        jpLeftPct = clampPct(100 - impulsePct);
        jpConfidence = marginConfidence(impulsePct);
        jpSample = `${impulse.total} impulse checks`;
        jpEvidence = `Impulse under pressure: ${impulse.done.length}/${impulse.total} hot-headed calls (${impulse.label}).`;
    }

    const axes = [
        {
            key: 'EI', title: 'Squad vs solo', left: 'E', right: 'I',
            leftLabel: 'Squad mode', rightLabel: 'Solo operator',
            side: eiSide, leftPct: eiLeftPct, evidence: eiEvidence,
            sample: eiSample, confidence: eiConfidence,
        },
        {
            key: 'SN', title: 'Crowd vs contrarian', left: 'S', right: 'N',
            leftLabel: 'Crowd-aligned', rightLabel: 'Contrarian',
            side: snSide, leftPct: snLeftPct, evidence: snEvidence,
            sample: snSample, confidence: snConfidence,
        },
        {
            key: 'TF', title: 'Pragmatic vs compassionate', left: 'T', right: 'F',
            leftLabel: 'Pragmatic', rightLabel: 'Compassionate',
            side: tfSide, leftPct: tfLeftPct, evidence: tfEvidence,
            sample: tfSample, confidence: tfConfidence,
        },
        {
            key: 'JP', title: 'Measured vs impulsive', left: 'J', right: 'P',
            leftLabel: 'Measured', rightLabel: 'Impulsive',
            side: jpSide, leftPct: jpLeftPct, evidence: jpEvidence,
            sample: jpSample, confidence: jpConfidence,
        },
    ];

    const code = axes.map(axis => axis.side).join('');
    const hasUnknown = code.includes('?');
    const archetype = hasUnknown
        ? { name: 'Unclassified', tagline: 'Not enough save data for HR to finish the assessment. A few more choices should do it.' }
        : { name: ARCHETYPES[code]?.[0] ?? 'The Mystery', tagline: ARCHETYPES[code]?.[1] ?? 'HR has questions.' };
    const knownAxes = axes.filter(axis => axis.side !== '?').length;

    return {
        code,
        displayCode: axes.map(axis => axis.side).join(' '),
        hasUnknown,
        knownAxes,
        archetype,
        axes,
        avgPick,
        avgNodePick,
        disclaimer: 'Fan-made gameplay read inspired by MBTI — not a psychological assessment or clinical MBTI. The axes describe how this save plays, not who you are.',
    };
}
