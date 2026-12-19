// Official Dispatch achievement/trophy definitions (Steam app 2592160 / PS5).
// Unlock states shown by the site are derived locally from save data, not read from Steam/PSN.
// Guides were checked against Polygon's per-episode choice guides (Jan 2026),
// TheGamer achievement guide (Dec 2025), games.gg achievement guide (Nov 2025),
// Tpose Gaming walkthroughs (2026) and the Steam 100% guide; community-dependent
// trophies (donut/store) and live shift rolls are explicitly marked as such.
export const trophy_catalog = [
    {
        id: 'ACH_HIRED', title: '"Did I drool on you?"', requirement: 'Hired at SDN', category: 'Story',
        guideEn: 'Story: unlock automatically at the end of Episode 1 after being hired at SDN.',
        guidePt: 'História: desbloqueia automaticamente no fim do Episódio 1, ao ser contratado pela SDN.',
    },
    {
        id: 'ACH_LISTEN', title: '"You gonna eat those twinks?"', requirement: 'Disobeyed by Invisigal', category: 'Story',
        guideEn: 'Story: unlock by finishing Episode 2 (Granny’s Donuts sequence). TheGamer’s guide notes that choosing “The suit isn’t Mecha Man” in the break-room scene guarantees the disobedience beat.',
        guidePt: 'História: desbloqueia ao concluir o Episódio 2 (sequência da Granny’s Donuts). O guia do TheGamer indica que escolher “The suit isn’t Mecha Man” na cena do intervalo garante a cena de desobediência.',
    },
    {
        id: 'ACH_CONVOY', title: '"All gas no brakes baby."', requirement: 'Protected Los Angeles', category: 'Story',
        guideEn: 'Story: in Episode 8, keep the city health bar above zero and defeat Coupé/Sonar during the final dispatch sequence.',
        guidePt: 'História: no Episódio 8, mantenha a barra de saúde da cidade acima de zero e derrote Coupé/Sonar durante a sequência final de despacho.',
    },
    {
        id: 'ACH_PERFORMANCE', title: 'Career Development', requirement: 'Aced Your Performance Review', category: 'Story',
        guideEn: 'Story: reach Dispatcher rank (career rank 4) by the end of the game. Finish calls and shifts consistently; the save’s career rank field stores progress.',
        guidePt: 'História: chegue ao cargo de Despachante (rank de carreira 4) até o fim do jogo. Conclua chamadas e turnos com consistência; o campo de rank de carreira do save guarda o progresso.',
    },

    {
        id: 'ACH_KNIFE', title: '"But I cheered for Invisigal..."', requirement: 'Collected a Knife', category: 'Choice',
        guideEn: 'Choice (exclusive): at the end of Episode 3, choose to cut Coupé from the Z-Team. Her exit interview gives Robert a knife.',
        guidePt: 'Escolha (exclusivo): no fim do Episódio 3, escolha cortar a Coupé do Z-Team. A entrevista de saída dela rende uma faca ao Robert.',
    },
    {
        id: 'ACH_TIE', title: '"Watch your back, Robert."', requirement: 'Collected a Tie', category: 'Choice',
        guideEn: 'Choice (exclusive): at the end of Episode 3, choose to cut Sonar from the Z-Team. His exit interview gives Robert a tie.',
        guidePt: 'Escolha (exclusivo): no fim do Episódio 3, escolha cortar o Sonar do Z-Team. A entrevista de saída dele rende uma gravata ao Robert.',
    },
    {
        id: 'ACH_FIRST_SHOT', title: '"It smells very chemically in here."', requirement: 'Gave Him His First Shot', category: 'Choice',
        guideEn: 'Choice (exclusive): in Episode 4, choose Waterboy to join the Z-Team instead of Phenomaman (and give him the pep talk during his first shift).',
        guidePt: 'Escolha (exclusivo): no Episódio 4, escolha o Waterboy para entrar no Z-Team em vez do Phenomaman (e dê o apoio a ele no primeiro turno).',
    },
    {
        id: 'ACH_SECOND_CHANCE', title: '"I wish to make love to you again."', requirement: 'Gave Him a Second Chance', category: 'Choice',
        guideEn: 'Choice (exclusive): in Episode 4, choose Phenomaman to join the Z-Team instead of Waterboy.',
        guidePt: 'Escolha (exclusivo): no Episódio 4, escolha o Phenomaman para entrar no Z-Team em vez do Waterboy.',
    },
    {
        id: 'ACH_TRUTH_TOLD', title: '"That’s, like, a real superhero."', requirement: 'Told the Truth', category: 'Choice',
        guideEn: 'Choice (Episode 5): when Punch Up asks who you really are at the bar, pick “I’m Mecha Man.” (+5 Mentor). Flambae will attack and miss the next shift.',
        guidePt: 'Escolha (Episódio 5): quando o Punch Up pergunta quem você realmente é no bar, escolha “I’m Mecha Man.” (+5 Mentor). O Flambae vai atacar e faltar ao próximo turno.',
    },
    {
        id: 'ACH_TRUTH_HID', title: '"I’m the guy behind the desk."', requirement: 'Hid the Truth', category: 'Choice',
        guideEn: 'Choice (Episode 5): when Punch Up asks who you really are, pick “I’m Robert.” (-5 Mentor). Flambae stays on the team for the next shift.',
        guidePt: 'Escolha (Episódio 5): quando o Punch Up pergunta quem você realmente é, escolha “I’m Robert.” (-5 Mentor). O Flambae continua no time no próximo turno.',
    },
    {
        id: 'ACH_MENTOR_SUCCESS', title: '"Sorry, kid."', requirement: 'Succeeded as a Mentor', category: 'Choice',
        guideEn: 'Choice route: finish Episode 8 with Mentor ≥ 45 (current patch). Defend Invisigal in Episode 7 (+5), reveal “I’m Mecha Man.” (+5), [Untie Her] in Episode 8 (+5), take the movie date (+5), avoid Mentor penalties and complete the mentor actions: Invisigal’s successful dispatches (+1 each), Blonde Blazer’s training (+5), and hacking sequences.',
        guidePt: 'Rota de escolhas: termine o Episódio 8 com Mentor ≥ 45 (patch atual). Defenda a Invisigal no Episódio 7 (+5), revele “I’m Mecha Man.” (+5), escolha [Untie Her] no Episódio 8 (+5), vá ao cinema (+5), evite penalidades e cumpra as ações de mentor: despachos de sucesso da Invisigal (+1 cada), treinamento com a Blonde Blazer (+5) e sequências de hacking.',
    },
    {
        id: 'ACH_MENTOR_FAIL', title: '"Didn’t see that coming?"', requirement: 'Failed as a Mentor', category: 'Choice',
        guideEn: 'Choice route: finish Episode 8 with Mentor below 45. Cutting Invisigal in Episode 7 (-5), hiding your identity (-5), [Go It Alone] (-5) and failed hacks/dispatches push you below the threshold; Invisigal then kills Shroud.',
        guidePt: 'Rota de escolhas: termine o Episódio 8 com Mentor abaixo de 45. Cortar a Invisigal no Episódio 7 (-5), esconder a identidade (-5), [Go It Alone] (-5) e falhar hacks/despachos derrubam o contador; a Invisigal então mata o Shroud.',
    },
    {
        id: 'ACH_MERCY', title: '"I can confirm he’s a bad ass."', requirement: 'Chose the Path of Mercy', category: 'Choice',
        guideEn: 'Choice (Episode 8, good Mentor path only): after the final fight choose [Spare Him]. Needs Mentor ≥ 45; Sparing gives +5 Hero and unlocks this trophy.',
        guidePt: 'Escolha (Episódio 8, só no caminho de bom Mentor): após a luta final escolha [Spare Him]. Exige Mentor ≥ 45; poupar dá +5 Herói e libera este troféu.',
    },
    {
        id: 'ACH_VENGEANCE', title: '"Muuuuurrrdaaaaah!"', requirement: 'Chose the Path of Vengeance', category: 'Choice',
        guideEn: 'Choice (Episode 8, good Mentor path only): after the final fight choose [Kill Him]. Needs Mentor ≥ 45; killing gives +5 Antihero.',
        guidePt: 'Escolha (Episódio 8, só no caminho de bom Mentor): após a luta final escolha [Kill Him]. Exige Mentor ≥ 45; matar dá +5 Anti-herói.',
    },
    {
        id: 'ACH_CAR', title: '"Any plans tonight?"', requirement: 'Kissed on a Car', category: 'Choice',
        guideEn: 'Romance route (Blonde Blazer): in Episode 4 choose [Dinner with Blazer] and [Kiss Her]; in Episode 5 do not pick “Let’s pump the brakes.” (choose Mandy/Blonde Blazer/Either works). Finish Episode 8 with the Mandy route active to kiss on the car.',
        guidePt: 'Rota de romance (Blonde Blazer): no Episódio 4 escolha [Dinner with Blazer] e [Kiss Her]; no Episódio 5 não escolha “Let’s pump the brakes.” (escolha Mandy/Blonde Blazer/Either works). Termine o Episódio 8 com a rota da Mandy ativa para beijar no carro.',
    },
    {
        id: 'ACH_STRETCHER', title: '"I\'m a bleeder."', requirement: 'Kissed on a Stretcher', category: 'Choice',
        guideEn: 'Romance route (Invisigal): choose [Movie with Invisigal] in Episode 4 (+5 Sweet Exit), build Sweet Exit to 10+ (All the time, How was I, I had a good time, Do you think she likes me?, supportive party answers, locker-room “I care about you” and “I forgive you”), keep Mentor ≥ 45, pick [Lean In] in Episode 7 and [Untie Her] in Episode 8.',
        guidePt: 'Rota de romance (Invisigal): escolha [Movie with Invisigal] no Episódio 4 (+5 Química), chegue a Química 10+ (All the time, How was I, I had a good time, Do you think she likes me?, respostas de apoio na festa, “I care about you” e “I forgive you” no vestiário), mantenha Mentor ≥ 45, escolha [Lean In] no Episódio 7 e [Untie Her] no Episódio 8.',
    },
    {
        id: 'ACH_FRIENDS', title: '"We can just be friends."', requirement: 'Kept Romance Out of the Workplace', category: 'Choice',
        guideEn: 'No-romance route: decline both leads. Avoid [Kiss Her] after the Episode 4 dinner, choose “Let’s pump the brakes.” in Episode 5, reject the locker-room kiss ([Lean Out] or “We’re done.”) and keep Sweet Exit below 10.',
        guidePt: 'Rota sem romance: recuse as duas. Evite [Kiss Her] depois do jantar do Episódio 4, escolha “Let’s pump the brakes.” no Episódio 5, recuse o beijo do vestiário ([Lean Out] ou “We’re done.”) e mantenha Química abaixo de 10.',
    },
    {
        id: 'ACH_DONUT', title: '"Love ‘em from my mouth to my butt."', requirement: 'Chose the Least Popular Donut', category: 'Choice',
        guideEn: 'Community choice (Episode 2): in Granny’s Donuts pick the donut with the lowest live player percentage shown after the choice. At the time of writing guides listed “Plain glazed.”; because this is a live global stat, replay Episode 2 if another option drops lower.',
        guidePt: 'Escolha comunitária (Episódio 2): na Granny’s Donuts escolha o donut com a menor porcentagem ao vivo de jogadores exibida após a escolha. Na época dos guias, o menor era “Plain glazed.”; como é estatística global ao vivo, repita o Episódio 2 se outro cair abaixo.',
    },
    {
        id: 'ACH_STORE', title: '"There. You happy now?"', requirement: 'Chose the Least Popular Item from the Store', category: 'Choice',
        guideEn: 'Community choice (Episode 7): at the start of the episode, choose the store item with the lowest live global percentage (historically “Cigar”). The stat screen after the choice confirms it; replay Episode 7 if another item becomes least popular.',
        guidePt: 'Escolha comunitária (Episódio 7): no começo do episódio, escolha o item da loja com a menor porcentagem global ao vivo (historicamente “Cigar”/charuto). A tela de estatísticas após a escolha confirma; repita o Episódio 7 se outro item virar o menos escolhido.',
    },

    {
        id: 'ACH_SCEN_SUCCESS', title: 'Fool’s Luck', requirement: 'Succeeded a Call with <15% of Success', category: 'Dispatch',
        guideEn: 'Dispatch RNG: send any available hero to a call whose success chance is below 15% and get a lucky success. The save’s luckyStat field records when it happens; retry/replay a shift if needed.',
        guidePt: 'RNG de despacho: envie qualquer herói disponível para uma chamada com chance de sucesso abaixo de 15% e tenha a sorte de vencer. O campo luckyStat do save registra quando acontece; tente de novo/rejogue o turno se precisar.',
    },
    {
        id: 'ACH_SCEN_PERFECT', title: 'Shift Was Lit', requirement: 'Completed a Z-Team Shift Without Missing or Failing a Call', category: 'Dispatch',
        guideEn: 'Dispatch: finish a whole Z-Team shift with zero failures and zero missed calls. Easier in early episodes once heroes have a few levels; keep spare heroes ready and send just enough to each call.',
        guidePt: 'Despacho: conclua um turno inteiro do Z-Team sem falhas e sem chamadas perdidas. Mais fácil nos episódios iniciais com heróis nivelados; mantenha heróis de reserva e envie só o necessário para cada chamada.',
    },
    {
        id: 'ACH_SCEN_FAIL', title: 'Snake Eyes', requirement: 'Failed a Call with >70% of Success', category: 'Dispatch',
        guideEn: 'Dispatch RNG: fail a call that had more than 70% success chance. Assign a strong/well-matched hero and let a bad roll happen naturally; it cannot be forced reliably.',
        guidePt: 'RNG de despacho: falhe uma chamada que tinha mais de 70% de chance de sucesso. Envie um herói forte/com bom encaixe e deixe o azar acontecer naturalmente; não dá para forçar com certeza.',
    },
    {
        id: 'ACH_PERFECT', title: 'Nailed It', requirement: 'Achieved a Perfect Dispatch With Only One Hero', category: 'Dispatch',
        guideEn: 'Dispatch: assign exactly one hero to a call and cover the call’s stat graph perfectly (a perfect dispatch rating). Do not add extra heroes to that call.',
        guidePt: 'Despacho: envie exatamente um herói para uma chamada e cubra o grafo de atributos dela com perfeição (avaliação de despacho perfeita). Não adicione heróis extras nessa chamada.',
    },
    {
        id: 'ACH_SCEN_MAX', title: 'Overkill', requirement: 'Covered the Entire Graph on a Single Call', category: 'Dispatch',
        guideEn: 'Dispatch: cover 100% of a call’s stat graph in one call. Assign several heroes with different stats combined so every branch is filled (late-game teams make this easiest).',
        guidePt: 'Despacho: cubra 100% do grafo de atributos de uma chamada em uma única chamada. Envie vários heróis com atributos diferentes combinados para preencher todos os ramos (o time do fim do jogo facilita).',
    },
    {
        id: 'ACH_SCEN_MODS', title: 'Modded', requirement: 'Reached all bonuses and successfully avoid all failures', category: 'Dispatch',
        guideEn: 'Dispatch: in one shift, hit every XP bonus threshold (star) on every call that has one and avoid every instant-fail stat (X) on those calls. Bonus/fail modifiers start appearing around Episode 6; Episode 7 or 8 is easiest with a leveled roster.',
        guidePt: 'Despacho: em um turno, bata todas as metas de bônus de XP (estrela) de todas as chamadas que tiverem e evite todo atributo de falha instantânea (X) nessas chamadas. Modificadores de bônus/falha começam por volta do Ep. 6; os Eps. 7 ou 8 são mais fáceis com o time nivelado.',
    },

    {
        id: 'ACH_HERO_MAX', title: 'From Zero To Hero', requirement: 'Maxed Out a Hero — reached Rank 10', category: 'Heroes',
        guideEn: 'Hero progression: level one hero to Rank 10 (the cap) by repeatedly sending them on successful dispatches and training shifts. Focus XP on a single hero.',
        guidePt: 'Progressão de herói: leve um herói ao Rank 10 (o máximo) enviando-o repetidamente em despachos de sucesso e turnos de treino. Concentre o XP em um único herói.',
    },
    {
        id: 'ACH_STAT_MAX', title: 'Min Max', requirement: 'Upgraded a Stat to 10', category: 'Heroes',
        guideEn: 'Hero progression: spend upgrade points on one hero stat until it reaches 10. The 19 Nov 2025 patch fixed unlock issues with random stat points.',
        guidePt: 'Progressão de herói: gaste pontos de upgrade em um atributo de um herói até chegar a 10. O patch de 19/11/2025 corrigiu problemas de desbloqueio com pontos aleatórios.',
    },
    {
        id: 'ACH_SYNERGY', title: 'Work Spouse', requirement: 'Reached Max Synergy With a Hero Duo — Level 3', category: 'Heroes',
        guideEn: 'Hero progression: keep pairing two compatible heroes on calls together until their duo synergy reaches Level 3 (max). Check the duo/synergy banner when choosing pairs.',
        guidePt: 'Progressão de herói: continue enviando dois heróis compatíveis juntos nas chamadas até a sinergia de dupla chegar ao Nível 3 (máximo). Confira o banner de dupla/sinergia ao escolher o par.',
    },
    {
        id: 'ACH_POWER', title: 'Power Trip', requirement: 'Expanded Powers for 4 Different Heroes', category: 'Heroes',
        guideEn: 'Hero progression: use Blonde Blazer’s hero training to unlock expanded powers on four different heroes. Unlock a hero’s starting ability first (send them on a dispatch), then pick the training upgrade when offered.',
        guidePt: 'Progressão de herói: use o treinamento da Blonde Blazer para desbloquear poderes expandidos em quatro heróis diferentes. Desbloqueie primeiro a habilidade inicial do herói (envie-o em um despacho) e escolha o upgrade de treinamento quando aparecer.',
    },
    {
        id: 'ACH_TRAIN', title: 'Getting to Know Yous', requirement: 'Discovered Every Hero’s Starting Power', category: 'Heroes',
        guideEn: 'Hero progression: discover the starting power of all eight starting heroes by using each one in dispatches. Check the Hero Database/save field for discovered abilities.',
        guidePt: 'Progressão de herói: descubra o poder inicial dos oito heróis iniciais usando cada um nos despachos. Confira o banco de heróis/campo de habilidades descobertas no save.',
    },
    {
        id: 'ACH_HEAL_TWICE', title: 'Phoenixes Down', requirement: 'Healed the Same Hero Twice in a Shift', category: 'Heroes',
        guideEn: 'Shift gameplay: heal the same hero twice during one shift. Use the once-per-shift manual heal on that hero, then injure them again and heal/revive them via Malevola’s ability (per TheGamer’s guide).',
        guidePt: 'Gameplay de turno: cure o mesmo herói duas vezes durante um turno. Use a cura manual (uma vez por turno) nesse herói, machuque-o de novo e cure/reviva com a habilidade da Malevola (segundo o guia do TheGamer).',
    },

    {
        id: 'ACH_HACK_ALL', title: 'H4ck3d by R0b3rt', requirement: 'Succeeded On All Hacking Levels', category: 'Hacking',
        guideEn: 'Hacking: complete all 28 hacking sequences across Episodes 1–8, including pure hacking calls and hacking interruptions. Accept every hacking mission and never skip one. The Nov 2025 patch fixed the unlock; current guides report Unlimited Hacking Attempts no longer blocks it (for extra safety, turn it off).',
        guidePt: 'Hacking: conclua todas as 28 sequências de hacking dos Episódios 1–8, incluindo chamadas só de hacking e interrupções. Aceite toda missão de hacking e não pule nenhuma. O patch de nov/2025 corrigiu o desbloqueio; guias atuais dizem que Unlimited Hacking Attempts não bloqueia mais (por segurança, deixe desligado).',
    },
    {
        id: 'ACH_HACK_FAST', title: 'Burning Chrome', requirement: 'Completed a Hacking Level With at least a third of the Timer Left', category: 'Hacking',
        guideEn: 'Hacking: finish a hacking level with at least one-third of the timer remaining. Learn the shortest path and complete the final node early; Episode 1–2 levels are the easiest. The save does not store timer remaining.',
        guidePt: 'Hacking: conclua um nível de hacking com pelo menos um terço do tempo restante. Decore o caminho mais curto e finalize o último nó cedo; níveis dos Eps. 1–2 são os mais fáceis. O save não guarda o tempo restante.',
    },
    {
        id: 'ACH_HACK_SLOW', title: 'Time’s Running Out', requirement: 'Completed a Hacking Level With less than 5 Seconds Left', category: 'Hacking',
        guideEn: 'Hacking: finish a hacking level with fewer than 5 seconds left on the timer. On an easy early level, solve everything except the final connection and complete it near 5 seconds. The save does not store timer remaining.',
        guidePt: 'Hacking: conclua um nível de hacking com menos de 5 segundos no relógio. Em um nível fácil do início, resolva tudo menos a conexão final e complete perto dos 5 segundos. O save não guarda o tempo restante.',
    },
    {
        id: 'ACH_VIRUS', title: 'Anti-Antivirus Club', requirement: 'Destroyed 3 Antiviruses in Less Than 15 Seconds', category: 'Hacking',
        guideEn: 'Hacking: destroy 3 red antiviruses within 15 seconds. Episode 6 has a sequence that spawns several at once; use electrical charges/nodes to destroy them in quick succession.',
        guidePt: 'Hacking: destrua 3 antivírus vermelhos em menos de 15 segundos. O Episódio 6 tem uma sequência que gera vários de uma vez; use cargas/nós elétricos para destruí-los em sequência rápida.',
    },

    {
        id: 'ACH_DISPATCH_ALL', title: 'Dispatched', requirement: 'Collected All Achievements', category: 'Platinum',
        guideEn: 'Platinum: unlock the other 35 achievements. Mutually exclusive choices (Coupé/Sonar, Waterboy/Phenomaman, truth/hidden, Mercy/Vengeance, romance endings) require Episode Select or a second run; this site filters missing trophies and links choice trophies to the planner.',
        guidePt: 'Platina: desbloqueie os outros 35 troféus. Escolhas mutuamente exclusivas (Coupé/Sonar, Waterboy/Phenomaman, verdade/esconder, Mercy/Vengeance, finais de romance) exigem repetir episódios ou uma segunda run; o site filtra os troféus faltantes e liga os de escolha ao planejador.',
    },
];
