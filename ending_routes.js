// Ending route planner data.
// Choice deltas verified against per-episode choice guides (Polygon, Jan 2026;
// Tpose Gaming 2026 walkthroughs; TheGamer achievement guide) and cross-checked
// against community game-file threads. Thresholds reflect patch 1.0.16409
// (19 Nov 2025): Mentor Counter 45 (was 40), Sweet Exit Counter 10 (was 5).
// Option IDs are the game's option GUIDs used by choice_catalog.js.
// Only major choices that affect the counters/flags are included; minor
// dialogue options do not change Hero, Antihero, Mentor or Sweet Exit.

import { choice_catalog } from './choice_catalog.js';
import { choice_node_catalog } from './choice_nodes.js';

export const ROUTE_THRESHOLDS = {
    hero: 20,
    antihero: 20,
    mentor: 45,
    sweetExit: 10,
};

export const ROUTE_SOURCES = [
    'Polygon — All important choices in Dispatch + episode 1–8 choice guides (Jan 2026)',
    'Tpose Gaming — Episode 6 walkthrough & All Endings Guide (2026)',
    'TheGamer — How To Unlock Every Trophy/Achievement In Dispatch (Dec 2025)',
    'AdHoc Studio patch 1.0.16409 (19 Nov 2025) — relationship outcome tuning',
];

const N = {
    ep1Goon: ['Node_SDN_EP01_SQ0010-0030x_Choice'],
    ep1Line: ['Node_SDN_EP01_SQ0015-0200x_Choice'],
    ep1Press: ['Node_SDN_EP01_SQ0030-0050x_Choice'],
    ep1Bar: ['Node_SDN_EP01_SQ0050-0090x_Choice'],
    ep2Break1: ['Node_SDN_EP02_SQ0070-0010x_Choice'],
    ep2Break2: ['Node_SDN_EP02_SQ0070-0030x_Choice'],
    ep2Break3: ['Node_SDN_EP02_SQ0070-0060x_Choice'],
    ep2Nose: ['Node_SDN_EP02_SQ0080-0010x_Choice'],
    ep2Dinner: ['Node_SDN_EP02_SQ0100-0030x_Choice'],
    ep3Golem: ['Node_SDN_EP03_SQ0040-0010x_Choice'],
    ep3Swings: ['Node_SDN_EP03_SQ0080-0030x_Choice'],
    ep4Prank: ['Node_SDN_EP04_SQ0020-0020x_Choice'],
    ep4Suit: ['Node_SDN_EP04_SQ0030-0040x_Choice'],
    ep4Wardrobe: ['Node_SDN_EP04_SQ0040-0010x_Choice'],
    ep4Dream: ['Node_SDN_EP04_SQ0060-0010x_Choice'],
    ep4Date: ['Node_SDN_EP04_SQ0110-0010x_Choice'],
    ep4DinnerKiss: ['Node_SDN_EP04_SQ0120-0040x_Choice'],
    ep4MovieTalk: ['Node_SDN_EP04_SQ0120-0010x_Choice'],
    ep5SecondDate: ['Node_SDN_EP05_SQ0020-0010x_Choice'],
    ep5KillQ: ['Node_SDN_EP05_SQ0040-0010x_Choice'],
    ep5BarDate: ['Node_SDN_EP05_SQ0070-0030x_Choice'],
    ep5Flashback: ['Node_SDN_EP05_SQ0100-0010x_Choice'],
    ep5Identity: ['Node_SDN_EP05_SQ0120-0070a_Choice', 'Node_SDN_EP05_SQ0120-0070b_Choice'],
    ep6Infirmary: ['Node_SDN_EP06_SQ0020-0036x_Choice'],
    ep6Party: ['Node_SDN_EP06_SQ0040-0050x_Choice'],
    ep6Plan: ['Node_SDN_EP06_SQ0060-0050a_Choice', 'Node_SDN_EP06_SQ0060-0050b_Choice'],
    ep6Argument: ['Node_SDN_EP06_SQ0060-0120a_Choice', 'Node_SDN_EP06_SQ0060-0120b_Choice'],
    ep6Punch: ['Node_SDN_EP06_SQ0060-0192a_Choice', 'Node_SDN_EP06_SQ0060-0192b_Choice'],
    ep7Vote: [
        'Node_SDN_EP07_SQ0050-0200a_Choice', 'Node_SDN_EP07_SQ0050-0200b_Choice',
        'Node_SDN_EP07_SQ0050-0200c_Choice', 'Node_SDN_EP07_SQ0050-0200d_Choice',
    ],
    ep7Locker: ['Node_SDN_EP07_SQ0060-0020a_Choice', 'Node_SDN_EP07_SQ0060-0020b_Choice'],
    ep7Reveal: ['Node_SDN_EP07_SQ0060-0050x_Choice'],
    ep7Lean: ['Node_SDN_EP07_SQ0060-0075x_Choice'],
    ep7Press: ['Node_SDN_EP07_SQ0070-0030x_Choice'],
    ep7Bar1: ['Node_SDN_EP07_SQ0080-0050x_Choice'],
    ep7Bar2: ['Node_SDN_EP07_SQ0090-0020x_Choice'],
    ep8Trust: ['Node_SDN_EP08_SQ0020-0080x_Choice'],
    ep8Untie: ['Node_SDN_EP08_SQ0020-0100x_Choice'],
    ep8Thumbstick: ['Node_SDN_EP08_SQ0030-0040x_Choice'],
    ep8Toxic: ['Node_SDN_EP08_SQ0050-0020x_Choice'],
    ep8Rival: ['Node_SDN_EP08_SQ0070-0010x_Choice', 'Node_SDN_EP08_SQ0075-0010x_Choice'],
    ep8Shroud: ['Node_SDN_EP08_SQ0090-0350x_Choice'],
    ep8Forgive: ['Node_SDN_EP08_SQ0130-0040b_Choice'],
};

// Each option stores one or more option GUIDs (branch variants share text/effect),
// counter deltas, optional flags, and optional requirements.
export const ROUTE_CHOICES = [
    {
        id: 'ep1_goon', episode: 1, nodes: N.ep1Goon,
        options: [
            { ids: ['845027E689EB4D2381F5F93916DD68AE'], effects: { antihero: 1 } },
            { ids: ['806E0C2404DD46969B7CAC8FB6CC89B9'], effects: { hero: 1 } },
        ],
    },
    {
        id: 'ep1_line', episode: 1, nodes: N.ep1Line,
        options: [
            { ids: ['0BAB1A266F8A4EC9B8D57A44AEE2FAE7'], effects: { hero: 2 } },
            { ids: ['1337635D07964B1EB94C00541274461E'], effects: { antihero: 2 } },
            { ids: ['4281ED3796144FBEB9BDFD9CC8357EFC'], effects: { hero: 2 } },
        ],
    },
    {
        id: 'ep1_press', episode: 1, nodes: N.ep1Press,
        options: [
            { ids: ['232C71AFA1074F64B56AD1AD46C62E26'], effects: { hero: 3 } },
            { ids: ['5567B31E5A414093BD4E9CEA84381E49'], effects: { hero: 3 } },
            { ids: ['83AF028C00F04EE2AEDC86E272410B0C'], effects: { antihero: 3 } },
        ],
    },
    {
        id: 'ep1_bar', episode: 1, nodes: N.ep1Bar,
        options: [
            { ids: ['74669FD4FF4945C8839928F163C7614F'], effects: { hero: 1 } },
            { ids: ['F6B4D8396F4B45398BDD993D75272F28'], effects: { antihero: 1 } },
        ],
    },
    {
        id: 'ep2_break1', episode: 2, nodes: N.ep2Break1,
        options: [
            { ids: ['399807C2D511432181E3648956A7F1FB'], effects: {} },
            { ids: ['2712D51A0A68453AB28888B848A1CC3C'], effects: { mentor: -1 } },
            { ids: ['65C50C807F9B4B499281F4A4455C16A1'], effects: {} },
        ],
    },
    {
        id: 'ep2_break2', episode: 2, nodes: N.ep2Break2,
        options: [
            { ids: ['91590739BA974902A54204D347FF73E2'], effects: {} },
            { ids: ['23E4EDB1144B4CC3A34E9845EA0B2224'], effects: {} },
            { ids: ['64AC7B757510467DA6450B8EC545B413'], effects: { mentor: -1 } },
        ],
    },
    {
        id: 'ep2_break3', episode: 2, nodes: N.ep2Break3,
        options: [
            { ids: ['9FA9A358BF8942FFB2E3F3B6A65F2FE8'], effects: {} },
            { ids: ['1BDC91D5415E4445A3FA90F8C1EB4859'], effects: { mentor: -1 } },
            { ids: ['3F8868FB52B543DBA7D52F39C043606F'], effects: {} },
        ],
    },
    {
        id: 'ep2_nose', episode: 2, nodes: N.ep2Nose,
        options: [
            { ids: ['822D6D4FDE6A4BFBA66DAA9B3F813602'], effects: {} },
            { ids: ['FC7B7D79C9FC4719B057224B5B59E074'], effects: {} },
            { ids: ['D20BEE046BD944409D61ABF3F164D0B3'], effects: { mentor: -1 } },
        ],
    },
    {
        id: 'ep2_dinner', episode: 2, nodes: N.ep2Dinner,
        options: [
            { ids: ['41C391A9637C4C3CBC8C741DD8536CA7'], effects: { hero: 1 } },
            { ids: ['6F7929C1D5804C8E8DDB5DFD9589BD38'], effects: { hero: 1 } },
            { ids: ['19A8E6E3FCF146F3970ED2CCD50D8DE1'], effects: { antihero: 1 } },
        ],
    },
    {
        id: 'ep3_golem', episode: 3, nodes: N.ep3Golem,
        options: [
            { ids: ['AA898CC852274FF0AE7ED49A6C7F79EC'], effects: { antihero: 1 } },
            { ids: ['75B3877D1A4D48D6B8FCDFEBF5298F69'], effects: { hero: 1 } },
        ],
    },
    {
        id: 'ep3_swings', episode: 3, nodes: N.ep3Swings,
        options: [
            { ids: ['E94FEC33F3824A88A28400D9BFA2A198'], effects: { hero: 2 } },
            { ids: ['8841B4AF01A34B56871524C43EC139AA'], effects: { hero: 2 } },
            { ids: ['A262027703C7496AB1D4B919A713C71F'], effects: { antihero: 2 } },
        ],
    },
    {
        id: 'ep4_prank', episode: 4, nodes: N.ep4Prank,
        options: [
            { ids: ['3FBCCCA835294ACCB2F88AC70DFF27DA'], effects: { antihero: 1 } },
            { ids: ['4D6480F156DD4AE2B1A332270391FEE4'], effects: { hero: 1 } },
            { ids: ['322B9713CE5749ACB664AEE9E46E91B3'], effects: { hero: 1 } },
        ],
    },
    {
        id: 'ep4_suit', episode: 4, nodes: N.ep4Suit,
        options: [
            { ids: ['A81CB73626D348C887532CE618DF0D83'], effects: { antihero: 1, sweet: 1 } },
            { ids: ['2057B708EBEC4EB3B6C16B6E1373A956'], effects: { hero: 1 } },
            { ids: ['95D73677B39A49CF88B9B6C41D9E836C'], effects: { hero: 1 } },
        ],
    },
    {
        id: 'ep4_wardrobe', episode: 4, nodes: N.ep4Wardrobe,
        options: [
            { ids: ['96E633401EF54BA6BE4EDF58B23BA787'], effects: { antihero: 1 } },
            { ids: ['566AEAB73D204E28BB68ECE59B6483E2'], effects: { hero: 1 } },
            { ids: ['466A86A6617E47A3B0A54F45ECC6BBB3'], effects: { hero: 1 } },
        ],
    },
    {
        id: 'ep4_dream', episode: 4, nodes: N.ep4Dream,
        options: [
            { ids: ['1470E775102F4AB0AAB2286633CC0116'], effects: { sweet: 1 } },
            { ids: ['C833169661DA48E0B6B67E96C95568E3'], effects: {} },
            { ids: ['1A9A3196A0574407817F030E497903BA'], effects: {} },
        ],
    },
    {
        id: 'ep4_date', episode: 4, nodes: N.ep4Date,
        options: [
            { ids: ['4A517E0274104BA6B9C8DF4B371D5B68'], effects: {}, flags: { date: 'dinner' } },
            { ids: ['2C8A3D85BFE0421BAEFD9C14E9AC3E82'], effects: { sweet: 5, mentor: 5 }, flags: { date: 'movie' } },
        ],
        noteEn: 'Dinner opens the Blazer route (and its kiss); Movie gives +5 Sweet Exit/+5 Mentor and opens the Invisigal route.',
        notePt: 'Jantar abre a rota da Blazer (e o beijo); Cinema dá +5 Química/+5 Mentor e abre a rota da Invisigal.',
    },
    {
        id: 'ep4_dinner_kiss', episode: 4, nodes: N.ep4DinnerKiss, requiresFlags: { date: 'dinner' },
        options: [
            { ids: ['F587F847DCA542ACADEBE4F323A65BD3'], effects: {} },
            { ids: ['18E181BF27274C25BDD8F6053BFE575F'], effects: {} },
            { ids: ['2C5B0BFC33DF40C1B437DBAAFD93D115'], effects: {}, flags: { blazerKiss: 'yes' } },
        ],
    },
    {
        id: 'ep4_movie_talk', episode: 4, nodes: N.ep4MovieTalk, requiresFlags: { date: 'movie' },
        options: [
            { ids: ['8BA15D19A2C04880A1499E45D5615FD3'], effects: {} },
            { ids: ['9754BAAA53F14398B9F3F02980873981'], effects: { mentor: 1 } },
            { ids: ['39B2927D341244998BC6DA3CF0FF92BD'], effects: {} },
        ],
    },
    {
        id: 'ep5_second_date', episode: 5, nodes: N.ep5SecondDate, requiresFlags: { date: 'dinner' },
        options: [
            { ids: ['CC76AB7FC86644F3A758571D6A6501FB'], effects: { hero: 1 } },
            { ids: ['466B0A10BD0147909FB90910409E3F22'], effects: { hero: 1 } },
            { ids: ['AFF333AD5DCE48AA8DA7A0BBE4BA0AB9'], effects: { hero: 1 } },
            { ids: ['4F4001D3098A415FB5ED8C94E3CECF27'], effects: { antihero: 1 }, flags: { blazerSecondDate: 'brake' } },
        ],
        noteEn: 'Only if you had dinner with Blazer. “Let’s pump the brakes” removes Blazer as a romance option.',
        notePt: 'Só aparece se você jantou com a Blazer. “Let’s pump the brakes” remove a Blazer como interesse romântico.',
    },
    {
        id: 'ep5_kill_q', episode: 5, nodes: N.ep5KillQ,
        options: [
            { ids: ['02B193DCF6F049EEB40CC7C549D716D4'], effects: { antihero: 1 } },
            { ids: ['A2C98638208E4044A73BD30AF300CA14'], effects: { hero: 1 } },
            { ids: ['92DBEBEA24ED40A6B1181CD2F7A86003'], effects: {} },
        ],
    },
    {
        id: 'ep5_bar_date', episode: 5, nodes: N.ep5BarDate, requiresFlags: { date: 'movie' },
        options: [
            { ids: ['8FBDAD2979CE45A5888BFCD7682E7B95'], effects: { sweet: 2 } },
            { ids: ['88A50EF5DD9B4CACB0B78DEFDDF0C380'], effects: {} },
            { ids: ['D60238AAC8A349BF8B9AA54FCEB99C73'], effects: { sweet: -3 } },
        ],
        noteEn: 'Only if you went to the movies with Invisigal.',
        notePt: 'Só aparece se você foi ao cinema com a Invisigal.',
    },
    {
        id: 'ep5_flashback', episode: 5, nodes: N.ep5Flashback,
        options: [
            { ids: ['6E20B13CD5434EFA8F3C1C90918D53F2'], effects: { antihero: 1 } },
            { ids: ['8125A44D218E4FF4BCB37AF06A2D335C'], effects: { hero: 1 } },
            { ids: ['D161358473FB41B69222A25E8C971741'], effects: { antihero: 1 } },
        ],
    },
    {
        id: 'ep5_identity', episode: 5, nodes: N.ep5Identity,
        options: [
            { ids: ['2993A7501BDC42D6BCBBEF513F1F62D5'], effects: { mentor: -5 }, flags: { identity: 'hidden' } },
            { ids: ['1695AB28DCD94855854E4D1A54BC7CA2'], effects: { mentor: 5 }, flags: { identity: 'revealed' } },
        ],
        noteEn: '“I’m Mecha Man.” reveals the truth (+5 Mentor, Flambae skips the next shift); “I’m Robert.” hides it (-5 Mentor).',
        notePt: '“I’m Mecha Man.” revela a verdade (+5 Mentor, Flambae falta ao próximo turno); “I’m Robert.” esconde (-5 Mentor).',
    },
    {
        id: 'ep6_infirmary', episode: 6, nodes: N.ep6Infirmary,
        options: [
            { ids: ['3FC262D3F44247B7A27F220BADB27133'], effects: { sweet: 2 }, requiresFlags: { date: 'movie' } },
            { ids: ['18789E6906EB4523B1F357EAD6B0A8D2'], effects: {} },
            { ids: ['21B81D4A048B48C1B919D98D282F7E84'], effects: {} },
            { ids: ['41429ABE00BC428B90F9E6EFF68AC1B1'], effects: {}, requiresFlags: { date: 'dinner' } },
        ],
        noteEn: '“Do you think she likes me?” only appears after the movie date with Invisigal.',
        notePt: '“Do you think she likes me?” só aparece depois do cinema com a Invisigal.',
    },
    {
        id: 'ep6_party', episode: 6, nodes: N.ep6Party,
        options: [
            { ids: ['4742072E0CDF44EAA0EE567334159721'], effects: { mentor: 1 } },
            { ids: ['038FE59B78D9487694013B7CF1C06F69'], effects: { mentor: 1 } },
            { ids: ['26D46B37C1C8411CAA2E0DFEA0C1BED1'], effects: {} },
        ],
    },
    {
        id: 'ep6_plan', episode: 6, nodes: N.ep6Plan,
        options: [
            { ids: ['26BD3673304A49D2964B05EAA75C6B04'], effects: { sweet: 1, mentor: 1 } },
            { ids: ['5944984DE25E45B5A9F8E31D800695AE'], effects: { sweet: 1, mentor: 1 } },
            { ids: ['289FEEACE5E44224BDCA7DE34E29A692'], effects: { sweet: -1, mentor: -1 } },
        ],
        noteEn: '“We go tonight.” backs Invisigal; “Make a plan first.” backs Blazer; both give +1 Sweet Exit/+1 Mentor. The neutral answer loses both.',
        notePt: '“We go tonight.” apoia a Invisigal; “Make a plan first.” apoia a Blazer; ambas dão +1 Química/+1 Mentor. A resposta neutra perde os dois.',
    },
    {
        id: 'ep6_argument', episode: 6, nodes: N.ep6Argument,
        options: [
            { ids: ['176948C1EF8145E087C7A1011211C03F'], effects: { sweet: 1, mentor: 1 } },
            { ids: ['2BA88686131A4F3A8A617CABDEAF75BE'], effects: { sweet: 1, mentor: 1 } },
            { ids: ['2D0EDB8983CB46A3B682D3992CB3D841'], effects: { sweet: -1, mentor: -1 } },
        ],
    },
    {
        id: 'ep6_punch', episode: 6, nodes: N.ep6Punch,
        options: [
            { ids: ['02DE3A4329E24D068762EC2C4D9ACFBE'], effects: { antihero: 1 } },
            { ids: ['559F1124F9724E2393042CC109B63136'], effects: { hero: 1 } },
            { ids: ['347B4A527DD041028417DA51354EA76F'], effects: { hero: 1 } },
        ],
    },
    {
        id: 'ep7_vote', episode: 7, nodes: N.ep7Vote,
        options: [
            { ids: ['4931A31509634F39BA75F923D87949CB'], effects: { mentor: -5, antihero: 1 }, flags: { visiVote: 'cut' } },
            { ids: ['400B4D422570481788460FD4AFE5778E'], effects: { mentor: 5, hero: 1 }, flags: { visiVote: 'defend' } },
        ],
    },
    {
        id: 'ep7_locker', episode: 7, nodes: N.ep7Locker,
        options: [
            { ids: ['5C75B48C83CD479D941BBFD943AE79A9', '17A59072879640859B825915F7EC182F'], effects: { sweet: 5, mentor: 2 } },
            { ids: ['5F0EB708D1384BAABC5EAD4A534D4974'], effects: {} },
            { ids: ['1EEE80C355254B0EB0000A8B73D775E4'], effects: { sweet: -3, mentor: -2 } },
            { ids: ['513E5DDAADFA49159F3BFE2C467257D1'], effects: { sweet: 2, mentor: 2 } },
            { ids: ['11D5875B812E4F5B84BA8BA54C0F0159'], effects: { mentor: 2 } },
            { ids: ['12B7AD32AD8A44D18CDA3DC9D54A463D', '58D3C83793834BECA4EDC2DCEAF6152A'], effects: { sweet: 3, mentor: 2 }, requiresMin: { sweet: 10 } },
        ],
        noteEn: 'Options depend on cutting/defending her; “I don’t want this” needs Sweet Exit 10+.',
        notePt: 'As opções dependem de cortar/defender a Visi; “I don’t want this” exige Química 10+.',
    },
    {
        id: 'ep7_reveal', episode: 7, nodes: N.ep7Reveal,
        options: [
            { ids: ['10E5E1D942B64660BF885619242532C7'], effects: {} },
            { ids: ['E1CF4B20F6CA4EEBBAAD9BCA246B6C2E'], effects: { sweet: 5 } },
            { ids: ['343D0D75FDC04C6F9726FFE227E62446'], effects: { mentor: -5 }, flags: { visiRomance: 'removed' } },
        ],
    },
    {
        id: 'ep7_lean', episode: 7, nodes: N.ep7Lean, requiresMin: { sweet: 10 },
        options: [
            { ids: ['11DA68015BA244729212D2A06CB7245C'], effects: {}, flags: { visiLean: 'in' } },
            { ids: ['37CB980A3FD246BCA8F8F2AE9AAEC6CD'], effects: {}, flags: { visiLean: 'out' } },
        ],
        noteEn: 'Only offered if Sweet Exit is 10+; [Lean In] confirms Invisigal as the romance, [Lean Out] rejects her.',
        notePt: 'Só aparece com Química 10+; [Lean In] confirma a Invisigal como romance, [Lean Out] recusa.',
    },
    {
        id: 'ep7_press', episode: 7, nodes: N.ep7Press,
        options: [
            { ids: ['E03880D8055E49BDA30CBECE4EEA8B55'], effects: {} },
            { ids: ['E9CD86ABEFF34647B93270116D847B65'], effects: { mentor: -2 } },
        ],
    },
    {
        id: 'ep7_bar1', episode: 7, nodes: N.ep7Bar1,
        options: [
            { ids: ['A7E6FAA813FF48688B42AFDD2629C784'], effects: { antihero: 2 } },
            { ids: ['AE36B7BE415B4D6D9394FBE38181EB3E'], effects: { hero: 2 } },
        ],
    },
    {
        id: 'ep7_bar2', episode: 7, nodes: N.ep7Bar2,
        options: [
            { ids: ['2B560024628A44B29394E1236D0CF1EA'], effects: { antihero: 2 } },
            { ids: ['3495BF3B78BD4FC98689C1D577897DF2'], effects: { hero: 2 } },
            { ids: ['015749F0ED844D2AA2676A5B7ED36004'], effects: { antihero: 2 } },
        ],
    },
    {
        id: 'ep8_trust', episode: 8, nodes: N.ep8Trust,
        options: [
            { ids: ['03B90E52826B4C7093738D6BF78D2604'], effects: {} },
            { ids: ['0BA0C2BF74934AA2B5A56945D2BF702E'], effects: {} },
            { ids: ['5798E957C05240D5AF338ABEEB647D2A'], effects: { mentor: -2 } },
        ],
    },
    {
        id: 'ep8_untie', episode: 8, nodes: N.ep8Untie,
        options: [
            { ids: ['2D6FFE4574C24D149BC77DF8A783F4D1'], effects: { mentor: -5 }, flags: { untied: 'no' } },
            { ids: ['244B7ECEB10A47D9912FBED39C7E4031'], effects: { mentor: 5 }, flags: { untied: 'yes' } },
        ],
        noteEn: '[Untie Her] gives +5 Mentor, unlocks the next Hero/Antihero choice and is required for Invisigal’s good path.',
        notePt: '[Untie Her] dá +5 Mentor, libera a próxima escolha de Herói/Anti-herói e é obrigatória para o caminho bom da Invisigal.',
    },
    {
        id: 'ep8_thumbstick', episode: 8, nodes: N.ep8Thumbstick, requiresFlags: { untied: 'yes' },
        options: [
            { ids: ['8F73EA62EB39420E9A9BF8B3BF94C8E0'], effects: { antihero: 1 } },
            { ids: ['E2B5993CB1F34871A78AE248CA05F1C8'], effects: { antihero: 1 } },
            { ids: ['C95CC7DA766E476D918722D7D3E12C71'], effects: { hero: 1 } },
        ],
        noteEn: 'Only available if you untied Invisigal.',
        notePt: 'Só aparece se você desamarrou a Invisigal.',
    },
    {
        id: 'ep8_toxic', episode: 8, nodes: N.ep8Toxic,
        options: [
            { ids: ['03C3009B4AE34549968CE634DC989C6F'], effects: { hero: 1 } },
            { ids: ['2A06B2E751CD4D9195EC4D01C2882EE3'], effects: { hero: 1 } },
            { ids: ['31AAE96BB9484C46B6C73D9C4E26A2F8'], effects: { antihero: 1 } },
            { ids: ['3568316764A74B628429796394801E77'], effects: { antihero: 1 } },
        ],
        noteEn: '“You’re trash.” / “I shoulda dropped you.” depend on how you handled Toxic in Episode 1.',
        notePt: '“You’re trash.” / “I shoulda dropped you.” dependem de como você lidou com o Toxic no Episódio 1.',
    },
    {
        id: 'ep8_rival', episode: 8, nodes: N.ep8Rival,
        options: [
            { ids: ['5C3D3F218A2C4C3287AC1A6F93C60A24', '255089D86D524A579D6830A0CC116E07'], effects: { hero: 1 } },
            { ids: ['48062894516C47BD87ACDFB657D83A78', '1B8AF9C3889647CBB5A35EA0DF456E0B'], effects: { hero: 1 } },
            { ids: ['2B47F768CEC84DEB8E8FA71A9BB7432E', '46E2A6B8FA4C44779A7090EDA146DBD2'], effects: { antihero: 1 } },
        ],
        noteEn: 'Whichever former Z-Team member you cut in Episode 3 returns here.',
        notePt: 'Qualquer membro do Z-Team que você cortou no Episódio 3 retorna aqui.',
    },
    {
        id: 'ep8_shroud', episode: 8, nodes: N.ep8Shroud, requiresMin: { mentor: 45 },
        options: [
            { ids: ['21B82CF6CC0442A081E2D04F2DA8FE99'], effects: { hero: 5 }, flags: { shroud: 'spare' } },
            { ids: ['5019EF5BC3F943A1A1D0A7E16A079260'], effects: { antihero: 5 }, flags: { shroud: 'kill' } },
        ],
        noteEn: 'Only offered if Mentor is 45+; below 45 Invisigal kills Shroud herself.',
        notePt: 'Só aparece com Mentor 45+; abaixo disso a Invisigal mata o Shroud.',
    },
    {
        id: 'ep8_forgive', episode: 8, nodes: N.ep8Forgive,
        options: [
            { ids: ['57D800F602AE42858E731D97811915AD'], effects: { hero: 3 }, flags: { rivalFate: 'forgive' } },
            { ids: ['09F6CE0986B64B079D89F90F37E3F3F6'], effects: { antihero: 3 }, flags: { rivalFate: 'forget' } },
        ],
        noteEn: 'If you fail to protect LA, this choice is skipped and you automatically get +3 Antihero.',
        notePt: 'Se você não proteger LA, esta escolha não aparece e você recebe +3 Anti-herói automaticamente.',
    },
];

export const ROUTE_GAMEPLAY = [
    {
        id: 'dispatch_invisigal', episodes: [2, 3, 4, 5, 6, 7, 8],
        en: 'Send Invisigal on dispatches she can win: success +1 Mentor, failure -1 Mentor.',
        pt: 'Envie a Invisigal em chamadas que ela vence: sucesso +1 Mentor, falha -1 Mentor.',
    },
    {
        id: 'hack_ep2', episodes: [2],
        en: 'Granny’s Donuts hack: success +1 Mentor, failure -1 Mentor.',
        pt: 'Hack da Granny’s Donuts: sucesso +1 Mentor, falha -1 Mentor.',
    },
    {
        id: 'hack_ep3', episodes: [3],
        en: 'Episode 3 hacking sequences (2nd and 3rd): success +2 Mentor each, failure -2 each.',
        pt: 'Sequências de hacking do Ep. 3 (2ª e 3ª): sucesso +2 Mentor cada, falha -2 cada.',
    },
    {
        id: 'train_invisigal', episodes: [4, 5, 6, 7],
        en: 'Have Blonde Blazer train Invisigal: +5 Mentor when offered (unlock her ability first by sending her on a solo call).',
        pt: 'Faça a Blonde Blazer treinar a Invisigal: +5 Mentor quando aparecer (desbloqueie a habilidade dela mandando-a sozinha em uma chamada).',
    },
    {
        id: 'hack_ep6', episodes: [6],
        en: 'Dock hacks in Episode 6: locked door +1/-1, speaker tower +2/-2, crane +2/-2, safe +1/0 Mentor.',
        pt: 'Hacks do cais no Ep. 6: porta trancada +1/-1, torre de som +2/-2, guindaste +2/-2, cofre +1/0 Mentor.',
    },
    {
        id: 'hack_other', episodes: [5, 7, 8],
        en: 'Complete the remaining hacking sequences without failing: failures cost Mentor points.',
        pt: 'Conclua as demais sequências de hacking sem falhar: falhas custam pontos de Mentor.',
    },
    {
        id: 'hero_anti_sources', episodes: [1, 2, 3, 4, 5, 6, 7, 8],
        en: 'Hero/Antihero only change through dialogue choices and Episode 8 decisions; dispatches and hacks do not move those two counters.',
        pt: 'Herói/Anti-herói só mudam por escolhas de diálogo e decisões do Ep. 8; turnos e hacks não mexem nesses dois contadores.',
    },
];

export const ROUTE_TARGETS = [
    {
        id: 'true-hero', titleEn: 'Ending: True Hero', titlePt: 'Final: Herói de verdade',
        summaryEn: 'Finish Episode 8 with Hero counter ≥ 20.',
        summaryPt: 'Termine o Episódio 8 com o contador de Herói ≥ 20.',
        weights: { hero: 1, antihero: -1.5, mentor: 0.15, sweet: 0.05 },
        needsMentorGameplay: false,
    },
    {
        id: 'antihero', titleEn: 'Ending: Antihero', titlePt: 'Final: Anti-herói',
        summaryEn: 'Finish Episode 8 with Antihero counter ≥ 20.',
        summaryPt: 'Termine o Episódio 8 com o contador de Anti-herói ≥ 20.',
        weights: { antihero: 1, hero: -1.2, mentor: 0.3 },
        needsMentorGameplay: false,
    },
    {
        id: 'everyman', titleEn: 'Ending: Everyman', titlePt: 'Final: Homem comum',
        summaryEn: 'Finish Episode 8 with both Hero and Antihero below 20. Balance your picks instead of committing to one side.',
        summaryPt: 'Termine o Episódio 8 com Herói e Anti-herói ambos abaixo de 20. Equilibre as escolhas em vez de abraçar um lado.',
        everyman: true,
    },
    {
        id: 'visi-hero', titleEn: 'Invisigal: Hero path (Mentor 45+)', titlePt: 'Visi: caminho de heroína (Mentor 45+)',
        summaryEn: 'Reach Mentor counter ≥ 45 so Invisigal chooses justice in Episode 8. Dialogue alone is not enough: do the mentor gameplay actions too.',
        summaryPt: 'Chegue ao contador de Mentor ≥ 45 para a Invisigal escolher a justiça no Ep. 8. Diálogo sozinho não basta: faça também as ações de mentor.',
        weights: { mentor: 1, hero: 0.1, sweet: 0.1 },
        needsMentorGameplay: true,
    },
    {
        id: 'visi-villain', titleEn: 'Invisigal: Villain path (Mentor below 45)', titlePt: 'Visi: caminho de vilã (Mentor abaixo de 45)',
        summaryEn: 'Keep Mentor below 45 so Invisigal kills Shroud and turns villain.',
        summaryPt: 'Mantenha o Mentor abaixo de 45 para a Invisigal matar o Shroud e virar vilã.',
        weights: { mentor: -1, antihero: 0.1 },
        needsMentorGameplay: true,
    },
    {
        id: 'spare-shroud', titleEn: 'Spare Shroud (Episode 8)', titlePt: 'Poupar o Shroud (Episódio 8)',
        summaryEn: 'Reach Mentor ≥ 45, then choose [Spare Him] in Episode 8 (+5 Hero).',
        summaryPt: 'Chegue a Mentor ≥ 45 e escolha [Spare Him] no Episódio 8 (+5 Herói).',
        weights: { mentor: 1, hero: 0.2, sweet: 0.1 },
        overrides: { ep8_shroud: '21B82CF6CC0442A081E2D04F2DA8FE99' },
        needsMentorGameplay: true,
    },
    {
        id: 'kill-shroud', titleEn: 'Kill Shroud (Episode 8)', titlePt: 'Matar o Shroud (Episódio 8)',
        summaryEn: 'Reach Mentor ≥ 45, then choose [Kill Him] in Episode 8 (+5 Antihero).',
        summaryPt: 'Chegue a Mentor ≥ 45 e escolha [Kill Him] no Episódio 8 (+5 Anti-herói).',
        weights: { mentor: 1, antihero: 0.2 },
        overrides: { ep8_shroud: '5019EF5BC3F943A1A1D0A7E16A079260' },
        needsMentorGameplay: true,
    },
    {
        id: 'romance-blazer', titleEn: 'Romance: Blonde Blazer (Mandy)', titlePt: 'Romance: Blonde Blazer (Mandy)',
        summaryEn: 'Dinner with Blazer and kiss her in Episode 4; keep her route through Episode 5 and finish Episode 8 with her.',
        summaryPt: 'Jante com a Blazer e beije-a no Episódio 4; mantenha a rota dela no Episódio 5 e termine o Ep. 8 com ela.',
        explicit: ['ep4_date', 'ep4_dinner_kiss', 'ep5_second_date', 'ep7_lean'],
        overrides: {
            ep4_date: '4A517E0274104BA6B9C8DF4B371D5B68',
            ep4_dinner_kiss: '2C5B0BFC33DF40C1B437DBAAFD93D115',
            ep5_second_date: '466B0A10BD0147909FB90910409E3F22',
            ep7_lean: '37CB980A3FD246BCA8F8F2AE9AAEC6CD',
        },
        needsMentorGameplay: false,
    },
    {
        id: 'romance-invisigal', titleEn: 'Romance: Invisigal (Courtney)', titlePt: 'Romance: Invisigal (Courtney)',
        summaryEn: 'Movie date in Episode 4, Sweet Exit ≥ 10, Mentor ≥ 45, [Lean In] in Episode 7 and [Untie Her] in Episode 8.',
        summaryPt: 'Cinema no Episódio 4, Química ≥ 10, Mentor ≥ 45, [Lean In] no Episódio 7 e [Untie Her] no Episódio 8.',
        weights: { sweet: 3, mentor: 1.2, hero: 0.1, antihero: -0.05 },
        overrides: {
            ep7_lean: '11DA68015BA244729212D2A06CB7245C',
            ep8_untie: '244B7ECEB10A47D9912FBED39C7E4031',
        },
        needsMentorGameplay: true,
    },
    {
        id: 'no-romance', titleEn: 'No romance (friends)', titlePt: 'Sem romance (amizade)',
        summaryEn: 'Decline both routes: don’t kiss Blazer, pump the brakes in Episode 5, reject Invisigal’s lean-in and keep Sweet Exit below 10.',
        summaryPt: 'Recuse as duas rotas: não beije a Blazer, pule fora no Ep. 5, recuse o beijo da Invisigal e mantenha Química abaixo de 10.',
        explicit: ['ep4_date', 'ep4_dinner_kiss', 'ep5_second_date', 'ep7_lean', 'ep7_reveal'],
        overrides: {
            ep4_date: '4A517E0274104BA6B9C8DF4B371D5B68',
            ep4_dinner_kiss: '18E181BF27274C25BDD8F6053BFE575F',
            ep5_second_date: '4F4001D3098A415FB5ED8C94E3CECF27',
            ep7_lean: '37CB980A3FD246BCA8F8F2AE9AAEC6CD',
            ep7_reveal: '343D0D75FDC04C6F9726FFE227E62446',
        },
        needsMentorGameplay: false,
    },
];

const effectKeys = ['hero', 'antihero', 'mentor', 'sweet'];

function addEffects(target, effects = {}) {
    for (const key of effectKeys) {
        if (effects[key]) target[key] = (target[key] || 0) + effects[key];
    }
}

function flagsMatch(requires, flags) {
    if (!requires) return true;
    return Object.entries(requires).every(([key, value]) => flags[key] === value);
}

function minMatch(requiresMin, totals) {
    if (!requiresMin) return true;
    return Object.entries(requiresMin).every(([key, value]) => (totals[key] || 0) >= value);
}

function optionAvailable(option, step, flags, totals) {
    return flagsMatch(option.requiresFlags, flags) && minMatch(option.requiresMin, totals);
}

function optionText(option) {
    for (const id of option.ids) {
        const text = choice_catalog[id]?.text;
        if (text) return text;
    }
    return 'Unknown option';
}

function nodeLabel(step) {
    const meta = choice_node_catalog[step.nodes[0]] || {};
    return {
        episode: step.episode,
        speaker: meta.speaker || '',
        context: meta.context || '',
    };
}

function scoreOption(option, weights) {
    let score = 0;
    for (const [key, weight] of Object.entries(weights || {})) {
        score += (option.effects?.[key] || 0) * weight;
    }
    return score;
}

function pickWeighted(target, step, flags, totals) {
    if (target.overrides?.[step.id]) {
        const forced = step.options.find(option => option.ids.includes(target.overrides[step.id]));
        if (forced && optionAvailable(forced, step, flags, totals)) return forced;
    }
    let best = null;
    let bestScore = -Infinity;
    for (const option of step.options) {
        if (!optionAvailable(option, step, flags, totals)) continue;
        const score = scoreOption(option, target.weights);
        if (score > bestScore) {
            best = option;
            bestScore = score;
        }
    }
    return best || step.options[0];
}

function solveEveryman() {
    // Dynamic programming across the ordered route steps to keep both
    // Hero and Antihero as far below 20 as possible while still picking
    // one option per step (respecting branch flags and ignoring conditional
    // options that need missing counters like Sweet Exit 10+).
    let states = new Map([['0|0|{}', { hero: 0, antihero: 0, flags: {}, picks: [] }]]);
    for (const step of ROUTE_CHOICES) {
        const next = new Map();
        for (const state of states.values()) {
            if (!flagsMatch(step.requiresFlags, state.flags)) continue;
            for (const option of step.options) {
                const totals = { hero: state.hero, antihero: state.antihero, mentor: 0, sweet: 0 };
                if (option.requiresMin?.sweet && option.ids.includes('12B7AD32AD8A44D18CDA3DC9D54A463D')) continue;
                if (step.id === 'ep8_shroud') continue;
                if (!optionAvailable(option, step, state.flags, totals)) continue;
                const hero = state.hero + (option.effects?.hero || 0);
                const antihero = state.antihero + (option.effects?.antihero || 0);
                const flags = { ...state.flags, ...(option.flags || {}) };
                const key = `${hero}|${antihero}|${JSON.stringify(flags)}`;
                if (!next.has(key)) {
                    next.set(key, { hero, antihero, flags, picks: [...state.picks, { step, option }] });
                }
            }
        }
        if (!next.size) break;
        states = next;
    }
    let best = null;
    let bestScore = Infinity;
    for (const state of states.values()) {
        const over = (state.hero >= 20 ? 1000 : 0) + (state.antihero >= 20 ? 1000 : 0);
        const score = over + Math.max(state.hero, state.antihero) * 10 + (state.hero + state.antihero);
        if (score < bestScore) {
            bestScore = score;
            best = state;
        }
    }
    const picks = new Map((best?.picks || []).map(pick => [pick.step.id, pick.option]));
    return picks;
}

function savedChoiceFor(step, choices) {
    for (const node of step.nodes) {
        const found = (choices || []).find(choice => choice?.node === node);
        if (found) return found;
    }
    return null;
}

function savedChosenOption(step, savedChoice) {
    if (!savedChoice) return null;
    const id = savedChoice.optionId;
    return step.options.find(option => option.ids.includes(id)) || null;
}

function targetProgress(target, stats = {}, summary = null) {
    const num = value => {
        if (value == null || value === '') return null;
        const n = Number(value);
        return Number.isFinite(n) ? n : null;
    };
    const hero = num(stats['NV_Robert Hero']);
    const antihero = num(stats['NV_Robert Antihero']);
    const mentor = num(stats['NV_RobertMentorCounter']);
    const sweet = num(stats['NV_SweetExitCounter']);
    const killed = num(stats['BV_Robert Killed Shroud']);
    const leaned = num(stats['BV_Leaned In']);
    const kissedBlazer = num(stats['BV_104 Kissed Blazer']);
    const choseInvisigal = num(stats['BV_Chose Invisigal']);
    const backedOut = num(stats['BV_BackedOutBlazer']);
    const visiGood = summary?.visiGood ?? null;
    const relationship = summary?.relationship ?? null;
    const rows = [];
    let met = null;
    const push = (labelEn, labelPt, value, goal, ok) => rows.push({ labelEn, labelPt, value, goal, met: ok });
    switch (target.id) {
        case 'true-hero':
            push('Hero', 'Herói', hero, `≥ ${ROUTE_THRESHOLDS.hero}`, hero != null && hero >= ROUTE_THRESHOLDS.hero);
            push('Antihero', 'Anti-herói', antihero, `< ${ROUTE_THRESHOLDS.hero}`, antihero != null && antihero < ROUTE_THRESHOLDS.hero);
            met = hero != null && hero >= ROUTE_THRESHOLDS.hero;
            break;
        case 'antihero':
            push('Antihero', 'Anti-herói', antihero, `≥ ${ROUTE_THRESHOLDS.antihero}`, antihero != null && antihero >= ROUTE_THRESHOLDS.antihero);
            push('Hero', 'Herói', hero, `< ${ROUTE_THRESHOLDS.antihero}`, hero != null && hero < ROUTE_THRESHOLDS.antihero);
            met = antihero != null && antihero >= ROUTE_THRESHOLDS.antihero;
            break;
        case 'everyman':
            push('Hero', 'Herói', hero, `< ${ROUTE_THRESHOLDS.hero}`, hero != null && hero < ROUTE_THRESHOLDS.hero);
            push('Antihero', 'Anti-herói', antihero, `< ${ROUTE_THRESHOLDS.antihero}`, antihero != null && antihero < ROUTE_THRESHOLDS.antihero);
            met = hero != null && antihero != null && hero < ROUTE_THRESHOLDS.hero && antihero < ROUTE_THRESHOLDS.antihero;
            break;
        case 'visi-hero':
        case 'spare-shroud':
        case 'kill-shroud':
            push('Mentor', 'Mentor', mentor, `≥ ${ROUTE_THRESHOLDS.mentor}`, mentor != null && mentor >= ROUTE_THRESHOLDS.mentor);
            if (target.id !== 'visi-hero') {
                const want = target.id === 'spare-shroud' ? 0 : 1;
                push('Shroud fate', 'Destino do Shroud', killed == null ? null : killed === 1 ? 'Kill' : 'Spare', target.id === 'spare-shroud' ? 'Spare' : 'Kill', killed === want);
                met = mentor != null && mentor >= ROUTE_THRESHOLDS.mentor && killed === want;
            } else {
                met = mentor != null && mentor >= ROUTE_THRESHOLDS.mentor;
            }
            break;
        case 'visi-villain':
            push('Mentor', 'Mentor', mentor, `< ${ROUTE_THRESHOLDS.mentor}`, mentor != null && mentor < ROUTE_THRESHOLDS.mentor);
            met = mentor != null && mentor < ROUTE_THRESHOLDS.mentor;
            break;
        case 'romance-blazer':
            push('Kissed Blazer (Ep. 4)', 'Beijou Blazer (Ep. 4)', kissedBlazer, '1', kissedBlazer === 1);
            push('Route', 'Rota', relationship, 'Blonde Blazer', relationship === 'Blonde Blazer (Mandy)');
            met = relationship === 'Blonde Blazer (Mandy)';
            break;
        case 'romance-invisigal':
            push('Sweet Exit', 'Química com a Visi', sweet, `≥ ${ROUTE_THRESHOLDS.sweetExit}`, sweet != null && sweet >= ROUTE_THRESHOLDS.sweetExit);
            push('Mentor', 'Mentor', mentor, `≥ ${ROUTE_THRESHOLDS.mentor}`, mentor != null && mentor >= ROUTE_THRESHOLDS.mentor);
            push('Leaned In (Ep. 7)', 'Retribuiu o beijo (Ep. 7)', leaned, '1', leaned === 1);
            push('Route', 'Rota', relationship, 'Invisigal', relationship === 'Invisigal (Courtney)');
            met = relationship === 'Invisigal (Courtney)' && leaned === 1 && (sweet == null || sweet >= ROUTE_THRESHOLDS.sweetExit) && (mentor == null || mentor >= ROUTE_THRESHOLDS.mentor);
            break;
        case 'no-romance':
            push('Route', 'Rota', relationship, 'None', relationship === 'None');
            met = relationship === 'None';
            break;
        default:
            break;
    }
    return { rows, met, values: { hero, antihero, mentor, sweet } };
}

/**
 * Build a step-by-step plan for a target ending.
 * @param {string} targetId
 * @param {{stats?: object, choices?: Array, summary?: object}} context
 */
export function buildEndingPlan(targetId, context = {}) {
    const target = ROUTE_TARGETS.find(item => item.id === targetId) || ROUTE_TARGETS[0];
    const stats = context.stats || {};
    const choices = context.choices || [];
    const maxEpisode = choices.reduce((max, choice) => Math.max(max, Number(choice?.episode) || 0), 0);
    const flags = {};
    const projected = { hero: 0, antihero: 0, mentor: 0, sweet: 0 };

    const everymanPicks = target.everyman ? solveEveryman() : null;
    const explicitSet = target.explicit ? new Set(target.explicit) : null;
    const steps = [];

    for (const step of ROUTE_CHOICES) {
        if (explicitSet && !explicitSet.has(step.id)) continue;
        const stepFlags = { ...flags };
        if (!flagsMatch(step.requiresFlags, stepFlags)) continue;
        // Shroud fate is a conditional capstone; expose it only in the dedicated goals.
        if (step.id === 'ep8_shroud' && !target.overrides?.ep8_shroud) continue;
        if (!target.overrides?.[step.id] && !minMatch(step.requiresMin, { ...projected, ...targetProgress(target, stats, context.summary).values })) continue;
        const chosen = everymanPicks
            ? everymanPicks.get(step.id) || pickWeighted(target, step, stepFlags, projected)
            : pickWeighted(target, step, stepFlags, projected);
        if (!chosen) continue;
        Object.assign(flags, chosen.flags || {});
        addEffects(projected, chosen.effects);

        const meta = nodeLabel(step);
        const savedChoice = savedChoiceFor(step, choices);
        const savedOption = savedChosenOption(step, savedChoice);
        let status;
        if (savedChoice) {
            status = chosen.ids.includes(savedChoice.optionId) ? 'done' : 'different';
        } else if (maxEpisode === 0 || step.episode > maxEpisode) {
            status = 'upcoming';
        } else {
            status = 'missing';
        }
        steps.push({
            id: step.id,
            episode: step.episode,
            nodes: step.nodes,
            speaker: meta.speaker,
            context: meta.context,
            recommended: {
                ids: chosen.ids,
                optionId: chosen.ids[0],
                text: optionText(chosen),
                effects: chosen.effects || {},
            },
            status,
            chosen: savedChoice ? {
                optionId: savedChoice.optionId,
                text: savedOption ? optionText(savedOption) : (savedChoice.text || savedChoice.optionId),
                effects: savedOption?.effects || {},
            } : null,
            noteEn: step.noteEn || '',
            notePt: step.notePt || '',
        });
    }

    const progress = targetProgress(target, stats, context.summary);
    const gameplay = target.needsMentorGameplay
        ? ROUTE_GAMEPLAY.filter(item => item.id !== 'hero_anti_sources')
        : ROUTE_GAMEPLAY.filter(item => item.id === 'hero_anti_sources');

    const mentorOnRoute = projected.mentor;
    const currentMentor = progress.values.mentor;
    const mentorShort = target.needsMentorGameplay && (currentMentor == null || currentMentor < ROUTE_THRESHOLDS.mentor);
    const warningEn = mentorShort
        ? `Mentor on file: ${currentMentor ?? '—'}/${ROUTE_THRESHOLDS.mentor}. The dialogue route adds +${projected.mentor} Mentor; complete the gameplay checklist to reach ${ROUTE_THRESHOLDS.mentor} in-game.`
        : '';
    const warningPt = mentorShort
        ? `Mentor no save: ${currentMentor ?? '—'}/${ROUTE_THRESHOLDS.mentor}. As escolhas da rota somam +${projected.mentor} de Mentor; complete o checklist de gameplay para chegar a ${ROUTE_THRESHOLDS.mentor} no jogo.`
        : '';
    const pending = steps.filter(step => step.status !== 'done');
    const meaningful = pending.filter(step =>
        Object.keys(step.recommended.effects || {}).length > 0 ||
        Boolean(step.noteEn || step.notePt)
    );
    const pickPending = list => list.find(step => step.status === 'different')
        || list.find(step => step.status === 'upcoming')
        || list.find(step => step.status === 'missing')
        || null;
    const firstPending = pickPending(meaningful) || pickPending(pending) || null;

    return {
        target,
        summary: { rows: progress.rows, met: progress.met, values: progress.values },
        steps,
        gameplay,
        projected,
        mentorOnRoute,
        warningEn,
        warningPt,
        firstPending,
        sources: ROUTE_SOURCES,
    };
}
