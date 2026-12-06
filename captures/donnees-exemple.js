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

  RLBot.config.mode = RLBot.CONST.MODES.QUEST;
  RLBot.config.minimized = false;
  RLBot.config.panelSize = 'compact';
  RLBot.config.goalItem = 'Dofus Cawotte';
  RLBot.config.goalCount = 3;
  RLBot.config.dungeonId = 'dragoeuf';
  RLBot.config.dungeonEntry = 'pay';
  RLBot.config.craftJob = 'artisan';
})();
