// Post-game helpers: replay forks, ending/route archive, catalog progress.

export function catalogProgress(entries = [], choices = []) {
    const pickedByNode = new Set((choices ?? []).map(choice => `${choice.node || ''}:${choice.optionId}`));
    const pickedWithoutNode = new Set((choices ?? []).filter(choice => !choice.node).map(choice => choice.optionId));
    let seen = 0;
    for (const entry of entries ?? []) {
        if (!entry?.optionId) continue;
        if (pickedByNode.has(`${entry.node || ''}:${entry.optionId}`) || (!entry.node && pickedWithoutNode.has(entry.optionId))) seen += 1;
    }
    const total = (entries ?? []).length;
    return {
        seen,
        total,
        untested: Math.max(0, total - seen),
        percent: total ? Math.round((seen / total) * 100) : 0,
    };
}

export function buildReplayForks(summary = {}, stats = {}) {
    const forks = [];
    const push = (episode, label, chosen, alt) => {
        if (!chosen) return;
        forks.push({ episode, label, chosen, alt });
    };

    const team = summary.team ?? {};
    const relationship = summary.relationship ?? null;
    const visiGood = summary.visiGood;
    const killed = stats['BV_Robert Killed Shroud'] == null || stats['BV_Robert Killed Shroud'] === ''
        ? null
        : Number(stats['BV_Robert Killed Shroud']);

    if (team.termination) {
        const cutCoupe = team.termination === 'Coupé';
        push('EP 3', 'Team cut', cutCoupe ? 'You cut Coupé' : 'You cut Sonar', cutCoupe ? 'Other branch: cut Sonar' : 'Other branch: cut Coupé');
    }
    if (team.newHire) {
        const waterboy = team.newHire === 'Waterboy';
        push('EP 4', 'New hire', waterboy ? 'You hired Waterboy' : 'You hired Phenomaman', waterboy ? 'Other branch: hire Phenomaman' : 'Other branch: hire Waterboy');
    }
    if (team.revealedIdentity != null) {
        push('EP 5', 'The mask', team.revealedIdentity ? 'You told the truth' : 'You hid the truth', team.revealedIdentity ? 'Other branch: hide the truth' : 'Other branch: tell the truth');
    }
    if (relationship) {
        const romanceAlt = {
            'Blonde Blazer (Mandy)': ['Mandy route', 'Other branch: Invisigal or no romance'],
            'Invisigal (Courtney)': ['Invisigal route', 'Other branch: Mandy or no romance'],
            'None': ['Kept romance out', 'Other branch: Mandy or Invisigal'],
            'Under HR Review': ['Both routes flagged', 'Other branch: pick one'],
        }[relationship];
        if (romanceAlt) push('EP 7', 'Romance', romanceAlt[0], romanceAlt[1]);
    }
    if (visiGood === true || visiGood === false) {
        push('EP 8', 'Visi outcome', visiGood ? 'Visi: hero path' : 'Visi: villain path', visiGood ? 'Other branch: villain path' : 'Other branch: hero path');
    }
    if (visiGood === false) {
        push('EP 8', 'Shroud fate', 'Visi killed Shroud', 'Good mentor path opens spare/kill');
    } else if (visiGood === true && (killed === 0 || killed === 1)) {
        push('EP 8', 'Shroud fate', killed === 1 ? 'You killed Shroud' : 'You spared Shroud', killed === 1 ? 'Other branch: spare Shroud' : 'Other branch: kill Shroud');
    }
    return forks;
}

export function buildRouteArchive(summary = {}) {
    const alignmentKey = summary.alignment?.key ?? 'unknown';
    const relationship = summary.relationship ?? null;
    const endings = [
        { key: 'true-hero', label: 'True Hero', criteria: 'Hero ≥ 20', current: alignmentKey === 'true-hero' },
        { key: 'antihero', label: 'Antihero', criteria: 'Antihero ≥ 20', current: alignmentKey === 'antihero' },
        { key: 'everyman', label: 'Everyman', criteria: 'Hero and Antihero both < 20', current: alignmentKey === 'everyman' },
    ];
    const romances = [
        { key: 'blazer', label: 'Blonde Blazer (Mandy)', criteria: 'Kissed Blazer, or chose Mandy and didn’t back out', current: relationship === 'Blonde Blazer (Mandy)' },
        { key: 'visi', label: 'Invisigal (Courtney)', criteria: 'Leaned In + Visi hero path', current: relationship === 'Invisigal (Courtney)' },
        { key: 'friends', label: 'Kept romance out', criteria: 'No active romance route', current: relationship === 'None' },
    ];
    return {
        endings,
        romances,
        tacticianNote: 'Tactician ending is not derivable from save data.',
    };
}
