import assert from 'node:assert/strict';
import { buildReplayForks, buildRouteArchive, catalogProgress } from '../endgame.js';

const summary = {
    alignment: { key: 'antihero' },
    team: { termination: 'Coupé', newHire: 'Waterboy', revealedIdentity: true },
    relationship: 'Blonde Blazer (Mandy)',
    visiGood: true,
};
const forks = buildReplayForks(summary, { 'BV_Robert Killed Shroud': 1 });
assert.equal(forks.length, 6);
assert.deepEqual(forks.map(fork => fork.episode), ['EP 3', 'EP 4', 'EP 5', 'EP 7', 'EP 8', 'EP 8']);
assert.equal(forks[0].chosen, 'You cut Coupé');
assert.equal(forks[0].alt, 'Other branch: cut Sonar');
assert.equal(forks[5].chosen, 'You killed Shroud');

const archive = buildRouteArchive(summary);
assert.equal(archive.endings.find(item => item.current)?.label, 'Antihero');
assert.equal(archive.romances.find(item => item.current)?.label, 'Blonde Blazer (Mandy)');
assert.equal(archive.endings.filter(item => item.current).length, 1);
assert.equal(archive.romances.filter(item => item.current).length, 1);

const progress = catalogProgress([
    { node: 'N1', optionId: 'A' },
    { node: 'N1', optionId: 'B' },
    { node: 'N2', optionId: 'A' },
], [{ node: 'N1', optionId: 'A' }, { node: 'N2', optionId: 'A' }]);
assert.deepEqual(progress, { seen: 2, total: 3, untested: 1, percent: 67 });

const empty = buildReplayForks({}, {});
assert.deepEqual(empty, []);
assert.equal(buildRouteArchive({}).endings.filter(item => item.current).length, 0);
assert.deepEqual(catalogProgress([], []), { seen: 0, total: 0, untested: 0, percent: 0 });

console.log('ok: endgame helpers passed (debrief forks, route archive, catalog progress)');
