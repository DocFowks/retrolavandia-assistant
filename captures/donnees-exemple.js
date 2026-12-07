/**
 * Données d'exemple pour photographier le panneau de l'extension hors du jeu.
 * Chargé après les vrais scripts de l'extension : on ne remplace que ce qui vient du jeu
 * (personnage, carte, objectifs…) et l'état du moteur. Rien ici n'est lu dans le vrai jeu.
 */
(function () {
  'use strict';
  const RLBot = window.RLBot;
  const now = Date.now();

  // --- Personnage et carte d'exemple -----------------------------------------------------
  const team = [
    { species: 'tyranitar', nickname: null, level: 60, hp: 883, maxHp: 883 },
    { species: 'gengar', nickname: null, level: 60, hp: 724, maxHp: 724 },
    { species: 'electrode', nickname: null, level: 44, hp: 538, maxHp: 538 },
    { species: 'persian', nickname: null, level: 43, hp: 538, maxHp: 538 },
    { species: 'arbok', nickname: null, level: 42, hp: 513, maxHp: 513 },
    { species: 'fearow', nickname: null, level: 42, hp: 526, maxHp: 526 },
  ];
  const ch = {
    name: 'Veilleur',
    level: 60,
    xp: 1840000,
    kamas: 360322,
    hp: 1714,
    maxHp: 1714,
    team,
    quests: {},
    flags: {},
    jobs: { artisan: { level: 31 }, cueilleur: { level: 27 } },
    stats: { points: 0 },
  };
  const ITEM_NAMES = {
    ball_sombre: 'Ball Sombre',
    ball_sepulcrale: 'Ball Sépulcrale',
    eclat_voltorbe: 'Éclat de Voltorbe',
    cire_cierge: 'Cire de Cierge',
    herbe_amere: 'Herbe amère',
    baie_oran: 'Baie Oran',
    ble: 'Blé',
    jeton_glad_bronze: 'Gladiaton de bronze',
  };

  const b = RLBot.bridge || (RLBot.bridge = {});
  Object.assign(b, {
    getChar: () => ch,
    getMapId: () => 'Astrub_7408',
    getMapMeta: () => ({ name: 'Faubourgs d’Astrub', sub: 'Faubourgs d’Astrub', area: 'astrub' }),
    getMode: () => 'explore',
    getItemName: (id) => ITEM_NAMES[id] || id,
    countItemEverywhere: () => 42,
    countBalls: () => 265,
    canGather: () => ({ ok: true }),
    getExplore: () => ({ player: { x: 15, y: 14 } }),
    getMobs: () => [
      { id: 1, x: 9, y: 18, stars: 10, boss: false, members: [{ species: 'trapinch', level: 58 }, { species: 'altaria', level: 57 }] },
      { id: 2, x: 17, y: 13, stars: 4, boss: false, members: [{ species: 'swinub', level: 56 }] },
    ],
    getNpcs: () => [{ id: 'astrub_torvald', x: 15, y: 15 }],
    getDialogElements: () => null,
    getQuestObjectives: () => [
      {
        quest: { id: 'ebene', name: 'Le Dofus Ébène', main: true },
        offer: false,
        text: 'Retrouver M. Fuji au Bois Maudit et lui rendre les 3 Éclats d’Ébène',
        short: 'M. Fuji',
        map: 'Astrub_8701',
        progress: '3/3',
      },
      { quest: { id: 'a_biscotte', name: 'Biscotte' }, offer: false, text: 'Capturer un Évoli et le montrer à Tolot', short: 'Tolot' },
    ],
  });

  const h = RLBot.hooks || (RLBot.hooks = {});
  Object.assign(h, {
    songesAllowed: () => true,
    listPresets: () => [{ id: 1, name: 'Farm' }, { id: 2, name: 'Donjon' }],
    getAutoBank: () => true,
    getDungeonRun: () => ({ id: 'dragoeuf', room: 2 }),
    getDungeon: () => ({ name: 'Nid des Dragœufs', rooms: [{}, {}, {}, {}, {}] }),
    listDungeons: () => [
      { id: 'fongus', name: 'Grotte Fongique', minLevel: 20, key: 'cle_fongus', fare: 3000, rooms: [{}, {}, {}, {}] },
      { id: 'kimbo', name: 'Canopée du Kimbo', minLevel: 38, key: 'cle_kimbo', fare: 4500, rooms: [{}, {}, {}, {}, {}] },
      { id: 'dragoeuf', name: 'Nid des Dragœufs', minLevel: 56, key: 'cle_dragoeuf', fare: 6500, rooms: [{}, {}, {}, {}, {}] },
    ],
    getSongeView: () => null,
  });

  // --- Compteurs de session -------------------------------------------------------------
  Object.assign(RLBot.combat?.stats || {}, { fightsStarted: 48, fightsWon: 46, fightsLost: 2, turnsPlayed: 391 });
  Object.assign(RLBot.gather?.stats || {}, { harvests: 137 });
  Object.assign(RLBot.quests?.stats || {}, { questsAdvanced: 9 });
  Object.assign(RLBot.gladiatrool?.stats || {}, {
    roomsCleared: 23,
    tonicsPicked: 21,
    runsCompleted: 3,
    runsFailed: 0,
    bestRoom: 8,
    lastRuns: [
      { endedAt: now - 9e5, durationSec: 840, rooms: 8, completed: true, gained: { jeton_glad_bronze: 34 } },
      { endedAt: now - 2.1e6, durationSec: 910, rooms: 8, completed: true, gained: { jeton_glad_bronze: 31 } },
    ],
  });
  if (RLBot.dungeon?.stats) Object.assign(RLBot.dungeon.stats, { roomsCleared: 14, runsCompleted: 2, entries: 3, keysUsed: 1, faresPaid: 1 });
  Object.assign(RLBot.crafting?.stats || {}, { crafts: 12, itemsMade: 120, xpGained: 8640 });

  // --- Rapport de session (bilan, onglet Bord) -------------------------------------------
  const realReport = RLBot.analytics.getReport;
  RLBot.analytics.getReport = (...args) => ({
    ...realReport(...args),
    elapsedSec: 5400,
    activeSec: 4440,
    xpGained: 508000,
    kamasGained: 47500,
    xpPerHour: 412000,
    kamasPerHour: 38500,
    fightsWon: 46,
    fightsLost: 2,
    fightsPerHour: 39,
    winRate: 96,
    challengeRate: 81,
    challengesWon: 39,
    challengesTotal: 48,
    avgFightSec: 52,
    harvests: 137,
    harvestsPerHour: 111,
    gladiaRooms: 23,
    gladiaRuns: 3,
    rareSpotted: 1,
    castsTotal: 1264,
  });

  // --- État du moteur -------------------------------------------------------------------
  const realGetState = RLBot.engine.getState;
  RLBot.engine.getState = () => {
    const st = realGetState();
    return {
      ...st,
      running: true,
      mmoActive: true,
      mode: RLBot.config.mode,
      status: 'Quête « Le Dofus Ébène » : voyage → M. Fuji',
      mapId: 'Astrub_7408',
      mapSub: 'Faubourgs d’Astrub',
      gameMode: 'explore',
      balls: 265,
      rareCount: 1,
      level: ch.level,
      hp: 1622,
      maxHp: ch.maxHp,
      kamas: ch.kamas,
      activeQuest: {
        quest: { id: 'ebene', name: 'Le Dofus Ébène', main: true },
        text: 'Retrouver M. Fuji au Bois Maudit et lui rendre les 3 Éclats d’Ébène',
        short: 'M. Fuji',
      },
    };
  };

  // --- Journal --------------------------------------------------------------------------
  const lines = [
    ['good', 'Bot démarré (mode : QUEST).'],
    ['info', 'Quête « L’Éclat du Nid » : voyage → Nid des Dragœufs'],
    ['good', 'Donjon Nid des Dragœufs : reprise de la salle atteinte.'],
    ['info', 'Nid des Dragœufs · salle 5/5 : attaque des gardiens (boss).'],
    ['info', 'Placement optimisé : Veilleur case 474 (attaque possible au 1er tour, 0 ennemi menaçant).'],
    ['info', 'Sort : Pelle Massacrante (dmg)'],
    ['good', 'Donjon : salle 5 / 5 franchie.'],
    ['good', 'Quête progressée : L’Éclat du Nid'],
    ['info', 'Quête « Le Dofus Ébène » : voyage → M. Fuji'],
  ];
  RLBot.log?.clear?.();
  for (const [lvl, msg] of lines) RLBot.log?.[lvl]?.(msg);

  // --- Pension (lue dans le stockage du navigateur au premier affichage) ---------------
  const day = new Date(now).toISOString().slice(0, 10);
  try {
    localStorage.setItem('rlbot_pension_v1', JSON.stringify({
      v: 1,
      res: { braise: 14, fibre: 31, outil: 6, laurier: 9, luciole: 2, eclat: 7 },
      lavande: 412,
      lavandeTotal: 1630,
      buildings: { feu: 6, potager: 3, etabli: 2, enclos: 2, tableau: 3, lanterne: 1, autel: 1 },
      residents: ['gengar', 'electrode', 'persian', 'arbok', 'fearow', 'eevee'].map((species, i) => ({ species, at: now - i * 3600000 })),
      species: { gengar: 1, electrode: 1, persian: 1, arbok: 1, fearow: 1, eevee: 1 },
      totals: { fight: 182, harvest: 96, craft: 14, capture: 6, token: 40, challenge: 22 },
      manual: 18,
      orders: {
        day,
        list: [
          { kind: 'fight', need: 12, got: 12, done: true },
          { kind: 'harvest', need: 20, got: 13, done: false },
          { kind: 'token', need: 10, got: 4, done: false },
        ],
        bonus: false,
      },
      stamps: [],
      skins: { owned: ['atelier', 'grimoire', 'terminal', 'jardin', 'vitrail'], active: 'atelier' },
      cosmetics: { owned: ['s-clochettes', 'w-lucioles', 'c-pompon'], tint: {}, sound: 's-clochettes', fx: null, weather: null, pet: null, volume: 0.6 },
      feed: [
        { at: now - 60000, text: '+1 braise (combat gagné)' },
        { at: now - 240000, text: '+2 fibres (récolte, à la main)' },
      ],
      lastTick: now,
      lastAway: null,
    }));
  } catch {
    // stockage indisponible : la Pension s'affiche vide
  }

  // --- Forgemagie : objets, runes et règles d'exemple (formes reprises du jeu) -------------
  const FM_ITEMS = {
    anneau_ktuelle: { id: 'anneau_ktuelle', name: 'Anneau K’Tuelle', level: 63, stats: [['chance', 15, 21], ['agilite', 15, 21], ['vitalite', 41, 61]] },
    bouclier_asse: { id: 'bouclier_asse', name: 'Bouclier d’Asse', level: 52, k: 1.3, scaled: ['vitalite'], stats: [['vitalite', 31, 50], ['crit', 2, 4]] },
    gelano: { id: 'gelano', name: 'Gelano', level: 42, stats: [['pa', 1, 1]] },
    cape_fulgurante: { id: 'cape_fulgurante', name: 'Cape Fulgurante', level: 39, stats: [['pa', 1, 1], ['dommages', 2, 3], ['sagesse', 11, 18]] },
    coiffe_bouftou: { id: 'coiffe_bouftou', name: 'Coiffe du Bouftou', level: 12, stats: [['vitalite', 11, 20], ['force', 4, 7]] },
    amulette_bouftou: { id: 'amulette_bouftou', name: 'Amulette du Bouftou', level: 10, stats: [['force', 3, 5], ['vitalite', 6, 10]] },
  };
  const RUNES = {};
  const RUNES_BY_STAT = {};
  for (const [stat, label, tiers] of [
    ['pa', 'PA', [['ga_pa', 1]]], ['pm', 'PM', [['ga_pme', 1]]], ['po', 'Portée', [['po', 1]]],
    ['vitalite', 'Vitalité', [['vi', 3], ['pa_vi', 10], ['ra_vi', 30]]], ['force', 'Force', [['fo', 1], ['pa_fo', 3], ['ra_fo', 10]]],
    ['chance', 'Chance', [['cha', 1], ['pa_cha', 3], ['ra_cha', 10]]], ['agilite', 'Agilité', [['age', 1], ['pa_age', 3], ['ra_age', 10]]],
    ['sagesse', 'Sagesse', [['sa', 1], ['pa_sa', 3]]], ['dommages', 'Dommages', [['do', 1]]], ['crit', 'Coups critiques', [['cri', 1]]],
  ]) {
    RUNES_BY_STAT[stat] = tiers.map(([id, bonus]) => (RUNES['rune_' + id] = { id: 'rune_' + id, stat, bonus, label, name: 'Rune ' + id.split('_').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ') }));
  }
  const RUNE_QTY = { rune_ga_pa: 129, rune_vi: 54, rune_pa_vi: 12, rune_ra_vi: 2, rune_cha: 88, rune_pa_cha: 20, rune_ra_cha: 3, rune_fo: 40, rune_cri: 6 };
  ch.inventory = [
    { uid: 'k1', tpl: 'anneau_ktuelle', qty: 1, stats: { chance: 21, agilite: 19, vitalite: 58 } },
    { uid: 'k2', tpl: 'anneau_ktuelle', qty: 1, stats: { chance: 18, agilite: 21, vitalite: 61 } },
    { uid: 'b1', tpl: 'bouclier_asse', qty: 1, stats: { vitalite: 47, crit: 4 } },
    { uid: 'g1', tpl: 'gelano', qty: 1, stats: { pa: 1 } },
    { uid: 'c1', tpl: 'cape_fulgurante', qty: 1, stats: { pa: 1, dommages: 3, sagesse: 18 } },
    { uid: 'h1', tpl: 'coiffe_bouftou', qty: 1, stats: { vitalite: 18, force: 6 } },
    { uid: 'a1', tpl: 'amulette_bouftou', qty: 1, stats: { force: 5, vitalite: 9 } },
    ...Object.entries(RUNE_QTY).map(([tpl, qty], i) => ({ uid: 'r' + i, tpl, qty })),
  ];
  ch.equipment = {};
  ch.jobs.fm_bijoutier = { level: 42 };
  const scale = (d, st) => (typeof d.k === 'number' && d.scaled?.includes(st) ? d.k : 1);
  // Petites icônes : un bijou de couleur par objet, une pierre par rune
  const HUES = { anneau_ktuelle: 46, bouclier_asse: 20, gelano: 200, cape_fulgurante: 280, coiffe_bouftou: 30, amulette_bouftou: 330 };
  const iconOf = (tpl) => {
    const rune = RUNES[tpl];
    const hue = rune ? { pa: 270, vitalite: 0, force: 30, chance: 200, agilite: 130, sagesse: 290, crit: 50 }[rune.stat] ?? 180 : HUES[tpl] ?? 160;
    const shape = rune
      ? '<path d="M8 1l6 7-6 7-6-7z" fill="hsl(H 70% 58%)" stroke="hsl(H 60% 25%)"/><path d="M8 3l3 5H5z" fill="hsl(H 90% 80%)"/>'
      : '<circle cx="8" cy="9" r="5.5" fill="none" stroke="hsl(H 70% 58%)" stroke-width="2.4"/><rect x="6" y="1.5" width="4" height="3.5" fill="hsl(H 90% 78%)" stroke="hsl(H 60% 25%)" stroke-width=".8"/>';
    return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16">${shape.replace(/H/g, hue)}</svg>`);
  };
  const hs = h.state || h; // RLBot.hooks.fm / .icon sont en lecture : on écrit dans l'état des hooks
  hs.icon = iconOf;
  hs.fm = {
    attempt: async () => 'exemple',
    canFm: (d) => !!FM_ITEMS[d?.id],
    jobOf: () => 'fm_bijoutier',
    natState: (d, slot) => {
      const stats = {};
      for (const [k, v] of Object.entries(slot.stats || {})) stats[k] = v < 0 ? v : Math.round((v / scale(d, k)) * 1e4) / 1e4;
      const nat = {};
      for (const [k, lo, hi] of d.stats) nat[k] = [Math.round((lo / scale(d, k)) * 1e4) / 1e4, Math.round((hi / scale(d, k)) * 1e4) / 1e4, true];
      return { stats, nat, puits: 0 };
    },
    check: () => ({ ok: true, chances: { sc: 38, sn: 41, ec: 21 } }),
    runeDefs: RUNES,
    runesByStat: RUNES_BY_STAT,
    icon: iconOf,
    preview: async () => ({}),
    breakItems: async () => 'exemple',
    fuse: async () => 'exemple',
  };
  Object.assign(b, {
    getItemDef: (tpl) => FM_ITEMS[tpl] || null,
    countItemsEverywhere: (ids) => Object.fromEntries((ids || []).map((id) => [id, { bag: RUNE_QTY[id] || 0, bank: 0, total: RUNE_QTY[id] || 0 }])),
    getItemName: (id) => ITEM_NAMES[id] || FM_ITEMS[id]?.name || RUNES[id]?.name || id,
    getNpcLocation: (id) => (id === 'atelier_bijoutier' ? { map: 'Astrub_7444', x: 12, y: 9 } : null),
  });
  b.state = b.state || {};
  b.state.npcDefs = { ...(b.state.npcDefs || {}), atelier_bijoutier: { role: 'forgemagie', fmJob: 'fm_bijoutier', name: 'Atelier des bijoutiers' } };
  RLBot.config.fmItemUid = 'b1';
  RLBot.config.fmTpl = 'bouclier_asse';
  RLBot.config.fmExo = 'pa';
  RLBot.config.fmSpeed = 'ultra';
  RLBot.config.fmPerPage = 24;
  RLBot.config.crushStat = 'chance';
  RLBot.config.crushRune = 'rune_ra_cha';
  RLBot.config.crushTarget = 10;

  // Atlas et base des butins (Récolte, Farm) : quelques cartes, ressources et espèces d'exemple
  const RES = { herbe_amere: 'Herbe amère', ble: 'Blé', ortie: 'Ortie', frene: 'Frêne', perce_neige: 'Perce-neige', chanvre: 'Chanvre' };
  const SPECIES = { altaria: 'Altaria', trapinch: 'Kraknoix', swinub: 'Marcacrin', vibrava: 'Vibraninf', gastly: 'Fantominus', pidgey: 'Roucool', voltorb: 'Voltorbe' };
  b.state.mapMeta = {
    Astrub_7408: { sub: 'Faubourgs d’Astrub', zone: 'astrub', gather: ['ble', 'ortie', 'herbe_amere'] },
    Astrub_7409: { sub: 'Champs d’Astrub', zone: 'astrub', gather: ['ble', 'chanvre'] },
    Astrub_7410: { sub: 'Lisière', zone: 'astrub', gather: ['frene', 'ortie'] },
    Frigost_21260: { sub: 'Les Champs de glace', zone: 'frigost', gather: ['perce_neige'] },
  };
  b.state.maps = {
    Astrub_7408: { encounters: { land: [{ s: 'pidgey', min: 2, max: 6 }, { s: 'gastly', min: 8, max: 12 }] } },
    Astrub_7409: { encounters: { land: [{ s: 'pidgey', min: 4, max: 8 }, { s: 'voltorb', min: 10, max: 14 }] } },
    Astrub_10185: { encounters: { land: [{ s: 'vibrava', min: 55, max: 60 }, { s: 'altaria', min: 56, max: 62 }, { s: 'trapinch', min: 54, max: 58 }] } },
    Frigost_21260: { encounters: { land: [{ s: 'swinub', min: 52, max: 58 }] } },
  };
  Object.assign(ITEM_NAMES, RES, { dr_8811: 'Faux menton du Bourbassingue', dr_446: 'Bauxite', dr_313: 'Or' });
  Object.assign(b, {
    getSpeciesName: (id) => SPECIES[id] || id,
    canGather: (c, id) => (id === 'frene' ? { ok: false, reason: 'Bûcheron niv. 20 requis' } : { ok: true }),
    getLootIndex: () => ({
      byItem: { dr_8811: [{ species: 'vibrava', pct: 1 }], dr_446: [{ species: 'pidgey', pct: 3 }], dr_313: [{ species: 'voltorb', pct: 4 }] },
      bySpecies: { vibrava: [{ item: 'dr_8811', pct: 1 }], pidgey: [{ item: 'dr_446', pct: 3 }], voltorb: [{ item: 'dr_313', pct: 4 }] },
    }),
  });
  RLBot.config.gatherFilter = 'Herbe amère, Blé';
  RLBot.config.farmSpeciesFilter = 'Altaria, Kraknoix';

  RLBot.config.mode = RLBot.CONST.MODES.QUEST;
  RLBot.config.minimized = false;
  RLBot.config.panelSize = 'compact';
  RLBot.config.goalItem = 'Dofus Cawotte';
  RLBot.config.goalCount = 3;
  RLBot.config.dungeonId = 'dragoeuf';
  RLBot.config.dungeonEntry = 'pay';
  RLBot.config.craftJob = 'artisan';
})();
