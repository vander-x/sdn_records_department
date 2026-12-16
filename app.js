    import { SavReader } from './gvas_parser/sav_reader.js';
    import { extractPlayerChoices, encodeChoiceIds, decodeChoiceIds } from './gvas_parser/choice_decoder.js';
    import { stats_to_hash_map } from './gvas_parser/permalink_map.js';
    import { player_journey } from './stats_catalog.js';

    const uploadZone     = document.getElementById('uploadZone');
    const fileInput      = document.getElementById('fileInput');
    const fileInfoSection= document.getElementById('fileInfoSection');
    const fileNameEl     = document.getElementById('fileName');
    const fileSizeEl     = document.getElementById('fileSize');
    const errorDisplay   = document.getElementById('errorDisplay');
    const errorMessage   = document.getElementById('errorMessage');
    const varCount       = document.getElementById('varCount');
    const variablesTable = document.getElementById('variablesTable');
    const searchInput    = document.getElementById('searchInput');
    const ejectBtn       = document.getElementById('ejectBtn');
    const linkBtn        = document.getElementById('linkBtn');
    const permalinkPopup = document.getElementById('permalinkPopup');
    const permalinkClose = document.getElementById('permalinkClose');
    const permalinkUrl   = document.getElementById('permalinkUrl');
    const savepathHint   = document.getElementById('savepathHint');
    const savepathPopup  = document.getElementById('savepathPopup');
    const savepathClose  = document.getElementById('savepathClose');
    const exportBtn      = document.getElementById('exportBtn');
    const choiceSearch   = document.getElementById('choiceSearch');
    const showQte        = document.getElementById('showQte');
    const choicesCount   = document.getElementById('choicesCount');
    const choicesList    = document.getElementById('choicesList');

    const profileVars = {
        'NV_RobertMentorCounter': 'pf-mentor-count',
    };

    let allStats = {};
    let allChoices = [];

    uploadZone.addEventListener('click', () => fileInput.click());
    uploadZone.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fileInput.click();
        }
    });

    uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadZone.classList.add('dragover');
    });

    uploadZone.addEventListener('dragleave', () => {
        uploadZone.classList.remove('dragover');
    });

    uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadZone.classList.remove('dragover');
        const file = e.dataTransfer.files[0];
        if (file) processFile(file);
    });

    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) processFile(file);
    });

    function formatFileSize(bytes) {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
    }

    function blinkLED(duration) {
        return new Promise(resolve => {
            const ledFill  = document.getElementById('led-fill');
            const ledGroup = document.getElementById('led-group');
            let handle;

            function tick() {
                const on = Math.random() > 0.35;
                ledFill.style.fill    = on ? '#00ff44' : '#0A3500';
                ledGroup.style.filter = on ? 'drop-shadow(0 0 4px #00ff44)' : 'none';
                handle = setTimeout(tick, 60 + Math.random() * 180);
            }

            tick();

            setTimeout(() => {
                clearTimeout(handle);
                ledFill.style.fill    = '';
                ledGroup.style.filter = '';
                resolve();
            }, duration);
        });
    }

    function clearResultViews() {
        allStats = {};
        allChoices = [];
        variablesTable.innerHTML = '';
        varCount.textContent = '0';
        for (const id of ['tab-career-milestones', 'tab-interpersonal', 'tab-profile-analysis']) {
            const el = document.getElementById(id);
            if (el) el.innerHTML = '';
        }
        if (choicesList) choicesList.innerHTML = '';
        if (choicesCount) choicesCount.textContent = '0 choices';
        renderProfile({});
    }

    function showFatalError(message) {
        clearResultViews();
        uploadZone.classList.add('d-none');
        savepathHint.classList.add('d-none');
        fileInfoSection.classList.remove('d-none');
        errorDisplay.classList.remove('d-none');
        errorMessage.textContent = message;
    }

    async function processFile(file) {
        if (!file) return;
        fileNameEl.textContent = file.name;
        fileSizeEl.textContent = formatFileSize(file.size);
        errorDisplay.classList.add('d-none');

        if (!file.name.toLowerCase().endsWith('.sav')) {
            showFatalError('Please choose a Dispatch .sav file (SaveSlot0.sav, SaveSlot1.sav, etc.).');
            return;
        }
        if (file.size > 50 * 1024 * 1024) {
            showFatalError('That file is too large to be a Dispatch save file.');
            return;
        }

        blinkLED(450);

        try {
            const buffer = await file.arrayBuffer();
            const properties = new SavReader(buffer).readWholeBuffer();
            const stats = {};

            for (const prop of properties) {
                if (prop.type === "ArrayProperty" && prop.name === "SceneSnapshots") {
                    for (let i = 0; i < prop.value.length; i++) {
                        for (let j = 0; j < prop.value[i][1].value.length; j++) {
                            const name  = prop.value[i][1].value[j][0];
                            const value = prop.value[i][1].value[j][1][0].value;
                            if (name.startsWith("BV_") || name.startsWith("NV_")) {
                                const view      = new DataView(new Uint8Array(value).buffer);
                                const converted = parseInt(view.getFloat32(4, true));
                                // Keep the last value from the file (chronological save data).
                                stats[name] = converted;
                            }
                        }
                    }
                }
            }

            const choices = await extractPlayerChoices(properties);
            uploadZone.classList.add('d-none');
            savepathHint.classList.add('d-none');
            fileInfoSection.classList.remove('d-none');
            allStats = stats;
            allChoices = choices;
            renderProfile(stats);
            renderStats('');
            renderJourney(stats);
            renderChoices(choices);
            renderProfileAnalysis(stats, choices);
        } catch (err) {
            showFatalError(err?.message || String(err));
        }
    }

    function renderProfile(stats) {
        for (const [key, elId] of Object.entries(profileVars)) {
            const el = document.getElementById(elId);
            if (!el) continue;
            const val = stats[key];
            if (val == null) {
                el.textContent = '—';
                el.className = 'field-value';
            } else if (key.startsWith('BV_')) {
                el.textContent = val ? 'YES' : 'NO';
                el.className = 'field-value ' + (val ? 'field-bool-yes' : 'field-bool-no');
            } else {
                el.textContent = val;
                if (elId === 'pf-mentor-count') {
                    el.className = 'field-value ' + (val >= 45 ? 'field-stat-good' : 'field-stat-warn');
                } else {
                    el.className = 'field-value';
                }
            }
        }

        const waterboyEl = document.getElementById('pf-waterboy');
        if (waterboyEl) {
            const val = stats['BV_Chose Waterboy'];
            waterboyEl.textContent = val == null ? '—' : (val ? 'Waterboy' : 'Phenomaman');
            waterboyEl.className = 'field-value';
        }

        const cutSonarEl = document.getElementById('pf-cut-sonar');
        if (cutSonarEl) {
            const val = stats['BV_Cut Sonar'];
            let text = val == null ? '—' : (val ? 'Sonar' : 'Coupé');
            if (stats["BV_She's gone"]) text += ', Invisigal';
            cutSonarEl.textContent = text;
            cutSonarEl.className = 'field-value';
        }

        const heroAntiEl = document.getElementById('pf-hero-antihero');
        if (heroAntiEl) {
            const hero = stats['NV_Robert Hero'];
            const anti = stats['NV_Robert Antihero'];
            heroAntiEl.textContent = `${hero ?? '—'} / ${anti ?? '—'}`;
            heroAntiEl.className = 'field-value';
        }

        const sweetExitEl = document.getElementById('pf-sweet-exit');
        if (sweetExitEl) {
            const val = stats['NV_SweetExitCounter'];
            sweetExitEl.textContent = val ?? '—';
            sweetExitEl.className = 'field-value' + (val == null ? '' : val >= 10 ? ' field-stat-good' : ' field-stat-warn');
        }

        const relEl = document.getElementById('pf-relationship');
        if (relEl) {
            const status = relationshipStatus(stats) ?? '—';
            relEl.className = 'field-value';
            relEl.innerHTML = '';
            const imgs = [];
            if (status === 'Blonde Blazer (Mandy)' || status === 'Under HR Review') {
                const img = document.createElement('img');
                img.src = 'assets/img/bb.webp';
                img.className = 'rel-portrait';
                img.alt = 'Blonde Blazer';
                imgs.push(img);
            }
            if (status === 'Invisigal (Courtney)' || status === 'Under HR Review') {
                const img = document.createElement('img');
                img.src = 'assets/img/visi.webp';
                img.className = 'rel-portrait';
                img.alt = 'Invisigal';
                imgs.push(img);
            }
            imgs.forEach(img => relEl.appendChild(img));
            relEl.appendChild(document.createTextNode(status));
        }
    }

    function sanitizeName(name) {
        return name
            .replace(/^(BV_|NV_)/, '')
            .replace(/_/g, ' ')
            .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
            .replace(/([a-z])([A-Z])/g, '$1 $2')
            .trim();
    }

    function relationshipStatus(stats) {
        const hasRomanceData = [
            'BV_Chose Invisigal', 'BV_104 Kissed Blazer', 'BV_BackedOutBlazer',
            'NV_SweetExitCounter', 'BV_Leaned In',
        ].some(key => key in stats);
        if (!hasRomanceData) return null;

        let bb = (stats["BV_Chose Invisigal"]? 
                    0 
                    : stats["BV_104 Kissed Blazer"]? 
                        1
                        : !(stats["BV_BackedOutBlazer"]));
        let visi = ((stats["NV_SweetExitCounter"] >= 10) && stats["BV_Leaned In"]);

        if(bb && !visi){
            return "Blonde Blazer (Mandy)";
        }
        if(!bb && visi){
            return "Invisigal (Courtney)";
        }
        if(!bb && !visi){
            return "None";
        }
        if(bb && visi){
            return "Under HR Review";
        }

    }

    function renderStats(filter) {
        const lower = filter.toLowerCase();
        const entries = Object.entries(allStats).filter(([name]) =>
            name.toLowerCase().includes(lower)
        );
        varCount.textContent = entries.length;
        variablesTable.innerHTML = entries
            .map(([name, value]) => `<tr><td title="${escapeHtml(name)}">${escapeHtml(sanitizeName(name))}</td><td>${escapeHtml(String(value))}</td></tr>`)
            .join('');
    }

    let statsFilterTimer;
    searchInput.addEventListener('input', () => {
        clearTimeout(statsFilterTimer);
        statsFilterTimer = setTimeout(() => renderStats(searchInput.value), 80);
    });

    function renderJourney(stats) {
        function resolveCON(conKey, stats) {
            for (const decisions of Object.values(player_journey)) {
                const entry = decisions[conKey];
                if (!entry) continue;
                if (entry.type === 'relationship') return relationshipStatus(stats);
                if (entry.stat && entry.threshold != null) {
                    const sv = stats[entry.stat];
                    return sv == null ? null : (sv >= entry.threshold ? 1 : 0);
                }
            }
            return null;
        }

        function resolveOutcome(outcome, stats) {
            if (!outcome) return null;
            if (outcome.stat) {
                const sv = outcome.stat.startsWith('CON_')
                    ? resolveCON(outcome.stat, stats)
                    : stats[outcome.stat];
                if (sv == null) return null;
                return outcome.values?.[sv] ?? null;
            }
            return outcome;
        }

        function buildHtml(filterCategory) {
            let html = '<div class="journey-wrap">';
            let anyItem = false;

            for (const [episode, decisions] of Object.entries(player_journey)) {
                const items = [];
                for (const [statKey, outcomes] of Object.entries(decisions)) {
                    let resolvedItems = [];
                    if (statKey.startsWith('CON_')) {
                        if (episode === 'Episode 8' && stats['BV_Save ZTeamer'] == null) continue;
                        if (outcomes.type === 'relationship') {
                            const status = relationshipStatus(stats);
                            if (!status) continue;
                            const statusOutcomes = outcomes[status];
                            if (!statusOutcomes) continue;
                            resolvedItems = Array.isArray(statusOutcomes) ? statusOutcomes : [statusOutcomes];
                        } else {
                            const secondaryVal = stats[outcomes.stat];
                            if (secondaryVal == null) continue;
                            const effectiveVal = secondaryVal >= outcomes.threshold ? 1 : 0;
                            const r = outcomes[effectiveVal] ?? null;
                            if (r) resolvedItems = [r];
                        }
                    } else {
                        const val = stats[statKey];
                        if (val == null) continue;
                        if (statKey === 'BV_Leaned In' && (stats['NV_SweetExitCounter'] ?? 0) < 10) continue;
                        const r = resolveOutcome(outcomes[val], stats);
                        if (r) resolvedItems = [r];
                    }
                    for (const resolved of resolvedItems) {
                        if (resolved?.title && filterCategory.includes(resolved.category)) {
                            const raw = resolved.image ?? '';
                            const imgSrc = raw ? `assets/img/choices/${raw.split('/').pop()}` : '';
                            items.push({ title: resolved.title, imgSrc });
                        }
                    }
                }
                if (!items.length) continue;
                anyItem = true;
                html += `<div class="journey-episode-title">${episode}</div><ul class="journey-list">`;
                html += items.map(({ title, imgSrc }) => {
                    const img = imgSrc ? `<img class="journey-item-img" src="${imgSrc}" alt="" loading="lazy" decoding="async">` : '';
                    return `<li class="journey-item">${img}<span class="journey-item-text">${escapeHtml(title)}</span></li>`;
                }).join('');
                html += `</ul>`;
            }

            if (!anyItem) html += '<div class="journey-empty">No records found.</div>';
            html += '</div>';
            return html;
        }

        const careerEl = document.getElementById('tab-career-milestones');
        if (careerEl) careerEl.innerHTML = buildHtml(['career', 'romantic']);

        const interpersonalEl = document.getElementById('tab-interpersonal');
        if (interpersonalEl) interpersonalEl.innerHTML = buildHtml(['romantic']);
    }

    const CHOICE_PLACEHOLDERS = new Set([
        'SUCCESS', 'Success', 'Untitled Sequence', 'PATROL HIT',
        'BUCKET SUCCESS', 'Intentionally Blank',
    ]);

    function escapeHtml(value) {
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function renderChoices(choices) {
        allChoices = choices ?? [];
        renderChoicesList();
    }

    function renderChoicesList() {
        if (!choicesList) return;
        const query = (choiceSearch?.value || '').trim().toLowerCase();
        const includePlaceholders = Boolean(showQte?.checked);
        const filtered = allChoices.filter(choice => {
            const isPlaceholder = choice.text != null && CHOICE_PLACEHOLDERS.has(choice.text);
            if (isPlaceholder && !includePlaceholders) return false;
            if (!query) return true;
            const label = choice.text ?? `Unknown choice ${choice.optionId}`;
            return label.toLowerCase().includes(query)
                || (choice.episode && `episode ${choice.episode}`.includes(query));
        });

        if (choicesCount) {
            choicesCount.textContent = `${filtered.length} choice${filtered.length === 1 ? '' : 's'}`;
        }

        const byEpisode = new Map();
        for (const choice of filtered) {
            if (!byEpisode.has(choice.episode)) byEpisode.set(choice.episode, []);
            byEpisode.get(choice.episode).push(choice);
        }

        const episodes = [...byEpisode.keys()].sort((a, b) => a - b);
        let html = '<div class="journey-wrap">';
        for (const episode of episodes) {
            const items = byEpisode.get(episode);
            const label = episode ? `Episode ${episode}` : 'Other';
            html += `<div class="journey-episode-title">${label} <span class="journey-episode-count">(${items.length})</span></div><ul class="journey-list">`;
            html += items.map(choice => {
                const known = choice.text != null;
                const text = known
                    ? escapeHtml(choice.text)
                    : `Unknown choice — <code>${escapeHtml(choice.optionId)}</code>`;
                return `<li class="journey-item"><span class="journey-item-text${known ? '' : ' choice-unknown'}">${text}</span></li>`;
            }).join('');
            html += '</ul>';
        }
        if (!episodes.length) {
            html += `<div class="journey-empty">${allChoices.length ? 'No dialogue choices match this filter.' : 'No dialogue choices found.'}</div>`;
        }
        html += '</div>';
        choicesList.innerHTML = html;
    }

    choiceSearch?.addEventListener('input', () => renderChoicesList());
    showQte?.addEventListener('change', () => renderChoicesList());

    function numberOrNull(value) {
        if (value == null || value === '') return null;
        const n = Number(value);
        return Number.isFinite(n) ? n : null;
    }

    function buildProfileSummary(stats, choices) {
        const hero = numberOrNull(stats['NV_Robert Hero']);
        const anti = numberOrNull(stats['NV_Robert Antihero']);
        const mentor = numberOrNull(stats['NV_RobertMentorCounter']);
        const sweet = numberOrNull(stats['NV_SweetExitCounter']);
        const relationship = relationshipStatus(stats);
        const waterboy = stats['BV_Chose Waterboy'];
        const cutSonar = stats['BV_Cut Sonar'];
        const invisigalGone = stats["BV_She's gone"];
        const revealed = stats['BV_Told Team Robert'];
        const savedZ = stats['BV_Save ZTeamer'];

        const total = (hero ?? 0) + (anti ?? 0);
        const heroShare = total > 0 ? Math.round(((hero ?? 0) / total) * 100) : null;
        let alignmentLabel = 'Unknown';
        if (hero != null || anti != null) {
            if (total === 0) alignmentLabel = 'No alignment points yet';
            else if (heroShare >= 65) alignmentLabel = 'Heroic idealist';
            else if (heroShare <= 35) alignmentLabel = 'Ruthless antihero';
            else alignmentLabel = 'Pragmatic balanced';
        }

        const byEpisode = {};
        for (const choice of choices ?? []) {
            const key = choice.episode ? `Episode ${choice.episode}` : 'Other';
            byEpisode[key] = (byEpisode[key] ?? 0) + 1;
        }

        const tags = [];
        if (waterboy != null) tags.push(waterboy ? 'New hire: Waterboy' : 'New hire: Phenomaman');
        if (cutSonar != null) tags.push(cutSonar ? 'Cut Sonar' : 'Cut Coupé');
        if (invisigalGone) tags.push('Invisigal cut');
        if (revealed != null) tags.push(revealed ? 'Identity revealed' : 'Identity hidden');
        if (savedZ != null) tags.push(savedZ ? 'Saved Z-Teamer' : 'Z-Teamer lost');
        if (relationship) tags.push(`Route: ${relationship}`);
        if (mentor != null && mentor >= 45) tags.push('Mentor 45+');
        if (sweet != null && sweet >= 10) tags.push('Sweet Exit 10+');

        const insights = [];
        if (hero == null && anti == null) {
            insights.push('Hero and Antihero scores were not found in this save.');
        } else if (total === 0) {
            insights.push('No Hero or Antihero points recorded yet.');
        } else if (heroShare >= 65) {
            insights.push(`Hero-leaning run (${heroShare}% Hero): your record favors idealism and restraint.`);
        } else if (heroShare <= 35) {
            insights.push(`Antihero-leaning run (${100 - heroShare}% Antihero): your record favors hard calls over idealism.`);
        } else {
            insights.push(`Balanced record (${heroShare}% Hero / ${100 - heroShare}% Antihero): your run mixes principle and pragmatism.`);
        }

        if (mentor == null) {
            insights.push('Mentor Score is not present in this save.');
        } else if (mentor >= 45) {
            insights.push(`Mentor Score ${mentor} meets the 45-point mark referenced by the game's Hero Visi hint.`);
        } else {
            const gap = 45 - mentor;
            insights.push(`Mentor Score ${mentor} is ${gap} point${gap === 1 ? '' : 's'} below the 45-point mark referenced by the Hero Visi hint.`);
        }

        if (sweet == null) {
            insights.push('Sweet Exit counter is not present in this save.');
        } else if (sweet >= 10) {
            insights.push(`Sweet Exit ${sweet} meets the 10-point threshold for Visi's romance path.`);
        } else {
            const gap = 10 - sweet;
            insights.push(`Sweet Exit ${sweet} is ${gap} point${gap === 1 ? '' : 's'} short of the 10-point threshold for Visi's romance path.`);
        }

        const choiceTotal = (choices ?? []).length;
        const episodeCount = Object.keys(byEpisode).length;
        if (choiceTotal > 0) {
            insights.push(`${choiceTotal} dialogue choice${choiceTotal === 1 ? '' : 's'} recorded across ${episodeCount} episode group${episodeCount === 1 ? '' : 's'}.`);
        } else {
            insights.push('No dialogue choices are loaded in this view.');
        }

        return {
            alignment: { label: alignmentLabel, hero, antihero: anti, heroShare },
            mentor: { score: mentor, threshold: 45, meetsThreshold: mentor == null ? null : mentor >= 45 },
            sweetExit: { score: sweet, threshold: 10, meetsThreshold: sweet == null ? null : sweet >= 10 },
            relationship,
            team: {
                newHire: waterboy == null ? null : (waterboy ? 'Waterboy' : 'Phenomaman'),
                termination: cutSonar == null ? null : (cutSonar ? 'Sonar' : 'Coupé'),
                invisigalGone: invisigalGone == null ? null : Boolean(invisigalGone),
                revealedIdentity: revealed == null ? null : Boolean(revealed),
                savedZTeamer: savedZ == null ? null : Boolean(savedZ),
            },
            choices: { total: choiceTotal, byEpisode },
            tags,
            insights,
        };
    }

    function renderMeterRow(label, value, max, note) {
        const pct = value == null ? 0 : Math.max(0, Math.min(100, Math.round((value / max) * 100)));
        return `<div class="analysis-meter-row">
            <div class="analysis-meter-head"><span>${escapeHtml(label)}</span><strong>${value == null ? '—' : `${escapeHtml(String(value))} / ${max}`}</strong></div>
            <div class="analysis-meter"><span style="width:${pct}%"></span></div>
            <div class="analysis-meter-note">${escapeHtml(note)}</div>
        </div>`;
    }

    function renderProfileAnalysis(stats, choices) {
        const el = document.getElementById('tab-profile-analysis');
        if (!el) return;
        const summary = buildProfileSummary(stats, choices);
        const { alignment, mentor, sweetExit, relationship, tags, insights } = summary;
        const heroPct = alignment.heroShare ?? 0;
        const episodeEntries = Object.entries(summary.choices.byEpisode).sort((a, b) => {
            const na = Number(a[0].replace(/\D/g, '')) || 0;
            const nb = Number(b[0].replace(/\D/g, '')) || 0;
            return na - nb;
        });
        const maxEpisode = Math.max(1, ...episodeEntries.map(([, count]) => count));
        const episodeHtml = episodeEntries.length
            ? episodeEntries.map(([label, count]) => `<div class="analysis-episode-row"><span>${escapeHtml(label)}</span><span class="analysis-episode-bar"><span style="width:${Math.round((count / maxEpisode) * 100)}%"></span></span><span>${count}</span></div>`).join('')
            : '<div class="analysis-empty">No dialogue choices loaded in this view.</div>';

        el.innerHTML = `<div class="analysis-wrap">
            <div class="analysis-note">Fan-made readout computed from your save flags${summary.choices.total ? ' and dialogue choices' : ''}. It describes this run; it is not an official ending predictor.</div>
            <div class="analysis-grid">
                <article class="analysis-card">
                    <div class="analysis-kicker">Alignment</div>
                    <div class="analysis-headline">${escapeHtml(alignment.label)}</div>
                    <div class="analysis-meter analysis-meter--split"><span style="width:${heroPct}%"></span></div>
                    <div class="analysis-split"><span>Hero ${escapeHtml(String(alignment.hero ?? '—'))}</span><span>Antihero ${escapeHtml(String(alignment.antihero ?? '—'))}</span></div>
                    <p class="analysis-copy">${alignment.heroShare == null ? 'Hero/Antihero counters not found in this save.' : `${alignment.heroShare}% of recorded alignment points are Hero.`}</p>
                </article>
                <article class="analysis-card">
                    <div class="analysis-kicker">Mentor &amp; romance meters</div>
                    ${renderMeterRow('Mentor Score', mentor.score, mentor.threshold, '45+ is referenced by the Hero Visi hint')}
                    ${renderMeterRow('Sweet Exit', sweetExit.score, sweetExit.threshold, '10+ is the Visi romance threshold')}
                </article>
                <article class="analysis-card">
                    <div class="analysis-kicker">Interoffice relationship</div>
                    <div class="analysis-headline">${escapeHtml(relationship ?? 'Unknown')}</div>
                    <p class="analysis-copy">${relationship ? 'Derived from the save flags: Invisigal choice, Mandy kiss/back-out, Sweet Exit and Leaned In.' : 'Relationship flags were not found in this save.'}</p>
                </article>
                <article class="analysis-card">
                    <div class="analysis-kicker">Decision footprint</div>
                    <div class="analysis-headline">${summary.choices.total} dialogue choice${summary.choices.total === 1 ? '' : 's'}</div>
                    <div class="analysis-chips">${tags.length ? tags.map(tag => `<span class="analysis-chip">${escapeHtml(tag)}</span>`).join('') : '<span class="analysis-copy">No tracked flags found.</span>'}</div>
                </article>
                <article class="analysis-card analysis-card--wide">
                    <div class="analysis-kicker">Profile readout</div>
                    <ul class="analysis-insights">${insights.map(line => `<li>${escapeHtml(line)}</li>`).join('')}</ul>
                </article>
                <article class="analysis-card analysis-card--wide">
                    <div class="analysis-kicker">Dialogue footprint by episode</div>
                    ${episodeHtml}
                </article>
            </div>
        </div>`;
    }

    function resetToUpload() {
        fileInput.value = '';
        fileInfoSection.classList.add('d-none');
        uploadZone.classList.remove('d-none');
        linkBtn.classList.remove('d-none');
        errorDisplay.classList.add('d-none');
        searchInput.value = '';
        if (choiceSearch) choiceSearch.value = '';
        if (showQte) showQte.checked = false;
        variablesTable.innerHTML = '';
        varCount.textContent = '0';
        for (const id of ['tab-career-milestones', 'tab-interpersonal', 'tab-profile-analysis']) {
            const el = document.getElementById(id);
            if (el) el.innerHTML = '';
        }
        if (choicesList) choicesList.innerHTML = '';
        if (choicesCount) choicesCount.textContent = '0 choices';
        allStats = {};
        allChoices = [];
        savepathHint.classList.remove('d-none');
        history.replaceState(null, '', window.location.pathname);
    }

    async function loadFromPermalink() {
        const encoded = new URLSearchParams(window.location.search).get('s');
        if (!encoded) return;

        let decoded;
        try { decoded = atob(encoded); } catch { return; }

        const segments = {};
        for (const pair of decoded.split('|')) {
            const colon = pair.indexOf(':');
            if (colon === -1) continue;
            segments[pair.slice(0, colon)] = pair.slice(colon + 1);
        }

        const stats = {};

        if ('bp' in segments) {
            // New format: boolean bitmasks + integer id:value pairs
            const bPresence = BigInt(segments.bp);
            const bValues   = BigInt(segments.bv ?? '0');
            const idMap     = {};
            for (const [fullName, entry] of Object.entries(stats_to_hash_map)) {
                idMap[entry.id] = { fullName, type: entry.type };
            }
            for (const [fullName, entry] of Object.entries(stats_to_hash_map)) {
                if (entry.type === 'boolean' && (bPresence >> BigInt(entry.id)) & 1n) {
                    stats[fullName] = Number((bValues >> BigInt(entry.id)) & 1n);
                }
            }
            for (const [key, value] of Object.entries(segments)) {
                const numId = Number(key);
                if (!isNaN(numId) && idMap[numId]?.type === 'integer') {
                    stats[idMap[numId].fullName] = Number(value);
                }
            }
        } else {
            // Legacy stat-only permalink: label:value pairs
            const reverseMap = {};
            for (const [fullName, entry] of Object.entries(stats_to_hash_map)) {
                reverseMap[entry.label] = fullName;
            }
            for (const [key, value] of Object.entries(segments)) {
                const fullName = reverseMap[key];
                if (fullName != null) stats[fullName] = Number(value);
            }
        }

        if (!Object.keys(stats).length) return;

        let choices = [];
        try {
            choices = await decodeChoiceIds(segments.c ?? '');
        } catch {
            choices = [];
        }

        allStats = stats;
        allChoices = choices;
        fileNameEl.textContent = 'permalink';
        fileSizeEl.textContent = '—';
        uploadZone.classList.add('d-none');
        savepathHint.classList.add('d-none');
        fileInfoSection.classList.remove('d-none');
        renderProfile(stats);
        renderStats('');
        renderJourney(stats);
        renderChoices(choices);
        renderProfileAnalysis(stats, choices);
    }

    loadFromPermalink();

    async function generatePermalink(stats, choices) {
        let bPresence = 0n;
        let bValues   = 0n;
        const parts   = [];

        for (const [fullName, entry] of Object.entries(stats_to_hash_map)) {
            const val = stats[fullName];
            if (val == null) continue;
            if (entry.type === 'boolean') {
                const bit = 1n << BigInt(entry.id);
                bPresence |= bit;
                if (val) bValues |= bit;
            } else {
                parts.push(`${entry.id}:${val}`);
            }
        }

        const payload = [`bp:${bPresence}`, `bv:${bValues}`, ...parts];
        const choicePart = choices?.length
            ? await encodeChoiceIds(choices.map(choice => choice.optionId))
            : '';
        if (choicePart) payload.push(`c:${choicePart}`);

        const encoded = btoa(payload.join('|'));
        return window.location.origin + window.location.pathname + '?s=' + encoded;
    }

    function downloadExport() {
        if (!Object.keys(allStats).length) return;
        const report = {
            tool: 'SDN Records Department',
            exportedAt: new Date().toISOString(),
            sourceFile: fileNameEl.textContent || null,
            profile: buildProfileSummary(allStats, allChoices),
            choices: allChoices,
            stats: allStats,
        };
        const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'dispatch-profile.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 0);
    }

    ejectBtn.addEventListener('click', resetToUpload);

    linkBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        permalinkUrl.textContent = 'Generating...';
        permalinkUrl.textContent = await generatePermalink(allStats, allChoices);
        permalinkPopup.classList.toggle('is-open');
    });

    exportBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        downloadExport();
    });

    permalinkClose.addEventListener('click', (e) => {
        e.stopPropagation();
        permalinkPopup.classList.remove('is-open');
    });

    permalinkPopup.addEventListener('click', (e) => e.stopPropagation());

    savepathHint.addEventListener('click', (e) => {
        e.stopPropagation();
        savepathPopup.classList.toggle('is-open');
    });

    savepathHint.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            savepathPopup.classList.toggle('is-open');
        }
    });

    savepathClose.addEventListener('click', (e) => {
        e.stopPropagation();
        savepathPopup.classList.remove('is-open');
    });

    savepathPopup.addEventListener('click', (e) => e.stopPropagation());

    document.addEventListener('click', () => {
        savepathPopup.classList.remove('is-open');
        permalinkPopup.classList.remove('is-open');
    });

    const tabs = [...document.querySelectorAll('.paper-tab')];
    function activateTab(tab) {
        for (const t of tabs) {
            const active = t === tab;
            t.classList.toggle('active', active);
            t.setAttribute('aria-selected', String(active));
        }
        for (const panel of document.querySelectorAll('.paper-tab-content')) {
            panel.classList.toggle('active', panel.id === 'tab-' + tab.dataset.tab);
        }
    }

    tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => activateTab(tab));
        tab.addEventListener('keydown', (e) => {
            if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
            e.preventDefault();
            const next = tabs[(index + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
            activateTab(next);
            next.focus();
        });
    });

    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {});
        });
    }
