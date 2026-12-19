    import { SavReader } from './gvas_parser/sav_reader.js';
    import { extractPlayerChoices, encodeChoiceIds, decodeChoiceIds } from './gvas_parser/choice_decoder.js';
    import { extractGameplayData } from './gvas_parser/gameplay.js';
    import { stats_to_hash_map } from './gvas_parser/permalink_map.js';
    import { robertPersonality, HERO_ENDING_THRESHOLD, ANTIHERO_ENDING_THRESHOLD } from './gvas_parser/personality.js';
    import { player_journey } from './stats_catalog.js';
    import { buildTrophies } from './trophy_logic.js';
    import { buildPlayerProfile, PROFILE_CHECK_GROUPS } from './player_profile.js';
    import { choice_node_catalog } from './choice_nodes.js';
    import { choice_catalog } from './choice_catalog.js';
    import { choice_global_stats } from './choice_global_stats.js';
    import { choice_scene_images } from './choice_scene_images.js';
    import { choice_node_scenes } from './choice_node_scenes.js';
    import { pt_game_texts } from './pt_game_texts.js';
    import { pt_ui_texts, pt_ui_patterns } from './pt_ui_texts.js';
    import { pt_trophy_texts } from './pt_trophy_texts.js';

    // Save flag -> episode, derived from the verified journey data instead of hardcoded guesses.
    const JOURNEY_FLAG_EPISODE = (() => {
        const map = {};
        for (const [episodeLabel, decisions] of Object.entries(player_journey)) {
            const episode = Number(String(episodeLabel).replace(/\D/g, '')) || 0;
            if (!episode) continue;
            for (const key of Object.keys(decisions)) {
                if (map[key] == null) map[key] = episode;
            }
        }
        return map;
    })();
    import { buildReplayForks, buildRouteArchive, catalogProgress } from './endgame.js';
import { ROUTE_TARGETS, buildEndingPlan, ROUTE_THRESHOLDS } from './ending_routes.js';

    const uploadZone     = document.getElementById('uploadZone');
    const fileInput      = document.getElementById('fileInput');
    const fileInfoSection= document.getElementById('fileInfoSection');
    const fileNameEl     = document.getElementById('fileName');
    const fileSizeEl     = document.getElementById('fileSize');
    const errorDisplay   = document.getElementById('errorDisplay');
    const errorMessage   = document.getElementById('errorMessage');
    const retryUploadBtn = document.getElementById('retryUploadBtn');
    const paperTitle     = document.getElementById('paperTitle');
    const srStatus       = document.getElementById('srStatus');
    const skipLink       = document.getElementById('skipLink');
    const varCount       = document.getElementById('varCount');
    const variablesTable = document.getElementById('variablesTable');
    const searchInput    = document.getElementById('searchInput');
    const ejectBtn       = document.getElementById('ejectBtn');
    const linkBtn        = document.getElementById('linkBtn');
    const permalinkPopup = document.getElementById('permalinkPopup');
    const permalinkClose = document.getElementById('permalinkClose');
    const permalinkUrl   = document.getElementById('permalinkUrl');
    const saveFinder     = document.getElementById('saveFinder');
    const saveFinderBody = document.getElementById('saveFinderBody');
    const saveFinderOs   = document.getElementById('saveFinderOs');
    const saveFinderTitle = document.getElementById('saveFinderTitle');
    const saveFinderDetected = document.getElementById('saveFinderDetected');
    const saveFinderPrivacy = document.getElementById('saveFinderPrivacy');
    const saveFinderKicker = document.getElementById('saveFinderKicker');
    const exportMenuBtn  = document.getElementById('exportMenuBtn');
    const exportMenu     = document.getElementById('exportMenu');
    const exportMenuWrap = document.getElementById('exportMenuWrap');
    const exportBtn      = document.getElementById('exportBtn');
    const exportMdBtn    = document.getElementById('exportMdBtn');
    const exportPngBtn   = document.getElementById('exportPngBtn');
    const printBtn       = document.getElementById('printBtn');
    const compareBtn     = document.getElementById('compareBtn');
    const compareInput   = document.getElementById('compareInput');
    const comparePanel   = document.getElementById('comparePanel');
    const choiceSearch   = document.getElementById('choiceSearch');
    const choiceSpeakerFilter = document.getElementById('choiceSpeakerFilter');
    const choiceSort     = document.getElementById('choiceSort');
    const onlyContext    = document.getElementById('onlyContext');
    const onlySpecificImage = document.getElementById('onlySpecificImage');
    const showQte        = document.getElementById('showQte');
    const plannerMode    = document.getElementById('plannerMode');
    const spoilerGuard   = document.getElementById('spoilerGuard');
    const choicesCount   = document.getElementById('choicesCount');
    const choicesList    = document.getElementById('choicesList');
    const choiceEpisodeFilters = document.getElementById('choiceEpisodeFilters');
    const showContext    = document.getElementById('showContext');
    const choicesContextSummary = document.getElementById('choicesContextSummary');
    const copyPermalinkBtn = document.getElementById('copyPermalinkBtn');
    const imageLightbox  = document.getElementById('imageLightbox');
    const lightboxImage  = document.getElementById('lightboxImage');
    const lightboxTitle  = document.getElementById('lightboxTitle');
    const lightboxEpisode = document.getElementById('lightboxEpisode');
    const lightboxClose  = document.getElementById('lightboxClose');
    const toast          = document.getElementById('toast');
    const dispatchTitle  = document.getElementById('dispatchTitle');
    const dispatchSubtitle = document.getElementById('dispatchSubtitle');
    const dispatchBadge  = document.getElementById('dispatchBadge');
    const hrMemoBtn      = document.getElementById('hrMemoBtn');
    const titleCycleBtn  = document.getElementById('titleCycleBtn');
    const langSelector   = document.getElementById('langSelector');
    const dispatchTicker = document.getElementById('dispatchTicker');
    const tickerText     = document.getElementById('tickerText');
    const statsFilterRow = document.getElementById('statsFilterRow');
    const clearStatsSearch = document.getElementById('clearStatsSearch');
    const sortNameIcon   = document.getElementById('sortNameIcon');
    const sortValueIcon  = document.getElementById('sortValueIcon');

    const profileVars = {
        'NV_RobertMentorCounter': 'pf-mentor-count',
    };

    let allStats = {};
    let allChoices = [];
    let allGameplay = null;
    let currentTrophyData = null;
    let trophyFilter = 'known';
    let selectedChoiceEpisode = 'all';
    let selectedEndingTarget = 'true-hero';
    let spoilerGuardEpisode = 'all';
    let uiLanguage = 'en';
    let plannerEntries = null;
    let currentHrVerdicts = [];
    let currentVerdictIndex = 0;
    let lastProfileSummary = null;
    let toastTimer = null;
    let compareSave = null;
    let lightboxReturnFocus = null;
    let profileStampIndex = 0;

    let milestoneEpisodeFilter = 'all';
    const milestoneCollapsedEpisodes = new Set();
    let currentJourneyItems = [];

    let statsQueryFilter = '';
    let statsTypeFilter = 'all';
    let statsSortKey = 'name';
    let statsSortDir = 1;

    const JOB_TITLE_VARIANTS = [
        'Save File Analyzer',
        'HR’s Least Favorite Spreadsheet',
        'Definitely Not Blackmail',
        'Personnel File: Redacted-ish',
        'Charlie Work With Capes',
    ];
    const JOB_TITLE_VARIANTS_PT = [
        'Analisador de Save',
        'A Planilha Menos Favorita do RH',
        'Definitivamente Não É Chantagem',
        'Ficha de Pessoal: Meio Redigida',
        'Trabalho de Charlie com Capas',
    ];
    const STAMPS_PT = {
        'Confidential': 'Confidencial',
        'Do Not Duplicate': 'Não Duplicar',
        'HR Review': 'Revisão do RH',
        'Subpoena Ready': 'Pronto para Intimação',
        'Redacted-ish': 'Meio Redigido',
    };
    let titleVariantIndex = 0;

    const BASE_TICKER_LINES = [
        'SDN WIRE: Coffee supplies at 3%; heroes still being dispatched anyway.',
        'SDN WIRE: HR reminds staff that “I was just following orders” is not a legal defense.',
        'SDN WIRE: Blonde Blazer’s cape has its own insurance policy. Mandy does not.',
        'SDN WIRE: Invisigal was seen near the vending machine. Nothing was stolen. Yet.',
        'SDN WIRE: The Z-Team would like to remind everyone that they were not consulted.',
        'SDN WIRE: Reminder — the “open door policy” does not apply to the broom closet.',
        'SDN WIRE: Local dispatcher claims “it’s not a hero complex if it’s accurate.”',
    ];
    const BASE_TICKER_LINES_PT = [
        'SDN WIRE: Café em 3%; os heróis continuam sendo despachados mesmo assim.',
        'SDN WIRE: RH lembra que “só estava seguindo ordens” não é defesa jurídica.',
        'SDN WIRE: A capa da Blonde Blazer tem seguro próprio. A Mandy não.',
        'SDN WIRE: Invisigal foi vista perto da máquina de lanches. Nada foi roubado. Ainda.',
        'SDN WIRE: O Z-Team gostaria de lembrar que não foi consultado.',
        'SDN WIRE: Lembrete — a “política de porta aberta” não vale para o armário de vassouras.',
        'SDN WIRE: Despachante local afirma que “não é complexo de herói se for verdade”',
    ];
    let tickerLines = [...BASE_TICKER_LINES];
    let tickerIndex = 0;
    let tickerTimer = null;
    let lastMemoIndex = -1;

    // Current thresholds after patch 1.0.16409 (19 Nov 2025):
    // Mentor 45 (was 40) and Sweet Exit 10 (was 5).
    // Verified across Polygon/Tpose/TheGamer/Reddit game-file threads and patch notes.
    const MENTOR_HERO_THRESHOLD = 45;
    const SWEET_EXIT_THRESHOLD = 10;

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
        for (const id of ['tab-career-milestones', 'tab-interpersonal', 'tab-profile-analysis', 'tab-trophy-case']) {
            const el = document.getElementById(id);
            if (el) el.innerHTML = '';
        }
        if (choicesList) choicesList.innerHTML = '';
        if (choicesCount) choicesCount.textContent = '0 choices';
        if (choicesContextSummary) choicesContextSummary.innerHTML = '';
        renderProfile({});
    }

    function announceStatus(message) {
        if (!srStatus) return;
        srStatus.textContent = '';
        setTimeout(() => { srStatus.textContent = message; }, 30);
    }

    function localizeMessage(message) {
        return uiLanguage === 'pt-BR' ? translateCoreText(message) : message;
    }

    function friendlyParseError(err) {
        const raw = err?.message || String(err || '');
        const pt = uiLanguage === 'pt-BR';
        if (/HeaderProperty|GVAS|Unknown property type|offset|Uint8|buffer|invalid|obfuscated/i.test(raw)) {
            return pt
                ? 'Não foi possível ler este arquivo como um save do Dispatch. Confira se é um SaveSlot0.sav–SaveSlot3.sav válido e sem corrupção. O RH não conseguiu abrir o dossiê.'
                : 'Could not read this file as a Dispatch save. Check that it is a valid, uncorrupted SaveSlot0.sav–SaveSlot3.sav file. HR could not open the dossier.';
        }
        return raw;
    }

    function updateSkipLink() {
        const hasResults = Boolean(fileInfoSection && !fileInfoSection.classList.contains('d-none'));
        const pt = uiLanguage === 'pt-BR';
        if (!skipLink) return;
        skipLink.href = hasResults ? '#paperTitle' : '#uploadZone';
        skipLink.textContent = hasResults
            ? (pt ? 'Pular para o resumo do save' : 'Skip to save summary')
            : (pt ? 'Pular para o carregamento do save' : 'Skip to save upload');
    }

    function showFatalError(message) {
        clearResultViews();
        uploadZone.classList.add('d-none');
        saveFinder?.classList.add('d-none');
        fileInfoSection.classList.remove('d-none');
        document.querySelector('.hr-paper')?.classList.add('has-fatal-error');
        errorDisplay.classList.remove('d-none');
        const localized = localizeMessage(message);
        errorMessage.textContent = localized;
        announceStatus(localized);
        errorDisplay.focus();
    }

    async function parseSaveFile(file) {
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
        const gameplay = extractGameplayData(properties);
        return { stats, choices, gameplay };
    }

    async function processFile(file) {
        if (!file) return;
        fileNameEl.textContent = file.name;
        fileSizeEl.textContent = formatFileSize(file.size);
        errorDisplay.classList.add('d-none');
        document.querySelector('.hr-paper')?.classList.remove('has-fatal-error');

        if (!file.name.toLowerCase().endsWith('.sav')) {
            showFatalError('Please choose a Dispatch .sav file (SaveSlot0.sav, SaveSlot1.sav, etc.). HR rejects everything else on principle.');
            return;
        }
        if (file.size > 50 * 1024 * 1024) {
            showFatalError('That file is too large to be a Dispatch save file.');
            return;
        }

        blinkLED(450);
        uploadZone.setAttribute('aria-busy', 'true');
        fileInfoSection.setAttribute('aria-busy', 'true');

        try {
            const { stats, choices, gameplay } = await parseSaveFile(file);
            compareSave = null;
            if (comparePanel) {
                comparePanel.classList.add('d-none');
                comparePanel.innerHTML = '';
            }
            uploadZone.classList.add('d-none');
            saveFinder?.classList.add('d-none');
            fileInfoSection.classList.remove('d-none');
            allStats = stats;
            allChoices = choices;
            allGameplay = gameplay;
            trophyFilter = 'known';
            renderProfile(stats);
            resetStatsView();
            renderJourney(stats);
            renderChoices(choices);
            renderProfileAnalysis(stats, choices);
            renderTrophies(stats, choices, gameplay);
            updateSkipLink();
            const loadedMsg = uiLanguage === 'pt-BR'
                ? `Save carregado: ${file.name}.`
                : `Save loaded: ${file.name}.`;
            const summaryTab = document.querySelector('.paper-tab[data-tab="profile-analysis"]');
            if (summaryTab) activateTab(summaryTab);
            announceStatus(loadedMsg);
            paperTitle?.focus({ preventScroll: true });
        } catch (err) {
            showFatalError(friendlyParseError(err));
        } finally {
            uploadZone.removeAttribute('aria-busy');
            fileInfoSection.removeAttribute('aria-busy');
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
                    el.className = 'field-value ' + (val >= MENTOR_HERO_THRESHOLD ? 'field-stat-good' : 'field-stat-warn');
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
            sweetExitEl.className = 'field-value' + (val == null ? '' : val >= SWEET_EXIT_THRESHOLD ? ' field-stat-good' : ' field-stat-warn');
            sweetExitEl.title = uiLanguage === 'pt-BR'
                ? 'Sweet Exit: química com a Visi; 10+ libera a cena do vestiário no Ep. 7 (Cond_Sweet_Exit_Available)'
                : 'Sweet Exit: chemistry with Invisigal; 10+ unlocks the Episode 7 locker-room scene (Cond_Sweet_Exit_Available)';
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
            const hearts = document.createElement('span');
            hearts.className = 'rel-hearts';
            hearts.setAttribute('aria-hidden', 'true');
            hearts.textContent = status === 'Under HR Review' ? '💖💖' : status === 'None' ? '♡' : (status === 'Unknown' || status === '—') ? '' : '💖';
            relEl.appendChild(hearts);
            imgs.forEach(img => relEl.appendChild(img));
            relEl.appendChild(document.createTextNode(status));
        }

        renderProfileOverview(stats);
    }

    const PROFILE_STAMPS = ['Confidential', 'Do Not Duplicate', 'HR Review', 'Subpoena Ready', 'Redacted-ish'];

    function truncateText(value, max = 28) {
        const text = cleanChoiceText(value || '');
        return text.length > max ? text.slice(0, max - 1).trimEnd() + '…' : text;
    }

    function profileDossierNumber(stats) {
        const keys = Object.keys(stats);
        if (!keys.length) return '—';
        let hash = 5381;
        const source = keys.sort().map(key => `${key}:${stats[key]}`).join('|');
        for (let i = 0; i < source.length; i++) hash = ((hash * 33) ^ source.charCodeAt(i)) >>> 0;
        return `SDN-${String(hash % 100000).padStart(5, '0')}`;
    }

    function renderProfileOverview(stats) {
        const pt = uiLanguage === 'pt-BR';
        const setText = (id, text) => {
            const el = document.getElementById(id);
            if (el) el.textContent = text;
        };
        const setWidth = (id, pct) => {
            const el = document.getElementById(id);
            if (el) el.style.width = `${Math.max(0, Math.min(100, Math.round(pct)))}%`;
        };
        const personality = robertPersonality(stats);
        const { hero, antihero: anti, total, heroShare } = personality;
        const alignmentLabel = personality.label;
        const mentor = numberOrNull(stats['NV_RobertMentorCounter']);
        const sweet = numberOrNull(stats['NV_SweetExitCounter']);
        const relationship = relationshipStatus(stats) ?? 'Unknown';
        const runComplete = numberOrNull(stats['BV_Robert Killed Shroud']) != null;
        const hasVisiOverride = numberOrNull(stats['BV_Visi_Good_Override']) === 1 || numberOrNull(stats['BV_Visi_Bad_Override']) === 1;
        const visiGood = runComplete || hasVisiOverride ? visiGoodFinal(stats) : null;
        const visiLabel = visiGood == null ? 'Unknown' : visiGood ? 'Hero path' : 'Villain path';
        const narrativeChoices = allChoices.filter(choice => choice.text == null || !CHOICE_PLACEHOLDERS.has(choice.text));
        const rarest = getRarestChoices(allChoices)[0];

        setText('pfDossierNo', profileDossierNumber(stats));

        const stampBtn = document.getElementById('paperStampBtn');
        if (stampBtn) {
            const stamp = PROFILE_STAMPS[profileStampIndex % PROFILE_STAMPS.length];
            stampBtn.textContent = pt ? (STAMPS_PT[stamp] || stamp) : stamp;
        }

        const flags = [];
        if (relationship === 'Under HR Review') flags.push(pt ? 'REVISÃO DO RH ABERTA' : 'OPEN HR REVIEW');
        if (stats["BV_She's gone"] === 1) flags.push(pt ? 'INVISIGAL DESLIGADA' : 'INVISIGAL TERMINATED');
        if (stats['BV_Robert Killed Shroud'] === 1) flags.push(pt ? 'USO DE FORÇA' : 'USE OF FORCE');
        if (stats['BV_Told Team Robert'] === 0) flags.push(pt ? 'IDENTIDADE REVELADA' : 'IDENTITY REVEALED');
        if (compareSave) flags.push(pt ? 'COMPARAÇÃO CARREGADA' : 'COMPARE LOADED');
        setText('pfCaseFlags', Object.keys(stats).length
            ? (flags.length
                ? (pt ? `${flags.length} ABERTOS · REVISÃO PENDENTE` : `${flags.length} OPEN · REVIEW PENDING`)
                : (pt ? 'NENHUM ABERTO · REVISÃO PENDENTE' : 'NONE OPEN · REVIEW PENDING'))
            : '—');

        const chipsEl = document.getElementById('profileQuickChips');
        if (chipsEl) {
            if (!Object.keys(stats).length) {
                chipsEl.innerHTML = '';
            } else {
                const chips = [];
                if (visiGood != null) {
                    chips.push({ tab: 'profile-analysis', label: pt ? `Visi: ${visiGood ? 'Caminho de herói' : 'Caminho de vilã'}` : `Visi: ${visiGood ? 'Hero path' : 'Villain path'}` });
                }
                if (rarest) {
                    const rarestText = pt ? (pt_game_texts[cleanChoiceText(rarest.text)] || rarest.text) : rarest.text;
                    chips.push({ tab: 'dialogue-choices', sort: 'rarest', label: `${pt ? '☠ Mais rara' : '☠ Rarest'}: ${truncateText(rarestText)} (${rarest.globalStats.percent}%)` });
                }
                chips.push({ tab: 'dialogue-choices', label: pt ? `💬 ${narrativeChoices.length} escolhas` : `💬 ${narrativeChoices.length} choices` });
                chipsEl.innerHTML = chips.map(chip =>
                    `<button type="button" class="profile-chip" data-jump-tab="${chip.tab}"${chip.sort ? ` data-jump-sort="${chip.sort}"` : ''}${chip.title ? ` title="${escapeHtml(chip.title)}"` : ''}>${escapeHtml(chip.label)}</button>`
                ).join('');
            }
        }

        // Stat tiles and narrative notes
        if (mentor != null) {
            setWidth('pfMentorBar', (mentor / 60) * 100);
            const gap = MENTOR_HERO_THRESHOLD - mentor;
            setText('pf-mentor-note', pt
                ? (gap <= 0 ? `Meta ${MENTOR_HERO_THRESHOLD} · atingida${gap < 0 ? ` (+${Math.abs(gap)})` : ''}` : `Meta ${MENTOR_HERO_THRESHOLD} · ${gap} a menos`)
                : (gap <= 0 ? `Threshold ${MENTOR_HERO_THRESHOLD} · met${gap < 0 ? ` (+${Math.abs(gap)})` : ''}` : `Threshold ${MENTOR_HERO_THRESHOLD} · ${gap} short`));
        } else {
            setWidth('pfMentorBar', 0);
            setText('pf-mentor-note', pt ? `Meta: ${MENTOR_HERO_THRESHOLD}` : `Threshold: ${MENTOR_HERO_THRESHOLD}`);
        }
        if (sweet != null) {
            setWidth('pfSweetBar', (sweet / 15) * 100);
            setText('pf-sweet-note', pt
                ? (sweet >= SWEET_EXIT_THRESHOLD ? `Meta ${SWEET_EXIT_THRESHOLD} · atingida` : `Meta ${SWEET_EXIT_THRESHOLD} · ${SWEET_EXIT_THRESHOLD - sweet} a menos`)
                : (sweet >= SWEET_EXIT_THRESHOLD ? `Threshold ${SWEET_EXIT_THRESHOLD} · met` : `Threshold ${SWEET_EXIT_THRESHOLD} · ${SWEET_EXIT_THRESHOLD - sweet} short`));
        } else {
            setWidth('pfSweetBar', 0);
            setText('pf-sweet-note', pt ? `Meta: ${SWEET_EXIT_THRESHOLD}` : `Threshold: ${SWEET_EXIT_THRESHOLD}`);
        }
        const heroAntiEl = document.getElementById('pf-hero-antihero');
        if (heroAntiEl) {
            heroAntiEl.title = pt
                ? `Metas de final: Herói >= ${HERO_ENDING_THRESHOLD}, Anti-herói >= ${ANTIHERO_ENDING_THRESHOLD}`
                : `Ending gates: Hero >= ${HERO_ENDING_THRESHOLD}, Antihero >= ${ANTIHERO_ENDING_THRESHOLD}`;
        }
        if (heroShare != null) {
            setWidth('pfHeroBar', heroShare);
            setWidth('pfAntiBar', 100 - heroShare);
            const heroText = hero == null ? '—' : `${hero}/${HERO_ENDING_THRESHOLD} ${pt ? (personality.heroMet ? 'atingido' : 'a menos') : (personality.heroMet ? 'met' : 'short')}`;
            const antiText = anti == null ? '—' : `${anti}/${ANTIHERO_ENDING_THRESHOLD} ${pt ? (personality.antiheroMet ? 'atingido' : 'a menos') : (personality.antiheroMet ? 'met' : 'short')}`;
            setText('pf-alignment-note', pt
                ? `Herói ${heroText} · Anti-herói ${antiText} · ${heroShare}% de Herói`
                : `Hero ${heroText} · Antihero ${antiText} · ${heroShare}% Hero share`);
        } else {
            setWidth('pfHeroBar', 0);
            setWidth('pfAntiBar', 0);
            setText('pf-alignment-note', personality.description);
        }

        const cutSonar = numberOrNull(stats['BV_Cut Sonar']);
        const invisigalGone = stats["BV_She's gone"] === 1;
        setText('pf-termination-note', cutSonar == null && stats["BV_She's gone"] == null
            ? '—'
            : (pt
                ? `Atualização de equipe registrada${invisigalGone ? ' · Invisigal incluída' : ''}. O organograma foi notificado.`
                : `Staffing update filed${invisigalGone ? ' · Invisigal included' : ''}. The org chart has been notified.`));
        const waterboy = numberOrNull(stats['BV_Chose Waterboy']);
        setText('pf-hire-note', waterboy == null
            ? '—'
            : (pt
                ? (waterboy ? 'Waterboy contratado. O bebedouro finalmente tem mascote.' : 'Phenomaman contratado. A proporção ego-herói está em auditoria.')
                : (waterboy ? 'Waterboy hired. The water cooler finally has a mascot.' : 'Phenomaman hired. The ego-to-hero ratio is under audit.')));

        const choseInvisigal = numberOrNull(stats['BV_Chose Invisigal']);
        const kissedBlazer = numberOrNull(stats['BV_104 Kissed Blazer']) === 1;
        const backedOutBlazer = numberOrNull(stats['BV_BackedOutBlazer']) === 1;
        let mandyNote = pt
            ? 'Você escolheu a Mandy — o RH chama de “networking”; a capa chama de “acompanhante.”'
            : 'You picked Mandy — HR calls it “networking”; the cape calls it “a plus-one.”';
        if (choseInvisigal === 0 && kissedBlazer && !backedOutBlazer) {
            mandyNote = pt
                ? 'Você escolheu a Mandy em vez da Visi e beijou ela — o RH chama de “networking”; sua avaliação chama de “padrão”.'
                : 'You chose Mandy over Visi and kissed her — HR calls it “networking”; your review calls it “a pattern.”';
        } else if (choseInvisigal === 0 && !backedOutBlazer) {
            mandyNote = pt
                ? 'Você escolheu a Mandy em vez da Visi e não recuou — o RH chama de “networking”; a Mandy chama de “finalmente.”'
                : 'You chose Mandy over Visi and didn’t back out — HR calls it “networking”; Mandy calls it “finally.”';
        } else if (kissedBlazer && backedOutBlazer) {
            mandyNote = pt
                ? 'Você beijou a Mandy e pisou no freio — o RH chama isso de “sinais misturados com documentação excelente.”'
                : 'You kissed Mandy, then pumped the brakes — HR calls that “mixed signals with excellent documentation.”';
        }
        const relNotes = pt ? {
            'Blonde Blazer (Mandy)': mandyNote,
            'Invisigal (Courtney)': 'Rota Invisigal: olhares roubados, planos arriscados e uma quantidade alarmante de trabalho em equipe.',
            'Under HR Review': 'Mandy + Invisigal: dois corações, duas fichas, zero limites aprovados.',
            'None': 'Nenhuma rota ativa. O trabalho continua sendo o único vínculo aprovado.',
            'Unknown': 'Sem dados de relacionamento.',
        } : {
            'Blonde Blazer (Mandy)': mandyNote,
            'Invisigal (Courtney)': 'Invisigal route: stolen glances, risky plans, and an alarming amount of teamwork.',
            'Under HR Review': 'Mandy + Invisigal: two hearts, two case files, zero approved boundaries.',
            'None': 'No active route. The job remains the only approved attachment.',
            'Unknown': 'No relationship data.',
        };
        setText('pf-relationship-note', relNotes[relationship] ?? relNotes.Unknown);

        const idAlias = document.getElementById('pfIdAlias');
        if (idAlias) idAlias.textContent = 'Mecha Man (Robert)';
        const clearance = personality.key === 'true-hero' ? (pt ? 'Quase-herói' : 'Hero-adjacent') : personality.key === 'antihero' ? (pt ? 'Sob supervisão' : 'Supervised') : personality.key === 'everyman' ? (pt ? 'Em experiência' : 'Probationary') : 'Pending';
        setText('pfIdClearance', pt ? `Liberação: ${clearance}` : `Clearance: ${clearance}`);
        const endingPt = { 'True Hero': 'Herói de verdade', Antihero: 'Anti-herói', Everyman: 'Homem comum' }[alignmentLabel] || alignmentLabel;
        setText('pfIdAlignment', pt ? `Final: ${endingPt}` : `Ending: ${alignmentLabel}`);
        const idCard = document.getElementById('profileIdCard');
        if (idCard) {
            idCard.classList.remove('is-flipped');
            idCard.setAttribute('aria-pressed', 'false');
        }
    }

    function cycleProfileStamp() {
        profileStampIndex = (profileStampIndex + 1) % PROFILE_STAMPS.length;
        const stampBtn = document.getElementById('paperStampBtn');
        if (stampBtn) {
            const stamp = PROFILE_STAMPS[profileStampIndex];
            const localized = uiLanguage === 'pt-BR' ? (STAMPS_PT[stamp] || stamp) : stamp;
            stampBtn.textContent = localized;
            stampBtn.classList.remove('is-stamped');
            void stampBtn.offsetWidth;
            stampBtn.classList.add('is-stamped');
            if (uiLanguage === 'pt-BR') {
                showToast(`Arquivo carimbado: ${localized}. Juridicamente vinculante, mais ou menos.`, 1800);
                return;
            }
        }
        showToast(`File stamped: ${PROFILE_STAMPS[profileStampIndex]}. Legally binding-ish.`, 1800);
    }

    function jumpToProfileTab(tabName, sortMode, openPlanner = false, episode = null) {
        const tab = document.querySelector(`.paper-tab[data-tab="${tabName}"]`);
        if (tab && typeof activateTab === 'function') {
            activateTab(tab);
            tab.focus({ preventScroll: true });
        }
        if (sortMode && choiceSort) {
            choiceSort.value = sortMode;
            renderChoicesList();
        }
        if (openPlanner && plannerMode) {
            plannerMode.checked = true;
            selectedChoiceEpisode = Number.isFinite(episode) && episode > 0 ? episode : 'all';
            if (choiceSearch) choiceSearch.value = '';
            if (choiceSpeakerFilter) choiceSpeakerFilter.value = 'all';
            syncChoiceModeButtons();
            renderChoiceSpeakerFilter();
            renderChoiceEpisodeFilters();
            renderChoicesContextSummary();
            renderChoicesList();
        }
        const target = openPlanner
            ? document.getElementById('tab-dialogue-choices')
            : document.querySelector('.paper-records');
        if (target) {
            const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
            target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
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

    function visiGoodFinal(stats) {
        const mentor = numberOrNull(stats['NV_RobertMentorCounter']);
        const goodOverride = numberOrNull(stats['BV_Visi_Good_Override']) === 1;
        const badOverride = numberOrNull(stats['BV_Visi_Bad_Override']) === 1;
        if (mentor == null && !goodOverride && !badOverride) return null;
        const calculation = mentor != null ? mentor >= MENTOR_HERO_THRESHOLD : false;
        return (calculation || goodOverride) && !badOverride;
    }

    function romanceRouteDetails(stats) {
        const hasRomanceData = [
            'BV_Chose Invisigal', 'BV_104 Kissed Blazer', 'BV_BackedOutBlazer',
            'NV_SweetExitCounter', 'BV_Leaned In',
        ].some(key => key in stats);
        if (!hasRomanceData) {
            return { status: null, blazerRoute: false, visiRoute: false, sweet: null, leanedIn: false, visiGood: null };
        }

        const choseInvisigal = numberOrNull(stats['BV_Chose Invisigal']);
        const kissedMandy = numberOrNull(stats['BV_104 Kissed Blazer']);
        const backedOut = numberOrNull(stats['BV_BackedOutBlazer']);
        const leanedIn = numberOrNull(stats['BV_Leaned In']) === 1;
        const visiGood = visiGoodFinal(stats);
        const sweet = numberOrNull(stats['NV_SweetExitCounter']);

        const datedMandyNotBackedOut = choseInvisigal === 0 && backedOut === 0;
        const blazerRoute = kissedMandy === 1 || datedMandyNotBackedOut;
        const visiRoute = leanedIn && visiGood === true;

        let status = 'None';
        if (blazerRoute && visiRoute) status = 'Under HR Review';
        else if (visiRoute) status = 'Invisigal (Courtney)';
        else if (blazerRoute) status = 'Blonde Blazer (Mandy)';

        return { status, blazerRoute, visiRoute, sweet, leanedIn, visiGood };
    }

    function relationshipStatus(stats) {
        return romanceRouteDetails(stats).status;
    }

    const STAT_FILTERS = [
        { id: 'all', label: 'All' },
        { id: 'flags', label: 'Flags' },
        { id: 'numbers', label: 'Numbers' },
        { id: 'positive', label: 'Non-zero' },
    ];

    function renderStatsFilterChips() {
        if (!statsFilterRow) return;
        const pt = uiLanguage === 'pt-BR';
        const labels = pt
            ? { all: 'Todos', flags: 'Flags', numbers: 'Números', positive: 'Não-zero' }
            : { all: 'All', flags: 'Flags', numbers: 'Numbers', positive: 'Non-zero' };
        statsFilterRow.innerHTML = STAT_FILTERS.map(filter => {
            const active = statsTypeFilter === filter.id;
            return `<button type="button" class="choice-episode-btn${active ? ' active' : ''}" data-stat-filter="${filter.id}" aria-pressed="${active}">${escapeHtml(labels[filter.id] ?? filter.label)}</button>`;
        }).join('');
    }

    function renderStats() {
        const pt = uiLanguage === 'pt-BR';
        const L = (en, ptText) => pt ? ptText : en;
        const lower = statsQueryFilter.trim().toLowerCase();
        const entries = Object.entries(allStats).filter(([name, value]) => {
            if (lower && !name.toLowerCase().includes(lower) && !sanitizeName(name).toLowerCase().includes(lower)) return false;
            if (statsTypeFilter === 'flags' && !name.startsWith('BV_')) return false;
            if (statsTypeFilter === 'numbers' && !name.startsWith('NV_')) return false;
            if (statsTypeFilter === 'positive' && !(Number(value) > 0)) return false;
            return true;
        });

        entries.sort((a, b) => {
            if (statsSortKey === 'value') {
                const diff = Number(a[1]) - Number(b[1]);
                return (diff || sanitizeName(a[0]).localeCompare(sanitizeName(b[0]))) * statsSortDir;
            }
            return sanitizeName(a[0]).localeCompare(sanitizeName(b[0])) * statsSortDir;
        });

        varCount.textContent = entries.length;
        if (sortNameIcon) sortNameIcon.textContent = statsSortKey === 'name' ? (statsSortDir === 1 ? '↑' : '↓') : '';
        if (sortValueIcon) sortValueIcon.textContent = statsSortKey === 'value' ? (statsSortDir === 1 ? '↑' : '↓') : '';
        const setAriaSort = (key) => {
            const th = document.querySelector(`.stats-sort-btn[data-sort="${key}"]`)?.closest('th');
            if (!th) return;
            th.setAttribute('aria-sort', statsSortKey === key ? (statsSortDir === 1 ? 'ascending' : 'descending') : 'none');
        };
        setAriaSort('name');
        setAriaSort('value');

        if (!entries.length) {
            variablesTable.innerHTML = `<tr><td colspan="3" class="stats-empty">${L('No records match. Try a less creative filter.', 'Nenhum registro corresponde. Tente um filtro menos criativo.')}</td></tr>`;
            return;
        }

        variablesTable.innerHTML = entries
            .map(([name, value]) => {
                const isFlag = name.startsWith('BV_');
                const pretty = sanitizeName(name);
                return `<tr class="stat-row" data-stat="${escapeHtml(name)}" data-value="${escapeHtml(String(value))}">
                    <td><span class="stat-type-badge ${isFlag ? 'is-flag' : 'is-num'}">${isFlag ? 'FLAG' : L('NUM', 'NÚM')}</span>${escapeHtml(pretty)}</td>
                    <td>${escapeHtml(String(value))}</td>
                    <td class="stat-copy-cell"><button type="button" class="stat-copy-btn" aria-label="${escapeHtml(L(`Copy ${pretty}`, `Copiar ${pretty}`))}" title="${escapeHtml(L('Copy', 'Copiar'))}">⧉</button></td>
                </tr>`;
            })
            .join('');
    }

    function resetStatsView() {
        statsQueryFilter = '';
        statsTypeFilter = 'all';
        statsSortKey = 'name';
        statsSortDir = 1;
        if (searchInput) searchInput.value = '';
        renderStatsFilterChips();
        renderStats();
    }

    let statsFilterTimer;
    searchInput.addEventListener('input', () => {
        clearTimeout(statsFilterTimer);
        statsFilterTimer = setTimeout(() => {
            statsQueryFilter = searchInput.value;
            renderStats();
        }, 80);
    });

    statsFilterRow?.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-stat-filter]');
        if (!btn) return;
        statsTypeFilter = btn.dataset.statFilter;
        renderStatsFilterChips();
        renderStats();
    });

    clearStatsSearch?.addEventListener('click', () => {
        statsQueryFilter = '';
        if (searchInput) searchInput.value = '';
        renderStats();
    });

    document.querySelectorAll('.stats-sort-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const key = btn.dataset.sort;
            if (statsSortKey === key) statsSortDir *= -1;
            else {
                statsSortKey = key;
                statsSortDir = key === 'name' ? 1 : -1;
            }
            renderStats();
        });
    });

    async function copyStatRow(row) {
        const ok = await copyText(`${row.dataset.stat} = ${row.dataset.value}`);
        showToast(ok ? `Copied “${sanitizeName(row.dataset.stat)}”. HR will neither confirm nor deny.` : 'Clipboard blocked. Copy it manually, like it is 2009.');
    }

    variablesTable?.addEventListener('click', (e) => {
        const row = e.target.closest('.stat-row');
        if (row) copyStatRow(row);
    });

    function resolveJourneyItems(stats) {
        function resolveCON(conKey) {
            if (conKey === 'CON_VisiHero') {
                const visiGood = visiGoodFinal(stats);
                return visiGood == null ? null : (visiGood ? 1 : 0);
            }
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

        function resolveOutcome(outcome) {
            if (!outcome) return null;
            if (outcome.stat) {
                const sv = outcome.stat.startsWith('CON_')
                    ? resolveCON(outcome.stat)
                    : stats[outcome.stat];
                if (sv == null) return null;
                return outcome.values?.[sv] ?? null;
            }
            return outcome;
        }

        const items = [];
        for (const [episode, decisions] of Object.entries(player_journey)) {
            for (const [statKey, outcomes] of Object.entries(decisions)) {
                let resolved = null;
                if (statKey.startsWith('CON_')) {
                    if (episode === 'Episode 8' && stats['BV_Save ZTeamer'] == null) continue;
                    if (statKey === 'CON_VisiHero') {
                        const visiGood = visiGoodFinal(stats);
                        if (visiGood == null) continue;
                        resolved = outcomes[visiGood ? 1 : 0] ?? null;
                    } else if (outcomes.type === 'relationship') {
                        const status = relationshipStatus(stats);
                        if (!status) continue;
                        resolved = outcomes[status] ?? null;
                    } else {
                        const secondaryVal = stats[outcomes.stat];
                        if (secondaryVal == null) continue;
                        resolved = outcomes[secondaryVal >= outcomes.threshold ? 1 : 0] ?? null;
                    }
                } else {
                    const val = stats[statKey];
                    if (val == null) continue;
                    resolved = resolveOutcome(outcomes[val]);
                }
                const resolvedList = Array.isArray(resolved) ? resolved : [resolved];
                for (const item of resolvedList) {
                    if (!item?.title) continue;
                    items.push({
                        episode,
                        statKey,
                        title: item.title,
                        category: item.category,
                        image: item.image ?? '',
                    });
                }
            }
        }
        return items;
    }

    const EPISODE_QUIPS = {
        'Episode 1': 'The goon has filed a complaint.',
        'Episode 2': 'Royd’s fist bump remains legally binding.',
        'Episode 3': 'Statistically, this episode never happened.',
        'Episode 4': 'Dinner was a business expense, allegedly.',
        'Episode 5': 'Secrets revealed. Snacks provided.',
        'Episode 6': 'The shift nobody remembers, including the cameras.',
        'Episode 7': 'Someone get the mop and the lawyer.',
        'Episode 8': 'The finale, plus enough red tape to gift-wrap the city.',
    };

    function episodeNumber(label) {
        return Number(String(label).replace(/\D/g, '')) || 0;
    }

    function milestoneItemMarkup(item, episode) {
        const file = item.image ? item.image.split('/').pop() : '';
        const imgSrc = file ? `assets/img/choices/${escapeHtml(file)}` : '';
        const img = file ? `<img class="journey-item-img" src="${imgSrc}" alt="" loading="lazy" decoding="async">` : '';
        if (!imgSrc) {
            return `<li class="journey-item"><span class="journey-item-text">${escapeHtml(item.title)}</span></li>`;
        }
        return `<li class="journey-item journey-item--clickable" data-image="${imgSrc}" data-title="${escapeHtml(item.title)}" data-episode="${escapeHtml(episode)}"><button type="button" class="journey-item-btn">${img}<span class="journey-item-text">${escapeHtml(item.title)}</span></button></li>`;
    }

    function renderJourney(stats) {
        currentJourneyItems = resolveJourneyItems(stats);
        milestoneCollapsedEpisodes.clear();
        const careerEpisodes = [...new Set(currentJourneyItems.filter(item => item.category === 'career').map(item => item.episode))]
            .sort((a, b) => episodeNumber(a) - episodeNumber(b));
        careerEpisodes.slice(0, -1).forEach(episode => milestoneCollapsedEpisodes.add(episode));
        if (milestoneEpisodeFilter !== 'all' && !currentJourneyItems.some(item => item.episode === milestoneEpisodeFilter)) {
            milestoneEpisodeFilter = 'all';
        }
        renderCareerTab();
        renderInterpersonalTab();
    }

    function renderCareerTab() {
        const el = document.getElementById('tab-career-milestones');
        if (!el) return;
        const pt = uiLanguage === 'pt-BR';
        const L = (en, ptText) => pt ? ptText : en;
        const allItems = currentJourneyItems;
        const items = allItems.filter(item => item.category === 'career');
        const careerCount = items.length;
        const romanticCount = allItems.filter(item => item.category === 'romantic').length;
        const episodes = [...new Set(items.map(item => item.episode))]
            .sort((a, b) => episodeNumber(a) - episodeNumber(b));

        let html = '<div class="journey-wrap">';
        html += `<div class="journey-toolbar">
            <div class="journey-summary">
                <span class="journey-summary-pill">${escapeHtml(L(`${careerCount} career`, `${careerCount} carreira`))}</span>
                ${romanticCount ? `<button type="button" class="journey-summary-pill journey-summary-link" data-jump-tab="interpersonal">${escapeHtml(L(`♥ ${romanticCount} romantic → Interpersonal`, `♥ ${romanticCount} românticos → Interpessoal`))}</button>` : ''}
                <span class="journey-summary-quip">${escapeHtml(items.length ? L('Records pulled. HR has opinions.', 'Registros puxados. O RH tem opiniões.') : L('No career milestones found. The archive is oddly tidy.', 'Nenhum marco de carreira encontrado. O arquivo está estranhamente organizado.'))}</span>
            </div>
            <div class="journey-filter-row" role="group" aria-label="${escapeHtml(L('Filter milestones by episode', 'Filtrar marcos por episódio'))}">
                <button type="button" class="choice-episode-btn${milestoneEpisodeFilter === 'all' ? ' active' : ''}" data-milestone-episode="all" aria-pressed="${milestoneEpisodeFilter === 'all'}">${escapeHtml(L('All', 'Todos'))}</button>
                ${episodes.map(episode => {
                    const active = milestoneEpisodeFilter === episode;
                    return `<button type="button" class="choice-episode-btn${active ? ' active' : ''}" data-milestone-episode="${escapeHtml(episode)}" aria-pressed="${active}">EP ${episodeNumber(episode)}</button>`;
                }).join('')}
            </div>
        </div>`;

        if (!items.length) {
            return void (el.innerHTML = html + `<div class="journey-empty">${escapeHtml(L('No career records on file. Someone filed them under “later.”', 'Nenhum registro de carreira no arquivo. Alguém arquivou tudo em “depois”.'))}</div></div>`);
        }

        const filtered = items.filter(item => milestoneEpisodeFilter === 'all' || item.episode === milestoneEpisodeFilter);
        if (!filtered.length) {
            return void (el.innerHTML = html + `<div class="journey-empty">${escapeHtml(L('Nothing for that filter. The archivist is stalling.', 'Nada para esse filtro. O arquivista está enrolando.'))}</div></div>`);
        }

        for (const episode of episodes) {
            const episodeItems = filtered.filter(item => item.episode === episode);
            if (!episodeItems.length) continue;
            const collapsed = milestoneCollapsedEpisodes.has(episode);
            const quipRaw = EPISODE_QUIPS[episode] ?? '';
            const quip = pt ? translateCoreText(quipRaw) : quipRaw;
            html += `<div class="journey-episode-block">
                <button type="button" class="journey-episode-toggle" data-toggle-episode="${escapeHtml(episode)}" aria-expanded="${!collapsed}">
                    <span class="journey-episode-title">${escapeHtml(episode)} <span class="journey-episode-count">(${episodeItems.length})</span></span>
                    <span class="journey-toggle-icon">${collapsed ? '▸' : '▾'}</span>
                </button>
                ${quip ? `<span class="journey-episode-quip">${escapeHtml(quip)}</span>` : ''}
            </div>
            <ul class="journey-list"${collapsed ? ' hidden' : ''}>${episodeItems.map(item => milestoneItemMarkup(item, episode)).join('')}</ul>`;
        }

        html += '</div>';
        el.innerHTML = html;
    }

    function renderInterpersonalTab() {
        const el = document.getElementById('tab-interpersonal');
        if (!el) return;
        const pt = uiLanguage === 'pt-BR';
        const L = (en, ptText) => pt ? ptText : en;
        const route = romanceRouteDetails(allStats);
        const status = route.status;
        const quips = {
            'Blonde Blazer (Mandy)': L('Current route: Mandy. Dinner, cape jokes, and a questionable amount of eye contact.', 'Rota atual: Mandy. Jantar, piadas de capa e uma quantidade questionável de contato visual.'),
            'Invisigal (Courtney)': L('Current route: Invisigal (Courtney). The proximity log has its own tab now.', 'Rota atual: Invisigal (Courtney). O registro de proximidade tem aba própria agora.'),
            'Under HR Review': L('Both routes active. HR has opened a second folder and a quiet room.', 'As duas rotas ativas. O RH abriu uma segunda pasta e uma sala silenciosa.'),
            'None': L('No route detected. HR suggests interests outside the building.', 'Nenhuma rota detectada. O RH sugere interesses fora do prédio.'),
        };
        const portraitWrap = (src, alt, active) => `<span class="romance-portrait-wrap"><img class="romance-portrait${active ? '' : ' romance-portrait--muted'}" src="${src}" alt="${alt}"><span class="romance-heart${active ? '' : ' romance-heart--muted'}" aria-hidden="true">${active ? '💖' : '♡'}</span></span>`;
        let portraits = '';
        if (status === 'Blonde Blazer (Mandy)' || status === 'Under HR Review') {
            portraits += portraitWrap('assets/img/bb.webp', 'Blonde Blazer', true);
        }
        if (status === 'Invisigal (Courtney)' || status === 'Under HR Review') {
            portraits += portraitWrap('assets/img/visi.webp', 'Invisigal', true);
        }
        if (!portraits) portraits = portraitWrap('assets/img/rob.webp', 'Robert', false);

        const hintText = L('Click an exhibit to enlarge the evidence. HR calls it “dating”; we call it “documentation.”', 'Clique em um item para ampliar a evidência. O RH chama de “namoro”; nós chamamos de “documentação”.');
        let html = `<div class="journey-wrap" title="${escapeHtml(hintText)}">`;
        html += `<div class="romance-banner">
            <div class="romance-portraits">${portraits}</div>
            <div class="romance-banner-copy">
                <h3 class="analysis-kicker">${escapeHtml(L('Active romance route', 'Rota romântica ativa'))}</h3>
                <div class="romance-status">${escapeHtml(status ?? L('Unknown', 'Desconhecido'))}</div>
                <p class="romance-quip">${escapeHtml(status ? (quips[status] ?? L('HR is taking notes.', 'O RH está tomando notas.')) : L('No romance flags in this save. Either you’re mysterious or the file is shy.', 'Nenhuma flag de romance neste save. Ou você é misterioso ou o arquivo é tímido.'))}</p>
            </div>
        </div>
        <div class="romance-diagnostic">
            <div class="romance-metric" title="${escapeHtml(L('Sweet Exit is the chemistry counter with Invisigal; 10+ unlocks the Episode 7 locker-room scene.', 'Sweet Exit é a química com a Visi; 10+ libera a cena do vestiário no Ep. 7.'))}"><span>${escapeHtml(L('Sweet Exit', 'Química com a Visi (Sweet Exit)'))}</span><strong>${route.sweet ?? '—'} / ${SWEET_EXIT_THRESHOLD}</strong></div>
            <div class="romance-metric"><span>${escapeHtml(L('Leaned In', 'Retribuiu o beijo (Visi)'))}</span><strong>${route.leanedIn ? L('YES', 'SIM') : L('NO', 'NÃO')}</strong></div>
        </div>`;

        const romanticItems = currentJourneyItems.filter(item => item.category === 'romantic');
        if (!romanticItems.length) {
            html += `<div class="journey-empty">${escapeHtml(L('No romantic milestones found. Refreshingly drama-free.', 'Nenhum marco romântico encontrado. Livre de drama, refrescante.'))}</div></div>`;
            el.innerHTML = html;
            return;
        }

        const episodes = [...new Set(romanticItems.map(item => item.episode))]
            .sort((a, b) => episodeNumber(a) - episodeNumber(b));
        for (const [index, episode] of episodes.entries()) {
            const episodeItems = romanticItems.filter(item => item.episode === episode);
            const open = index === episodes.length - 1;
            html += `<details class="romance-episode"${open ? ' open' : ''}><summary class="journey-episode-title">${escapeHtml(episode)} <span class="journey-episode-count">(${episodeItems.length})</span></summary><ul class="journey-list">${episodeItems.map(item => milestoneItemMarkup(item, episode)).join('')}</ul></details>`;
        }
        html += '</div>';
        el.innerHTML = html;
    }

    document.getElementById('tab-career-milestones')?.addEventListener('click', (e) => {
        const filterBtn = e.target.closest('button[data-milestone-episode]');
        if (filterBtn) {
            milestoneEpisodeFilter = filterBtn.dataset.milestoneEpisode;
            renderCareerTab();
            return;
        }
        const toggleBtn = e.target.closest('button[data-toggle-episode]');
        if (toggleBtn) {
            const episode = toggleBtn.dataset.toggleEpisode;
            if (milestoneCollapsedEpisodes.has(episode)) milestoneCollapsedEpisodes.delete(episode);
            else milestoneCollapsedEpisodes.add(episode);
            renderCareerTab();
        }
    });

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

    function cleanChoiceText(value) {
        return String(value).replace(/\s*\|\s*/g, ' ').replace(/\s+/g, ' ').trim();
    }

    const MISSING_CONTEXT_LINES = [
        'No preceding line logged. HR assumes it was awkward.',
        'The transcript starts here. HR blames the editor.',
        'No prior line in the log. Use your imagination.',
        'Preceding line missing. The scene still happened.',
        'Line not recorded. HR has stopped investigating.',
        'The tape starts mid-scene. Context: vibes.',
        'No earlier line on file. HR suggests reading between them.',
        'The dialogue log skips ahead. Try to keep up.',
    ];

    function formatSpeaker(speaker) {
        return String(speaker || 'SDN TRANSCRIPT').replace(/\s*\(CONT[’']?D\)/i, '').trim();
    }

    function formatNodeLabel(node) {
        if (!node) return '';
        const match = /^Node_SDN_(EP\d+)_(.+?)_Choice$/.exec(node);
        if (match) return `${match[1]} · ${match[2]}`;
        return node.replace(/^Node_SDN_/, '').replace(/_Choice$/, '');
    }

    const UI_PREFS_KEY = 'sdn-ui-prefs-v1';

    function readUiPreferences() {
        try { return JSON.parse(sessionStorage.getItem(UI_PREFS_KEY) || '{}') || {}; } catch { return {}; }
    }

    function saveUiPreferences() {
        try {
            sessionStorage.setItem(UI_PREFS_KEY, JSON.stringify({
                plannerMode: Boolean(plannerMode?.checked),
                spoilerGuard: spoilerGuard?.value || 'all',
                showContext: showContext ? Boolean(showContext.checked) : false,
                onlyContext: Boolean(onlyContext?.checked),
                onlySpecificImage: Boolean(onlySpecificImage?.checked),
                showQte: Boolean(showQte?.checked),
                choiceSort: choiceSort?.value || 'chronological',
                endingTarget: selectedEndingTarget,
            }));
        } catch {}
    }

    function syncChoiceModeButtons() {
        const planner = Boolean(plannerMode?.checked);
        document.querySelectorAll('.choice-mode-btn').forEach(btn => {
            const active = (btn.dataset.choiceMode === 'planner') === planner;
            btn.classList.toggle('active', active);
            btn.setAttribute('aria-pressed', String(active));
        });
    }

    function applyUiPreferences() {
        const prefs = readUiPreferences();
        if (plannerMode) plannerMode.checked = Boolean(prefs.plannerMode);
        if (spoilerGuard) {
            const guard = ['all', '1', '2', '3', '4', '5', '6', '7', '8'].includes(String(prefs.spoilerGuard)) ? String(prefs.spoilerGuard) : 'all';
            spoilerGuard.value = guard;
            spoilerGuardEpisode = guard === 'all' ? 'all' : Number(guard);
        }
        if (showContext) showContext.checked = Boolean(prefs.showContext);
        if (onlyContext) onlyContext.checked = Boolean(prefs.onlyContext);
        if (onlySpecificImage) onlySpecificImage.checked = Boolean(prefs.onlySpecificImage);
        if (showQte) showQte.checked = Boolean(prefs.showQte);
        if (choiceSort) {
            choiceSort.value = ['chronological', 'episode', 'rarest'].includes(prefs.choiceSort) ? prefs.choiceSort : 'chronological';
        }
        if (ROUTE_TARGETS.some(target => target.id === prefs.endingTarget)) selectedEndingTarget = prefs.endingTarget;
        syncChoiceModeButtons();
    }

    function renderChoices(choices) {
        allChoices = choices ?? [];
        selectedChoiceEpisode = 'all';
        spoilerGuardEpisode = 'all';
        if (spoilerGuard) spoilerGuard.value = 'all';
        if (plannerMode) plannerMode.checked = false;
        if (choiceSpeakerFilter) choiceSpeakerFilter.value = 'all';
        if (choiceSort) choiceSort.value = 'chronological';
        if (onlyContext) onlyContext.checked = false;
        if (onlySpecificImage) onlySpecificImage.checked = false;
        applyUiPreferences();
        renderChoiceEpisodeFilters();
        renderChoiceSpeakerFilter();
        renderChoicesContextSummary();
        renderChoicesList();
    }

    function renderChoiceSpeakerFilter() {
        if (!choiceSpeakerFilter) return;
        const current = choiceSpeakerFilter.value || 'all';
        const plannerSpeakers = plannerMode?.checked
            ? Object.values(choice_node_catalog).map(meta => meta.speaker).filter(Boolean)
            : [];
        const speakers = [...new Set([
            ...allChoices
                .filter(c => c.text == null || !CHOICE_PLACEHOLDERS.has(c.text))
                .map(c => c.speaker)
                .filter(Boolean),
            ...plannerSpeakers,
        ])].sort((a, b) => a.localeCompare(b));
        choiceSpeakerFilter.innerHTML = `<option value="all">${uiLanguage === 'pt-BR' ? 'Todos os falantes' : 'All speakers'}</option>` + speakers
            .map(speaker => `<option value="${escapeHtml(speaker)}">${escapeHtml(speaker)}</option>`)
            .join('');
        choiceSpeakerFilter.value = speakers.includes(current) ? current : 'all';
    }

    function thumbSrcset(src) {
        if (!src) return '';
        if (src.includes('/scenes/')) return `${src.replace('/scenes/', '/scenes-320/')} 320w, ${src} 640w`;
        if (src.includes('/choices/')) return `${src.replace('/choices/', '/choices-320/')} 320w, ${src} 640w`;
        return '';
    }

    function renderChoicesContextSummary() {
        if (!choicesContextSummary) return;
        const narrative = allChoices.filter(choice => {
            if (choice.text != null && CHOICE_PLACEHOLDERS.has(choice.text)) return false;
            if (spoilerGuardEpisode !== 'all' && (choice.episode ?? 0) > spoilerGuardEpisode) return false;
            return true;
        });
        const withContext = narrative.filter(choice => choice.context).length;
        if (!narrative.length) {
            choicesContextSummary.innerHTML = '';
            return;
        }
        const pt = uiLanguage === 'pt-BR';
        const guardNote = spoilerGuardEpisode !== 'all'
            ? (pt ? ` Spoiler guard ativo: escondendo depois do EP ${spoilerGuardEpisode}.` : ` Spoiler guard active: hiding content after EP ${spoilerGuardEpisode}.`)
            : '';
        const full = pt
            ? `Cobertura de transcrição: ${withContext}/${narrative.length} escolhas narrativas incluem a fala anterior; linhas ausentes são marcadas, não inventadas.${guardNote}`
            : `Transcript coverage: ${withContext}/${narrative.length} narrative choices include a preceding line from the dialogue data. Missing lines are marked rather than invented.${guardNote}`;
        const compact = pt ? `Transcrição ${withContext}/${narrative.length}` : `Transcript ${withContext}/${narrative.length}`;
        const guardShort = spoilerGuardEpisode !== 'all' ? ` · guard EP ${spoilerGuardEpisode}` : '';
        choicesContextSummary.innerHTML = `<details class="choice-context-details"><summary class="choice-context-badge">${escapeHtml(compact + guardShort)} ⓘ</summary><div class="choice-context-popover">${escapeHtml(full)}</div></details>`;
    }

    function renderChoiceEpisodeFilters() {
        if (!choiceEpisodeFilters) return;
        const sourceEpisodes = plannerMode?.checked
            ? Object.values(choice_node_catalog).map(meta => meta.episode)
            : allChoices.filter(c => c.text == null || !CHOICE_PLACEHOLDERS.has(c.text)).map(c => c.episode);
        const episodes = [...new Set(sourceEpisodes)]
            .filter(ep => ep != null)
            .filter(ep => spoilerGuardEpisode === 'all' || ep <= spoilerGuardEpisode)
            .sort((a, b) => a - b);
        if (!episodes.length) {
            choiceEpisodeFilters.innerHTML = '';
            return;
        }
        const buttons = [
            `<button type="button" class="choice-episode-btn${selectedChoiceEpisode === 'all' ? ' active' : ''}" data-episode="all" aria-pressed="${selectedChoiceEpisode === 'all'}">All</button>`,
            ...episodes.map(ep => {
                const active = selectedChoiceEpisode === ep;
                return `<button type="button" class="choice-episode-btn${active ? ' active' : ''}" data-episode="${ep}" aria-pressed="${active}">EP ${ep}</button>`;
            }),
        ];
        choiceEpisodeFilters.innerHTML = buttons.join('');
    }

    function renderChoicesList() {
        if (!choicesList) return;
        const pt = uiLanguage === 'pt-BR';
        const L = (en, ptText) => pt ? ptText : en;
        if (plannerMode?.checked) {
            renderChoicePlanner();
            return;
        }
        const query = (choiceSearch?.value || '').trim().toLowerCase();
        const includePlaceholders = Boolean(showQte?.checked);
        const contextEnabled = showContext ? Boolean(showContext.checked) : false;
        const speakerFilter = choiceSpeakerFilter?.value || 'all';
        const requireContext = Boolean(onlyContext?.checked);
        const requireSpecificImage = Boolean(onlySpecificImage?.checked);
        const sortMode = choiceSort?.value || 'chronological';
        const filtered = allChoices.filter(choice => {
            const isPlaceholder = choice.text != null && CHOICE_PLACEHOLDERS.has(choice.text);
            if (isPlaceholder && !includePlaceholders) return false;
            if (spoilerGuardEpisode !== 'all' && (choice.episode ?? 0) > spoilerGuardEpisode) return false;
            if (selectedChoiceEpisode !== 'all' && choice.episode !== selectedChoiceEpisode) return false;
            if (speakerFilter !== 'all' && choice.speaker !== speakerFilter) return false;
            if (requireContext && !choice.context) return false;
            if (requireSpecificImage && !choice.imageSpecific) return false;
            if (!query) return true;
            const haystack = [
                choice.text,
                choice.context,
                choice.speaker,
                choice.globalStats?.text,
                choice.episode ? `episode ${choice.episode}` : '',
                formatNodeLabel(choice.node),
            ].filter(Boolean).join(' ').toLowerCase();
            return haystack.includes(query);
        });

        if (choicesCount) {
            choicesCount.textContent = `${filtered.length} choice${filtered.length === 1 ? '' : 's'}`;
        }

        const ordered = filtered.slice();
        if (sortMode === 'episode') {
            ordered.sort((a, b) =>
                (a.episode ?? 0) - (b.episode ?? 0) ||
                String(a.node || '').localeCompare(String(b.node || '')) ||
                String(a.text || '').localeCompare(String(b.text || ''))
            );
        } else if (sortMode === 'rarest') {
            ordered.sort((a, b) =>
                (a.globalStats?.percent ?? 101) - (b.globalStats?.percent ?? 101) ||
                (a.episode ?? 0) - (b.episode ?? 0) ||
                String(a.node || '').localeCompare(String(b.node || ''))
            );
        }

        const missingOrder = new Map();
        let missingSeq = 0;
        for (const choice of allChoices) {
            const isPlaceholder = choice.text != null && CHOICE_PLACEHOLDERS.has(choice.text);
            if (!choice.context && !isPlaceholder) missingOrder.set(choice, missingSeq++);
        }

        const renderGroups = list => {
            const byEpisode = new Map();
            for (const choice of list) {
                if (!byEpisode.has(choice.episode)) byEpisode.set(choice.episode, []);
                byEpisode.get(choice.episode).push(choice);
            }
            const episodes = [...byEpisode.keys()].sort((a, b) => {
                if (sortMode === 'rarest') {
                    const minPercent = ep => Math.min(...byEpisode.get(ep).map(c => c.globalStats?.percent ?? 101));
                    return minPercent(a) - minPercent(b) || (a ?? 0) - (b ?? 0);
                }
                return (a ?? 0) - (b ?? 0);
            });
            let out = '';
            for (const episode of episodes) {
                const items = byEpisode.get(episode);
                const label = episode ? L(`Episode ${episode}`, `Episódio ${episode}`) : L('Other', 'Outro');
                out += `<div class="journey-episode-title">${escapeHtml(label)} <span class="journey-episode-count">(${items.length})</span></div><ul class="choice-list">`;
                out += items.map(choice => {
                    const known = choice.text != null;
                    const pickedHtml = known
                        ? escapeHtml(cleanChoiceText(choice.text))
                        : `${pt ? 'Escolha desconhecida' : 'Unknown choice'} — <code>${escapeHtml(choice.optionId)}</code>`;
                    const scene = formatNodeLabel(choice.node);
                    let imageHtml = '';
                    if (choice.image) {
                        const imageSrc = escapeHtml(choice.image);
                        const sceneTitle = cleanChoiceText(choice.text || 'Scene');
                        const srcset = thumbSrcset(choice.image);
                        imageHtml = `<button type="button" class="choice-scene-thumb" data-image="${imageSrc}" data-title="${escapeHtml(sceneTitle)}" data-episode="${escapeHtml(scene || (choice.episode ? `EP ${choice.episode}` : 'SDN RECORDS'))}" aria-label="${pt ? 'Cena' : 'Scene'}: ${escapeHtml(sceneTitle)}"><img src="${imageSrc}"${srcset ? ` srcset="${escapeHtml(srcset)}" sizes="(max-width: 620px) 340px, 168px"` : ''} alt="" loading="lazy" decoding="async"><span class="choice-scene-hint">${pt ? 'Cena' : 'Scene'}</span></button>`;
                    }
                    let contextHtml = '';
                    if (contextEnabled) {
                        if (choice.context) {
                            contextHtml = `<div class="choice-transcript">
                                <span class="choice-speaker">${escapeHtml(formatSpeaker(choice.speaker))}</span>
                                <blockquote class="choice-context-text">${escapeHtml(cleanChoiceText(choice.context))}</blockquote>
                            </div>`;
                        } else {
                            contextHtml = `<div class="choice-transcript choice-transcript--missing">
                                <span class="choice-scene-tag">${escapeHtml(scene || `EP ${choice.episode}`)}</span>
                                <span class="choice-context-text">${escapeHtml(MISSING_CONTEXT_LINES[(missingOrder.get(choice) ?? 0) % MISSING_CONTEXT_LINES.length])}</span>
                            </div>`;
                        }
                    }
                    const globalHtml = choice.globalStats
                        ? `<span class="choice-global-stat">${escapeHtml(choice.globalStats.text || `${choice.globalStats.percent}% of players picked this.`)}</span>`
                        : '';
                    return `<li class="choice-card${contextEnabled ? '' : ' choice-card--compact'}${choice.image ? ' choice-card--with-image' : ''}${known ? '' : ' choice-card--unknown'}">
                        ${imageHtml}
                        ${contextHtml}
                        <div class="choice-picked">
                            <span class="choice-picked-label">You picked</span>
                            <span class="choice-picked-text${known ? '' : ' choice-unknown'}">${pickedHtml}</span>
                            ${globalHtml}
                        </div>
                    </li>`;
                }).join('');
                out += '</ul>';
            }
            return out;
        };

        const visibleLimit = 6;
        const visibleChoices = ordered.slice(0, visibleLimit);
        const extraChoices = ordered.slice(visibleLimit);
        let html = '<div class="journey-wrap">';
        html += renderGroups(visibleChoices);
        if (extraChoices.length) {
            html += `<details class="choice-more"><summary>${escapeHtml(L(`Show all ${ordered.length} choices (+${extraChoices.length})`, `Ver todas as ${ordered.length} escolhas (+${extraChoices.length})`))}</summary>${renderGroups(extraChoices)}</details>`;
        }
        if (!ordered.length) {
            const emptyText = allChoices.length
                ? L('No choices match. Even the interns are confused.', 'Nenhuma escolha corresponde. Até os estagiários estão confusos.')
                : L('No dialogue choices found. Quiet in a way HR does not like.', 'Nenhuma escolha de diálogo encontrada. Silêncio de um jeito que o RH não gosta.');
            html += `<div class="journey-empty">${escapeHtml(emptyText)}</div>`;
        }
        html += '</div>';
        choicesList.innerHTML = html;
    }

    function getPlannerEntries() {
        if (plannerEntries) return plannerEntries;
        plannerEntries = [];
        for (const [node, meta] of Object.entries(choice_node_catalog)) {
            (meta?.options ?? []).forEach((optionId, index) => {
                const specificFile = choice_scene_images[node]?.[optionId];
                plannerEntries.push({
                    node,
                    episode: meta.episode ?? 0,
                    speaker: meta.speaker ?? '',
                    context: meta.context ?? '',
                    optionId,
                    index,
                    text: choice_catalog[optionId]?.text ?? null,
                    globalStats: choice_global_stats[optionId] ?? null,
                    image: specificFile ? `assets/img/choices/${specificFile}` : (choice_node_scenes[node] || null),
                });
            });
        }
        plannerEntries.sort((a, b) =>
            (a.episode ?? 0) - (b.episode ?? 0) ||
            a.node.localeCompare(b.node) ||
            a.index - b.index
        );
        return plannerEntries;
    }

    function collectNextStepGroups() {
        if (!allStats || !Object.keys(allStats).length) return null;
        const pt = uiLanguage === 'pt-BR';
        const L = (en, ptText) => pt ? ptText : en;
        const tr = text => pt ? translateCoreText(text) : text;
        const summary = buildProfileSummary(allStats, allChoices);
        const narrative = (allChoices ?? []).filter(choice => choice.text == null || !CHOICE_PLACEHOLDERS.has(choice.text));
        const profile = buildPlayerProfile({ summary, stats: allStats, narrativeChoices: narrative });
        const saveEpisodes = (allChoices ?? []).map(choice => Number(choice.episode) || 0);
        const maxSaveEpisode = Math.max(0, ...saveEpisodes);
        const axisByKey = Object.fromEntries(profile.axes.map(axis => [axis.key, axis]));
        const groups = [];
        const addCheckGroup = (axis, checks, titleEn, titlePt) => {
            const rows = [];
            const past = [];
            for (const check of checks) {
                if (allStats[check.key] != null) continue;
                const episode = JOURNEY_FLAG_EPISODE[check.key];
                if (!episode) continue;
                const item = { episode, text: `${tr(check.label)} / ${tr(check.against)}` };
                if (episode <= maxSaveEpisode) past.push(item);
                else rows.push(item);
            }
            if (rows.length || past.length) groups.push({ axis, title: L(titleEn, titlePt), rows, past });
        };
        addCheckGroup('E/I', PROFILE_CHECK_GROUPS.trust, 'Team trust — squad vs solo', 'Confiança na equipe — time vs solo');
        const sn = axisByKey.SN;
        if (sn.side === '?' || sn.provisional) {
            const needed = sn.ratedNeeded;
            groups.push({
                axis: 'S/N',
                title: L('Crowd vs contrarian', 'Maioria vs contrário'),
                rows: [{
                    episode: null,
                    text: L(
                        `Rated dialogue choices are what count here — ${needed} more rated pick${needed === 1 ? '' : 's'} to lock the tendency.`,
                        `Aqui contam escolhas de diálogo avaliadas — faltam ${needed} ${needed === 1 ? 'escolha avaliada' : 'escolhas avaliadas'} para fechar a tendência.`
                    ),
                }],
                past: [],
            });
        }
        const tf = axisByKey.TF;
        if (tf.tied || tf.side === '?') {
            const shroudEpisode = JOURNEY_FLAG_EPISODE['BV_Robert Killed Shroud'];
            const finale = shroudEpisode
                ? L(`the Shroud outcome in EP ${shroudEpisode}`, `o destino do Shroud no EP ${shroudEpisode}`)
                : L('the Shroud outcome', 'o destino do Shroud');
            const tfText = tf.tied
                ? L(`Hero ${tf.hero} and Antihero ${tf.antihero} are tied. One alignment point breaks it; ${finale} also settles T vs F.`, `Herói ${tf.hero} e Anti-herói ${tf.antihero} estão empatados. Um ponto de alinhamento desempata; ${finale} também decide T vs F.`)
                : L(`Hero/Antihero counters and Shroud outcome are not in this save. Alignment choices and ${finale} settle T vs F.`, `Contadores de Herói/Anti-herói e o destino do Shroud não estão neste save. Escolhas de alinhamento e ${finale} decidem T vs F.`);
            groups.push({
                axis: 'T/F',
                title: L('Pragmatic vs compassionate', 'Pragmático vs compassivo'),
                rows: [{ episode: shroudEpisode || null, text: tfText }],
                past: [],
            });
        }
        addCheckGroup('J/P', PROFILE_CHECK_GROUPS.impulse, 'Impulse under pressure — measured vs impulsive', 'Impulso sob pressão — medido vs impulsivo');
        return { profile, maxSaveEpisode, groups };
    }

    function buildEndingPlannerHtml() {
        if (!allStats || !Object.keys(allStats).length) return '';
        const pt = uiLanguage === 'pt-BR';
        const L = (en, ptText) => pt ? ptText : en;
        const tr = text => pt ? translateCoreText(text) : text;
        const summary = buildProfileSummary(allStats, allChoices);
        const plan = buildEndingPlan(selectedEndingTarget, { stats: allStats, choices: allChoices, summary });
        const target = plan.target;
        const effectLabels = {
            hero: [L('Hero', 'Herói'), 'hero'],
            antihero: [L('Antihero', 'Anti-herói'), 'anti'],
            mentor: ['Mentor', 'mentor'],
            sweet: [L('Sweet Exit', 'Química'), 'sweet'],
        };
        const effectChips = effects => {
            const parts = [];
            for (const [key, [label, tone]] of Object.entries(effectLabels)) {
                const value = effects?.[key];
                if (!value) continue;
                parts.push(`<span class="ending-effect ending-effect--${tone}">${value > 0 ? '+' : ''}${value} ${escapeHtml(label)}</span>`);
            }
            return parts.join('');
        };
        const statusLabels = {
            done: L('On track', 'Já está certo'),
            different: L('Different', 'Você fez diferente'),
            upcoming: L('Upcoming', 'Ainda vai jogar'),
            missing: L('Not recorded', 'Não registrada nesta run'),
        };
        const stepText = text => escapeHtml(tr(cleanChoiceText(text || '')));
        const progressHtml = plan.summary.rows.map(row => `
            <span class="ending-progress-chip${row.met ? ' is-met' : ''}">
                ${escapeHtml(L(row.labelEn, row.labelPt))}: <strong>${row.value == null ? '—' : escapeHtml(String(row.value))}</strong>
                <span>${escapeHtml(row.goal)}</span>${row.met ? ' ✓' : ''}
            </span>`).join('');
        const targetOptions = ROUTE_TARGETS.map(item =>
            `<option value="${escapeHtml(item.id)}"${item.id === target.id ? ' selected' : ''}>${escapeHtml(L(item.titleEn, item.titlePt))}</option>`
        ).join('');
        const warning = (pt ? plan.warningPt : plan.warningEn) || '';
        const doneCount = plan.steps.filter(step => step.status === 'done').length;
        const diffCount = plan.steps.filter(step => step.status === 'different').length;
        const upcomingCount = plan.steps.filter(step => step.status === 'upcoming').length;
        const missingCount = plan.steps.filter(step => step.status === 'missing').length;
        const first = plan.firstPending;
        const firstIndex = first ? plan.steps.indexOf(first) + 1 : 0;
        const nextKicker = first && first.status === 'different'
            ? L('Change this choice on your route', 'Troque esta escolha na sua rota')
            : L('Next choice in the game', 'Próxima escolha no jogo');
        const firstHtml = first ? (() => {
            const note = pt ? first.notePt : first.noteEn;
            return `<div class="ending-next">
                <div class="ending-next-head">
                    <span class="ending-ep">EP ${first.episode}</span>
                    <span class="ending-next-kicker">${escapeHtml(nextKicker)}</span>
                    <span class="ending-status ending-status--${first.status}">${escapeHtml(statusLabels[first.status] || first.status)}</span>
                    <span class="ending-step-counter">${escapeHtml(L(`Step ${firstIndex} of ${plan.steps.length}`, `Passo ${firstIndex} de ${plan.steps.length}`))}</span>
                </div>
                <div class="ending-next-body">
                    <div class="ending-choice-text">${stepText(first.recommended.text)}</div>
                    <div class="ending-effects">${effectChips(first.recommended.effects)}</div>
                    ${first.context ? `<div class="ending-context">${stepText(first.context)}</div>` : ''}
                    ${first.status === 'different' && first.chosen ? `<div class="ending-chosen">${escapeHtml(L('In your save you picked:', 'No seu save você escolheu:'))} ${stepText(first.chosen.text)}</div>` : ''}
                    ${note ? `<div class="ending-note">${escapeHtml(note)}</div>` : ''}
                </div>
                <div class="ending-next-actions">
                    <button type="button" class="btn-mini ending-open-btn" data-jump-tab="dialogue-choices" data-open-planner="true" data-jump-episode="${first.episode}">${escapeHtml(L('Open this episode in the catalog', 'Abrir este episódio no catálogo'))}</button>
                    <span class="ending-next-hint">${escapeHtml(L(`Opens the full catalog filtered on EP ${first.episode}.`, `Abre o catálogo filtrado no EP ${first.episode}.`))}</span>
                </div>
            </div>`;
        })() : `<div class="ending-done">${escapeHtml(L('Every route step is already on track in this save.', 'Todas as escolhas da rota já estão certas neste save.'))}</div>`;

        const byEpisode = new Map();
        for (const step of plan.steps) {
            if (!byEpisode.has(step.episode)) byEpisode.set(step.episode, []);
            byEpisode.get(step.episode).push(step);
        }
        const routeStepsHtml = [...byEpisode.entries()].sort((a, b) => a[0] - b[0]).map(([episode, steps]) => `
            <div class="ending-episode-group">
                <div class="ending-episode-title">EP ${episode}</div>
                <ul class="ending-steps">${steps.map(step => {
                    const note = pt ? step.notePt : step.noteEn;
                    return `<li class="ending-step ending-step--${step.status}">
                        <span class="ending-step-dot" aria-hidden="true"></span>
                        <div class="ending-step-body">
                            <div class="ending-step-head">
                                <strong class="ending-step-choice">${stepText(step.recommended.text)}</strong>
                                <span class="ending-status ending-status--${step.status}">${escapeHtml(statusLabels[step.status] || step.status)}</span>
                            </div>
                            <div class="ending-effects">${effectChips(step.recommended.effects)}</div>
                            ${step.status === 'different' && step.chosen ? `<div class="ending-chosen">${escapeHtml(L('In your save you picked:', 'No seu save você escolheu:'))} ${stepText(step.chosen.text)}</div>` : ''}
                            ${note ? `<div class="ending-note">${escapeHtml(note)}</div>` : ''}
                        </div>
                    </li>`;
                }).join('')}</ul>
            </div>`).join('');
        const gameplayHtml = plan.gameplay.length ? `<div class="ending-gameplay">
            <div class="ending-section-title">${escapeHtml(L('Gameplay that counts', 'Gameplay que conta'))}</div>
            <ul class="ending-gameplay-list">${plan.gameplay.map(action => `<li>${escapeHtml(L(action.en, action.pt))}</li>`).join('')}</ul>
        </div>` : '';
        const pendingCount = upcomingCount + missingCount;
        const routeStatsLine = L(
            `In your save: ${doneCount} of ${plan.steps.length} route choices are already right · ${diffCount} ${diffCount === 1 ? 'needs' : 'need'} a different pick · ${pendingCount} not recorded yet. Route totals: +${plan.projected.hero} Hero / +${plan.projected.antihero} Antihero / +${plan.projected.mentor} Mentor / +${plan.projected.sweet} Sweet Exit.`,
            `No seu save: ${doneCount} de ${plan.steps.length} escolhas da rota já estão certas · ${diffCount} ${diffCount === 1 ? 'precisa' : 'precisam'} de outra escolha · ${pendingCount} ${pendingCount === 1 ? 'ainda não registrada' : 'ainda não registradas'}. Total da rota: +${plan.projected.hero} Herói / +${plan.projected.antihero} Anti-herói / +${plan.projected.mentor} Mentor / +${plan.projected.sweet} Química.`
        );
        const sourceText = L('Choice deltas checked against Polygon episode guides, Tpose Gaming walkthroughs and TheGamer/Steam guides; thresholds use patch 1.0.16409 (Mentor 45, Sweet Exit 10). Minor dialogue options do not change these counters.', 'Deltas das escolhas conferidos nos guias por episódio do Polygon, nas walkthroughs do Tpose Gaming e nos guias do TheGamer/Steam; limiares do patch 1.0.16409 (Mentor 45, Química 10). Escolhas menores de diálogo não alteram esses contadores.');

        return `<section class="ending-planner" id="endingPlanner" aria-labelledby="endingPlannerTitle">
            <div class="ending-planner-head">
                <div class="ending-planner-copy">
                    <div class="ending-kicker">${escapeHtml(L('Ending planner', 'Planejador de final'))}</div>
                    <h3 class="ending-title" id="endingPlannerTitle">${escapeHtml(L('Which ending do you want?', 'Qual final você quer?'))}</h3>
                    <p class="ending-summary">${escapeHtml(L(target.summaryEn, target.summaryPt))}</p>
                    <p class="ending-how">${escapeHtml(L('Pick a target below. The big card shows the next choice to make; green means it already matches your save.', 'Escolha o objetivo abaixo. O card grande mostra a próxima escolha a fazer; verde significa que já está certo no seu save.'))}</p>
                </div>
                <label class="ending-target-label" for="endingTargetSelect">${escapeHtml(L('I want to finish as', 'Quero terminar como'))}
                    <select id="endingTargetSelect" class="choice-select ending-target-select">${targetOptions}</select>
                </label>
            </div>
            <div class="ending-progress">${progressHtml}</div>
            ${warning ? `<div class="ending-warning">${escapeHtml(warning)}</div>` : ''}
            ${firstHtml}
            <details class="ending-route-details">
                <summary>${escapeHtml(L(`See full route (${plan.steps.length} choices) + gameplay`, `Ver rota completa (${plan.steps.length} escolhas) + gameplay`))}</summary>
                <div class="ending-route-inner">
                    <div class="ending-route-stats">${escapeHtml(routeStatsLine)}</div>
                    ${routeStepsHtml}
                    ${gameplayHtml}
                    <div class="ending-sources">${escapeHtml(sourceText)}</div>
                </div>
            </details>
        </section>`;
    }

    function buildPlannerNextStepHtml() {
        const data = collectNextStepGroups();
        if (!data || !data.groups.length) return '';
        const pt = uiLanguage === 'pt-BR';
        const L = (en, ptText) => pt ? ptText : en;
        const { profile, maxSaveEpisode, groups } = data;
        const filterButton = episode => {
            const allowed = spoilerGuardEpisode === 'all' || episode <= spoilerGuardEpisode;
            if (!allowed) {
                return `<span class="planner-next-locked">${escapeHtml(L(`raise spoiler guard to EP ${episode}`, `aumente o spoiler guard até EP ${episode}`))}</span>`;
            }
            return `<button type="button" class="btn-mini planner-next-btn" data-planner-episode="${episode}">${escapeHtml(L('Filter', 'Filtrar'))}</button>`;
        };
        const groupHtml = groups.map(group => {
            const rows = group.rows.map(row => `<li class="planner-next-action">
                ${row.episode ? `<span class="planner-next-ep">EP ${row.episode}</span>` : ''}
                <span class="planner-next-text">${escapeHtml(row.text)}</span>
                ${row.episode ? filterButton(row.episode) : ''}
            </li>`);
            if (group.past.length) {
                const list = group.past.map(row => `EP ${row.episode} · ${row.text}`).join(' · ');
                rows.push(`<li class="planner-next-missed">${escapeHtml(L(`Not recorded earlier in this run (replay only): ${list}`, `Não registrado antes neste turno (só em replay): ${list}`))}</li>`);
            }
            return `<li class="planner-next-group"><span class="planner-next-axis">${escapeHtml(group.axis)}</span><div class="planner-next-body"><strong>${escapeHtml(group.title)}</strong><ul class="planner-next-actions">${rows.join('')}</ul></div></li>`;
        }).join('');
        const epLabel = maxSaveEpisode ? L(`save through EP ${maxSaveEpisode}`, `save até o EP ${maxSaveEpisode}`) : L('no episode data', 'sem dados de episódio');
        return `<div class="planner-next-step" id="plannerNextStep">
            <div class="planner-next-head">
                <strong>${escapeHtml(L('Next step for this run', 'Próximo passo do turno'))}</strong>
                <span>${escapeHtml(L(`${epLabel} · ${profile.knownAxes}/4 persona axes detected`, `${epLabel} · ${profile.knownAxes}/4 eixos de persona detectados`))}</span>
            </div>
            <ul class="planner-next-groups">${groupHtml}</ul>
            <div class="planner-next-foot">${escapeHtml(L('Filter buttons open the episode in the planner; option names come from the save checklists. Spoiler guard limits stay respected.', 'Os botões de filtro abrem o episódio no planejador; os nomes das opções vêm das checagens do save. O bloqueio de spoiler continua valendo.'))}</div>
        </div>`;
    }

    function renderChoicePlanner() {
        if (!choicesList) return;
        const pt = uiLanguage === 'pt-BR';
        const query = (choiceSearch?.value || '').trim().toLowerCase();
        const includePlaceholders = Boolean(showQte?.checked);
        const speakerFilter = choiceSpeakerFilter?.value || 'all';
        const pickedByNodeOption = new Set((allChoices ?? []).map(c => `${c.node || ''}:${c.optionId}`));
        const pickedWithoutNode = new Set((allChoices ?? []).filter(c => !c.node).map(c => c.optionId));
        const isPicked = entry => pickedByNodeOption.has(`${entry.node}:${entry.optionId}`) || pickedWithoutNode.has(entry.optionId);
        const allEntries = getPlannerEntries();

        const filtered = allEntries.filter(entry => {
            const isPlaceholder = entry.text != null && CHOICE_PLACEHOLDERS.has(entry.text);
            if (isPlaceholder && !includePlaceholders) return false;
            if (spoilerGuardEpisode !== 'all' && (entry.episode ?? 0) > spoilerGuardEpisode) return false;
            if (selectedChoiceEpisode !== 'all' && entry.episode !== selectedChoiceEpisode) return false;
            if (speakerFilter !== 'all' && entry.speaker !== speakerFilter) return false;
            if (!query) return true;
            const haystack = [
                entry.text,
                entry.context,
                entry.speaker,
                entry.globalStats?.text,
                entry.episode ? `episode ${entry.episode}` : '',
                formatNodeLabel(entry.node),
            ].filter(Boolean).join(' ').toLowerCase();
            return haystack.includes(query);
        });

        if (choicesCount) {
            choicesCount.textContent = pt
                ? `${filtered.length} de ${allEntries.length} opções`
                : `${filtered.length} of ${allEntries.length} options`;
        }

        const byEpisode = new Map();
        for (const entry of filtered) {
            if (!byEpisode.has(entry.episode)) byEpisode.set(entry.episode, []);
            byEpisode.get(entry.episode).push(entry);
        }
        const episodes = [...byEpisode.keys()].sort((a, b) => (a ?? 0) - (b ?? 0));
        let html = '<div class="journey-wrap planner-wrap">';
        html += `<div class="choice-planner-intro"><strong>${pt ? 'Catálogo completo' : 'Full catalog'}</strong> — ${pt
            ? 'todas as opções; as já escolhidas neste save ficam marcadas.'
            : 'every option; choices already picked in this save are marked.'}</div>`;
        html += buildEndingPlannerHtml();
        html += buildPlannerNextStepHtml();
        for (const episode of episodes) {
            const items = byEpisode.get(episode);
            const pickedCount = items.filter(isPicked).length;
            const openEpisode = selectedChoiceEpisode === episode || episodes.length === 1;
            html += `<details class="planner-episode"${openEpisode ? ' open' : ''}><summary class="journey-episode-title">${pt ? 'Episódio' : 'Episode'} ${episode || '—'} <span class="journey-episode-count">(${pickedCount} ${pt ? 'escolhidas' : 'picked'} / ${items.length})</span> <span class="planner-episode-toggle" aria-hidden="true"></span></summary><ul class="choice-list planner-list">`;
            html += items.map(entry => {
                const picked = isPicked(entry);
                const label = entry.text != null
                    ? escapeHtml(cleanChoiceText(entry.text))
                    : `${pt ? 'Opção desconhecida' : 'Unknown option'} — <code>${escapeHtml(entry.optionId)}</code>`;
                const meta = [
                    entry.speaker ? formatSpeaker(entry.speaker) : null,
                    formatNodeLabel(entry.node),
                ].filter(Boolean).join(' · ');
                const pct = entry.globalStats
                    ? `<span class="planner-pct">${entry.globalStats.percent}% ${pt ? 'dos jogadores' : 'of players'}</span>`
                    : '';
                let imageHtml = '';
                if (entry.image) {
                    const imageSrc = escapeHtml(entry.image);
                    const srcset = thumbSrcset(entry.image);
                    imageHtml = `<button type="button" class="choice-scene-thumb planner-thumb" data-image="${imageSrc}" data-title="${escapeHtml(entry.text || 'Scene')}" data-episode="${escapeHtml(`EP ${entry.episode || '—'} · ${formatNodeLabel(entry.node)}`)}" aria-label="${pt ? 'Cena' : 'Scene'}: ${escapeHtml(entry.text || '')}"><img src="${imageSrc}"${srcset ? ` srcset="${escapeHtml(srcset)}" sizes="(max-width: 620px) 160px, 132px"` : ''} alt="" loading="lazy" decoding="async"><span class="choice-scene-hint">${pt ? 'Cena' : 'Scene'}</span></button>`;
                }
                return `<li class="planner-card${picked ? ' planner-card--picked' : ''}">
                    <span class="planner-status">${picked ? (pt ? 'ESCOLHIDA' : 'PICKED') : (pt ? 'NÃO TESTADA' : 'UNTESTED')}</span>
                    ${imageHtml}
                    <div class="planner-body">
                        <span class="planner-text">${label}</span>
                        <span class="planner-meta">${escapeHtml(meta)}</span>
                        ${entry.context ? `<span class="planner-context">${escapeHtml(cleanChoiceText(entry.context))}</span>` : ''}
                        ${pct}
                    </div>
                </li>`;
            }).join('');
            html += '</ul></details>';
        }
        if (!episodes.length) {
            html += `<div class="journey-empty">${pt ? 'Nenhuma opção corresponde aos filtros. HR fingiu que não viu.' : 'No options match. HR is pretending not to notice.'}</div>`;
        }
        html += '</div>';
        choicesList.innerHTML = html;
    }

    choicesList?.addEventListener('change', (e) => {
        if (e.target?.id !== 'endingTargetSelect') return;
        const next = e.target.value;
        if (!ROUTE_TARGETS.some(target => target.id === next)) return;
        selectedEndingTarget = next;
        saveUiPreferences();
        renderChoicePlanner();
    });

    choicesList?.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-planner-episode]');
        if (!btn) return;
        const episode = Number(btn.dataset.plannerEpisode);
        if (!Number.isFinite(episode)) return;
        if (spoilerGuardEpisode !== 'all' && episode > spoilerGuardEpisode) return;
        selectedChoiceEpisode = episode;
        if (choiceSearch) choiceSearch.value = '';
        if (choiceSpeakerFilter) choiceSpeakerFilter.value = 'all';
        renderChoiceEpisodeFilters();
        renderChoicesList();
        choicesList.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
    });

    choiceEpisodeFilters?.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-episode]');
        if (!btn) return;
        selectedChoiceEpisode = btn.dataset.episode === 'all' ? 'all' : Number(btn.dataset.episode);
        renderChoiceEpisodeFilters();
        renderChoicesList();
    });

    showContext?.addEventListener('change', () => renderChoicesList());
    choiceSearch?.addEventListener('input', () => renderChoicesList());
    showQte?.addEventListener('change', () => renderChoicesList());
    choiceSpeakerFilter?.addEventListener('change', () => renderChoicesList());
    choiceSort?.addEventListener('change', () => renderChoicesList());
    onlyContext?.addEventListener('change', () => renderChoicesList());
    onlySpecificImage?.addEventListener('change', () => renderChoicesList());
    plannerMode?.addEventListener('change', () => {
        syncChoiceModeButtons();
        renderChoiceSpeakerFilter();
        if (selectedChoiceEpisode !== 'all' && spoilerGuardEpisode !== 'all' && selectedChoiceEpisode > spoilerGuardEpisode) {
            selectedChoiceEpisode = 'all';
        }
        renderChoiceEpisodeFilters();
        renderChoicesContextSummary();
        renderChoicesList();
    });
    document.querySelectorAll('[data-choice-mode]').forEach(btn => btn.addEventListener('click', () => {
        const want = btn.dataset.choiceMode === 'planner';
        if (!plannerMode || plannerMode.checked === want) return;
        plannerMode.checked = want;
        selectedChoiceEpisode = 'all';
        if (choiceSearch) choiceSearch.value = '';
        if (choiceSpeakerFilter) choiceSpeakerFilter.value = 'all';
        plannerMode.dispatchEvent(new Event('change', { bubbles: true }));
    }));
    spoilerGuard?.addEventListener('change', () => {
        spoilerGuardEpisode = spoilerGuard.value === 'all' ? 'all' : Number(spoilerGuard.value);
        if (spoilerGuardEpisode !== 'all' && selectedChoiceEpisode !== 'all' && selectedChoiceEpisode > spoilerGuardEpisode) {
            selectedChoiceEpisode = 'all';
        }
        renderChoiceEpisodeFilters();
        renderChoicesContextSummary();
        renderChoicesList();
    });
    document.getElementById('tab-dialogue-choices')?.addEventListener('change', saveUiPreferences);

    function numberOrNull(value) {
        if (value == null || value === '') return null;
        const n = Number(value);
        return Number.isFinite(n) ? n : null;
    }

    function evaluateChecks(stats, checks) {
        const done = [];
        const avoided = [];
        let total = 0;
        for (const check of checks) {
            const value = numberOrNull(stats[check.key]);
            if (value == null) continue;
            total += 1;
            if (check.isDone(value)) done.push({ key: check.key, label: check.label });
            else avoided.push({ key: check.key, label: check.against });
        }
        return {
            total,
            done,
            avoided,
            ratio: total ? done.length / total : null,
            percent: total ? Math.round((done.length / total) * 100) : null,
        };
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
        const identityFlag = stats['BV_Told Team Robert'];
        const savedZ = stats['BV_Save ZTeamer'];

        const personality = robertPersonality(stats);
        const alignmentLabel = personality.label;
        const totalAlignment = personality.total;
        const heroShare = personality.heroShare;

        const milestones = resolveJourneyItems(stats);
        const careerCount = milestones.filter(item => item.category === 'career').length;
        const romanceSignals = milestones
            .filter(item => item.category === 'romantic')
            .map(item => ({ episode: item.episode, title: item.title }));
        const visiOutcome = milestones.find(item => item.statKey === 'CON_VisiHero')?.title ?? null;
        const runComplete = numberOrNull(stats['BV_Robert Killed Shroud']) != null;
        const visiGood = visiOutcome != null || runComplete ? visiGoodFinal(stats) : null;

        const impulseRaw = evaluateChecks(stats, PROFILE_CHECK_GROUPS.impulse);
        let impulseLabel = 'Unknown';
        if (impulseRaw.total) {
            if (impulseRaw.ratio >= 0.8) impulseLabel = 'Highly impulsive';
            else if (impulseRaw.ratio >= 0.6) impulseLabel = 'Reactive under pressure';
            else if (impulseRaw.ratio >= 0.4) impulseLabel = 'Mixed under pressure';
            else impulseLabel = 'Measured under pressure';
        }
        const impulse = { ...impulseRaw, label: impulseLabel };

        const trustRaw = evaluateChecks(stats, PROFILE_CHECK_GROUPS.trust);
        let trustLabel = 'Unknown';
        if (trustRaw.total) {
            if (trustRaw.ratio >= 0.8) trustLabel = 'High-trust leader';
            else if (trustRaw.ratio >= 0.6) trustLabel = 'Reliable ally';
            else if (trustRaw.ratio >= 0.4) trustLabel = 'Pragmatic collaborator';
            else trustLabel = 'Guarded operator';
        }
        const trust = { ...trustRaw, label: trustLabel };

        const teamLabels = [];
        if (waterboy != null) teamLabels.push(waterboy ? 'Hired Waterboy' : 'Hired Phenomaman');
        if (cutSonar != null) teamLabels.push(cutSonar ? 'Cut Sonar' : 'Cut Coupé');
        if (invisigalGone != null) teamLabels.push(invisigalGone ? 'Cut Invisigal' : 'Defended Invisigal');
        if (identityFlag != null) teamLabels.push(identityFlag === 0 ? 'Revealed identity to Z-Team' : 'Kept identity secret');
        if (savedZ != null) teamLabels.push(savedZ === 1 ? 'Welcomed Z-Teamer back' : 'Left Z-Teamer to authorities');

        const allChoiceList = choices ?? [];
        const narrativeChoices = allChoiceList.filter(choice =>
            choice.text == null || !CHOICE_PLACEHOLDERS.has(choice.text)
        );
        const technicalChoices = allChoiceList.filter(choice =>
            choice.text != null && CHOICE_PLACEHOLDERS.has(choice.text)
        );
        const byEpisode = {};
        for (const choice of narrativeChoices) {
            const key = choice.episode ? `Episode ${choice.episode}` : 'Other';
            byEpisode[key] = (byEpisode[key] ?? 0) + 1;
        }

        const insights = [];
        if (personality.key === 'unknown') {
            insights.push('Hero and Antihero scores were not found in this save.');
        } else {
            const detail = `Hero ${personality.hero ?? '—'}/${HERO_ENDING_THRESHOLD} · Antihero ${personality.antihero ?? '—'}/${ANTIHERO_ENDING_THRESHOLD}`;
            const notes = {
                'true-hero': `True Hero ending (${detail}): 20+ Hero points met the True Hero gate.`,
                antihero: `Antihero ending (${detail}): 20+ Antihero points met the Antihero gate.`,
                everyman: `Everyman ending (${detail}): both counters stayed under the 20-point gates.`,
            };
            insights.push(`${personality.description} ${notes[personality.key] ?? ''}`.trim());
        }

        if (mentor == null) {
            insights.push('Mentor Score is not present in this save.');
        } else if (mentor >= MENTOR_HERO_THRESHOLD) {
            insights.push(`Mentor Score ${mentor} meets the ${MENTOR_HERO_THRESHOLD}-point condition for the Hero Visi outcome (Cond_Visi_Good_Calculation).`);
        } else {
            const gap = MENTOR_HERO_THRESHOLD - mentor;
            insights.push(`Mentor Score ${mentor} is ${gap} point${gap === 1 ? '' : 's'} below the ${MENTOR_HERO_THRESHOLD}-point condition for the Hero Visi outcome (Cond_Visi_Good_Calculation).`);
        }
        if (visiOutcome) insights.push(`Resolved Visi outcome from your flags: ${visiOutcome}.`);

        if (sweet == null) {
            insights.push('Sweet Exit counter is not present in this save.');
        } else if (sweet >= SWEET_EXIT_THRESHOLD) {
            insights.push(`Sweet Exit ${sweet} meets the ${SWEET_EXIT_THRESHOLD}-point condition for the Sweet Exit check (Cond_Sweet_Exit_Available).`);
        } else {
            const gap = SWEET_EXIT_THRESHOLD - sweet;
            insights.push(`Sweet Exit ${sweet} is ${gap} point${gap === 1 ? '' : 's'} short of the ${SWEET_EXIT_THRESHOLD}-point condition for the Sweet Exit check (Cond_Sweet_Exit_Available).`);
        }

        if (relationship) insights.push(`Current relationship route: ${relationship}.`);
        if (impulse.total) {
            insights.push(`Impulse under pressure: ${impulse.done.length}/${impulse.total} tracked hot-headed calls (${impulseLabel.toLowerCase()}).`);
        }
        if (trust.total) {
            insights.push(`Team trust: ${trust.done.length}/${trust.total} positive signals (${trustLabel.toLowerCase()}).`);
        }
        insights.push(`${careerCount} career milestone${careerCount === 1 ? '' : 's'} and ${romanceSignals.length} romantic milestone${romanceSignals.length === 1 ? '' : 's'} resolved from saved flags.`);
        if (narrativeChoices.length > 0) {
            const episodeCount = Object.keys(byEpisode).length;
            insights.push(`${narrativeChoices.length} narrative dialogue choice${narrativeChoices.length === 1 ? '' : 's'} across ${episodeCount} episode group${episodeCount === 1 ? '' : 's'}${technicalChoices.length ? `; ${technicalChoices.length} QTE/technical entries hidden by default` : ''}.`);
        } else {
            insights.push('No dialogue choices are loaded in this view.');
        }

        return {
            alignment: {
                label: alignmentLabel,
                key: personality.key,
                description: personality.description,
                hero,
                antihero: anti,
                total: totalAlignment,
                heroShare,
                heroMet: personality.heroMet,
                antiheroMet: personality.antiheroMet,
                thresholdHero: HERO_ENDING_THRESHOLD,
                thresholdAntihero: ANTIHERO_ENDING_THRESHOLD,
            },
            runComplete,
            mentor: { score: mentor, threshold: MENTOR_HERO_THRESHOLD, meetsThreshold: mentor == null ? null : mentor >= MENTOR_HERO_THRESHOLD },
            sweetExit: { score: sweet, threshold: SWEET_EXIT_THRESHOLD, meetsThreshold: sweet == null ? null : sweet >= SWEET_EXIT_THRESHOLD },
            relationship,
            romanceSignals,
            visiOutcome,
            visiGood,
            behavior: { impulse, trust },
            team: {
                newHire: waterboy == null ? null : (waterboy ? 'Waterboy' : 'Phenomaman'),
                termination: cutSonar == null ? null : (cutSonar ? 'Sonar' : 'Coupé'),
                invisigalGone: invisigalGone == null ? null : Boolean(invisigalGone),
                revealedIdentity: identityFlag == null ? null : identityFlag === 0,
                savedZTeamer: savedZ == null ? null : savedZ === 1,
            },
            teamLabels,
            categoryCounts: { career: careerCount, romantic: romanceSignals.length },
            choices: {
                total: allChoiceList.length,
                narrative: narrativeChoices.length,
                technical: technicalChoices.length,
                byEpisode,
            },
            tags: [...teamLabels, ...(relationship ? [`Route: ${relationship}`] : [])],
            insights,
        };
    }

    function buildHrVerdictsPt(summary) {
        const { alignment, mentor, sweetExit, relationship, behavior, team, choices, visiOutcome } = summary;
        const lines = [];
        const hero = alignment.hero ?? 0;
        const anti = alignment.antihero ?? 0;
        if (alignment.key === 'unknown' || alignment.heroShare == null) {
            lines.push('O RH não achou seus contadores de Herói/Anti-herói. Vamos interpretar isso como mistério.');
        } else if (alignment.key === 'true-hero') {
            lines.push(summary.runComplete
                ? `Herói ${hero}, Anti-herói ${anti}. Final Herói de verdade. Você leu o manual. O RH tem preocupações, mas continua encantado.`
                : `Herói ${hero}, Anti-herói ${anti}. Meta de Herói atingida — tendência atual: Herói de verdade. O arquivo do final ainda está aberto.`);
        } else if (alignment.key === 'antihero') {
            lines.push(summary.runComplete
                ? `Herói ${hero}, Anti-herói ${anti}. Final Anti-herói: nem sempre no caminho mais moral, mas no geral com boas intenções. O RH tem anotações e um grupo de mensagens.`
                : `Herói ${hero}, Anti-herói ${anti}. Meta de Anti-herói atingida — tendência atual: Anti-herói. O arquivo do final ainda está aberto.`);
        } else {
            lines.push(summary.runComplete
                ? `Herói ${hero}, Anti-herói ${anti}. Final Homem comum. Você deixou todo mundo adivinhando, inclusive a tela de final.`
                : `Herói ${hero}, Anti-herói ${anti}. Tendência atual: Homem comum — as duas metas de 20 ainda estão abertas. O arquivo do final ainda não fechou.`);
        }
        if (mentor.score != null) {
            const gateMet = mentor.score >= mentor.threshold;
            if (summary.visiGood === true) {
                lines.push(`Nota de Mentor ${mentor.score}/${mentor.threshold}${gateMet ? ' bate a meta' : ' fica abaixo da meta'}, e o resultado da Visi é o caminho de herói. Ótimo trabalho — agora ela sabe onde você mora.`);
            } else if (summary.visiGood === false) {
                lines.push(`Nota de Mentor ${mentor.score}/${mentor.threshold}${gateMet ? ' bate a meta, mas flags de override mandaram a Visi para o caminho de vilã' : ' fica abaixo da meta, e a Visi está no caminho de vilã'}. O RH matriculou você num webinar obrigatório de liderança.`);
            } else {
                lines.push(`Nota de Mentor ${mentor.score}/${mentor.threshold}. O resultado da Visi não está presente neste save.`);
            }
        }
        if (relationship === 'Blonde Blazer (Mandy)') {
            lines.push('Rota romântica: Mandy. Você escolheu a opção emocionalmente estável. O RH está de olho nesse arco.');
        } else if (relationship === 'Invisigal (Courtney)') {
            lines.push('Rota romântica: Courtney. O RH adicionou um sistema de acompanhante ao turno da noite.');
        } else if (relationship === 'Under HR Review') {
            lines.push('As duas flags românticas estão ativas. O RH escalou para um comitê que não existe.');
        } else if (relationship === 'None') {
            lines.push('Nenhuma rota romântica ativa. Você está namorando o trabalho; o trabalho pediu espaço.');
        }
        if (visiOutcome && /hero/i.test(visiOutcome)) {
            lines.push('A Visi virou heroína. Sua nota de mentor está fazendo bastante trabalho pesado.');
        }
        if (team.invisigalGone) lines.push('Você cortou a Invisigal. Ela lidou tão bem quanto um gato numa banheira.');
        if (team.newHire === 'Waterboy') lines.push('Você contratou o Waterboy. Hidratação importa. Antecedentes também.');
        if (team.newHire === 'Phenomaman') lines.push('Você contratou o Phenomaman. A proporção ego-herói está em auditoria.');
        if (team.revealedIdentity) lines.push('Você revelou sua identidade para o Z-Team inteiro. O orçamento de máscaras acabou de zerar.');
        if (team.savedZTeamer === false) lines.push('Você entregou o membro do Z-Team às autoridades. Os formulários estavam impecáveis.');
        if (behavior.impulse.total && behavior.impulse.done.length >= 4) {
            lines.push(`${behavior.impulse.done.length}/${behavior.impulse.total} decisões “no calor do momento”. O jurídico emoldurou os relatórios de incidente.`);
        }
        if (behavior.trust.total && behavior.trust.ratio >= 0.6) {
            lines.push(`Confiança na equipe ${behavior.trust.done.length}/${behavior.trust.total}. Você é oficialmente uma “pessoa de relações”, que em RH significa “pare de compartilhar seus sentimentos”.`);
        }
        if (sweetExit.score != null && sweetExit.score >= sweetExit.threshold && relationship !== 'Invisigal (Courtney)') {
            lines.push(`Química com a Visi (Sweet Exit) ${sweetExit.score}: tensão romântica suficiente para uma série de streaming, e mesmo assim aqui estamos.`);
        }
        if (choices.narrative > 0) {
            lines.push(`${choices.narrative} escolhas de diálogo registradas. Você usa essa roda de diálogo como se tivesse cartão fidelidade.`);
        }
        if (!lines.length) lines.push('Dados insuficientes para uma zoeira. O RH vai assumir o pior.');
        return lines;
    }

    function buildHrVerdicts(summary) {
        if (uiLanguage === 'pt-BR') return buildHrVerdictsPt(summary);
        const { alignment, mentor, sweetExit, relationship, behavior, team, choices, visiOutcome } = summary;
        const lines = [];
        const hero = alignment.hero ?? 0;
        const anti = alignment.antihero ?? 0;
        if (alignment.key === 'unknown' || alignment.heroShare == null) {
            lines.push('HR could not locate your Hero/Antihero counters. We are choosing to interpret that as mysterious.');
        } else if (alignment.key === 'true-hero') {
            lines.push(summary.runComplete
                ? `Hero ${hero}, Antihero ${anti}. True Hero ending. You actually read the handbook. HR has concerns, but remains charmed.`
                : `Hero ${hero}, Antihero ${anti}. Hero gate reached — current lean: True Hero. The finale file is still open.`);
        } else if (alignment.key === 'antihero') {
            lines.push(summary.runComplete
                ? `Hero ${hero}, Antihero ${anti}. Antihero ending: didn't always take the moral high ground, but mostly meant well. HR has notes and a group chat.`
                : `Hero ${hero}, Antihero ${anti}. Antihero gate reached — current lean: Antihero. The finale file is still open.`);
        } else {
            lines.push(summary.runComplete
                ? `Hero ${hero}, Antihero ${anti}. Everyman ending. You kept everyone guessing, including the ending screen.`
                : `Hero ${hero}, Antihero ${anti}. Current lean: Everyman — both 20-point gates are still open. The finale file is still open.`);
        }
        if (mentor.score != null) {
            const gateMet = mentor.score >= mentor.threshold;
            if (summary.visiGood === true) {
                lines.push(`Mentor Score ${mentor.score}/${mentor.threshold}${gateMet ? ' meets the gate' : ' is below the gate'}, and the resolved Visi outcome is the hero path. Great work — now she knows where you live.`);
            } else if (summary.visiGood === false) {
                lines.push(`Mentor Score ${mentor.score}/${mentor.threshold}${gateMet ? ' meets the gate, but override flags sent Visi down the villain path' : ' is below the gate, and Visi is on the villain path'}. HR has enrolled you in a mandatory leadership webinar.`);
            } else {
                lines.push(`Mentor Score ${mentor.score}/${mentor.threshold}. Visi's resolved outcome is not present in this save.`);
            }
        }
        if (relationship === 'Blonde Blazer (Mandy)') {
            lines.push('Romance route: Mandy. You chose the emotionally stable option. HR is watching this arc.');
        } else if (relationship === 'Invisigal (Courtney)') {
            lines.push('Romance route: Courtney. HR has added a buddy system to the night shift.');
        } else if (relationship === 'Under HR Review') {
            lines.push('Both romance flags active. HR has escalated this to a committee that does not exist.');
        } else if (relationship === 'None') {
            lines.push('No active romance route. You are dating the job; the job asked for space.');
        }
        if (visiOutcome && /hero/i.test(visiOutcome)) {
            lines.push('Visi ended up a hero. Your mentor score is doing a lot of heavy lifting.');
        }
        if (team.invisigalGone) lines.push('You cut Invisigal. She took it about as well as a cat takes a bath.');
        if (team.newHire === 'Waterboy') lines.push('You hired Waterboy. Hydration matters. So does a background check.');
        if (team.newHire === 'Phenomaman') lines.push('You hired Phenomaman. The ego-to-hero ratio is under audit.');
        if (team.revealedIdentity) lines.push('You revealed your identity to the whole Z-Team. The mask budget just dropped to zero.');
        if (team.savedZTeamer === false) lines.push('You let the Z-Teamer go to the authorities. The forms were immaculate.');
        if (behavior.impulse.total && behavior.impulse.done.length >= 4) {
            lines.push(`${behavior.impulse.done.length}/${behavior.impulse.total} “heat of the moment” calls. Legal has framed the incident reports.`);
        }
        if (behavior.trust.total && behavior.trust.ratio >= 0.6) {
            lines.push(`Team trust ${behavior.trust.done.length}/${behavior.trust.total}. You are officially a “people person,” which is HR-speak for “please stop sharing your feelings.”`);
        }
        if (sweetExit.score != null && sweetExit.score >= sweetExit.threshold && relationship !== 'Invisigal (Courtney)') {
            lines.push(`Sweet Exit ${sweetExit.score}: enough romantic tension for a streaming series, yet here we are.`);
        }
        if (choices.narrative > 0) {
            lines.push(`${choices.narrative} dialogue choices logged. You use that dialogue wheel like it has a punch card.`);
        }
        if (!lines.length) lines.push('Insufficient data for a roast. HR will assume the worst.');
        return lines;
    }

    function buildDossierText() {
        if (!lastProfileSummary) return '';
        const s = lastProfileSummary;
        return [
            'SDN RECORDS DEPARTMENT — PERSONNEL FILE',
            `Robert ending: ${s.alignment.label} — ${s.alignment.description} (Hero ${s.alignment.hero ?? '—'}/${HERO_ENDING_THRESHOLD} · Antihero ${s.alignment.antihero ?? '—'}/${ANTIHERO_ENDING_THRESHOLD})`,
            `Mentor Score: ${s.mentor.score ?? '—'}/${s.mentor.threshold}`,
            `Sweet Exit: ${s.sweetExit.score ?? '—'}/${s.sweetExit.threshold}`,
            `Relationship: ${s.relationship ?? 'Unknown'}`,
            `Visi outcome: ${s.visiOutcome ?? 'Unknown'}`,
            `Impulse under pressure: ${s.behavior.impulse.done.length}/${s.behavior.impulse.total} (${s.behavior.impulse.label})`,
            `Team trust: ${s.behavior.trust.done.length}/${s.behavior.trust.total} (${s.behavior.trust.label})`,
            `Narrative choices: ${s.choices.narrative} (+${s.choices.technical} QTE)`,
            `HR verdict: ${currentHrVerdicts[currentVerdictIndex] ?? ''}`,
        ].join('\n');
    }

    function getRarestChoices(choices) {
        return (choices ?? [])
            .filter(choice => typeof choice.globalStats?.percent === 'number' && choice.text != null && !CHOICE_PLACEHOLDERS.has(choice.text))
            .sort((a, b) =>
                a.globalStats.percent - b.globalStats.percent ||
                (a.episode ?? 0) - (b.episode ?? 0) ||
                cleanChoiceText(a.text || '').localeCompare(cleanChoiceText(b.text || ''))
            );
    }

    function renderPlayerProfileCard(summary, stats, choices) {
        const pt = uiLanguage === 'pt-BR';
        const L = (en, ptText) => pt ? ptText : en;
        const narrativeChoices = (choices ?? []).filter(choice =>
            choice.text == null || !CHOICE_PLACEHOLDERS.has(choice.text)
        );
        const profile = buildPlayerProfile({ summary, stats, narrativeChoices });
        const tr = text => pt ? translateCoreText(text) : text;
        const axesHtml = profile.axes.map(axis => {
            const sideClass = side => axis.side === side ? ' is-chosen' : '';
            let evidence;
            if (axis.key === 'EI') {
                evidence = axis.side === '?'
                    ? L('Team trust checks are not present in this save.', 'Checagens de confiança da equipe ainda não aparecem neste save.')
                    : L(
                        `Team trust: ${axis.doneCount}/${axis.checksSeen} positive signals (${tr(axis.label)}).`,
                        `Confiança na equipe: ${axis.doneCount}/${axis.checksSeen} sinais positivos (${tr(axis.label)}).`
                    );
            } else if (axis.key === 'SN') {
                evidence = axis.avgRatio == null
                    ? L('Not enough rated choices to compare against their scene averages.', 'Escolhas avaliadas insuficientes para comparar com as médias da cena.')
                    : L(
                        `Avg pick ${axis.avgPick}% vs ${axis.avgNodePick}% scene average (${axis.avgRatio.toFixed(2)}× across ${axis.ratedPicks} choices).`,
                        `Média de escolha ${axis.avgPick}% vs ${axis.avgNodePick}% da média da cena (${axis.avgRatio.toFixed(2)}× em ${axis.ratedPicks} escolhas).`
                    );
            } else if (axis.key === 'TF') {
                if (axis.tied) {
                    evidence = L(
                        `Hero ${axis.hero} / Antihero ${axis.antihero} (tied — Shroud outcome missing).`,
                        `Herói ${axis.hero} / Anti-herói ${axis.antihero} (empatados — destino do Shroud ausente).`
                    );
                } else if (axis.hasAlignment) {
                    const shroudLabel = axis.finale === 1
                        ? L('Killed Shroud', 'Matou Shroud')
                        : axis.finale === 0 ? L('Spared Shroud', 'Poupou Shroud') : null;
                    evidence = L(
                        `Hero ${axis.hero ?? '—'} / Antihero ${axis.antihero ?? '—'}${shroudLabel ? ` · ${shroudLabel}` : ''}.`,
                        `Herói ${axis.hero ?? '—'} / Anti-herói ${axis.antihero ?? '—'}${shroudLabel ? ` · ${shroudLabel}` : ''}.`
                    );
                } else if (axis.finale === 1) {
                    evidence = L('Killed Shroud (no alignment counters found).', 'Matou Shroud (sem contadores de alinhamento).');
                } else if (axis.finale === 0) {
                    evidence = L('Spared Shroud (no alignment counters found).', 'Poupou Shroud (sem contadores de alinhamento).');
                } else {
                    evidence = L(
                        'Hero/Antihero counters and the Shroud outcome are not present in this save.',
                        'Contadores de Herói/Anti-herói e o destino do Shroud não estão presentes neste save.'
                    );
                }
            } else {
                evidence = axis.side === '?'
                    ? L('Impulse-under-pressure checks are not present in this save.', 'Checagens de impulso sob pressão não estão presentes neste save.')
                    : L(
                        `Impulse under pressure: ${axis.doneCount}/${axis.checksSeen} hot-headed calls (${tr(axis.label)}).`,
                        `Impulso sob pressão: ${axis.doneCount}/${axis.checksSeen} decisões explosivas (${tr(axis.label)}).`
                    );
            }
            const confidence = axis.tied
                ? L('tied', 'empatado')
                : axis.provisional
                    ? L('tendency', 'tendência')
                    : axis.confidence === 'thin'
                        ? L('thin margin', 'margem pequena')
                        : axis.confidence === 'unknown' ? L('no data', 'sem dados') : L('clearer', 'mais claro');
            const alignmentPts = (axis.hero ?? 0) + (axis.antihero ?? 0);
            const sample = axis.key === 'EI'
                ? L(`${axis.checksSeen}/${axis.checksTotal} trust checks`, `${axis.checksSeen}/${axis.checksTotal} checagens de confiança`)
                : axis.key === 'SN'
                    ? L(
                        `${axis.ratedPicks} rated pick${axis.ratedPicks === 1 ? '' : 's'}`,
                        `${axis.ratedPicks} ${axis.ratedPicks === 1 ? 'escolha avaliada' : 'escolhas avaliadas'}`
                    )
                    : axis.key === 'TF'
                        ? (axis.hero == null && axis.antihero == null && axis.hasFinale
                            ? L('finale choice', 'escolha do final')
                            : L(
                                `${alignmentPts} alignment pts${axis.hasFinale ? ' + finale' : ''}`,
                                `${alignmentPts} pts de alinhamento${axis.hasFinale ? ' + final' : ''}`
                            ))
                        : L(`${axis.checksSeen}/${axis.checksTotal} impulse checks`, `${axis.checksSeen}/${axis.checksTotal} checagens de impulso`);
            const axisTitleTr = tr(axis.title);
            const leftLabelTr = tr(axis.leftLabel);
            const rightLabelTr = tr(axis.rightLabel);
            const aria = pt
                ? `${axisTitleTr}: ${axis.left} ${leftLabelTr} versus ${axis.right} ${rightLabelTr}; ${axis.leftPct}% para ${axis.left}; resultado ${axis.side === '?' ? 'dados insuficientes' : axis.side}`
                : `${axis.left} ${axis.leftLabel} versus ${axis.right} ${axis.rightLabel}: ${axis.leftPct}% toward ${axis.left}, result ${axis.side === '?' ? 'not enough data' : axis.side}`;
            return `<div class="player-axis">
                <div class="player-axis-head">
                    <span class="player-axis-title">${escapeHtml(axis.title)}</span>
                    <span class="player-axis-side${sideClass(axis.left)}"><strong>${axis.left}</strong> ${escapeHtml(axis.leftLabel)}</span>
                    <span class="player-axis-side${sideClass(axis.right)}">${escapeHtml(axis.rightLabel)} <strong>${axis.right}</strong></span>
                    <span class="player-axis-sample player-axis-sample--${escapeHtml(axis.confidence)}">${escapeHtml(sample)} · ${escapeHtml(confidence)}</span>
                </div>
                <div class="player-axis-bar" role="img" aria-label="${escapeHtml(aria)}"><span style="width:${axis.leftPct}%"></span><i style="left:${axis.leftPct}%"></i></div>
                <div class="player-axis-evidence">${escapeHtml(evidence)}</div>
            </div>`;
        }).join('');
        const candidateHtml = profile.partial ? (() => {
            const shown = profile.candidateArchetypes.slice(0, 4);
            const rest = profile.candidateArchetypes.length - shown.length;
            const count = profile.candidateArchetypes.length;
            return `<div class="player-profile-candidates">
                <span class="player-profile-candidates-label">${escapeHtml(L(`${count} possible archetype${count === 1 ? '' : 's'}`, `${count} arquétipos possíveis`))}</span>
                ${shown.map(item => `<span class="player-candidate"><strong>${escapeHtml(item.name)}</strong><em>${escapeHtml(item.code)}</em></span>`).join('')}
                ${rest > 0 ? `<span class="player-candidate-more">${escapeHtml(L(`+${rest} more`, `+${rest} outros`))}</span>` : ''}
            </div>`;
        })() : '';
        return `<article class="analysis-card analysis-card--wide player-profile-card${profile.partial ? ' player-profile-card--partial' : ''}" id="playerProfileCard">
            <h3 class="analysis-kicker">Player persona // MBTI-inspired (fan-made)</h3>
            <div class="player-profile-grid">
                <div class="player-profile-code">
                    <div class="player-profile-label">Playstyle read</div>
                    <div class="player-profile-letters">${escapeHtml(profile.displayCode)}</div>
                    <div class="player-profile-archetype">${escapeHtml(profile.archetype.name)}</div>
                    <p class="player-profile-tagline">${escapeHtml(profile.archetype.tagline)}</p>
                    ${profile.partial ? `<div class="player-profile-coverage">${escapeHtml(L(`${profile.knownAxes}/4 axes detected`, `${profile.knownAxes}/4 eixos detectados`))}</div>` : ''}
                    <div class="player-profile-badge">Fan-made · not clinical</div>
                </div>
                <div class="player-profile-axes">${axesHtml}</div>
            </div>
            ${candidateHtml}
            <p class="player-profile-disclaimer">${escapeHtml(profile.disclaimer)}</p>
        </article>`;
    }

    function renderDebriefCard(summary, stats, choices) {
        const pt = uiLanguage === 'pt-BR';
        const L = (en, ptText) => pt ? ptText : en;
        const tr = text => pt ? translateCoreText(text) : text;
        const killed = numberOrNull(stats['BV_Robert Killed Shroud']);
        const completed = killed != null;
        const trophies = buildTrophies({ stats, choices, gameplay: allGameplay });
        const catalog = catalogProgress(getPlannerEntries(), choices);
        const narrative = (choices ?? []).filter(choice => choice.text == null || !CHOICE_PLACEHOLDERS.has(choice.text));
        const profile = buildPlayerProfile({ summary, stats, narrativeChoices: narrative });
        const rarest = getRarestChoices(choices)[0];
        const teamChanges = [];
        if (summary.team.termination) teamChanges.push(pt ? `Cortou ${summary.team.termination}` : `Cut ${summary.team.termination}`);
        if (summary.team.newHire) teamChanges.push(pt ? `Contratou ${summary.team.newHire}` : `Hired ${summary.team.newHire}`);
        const shroudText = summary.visiGood === false
            ? L('Visi killed Shroud', 'Visi matou Shroud')
            : killed === 1 ? L('Killed Shroud', 'Matou Shroud') : killed === 0 ? L('Spared Shroud', 'Poupou Shroud') : L('Unknown', 'Desconhecido');
        const visiText = summary.visiGood === true ? L('Hero path', 'Caminho de herói') : summary.visiGood === false ? L('Villain path', 'Caminho de vilã') : L('Unknown', 'Desconhecido');
        const alignmentLabel = summary.alignment.key === 'unknown' ? L('Unknown', 'Desconhecido') : tr(summary.alignment.label || 'Unknown');
        const relationshipText = summary.relationship === 'Blonde Blazer (Mandy)'
            ? 'Blonde Blazer (Mandy)'
            : summary.relationship === 'Invisigal (Courtney)'
                ? 'Invisigal (Courtney)'
                : summary.relationship === 'Under HR Review'
                    ? L('Under HR Review', 'Em revisão do RH')
                    : summary.relationship === 'None'
                        ? L('No romance', 'Sem romance')
                        : L('Unknown', 'Desconhecido');
        const tile = (label, value, note = '') => `<div class="debrief-tile">
            <span class="debrief-tile-label">${escapeHtml(label)}</span>
            <strong class="debrief-tile-value">${escapeHtml(value)}</strong>
            ${note ? `<span class="debrief-tile-note">${escapeHtml(note)}</span>` : ''}
        </div>`;
        const episodes = Object.keys(summary.choices?.byEpisode ?? {});
        const maxEpisode = Math.max(0, ...episodes.map(label => Number(String(label).replace(/\D/g, '')) || 0));
        const openSummary = L(
            `Run still open through Episode ${maxEpisode || '—'}; this report closes at the Episode 8 finale.`,
            `Turno em andamento até o Episódio ${maxEpisode || '—'}; este relatório fecha no final do Episódio 8.`
        );
        const completedSummary = L(
            `Run closed with the ${alignmentLabel} ending${summary.relationship && summary.relationship !== 'None' ? ` and ${relationshipText} route` : ''}.`,
            `Turno encerrado com final ${alignmentLabel}${summary.relationship && summary.relationship !== 'None' ? ` e rota ${relationshipText}` : ''}.`
        );
        const summaryLine = completed ? completedSummary : openSummary;

        const nextGroups = !completed ? collectNextStepGroups() : null;
        const nextActions = [];
        if (nextGroups) {
            for (const group of nextGroups.groups) {
                for (const row of group.rows) nextActions.push({ axis: group.axis, ...row });
            }
        }
        const canJump = episode => spoilerGuardEpisode === 'all' || episode <= spoilerGuardEpisode;
        const plannerJump = episode => {
            if (!canJump(episode)) {
                return `<span class="planner-next-locked">${escapeHtml(L(`raise spoiler guard to EP ${episode}`, `aumente o spoiler guard até EP ${episode}`))}</span>`;
            }
            return `<button type="button" class="btn-mini debrief-action" data-jump-tab="dialogue-choices" data-open-planner="true" data-jump-episode="${episode}">${escapeHtml(L(`Open EP ${episode}`, `Abrir EP ${episode}`))}</button>`;
        };
        const nextRow = row => `<li class="debrief-next-row"><span class="debrief-axis">${escapeHtml(row.axis)}</span><span class="debrief-next-text">${escapeHtml(row.episode ? `EP ${row.episode} · ${row.text}` : row.text)}</span>${row.episode ? plannerJump(row.episode) : ''}</li>`;
        const jumpButton = (tab, planner, label) => `<button type="button" class="btn-mini debrief-cta" data-jump-tab="${tab}"${planner ? ' data-open-planner="true"' : ''}>${escapeHtml(label)}</button>`;
        const progressHtml = !completed ? `<div class="debrief-progress">
                <div class="debrief-progress-head"><span>${escapeHtml(L('Run progress', 'Progresso do turno'))}</span><strong>EP ${Math.min(8, maxEpisode)}/8</strong></div>
                <div class="analysis-meter"><span style="width:${Math.round((Math.min(8, maxEpisode) / 8) * 100)}%"></span></div>
                <div class="debrief-progress-meta">${escapeHtml(L(`${narrative.length} choices logged · ${profile.knownAxes}/4 persona axes detected`, `${narrative.length} escolhas registradas · ${profile.knownAxes}/4 eixos de persona detectados`))}</div>
            </div>` : '';
        const nextTop = nextActions.slice(0, 3);
        const nextRest = nextActions.slice(3);
        const nextHtml = !completed ? `<div class="debrief-next">
                <div class="debrief-section-head">
                    <h4 class="analysis-kicker">${L('Next moves for this run', 'Próximos passos do turno')}</h4>
                    ${jumpButton('dialogue-choices', true, L('Open full planner', 'Abrir planejador completo'))}
                </div>
                ${nextActions.length
                    ? `<ul class="debrief-next-list">${nextTop.map(nextRow).join('')}</ul>${nextRest.length ? `<details class="debrief-more-actions"><summary>${escapeHtml(L(`Show all ${nextActions.length} next moves`, `Ver todos os ${nextActions.length} próximos passos`))}</summary><ul class="debrief-next-list">${nextRest.map(nextRow).join('')}</ul></details>` : ''}`
                    : `<p class="analysis-copy">${escapeHtml(L('No pending checkpoints for future episodes. Play the next episode and reload the save to refresh this briefing.', 'Nenhum marco pendente nos próximos episódios. Jogue o próximo episódio e recarregue o save para atualizar o resumo.'))}</p>`}
            </div>` : '';
        const forks = completed ? buildReplayForks(summary, stats) : [];
        const forkRow = fork => `<li><span class="debrief-axis">${escapeHtml(fork.episode)}</span><span><strong>${escapeHtml(tr(fork.label))}:</strong> ${escapeHtml(tr(fork.chosen))} <span class="debrief-alt">→ ${escapeHtml(tr(fork.alt))}</span></span></li>`;
        const topForks = forks.slice(0, 3);
        const restForks = forks.slice(3, 6);
        const postHtml = completed ? `<div class="debrief-post">
                <div class="debrief-section-head">
                    <h4 class="analysis-kicker">${L('Post-game // next run targets', 'Pós-jogo // alvos do próximo turno')}</h4>
                </div>
                <p class="analysis-copy">${escapeHtml(L('Flip these branches next shift to see what you missed.', 'Troque estes ramos no próximo turno para ver o que ficou de fora.'))}</p>
                ${forks.length
                    ? `<ul class="debrief-replay-list">${topForks.map(forkRow).join('')}</ul>${restForks.length ? `<details class="debrief-more-actions"><summary>${escapeHtml(L(`Show ${restForks.length} more target${restForks.length === 1 ? '' : 's'}`, `Ver mais ${restForks.length} ${restForks.length === 1 ? 'alvo' : 'alvos'}`))}</summary><ul class="debrief-replay-list">${restForks.map(forkRow).join('')}</ul></details>` : ''}`
                    : `<p class="analysis-copy">${escapeHtml(L('No branch flags on file for replay targets.', 'Nenhuma flag de ramificação para alvos de replay.'))}</p>`}
                <div class="debrief-cta-row">
                    ${jumpButton('dialogue-choices', true, L('Plan the next run', 'Planejar próximo turno'))}
                    ${jumpButton('trophy-case', false, L('See trophies', 'Ver troféus'))}
                    <button type="button" class="btn-mini debrief-cta" id="dashboardCompareBtn">${escapeHtml(L('Compare another save', 'Comparar outro save'))}</button>
                </div>
            </div>` : '';

        const mentorScore = summary.mentor.score;
        const mentorThreshold = summary.mentor.threshold;
        const mentorLine = mentorScore == null
            ? `<span class="debrief-gate-line">${escapeHtml(L('Mentor —', 'Mentor —'))}</span>`
            : `<span class="debrief-gate-line">Mentor ${mentorScore}/${mentorThreshold} <em class="${mentorScore >= mentorThreshold ? 'is-met' : 'is-short'}">${mentorScore >= mentorThreshold ? '✓' : `−${mentorThreshold - mentorScore}`}</em></span>`;
        const sweetScore = summary.sweetExit.score;
        const sweetThreshold = summary.sweetExit.threshold;
        const sweetName = L('Invisigal chemistry', 'Química com a Visi');
        const sweetLine = sweetScore == null
            ? `<span class="debrief-gate-line">${escapeHtml(`${sweetName} —`)}</span>`
            : `<span class="debrief-gate-line">${escapeHtml(sweetName)} ${sweetScore}/${sweetThreshold} <em class="${sweetScore >= sweetThreshold ? 'is-met' : 'is-short'}">${sweetScore >= sweetThreshold ? '✓' : `−${sweetThreshold - sweetScore}`}</em></span>`;
        const fact = (label, value) => `<span class="debrief-fact"><strong>${escapeHtml(label)}:</strong> ${escapeHtml(value)}</span>`;
        const rarestText = rarest ? tr(cleanChoiceText(rarest.text)) : null;
        const factsHtml = [
            fact(L('Romance', 'Romance'), relationshipText),
            fact(L('Team', 'Equipe'), teamChanges.join(' · ') || L('None', 'Nenhuma')),
            fact(L('Persona', 'Persona'), profile.displayCode),
            rarest ? fact(L('Rarest pick', 'Escolha mais rara'), `${rarestText} (${rarest.globalStats.percent}%)`) : '',
        ].filter(Boolean).join('');

        return `<article class="analysis-card analysis-card--wide debrief-card" id="runDebriefCard">
            <div class="debrief-head">
                <div>
                    <h3 class="analysis-kicker">${L('Run debrief // final performance review', 'Resumo do turno // avaliação de desempenho')}</h3>
                    <div class="analysis-headline">${completed ? L('Case closed', 'Turno encerrado') : L('Run in progress', 'Turno em andamento')}</div>
                    <p class="analysis-copy">${escapeHtml(summaryLine)}</p>
                </div>
                <div class="debrief-head-side">
                    <div class="debrief-stamp${completed ? ' is-closed' : ''}">${L(completed ? 'FILE CLOSED' : 'OPEN FILE', completed ? 'ARQUIVO FECHADO' : 'ARQUIVO ABERTO')}</div>
                    <button type="button" class="btn-mini debrief-plan-btn" data-jump-tab="dialogue-choices" data-open-planner="true">${escapeHtml(L('Plan target ending', 'Planejar final'))}</button>
                </div>
            </div>
            ${progressHtml}
            ${nextHtml}
            ${postHtml}
            <div class="debrief-grid">
                ${tile(
                    completed ? L('Ending', 'Final') : L('Ending lean', 'Tendência de final'),
                    alignmentLabel,
                    L(
                        `Hero ${summary.alignment.hero ?? '—'} / Antihero ${summary.alignment.antihero ?? '—'}`,
                        `Herói ${summary.alignment.hero ?? '—'} / Anti-herói ${summary.alignment.antihero ?? '—'}`
                    )
                )}
                <div class="debrief-tile debrief-tile--gates">
                    <span class="debrief-tile-label">${escapeHtml(L('Route gates', 'Metas de rota'))}</span>
                    ${mentorLine}
                    ${sweetLine}
                </div>
                ${tile(
                    L('Visi outcome', 'Resultado da Visi'),
                    visiText,
                    L(`Shroud: ${shroudText}`, `Shroud: ${shroudText}`)
                )}
                ${tile(
                    L('Collection', 'Coleção'),
                    `${trophies.counts.earned}/${trophies.counts.total} ${L('trophies', 'troféus')}`,
                    L(`${catalog.seen}/${catalog.total} catalog (${catalog.percent}%)`, `${catalog.seen}/${catalog.total} catálogo (${catalog.percent}%)`)
                )}
            </div>
            <div class="debrief-facts">${factsHtml}</div>
            <details class="debrief-more" id="debriefMore">
                <summary class="debrief-more-summary">
                    <span>
                        <span class="analysis-kicker">${L('More dossier details', 'Mais detalhes do dossiê')}</span>
                        <strong>${L('HR verdict and route archive', 'Veredito do RH e arquivo de rotas')}</strong>
                    </span>
                    <span class="profile-extras-toggle" aria-hidden="true"></span>
                </summary>
                <div class="debrief-more-body">
                    <div class="debrief-verdict hr-verdict-card">
                        <h4 class="analysis-kicker">${L('SDN HR verdict', 'Veredito do RH SDN')}</h4>
                        <blockquote class="hr-verdict-text" id="hrVerdictText">${escapeHtml(currentHrVerdicts[0] ?? '')}</blockquote>
                        <div class="hr-verdict-actions">
                            <button type="button" class="btn-mini" id="rerollVerdictBtn">↻ Re-roll HR verdict</button>
                            <button type="button" class="btn-mini" id="copyDossierBtn">Copy dossier</button>
                        </div>
                    </div>
                    ${renderRouteArchiveCard(summary, stats)}
                </div>
            </details>
        </article>`;
    }

    function renderReplayRadarCard(summary, stats, choices) {
        const pt = uiLanguage === 'pt-BR';
        const L = (en, ptText) => pt ? ptText : en;
        const forks = buildReplayForks(summary, stats);
        const progress = catalogProgress(getPlannerEntries(), choices);
        const rows = forks.map(fork => `<li class="replay-fork">
            <span class="replay-fork-ep">${escapeHtml(fork.episode)}</span>
            <div class="replay-fork-body">
                <span class="replay-fork-label">${escapeHtml(fork.label)}</span>
                <strong class="replay-fork-chosen">${escapeHtml(fork.chosen)}</strong>
                <span class="replay-fork-alt">${escapeHtml(fork.alt)}</span>
            </div>
        </li>`).join('');
        return `<article class="analysis-card analysis-card--wide replay-card" id="replayRadarCard">
            <h3 class="analysis-kicker">${L('Replay radar // unseen paths', 'Radar de replay // caminhos não vistos')}</h3>
            <p class="analysis-copy">${L('The major forks on file, plus how much of the catalog this run touched. Use it to pick the next shift.', 'Os principais pontos de virada registrados e o quanto do catálogo este turno percorreu. Use para escolher o próximo turno.')}</p>
            ${forks.length ? `<ul class="replay-forks">${rows}</ul>` : `<div class="analysis-empty">${L('No branch flags found yet. The plot is still warming up.', 'Nenhuma flag de ramificação ainda. A trama está esquentando.')}</div>`}
            <div class="replay-progress">
                <div class="replay-progress-head"><span>${L('Catalog seen', 'Catálogo visto')}</span><strong>${progress.seen} / ${progress.total} · ${progress.percent}%</strong></div>
                <div class="analysis-meter"><span style="width:${progress.percent}%"></span></div>
                <div class="analysis-split"><span>${L(`${progress.untested} options untested`, `${progress.untested} opções não testadas`)}</span><span>${L('One run never sees it all.', 'Um turno nunca vê tudo.')}</span></div>
            </div>
            <button type="button" class="btn-mini" data-jump-tab="dialogue-choices" data-open-planner="true">${L('Open Choice Planner', 'Abrir planejador de escolhas')}</button>
        </article>`;
    }

    function renderRouteArchiveCard(summary, stats) {
        const pt = uiLanguage === 'pt-BR';
        const L = (en, ptText) => pt ? ptText : en;
        const completed = numberOrNull(stats?.['BV_Robert Killed Shroud']) != null;
        const archive = buildRouteArchive(summary);
        const endingPt = { 'True Hero': 'Herói de verdade', Antihero: 'Anti-herói', Everyman: 'Homem comum' };
        const criteriaPt = {
            'Hero ≥ 20': 'Herói ≥ 20',
            'Antihero ≥ 20': 'Anti-herói ≥ 20',
            'Hero and Antihero both < 20': 'Herói e Anti-herói ambos < 20',
            'Kissed Blazer, or chose Mandy and didn’t back out': 'Beijou Blazer, ou escolheu Mandy e não recuou',
            'Leaned In + Visi hero path': 'Retribuiu a Visi + caminho de herói da Visi',
            'No active romance route': 'Nenhuma rota romântica ativa',
        };
        const item = (entry) => `<li class="archive-item${entry.current ? ' is-current' : ''}">
            <span class="archive-name">${escapeHtml(pt ? (endingPt[entry.label] || entry.label) : entry.label)}</span>
            <span class="archive-criteria">${escapeHtml(pt ? (criteriaPt[entry.criteria] || entry.criteria) : entry.criteria)}</span>
            ${entry.current ? `<span class="archive-current">${completed ? L('CURRENT', 'ATUAL') : L('CURRENT LEAN', 'TENDÊNCIA ATUAL')}</span>` : ''}
        </li>`;
        return `<article class="analysis-card analysis-card--wide archive-card" id="routeArchiveCard">
            <h3 class="analysis-kicker">${L('Ending & route archive', 'Arquivo de finais e rotas')}</h3>
            <p class="analysis-copy">${L('The verified outcomes on file. Your current run is flagged; the rest are the other folders worth pulling.', 'Os desfechos verificados. Seu turno atual está marcado; o resto são as outras pastas que valem puxar.')}</p>
            <div class="archive-grid">
                <div>
                    <div class="archive-heading">${L('Robert ending', 'Final do Robert')}</div>
                    <ul class="archive-list">${archive.endings.map(item).join('')}</ul>
                </div>
                <div>
                    <div class="archive-heading">${L('Romance route', 'Rota romântica')}</div>
                    <ul class="archive-list">${archive.romances.map(item).join('')}</ul>
                </div>
            </div>
            <p class="archive-note">${L(archive.tacticianNote, 'O final Tactician não é derivável dos dados do save.')}</p>
        </article>`;
    }

    function renderRecapCard(stats, choices) {
        const pt = uiLanguage === 'pt-BR';
        const L = (en, ptText) => pt ? ptText : en;
        const items = resolveJourneyItems(stats);
        const narrative = (choices ?? []).filter(choice => choice.text == null || !CHOICE_PLACEHOLDERS.has(choice.text));
        const episodes = Array.from({ length: 8 }, (_, index) => index + 1);
        const episodeHtml = episodes.map(number => {
            const label = `Episode ${number}`;
            const epItems = items.filter(item => episodeNumber(item.episode) === number).slice(0, 3);
            const fallbackChoices = epItems.length ? [] : narrative
                .filter(choice => choice.episode === number && choice.image)
                .slice(0, 2);
            const highlights = epItems.map(item => {
                const file = item.image ? item.image.split('/').pop() : '';
                const image = file ? `assets/img/choices/${file}` : '';
                return `<li class="recap-item">${image ? `<img src="${escapeHtml(image)}" alt="" loading="lazy" decoding="async">` : ''}<span>${escapeHtml(item.title)}</span></li>`;
            }).join('') + fallbackChoices.map(choice => {
                const text = cleanChoiceText(choice.text || '');
                return `<li class="recap-item">${choice.image ? `<img src="${escapeHtml(choice.image)}" alt="" loading="lazy" decoding="async">` : ''}<span><em>${L('Choice:', 'Escolha:')}</em> ${escapeHtml(text)}</span></li>`;
            }).join('');
            return `<div class="recap-episode">
                <div class="recap-episode-head"><span class="recap-ep">EP ${number}</span><span class="recap-quip">${escapeHtml(EPISODE_QUIPS[label] || '')}</span></div>
                ${highlights ? `<ul class="recap-list">${highlights}</ul>` : `<div class="recap-empty">${L('No key scene logged.', 'Nenhuma cena-chave registrada.')}</div>`}
            </div>`;
        }).join('');
        return `<details class="analysis-card analysis-card--wide recap-card" id="runRecapCard">
            <summary class="recap-summary">
                <span><span class="analysis-kicker">${L('Run in 8 scenes', 'Turno em 8 cenas')}</span><strong>${L('Story recap // open the case file', 'Resumo da história // abrir o caso')}</strong></span>
                <span class="recap-toggle">${L('Open', 'Abrir')}</span>
            </summary>
            <div class="recap-grid">${episodeHtml}</div>
        </details>`;
    }

    function renderProfileAnalysis(stats, choices) {
        const el = document.getElementById('tab-profile-analysis');
        if (!el) return;
        const summary = buildProfileSummary(stats, choices);
        lastProfileSummary = summary;
        currentHrVerdicts = buildHrVerdicts(summary);
        currentVerdictIndex = 0;
        refreshTickerLines();
        const pt = uiLanguage === 'pt-BR';
        const L = (en, ptText) => pt ? ptText : en;
        const narrative = (choices ?? []).filter(choice => choice.text == null || !CHOICE_PLACEHOLDERS.has(choice.text));
        const profile = buildPlayerProfile({ summary, stats, narrativeChoices: narrative });
        const archetypeName = pt ? translateCoreText(profile.archetype.name) : profile.archetype.name;

        el.innerHTML = `<div class="analysis-wrap">
            <div class="analysis-grid">
                ${renderDebriefCard(summary, stats, choices)}
                <details class="profile-persona-details" id="personaDetails">
                    <summary class="profile-persona-summary">
                        <span>
                            <span class="analysis-kicker">${escapeHtml(L('Style read // fan-made extra', 'Leitura de estilo // extra feito por fã'))}</span>
                            <strong>${escapeHtml(profile.displayCode)} · ${escapeHtml(archetypeName)}</strong>
                        </span>
                        <span class="profile-extras-toggle" aria-hidden="true"></span>
                    </summary>
                    <div class="profile-persona-body">${renderPlayerProfileCard(summary, stats, choices)}</div>
                </details>
                <details class="profile-extras" id="profileExtras">
                    <summary class="profile-extras-summary">
                        <span>
                            <span class="analysis-kicker">${L('Replay & extras', 'Replay e extras')}</span>
                            <strong>${L('Replay radar and 8-scene recap', 'Radar de replay e resumo em 8 cenas')}</strong>
                        </span>
                        <span class="recap-toggle profile-extras-toggle" aria-hidden="true"></span>
                    </summary>
                    <div class="analysis-grid profile-extras-grid">
                        ${renderReplayRadarCard(summary, stats, choices)}
                        ${renderRecapCard(stats, choices)}
                    </div>
                </details>
            </div>
        </div>`;
    }

    function renderTrophyCase() {
        const container = document.getElementById('tab-trophy-case');
        if (!container || !currentTrophyData) return;
        const { items, counts } = currentTrophyData;
        const pt = uiLanguage === 'pt-BR';
        const L = (en, ptText) => pt ? ptText : en;
        const filterButton = (value, label, count) =>
            `<button type="button" class="trophy-filter${trophyFilter === value ? ' active' : ''}" data-trophy-filter="${value}" aria-pressed="${trophyFilter === value}">${label} <span>${count}</span></button>`;
        const statusLabels = {
            earned: L('EARNED', 'GANHO'),
            locked: L('LOCKED', 'BLOQUEADO'),
            unknown: L('NOT IN SAVE', 'FORA DO SAVE'),
        };
        const statusSymbols = { earned: '★', locked: '×', unknown: '?' };
        const actionFor = item => {
            if (item.status === 'earned') return '';
            const choiceLike = item.category === 'Choice' || item.id === 'ACH_DONUT' || item.id === 'ACH_STORE';
            if (choiceLike) {
                return `<button type="button" class="btn-mini trophy-action" data-jump-tab="dialogue-choices" data-open-planner="true">${escapeHtml(L('Open choice planner', 'Abrir planejador de escolhas'))}</button>`;
            }
            if (item.category === 'Story') {
                return `<button type="button" class="btn-mini trophy-action" data-jump-tab="profile-analysis">${escapeHtml(L('Open shift summary', 'Abrir resumo do turno'))}</button>`;
            }
            return `<span class="trophy-live-note">${escapeHtml(L('Live gameplay trophy — the save alone cannot confirm it', 'Troféu de gameplay ao vivo — o save sozinho não confirma'))}</span><button type="button" class="btn-mini trophy-action" data-jump-tab="profile-analysis">${escapeHtml(L('Open shift summary', 'Abrir resumo do turno'))}</button>`;
        };
        const card = item => `<article class="trophy-card trophy-card--${item.status}" data-trophy-id="${escapeHtml(item.id)}">
                <div class="trophy-medal" aria-hidden="true">${statusSymbols[item.status] ?? '?'}</div>
                <div class="trophy-card-body">
                    <div class="trophy-meta">
                        <span class="trophy-category">${escapeHtml(item.category)}</span>
                        <span class="trophy-status">${statusLabels[item.status] ?? 'UNKNOWN'}</span>
                    </div>
                    <h4 class="trophy-name">${escapeHtml(item.title)}</h4>
                    <div class="trophy-requirement">${escapeHtml(item.requirement)}</div>
                    <p class="trophy-evidence">${escapeHtml(item.reason)}</p>
                    ${item.guideEn ? `<details class="trophy-guide"><summary>${escapeHtml(L('How to unlock', 'Como obter'))}</summary><p>${escapeHtml(L(item.guideEn, item.guidePt))}</p></details>` : ''}
                    ${actionFor(item) ? `<div class="trophy-card-actions">${actionFor(item)}</div>` : ''}
                </div>
            </article>`;
        const unknownItems = items.filter(item => item.status === 'unknown');
        const knownItems = items.filter(item => item.status !== 'unknown');
        const missingItems = items.filter(item => item.status !== 'earned');
        const filtered = trophyFilter === 'missing'
            ? missingItems
            : trophyFilter === 'unknown'
                ? unknownItems
                : trophyFilter === 'earned' || trophyFilter === 'locked'
                    ? knownItems.filter(item => item.status === trophyFilter)
                    : knownItems;
        const visibleLimit = 6;
        const visibleTrophies = filtered.slice(0, visibleLimit);
        const extraTrophies = filtered.slice(visibleLimit);
        const cards = filtered.length
            ? visibleTrophies.map(card).join('')
            : `<div class="analysis-empty">${L('No trophies in this filter.', 'Nenhum troféu neste filtro.')}</div>`;
        const extraCards = extraTrophies.length
            ? `<details class="trophy-more"><summary>${escapeHtml(L(`Show all ${filtered.length} trophies (+${extraTrophies.length})`, `Ver todos os ${filtered.length} troféus (+${extraTrophies.length})`))}</summary><div class="trophy-grid">${extraTrophies.map(card).join('')}</div></details>`
            : '';
        const unknownDetails = (trophyFilter === 'known') && unknownItems.length
            ? `<details class="trophy-unknown-details"><summary>${escapeHtml(L(`Not in save (${counts.unknown})`, `Fora do save (${counts.unknown})`))}</summary><div class="trophy-grid">${unknownItems.map(card).join('')}</div></details>`
            : '';
        const knownCount = counts.earned + counts.locked;
        container.innerHTML = `<div class="trophy-header">
                <div class="trophy-header-copy">
                    <div class="analysis-kicker">${L('SDN Trophy Case // Achievement Audit', 'Vitrine de Troféus SDN // Auditoria de Conquistas')}</div>
                    <h3 class="trophy-title">${L('What the save can prove', 'O que o save consegue provar')}</h3>
                    <p class="analysis-copy">${L('Official Dispatch trophies checked locally against save fields. Not a Steam or PSN sync; events the save does not record stay outside the save.', 'Troféus oficiais de Dispatch conferidos localmente contra campos do save. Não é sincronização com Steam ou PSN; eventos que o save não registra ficam fora do save.')}</p>
                    <p class="trophy-guide-hint">${L('Open “How to unlock” on any trophy for the step-by-step guide.', 'Abra “Como obter” em qualquer troféu para ver o passo a passo.')}</p>
                </div>
                <div class="trophy-summary" aria-label="${escapeHtml(L('Trophy summary', 'Resumo de troféus'))}">
                    <div class="trophy-count trophy-count--earned"><strong>${counts.earned}</strong><span>${L('Earned', 'Ganhos')}</span></div>
                    <div class="trophy-count trophy-count--locked"><strong>${counts.locked}</strong><span>${L('Locked', 'Bloqueados')}</span></div>
                    <div class="trophy-count trophy-count--unknown"><strong>${counts.unknown}</strong><span>${L('Not in save', 'Fora do save')}</span></div>
                </div>
            </div>
            <div class="trophy-filters" id="trophyFilters" role="group" aria-label="${escapeHtml(L('Filter trophies', 'Filtrar troféus'))}">
                ${filterButton('known', L('Known', 'Confirmados'), knownCount)}
                ${filterButton('missing', L('Missing', 'Faltando'), counts.locked + counts.unknown)}
                ${filterButton('earned', L('Earned', 'Ganhos'), counts.earned)}
                ${filterButton('locked', L('Locked', 'Bloqueados'), counts.locked)}
                ${filterButton('unknown', L('Not in save', 'Fora do save'), counts.unknown)}
            </div>
            <div class="trophy-grid" id="trophyGrid">${cards}</div>
            ${extraCards}
            ${unknownDetails}
            <div class="trophy-footnote">${L('Platinum requires all 35 other achievements. Community-choice and timed gameplay trophies depend on live game state, so the save alone cannot confirm them. Unlock guides checked against Polygon, TheGamer, games.gg, Tpose Gaming and Steam community guides (2025–2026).', 'O platina exige as outras 35 conquistas. Troféus de escolha comunitária e eventos com tempo dependem do estado ao vivo do jogo, então o save sozinho não confirma. Guias de desbloqueio conferidos no Polygon, TheGamer, games.gg, Tpose Gaming e guias da comunidade Steam (2025–2026).')}</div>`;
    }

    function renderTrophies(stats, choices, gameplay) {
        currentTrophyData = buildTrophies({ stats, choices, gameplay });
        renderTrophyCase();
    }

    function resetToUpload() {
        fileInput.value = '';
        fileInfoSection.classList.add('d-none');
        uploadZone.classList.remove('d-none');
        saveFinder?.classList.remove('d-none');
        linkBtn.classList.remove('d-none');
        errorDisplay.classList.add('d-none');
        document.querySelector('.hr-paper')?.classList.remove('has-fatal-error');
        searchInput.value = '';
        if (choiceSearch) choiceSearch.value = '';
        if (showQte) showQte.checked = false;
        if (plannerMode) plannerMode.checked = false;
        syncChoiceModeButtons();
        if (spoilerGuard) spoilerGuard.value = 'all';
        spoilerGuardEpisode = 'all';
        variablesTable.innerHTML = '';
        varCount.textContent = '0';
        for (const id of ['tab-career-milestones', 'tab-interpersonal', 'tab-profile-analysis', 'tab-trophy-case']) {
            const el = document.getElementById(id);
            if (el) el.innerHTML = '';
        }
        if (choicesList) choicesList.innerHTML = '';
        if (choiceEpisodeFilters) choiceEpisodeFilters.innerHTML = '';
        if (choicesCount) choicesCount.textContent = '0 choices';
        if (choicesContextSummary) choicesContextSummary.innerHTML = '';
        if (showContext) showContext.checked = false;
        if (onlyContext) onlyContext.checked = false;
        if (onlySpecificImage) onlySpecificImage.checked = false;
        if (choiceSpeakerFilter) choiceSpeakerFilter.value = 'all';
        if (choiceSort) choiceSort.value = 'chronological';
        if (compareInput) compareInput.value = '';
        closeComparePanel();
        closeLightbox();
        allStats = {};
        allChoices = [];
        allGameplay = null;
        currentTrophyData = null;
        trophyFilter = 'known';
        updateSkipLink();
        selectedChoiceEpisode = 'all';
        currentHrVerdicts = [];
        currentVerdictIndex = 0;
        lastProfileSummary = null;
        milestoneEpisodeFilter = 'all';
        milestoneCollapsedEpisodes.clear();
        currentJourneyItems = [];
        statsQueryFilter = '';
        statsTypeFilter = 'all';
        statsSortKey = 'name';
        statsSortDir = 1;
        renderStatsFilterChips();
        refreshTickerLines();
        history.replaceState(null, '', window.location.pathname);
    }

    function revealBootFooter() {
        document.documentElement.classList.remove('boot');
    }

    async function loadFromPermalink() {
        const encoded = new URLSearchParams(window.location.search).get('s');
        if (!encoded) { revealBootFooter(); return; }

        let decoded;
        try { decoded = atob(encoded); } catch { revealBootFooter(); return; }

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

        if (!Object.keys(stats).length) { revealBootFooter(); return; }

        let choices = [];
        try {
            choices = await decodeChoiceIds(segments.c ?? '');
        } catch {
            choices = [];
        }

        allStats = stats;
        allChoices = choices;
        allGameplay = null;
        trophyFilter = 'known';
        fileNameEl.textContent = 'permalink';
        fileSizeEl.textContent = '—';
        uploadZone.classList.add('d-none');
        saveFinder?.classList.add('d-none');
        fileInfoSection.classList.remove('d-none');
        updateSkipLink();
        renderProfile(stats);
        resetStatsView();
        renderJourney(stats);
        renderChoices(choices);
        renderProfileAnalysis(stats, choices);
        renderTrophies(stats, choices, null);
        announceStatus(uiLanguage === 'pt-BR' ? 'Save carregado pelo link permanente.' : 'Save loaded from permalink.');
        paperTitle?.focus({ preventScroll: true });
        revealBootFooter();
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
            ? await encodeChoiceIds(choices)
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
        showToast('Dossier exported. File it in triplicate.');
    }

    function buildMarkdownDossier() {
        if (!lastProfileSummary) return '';
        const s = lastProfileSummary;
        const lines = [
            '# SDN Records Department — Personnel File',
            '',
            `- Source: ${fileNameEl.textContent || 'unknown'}`,
            `- Robert ending: ${s.alignment.label} — ${s.alignment.description} (Hero ${s.alignment.hero ?? '—'}/${HERO_ENDING_THRESHOLD} · Antihero ${s.alignment.antihero ?? '—'}/${ANTIHERO_ENDING_THRESHOLD})`,
            `- Mentor Score: ${s.mentor.score ?? '—'}/${s.mentor.threshold}`,
            `- Sweet Exit: ${s.sweetExit.score ?? '—'}/${s.sweetExit.threshold}`,
            `- Relationship: ${s.relationship ?? 'Unknown'}`,
            `- Visi outcome: ${s.visiOutcome ?? 'Unknown'}`,
            `- HR verdict: ${currentHrVerdicts[currentVerdictIndex] ?? ''}`,
            '',
            '## Dialogue choices',
        ];
        const narrative = allChoices.filter(c => c.text == null || !CHOICE_PLACEHOLDERS.has(c.text));
        if (!narrative.length) lines.push('', '_No narrative dialogue choices loaded._');
        const byEpisode = new Map();
        for (const choice of narrative) {
            if (!byEpisode.has(choice.episode)) byEpisode.set(choice.episode, []);
            byEpisode.get(choice.episode).push(choice);
        }
        for (const episode of [...byEpisode.keys()].sort((a, b) => a - b)) {
            lines.push('', `### Episode ${episode || 'Other'}`);
            for (const choice of byEpisode.get(episode)) {
                const picked = cleanChoiceText(choice.text || `Unknown (${choice.optionId})`);
                lines.push(`- **You picked:** ${picked}`);
                if (choice.context) lines.push(`  - ${formatSpeaker(choice.speaker)}: ${cleanChoiceText(choice.context)}`);
                if (choice.globalStats) lines.push(`  - Global: ${choice.globalStats.text || `${choice.globalStats.percent}% of players picked this.`}`);
            }
        }
        return lines.join('\n');
    }

    function downloadMarkdown() {
        if (!lastProfileSummary) return;
        const blob = new Blob([buildMarkdownDossier()], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'dispatch-dossier.md';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 0);
        showToast('Markdown dossier exported. HR prefers bullet points.');
    }

    function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 3) {
        const words = String(text || '').split(/\s+/).filter(Boolean);
        const lines = [];
        let line = '';
        for (const word of words) {
            const test = line ? `${line} ${word}` : word;
            if (ctx.measureText(test).width > maxWidth && line) {
                lines.push(line);
                line = word;
                if (lines.length >= maxLines) break;
            } else {
                line = test;
            }
        }
        if (line && lines.length < maxLines) lines.push(line);
        lines.forEach((item, index) => ctx.fillText(item, x, y + index * lineHeight));
        return lines.length;
    }

    function downloadProfileCardPng() {
        if (!lastProfileSummary) return;
        const pt = uiLanguage === 'pt-BR';
        const L = (en, ptText) => pt ? ptText : en;
        const tr = text => pt ? translateCoreText(text) : text;
        const s = lastProfileSummary;
        const dossier = document.getElementById('pfDossierNo')?.textContent || '—';
        const killed = numberOrNull(allStats['BV_Robert Killed Shroud']);
        const narrative = (allChoices ?? []).filter(choice => choice.text == null || !CHOICE_PLACEHOLDERS.has(choice.text));
        const profile = buildPlayerProfile({ summary: s, stats: allStats, narrativeChoices: narrative });
        const catalog = catalogProgress(getPlannerEntries(), allChoices);
        const endingText = s.alignment.key === 'unknown' ? L('Unknown', 'Desconhecido') : tr(s.alignment.label || 'Unknown');
        const relationshipText = s.relationship === 'Blonde Blazer (Mandy)'
            ? 'Blonde Blazer (Mandy)'
            : s.relationship === 'Invisigal (Courtney)'
                ? 'Invisigal (Courtney)'
                : s.relationship === 'Under HR Review'
                    ? L('Under HR Review', 'Em revisão do RH')
                    : s.relationship === 'None'
                        ? L('No romance', 'Sem romance')
                        : L('Unknown', 'Desconhecido');
        const visiText = s.visiGood === true ? L('Hero path', 'Caminho de herói') : s.visiGood === false ? L('Villain path', 'Caminho de vilã') : L('Unknown', 'Desconhecido');
        const shroudText = s.visiGood === false
            ? L('Visi killed Shroud', 'Visi matou Shroud')
            : killed === 1 ? L('Killed Shroud', 'Matou Shroud') : killed === 0 ? L('Spared Shroud', 'Poupou Shroud') : L('Unknown', 'Desconhecido');
        const personaText = `${profile.displayCode} · ${tr(profile.archetype.name)}`;
        const trophyText = currentTrophyData ? `${currentTrophyData.counts.earned}/${currentTrophyData.counts.total}` : '—';
        const trustText = s.behavior.trust.total ? `${s.behavior.trust.done.length}/${s.behavior.trust.total}` : '—';
        const impulseText = s.behavior.impulse.total ? `${s.behavior.impulse.done.length}/${s.behavior.impulse.total}` : '—';

        const canvas = document.createElement('canvas');
        canvas.width = 1200;
        canvas.height = 630;
        const ctx = canvas.getContext('2d');
        if (!ctx) { showToast('Canvas unavailable in this browser.'); return; }

        const render = () => {
            // Comic-HUD background
            ctx.fillStyle = '#28524e';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.strokeStyle = 'rgba(0,0,0,0.14)';
            ctx.lineWidth = 18;
            for (let x = -630; x < canvas.width + 40; x += 42) {
                ctx.beginPath();
                ctx.moveTo(x, canvas.height);
                ctx.lineTo(x + 630, 0);
                ctx.stroke();
            }

            // Paper card
            ctx.fillStyle = '#f3e3bd';
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 6;
            ctx.fillRect(44, 34, 1112, 560);
            ctx.strokeRect(44, 34, 1112, 560);

            // Header strip
            ctx.fillStyle = '#102529';
            ctx.fillRect(44, 34, 1112, 86);
            const setFont = (weight, size, family) => { ctx.font = `${weight} ${size}px ${family}`; };
            const fitSize = (text, maxWidth, weight, startSize, family, minSize = 10) => {
                let size = startSize;
                do {
                    setFont(weight, size, family);
                    if (ctx.measureText(String(text)).width <= maxWidth) break;
                    size -= 1;
                } while (size > minSize);
                return size;
            };
            const fillFit = (text, x, y, maxWidth, weight, startSize, family, color, minSize = 10) => {
                const value = String(text);
                const size = fitSize(value, maxWidth, weight, startSize, family, minSize);
                ctx.fillStyle = color;
                setFont(weight, size, family);
                ctx.fillText(value, x, y);
            };
            fillFit('SDN RECORDS DEPARTMENT // PERSONNEL FILE', 78, 74, 1030, 900, 20, 'Orbitron, Arial Black, sans-serif', '#ffaa00', 12);
            fillFit(`${L('DISPATCH SAVE PROFILE', 'FICHA DE SAVE DE DISPATCH')} · ${L('DOSSIER', 'DOSSIÊ')} ${dossier}`, 78, 101, 1030, 600, 13, '"Share Tech Mono", monospace', '#cfeaff', 9);

            // Left: ending + run ledger
            setFont(900, 11, '"Share Tech Mono", monospace');
            ctx.fillStyle = '#6c5127';
            ctx.fillText(L('ROBERT ENDING', 'FINAL DO ROBERT'), 78, 160);
            fillFit(endingText.toUpperCase(), 78, 198, 590, 900, 34, 'Orbitron, Arial Black, sans-serif', '#17110a', 18);
            setFont(600, 13, '"Share Tech Mono", monospace');
            ctx.fillStyle = '#3d2c14';
            wrapCanvasText(ctx, tr(s.alignment.description || ''), 78, 224, 585, 19, 2);

            ctx.save();
            ctx.strokeStyle = '#c9b78f';
            ctx.lineWidth = 2;
            ctx.setLineDash([6, 5]);
            ctx.beginPath();
            ctx.moveTo(78, 268);
            ctx.lineTo(668, 268);
            ctx.stroke();
            ctx.restore();

            const block = (label, value, x, y, maxW = 276) => {
                setFont(900, 10, '"Share Tech Mono", monospace');
                ctx.fillStyle = '#6c5127';
                ctx.fillText(label.toUpperCase(), x, y);
                fillFit(value, x, y + 22, maxW, 700, 16, '"Share Tech Mono", monospace', '#17110a', 10);
            };
            const rowsY = [300, 354, 408];
            block(L('Hero / Antihero', 'Herói / Anti-herói'), `${s.alignment.hero ?? '—'} / ${s.alignment.antihero ?? '—'}`, 78, rowsY[0]);
            block(L('Mentor / Sweet Exit', 'Nota de Mentor / Química com a Visi'), `${s.mentor.score ?? '—'}/${s.mentor.threshold} · ${s.sweetExit.score ?? '—'}/${s.sweetExit.threshold}`, 384, rowsY[0]);
            block(L('Romance', 'Romance'), relationshipText, 78, rowsY[1]);
            block(L('Visi outcome', 'Resultado da Visi'), visiText, 384, rowsY[1]);
            block(L('Shroud fate', 'Destino do Shroud'), shroudText, 78, rowsY[2]);
            block(L('Persona', 'Persona'), personaText, 384, rowsY[2]);

            const leftChips = `${L('Trophies', 'Troféus')}: ${trophyText}  ·  ${L('Trust', 'Confiança')}: ${trustText}  ·  ${L('Impulse', 'Impulso')}: ${impulseText}`;
            fillFit(leftChips, 78, 488, 588, 700, 12, '"Share Tech Mono", monospace', '#54442e', 9);
            const leftChips2 = `${L('Catalog seen', 'Catálogo visto')}: ${catalog.seen}/${catalog.total} (${catalog.percent}%)  ·  ${L('Choices', 'Escolhas')}: ${narrative.length}  ·  ${profile.knownAxes}/4 ${L('axes', 'eixos')}`;
            fillFit(leftChips2, 78, 514, 588, 700, 12, '"Share Tech Mono", monospace', '#54442e', 9);

            // Right: HR verdict dark card
            ctx.fillStyle = '#17110a';
            ctx.fillRect(704, 146, 420, 398);
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 4;
            ctx.strokeRect(704, 146, 420, 398);
            setFont(900, 13, '"Share Tech Mono", monospace');
            ctx.fillStyle = '#ffaa00';
            ctx.fillText(L('SDN HR VERDICT', 'VEREDITO DO RH SDN'), 732, 182);
            setFont(700, 15, '"Share Tech Mono", monospace');
            ctx.fillStyle = '#fffdf6';
            const verdict = currentHrVerdicts[currentVerdictIndex] || L('Insufficient data for a roast. HR will assume the worst.', 'Dados insuficientes para uma zoeira. O RH vai assumir o pior.');
            wrapCanvasText(ctx, verdict, 732, 216, 362, 23, 8);

            const rightChips = L('Local-only parse · no upload · no analytics', 'Leitura local · sem upload · sem analytics');
            fillFit(rightChips, 732, 516, 362, 600, 11, '"Share Tech Mono", monospace', '#e7d5ac', 8);

            // Footer
            ctx.textAlign = 'center';
            fillFit(
                L('Fan-made local save analysis · not affiliated with AdHoc Studio · no save file included', 'Análise local feita por fã · sem vínculo com a AdHoc Studio · nenhum arquivo de save incluído'),
                600, 618, 1100, 600, 11.5, '"Share Tech Mono", monospace', '#cfeaff', 8
            );
            ctx.textAlign = 'left';

            canvas.toBlob(blob => {
                if (!blob) { showToast('PNG export failed. HR blames browser permissions.'); return; }
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'dispatch-profile-card.png';
                document.body.appendChild(a);
                a.click();
                a.remove();
                setTimeout(() => URL.revokeObjectURL(url), 0);
                showToast('Profile card exported as PNG. No save file included.');
            }, 'image/png');
        };

        if (document.fonts?.ready) document.fonts.ready.then(render).catch(render);
        else render();
    }

    async function processCompareFile(file) {
        if (!file) return;
        if (!file.name.toLowerCase().endsWith('.sav')) {
            showToast('Compare needs a Dispatch .sav file. Try one with fewer mysteries.');
            return;
        }
        if (file.size > 50 * 1024 * 1024) {
            showToast('That comparison file is too large to be a Dispatch save.');
            return;
        }
        try {
            blinkLED(350);
            const { stats, choices } = await parseSaveFile(file);
            compareSave = { fileName: file.name, stats, choices };
            renderComparePanel();
            showToast(`Compared with ${file.name}. Differences filed as evidence.`);
        } catch (err) {
            showToast(`Comparison failed: ${err?.message || String(err)}`);
        }
    }

    function closeComparePanel() {
        compareSave = null;
        if (comparePanel) {
            comparePanel.classList.add('d-none');
            comparePanel.innerHTML = '';
        }
    }

    function renderComparePanel(silent = false) {
        if (!comparePanel) return;
        if (!compareSave) {
            closeComparePanel();
            return;
        }
        const pt = uiLanguage === 'pt-BR';
        const L = (en, ptText) => pt ? ptText : en;
        const statKeys = [...new Set([...Object.keys(allStats), ...Object.keys(compareSave.stats)])].sort();
        const changedStats = statKeys.filter(key => (allStats[key] ?? null) !== (compareSave.stats[key] ?? null));
        const keyOf = c => `${c.node || ''}:${c.optionId}`;
        const currentChoices = new Map(allChoices.map(c => [keyOf(c), c]));
        const otherChoices = new Map(compareSave.choices.map(c => [keyOf(c), c]));
        const onlyInOther = [...otherChoices.entries()].filter(([k]) => !currentChoices.has(k)).map(([, c]) => c);
        const onlyInCurrent = [...currentChoices.entries()].filter(([k]) => !otherChoices.has(k)).map(([, c]) => c);
        const statRows = changedStats.map(key => `<tr><td><code>${escapeHtml(sanitizeName(key))}</code></td><td>${escapeHtml(String(allStats[key] ?? '—'))}</td><td>${escapeHtml(String(compareSave.stats[key] ?? '—'))}</td></tr>`).join('');
        const choiceList = (items, className) => items.length
            ? `<ul class="compare-choice-list ${className}">${items.map(c => {
                const label = cleanChoiceText(c.text || L(`Unknown (${c.optionId})`, `Desconhecida (${c.optionId})`));
                const ep = c.episode ? `EP ${c.episode}` : L('Other', 'Outro');
                return `<li><span class="analysis-signal-ep">${escapeHtml(ep)}</span> ${escapeHtml(label)}</li>`;
            }).join('')}</ul>`
            : `<div class="analysis-empty">${L('None.', 'Nenhuma.')}</div>`;
        const statChangeLabel = pt
            ? `${changedStats.length} ${changedStats.length === 1 ? 'estatística alterada' : 'estatísticas alteradas'}`
            : `${changedStats.length} stat change${changedStats.length === 1 ? '' : 's'}`;
        const onlyOtherLabel = pt
            ? `${onlyInOther.length} ${onlyInOther.length === 1 ? 'escolha só em' : 'escolhas só em'} ${compareSave.fileName}`
            : `${onlyInOther.length} choice${onlyInOther.length === 1 ? '' : 's'} only in ${compareSave.fileName}`;
        const onlyCurrentLabel = pt
            ? `${onlyInCurrent.length} ${onlyInCurrent.length === 1 ? 'escolha só no' : 'escolhas só no'} save atual`
            : `${onlyInCurrent.length} choice${onlyInCurrent.length === 1 ? '' : 's'} only in current`;
        comparePanel.innerHTML = `<div class="compare-head">
                <div>
                    <div class="analysis-kicker">${L('Save comparison', 'Comparação de saves')}</div>
                    <div class="compare-title">${escapeHtml(fileNameEl.textContent || L('Current save', 'Save atual'))} <span>vs</span> ${escapeHtml(compareSave.fileName)}</div>
                </div>
                <button type="button" class="btn-mini" id="compareCloseBtn" aria-label="${L('Close comparison', 'Fechar comparação')}">✕ ${L('Close', 'Fechar')}</button>
            </div>
            <div class="compare-summary">
                <span class="analysis-summary-pill">${escapeHtml(statChangeLabel)}</span>
                <span class="analysis-summary-pill">${escapeHtml(onlyOtherLabel)}</span>
                <span class="analysis-summary-pill">${escapeHtml(onlyCurrentLabel)}</span>
            </div>
            <div class="compare-grid">
                <div>
                    <div class="analysis-kicker">${L('Changed stats', 'Estatísticas alteradas')}</div>
                    ${changedStats.length ? `<div class="table-scroll"><table class="compare-table"><thead><tr><th>${L('Stat', 'Estatística')}</th><th>${L('Current', 'Atual')}</th><th>${L('Other', 'Outro')}</th></tr></thead><tbody>${statRows}</tbody></table></div>` : `<div class="analysis-empty">${L('No stat differences. Eerily consistent.', 'Nenhuma diferença nas estatísticas. Estranhamente consistente.')}</div>`}
                </div>
                <div>
                    <div class="analysis-kicker">${L('Only in', 'Só em')} ${escapeHtml(compareSave.fileName)}</div>
                    ${choiceList(onlyInOther, 'is-added')}
                    <div class="analysis-kicker compare-kicker-gap">${L('Only in current save', 'Só no save atual')}</div>
                    ${choiceList(onlyInCurrent, 'is-removed')}
                </div>
            </div>`;
        comparePanel.classList.remove('d-none');
        comparePanel.tabIndex = -1;
        if (!silent) {
            comparePanel.scrollIntoView({ block: 'start', behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ? 'auto' : 'smooth' });
            comparePanel.focus({ preventScroll: true });
            announceStatus(L(`Comparison loaded with ${compareSave.fileName}.`, `Comparação carregada com ${compareSave.fileName}.`));
        }
    }

    function refreshTickerLines() {
        const pt = uiLanguage === 'pt-BR';
        const lines = [...(pt ? BASE_TICKER_LINES_PT : BASE_TICKER_LINES)];
        const summary = lastProfileSummary;
        if (summary) {
            const { alignment, mentor, relationship, team, choices } = summary;
            if (alignment.heroShare != null) {
                lines.push(pt
                    ? `Herói ${alignment.hero ?? 0} / Anti-herói ${alignment.antihero ?? 0}. O RH chama a diferença de “branding”.`
                    : `Hero ${alignment.hero ?? 0} / Antihero ${alignment.antihero ?? 0}. PR calls the margin “branding.”`);
            }
            if (mentor.score != null) {
                lines.push(pt
                    ? (mentor.meetsThreshold
                        ? `Nota de Mentor ${mentor.score}/${mentor.threshold}. A Visi está heroína agora; pare de levar o crédito.`
                        : `Nota de Mentor ${mentor.score}/${mentor.threshold}. O RH recomenda ler um livro de liderança, ou pelo menos segurar um.`)
                    : (mentor.meetsThreshold
                        ? `Mentor Score ${mentor.score}/${mentor.threshold}. Visi is heroic now; please stop taking credit.`
                        : `Mentor Score ${mentor.score}/${mentor.threshold}. HR recommends reading a leadership book, or at least holding one.`));
            }
            if (relationship) {
                const relPt = { 'Blonde Blazer (Mandy)': 'ensolarado com a Mandy', 'Invisigal (Courtney)': 'nublado com a Courtney', 'Under HR Review': 'em revisão do RH', 'None': 'sem rota ativa' }[relationship] || 'indefinido';
                lines.push(pt
                    ? `Plantão de relacionamentos: ${relPt}. Atualize seu contato de emergência e seu terapeuta.`
                    : `Romance desk: ${relationship}. Please update your emergency contact and your therapist.`);
            }
            if (team.newHire === 'Waterboy') lines.push(pt ? 'Waterboy contratado. Hidratação +400%; lucro do bebedouro dispara.' : 'Waterboy hired. Hydration up 400%; water cooler profits soar.');
            if (team.invisigalGone) lines.push(pt ? 'Invisigal cortada do Z-Team. A copa nunca ficou tão silenciosa.' : 'Invisigal cut from Z-Team. The break room has never been quieter.');
            if (choices.narrative > 0) lines.push(pt ? `${choices.narrative} escolhas de diálogo registradas. Testemunhas descrevem a conversa como “muita coisa”.` : `${choices.narrative} dialogue choices logged. Witnesses describe the conversation as “a lot.”`);
        }
        tickerLines = lines;
        if (tickerIndex >= tickerLines.length) tickerIndex = 0;
        if (tickerText) tickerText.textContent = tickerLines[tickerIndex];
    }

    function showNextTickerHeadline() {
        if (!tickerLines.length) return;
        tickerIndex = (tickerIndex + 1) % tickerLines.length;
        if (tickerText) {
            tickerText.textContent = tickerLines[tickerIndex];
            tickerText.classList.remove('is-ticking');
            void tickerText.offsetWidth;
            tickerText.classList.add('is-ticking');
        }
    }

    function cycleJobTitle() {
        const titles = uiLanguage === 'pt-BR' ? JOB_TITLE_VARIANTS_PT : JOB_TITLE_VARIANTS;
        titleVariantIndex = (titleVariantIndex + 1) % titles.length;
        if (dispatchSubtitle) {
            dispatchSubtitle.textContent = titles[titleVariantIndex];
            dispatchSubtitle.classList.remove('is-changing');
            void dispatchSubtitle.offsetWidth;
            dispatchSubtitle.classList.add('is-changing');
        }
        showToast(uiLanguage === 'pt-BR' ? 'Cargo atualizado. Salário continua o mesmo.' : 'Job title updated. Pay grade unchanged.', 2200);
    }

    function showRandomHrMemo() {
        const pt = uiLanguage === 'pt-BR';
        const pool = pt ? [
            'MEMORANDO RH: Sua ficha foi revisada. Legalmente não vimos nada. Espiritualmente vimos tudo.',
            'MEMORANDO RH: “O save me obrigou” não é defesa em nenhuma jurisdição.',
            'MEMORANDO RH: A máquina de café é um recurso compartilhado. Sua dignidade também.',
            'MEMORANDO RH: Pare de responder para todos na thread do Z-Team. Sabemos que foi você.',
            'MEMORANDO RH: Sua avaliação de desempenho está marcada. Traga provas, ou pelo menos uma história plausível.',
        ] : [
            'HR MEMO: Your file has been reviewed. Legally we saw nothing. Spiritually we saw everything.',
            'HR MEMO: “The save file made me do it” is not a defense in any jurisdiction.',
            'HR MEMO: The coffee machine is a shared resource. So is your dignity.',
            'HR MEMO: Please stop replying-all to the Z-Team thread. We know you did it.',
            'HR MEMO: Your performance review is scheduled. Bring proof, or at least a plausible story.',
        ];
        const summary = lastProfileSummary;
        if (summary) {
            const verdicts = buildHrVerdicts(summary);
            if (verdicts.length) pool.push(`${pt ? 'MEMORANDO RH' : 'HR MEMO'}: ${verdicts[Math.floor(Math.random() * verdicts.length)]}`);
            if (summary.relationship) pool.push(pt
                ? `MEMORANDO RH: Status do relacionamento: ${summary.relationship}. Pare de transformar isso em problema do prédio.`
                : `HR MEMO: Relationship status: ${summary.relationship}. Please stop making it the building’s problem.`);
            if (summary.team.newHire) pool.push(pt
                ? `MEMORANDO RH: ${summary.team.newHire} foi uma decisão de contratação. O RH está usando essa palavra com generosidade.`
                : `HR MEMO: ${summary.team.newHire} was a hiring decision. HR is using that word loosely.`);
            if (summary.mentor.score != null) pool.push(pt
                ? `MEMORANDO RH: Nota de Mentor ${summary.mentor.score}. Já vimos piores. Não com frequência, mas já vimos.`
                : `HR MEMO: Mentor Score ${summary.mentor.score}. We’ve seen worse. Not often, but we’ve seen it.`);
        }
        let idx = Math.floor(Math.random() * pool.length);
        if (pool.length > 1 && idx === lastMemoIndex) idx = (idx + 1) % pool.length;
        lastMemoIndex = idx;
        showToast(pool[idx], 5200);
    }

    const UI_TEXT = {
        en: {
            title: 'Dispatch Save File Viewer & Choices Tracker — SDN Records Department',
            subtitle: 'Save File Analyzer',
            eyebrow: 'SDN RECORDS DEPARTMENT // PERSONNEL DIVISION',
            tagline: 'CAREER MILESTONES · RELATIONSHIPS · TROPHY CASE · DIALOGUE CHOICES · EPISODES 1–8',
            hrMemo: '&#x260E; HR memo',
            titleCycle: '&#x21BB; Job title',
            next: 'next &rarr;',
            saveHint: 'Where are my save files?',
            saveLocation: 'Save file location',
            saveNote: 'Drop any SaveSlot0.sav–SaveSlot3.sav file. Files are parsed locally in your browser.',
            permalink: 'Permalink',
            copyLink: 'Copy link',
            link: '&#x1F517; Link',
            export: '&#x2913; Export &#x25BE;',
            exportJson: '&#x2913; JSON',
            md: '&#x2913; MD',
            png: '&#x1F5BC; PNG',
            print: '&#x2399; Print',
            compare: '&#x21C4; Compare',
            eject: '&#x23CF; Eject',
            dept: 'SDN Records Department : Personnel Division',
            paperTitle: 'PERSONNEL FILE',
            labels: ['Mentor Score', 'Hero / Antihero', 'Sweet Exit', 'Terminations', 'New Hires', 'Interoffice Relationships'],
            tabs: { 'career-milestones': 'Career Milestones', interpersonal: 'Interpersonal', 'profile-analysis': 'Summary', 'trophy-case': 'Trophy Case', 'dialogue-choices': 'Dialogue Choices', 'official-use-only': 'Advanced' },
            modeMine: 'My choices',
            modePlanner: 'Catalog + Planner',
            advancedOptions: 'Advanced options',
            searchChoices: 'Search choice, speaker, or preceding line...',
            allSpeakers: 'All speakers',
            sortSave: 'Save order',
            sortEpisode: 'Episode / scene',
            sortRarest: 'Rarest first',
            toggleContext: 'Show preceding line',
            toggleLine: 'Only with line',
            toggleStills: 'Only specific stills',
            toggleQte: 'Show QTE placeholders',
            togglePlanner: 'Choice planner (all options)',
            spoilerGuard: 'Spoiler guard:',
            spoilerOff: 'Off',
            spoilerUpTo: 'Up to EP',
            sectionRecords: 'Raw save data',
            filterStats: 'Filter stats...',
            clear: 'Clear',
            sortStatName: 'Stat Name',
            sortStatValue: 'Value',
            statsFoot: 'Click a row or its copy button to copy the raw stat. HR will deny everything.',
            footer: 'This is a fan-made utility. I am in no way affiliated with AdHoc Studios.',
            langButton: 'PT-BR',
            skipLink: 'Skip to save upload',
            retryUpload: 'Choose another .sav file',
            recordsLabel: 'Records:',
            copyAction: 'Copy',
            copyColumn: 'Copy',
            parseError: '!! Parse Error',
        },
        'pt-BR': {
            title: 'Visualizador de Save e Escolhas de Dispatch — SDN Records Department',
            subtitle: 'Analisador de Save',
            eyebrow: 'DEPARTAMENTO DE REGISTROS SDN // DIVISÃO DE PESSOAL',
            tagline: 'CARREIRA · RELACIONAMENTOS · TROFÉUS · ESCOLHAS DE DIÁLOGO · EPISÓDIOS 1–8',
            hrMemo: '&#x260E; Memorando RH',
            titleCycle: '&#x21BB; Cargo',
            next: 'próxima &rarr;',
            saveHint: 'Onde ficam meus saves?',
            saveLocation: 'Local do arquivo de save',
            saveNote: 'Solte qualquer SaveSlot0.sav–SaveSlot3.sav. Os arquivos são lidos localmente no seu navegador.',
            permalink: 'Link permanente',
            copyLink: 'Copiar link',
            link: '&#x1F517; Link',
            export: '&#x2913; Exportar &#x25BE;',
            exportJson: '&#x2913; JSON',
            md: '&#x2913; MD',
            png: '&#x1F5BC; PNG',
            print: '&#x2399; Imprimir',
            compare: '&#x21C4; Comparar',
            eject: '&#x23CF; Ejetar',
            dept: 'Departamento de Registros SDN : Divisão de Pessoal',
            paperTitle: 'FICHA DE PESSOAL',
            labels: ['Nota de Mentor', 'Herói / Anti-herói', 'Química com a Visi (Sweet Exit)', 'Desligamentos', 'Novas Contratações', 'Relacionamentos Internos'],
            tabs: { 'career-milestones': 'Carreira', interpersonal: 'Interpessoal', 'profile-analysis': 'Resumo', 'trophy-case': 'Troféus', 'dialogue-choices': 'Escolhas', 'official-use-only': 'Avançado' },
            modeMine: 'Minhas escolhas',
            modePlanner: 'Catálogo + Planejador',
            advancedOptions: 'Opções avançadas',
            searchChoices: 'Buscar escolha, falante ou fala anterior...',
            allSpeakers: 'Todos os falantes',
            sortSave: 'Ordem do save',
            sortEpisode: 'Episódio / cena',
            sortRarest: 'Mais raras primeiro',
            toggleContext: 'Mostrar fala anterior',
            toggleLine: 'Só com fala anterior',
            toggleStills: 'Só stills específicos',
            toggleQte: 'Mostrar placeholders QTE',
            togglePlanner: 'Planejador de escolhas (todas)',
            spoilerGuard: 'Bloqueio de spoiler:',
            spoilerOff: 'Desligado',
            spoilerUpTo: 'Até EP',
            sectionRecords: 'Dados brutos do save',
            filterStats: 'Filtrar estatísticas...',
            clear: 'Limpar',
            sortStatName: 'Nome da estatística',
            sortStatValue: 'Valor',
            statsFoot: 'Clique em uma linha ou no botão de copiar para copiar o stat bruto. O RH vai negar tudo.',
            footer: 'Ferramenta feita por fã. Sem qualquer vínculo com a AdHoc Studios.',
            langButton: 'EN',
            skipLink: 'Pular para o carregamento do save',
            retryUpload: 'Escolher outro arquivo .sav',
            recordsLabel: 'Registros:',
            copyAction: 'Copiar',
            copyColumn: 'Copiar',
            parseError: '!! Erro de leitura',
        },
    };

    const PT_EXACT = new Map();
    for (const [english, portuguese] of Object.entries({ ...pt_game_texts, ...pt_ui_texts, ...pt_trophy_texts })) {
        PT_EXACT.set(english.replace(/\s+/g, ' ').trim(), portuguese);
    }
    const originalTextNodes = new Map();
    let ptObserver = null;
    let localizingNow = false;

    function translateCoreText(core) {
        if (!core || !/[A-Za-z]/.test(core)) return core;
        const direct = PT_EXACT.get(core.replace(/\s+/g, ' ').trim());
        if (direct != null) return direct;
        for (const [pattern, replacement] of pt_ui_patterns) {
            if (pattern.test(core)) return core.replace(pattern, replacement);
        }
        return core;
    }

    function isSkippedTranslationParent(parent) {
        if (!parent || parent.nodeType !== Node.ELEMENT_NODE) return false;
        return Boolean(parent.closest('script, style, noscript, textarea, code, svg'));
    }

    function localizeTextNode(node) {
        if (!node || node.nodeType !== Node.TEXT_NODE) return;
        if (originalTextNodes.has(node)) return;
        if (isSkippedTranslationParent(node.parentElement)) return;
        const original = node.nodeValue;
        if (!original || !/[A-Za-z]/.test(original)) return;
        const match = /^(\s*)(.*?)(\s*)$/s.exec(original);
        const core = match?.[2] ?? original;
        const translated = translateCoreText(core);
        if (translated !== core) {
            originalTextNodes.set(node, original);
            node.nodeValue = `${match?.[1] ?? ''}${translated}${match?.[3] ?? ''}`;
        }
    }

    function localizeSubtree(root) {
        if (!root) return;
        localizingNow = true;
        try {
            if (root.nodeType === Node.TEXT_NODE) {
                localizeTextNode(root);
                return;
            }
            if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_NODE && root.nodeType !== Node.DOCUMENT_FRAGMENT_NODE) return;
            const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
            let node;
            while ((node = walker.nextNode())) localizeTextNode(node);
        } finally {
            localizingNow = false;
        }
    }

    function restoreLocalizedTexts() {
        for (const [node, original] of originalTextNodes) {
            if (node.isConnected) node.nodeValue = original;
        }
        originalTextNodes.clear();
    }

    function startPtObserver() {
        if (ptObserver || uiLanguage !== 'pt-BR') return;
        ptObserver = new MutationObserver(mutations => {
            if (uiLanguage !== 'pt-BR' || localizingNow) return;
            for (const mutation of mutations) {
                if (mutation.type === 'childList') {
                    mutation.addedNodes.forEach(node => localizeSubtree(node));
                }
            }
        });
        ptObserver.observe(document.body, { childList: true, subtree: true });
    }

    function stopPtObserver() {
        if (ptObserver) {
            ptObserver.disconnect();
            ptObserver = null;
        }
    }

    function applyLanguage() {
        const strings = UI_TEXT[uiLanguage] || UI_TEXT.en;
        const pt = uiLanguage === 'pt-BR';
        document.documentElement.lang = uiLanguage;
        document.title = strings.title;
        const setHtml = (selector, value) => {
            const el = document.querySelector(selector);
            if (el) el.innerHTML = value;
        };
        const setText = (selector, value) => {
            const el = document.querySelector(selector);
            if (el) el.textContent = value;
        };
        const setToggleLabel = (inputId, value) => {
            const input = document.getElementById(inputId);
            const label = input?.closest('label');
            if (!label) return;
            const textNode = [...label.childNodes].reverse().find(node => node.nodeType === Node.TEXT_NODE);
            if (textNode) textNode.nodeValue = ` ${value}`;
        };
        updateSkipLink();
        setText('#retryUploadBtn', strings.retryUpload);
        setText('#uploadZoneHelp', pt ? 'Abre o seletor de arquivo para SaveSlot0.sav até SaveSlot3.sav. Você também pode arrastar o .sav aqui.' : 'Opens the file picker for SaveSlot0.sav to SaveSlot3.sav. You can also drop a .sav file here.');
        setText('.record-label', strings.recordsLabel);
        setText('#statCopyHeader', strings.copyColumn);
        setText('.error-head', strings.parseError);
        setText('#dispatchSubtitle', strings.subtitle);
        setText('.dispatch-eyebrow', strings.eyebrow);
        setText('.dispatch-tagline', strings.tagline);
        setHtml('#hrMemoBtn', strings.hrMemo);
        setHtml('#titleCycleBtn', strings.titleCycle);
        langSelector?.querySelectorAll('.lang-option').forEach(btn => {
            const active = btn.dataset.lang === uiLanguage;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-pressed', String(active));
        });
        setHtml('.ticker-next', strings.next);
        setText('#permalinkPopup .savepath-popup-label', strings.permalink);
        renderSaveFinder();
        setText('#copyPermalinkBtn', strings.copyLink);
        setHtml('#linkBtn', strings.link);
        setHtml('#exportMenuBtn', strings.export);
        setHtml('#exportBtn', strings.exportJson);
        setHtml('#exportMdBtn', strings.md);
        setHtml('#exportPngBtn', strings.png);
        setHtml('#printBtn', strings.print);
        setHtml('#compareBtn', strings.compare);
        setHtml('#ejectBtn', strings.eject);
        setText('.paper-dept', strings.dept);
        setText('.paper-title', strings.paperTitle);
        document.querySelectorAll('.profile-fields .field-label').forEach((el, index) => {
            if (strings.labels[index]) el.textContent = strings.labels[index];
        });
        document.querySelectorAll('.paper-tab').forEach(tab => {
            const label = strings.tabs[tab.dataset.tab];
            if (label) tab.textContent = label;
        });
        if (choiceSearch) choiceSearch.placeholder = strings.searchChoices;
        const allSpeakersOption = choiceSpeakerFilter?.querySelector('option[value="all"]');
        if (allSpeakersOption) allSpeakersOption.textContent = strings.allSpeakers;
        const sortOptions = { chronological: strings.sortSave, episode: strings.sortEpisode, rarest: strings.sortRarest };
        Object.entries(sortOptions).forEach(([value, label]) => {
            const option = choiceSort?.querySelector(`option[value="${value}"]`);
            if (option) option.textContent = label;
        });
        setToggleLabel('showContext', strings.toggleContext);
        setToggleLabel('onlyContext', strings.toggleLine);
        setToggleLabel('onlySpecificImage', strings.toggleStills);
        setToggleLabel('showQte', strings.toggleQte);
        document.querySelectorAll('[data-choice-mode]').forEach(btn => {
            btn.textContent = btn.dataset.choiceMode === 'planner' ? strings.modePlanner : strings.modeMine;
        });
        setText('#choiceAdvanced > summary', strings.advancedOptions);
        const spoilerLabel = spoilerGuard?.closest('label');
        if (spoilerLabel) {
            const firstText = [...spoilerLabel.childNodes].find(node => node.nodeType === Node.TEXT_NODE);
            if (firstText) firstText.nodeValue = `${strings.spoilerGuard} `;
        }
        const spoilerOff = spoilerGuard?.querySelector('option[value="all"]');
        if (spoilerOff) spoilerOff.textContent = strings.spoilerOff;
        spoilerGuard?.querySelectorAll('option[value]:not([value="all"])').forEach(option => {
            option.textContent = `${strings.spoilerUpTo} ${option.value}`;
        });
        setText('.paper-section-title', strings.sectionRecords);
        if (searchInput) searchInput.placeholder = strings.filterStats;
        setText('#clearStatsSearch', strings.clear);
        const sortNameBtn = document.querySelector('.stats-sort-btn[data-sort="name"]');
        if (sortNameBtn) sortNameBtn.innerHTML = `${escapeHtml(strings.sortStatName)} <span id="sortNameIcon">&#x2191;</span>`;
        const sortValueBtn = document.querySelector('.stats-sort-btn[data-sort="value"]');
        if (sortValueBtn) sortValueBtn.innerHTML = `${escapeHtml(strings.sortStatValue)} <span id="sortValueIcon"></span>`;
        setText('.stats-footnote', strings.statsFoot);
        setText('.footer-meta > span', strings.footer);
        const setAria = (selector, value) => {
            const el = document.querySelector(selector);
            if (el) el.setAttribute('aria-label', value);
        };
        setAria('#saveFinderOs', pt ? 'Sistema operacional' : 'Operating system');
        setAria('#profileQuickChips', pt ? 'Links rápidos do perfil' : 'Quick profile links');
        setAria('.paper-tabs', pt ? 'Seções de análise do save' : 'Save analysis sections');
        setAria('#fileInput', pt ? 'Arquivo de save do Dispatch' : 'Dispatch save file');
        setAria('#choiceSearch', pt ? 'Filtrar escolhas de diálogo' : 'Filter dialogue choices');
        setAria('#choiceSpeakerFilter', pt ? 'Filtrar por falante' : 'Filter by speaker');
        setAria('#choiceSort', pt ? 'Ordenar escolhas de diálogo' : 'Sort dialogue choices');
        setAria('#spoilerGuard', pt ? 'Esconder spoilers depois do episódio' : 'Hide spoilers after episode');
        setAria('#choiceEpisodeFilters', pt ? 'Filtrar escolhas por episódio' : 'Filter choices by episode');
        setAria('#compareInput', pt ? 'Segundo save do Dispatch para comparação' : 'Second Dispatch save file for comparison');
        refreshTickerLines();
        if (uiLanguage === 'pt-BR') {
            if (Object.keys(allStats).length) {
                renderProfile(allStats);
                renderProfileAnalysis(allStats, allChoices);
                renderJourney(allStats);
                renderStatsFilterChips();
                renderStats();
                if (currentTrophyData) renderTrophyCase();
                if (compareSave) renderComparePanel(true);
            }
            if (allChoices.length || choicesList?.children.length) {
                renderChoiceEpisodeFilters();
                renderChoiceSpeakerFilter();
                renderChoicesContextSummary();
                renderChoicesList();
            }
            localizeSubtree(document.body);
            startPtObserver();
        } else {
            stopPtObserver();
            if (Object.keys(allStats).length) {
                renderProfile(allStats);
                renderProfileAnalysis(allStats, allChoices);
                renderJourney(allStats);
                renderStatsFilterChips();
                renderStats();
                if (currentTrophyData) renderTrophyCase();
                if (compareSave) renderComparePanel(true);
            }
            if (allChoices.length || choicesList?.children.length) {
                renderChoiceEpisodeFilters();
                renderChoiceSpeakerFilter();
                renderChoicesContextSummary();
                renderChoicesList();
            }
            restoreLocalizedTexts();
        }
    }

    function initHeaderInteractions() {
        refreshTickerLines();
        titleCycleBtn?.addEventListener('click', cycleJobTitle);
        dispatchTitle?.addEventListener('click', cycleJobTitle);
        dispatchTitle?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cycleJobTitle(); }
        });
        hrMemoBtn?.addEventListener('click', showRandomHrMemo);
        dispatchBadge?.addEventListener('click', showRandomHrMemo);
        dispatchBadge?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showRandomHrMemo(); }
        });
        dispatchTicker?.addEventListener('click', showNextTickerHeadline);
        dispatchTicker?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showNextTickerHeadline(); }
        });
        const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
        const startTickerTimer = () => {
            if (tickerTimer) { clearInterval(tickerTimer); tickerTimer = null; }
            if (motionQuery?.matches) return;
            tickerTimer = setInterval(() => {
                if (!document.hidden) showNextTickerHeadline();
            }, 7000);
        };
        dispatchTicker?.addEventListener('mouseenter', () => { if (tickerTimer) { clearInterval(tickerTimer); tickerTimer = null; } });
        dispatchTicker?.addEventListener('mouseleave', startTickerTimer);
        motionQuery?.addEventListener?.('change', startTickerTimer);
        startTickerTimer();
    }

    function copyText(text) {
        return navigator.clipboard?.writeText
            ? navigator.clipboard.writeText(text).then(() => true).catch(() => false)
            : Promise.resolve(false);
    }

    let saveFinderOsChoice = null;

    function renderSaveFinder() {
        if (!saveFinder) return;
        const pt = uiLanguage === 'pt-BR';
        const L = (en, ptText) => pt ? ptText : en;
        if (!saveFinderOsChoice) {
            const platform = navigator.userAgentData?.platform || navigator.platform || navigator.userAgent || '';
            saveFinderOsChoice = /win/i.test(platform) ? 'windows' : 'linux';
        }
        const isLinux = saveFinderOsChoice !== 'windows';
        const osLabel = isLinux ? L('Linux / Steam Deck', 'Linux / Steam Deck') : 'Windows';
        if (saveFinderTitle) saveFinderTitle.textContent = L('Find your Dispatch save', 'Achar o seu save de Dispatch');
        if (saveFinderKicker) saveFinderKicker.textContent = L('SDN HELP DESK // LOCAL FILE', 'SDN HELP DESK // ARQUIVO LOCAL');
        if (saveFinderDetected) {
            saveFinderDetected.textContent = L(
                `Detected: ${osLabel} · click the SaveSlot file here drive or drop the .sav file.`,
                `Detectado: ${osLabel} · clique no disco "SaveSlot file here" ou arraste o SaveSlot0.sav.`
            );
        }
        if (saveFinderPrivacy) {
            saveFinderPrivacy.textContent = L(
                'The file is parsed locally in your browser — nothing is uploaded.',
                'O arquivo é lido localmente no navegador — nada é enviado.'
            );
        }
        if (saveFinderOs) {
            const tab = (id, label) => `<button type="button" class="save-finder-tab${saveFinderOsChoice === id ? ' is-active' : ''}" data-save-os="${id}" role="tab" aria-selected="${saveFinderOsChoice === id}">${escapeHtml(label)}</button>`;
            saveFinderOs.innerHTML = tab('linux', 'Linux / Steam Deck') + tab('windows', 'Windows');
        }
        if (!saveFinderBody) return;
        const path = isLinux
            ? '~/.local/share/Steam/steamapps/compatdata/2592160/pfx/drive_c/users/steamuser/AppData/Local/Dispatch/Saved/SaveGames/'
            : '%LOCALAPPDATA%\\Dispatch\\Saved\\SaveGames\\';
        const command = isLinux
            ? 'xdg-open "$HOME/.local/share/Steam/steamapps/compatdata/2592160/pfx/drive_c/users/steamuser/AppData/Local/Dispatch/Saved/SaveGames"'
            : 'explorer "$env:LOCALAPPDATA\\Dispatch\\Saved\\SaveGames"';
        const pickerNote = L(
            'Browsers cannot start the file picker in an arbitrary folder; first time, open the folder with the command above (after that the picker usually remembers it).',
            'O seletor do navegador não abre direto numa pasta qualquer; na primeira vez, abra a pasta pelo comando acima (depois ele costuma lembrar dela).'
        );
        const note = isLinux
            ? L(
                'Steam library in another folder (for example ~/Steam)? Swap ~/.local/share/Steam for your Steam library path.',
                'Biblioteca do Steam em outra pasta (por exemplo ~/Steam)? Troque ~/.local/share/Steam pelo caminho da sua biblioteca.'
            ) + ' ' + pickerNote
            : L(
                'The save folder is hidden by default; paste the path in the Explorer address bar if needed.',
                'A pasta do save é oculta por padrão; cole o caminho na barra de endereço do Explorador se precisar.'
            ) + ' ' + pickerNote;
        const copyButton = (text, kind) => `<button type="button" class="btn-mini save-finder-copy" data-copy-text="${escapeHtml(text)}" data-copy-kind="${kind}">${escapeHtml(L('Copy', 'Copiar'))}</button>`;
        const bodyHtml = `
            <div class="save-finder-row">
                <div class="save-finder-label">${escapeHtml(L('Save folder', 'Pasta do save'))}</div>
                <div class="save-finder-code-row">
                    <code class="save-finder-code">${escapeHtml(path)}</code>
                    ${copyButton(path, 'path')}
                </div>
            </div>
            <div class="save-finder-row">
                <div class="save-finder-label">${escapeHtml(L('File to pick', 'Arquivo para escolher'))}</div>
                <div class="save-finder-file"><strong>SaveSlot0.sav</strong> <span>${escapeHtml(L('SaveSlot1–3 also work.', 'SaveSlot1–3 também funcionam.'))}</span></div>
            </div>
            <div class="save-finder-row">
                <div class="save-finder-label">${escapeHtml(isLinux ? L('Or open the folder in a terminal', 'Ou abra a pasta no terminal') : L('Or open the folder in PowerShell', 'Ou abra a pasta no PowerShell'))}</div>
                <div class="save-finder-code-row">
                    <code class="save-finder-code save-finder-code--cmd">${escapeHtml(command)}</code>
                    ${copyButton(command, 'command')}
                </div>
            </div>
            <p class="save-finder-note">${escapeHtml(note)}</p>`;
        const keepStatic = !pt && saveFinderOsChoice === 'linux' && saveFinderBody.dataset.static === 'en-linux';
        if (!keepStatic) {
            saveFinderBody.innerHTML = bodyHtml;
            delete saveFinderBody.dataset.static;
        }
    }

    saveFinder?.addEventListener('click', async (e) => {
        const tab = e.target.closest('[data-save-os]');
        if (tab) {
            saveFinderOsChoice = tab.dataset.saveOs === 'windows' ? 'windows' : 'linux';
            renderSaveFinder();
            return;
        }
        const copyBtn = e.target.closest('[data-copy-text]');
        if (copyBtn) {
            const ok = await copyText(copyBtn.dataset.copyText || '');
            const pt = uiLanguage === 'pt-BR';
            if (ok) {
                showToast(copyBtn.dataset.copyKind === 'command'
                    ? (pt ? 'Comando copiado.' : 'Command copied.')
                    : (pt ? 'Caminho copiado.' : 'Path copied.'));
            } else {
                showToast(pt ? 'Falha ao copiar. Copie manualmente, como em 2009.' : 'Copy failed. Copy it manually, like it is 2009.');
            }
            return;
        }
    });

    function showToast(message, duration = 2800) {
        if (!toast) return;
        if (uiLanguage === 'pt-BR') message = translateCoreText(message);
        toast.textContent = message;
        toast.classList.remove('d-none');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.add('d-none'), duration);
    }

    function openLightbox({ image, title, episode }) {
        if (!imageLightbox) return;
        lightboxReturnFocus = document.activeElement;
        lightboxImage.src = image;
        lightboxImage.alt = title;
        lightboxTitle.textContent = title;
        lightboxEpisode.textContent = episode || 'SDN RECORDS';
        imageLightbox.classList.remove('d-none');
        document.body.classList.add('lightbox-open');
        lightboxClose?.focus();
    }

    function closeLightbox() {
        if (!imageLightbox || imageLightbox.classList.contains('d-none')) return;
        imageLightbox.classList.add('d-none');
        document.body.classList.remove('lightbox-open');
        lightboxImage.src = '';
        if (lightboxReturnFocus?.focus) lightboxReturnFocus.focus();
        lightboxReturnFocus = null;
    }

    document.addEventListener('click', (e) => {
        if (e.target.closest('[data-close-lightbox]') || e.target.closest('#lightboxClose')) {
            closeLightbox();
            return;
        }
        if (e.target.closest('#compareCloseBtn')) {
            closeComparePanel();
            (exportMenuBtn || compareBtn)?.focus();
            return;
        }
        if (e.target.closest('#paperStampBtn')) {
            cycleProfileStamp();
            return;
        }
        if (e.target.closest('#profileIdCard')) {
            const idCard = document.getElementById('profileIdCard');
            if (idCard) {
                const flipped = idCard.classList.toggle('is-flipped');
                idCard.setAttribute('aria-pressed', String(flipped));
                idCard.querySelector('.profile-id-back')?.setAttribute('aria-hidden', String(!flipped));
            }
            return;
        }
        if (e.target.closest('#dashboardCompareBtn')) {
            compareInput?.click();
            return;
        }
        const jumpBtn = e.target.closest('[data-jump-tab]');
        if (jumpBtn) {
            const episode = jumpBtn.dataset.jumpEpisode ? Number(jumpBtn.dataset.jumpEpisode) : null;
            jumpToProfileTab(jumpBtn.dataset.jumpTab, jumpBtn.dataset.jumpSort, jumpBtn.dataset.openPlanner === 'true', episode);
            return;
        }
        const item = e.target.closest('.journey-item--clickable, .choice-scene-thumb');
        if (item) {
            openLightbox({ image: item.dataset.image, title: item.dataset.title, episode: item.dataset.episode });
        }
    });

    document.addEventListener('keydown', (e) => {
        if (imageLightbox && !imageLightbox.classList.contains('d-none')) {
            if (e.key === 'Escape') {
                closeLightbox();
                return;
            }
            if (e.key === 'Tab') {
                const focusables = [...imageLightbox.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')]
                    .filter(el => !el.disabled && el.offsetParent !== null);
                if (focusables.length) {
                    const first = focusables[0];
                    const last = focusables[focusables.length - 1];
                    if (e.shiftKey && document.activeElement === first) {
                        e.preventDefault();
                        last.focus();
                    } else if (!e.shiftKey && document.activeElement === last) {
                        e.preventDefault();
                        first.focus();
                    }
                }
            }
            return;
        }
    });

    document.getElementById('tab-profile-analysis')?.addEventListener('click', async (e) => {
        if (e.target.closest('#rerollVerdictBtn')) {
            if (currentHrVerdicts.length <= 1) return;
            currentVerdictIndex = (currentVerdictIndex + 1) % currentHrVerdicts.length;
            const verdictEl = document.getElementById('hrVerdictText');
            if (verdictEl) {
                verdictEl.textContent = currentHrVerdicts[currentVerdictIndex];
                verdictEl.classList.remove('is-rolling');
                void verdictEl.offsetWidth;
                verdictEl.classList.add('is-rolling');
            }
            showToast('HR has reconsidered. They stand by their previous mistake.');
            return;
        }
        if (e.target.closest('#copyDossierBtn')) {
            const ok = await copyText(buildDossierText());
            showToast(ok ? 'Dossier copied. Handle with the appropriate lack of care.' : 'Clipboard blocked. HR will pretend not to notice.');
        }
    });
    copyPermalinkBtn?.addEventListener('click', async (e) => {
        e.stopPropagation();
        const text = permalinkUrl.textContent;
        if (!text || text === 'Generating...') return;
        const ok = await copyText(text);
        showToast(ok ? 'Link copied. Try not to leak your hero ranking.' : 'Copy failed. Copy it manually, like it is 2009.');
    });

    ejectBtn.addEventListener('click', resetToUpload);
    retryUploadBtn?.addEventListener('click', () => {
        resetToUpload();
        fileInput.click();
    });

    linkBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        permalinkUrl.textContent = 'Generating...';
        permalinkUrl.textContent = await generatePermalink(allStats, allChoices);
        permalinkPopup.classList.toggle('is-open');
    });

    function closeExportMenu() {
        exportMenu?.classList.remove('is-open');
        exportMenuBtn?.setAttribute('aria-expanded', 'false');
    }

    exportMenuBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        const open = !exportMenu?.classList.contains('is-open');
        exportMenu?.classList.toggle('is-open', open);
        exportMenuBtn.setAttribute('aria-expanded', String(open));
        permalinkPopup.classList.remove('is-open');
    });

    exportMenu?.addEventListener('click', (e) => e.stopPropagation());
    exportMenuBtn?.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowDown') return;
        e.preventDefault();
        if (!exportMenu?.classList.contains('is-open')) {
            exportMenu?.classList.add('is-open');
            exportMenuBtn.setAttribute('aria-expanded', 'true');
        }
        exportMenu?.querySelector('.export-menu-item')?.focus();
    });
    exportMenu?.addEventListener('keydown', (e) => {
        const items = [...exportMenu.querySelectorAll('.export-menu-item')];
        if (!items.length) return;
        const idx = items.indexOf(document.activeElement);
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            e.stopPropagation();
            const step = e.key === 'ArrowDown' ? 1 : -1;
            items[(idx + step + items.length) % items.length]?.focus();
        } else if (e.key === 'Home' || e.key === 'End') {
            e.preventDefault();
            (e.key === 'Home' ? items[0] : items[items.length - 1])?.focus();
        } else if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            closeExportMenu();
            exportMenuBtn?.focus();
        }
    });

    exportBtn?.addEventListener('click', () => { downloadExport(); closeExportMenu(); });
    exportMdBtn?.addEventListener('click', () => { downloadMarkdown(); closeExportMenu(); });
    exportPngBtn?.addEventListener('click', () => { downloadProfileCardPng(); closeExportMenu(); });
    printBtn?.addEventListener('click', () => { window.print(); closeExportMenu(); });
    compareBtn?.addEventListener('click', () => { compareInput?.click(); closeExportMenu(); });

    compareInput?.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) processCompareFile(file);
        e.target.value = '';
    });

    permalinkClose.addEventListener('click', (e) => {
        e.stopPropagation();
        permalinkPopup.classList.remove('is-open');
    });

    permalinkPopup.addEventListener('click', (e) => e.stopPropagation());

    document.addEventListener('click', () => {
        permalinkPopup.classList.remove('is-open');
        closeExportMenu();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        if (exportMenu?.classList.contains('is-open')) {
            closeExportMenu();
            exportMenuBtn?.focus();
            return;
        }
        if (comparePanel && !comparePanel.classList.contains('d-none')) {
            closeComparePanel();
            (exportMenuBtn || compareBtn)?.focus();
        }
    });

    const tabs = [...document.querySelectorAll('.paper-tab')];
    function activateTab(tab) {
        for (const t of tabs) {
            const active = t === tab;
            t.classList.toggle('active', active);
            t.setAttribute('aria-selected', String(active));
            t.tabIndex = active ? 0 : -1;
        }
        for (const panel of document.querySelectorAll('.paper-tab-content')) {
            panel.classList.toggle('active', panel.id === 'tab-' + tab.dataset.tab);
        }
    }

    tabs.forEach((tab, index) => {
        tab.tabIndex = tab.classList.contains('active') ? 0 : -1;
        tab.addEventListener('click', () => activateTab(tab));
        tab.addEventListener('keydown', (e) => {
            let nextIndex = null;
            if (e.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
            else if (e.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
            else if (e.key === 'Home') nextIndex = 0;
            else if (e.key === 'End') nextIndex = tabs.length - 1;
            if (nextIndex == null) return;
            e.preventDefault();
            const next = tabs[nextIndex];
            activateTab(next);
            next.focus();
        });
    });

    document.getElementById('tab-trophy-case')?.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-trophy-filter]');
        if (!btn || !currentTrophyData) return;
        trophyFilter = btn.dataset.trophyFilter;
        renderTrophyCase();
    });

    function setLanguage(lang) {
        const next = lang === 'pt-BR' ? 'pt-BR' : 'en';
        if (next === uiLanguage) return;
        uiLanguage = next;
        try { localStorage.setItem('sdn-lang-v2', uiLanguage); } catch {}
        applyLanguage();
        showToast(uiLanguage === 'pt-BR' ? 'Interface em português. Diálogos oficiais do jogo traduzidos pela localização pt-BR.' : 'Interface back to English.');
    }
    langSelector?.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-lang]');
        if (btn) setLanguage(btn.dataset.lang);
    });
    try {
        const saved = localStorage.getItem('sdn-lang-v2');
        if (saved === 'pt-BR' || saved === 'en') {
            uiLanguage = saved;
        } else if ((navigator.language || '').toLowerCase().startsWith('pt')) {
            uiLanguage = 'pt-BR';
        }
        if (uiLanguage !== 'en') applyLanguage();
    } catch {
        if ((navigator.language || '').toLowerCase().startsWith('pt')) {
            uiLanguage = 'pt-BR';
            applyLanguage();
        }
    }

    renderSaveFinder();
    updateSkipLink();
    initHeaderInteractions();

    let printOpenedDetails = [];
    window.addEventListener('beforeprint', () => {
        printOpenedDetails = [...document.querySelectorAll('details:not([open])')];
        printOpenedDetails.forEach(details => { details.open = true; });
    });
    window.addEventListener('afterprint', () => {
        printOpenedDetails.forEach(details => { details.open = false; });
        printOpenedDetails = [];
    });

    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {});
        });
    }
