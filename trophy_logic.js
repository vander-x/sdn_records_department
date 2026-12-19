import { trophy_catalog } from './trophy_catalog.js';
import { choice_catalog } from './choice_catalog.js';
import { choice_node_catalog } from './choice_nodes.js';
import { choice_global_stats } from './choice_global_stats.js';

const MENTOR_HERO_THRESHOLD = 45;
const HERO_MAX_RANK = 10;
const STAT_MAX_RANK = 10;
const MAX_SYNERGY_LEVEL = 3;
const EXPANDED_HEROES_NEEDED = 4;
const HACKING_LEVELS_TOTAL = 28;

function num(value) {
    if (value == null || value === '') return null;
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
}

function stat(stats, key) {
    return num(stats?.[key]);
}

function visiGoodFinal(stats) {
    const mentor = stat(stats, 'NV_RobertMentorCounter');
    const goodOverride = stat(stats, 'BV_Visi_Good_Override') === 1;
    const badOverride = stat(stats, 'BV_Visi_Bad_Override') === 1;
    if (mentor == null && !goodOverride && !badOverride) return null;
    return ((mentor != null && mentor >= MENTOR_HERO_THRESHOLD) || goodOverride) && !badOverride;
}

function communityChoiceResult(nodeId, label, choices) {
    const picked = (choices ?? []).find(choice => choice?.node === nodeId);
    if (!picked) {
        return { status: 'unknown', reason: `The ${label} choice isn't in this save.` };
    }
    const optionId = picked.optionId;
    const meta = choice_node_catalog[nodeId];
    const optionIds = Array.isArray(meta?.options) ? meta.options : [optionId];
    const ranked = optionIds
        .map(id => ({
            id,
            text: choice_catalog[id]?.text ?? 'Unknown option',
            percent: choice_global_stats[id]?.percent,
        }))
        .filter(option => typeof option.percent === 'number')
        .sort((a, b) => a.percent - b.percent);
    const text = picked.text ?? choice_catalog[optionId]?.text ?? 'Unknown option';
    const percent = choice_global_stats[optionId]?.percent;
    let reason = `Picked “${text}”${typeof percent === 'number' ? ` (${percent}%)` : ''}.`;
    if (ranked.length) {
        reason += ` Community snapshot low: “${ranked[0].text}” (${ranked[0].percent}%).`;
    }
    reason += ' The game used live community percentages at the end of the episode, so the save alone cannot confirm this one.';
    return { status: 'unknown', reason };
}

export function buildTrophies({ stats = {}, choices = [], gameplay = null } = {}) {
    const states = Object.fromEntries(trophy_catalog.map(item => [
        item.id,
        { status: 'unknown', reason: 'This event is not recorded in the save file.' },
    ]));
    const set = (id, status, reason) => { states[id] = { status, reason }; };

    const maxEpisode = (choices ?? []).reduce((max, choice) => Math.max(max, Number(choice?.episode) || 0), 0);
    const shifts = Array.isArray(gameplay?.shifts) ? gameplay.shifts : [];
    const hasShifts = shifts.length > 0;
    const killedShroud = stat(stats, 'BV_Robert Killed Shroud');
    const completedStory = killedShroud != null;

    // Story progression
    if (maxEpisode >= 2 || hasShifts) {
        set('ACH_HIRED', 'earned', 'Save progressed past the Episode 1 onboarding.');
    } else {
        set('ACH_HIRED', 'unknown', 'Need a save past Episode 1 onboarding to confirm.');
    }
    if (maxEpisode >= 3) {
        set('ACH_LISTEN', 'earned', 'Save progressed past the Episode 2 Granny’s Donuts sequence.');
    } else {
        set('ACH_LISTEN', 'unknown', 'Save has not reached the Episode 3 checkpoint needed to confirm this story event.');
    }
    if (completedStory) {
        set('ACH_CONVOY', 'earned', 'Save contains a final Episode 8 Shroud outcome.');
    } else {
        set('ACH_CONVOY', 'unknown', 'No final Episode 8 outcome recorded in this save.');
    }

    if (gameplay?.hasSgp && gameplay.careerRank != null) {
        if (gameplay.careerRank >= 4) {
            set('ACH_PERFORMANCE', 'earned', `Career rank recorded: ${gameplay.careerRank}/4 (Dispatcher).`);
        } else {
            set('ACH_PERFORMANCE', 'locked', `Career rank recorded: ${gameplay.careerRank}/4.`);
        }
    } else {
        set('ACH_PERFORMANCE', 'unknown', 'Career rank is not present in this save or permalink.');
    }

    // Exclusive story choices
    const cutSonar = stat(stats, 'BV_Cut Sonar');
    if (cutSonar === 0) {
        set('ACH_KNIFE', 'earned', 'Cut Coupé — the exit interview yielded a knife.');
        set('ACH_TIE', 'locked', 'Cut Coupé instead of Sonar, so no tie was collected.');
    } else if (cutSonar === 1) {
        set('ACH_TIE', 'earned', 'Cut Sonar — the exit interview yielded a tie.');
        set('ACH_KNIFE', 'locked', 'Cut Sonar instead of Coupé, so no knife was collected.');
    }

    const waterboy = stat(stats, 'BV_Chose Waterboy');
    if (waterboy === 1) {
        set('ACH_FIRST_SHOT', 'earned', 'Recruited Waterboy in Episode 4.');
        set('ACH_SECOND_CHANCE', 'locked', 'Recruited Waterboy instead of Phenomaman.');
    } else if (waterboy === 0) {
        set('ACH_SECOND_CHANCE', 'earned', 'Recruited Phenomaman in Episode 4.');
        set('ACH_FIRST_SHOT', 'locked', 'Recruited Phenomaman instead of Waterboy.');
    }

    const truth = stat(stats, 'BV_Told Team Robert');
    if (truth === 0) {
        set('ACH_TRUTH_TOLD', 'earned', 'Revealed your identity to the Z-Team.');
        set('ACH_TRUTH_HID', 'locked', 'Revealed your identity instead of hiding it.');
    } else if (truth === 1) {
        set('ACH_TRUTH_HID', 'earned', 'Kept your identity hidden from the Z-Team.');
        set('ACH_TRUTH_TOLD', 'locked', 'Hid your identity instead of revealing it.');
    }

    // Mentor and Shroud outcome
    const visiGood = visiGoodFinal(stats);
    if (completedStory && visiGood === true) {
        set('ACH_MENTOR_SUCCESS', 'earned', 'Mentor gate met and Visi’s final outcome is the hero path.');
        set('ACH_MENTOR_FAIL', 'locked', 'Visi ended on the hero path.');
    } else if (completedStory && visiGood === false) {
        set('ACH_MENTOR_FAIL', 'earned', 'Visi’s final outcome is the villain path.');
        set('ACH_MENTOR_SUCCESS', 'locked', 'Visi ended on the villain path.');
    } else if (!completedStory) {
        const reason = 'No final Episode 8 outcome recorded in this save.';
        set('ACH_MENTOR_SUCCESS', 'unknown', reason);
        set('ACH_MENTOR_FAIL', 'unknown', reason);
    }

    if (completedStory && visiGood === true) {
        if (killedShroud === 1) {
            set('ACH_VENGEANCE', 'earned', 'Chose to kill Shroud in Episode 8.');
            set('ACH_MERCY', 'locked', 'Killed Shroud instead of sparing him.');
        } else if (killedShroud === 0) {
            set('ACH_MERCY', 'earned', 'Chose to spare Shroud in Episode 8.');
            set('ACH_VENGEANCE', 'locked', 'Spared Shroud instead of killing him.');
        }
    } else if (completedStory && visiGood === false) {
        set('ACH_MERCY', 'locked', 'Visi killed Shroud on the failed-mentor path; neither final choice occurred.');
        set('ACH_VENGEANCE', 'locked', 'Visi killed Shroud on the failed-mentor path; neither final choice occurred.');
    }

    // Ending romance
    if (completedStory) {
        const romanceKeys = ['BV_Chose Invisigal', 'BV_104 Kissed Blazer', 'BV_BackedOutBlazer', 'NV_SweetExitCounter', 'BV_Leaned In'];
        const hasRomanceData = romanceKeys.some(key => key in (stats ?? {}));
        if (!hasRomanceData) {
            const reason = 'Romance flags are not present in this save.';
            set('ACH_CAR', 'unknown', reason);
            set('ACH_STRETCHER', 'unknown', reason);
            set('ACH_FRIENDS', 'unknown', reason);
        } else {
            const choseInvisigal = stat(stats, 'BV_Chose Invisigal');
            const kissedMandy = stat(stats, 'BV_104 Kissed Blazer');
            const backedOut = stat(stats, 'BV_BackedOutBlazer');
            const leanedIn = stat(stats, 'BV_Leaned In') === 1;
            const blazerRoute = kissedMandy === 1 || (choseInvisigal === 0 && backedOut === 0);
            const visiRoute = leanedIn && visiGood === true;

            if (blazerRoute && visiRoute) {
                const reason = 'Conflicting romance flags are active in this save.';
                set('ACH_CAR', 'unknown', reason);
                set('ACH_STRETCHER', 'unknown', reason);
                set('ACH_FRIENDS', 'unknown', reason);
            } else if (blazerRoute) {
                set('ACH_CAR', 'earned', 'Blonde Blazer romance route resolved in the save.');
                set('ACH_STRETCHER', 'locked', 'Ended on Blonde Blazer’s route.');
                set('ACH_FRIENDS', 'locked', 'Ended with an active romance route.');
            } else if (visiRoute) {
                set('ACH_STRETCHER', 'earned', 'Invisigal romance route resolved in the save.');
                set('ACH_CAR', 'locked', 'Ended on Invisigal’s route.');
                set('ACH_FRIENDS', 'locked', 'Ended with an active romance route.');
            } else if (visiGood === false) {
                set('ACH_CAR', 'locked', 'Ended without Blonde Blazer’s romance.');
                set('ACH_STRETCHER', 'locked', 'Visi ended on the villain path, so the Invisigal romance ending did not resolve.');
                set('ACH_FRIENDS', 'unknown', 'Failed-mentor ending: the save does not record whether the no-romance ending triggered.');
            } else if (visiGood === true) {
                set('ACH_FRIENDS', 'earned', 'No romance route is active in the completed save.');
                set('ACH_CAR', 'locked', 'Ended without Blonde Blazer’s romance.');
                set('ACH_STRETCHER', 'locked', 'Ended without Invisigal’s romance.');
            } else {
                const reason = 'Visi outcome is missing, so the ending romance cannot be resolved.';
                set('ACH_CAR', 'unknown', reason);
                set('ACH_STRETCHER', 'unknown', reason);
                set('ACH_FRIENDS', 'unknown', reason);
            }
        }
    } else {
        const reason = 'No final Episode 8 outcome recorded in this save.';
        set('ACH_CAR', 'unknown', reason);
        set('ACH_STRETCHER', 'unknown', reason);
        set('ACH_FRIENDS', 'unknown', reason);
    }

    // Community-choice trophies
    const donut = communityChoiceResult('Node_SDN_EP02_SQ0060-0010x_Choice', 'donut', choices);
    set('ACH_DONUT', donut.status, donut.reason);
    const store = communityChoiceResult('Node_SDN_EP07_SQ0010-0010x_Choice', 'store item', choices);
    set('ACH_STORE', store.status, store.reason);

    // Dispatch shift records
    if (hasShifts) {
        const cleanShift = shifts.find(shift => shift.successes > 0 && shift.failures === 0 && shift.misses === 0);
        if (cleanShift) {
            set('ACH_SCEN_PERFECT', 'earned', `Shift ${cleanShift.name}: ${cleanShift.successes} successes, 0 failures, 0 misses.`);
        } else {
            set('ACH_SCEN_PERFECT', 'locked', `No recorded shift has 0 failures and 0 misses (${shifts.length} shifts in save).`);
        }
        const lucky = shifts.reduce((sum, shift) => sum + (Number(shift.luckyStat) || 0), 0);
        if (lucky > 0) {
            set('ACH_SCEN_SUCCESS', 'earned', `LuckyStat total across recorded shifts: ${lucky}.`);
        } else {
            set('ACH_SCEN_SUCCESS', 'locked', `LuckyStat total is 0 across ${shifts.length} recorded shifts.`);
        }
        const perfectFit = shifts.reduce((sum, shift) => sum + (Number(shift.perfectFit) || 0), 0);
        set('ACH_PERFECT', 'unknown', perfectFit > 0
            ? `Save records ${perfectFit} perfect-fit calls, but not how many heroes were assigned.`
            : 'Perfect single-hero dispatch count is not stored in the save.');
        set('ACH_SCEN_FAIL', 'unknown', 'Success-chance rolls are not stored per call in the save.');
        set('ACH_SCEN_MAX', 'unknown', 'Per-call graph coverage is not stored in the save.');
        set('ACH_SCEN_MODS', 'unknown', 'Per-call bonus/failure breakdown is not stored in the save.');
    } else {
        const reason = 'Shift records are not present in this save or permalink.';
        for (const id of ['ACH_SCEN_PERFECT', 'ACH_SCEN_SUCCESS', 'ACH_PERFECT', 'ACH_SCEN_FAIL', 'ACH_SCEN_MAX', 'ACH_SCEN_MODS']) {
            set(id, 'unknown', reason);
        }
    }

    // Hero progression
    const heroes = Array.isArray(gameplay?.heroes) ? gameplay.heroes : [];
    if (heroes.length) {
        const levels = heroes.map(hero => num(hero.level)).filter(value => value != null);
        if (levels.length) {
            const maxLevel = Math.max(...levels);
            if (maxLevel >= HERO_MAX_RANK) {
                set('ACH_HERO_MAX', 'earned', `Highest hero rank in save: ${maxLevel}/${HERO_MAX_RANK}.`);
            } else {
                set('ACH_HERO_MAX', 'locked', `Highest hero rank in save: ${maxLevel}/${HERO_MAX_RANK}.`);
            }
        }

        const heroStats = heroes.flatMap(hero => Array.isArray(hero.stats) ? hero.stats : []).map(num).filter(value => value != null);
        if (heroStats.length) {
            const maxStat = Math.max(...heroStats);
            if (maxStat >= STAT_MAX_RANK) {
                set('ACH_STAT_MAX', 'earned', `Highest hero stat in save: ${maxStat}/${STAT_MAX_RANK}.`);
            } else {
                set('ACH_STAT_MAX', 'locked', `Highest hero stat in save: ${maxStat}/${STAT_MAX_RANK}.`);
            }
        }

        const synergyPoints = heroes.flatMap(hero => Array.isArray(hero.synergies) ? hero.synergies : [])
            .map(synergy => num(synergy.synPoints))
            .filter(value => value != null);
        const maxSynergy = synergyPoints.length ? Math.max(...synergyPoints) : 0;
        if (maxSynergy >= MAX_SYNERGY_LEVEL) {
            set('ACH_SYNERGY', 'earned', `Highest hero-duo synergy level in save: ${maxSynergy}/${MAX_SYNERGY_LEVEL}.`);
        } else {
            set('ACH_SYNERGY', 'locked', `Highest hero-duo synergy level in save: ${maxSynergy}/${MAX_SYNERGY_LEVEL}.`);
        }

        const expandedHeroes = heroes.filter(hero => (num(hero.discoveredCount) ?? 0) >= 2).length;
        if (expandedHeroes >= EXPANDED_HEROES_NEEDED) {
            set('ACH_POWER', 'earned', `${expandedHeroes} heroes have expanded/discovered powers recorded (need ${EXPANDED_HEROES_NEEDED}).`);
        } else {
            set('ACH_POWER', 'locked', `${expandedHeroes}/${EXPANDED_HEROES_NEEDED} heroes have expanded powers recorded.`);
        }

        const discoveredHeroes = heroes.filter(hero => (num(hero.discoveredCount) ?? 0) >= 1).length;
        if (discoveredHeroes >= 8) {
            set('ACH_TRAIN', 'earned', `${discoveredHeroes} heroes have discovered abilities recorded.`);
        } else {
            set('ACH_TRAIN', 'unknown', `Only ${discoveredHeroes} heroes have discovered abilities recorded; cannot confirm the full roster.`);
        }
    } else {
        const reason = 'Hero progression records are not present in this save or permalink.';
        for (const id of ['ACH_HERO_MAX', 'ACH_STAT_MAX', 'ACH_SYNERGY', 'ACH_POWER', 'ACH_TRAIN']) {
            set(id, 'unknown', reason);
        }
    }
    set('ACH_HEAL_TWICE', 'unknown', 'Healing counts inside a shift are not stored in the save.');

    // Hacking
    const hackingLevels = Array.isArray(gameplay?.finishedHackingLevels) ? gameplay.finishedHackingLevels : [];
    if (hackingLevels.length >= HACKING_LEVELS_TOTAL) {
        set('ACH_HACK_ALL', 'earned', `${hackingLevels.length} hacking levels recorded in the save.`);
    } else {
        set('ACH_HACK_ALL', 'unknown', `Save lists ${hackingLevels.length} named hacking levels; all ${HACKING_LEVELS_TOTAL} aren't recorded in this field.`);
    }
    set('ACH_HACK_FAST', 'unknown', 'Hacking timer remaining is not stored in the save.');
    set('ACH_HACK_SLOW', 'unknown', 'Hacking timer remaining is not stored in the save.');
    set('ACH_VIRUS', 'unknown', 'Antivirus destruction timing is not stored in the save.');

    // Platinum depends on the other 35
    const others = trophy_catalog.filter(item => item.id !== 'ACH_DISPATCH_ALL').map(item => states[item.id]);
    const lockedCount = others.filter(state => state.status === 'locked').length;
    const unknownCount = others.filter(state => state.status === 'unknown').length;
    if (lockedCount > 0) {
        set('ACH_DISPATCH_ALL', 'locked', `Needs all other achievements; ${lockedCount} tracked here are locked${unknownCount ? ` and ${unknownCount} unconfirmed` : ''}.`);
    } else if (unknownCount > 0) {
        set('ACH_DISPATCH_ALL', 'unknown', `Needs all other achievements; ${unknownCount} cannot be confirmed from save data.`);
    } else {
        set('ACH_DISPATCH_ALL', 'earned', 'All other tracked achievements confirmed from this save.');
    }

    const items = trophy_catalog.map(item => ({ ...item, ...states[item.id] }));
    const counts = {
        total: items.length,
        earned: items.filter(item => item.status === 'earned').length,
        locked: items.filter(item => item.status === 'locked').length,
        unknown: items.filter(item => item.status === 'unknown').length,
    };
    return { items, counts };
}
