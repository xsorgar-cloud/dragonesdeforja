// ============================================================================
// DRAGON BATTLE - SIMULADOR COMPLETO DEL JUEGO DE MESA
// ============================================================================

const DRAGON_WINGS_SVG = `<svg class="dragon-wings-svg-icon" viewBox="0 0 28 20" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="dwGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#b45309"/></linearGradient></defs><path d="M13 13 L11 7 L2 1 L4 8 L1 9 L5 13 L3 16 L8 15 L11 18 Z" fill="url(#dwGoldGrad)" stroke="#fde68a" stroke-width="0.9" stroke-linejoin="round"/><path d="M15 13 L17 7 L26 1 L24 8 L27 9 L23 13 L25 16 L20 15 L17 18 Z" fill="url(#dwGoldGrad)" stroke="#fde68a" stroke-width="0.9" stroke-linejoin="round"/><path d="M14 6 L15.3 13 L14 18.5 L12.7 13 Z" fill="#fef9c3"/></svg>`;

const ELEMENTS = {
  fuego: {
    id: 'fuego',
    name: 'Fuego',
    icon: '🔥',
    css: 'el-fuego',
    beats: 'hielo',
    losesTo: 'viento',
    chimeraImg: 'quimera_fuego.png'
  },
  hielo: {
    id: 'hielo',
    name: 'Hielo',
    icon: '❄️',
    css: 'el-hielo',
    beats: 'rayo',
    losesTo: 'fuego',
    chimeraImg: 'quimera_hielo.png'
  },
  rayo: {
    id: 'rayo',
    name: 'Rayo',
    icon: '⚡',
    css: 'el-rayo',
    beats: 'viento',
    losesTo: 'hielo',
    chimeraImg: 'quimera_rayo.png'
  },
  viento: {
    id: 'viento',
    name: 'Viento',
    icon: '🌪️',
    css: 'el-viento',
    beats: 'fuego',
    losesTo: 'rayo',
    chimeraImg: 'quimera_tormenta.png'
  },
  neutro: {
    id: 'neutro',
    name: 'Neutro',
    icon: ' ',
    css: 'el-neutro',
    beats: null,
    losesTo: null,
    chimeraImg: 'quimera_neutro.png'
  }
};

// Catálogo de todas las cartas de anatomía de dragón disponibles
// Orden: Cabezas -> Garras -> Alas -> Colas -> Piel | Elementos: Fuego, Hielo, Rayo, Viento/Tormenta, Neutro
const CARD_CATALOG = [
  // 1. Cabezas
  { key: 'cabeza_fuego', slot: 'cabeza', name: 'Cabeza Fuego', element: 'fuego', img: 'cabeza_fuego.png', desc: '+1 Dado Ataque', weight: 2 },
  { key: 'cabeza_hielo', slot: 'cabeza', name: 'Cabeza Hielo', element: 'hielo', img: 'cabeza_hielo.png', desc: '+1 Dado Ataque', weight: 2 },
  { key: 'cabeza_rayo', slot: 'cabeza', name: 'Cabeza Rayo', element: 'rayo', img: 'cabeza_rayo.png', desc: '+1 Dado Ataque', weight: 2 },
  { key: 'cabeza_viento', slot: 'cabeza', name: 'Cabeza Viento', element: 'viento', img: 'cabeza_tormenta.png', desc: '+1 Dado Ataque', weight: 2 },
  { key: 'cabeza_neutro', slot: 'cabeza', name: 'Cabeza Neutra', element: 'neutro', img: 'cabeza_neutro.png', desc: '+1 Dado Ataque', weight: 2 },
  // 2. Garras
  { key: 'garras_neutro', slot: 'garras', name: 'Garras', element: 'neutro', img: 'garras.png', desc: '+1 Dado Ataque | Explota 1 seis', weight: 6 },
  // 3. Alas
  { key: 'alas_neutro', slot: 'alas', name: 'Alas', element: 'neutro', img: 'alas.png', desc: '+1 Velocidad', weight: 6 },
  // 4. Colas
  { key: 'cola_fuego', slot: 'cola', name: 'Cola Fuego', element: 'fuego', img: 'cola_fuego.png', desc: '+1 Dado Defensa | Explota 1 seis', weight: 2 },
  { key: 'cola_hielo', slot: 'cola', name: 'Cola Hielo', element: 'hielo', img: 'cola_hielo.png', desc: '+1 Dado Defensa | Explota 1 seis', weight: 2 },
  { key: 'cola_rayo', slot: 'cola', name: 'Cola Rayo', element: 'rayo', img: 'cola_rayo.png', desc: '+1 Dado Defensa | Explota 1 seis', weight: 2 },
  { key: 'cola_viento', slot: 'cola', name: 'Cola Viento', element: 'viento', img: 'cola_tormenta.png', desc: '+1 Dado Defensa | Explota 1 seis', weight: 2 },
  { key: 'cola_neutro', slot: 'cola', name: 'Cola Neutra', element: 'neutro', img: 'cola_neutro.png', desc: '+1 Dado Defensa | Explota 1 seis', weight: 2 },
  // 5. Piel
  { key: 'piel_neutro', slot: 'piel', name: 'Piel', element: 'neutro', img: 'piel.png', desc: '+1 Bloqueo fijo seguro', weight: 6 }
];

const SLOT_SORT_ORDER = {
  cabeza: 1,
  garras: 2,
  alas: 3,
  cola: 4,
  piel: 5
};

const ELEMENT_SORT_ORDER = {
  fuego: 1,
  hielo: 2,
  rayo: 3,
  viento: 4,
  neutro: 5
};

function sortCardsPile(cards) {
  return cards.sort((a, b) => {
    const slotDiff = (SLOT_SORT_ORDER[a.slot] || 99) - (SLOT_SORT_ORDER[b.slot] || 99);
    if (slotDiff !== 0) return slotDiff;
    return (ELEMENT_SORT_ORDER[a.element] || 99) - (ELEMENT_SORT_ORDER[b.element] || 99);
  });
}

const SLOT_LIMITS = {
  alas: 3,
  cabeza: 3,
  garras: 3,
  piel: 3,
  cola: 3
};

const LOOT_BY_LEVEL = {
  1: { ONE: { pb: 2, gems: 1 }, TWO: { pb: 1, gems: 0 }, THREE_PLUS: { pb: 0, gems: 1 } },
  2: { ONE: { pb: 2, gems: 1 }, TWO: { pb: 1, gems: 0 }, THREE_PLUS: { pb: 0, gems: 1 } },
  3: { ONE: { pb: 3, gems: 2 }, TWO: { pb: 2, gems: 1 }, THREE_PLUS: { pb: 1, gems: 0 } },
  4: { ONE: { pb: 3, gems: 2 }, TWO: { pb: 2, gems: 1 }, THREE_PLUS: { pb: 1, gems: 0 } },
  5: { ONE: { pb: 4, gems: 3 }, TWO: { pb: 2, gems: 1 }, THREE_PLUS: { pb: 1, gems: 0 } }
};

function getGuardianReward(level, rollCount) {
  const clampedLvl = Math.min(5, Math.max(1, level));
  const table = LOOT_BY_LEVEL[clampedLvl] || LOOT_BY_LEVEL[5];
  const bucket = rollCount <= 1 ? 'ONE' : (rollCount === 2 ? 'TWO' : 'THREE_PLUS');
  return table[bucket] || table.THREE_PLUS;
}

function formatRewardHtml(reward) {
  if (!reward) return '0 <img src="botin.png" class="gem-icon" alt="Botín" />';
  const parts = [];
  if (reward.pb > 0) parts.push(`${reward.pb} <img src="botin.png" class="gem-icon" alt="Botín" />`);
  if (reward.gems > 0) parts.push(`${reward.gems} <img src="gema.png" class="gem-icon" alt="Gema" />`);
  return parts.join(' + ') || '0 <img src="botin.png" class="gem-icon" alt="Botín" />';
}

function getLevelRewardsSummaryHtml(level) {
  const clampedLvl = Math.min(5, Math.max(1, level));
  const t = LOOT_BY_LEVEL[clampedLvl] || LOOT_BY_LEVEL[5];
  return `Asalto I: ${formatRewardHtml(t.ONE)} &nbsp;• &nbsp;• &nbsp;•&nbsp; Asalto II: ${formatRewardHtml(t.TWO)} &nbsp;• &nbsp;• &nbsp;•&nbsp; Asalto III+: ${formatRewardHtml(t.THREE_PLUS)}`;
}

const PLAYER_THEMES = [
  { cls: 'p-theme-0', label: 'J1', colorName: 'Rojo', dot: '🔴', betPrefix: 'boto_rojo', hex: '#ef4444' },
  { cls: 'p-theme-1', label: 'J2', colorName: 'Azul', dot: '🔵', betPrefix: 'boto_azul', hex: '#3b82f6' },
  { cls: 'p-theme-2', label: 'J3', colorName: 'Verde', dot: '🟢', betPrefix: 'boto_verde', hex: '#10b981' },
  { cls: 'p-theme-3', label: 'J4', colorName: 'Púrpura', dot: '🟣', betPrefix: 'boto_morado', hex: '#a855f7' }
];

function getPlayerTheme(idx) {
  return PLAYER_THEMES[idx % PLAYER_THEMES.length];
}

function applyPlayerTheme(el, idx) {
  if (!el) return;
  PLAYER_THEMES.forEach(t => el.classList.remove(t.cls));
  if (idx >= 0 && idx < PLAYER_THEMES.length) {
    el.classList.add(PLAYER_THEMES[idx].cls);
  }
}

function getPlayerBadgeHtml(idx) {
  const t = getPlayerTheme(idx);
  return `<span class="player-tag-pill ${t.cls}">${t.dot} ${t.label}</span>`;
}

let uidCounter = 1;
function nextUid() {
  return 'c_' + (uidCounter++);
}

// ============================================================================
// ESTADO GLOBAL DE LA PARTIDA
// ============================================================================
const DEFAULT_BOT_NAMES = ['Bot Ignis', 'Bot Boreas', 'Bot Volt', 'Bot Vulkarion'];

function buildRandomizedSetupPlayers(count = 4) {
  const humanSlot = Math.floor(Math.random() * count);
  const list = [];
  for (let i = 0; i < 4; i++) {
    if (i === humanSlot) {
      list.push({ name: `Jugador ${i + 1}`, isAI: false });
    } else {
      list.push({ name: DEFAULT_BOT_NAMES[i], isAI: true });
    }
  }
  return list;
}

const state = {
  setupCount: 4,
  setupPlayers: buildRandomizedSetupPlayers(4),
  round: 1,
  maxRounds: 5,
  phase: 'SETUP', // SETUP | DRAFT | COMBAT | TIEBREAKER | GAMEOVER
  players: [],
  inspectedPlayerIndex: 0,
  chimera: null,
  guardianTorsos: [],
  statsHistory: [],

  // Estado del Draft
  draft: {
    piles: [[], [], []],
    currentPile: 0,
    firstPickerIndex: 0, // Rota en cada montón
    turnOffset: 0        // 0 .. players.length - 1
  },

  // Estado del Combate
  combat: {
    playerIndex: 0,
    chimeraHp: 0,
    chimeraMaxHp: 0,
    dragonAttacked: false,
    chimeraAttacked: false,
    dragonGoesFirst: true,
    step: 'START', // START | CHOOSE_ATK_DIFF | ATK_ROLLED | CHIMERA_STRIKE | CHOOSE_DEF_DIFF | DEF_ROLLED | SACRIFICE | SUMMARY
    selectedDiff: 'NORMAL',
    currentRoll: null,
    pendingDamage: 0,
    markedSacrificeIds: [],
    combatLogNotes: []
  }
};

// ============================================================================
// UTILIDADES DE ELEMENTOS Y DADOS
// ============================================================================
function getElementRelation(dieElement, targetElement) {
  if (!dieElement || !targetElement || dieElement === 'neutro' || targetElement === 'neutro') {
    return 'NEUTRAL';
  }
  const el = ELEMENTS[dieElement];
  if (el.beats === targetElement) return 'ADVANTAGE';
  if (el.losesTo === targetElement) return 'DISADVANTAGE';
  return 'NEUTRAL';
}

function getDieSuccessThreshold(relation, difficulty) {
  // Base: Normal = 4+ (4,5,6), en Desventaja = 5+ (5,6)
  // Difícil (HARD): umbral +2 -> éxito solo con 6 (y 7 en Desventaja, por lo que falla siempre)
  const baseMin = relation === 'DISADVANTAGE' ? 5 : 4;
  const diffMod = difficulty === 'NORMAL' ? 0 : 2;
  return baseMin + diffMod;
}

function evaluateDieValue(value, relation, difficulty) {
  const minVal = getDieSuccessThreshold(relation, difficulty);
  if (value < minVal || minVal > 6) return 0;
  return relation === 'ADVANTAGE' ? 2 : 1;
}

function rollD6() {
  return Math.floor(Math.random() * 6) + 1;
}

function addLog(html) {
  const logEl = document.getElementById('gameLog');
  if (!logEl) return;
  const div = document.createElement('div');
  div.className = 'log-entry';
  div.innerHTML = html;
  logEl.prepend(div);

  const previewEl = document.getElementById('logLatestPreview');
  if (previewEl) {
    previewEl.innerHTML = html;
  }
}

// ============================================================================
// CONSTRUCCIÓN DE JUGADORES, DRAGÓN Y QUIMERA
// ============================================================================
function createPlayer(cfg, idx) {
  return {
    id: idx,
    name: cfg.name || `Jugador ${idx + 1}`,
    isAI: !!cfg.isAI,
    hp: 10,
    maxHp: 10,
    eliminated: false,
    pb: 0,
    gems: 3,
    gemsSpent: 0,
    rerolls: 0,
    wildcards: 0,
    discardedParts: 0,
    eliminatedPartsLog: [],
    torso: null, // Único Torso elemental del jugador (fuego, hielo, rayo o viento; sin torso neutro)
    torsos: [],
    slots: {
      alas: [],
      cabeza: [],
      garras: [],
      piel: [],
      cola: []
    },
    arsenal: [] // Cartas en el banquillo
  };
}

const TORSO_ELEMENTS = ['fuego', 'hielo', 'rayo', 'viento'];

function consumePlayerGems(player, amount) {
  if (!player || !amount || amount <= 0) return 0;
  const current = Math.max(0, Number(player.gems) || 0);
  const actual = Math.min(current, amount);
  player.gems = Math.max(0, current - actual);
  player.gemsSpent = (Number(player.gemsSpent) || 0) + actual;
  return actual;
}

function ensureAllPlayersHaveTorsos() {
  const buildTorsoDeck = () => {
    const deck = [];
    for (const elKey of TORSO_ELEMENTS) {
      for (let i = 0; i < 5; i++) {
        deck.push(elKey);
      }
    }
    return shuffleArray(deck);
  };

  const pack = buildTorsoDeck();

  state.players.forEach(p => {
    let current = p.torso || (Array.isArray(p.torsos) ? p.torsos[0] : null);
    if (!current || !TORSO_ELEMENTS.includes(current)) {
      if (pack.length === 0) {
        pack.push(...buildTorsoDeck());
      }
      current = pack.pop();
    }
    p.torso = current;
    p.torsos = [current];
  });
}

function getPlayerTorsoElement(player) {
  if (!player) return 'fuego';
  if (!player.torso || !TORSO_ELEMENTS.includes(player.torso)) {
    ensureAllPlayersHaveTorsos();
  }
  return player.torso || 'fuego';
}

function buildRoundMatchups() {
  const aliveIndices = state.players
    .map((p, idx) => idx)
    .filter(idx => !state.players[idx].eliminated);
  if (aliveIndices.length < 2) return [];
  if (aliveIndices.length === 2) {
    return [{ a: aliveIndices[0], b: aliveIndices[1] }];
  }
  return aliveIndices.map((aIdx, i) => ({
    a: aIdx,
    b: aliveIndices[(i + 1) % aliveIndices.length]
  }));
}

function getPlayerOpponentsForRound(playerIdx) {
  const n = state.players.length;
  if (n < 2) return [];
  const alive = state.players.map((p, idx) => idx).filter(idx => !state.players[idx].eliminated);
  const pos = alive.indexOf(playerIdx);
  if (pos === -1 || alive.length < 2) return [];
  const nextOpp = alive[(pos + 1) % alive.length];
  const prevOpp = alive[(pos - 1 + alive.length) % alive.length];
  return nextOpp === prevOpp ? [nextOpp] : [nextOpp, prevOpp];
}

function recordPlayerEliminatedPart(player, card, reason) {
  if (!player || !card) return;
  if (!Array.isArray(player.eliminatedPartsLog)) {
    player.eliminatedPartsLog = [];
  }
  player.eliminatedPartsLog.push({
    round: state.round || 1,
    label: `Nv.${state.round || 1}`,
    assault: state.combat ? (state.combat.rollCount || 1) : 1,
    key: card.key,
    name: card.name,
    img: card.img,
    element: card.element,
    slot: card.slot,
    reason: reason || 'Eliminada'
  });
}

function getCardEffectMultiplier(card) {
  return card.locked ? 3 : 1;
}

function getCardActiveCombatMultiplier(player, card) {
  const baseMult = getCardEffectMultiplier(card);
  if (
    player &&
    card &&
    state.phase === 'COMBAT' &&
    state.combat &&
    state.combat.step !== 'SUMMARY' &&
    (player.id === state.combat.playerAIndex || player.id === state.combat.playerBIndex) &&
    card.slot === 'piel'
  ) {
    const usedMap = state.combat.exhaustedDefenseUses?.[player.id] || {};
    const worn = usedMap[card.uid] || 0;
    return Math.max(0, baseMult - worn);
  }
  return baseMult;
}

function getDragonStats(player) {
  const initiative = player.slots.alas.reduce((acc, c) => acc + getCardEffectMultiplier(c), 0);
  const skinBlock = player.slots.piel.reduce((acc, c) => acc + getCardActiveCombatMultiplier(player, c), 0);
  const clawExplodeCap = player.slots.garras.reduce((acc, c) => acc + getCardEffectMultiplier(c), 0);
  const tailExplodeCap = player.slots.cola.reduce((acc, c) => acc + getCardActiveCombatMultiplier(player, c), 0);

  // Dados de ataque base: 1 dado del Torso (neutro) + Garras (neutro) + Cabezas (elemental)
  const attackDicePool = [
    { source: 'Torso', element: 'neutro' }
  ];
  player.slots.garras.forEach(c => {
    const count = getCardEffectMultiplier(c);
    for (let i = 0; i < count; i++) {
      attackDicePool.push({ source: 'Garras', element: 'neutro' });
    }
  });
  player.slots.cabeza.forEach(c => {
    const count = getCardEffectMultiplier(c);
    for (let i = 0; i < count; i++) {
      attackDicePool.push({ source: c.name, element: c.element });
    }
  });

  // Dados de defensa base: 1 dado del Torso (neutro) + Colas (elemental)
  const defenseDicePool = [
    { source: 'Torso', element: 'neutro' }
  ];
  player.slots.cola.forEach(c => {
    const count = getCardActiveCombatMultiplier(player, c);
    for (let i = 0; i < count; i++) {
      defenseDicePool.push({ source: c.name, element: c.element });
    }
  });

  return {
    initiative,
    skinBlock,
    clawExplodeCap,
    tailExplodeCap,
    attackDicePool,
    defenseDicePool
  };
}

function ensureGuardianTorsosUpToLevel(level) {
  if (!Array.isArray(state.guardianTorsos)) {
    state.guardianTorsos = [];
  }
  const targetLen = Math.max(10, level || 10);
  while (state.guardianTorsos.length < targetLen) {
    // Mazo de torsos de El Guardián: 5 cartas de cada uno de los 5 elementos (25 cartas en total)
    const pack = [];
    for (const elKey of Object.keys(ELEMENTS)) {
      for (let i = 0; i < 5; i++) {
        pack.push(elKey);
      }
    }
    shuffleArray(pack);
    state.guardianTorsos.push(...pack);
  }
}

function generateChimera(level) {
  ensureGuardianTorsosUpToLevel(level);
  const randomEl = state.guardianTorsos[level - 1];

  // Mazo físico de El Guardián: 48 cartas reutilizables (13 ceros, 35 unos y 0 doses)
  // Se barajan todas al principio de cada ronda para armar a El Guardián de ese nivel
  const chimeraDeck = [];
  const refillChimeraDeck = () => {
    const pack = [];
    for (let i = 0; i < 13; i++) pack.push(0);
    for (let i = 0; i < 35; i++) pack.push(1);
    shuffleArray(pack);
    chimeraDeck.push(...pack);
  };
  refillChimeraDeck();

  const skinCards = [];
  const headCards = [];
  const clawCards = [];
  const wingCards = [];

  for (let i = 0; i < level; i++) {
    if (chimeraDeck.length < 4) refillChimeraDeck();
    skinCards.push(chimeraDeck.pop());
    headCards.push(chimeraDeck.pop());
    clawCards.push(chimeraDeck.pop());
    wingCards.push(chimeraDeck.pop());
  }

  const skinSum = skinCards.reduce((a, b) => a + b, 0);
  const headSum = headCards.reduce((a, b) => a + b, 0);
  const clawSum = clawCards.reduce((a, b) => a + b, 0);
  const wingSum = wingCards.reduce((a, b) => a + b, 0);

  const hp = 1 + skinSum; // HP base de 1 + suma de Piel
  let damage = headSum + clawSum;
  let minLevelRuleApplied = false;
  if (damage === 0) {
    damage = level; // Regla sección 8: si suma 0, el daño total pasa a ser el nivel de la quimera
    minLevelRuleApplied = true;
  }

  return {
    level,
    element: randomEl,
    hp,
    headSum,
    clawSum,
    damage,
    minLevelRuleApplied,
    initiative: wingSum,
    loot: LOOT_BY_LEVEL[level] || 1,
    cards: {
      skin: skinCards,
      head: headCards,
      claw: clawCards,
      wing: wingCards
    }
  };
}

function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

// Copias físicas totales de cada carta en el mazo según el número de jugadores:
// 2J -> 4 de cada elemento (Cabeza/Cola), 20 Garras, 20 Piel, 20 Alas (100 cartas)
// 3J -> 5 de cada elemento (Cabeza/Cola), 25 Garras, 25 Piel, 25 Alas (125 cartas)
// 4J -> 6 de cada elemento (Cabeza/Cola), 30 Garras, 30 Piel, 30 Alas (150 cartas)
function getCardMaxCopies(item, playerCount) {
  const perElement = (playerCount || state.players.length || state.setupCount) + 2;
  if (item.slot === 'cabeza' || item.slot === 'cola') {
    return perElement;
  }
  return perElement * 5;
}

// Cuenta cuántas copias físicas de cada carta están actualmente equipadas en los dragones
// (o en su Arsenal) y, opcionalmente, en los montones activos del Draft.
function getInPlayCopiesMap(includeDraftPiles = false) {
  const used = {};
  const addCardCopies = c => {
    if (c.locked && Array.isArray(c.lockedFromKeys) && c.lockedFromKeys.length === 3) {
      c.lockedFromKeys.forEach(k => {
        used[k] = (used[k] || 0) + 1;
      });
    } else {
      used[c.key] = (used[c.key] || 0) + (c.locked ? 3 : 1);
    }
  };
  state.players.forEach(p => {
    Object.values(p.slots).flat().forEach(addCardCopies);
    p.arsenal.forEach(addCardCopies);
  });

  if (includeDraftPiles && state.phase === 'DRAFT') {
    state.draft.piles.forEach((pile, pIdx) => {
      if (pIdx >= state.draft.currentPile) {
        pile.forEach(c => {
          if (c.purchasedBy === undefined) {
            used[c.key] = (used[c.key] || 0) + 1;
          }
        });
      }
    });
  }
  return used;
}

function getAvailableCopiesForCatalogItem(item, includeDraftPiles = true) {
  const maxCopies = getCardMaxCopies(item, state.players.length);
  const used = getInPlayCopiesMap(includeDraftPiles);
  return Math.max(0, maxCopies - (used[item.key] || 0));
}

// Construye y baraja el mazo físico al inicio de la ronda (incluyendo descartes anteriores y excluyendo las equipadas)
function buildRoundDragonDeck() {
  const used = getInPlayCopiesMap(false);
  const deck = [];
  CARD_CATALOG.forEach(item => {
    const maxCopies = getCardMaxCopies(item, state.players.length);
    const available = Math.max(0, maxCopies - (used[item.key] || 0));
    for (let i = 0; i < available; i++) {
      deck.push(createCardFromCatalogKey(item.key));
    }
  });
  return shuffleArray(deck);
}

function createCardFromCatalogKey(key) {
  const item = CARD_CATALOG.find(c => c.key === key) || CARD_CATALOG[0];
  return {
    uid: nextUid(),
    key: item.key,
    slot: item.slot,
    name: item.name,
    element: item.element,
    img: item.img,
    desc: item.desc,
    locked: false
  };
}

// ============================================================================
// EQUIPAR Y AFIANZAR CARTAS (FUSIÓN DE 3 COPIAS IGUALES)
// ============================================================================
const activeAfianzarSpinUids = new Set();
let pendingAfianzarSpinQueue = [];
let pendingAfianzarSpinScheduled = false;

function clearActiveAfianzarSpinFx() {
  pendingAfianzarSpinQueue = [];
  pendingAfianzarSpinScheduled = false;
  activeAfianzarSpinUids.clear();
  document.querySelectorAll('.afianzar-flip-overlay').forEach(el => el.remove());
}

function queueAfianzarCardSpinFx(playerIdx, lockedCard) {
  if (!lockedCard || lockedCard.uid == null) return;
  pendingAfianzarSpinQueue.push({
    playerIdx,
    cardUid: String(lockedCard.uid),
    img: lockedCard.img,
    name: lockedCard.name
  });
}

function schedulePendingAfianzarSpinFx() {
  if (pendingAfianzarSpinScheduled || pendingAfianzarSpinQueue.length === 0) return;
  pendingAfianzarSpinScheduled = true;

  requestAnimationFrame(() => {
    pendingAfianzarSpinScheduled = false;
    const items = pendingAfianzarSpinQueue.splice(0);

    items.forEach(item => {
      const cardEl = document.querySelector(`.equipped-card[data-card-uid="${item.cardUid}"]`);
      if (!cardEl) return;

      const rect = cardEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        cardEl.classList.remove('afianzar-spin-placeholder');
        return;
      }

      activeAfianzarSpinUids.add(item.cardUid);
      cardEl.classList.add('afianzar-spin-placeholder');

      // Calcular ajuste suave si al ampliar a 2.15× la carta se acercase demasiado al borde de la ventana
      const targetScale = 2.15;
      const halfExtraW = (rect.width * (targetScale - 1)) / 2;
      const halfExtraH = (rect.height * (targetScale - 1)) / 2;
      const pad = 12;
      let nudgeX = 0;
      let nudgeY = 0;
      if (rect.left - halfExtraW < pad) {
        nudgeX = pad - (rect.left - halfExtraW);
      } else if (rect.right + halfExtraW > window.innerWidth - pad) {
        nudgeX = (window.innerWidth - pad) - (rect.right + halfExtraW);
      }
      if (rect.top - halfExtraH < pad) {
        nudgeY = pad - (rect.top - halfExtraH);
      } else if (rect.bottom + halfExtraH > window.innerHeight - pad) {
        nudgeY = (window.innerHeight - pad) - (rect.bottom + halfExtraH);
      }

      const overlay = document.createElement('div');
      overlay.className = 'afianzar-flip-overlay';
      overlay.style.left = `${rect.left}px`;
      overlay.style.top = `${rect.top}px`;
      overlay.style.width = `${rect.width}px`;
      overlay.style.height = `${rect.height}px`;
      overlay.innerHTML = `
        <div class="afianzar-flip-scale-wrap" style="--nudge-x: ${nudgeX.toFixed(1)}px; --nudge-y: ${nudgeY.toFixed(1)}px;">
          <div class="afianzar-flip-inner">
            <div class="afianzar-flip-face afianzar-flip-front">
              <span class="locked-badge">★x3</span>
              <img src="${item.img}" alt="${item.name}" />
            </div>
            <div class="afianzar-flip-face afianzar-flip-back">
              <img src="back2.png" alt="Reverso" />
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(overlay);

      setTimeout(() => {
        if (overlay.parentNode) overlay.remove();
        activeAfianzarSpinUids.delete(item.cardUid);
        const liveCardEl = document.querySelector(`.equipped-card[data-card-uid="${item.cardUid}"]`);
        if (liveCardEl) {
          liveCardEl.classList.remove('afianzar-spin-placeholder');
        }
      }, 1380);
    });
  });
}

function canAutoAfianzarOnEquip(player, newCard) {
  // En todas las zonas (Alas, Cabeza, Garras, Piel y Cola): si ya tiene 2 copias inestables del mismo key,
  // la 3ª copia se fusiona en 1 carta afianzada, por lo que no requiere hueco nuevo extra.
  const matchingUnstable = player.slots[newCard.slot].filter(c => !c.locked && c.key === newCard.key);
  return matchingUnstable.length >= 2;
}

function checkAndApplyAfianzar(player, slotName) {
  // Cualquier parte (Alas, Cabeza, Garras, Piel o Cola) se afianza al juntar 3 iguales del mismo elemento
  const slotArr = player.slots[slotName];
  const countsByKey = {};
  slotArr.forEach(c => {
    if (!c.locked) {
      countsByKey[c.key] = (countsByKey[c.key] || 0) + 1;
    }
  });

  for (const key of Object.keys(countsByKey)) {
    if (countsByKey[key] >= 3) {
      // Retirar 3 copias inestables y crear 1 copia Afianzada (locked = true)
      let removed = 0;
      let sample = null;
      player.slots[slotName] = slotArr.filter(c => {
        if (!c.locked && c.key === key && removed < 3) {
          sample = c;
          removed++;
          return false;
        }
        return true;
      });

      const lockedCard = {
        ...sample,
        uid: nextUid(),
        locked: true,
        lockedFromKeys: [sample.key, sample.key, sample.key],
        name: `${sample.name} ★`,
        desc: `Afianzada (x3 ${sample.name})`
      };
      player.slots[slotName].push(lockedCard);

      addLog(`🔒✨ <strong>${player.name}</strong> afianzó 3× <strong>${sample.name}</strong> en una pieza <strong>Afianzada ★x3</strong>.`);
      triggerQuadrantActionFx(player.id, 'forge', `🔒✨ ¡${sample.name} ★x3!`);
      queueAfianzarCardSpinFx(player.id, lockedCard);
      return true;
    }
  }
  return false;
}

// Obtiene las combinaciones opcionales disponibles para afianzar una Cabeza o Cola elemental usando 1 o 2 copias Neutras
function getOptionalNeutralAfianzarRecipes(player, slotName, extraNewCard = null, filterInvolvingKey = null) {
  if (slotName !== 'cabeza' && slotName !== 'cola') return [];
  const neutralKey = `${slotName}_neutro`;

  const pool = [
    ...(player.slots[slotName] || []).filter(c => !c.locked),
    ...(player.arsenal || []).filter(c => !c.locked && c.slot === slotName),
    ...(extraNewCard && !extraNewCard.locked && extraNewCard.slot === slotName ? [extraNewCard] : [])
  ];

  const neutralCards = pool.filter(c => c.key === neutralKey);
  if (neutralCards.length === 0) return [];

  const elementalKeys = ['fuego', 'hielo', 'rayo', 'viento'].map(el => `${slotName}_${el}`);
  const recipes = [];

  elementalKeys.forEach(elKey => {
    const elemCards = pool.filter(c => c.key === elKey);
    if (elemCards.length >= 1 && elemCards.length + neutralCards.length >= 3) {
      if (filterInvolvingKey && filterInvolvingKey !== elKey && filterInvolvingKey !== neutralKey) {
        return;
      }
      const elemUsed = Math.min(2, elemCards.length);
      const neutUsed = 3 - elemUsed;
      if (neutUsed >= 1 && neutUsed <= neutralCards.length) {
        const catalogItem = CARD_CATALOG.find(i => i.key === elKey);
        const neutCatalog = CARD_CATALOG.find(i => i.key === neutralKey);
        if (catalogItem && neutCatalog) {
          recipes.push({
            slotName,
            targetKey: elKey,
            targetName: catalogItem.name,
            neutralKey,
            neutralName: neutCatalog.name,
            elemUsed,
            neutUsed
          });
        }
      }
    }
  });

  return recipes;
}

function executeNeutralAfianzarRecipe(player, recipe, extraNewCard = null) {
  if (!player || !recipe) return false;
  const { slotName, targetKey, neutralKey, elemUsed, neutUsed } = recipe;
  const catalogItem = CARD_CATALOG.find(i => i.key === targetKey);
  if (!catalogItem) return false;

  let remElem = elemUsed;
  let remNeut = neutUsed;

  // Si hay una carta recién adquirida del mercado involucrada, consumirla primero
  let extraConsumed = false;
  if (extraNewCard && !extraNewCard.locked && extraNewCard.slot === slotName) {
    if (extraNewCard.key === targetKey && remElem > 0) {
      remElem--;
      extraConsumed = true;
    } else if (extraNewCard.key === neutralKey && remNeut > 0) {
      remNeut--;
      extraConsumed = true;
    }
  }

  // Consumir primero de las equipadas en la zona, y lo que falte del Arsenal
  player.slots[slotName] = (player.slots[slotName] || []).filter(c => {
    if (!c.locked && c.key === targetKey && remElem > 0) {
      remElem--;
      return false;
    }
    if (!c.locked && c.key === neutralKey && remNeut > 0) {
      remNeut--;
      return false;
    }
    return true;
  });

  player.arsenal = (player.arsenal || []).filter(c => {
    if (!c.locked && c.slot === slotName && c.key === targetKey && remElem > 0) {
      remElem--;
      return false;
    }
    if (!c.locked && c.slot === slotName && c.key === neutralKey && remNeut > 0) {
      remNeut--;
      return false;
    }
    return true;
  });

  // Si extraNewCard no fue parte de las 3 consumidas (ej. estaba llena la zona), guardarla o equiparla
  if (extraNewCard && !extraConsumed) {
    player.slots[slotName].push(extraNewCard);
  }

  const lockedFromKeys = [
    ...Array(elemUsed).fill(targetKey),
    ...Array(neutUsed).fill(neutralKey)
  ];

  const lockedCard = {
    uid: nextUid(),
    key: catalogItem.key,
    slot: slotName,
    name: `${catalogItem.name} ★`,
    element: catalogItem.element,
    img: catalogItem.img,
    desc: `Afianzada (${elemUsed}× ${catalogItem.name} + ${neutUsed}× ${recipe.neutralName})`,
    locked: true,
    lockedFromKeys
  };

  player.slots[slotName].push(lockedCard);

  const limit = SLOT_LIMITS[slotName];
  while (player.slots[slotName].length > limit) {
    const idxToBench = player.slots[slotName].findIndex(c => !c.locked);
    const moved = idxToBench !== -1
      ? player.slots[slotName].splice(idxToBench, 1)[0]
      : player.slots[slotName].shift();
    player.arsenal.push(moved);
  }

  addLog(`🔒✨ <strong>${player.name}</strong> afianzó <strong>${catalogItem.name} ★</strong> combinando ${elemUsed}× <strong>${catalogItem.name}</strong> + ${neutUsed}× <strong>${recipe.neutralName}</strong>.`);
  triggerQuadrantActionFx(player.id, 'forge', `🔒✨ ¡${catalogItem.name} ★x3!`);
  queueAfianzarCardSpinFx(player.id, lockedCard);
  return true;
}

let currentSlotFullCancelHandler = null;

function equipCardToPlayer(player, card, onComplete, onCancel) {
  const slotName = card.slot;
  const limit = SLOT_LIMITS[slotName];
  const slotArr = player.slots[slotName];

  // Si la carta va a completar un trío para afianzar, entra directo y se fusiona
  if (canAutoAfianzarOnEquip(player, card)) {
    slotArr.push(card);
    checkAndApplyAfianzar(player, slotName);
    if (onComplete) onComplete();
    return;
  }

  // Si es IA: primero comprobar si sumando copias inestables del Arsenal se completa un trío (Afianzar)
  if (player.isAI) {
    const slotMatches = slotArr.filter(c => !c.locked && c.key === card.key).length;
    const arsenalMatches = player.arsenal.filter(c => !c.locked && c.key === card.key).length;
    if (slotMatches + arsenalMatches + 1 >= 3 && arsenalMatches > 0) {
      let neededFromArsenal = Math.max(0, 2 - slotMatches);
      player.arsenal = player.arsenal.filter(c => {
        if (!c.locked && c.key === card.key && neededFromArsenal > 0) {
          slotArr.push(c);
          neededFromArsenal--;
          return false;
        }
        return true;
      });
      slotArr.push(card);
      checkAndApplyAfianzar(player, slotName);
      // Si al traer del arsenal quedó algún exceso momentáneo (no debería), recortar al límite
      while (slotArr.length > limit) {
        const moved = slotArr.shift();
        player.arsenal.push(moved);
      }
      if (onComplete) onComplete();
      return;
    }
  }

  // Si hay hueco libre en la zona
  if (slotArr.length < limit) {
    slotArr.push(card);
    checkAndApplyAfianzar(player, slotName);
    if (onComplete) onComplete();
    return;
  }

  // Si la zona está llena:
  // Si es IA, compara las piezas del hueco + la nueva frente a los Torsos de los rivales actuales y guarda en el Arsenal la menos útil ahora
  if (player.isAI) {
    const oppIndices = getPlayerOpponentsForRound(player.id);
    const curEl = oppIndices.length > 0
      ? getPlayerTorsoElement(state.players[oppIndices[0]], state.round)
      : 'neutro';
    const allCandidates = [...slotArr, card];
    let worstIdx = 0;
    let worstCombatScore = Infinity;
    allCandidates.forEach((c, idx) => {
      const s = scoreCardForCurrentCombatAI(player, c, curEl, allCandidates);
      if (s < worstCombatScore) {
        worstCombatScore = s;
        worstIdx = idx;
      }
    });
    const benched = allCandidates.splice(worstIdx, 1)[0];
    player.slots[slotName] = allCandidates;
    player.arsenal.push(benched);
    checkAndApplyAfianzar(player, slotName);
    if (onComplete) onComplete();
    return;
  }

  // Si es humano, mostrar modal para elegir qué hacer con el hueco lleno
  openSlotFullModal(player, card, onComplete, onCancel);
}

function openSlotFullModal(player, newCard, onComplete, onCancel) {
  const modal = document.getElementById('slotFullModal');
  const titleEl = document.getElementById('slotFullTitle');
  const descEl = document.getElementById('slotFullDesc');
  const optsEl = document.getElementById('slotReplaceOptions');

  const slotName = newCard.slot;
  const slotArr = player.slots[slotName];

  currentSlotFullCancelHandler = () => {
    modal.classList.add('hidden');
    currentSlotFullCancelHandler = null;
    if (onCancel) {
      onCancel();
    } else {
      player.arsenal.push(newCard);
      addLog(`🏛️ <strong>${player.name}</strong> guardó <strong>${newCard.name}</strong> en su Arsenal.`);
    }
    renderAll();
  };

  titleEl.textContent = `Zona de ${slotName.toUpperCase()} completa (${slotArr.length}/${SLOT_LIMITS[slotName]})`;
  descEl.textContent = `Has seleccionado "${newCard.name}". Elige qué pieza guardar en el Arsenal o pulsa ✕ para cancelar la selección:`;
  optsEl.innerHTML = '';

  // Opciones opcionales para Afianzar combinando con Cabeza/Cola Neutra si aplica
  const neutralRecipes = getOptionalNeutralAfianzarRecipes(player, slotName, newCard, newCard.key);
  neutralRecipes.forEach(recipe => {
    const fuseBtn = document.createElement('button');
    fuseBtn.className = 'btn btn-primary';
    fuseBtn.style.width = '100%';
    fuseBtn.style.marginBottom = '0.5rem';
    fuseBtn.innerHTML = `🔒✨ Afianzar en "${recipe.targetName} ★" (${recipe.elemUsed}× ${recipe.targetName} + ${recipe.neutUsed}× ${recipe.neutralName})`;
    fuseBtn.onclick = () => {
      currentSlotFullCancelHandler = null;
      executeNeutralAfianzarRecipe(player, recipe, newCard);
      modal.classList.add('hidden');
      renderAll();
      if (onComplete) onComplete();
    };
    optsEl.appendChild(fuseBtn);
  });

  // Opción para enviar cada pieza equipada actualmente al Arsenal y equipar la nueva
  slotArr.forEach((existing, idx) => {
    const btn = document.createElement('button');
    btn.className = 'btn btn-secondary';
    btn.style.width = '100%';
    btn.style.marginBottom = '0.5rem';
    btn.innerHTML = `🏛️ Enviar "${existing.name}" al Arsenal y equipar "${newCard.name}"`;
    btn.onclick = () => {
      currentSlotFullCancelHandler = null;
      const removed = slotArr.splice(idx, 1)[0];
      player.arsenal.push(removed);
      addLog(`🏛️ <strong>${player.name}</strong> guardó <strong>${removed.name}</strong> en su Arsenal y equipó <strong>${newCard.name}</strong>.`);
      slotArr.push(newCard);
      checkAndApplyAfianzar(player, slotName);
      modal.classList.add('hidden');
      renderAll();
      if (onComplete) onComplete();
    };
    optsEl.appendChild(btn);
  });

  // Opción para guardar directamente la nueva carta en el Arsenal
  const storeNewBtn = document.createElement('button');
  storeNewBtn.className = 'btn btn-accent';
  storeNewBtn.style.width = '100%';
  storeNewBtn.innerHTML = `🏛️ Guardar "${newCard.name}" directamente en el Arsenal`;
  storeNewBtn.onclick = () => {
    currentSlotFullCancelHandler = null;
    player.arsenal.push(newCard);
    addLog(`🏛️ <strong>${player.name}</strong> guardó <strong>${newCard.name}</strong> directamente en su Arsenal.`);
    modal.classList.add('hidden');
    renderAll();
    if (onComplete) onComplete();
  };
  optsEl.appendChild(storeNewBtn);

  modal.classList.remove('hidden');
}

// Mover cualquier pieza (inestable o afianzada) entre el Dragón y el Arsenal (Banquillo)
function toggleLockedCardWithArsenal(player, cardUid, fromArsenal) {
  if (fromArsenal) {
    const idx = player.arsenal.findIndex(c => c.uid === cardUid);
    if (idx === -1) return;
    const card = player.arsenal[idx];
    const slotArr = player.slots[card.slot];
    const limit = SLOT_LIMITS[card.slot];

    if (canAutoAfianzarOnEquip(player, card) || slotArr.length < limit) {
      player.arsenal.splice(idx, 1);
      slotArr.push(card);
      addLog(`⚔️ <strong>${player.name}</strong> equipó <strong>${card.name}</strong> desde su Arsenal.`);
      checkAndApplyAfianzar(player, card.slot);
    } else {
      // Si la zona está llena, retirar temporalmente del Arsenal y abrir el selector; si cancela con ✕, vuelve al Arsenal
      player.arsenal.splice(idx, 1);
      openSlotFullModal(
        player,
        card,
        null,
        () => {
          player.arsenal.splice(idx, 0, card);
        }
      );
      return;
    }
  } else {
    // Mover cualquier carta equipada (inestable o afianzada) hacia el Arsenal
    for (const slotName of Object.keys(player.slots)) {
      const slotArr = player.slots[slotName];
      const idx = slotArr.findIndex(c => c.uid === cardUid);
      if (idx !== -1) {
        const card = slotArr.splice(idx, 1)[0];
        player.arsenal.push(card);
        addLog(`🏛️ <strong>${player.name}</strong> apartó <strong>${card.name}</strong> en su Arsenal.`);
        break;
      }
    }
  }
  renderAll();
}

function openPlayerCardActionModal(player, cardUid, fromArsenal) {
  if (!player || player.isAI || state.phase === 'COMBAT') return;

  let card = null;
  let slotNameFound = null;
  if (fromArsenal) {
    card = player.arsenal.find(c => c.uid === cardUid) || null;
  } else {
    for (const sKey of Object.keys(player.slots)) {
      const found = (player.slots[sKey] || []).find(c => c.uid === cardUid);
      if (found) {
        card = found;
        slotNameFound = sKey;
        break;
      }
    }
  }
  if (!card) return;

  const modal = document.getElementById('slotFullModal');
  const titleEl = document.getElementById('slotFullTitle');
  const descEl = document.getElementById('slotFullDesc');
  const optsEl = document.getElementById('slotReplaceOptions');

  currentSlotFullCancelHandler = () => {
    currentSlotFullCancelHandler = null;
    modal.classList.add('hidden');
  };

  titleEl.textContent = `${card.name}${card.locked ? ' (Afianzada ★x3)' : ''}`;
  descEl.textContent = `${card.desc} — Elige qué hacer con esta parte en tu zona:`;
  optsEl.innerHTML = '';

  if (!card.locked && (card.slot === 'cabeza' || card.slot === 'cola')) {
    const neutralRecipes = getOptionalNeutralAfianzarRecipes(player, card.slot, null, card.key);
    neutralRecipes.forEach(recipe => {
      const fuseBtn = document.createElement('button');
      fuseBtn.className = 'btn btn-primary';
      fuseBtn.style.width = '100%';
      fuseBtn.style.marginBottom = '0.5rem';
      fuseBtn.innerHTML = `🔒✨ Afianzar en "${recipe.targetName} ★" (${recipe.elemUsed}× ${recipe.targetName} + ${recipe.neutUsed}× ${recipe.neutralName})`;
      fuseBtn.onclick = () => {
        currentSlotFullCancelHandler = null;
        executeNeutralAfianzarRecipe(player, recipe, null);
        modal.classList.add('hidden');
        renderAll();
      };
      optsEl.appendChild(fuseBtn);
    });
  }

  const moveBtn = document.createElement('button');
  moveBtn.className = 'btn btn-secondary';
  moveBtn.style.width = '100%';
  moveBtn.innerHTML = fromArsenal
    ? `⚔️ Equipar "${card.name}" en el Dragón`
    : `🏛️ Guardar "${card.name}" en el Arsenal`;
  moveBtn.onclick = () => {
    currentSlotFullCancelHandler = null;
    modal.classList.add('hidden');
    toggleLockedCardWithArsenal(player, card.uid, fromArsenal);
  };
  optsEl.appendChild(moveBtn);

  modal.classList.remove('hidden');
}

function triggerTorsoSwapVisualFx(playerIdx, oldTorsoKey, newTorsoKey) {
  const oldInfo = ELEMENTS[oldTorsoKey] || ELEMENTS.fuego;
  const newInfo = ELEMENTS[newTorsoKey] || ELEMENTS.fuego;
  const quadEl = document.getElementById(`playerQuadrant_${playerIdx}`);
  if (!quadEl) return;

  const bodyEl = quadEl.querySelector('.quadrant-body');
  if (!bodyEl) return;

  // Insertar inmediatamente la escena 3D de volteo con el torso antiguo en la cara frontal y back3.png en el reverso
  // (y vaciar temporalmente el backgroundImage de bodyEl para que durante el giro 3D no se vea detrás)
  bodyEl.querySelectorAll('.torso-swap-flip-scene').forEach(el => el.remove());
  bodyEl.style.backgroundImage = 'none';

  const flipScene = document.createElement('div');
  flipScene.className = 'torso-swap-flip-scene';
  flipScene.innerHTML = `
    <div class="torso-swap-flip-inner">
      <div class="torso-swap-flip-face torso-swap-flip-front" style="background-image: url('${oldInfo.chimeraImg}');"></div>
      <div class="torso-swap-flip-face torso-swap-flip-back" style="background-image: url('back3.png');"></div>
    </div>
  `;
  bodyEl.insertBefore(flipScene, bodyEl.firstChild);

  const flipInnerEl = flipScene.querySelector('.torso-swap-flip-inner');
  const flipFrontEl = flipScene.querySelector('.torso-swap-flip-front');

  quadEl.classList.remove('quad-fx-damage', 'quad-fx-ko', 'quad-fx-victory', 'quad-fx-shield', 'quad-fx-heal', 'quad-fx-forge', 'quad-fx-torso-swap');
  void quadEl.offsetWidth;
  quadEl.classList.add('quad-fx-torso-swap');

  // Recoger los bloques de torso del resto de jugadores para oscurecerlos progresivamente al mismo tiempo que se ocultan las piezas
  const otherQuads = [];
  for (let q = 0; q < 4; q++) {
    if (q === playerIdx) continue;
    const otherEl = document.getElementById(`playerQuadrant_${q}`);
    if (otherEl && !otherEl.classList.contains('hidden')) {
      otherQuads.push(otherEl);
    }
  }

  // Forzar reflow después de renderAll() antes de activar simultáneamente las transiciones
  void bodyEl.offsetWidth;
  otherQuads.forEach(oq => { void oq.offsetWidth; });

  // 1) Ocultar progresivamente todas las cajas quadrant-slot-box y oscurecer progresivamente los otros torsos al mismo tiempo (0ms -> 550ms)
  bodyEl.classList.add('slots-hidden-for-torso-swap');
  otherQuads.forEach(oq => oq.classList.add('dimmed-for-torso-swap'));

  // 2) Al terminar de ocultarse las cajas (550ms), iniciar el giro 3D completo (0deg -> 180deg [back3.png] -> 360deg [nuevo torso], duración 800ms: 550ms -> 1350ms)
  setTimeout(() => {
    if (flipInnerEl) flipInnerEl.classList.add('torso-swap-spin-anim');
  }, 550);

  // En la mitad exacta del giro (550ms + 400ms = 950ms), cuando back3.png está frente a la cámara (180deg), cambiar la cara frontal a la imagen del nuevo torso
  setTimeout(() => {
    if (flipFrontEl) {
      flipFrontEl.style.backgroundImage = `url('${newInfo.chimeraImg}')`;
    }
  }, 950);

  // 3) Al terminar el giro de 360deg (1350ms), restaurar el backgroundImage de bodyEl y volver a mostrar las cajas e iluminar los otros torsos (1350ms -> 1900ms)
  setTimeout(() => {
    bodyEl.style.backgroundImage = `url('${newInfo.chimeraImg}')`;
    bodyEl.classList.remove('slots-hidden-for-torso-swap');
    otherQuads.forEach(oq => oq.classList.remove('dimmed-for-torso-swap'));
  }, 1350);

  setTimeout(() => {
    if (flipScene.parentNode) flipScene.remove();
    quadEl.classList.remove('quad-fx-torso-swap');
    otherQuads.forEach(oq => oq.classList.remove('dimmed-for-torso-swap'));
  }, 1900);
}

function getAdjacentTorsoElements(torsoKey) {
  const info = ELEMENTS[torsoKey];
  if (!info) return [];
  return [info.beats, info.losesTo].filter(Boolean);
}

function executePlayerTorsoSwap(player, newTorsoKey, skipRender = false) {
  if (!player) return;
  const oldTorsoKey = getPlayerTorsoElement(player);
  const adjacentElements = getAdjacentTorsoElements(oldTorsoKey);
  if (!newTorsoKey || newTorsoKey === oldTorsoKey || !adjacentElements.includes(newTorsoKey) || player.gems < 4) return;
  const oldInfo = ELEMENTS[oldTorsoKey] || ELEMENTS.fuego;
  const newInfo = ELEMENTS[newTorsoKey] || ELEMENTS.fuego;
  consumePlayerGems(player, 4);
  player.torso = newTorsoKey;
  player.torsos = [newTorsoKey];
  state.draft.lastTorsoSwapInfo = {
    playerIdx: player.id,
    playerName: player.name,
    oldTorsoKey,
    newTorsoKey,
    oldLabel: `${oldInfo.icon} ${oldInfo.name}`,
    newLabel: `${newInfo.icon} ${newInfo.name}`
  };
  addLog(`🐉 <img src="gema.png" class="gem-icon" alt="Gema" /> <strong>${player.name}</strong> pagó <strong>4 Gemas</strong> en el Mercado y cambió su Torso de <strong>${oldInfo.icon} ${oldInfo.name}</strong> a <strong>${newInfo.icon} ${newInfo.name}</strong>.`);
  if (!skipRender) {
    renderAll();
    triggerTorsoSwapVisualFx(player.id, oldTorsoKey, newTorsoKey);
  }
}

function openChangeTorsoModal(playerIdx = state.inspectedPlayerIndex) {
  const player = state.players[playerIdx];
  if (!player || player.isAI || state.phase !== 'DRAFT' || player.gems < 4) return;

  const currentTorsoKey = getPlayerTorsoElement(player);
  const currentTorsoInfo = ELEMENTS[currentTorsoKey] || ELEMENTS.fuego;

  const modal = document.getElementById('slotFullModal');
  const modalCard = modal.querySelector('.modal-card');
  const titleEl = document.getElementById('slotFullTitle');
  const descEl = document.getElementById('slotFullDesc');
  const optsEl = document.getElementById('slotReplaceOptions');

  if (modalCard) modalCard.classList.add('torso-picker-wide-modal');

  currentSlotFullCancelHandler = () => {
    currentSlotFullCancelHandler = null;
    if (modalCard) modalCard.classList.remove('torso-picker-wide-modal');
    modal.classList.add('hidden');
  };

  titleEl.textContent = `🐉 Cambiar Torso de ${player.name} (-4 Gemas)`;
  descEl.innerHTML = `Torso actual: <strong>${currentTorsoInfo.icon} ${currentTorsoInfo.name}</strong>. Solo puedes mutar a uno de los <strong>2 elementos adyacentes</strong> en la rueda elemental (<strong>-4 <img src="gema.png" class="gem-icon" alt="Gema" /></strong>):`;
  optsEl.innerHTML = '';

  const gridWrap = document.createElement('div');
  gridWrap.className = 'torso-picker-horizontal-grid';

  getAdjacentTorsoElements(currentTorsoKey).forEach(elKey => {
    const elInfo = ELEMENTS[elKey];
    const beatsInfo = elInfo.beats ? ELEMENTS[elInfo.beats] : null;
    const losesInfo = elInfo.losesTo ? ELEMENTS[elInfo.losesTo] : null;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `torso-image-only-btn torso-el-${elKey}`;
    btn.title = `${elInfo.icon} Torso de ${elInfo.name} (Vence a ${beatsInfo ? beatsInfo.name : '-'} • Sufre ante ${losesInfo ? losesInfo.name : '-'})`;
    btn.innerHTML = `<img src="${elInfo.chimeraImg}" alt="${elInfo.name}" />`;
    btn.onclick = () => {
      currentSlotFullCancelHandler = null;
      if (modalCard) modalCard.classList.remove('torso-picker-wide-modal');
      modal.classList.add('hidden');
      executePlayerTorsoSwap(player, elKey);
    };
    gridWrap.appendChild(btn);
  });

  optsEl.appendChild(gridWrap);
  modal.classList.remove('hidden');
}

// ============================================================================
// FLUJO DE RONDAS Y FASE DE MERCADO (DRAFT)
// ============================================================================
function recordStatsSnapshot(label) {
  if (!Array.isArray(state.statsHistory)) {
    state.statsHistory = [];
  }
  const entry = {
    label,
    players: state.players.map(p => ({
      id: p.id,
      pb: p.pb,
      gems: p.gems,
      gemsSpent: p.gemsSpent || 0,
      hp: p.hp,
      maxHp: p.maxHp,
      discardedParts: p.discardedParts || 0,
      wildcards: p.wildcards || 0,
      eliminated: !!p.eliminated
    }))
  };
  const last = state.statsHistory[state.statsHistory.length - 1];
  if (last && last.label === label) {
    state.statsHistory[state.statsHistory.length - 1] = entry;
  } else {
    state.statsHistory.push(entry);
  }
}

function startNewGame() {
  clearActiveAfianzarSpinFx();
  clearActiveElementIntroFx();
  state.players = state.setupPlayers.slice(0, state.setupCount).map((cfg, i) => createPlayer(cfg, i));
  state.round = 1;
  state.maxRounds = 5;
  state.inspectedPlayerIndex = 0;
  state.draft.firstPickerIndex = 0; // En el montón 1 de la ronda 1 empieza el Jugador 1 (índice 0)
  state.guardianTorsos = [];
  state.statsHistory = [];
  ensureAllPlayersHaveTorsos();
  recordStatsSnapshot('Inicio');

  document.getElementById('setupScreen').classList.add('hidden');
  document.getElementById('gameContainer').classList.remove('hidden');
  document.getElementById('gameLog').innerHTML = '';
  state.pendingBotQuadrantsIntroAnim = true;

  const torsosSummary = state.players
    .map(p => {
      const elInfo = ELEMENTS[getPlayerTorsoElement(p)];
      return `<strong>${p.name}</strong> [${elInfo.icon} ${elInfo.name}]`;
    })
    .join(' • ');
  addLog(`🐉 <strong>¡Comienza Dragones de Forja (Duelos a Primera Sangre)!</strong> (${state.players.length} jugadores). Torsos iniciales: ${torsosSummary}.`);
  startRound(1);
}

function buildPilePickQueue(firstPickerIndex) {
  const n = state.players.length;
  const q = [];
  for (let i = 0; i < n; i++) {
    const idx = (firstPickerIndex + i) % n;
    if (!state.players[idx]?.eliminated) {
      q.push(idx);
    }
  }
  return q;
}

function startRound(roundNumber) {
  state.round = roundNumber;
  ensureAllPlayersHaveTorsos();
  state.roundMatchups = buildRoundMatchups();

  if (state.guardianRevealTimer) {
    clearTimeout(state.guardianRevealTimer);
    state.guardianRevealTimer = null;
  }

  const roundDeck = buildRoundDragonDeck();
  const cardsPerPile = state.players.length + 1;
  state.draft.piles = [
    sortCardsPile(roundDeck.splice(0, cardsPerPile)),
    sortCardsPile(roundDeck.splice(0, cardsPerPile)),
    sortCardsPile(roundDeck.splice(0, cardsPerPile))
  ];
  state.draft.currentPile = 0;
  state.draft.turnOffset = 0;
  state.draft.pickQueue = buildPilePickQueue(state.draft.firstPickerIndex);
  state.draft.stolenByInPile = [];
  state.draft.refreshedByInPile = [];
  state.draft.pendingMarketRevealAnim = true;
  state.draft.pendingRefreshPileIndex = null;

  const roundTorsosText = state.players
    .filter(p => !p.eliminated)
    .map(p => {
      const elInfo = ELEMENTS[getPlayerTorsoElement(p, roundNumber)];
      return `<strong>${p.name}</strong> (${elInfo.icon} ${elInfo.name})`;
    })
    .join(' • ');
  const matchupsText = state.roundMatchups
    .map(m => `${state.players[m.a].name} vs ${state.players[m.b].name}`)
    .join(' | ');
  addLog(
    `🔮 <strong>Ronda ${roundNumber} / 5:</strong> Torsos activos: ${roundTorsosText}. Duelos de esta ronda: <strong>${matchupsText}</strong>.`
  );

  state.phase = 'DRAFT';
  const nextActive = getCurrentDraftPlayerIndex();
  state.inspectedPlayerIndex = nextActive;
  syncActiveDragonEquipmentForAI();
  if (state.players[nextActive]?.isAI) {
    checkAndTriggerAIDraftTurn();
  } else {
    state.draft.aiPendingChoice = null;
    renderAll();
  }
}

function getCurrentDraftPlayerIndex() {
  if (Array.isArray(state.draft.pickQueue) && state.draft.pickQueue.length > 0) {
    return state.draft.pickQueue[0];
  }
  const n = state.players.length;
  return (state.draft.firstPickerIndex + state.draft.turnOffset) % n;
}

// Paso en el Mercado: no compra ninguna pieza y gana +2 Gemas
function passDraftTurnForGems() {
  if (state.phase !== 'DRAFT') return;
  const activePlayerIdx = getCurrentDraftPlayerIndex();
  const player = state.players[activePlayerIdx];
  player.gems += 2;
  addLog(`<img src="gema.png" class="gem-icon" alt="Gema" /> <strong>${player.name}</strong> decidió pasar en el Montón ${state.draft.currentPile + 1} sin comprar y ganó <strong>+2 Gemas</strong> (Total: ${player.gems} <img src="gema.png" class="gem-icon" alt="Gema" />).`);
  advanceDraftTurn();
}

// Uso Oficial de Gema #1: «¡La disputo!» (Disputar y subastar una carta elegida en el Mercado)
function getAIMaxWillingDisputeBid(bot, disputedCard, isOwnerDefending = false, currentBid = 1) {
  if (!bot || !bot.isAI || !disputedCard || bot.gems < 1) return 0;
  const rawPile = state.draft.piles[state.draft.currentPile] || [];
  const otherAvailable = rawPile.filter(c => c.purchasedBy === undefined && c.uid !== disputedCard.uid);

  const cardScore = scoreCardForAI(bot, disputedCard);
  const sameKeyLeft = otherAvailable.filter(c => c.key === disputedCard.key).length;
  if (sameKeyLeft > 0) return 0; // Queda otra copia idéntica disponible en el montón

  let bestAltScore = 6;
  otherAvailable.forEach(c => {
    const s = scoreCardForAI(bot, c);
    if (s > bestAltScore) bestAltScore = s;
  });

  const margin = cardScore - bestAltScore;
  const slotArr = (bot.slots && bot.slots[disputedCard.slot]) || [];
  const arsenalArr = (bot.arsenal || []).filter(c => c.slot === disputedCard.slot);
  const allUnstableInSlot = [...slotArr, ...arsenalArr].filter(c => !c.locked);

  let effectiveCopies = allUnstableInSlot.filter(c => c.key === disputedCard.key).length;
  if (disputedCard.slot === 'cabeza' || disputedCard.slot === 'cola') {
    const neutralKey = `${disputedCard.slot}_neutro`;
    const neutralCount = allUnstableInSlot.filter(c => c.key === neutralKey).length;
    if (disputedCard.element !== 'neutro') {
      effectiveCopies += neutralCount;
    } else {
      let maxElemCopies = 0;
      ['fuego', 'hielo', 'rayo', 'viento'].forEach(el => {
        const cnt = allUnstableInSlot.filter(c => c.key === `${disputedCard.slot}_${el}`).length;
        if (cnt > maxElemCopies) maxElemCopies = cnt;
      });
      effectiveCopies = Math.max(effectiveCopies, maxElemCopies + neutralCount);
    }
  }
  const completesLock = effectiveCopies >= 2;

  // Valorar si la carta también completaría un Afianzar ★x3 para el jugador activo (denegación táctica)
  const ownerIdx = state.draft.dispute ? state.draft.dispute.ownerIdx : getCurrentDraftPlayerIndex();
  const owner = state.players[ownerIdx];
  let deniesOwnerLock = false;
  if (!isOwnerDefending && owner && owner.id !== bot.id) {
    const ownerSlotArr = (owner.slots && owner.slots[disputedCard.slot]) || [];
    const ownerArsenalArr = (owner.arsenal || []).filter(c => c.slot === disputedCard.slot);
    const ownerCopies = [...ownerSlotArr, ...ownerArsenalArr].filter(c => !c.locked && c.key === disputedCard.key).length;
    deniesOwnerLock = ownerCopies >= 2;
  }

  if (isOwnerDefending) {
    // Si el jugador activo cede la carta, cobra +currentBid Gemas directamente del rival y además elige otra carta del montón.
    // Solo sobrepuja (pagando sus gemas a la banca) si la carta es crucial (ej. completa un Afianzar ★x3 o ventaja muy superior al resto del montón).
    if (completesLock && bot.gems >= 2) {
      return Math.min(bot.gems, currentBid <= 1 ? 2 : (margin >= 28 ? 3 : 1));
    }
    if (margin >= 24 && cardScore >= 38 && bot.gems >= 3) {
      return Math.min(bot.gems, 2);
    }
    return 0;
  }

  const botStealsInPile = Array.isArray(state.draft.stolenByInPile)
    ? state.draft.stolenByInPile.filter(id => id === bot.id).length
    : 0;
  const effectiveMargin = margin + (deniesOwnerLock ? 10 : 0) - botStealsInPile * 6;

  let maxBid = 0;
  if (completesLock || (cardScore >= 35 && effectiveMargin >= 11) || (cardScore >= 27 && effectiveMargin >= 8 && bot.gems >= 2)) {
    maxBid = 1;
  }
  if ((completesLock && bot.gems >= 2) || (cardScore >= 42 && effectiveMargin >= 18 && bot.gems >= 3)) {
    maxBid = 2;
  }
  if (completesLock && cardScore >= 46 && bot.gems >= 4) {
    maxBid = 3;
  }

  // Si al Bot le queda poca vida (<= 3 PV), reserva al menos 1 Gema para no arriesgar PV en apuestas ni quedarse sin reroll defensivo vital
  const reserveGemsForSurvival = bot.hp <= 3 ? 1 : 0;
  const maxSpendableGems = Math.max(0, bot.gems - reserveGemsForSurvival);
  return Math.min(maxSpendableGems, maxBid);
}

function startCardDispute(pileIndex, cardUid, ownerIdx, asWildcard, challengerIdx, initialBid = 1, prePassedIds = []) {
  if (state.phase !== 'DRAFT' || pileIndex !== state.draft.currentPile) return;
  const pile = state.draft.piles[pileIndex] || [];
  const card = pile.find(c => c.uid === cardUid && c.purchasedBy === undefined);
  const challenger = state.players[challengerIdx];
  const owner = state.players[ownerIdx];
  if (!card || !challenger || !owner || challenger.gems < initialBid) return;

  state.draft.humanPendingPick = null;
  state.draft.dispute = {
    pileIndex,
    cardUid,
    ownerIdx,
    asWildcard: Boolean(asWildcard),
    highestBidderIdx: challengerIdx,
    highestBid: initialBid,
    passedIds: Array.isArray(prePassedIds) ? [...prePassedIds] : [],
    currentTurnIdx: null,
    aiPendingBid: null,
    bidsByPlayer: { [challengerIdx]: initialBid }
  };

  addLog(`⚔️<img src="gema.png" class="gem-icon" alt="Gema" /> <strong>${challenger.name}</strong> grita <strong>«¡La disputo!»</strong> ofreciendo <strong>${initialBid} Gema${initialBid > 1 ? 's' : ''}</strong> por <strong>${card.name}</strong> (elegida por <strong>${owner.name}</strong>).`);
  advanceDisputeTurn(challengerIdx);
}

function advanceDisputeTurn(lastActorIdx) {
  const disp = state.draft.dispute;
  if (!disp) return;
  const queue = Array.isArray(state.draft.pickQueue) ? state.draft.pickQueue : [];
  if (queue.length <= 1) {
    resolveCardDispute();
    return;
  }

  const pile = state.draft.piles[disp.pileIndex] || [];
  const card = pile.find(c => c.uid === disp.cardUid);
  if (!card) {
    state.draft.dispute = null;
    renderAll();
    return;
  }

  const startPos = Math.max(0, queue.indexOf(lastActorIdx));
  const m = queue.length;

  for (let step = 1; step <= m; step++) {
    const candIdx = queue[(startPos + step) % m];
    if (candIdx === disp.highestBidderIdx) continue;
    if (disp.passedIds.includes(candIdx)) continue;

    const cand = state.players[candIdx];
    const minNextBid = disp.highestBid + 1;
    if (!cand || cand.gems < minNextBid) {
      disp.passedIds.push(candIdx);
      continue;
    }

    if (cand.isAI) {
      const isOwner = candIdx === disp.ownerIdx;
      const maxWilling = getAIMaxWillingDisputeBid(cand, card, isOwner, disp.highestBid);
      if (maxWilling >= minNextBid) {
        disp.currentTurnIdx = candIdx;
        disp.aiPendingBid = minNextBid;
        state.inspectedPlayerIndex = candIdx;
        renderAll();
        return;
      } else {
        disp.passedIds.push(candIdx);
        continue;
      }
    } else {
      disp.currentTurnIdx = candIdx;
      disp.aiPendingBid = null;
      state.inspectedPlayerIndex = candIdx;
      renderAll();
      return;
    }
  }

  // Nadie más puede o quiere superar la oferta actual
  resolveCardDispute();
}

function disputeRaiseBid(playerIdx, newBidAmount) {
  const disp = state.draft.dispute;
  if (!disp || disp.currentTurnIdx !== playerIdx) return;
  const player = state.players[playerIdx];
  const minBid = disp.highestBid + 1;
  const bid = Math.max(minBid, Number(newBidAmount) || minBid);
  if (!player || player.gems < bid) return;

  const pile = state.draft.piles[disp.pileIndex] || [];
  const card = pile.find(c => c.uid === disp.cardUid);
  const isOwner = playerIdx === disp.ownerIdx;

  disp.highestBid = bid;
  disp.highestBidderIdx = playerIdx;
  disp.bidsByPlayer[playerIdx] = bid;
  disp.aiPendingBid = null;

  addLog(`🔼<img src="gema.png" class="gem-icon" alt="Gema" /> <strong>${player.name}</strong> sube la puja a <strong>${bid} Gemas</strong> ${isOwner ? `para defender su elección de` : `por`} <strong>${card ? card.name : 'la carta'}</strong>.`);
  advanceDisputeTurn(playerIdx);
}

function disputePass(playerIdx) {
  const disp = state.draft.dispute;
  if (!disp || disp.currentTurnIdx !== playerIdx) return;
  const player = state.players[playerIdx];
  const isOwner = playerIdx === disp.ownerIdx;
  if (!disp.passedIds.includes(playerIdx)) {
    disp.passedIds.push(playerIdx);
  }
  disp.aiPendingBid = null;
  if (player) {
    addLog(`🏳️ <strong>${player.name}</strong> ${isOwner ? 'decide no sobrepujar y cede la carta a cambio de las gemas de la puja' : 'pasa en la disputa (recupera sus gemas no ganadoras)'}.`);
  }
  advanceDisputeTurn(playerIdx);
}

function resolveCardDispute() {
  const disp = state.draft.dispute;
  if (!disp) return;
  state.draft.dispute = null;

  const { pileIndex, cardUid, ownerIdx, asWildcard, highestBidderIdx, highestBid } = disp;
  const winner = state.players[highestBidderIdx];
  const owner = state.players[ownerIdx];
  const pile = state.draft.piles[pileIndex] || [];
  const card = pile.find(c => c.uid === cardUid && c.purchasedBy === undefined);
  if (!card || !winner || !owner) {
    renderAll();
    return;
  }

  if (highestBidderIdx === ownerIdx) {
    // El jugador activo sobrepujó para proteger su carta: paga las gemas a la banca
    consumePlayerGems(owner, highestBid);
    addLog(`🛡️<img src="gema.png" class="gem-icon" alt="Gema" /> <strong>${owner.name}</strong> gana la disputa con <strong>${highestBid} Gemas</strong> (pagadas a la banca) y conserva <strong>${card.name}</strong>. Los demás postores recuperan sus gemas.`);
    acquireDraftCardForPlayer(pileIndex, cardUid, ownerIdx, asWildcard, false);
  } else {
    // Otro jugador ganó la puja: entrega esas gemas directamente al jugador activo al que le quitó la carta
    consumePlayerGems(winner, highestBid);
    owner.gems += highestBid;
    if (!Array.isArray(state.draft.stolenByInPile)) state.draft.stolenByInPile = [];
    state.draft.stolenByInPile.push(highestBidderIdx);
    state.draft.lastStolenInfo = {
      thiefIdx: highestBidderIdx,
      displacedIdx: ownerIdx,
      thiefName: winner.name,
      displacedName: owner.name,
      gemsPaid: highestBid,
      cardName: card.name
    };
    addLog(`🤝<img src="gema.png" class="gem-icon" alt="Gema" /> <strong>${winner.name}</strong> gana la disputa por <strong>${card.name}</strong> y entrega <strong>${highestBid} Gema${highestBid > 1 ? 's' : ''}</strong> directamente a <strong>${owner.name}</strong>. <strong>${owner.name}</strong> elige inmediatamente otra carta del montón.`);
    acquireDraftCardForPlayer(pileIndex, cardUid, highestBidderIdx, false, true);
  }
}

// Uso Oficial de Gema #2: Renovar el Mercado (Refrescar el montón actual por 1 Gema)
function refreshDraftPileWithGem() {
  if (state.phase !== 'DRAFT') return;
  const activePlayerIdx = getCurrentDraftPlayerIndex();
  const player = state.players[activePlayerIdx];
  if (!player || player.gems < 1) return;

  const pIdx = state.draft.currentPile;
  const currentPile = state.draft.piles[pIdx];
  const purchasedCards = currentPile.filter(c => c.purchasedBy !== undefined);
  const oldUnpurchasedCards = currentPile.filter(c => c.purchasedBy === undefined);
  const unpurchasedCount = oldUnpurchasedCards.length;
  if (unpurchasedCount === 0) return;

  if (!Array.isArray(state.draft.refreshedByInPile)) state.draft.refreshedByInPile = [];
  state.draft.refreshedByInPile.push(activePlayerIdx);

  consumePlayerGems(player, 1);
  // Conservar las cartas ya compradas en su posición exacta y vaciar temporalmente las no compradas para que puedan volver a salir al barajar
  state.draft.piles[pIdx] = [...purchasedCards];

  // Construir mazo disponible excluyendo las equipadas/Arsenal y las de otros montones futuros de esta ronda
  const used = getInPlayCopiesMap(true);
  const deck = [];
  CARD_CATALOG.forEach(item => {
    const maxCopies = getCardMaxCopies(item, state.players.length);
    const available = Math.max(0, maxCopies - (used[item.key] || 0));
    for (let i = 0; i < available; i++) {
      deck.push(createCardFromCatalogKey(item.key));
    }
  });
  shuffleArray(deck);

  const newCards = sortCardsPile(deck.splice(0, unpurchasedCount));
  let newCardCursor = 0;
  state.draft.piles[pIdx] = currentPile.map(c => (c.purchasedBy !== undefined ? c : newCards[newCardCursor++]));
  state.draft.aiPendingChoice = null;
  state.draft.pendingRefreshPileIndex = pIdx;
  state.draft.pendingRefreshOldImgs = oldUnpurchasedCards.map(c => c.img);

  addLog(`🔄<img src="gema.png" class="gem-icon" alt="Gema" /> <strong>${player.name}</strong> pagó <strong>1 Gema</strong> para <strong>Renovar el Mercado</strong> (${unpurchasedCount} cartas nuevas en el Montón ${pIdx + 1}, quedan ${player.gems} <img src="gema.png" class="gem-icon" alt="Gema" />).`);
  if (state.players[getCurrentDraftPlayerIndex()]?.isAI) {
    checkAndTriggerAIDraftTurn();
  } else {
    renderAll();
  }
}

function animateMarketCardToDragon(startRect, card, playerIdx, destinationType = 'SLOT') {
  if (!startRect || !card) return;
  const quadEl = document.getElementById(`playerQuadrant_${playerIdx}`);
  if (!quadEl) return;

  let targetEl = null;
  if (destinationType === 'WILDCARD') {
    targetEl = quadEl.querySelector('.quadrant-header') || quadEl;
  } else if (destinationType === 'ARSENAL') {
    targetEl = document.getElementById(`btnToggleArsenal_${playerIdx}`) || quadEl;
  } else {
    const slotContainer = document.getElementById(`quadSlot_${playerIdx}_${card.slot}`);
    if (slotContainer) {
      targetEl = slotContainer.closest('.quadrant-slot-box') || slotContainer;
    } else {
      targetEl = quadEl;
    }
  }

  const endRect = targetEl.getBoundingClientRect();
  if (!endRect || (endRect.width === 0 && endRect.height === 0)) return;

  const theme = getPlayerTheme(playerIdx);
  const flyer = document.createElement('div');
  flyer.className = `flying-market-card ${theme.cls}`;
  flyer.innerHTML = `<img src="${card.img}" alt="${card.name}" />`;

  const startW = Math.max(48, startRect.width);
  const startH = Math.max(48, startRect.width);
  const startX = startRect.left + (startRect.width - startW) / 2;
  const startY = startRect.top;

  const endSize = 40;
  const endX = endRect.left + (endRect.width - endSize) / 2;
  const endY = endRect.top + (endRect.height - endSize) / 2;

  flyer.style.width = `${startW}px`;
  flyer.style.height = `${startH}px`;
  flyer.style.left = `${startX}px`;
  flyer.style.top = `${startY}px`;
  document.body.appendChild(flyer);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      const dx = endX - startX;
      const dy = endY - startY;
      const scale = endSize / startW;
      flyer.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${scale})`;
      flyer.style.opacity = '0.92';
    });
  });

  setTimeout(() => {
    if (targetEl && targetEl.classList) {
      targetEl.classList.add('slot-landing-pulse');
      setTimeout(() => targetEl.classList.remove('slot-landing-pulse'), 450);
    }
    flyer.remove();
  }, 520);
}

function acquireDraftCardForPlayer(pileIndex, cardUid, receiverPlayerIdx, asWildcard = false, isDisputeSteal = false) {
  if (state.phase !== 'DRAFT' || pileIndex !== state.draft.currentPile) return;
  const pile = state.draft.piles[pileIndex];
  const pickedCard = pile ? pile.find(c => c.uid === cardUid && c.purchasedBy === undefined) : null;
  if (!pickedCard) return;

  const player = state.players[receiverPlayerIdx];
  if (!player) return;

  const sourceCardEl = document.querySelector(`.part-card[data-card-uid="${cardUid}"]`);
  const sourceImgEl = sourceCardEl ? (sourceCardEl.querySelector('.part-card-img') || sourceCardEl) : null;
  const startRect = sourceImgEl ? sourceImgEl.getBoundingClientRect() : null;

  const finishTurnOrDisputeReplacement = () => {
    state.draft.humanPendingPick = null;
    if (isDisputeSteal) {
      // El ganador de la disputa ya ha obtenido su carta en este montón;
      // el jugador activo desplazado conserva su turno inmediatamente y elige otra carta del montón.
      const n = state.players.length;
      state.draft.pickQueue = (state.draft.pickQueue || []).filter(idx => idx !== receiverPlayerIdx);
      state.draft.turnOffset = n - state.draft.pickQueue.length;
      state.draft.aiPendingChoice = null;
      const activeNow = getCurrentDraftPlayerIndex();
      state.inspectedPlayerIndex = activeNow;
      renderAll();
      checkAndTriggerAIDraftTurn();
    } else {
      advanceDraftTurn();
    }
  };

  if (asWildcard) {
    pickedCard.purchasedBy = receiverPlayerIdx;
    pickedCard.purchasedAsWildcard = true;
    player.wildcards += 1;
    addLog(`🃏 <strong>${player.name}</strong> descartó <em>${pickedCard.name}</em> del Montón ${pileIndex + 1} y tomó <strong>+1 Comodín</strong> (${player.wildcards}/3).`);
    if (player.isAI && player.wildcards >= 3) {
      aiRedeemWildcards(player);
    }
    finishTurnOrDisputeReplacement();
    animateMarketCardToDragon(startRect, pickedCard, receiverPlayerIdx, 'WILDCARD');
  } else {
    const equippedCopy = {
      uid: nextUid(),
      key: pickedCard.key,
      slot: pickedCard.slot,
      name: pickedCard.name,
      element: pickedCard.element,
      img: pickedCard.img,
      desc: pickedCard.desc,
      locked: false
    };
    pickedCard.purchasedBy = receiverPlayerIdx;
    pickedCard.purchasedAsWildcard = false;

    equipCardToPlayer(
      player,
      equippedCopy,
      () => {
        if (!isDisputeSteal) {
          addLog(`🛒 <strong>${player.name}</strong> escogió <strong>${pickedCard.name}</strong> del Montón ${pileIndex + 1}.`);
        }
        const wentToArsenal = player.arsenal.some(c => c.uid === equippedCopy.uid);
        finishTurnOrDisputeReplacement();
        animateMarketCardToDragon(startRect, pickedCard, receiverPlayerIdx, wentToArsenal ? 'ARSENAL' : 'SLOT');
      },
      () => {
        // Si cierra la ventana con la X, la carta vuelve a estar disponible en el montón y no pierde su turno
        delete pickedCard.purchasedBy;
        delete pickedCard.purchasedAsWildcard;
        renderAll();
      }
    );
  }
}

function confirmPendingDraftCardPick(pileIndex, cardUid, asWildcard = false, prePassedHumanIds = []) {
  if (state.phase !== 'DRAFT' || pileIndex !== state.draft.currentPile) return;
  if (state.draft.dispute) return;
  const pile = state.draft.piles[pileIndex];
  const pickedCard = pile ? pile.find(c => c.uid === cardUid && c.purchasedBy === undefined) : null;
  if (!pickedCard) return;

  if (!Array.isArray(state.draft.pickQueue)) {
    state.draft.pickQueue = buildPilePickQueue(state.draft.firstPickerIndex).slice(state.draft.turnOffset);
  }

  state.draft.humanPendingPick = null;
  const activePlayerIdx = getCurrentDraftPlayerIndex();

  // Comprobar en orden de turno si algún Bot que aún no haya elegido en este montón quiere disputar la carta ("¡La disputo!" por 1 Gema)
  for (let q = 1; q < state.draft.pickQueue.length; q++) {
    const candIdx = state.draft.pickQueue[q];
    const cand = state.players[candIdx];
    if (!cand || !cand.isAI || cand.gems < 1) continue;
    const maxWilling = getAIMaxWillingDisputeBid(cand, pickedCard, false, 1);
    if (maxWilling >= 1) {
      startCardDispute(pileIndex, cardUid, activePlayerIdx, asWildcard, candIdx, 1, prePassedHumanIds);
      return;
    }
  }

  acquireDraftCardForPlayer(pileIndex, cardUid, activePlayerIdx, asWildcard, false);
}

function handleDraftPickCard(pileIndex, cardUid, asWildcard = false) {
  if (state.phase !== 'DRAFT' || pileIndex !== state.draft.currentPile) return;
  if (state.draft.dispute) return;
  const pile = state.draft.piles[pileIndex];
  const pickedCard = pile ? pile.find(c => c.uid === cardUid && c.purchasedBy === undefined) : null;
  if (!pickedCard) return;

  if (!Array.isArray(state.draft.pickQueue)) {
    state.draft.pickQueue = buildPilePickQueue(state.draft.firstPickerIndex).slice(state.draft.turnOffset);
  }

  const activePlayerIdx = getCurrentDraftPlayerIndex();
  const activePlayer = state.players[activePlayerIdx];

  // Si el jugador activo es Humano y hay otros jugadores Humanos en la cola con al menos 1 Gema,
  // primero anuncia la carta elegida para que puedan gritar «¡La disputo!» o confirmar la elección.
  const otherEligibleHumans = state.draft.pickQueue
    .slice(1)
    .map(idx => state.players[idx])
    .filter(p => p && !p.isAI && p.gems >= 1);

  if (activePlayer && !activePlayer.isAI && otherEligibleHumans.length > 0) {
    const curPending = state.draft.humanPendingPick;
    if (!curPending || curPending.pileIndex !== pileIndex || curPending.cardUid !== cardUid) {
      state.draft.humanPendingPick = { pileIndex, cardUid, asWildcard };
      renderAll();
      return;
    }
  }

  const humanPassedOneGem = otherEligibleHumans.filter(h => h.gems < 2).map(h => h.id);
  confirmPendingDraftCardPick(pileIndex, cardUid, asWildcard, humanPassedOneGem);
}

function advanceDraftTurn() {
  const n = state.players.length;
  if (!Array.isArray(state.draft.pickQueue)) {
    state.draft.pickQueue = buildPilePickQueue(state.draft.firstPickerIndex).slice(state.draft.turnOffset);
  }

  state.draft.pickQueue.shift();
  state.draft.turnOffset = n - state.draft.pickQueue.length;
  state.draft.lastStolenInfo = null;
  state.draft.lastTorsoSwapInfo = null;
  state.draft.stolenInCurrentTurn = false;

  if (state.draft.pickQueue.length === 0) {
    // Todos los jugadores han escogido en este montón; las cartas sobrantes no compradas se descartan al terminar la ronda
    const leftover = state.draft.piles[state.draft.currentPile].filter(c => c.purchasedBy === undefined).length;

    // El siguiente montón empieza por el jugador a la izquierda del que empezó este montón
    state.draft.firstPickerIndex = (state.draft.firstPickerIndex + 1) % n;
    state.draft.turnOffset = 0;
    state.draft.currentPile += 1;

    if (state.draft.currentPile >= 3) {
      // Fin de las 3 rondas de compra -> comienza la Fase de Combates PvP
      addLog(`⚔️ <strong>Fin de la Fase de Mercado.</strong> ¡Comienzan los duelos a primera sangre de la Ronda ${state.round}!`);
      startCombatPhase();
      return;
    } else {
      state.draft.pickQueue = buildPilePickQueue(state.draft.firstPickerIndex);
      state.draft.stolenByInPile = [];
      state.draft.refreshedByInPile = [];
      const nextStarterIdx = state.draft.pickQueue.length > 0 ? state.draft.pickQueue[0] : state.draft.firstPickerIndex;
      const nextStarter = state.players[nextStarterIdx];
      addLog(`📦 Cartas sobrantes descartadas (${leftover}). Pasando al <strong>Montón ${state.draft.currentPile + 1}</strong> (empieza <strong>${nextStarter?.name || ''}</strong>).`);
    }
  }

  const nextActive = getCurrentDraftPlayerIndex();
  state.inspectedPlayerIndex = nextActive;

  renderAll();
  checkAndTriggerAIDraftTurn();
}

// ============================================================================
// IA PARA EL DRAFT Y ARSENAL (CON VISIÓN DE LOS 5 TORSOS DE LOS JUGADORES)
// ============================================================================
function getVisibleGuardianScheduleForAI(player) {
  ensureAllPlayersHaveTorsos();
  const curRound = state.round || 1;
  const oppIds = player ? getPlayerOpponentsForRound(player.id) : [];
  const targetPlayers = oppIds.length > 0
    ? oppIds.map(idx => state.players[idx]).filter(Boolean)
    : state.players.filter(p => !player || p.id !== player.id);

  const currentEls = targetPlayers.map(p => getPlayerTorsoElement(p, curRound));
  const currentEl = currentEls[0] || 'neutro';
  const upcoming = [];
  for (let lvl = curRound + 1; lvl <= 5; lvl++) {
    targetPlayers.forEach(tp => {
      const elKey = getPlayerTorsoElement(tp, lvl);
      if (elKey) {
        upcoming.push({ level: lvl, element: elKey });
      }
    });
  }
  return { curRound, currentEl, currentEls, upcoming };
}

function scoreCardForCurrentCombatAI(player, card, opponentTorsoElement, poolForPairCheck = null) {
  const mult = card.locked ? 3 : 1;
  let val = mult * 20;
  if (card.slot === 'cabeza' || card.slot === 'cola') {
    const rel = getElementRelation(card.element, opponentTorsoElement);
    if (rel === 'ADVANTAGE') val += 15 * mult;
    else if (rel === 'DISADVANTAGE') val -= 12 * mult;
    else if (card.element === 'neutro') val += 2 * mult;
  }
  if (!card.locked && poolForPairCheck) {
    const copies = poolForPairCheck.filter(c => !c.locked && c.key === card.key).length;
    if (copies >= 2) val += 4;
  }
  return val;
}

function scoreCardForAI(player, card) {
  let score = 10;
  const slotArr = player.slots[card.slot];
  const arsenalArr = player.arsenal.filter(c => c.slot === card.slot);
  const limit = SLOT_LIMITS[card.slot];

  const schedule = getVisibleGuardianScheduleForAI(player);
  const currentEls = schedule.currentEls && schedule.currentEls.length > 0 ? schedule.currentEls : [schedule.currentEl];
  const upcoming = schedule.upcoming;

  // Contar copias inestables iguales tanto equipadas en el Dragón como guardadas en el Arsenal
  const sameCopiesInSlot = slotArr.filter(c => !c.locked && c.key === card.key).length;
  const sameCopiesInArsenal = arsenalArr.filter(c => !c.locked && c.key === card.key).length;
  const sameCopies = sameCopiesInSlot + sameCopiesInArsenal;

  let elementalFutureUtility = 0;
  let advCountAcrossVisible = 0;
  let disadvCountAcrossVisible = 0;

  if (card.slot === 'cabeza' || card.slot === 'cola') {
    // 1) Rivales directos de la ronda actual (duelos inmediatos)
    let nowSum = 0;
    currentEls.forEach(cEl => {
      const relNow = getElementRelation(card.element, cEl);
      if (relNow === 'ADVANTAGE') {
        nowSum += 19;
        advCountAcrossVisible += 1;
      } else if (relNow === 'DISADVANTAGE') {
        nowSum -= 10;
        disadvCountAcrossVisible += 1;
      } else if (card.element === 'neutro' && cEl !== 'neutro') {
        nowSum += 3;
      }
    });
    score += Math.round(nowSum / currentEls.length);

    // 2) Torsos futuros visibles de los rivales (Rondas siguientes hasta Nv.5)
    let weightedFutureSum = 0;
    let totalFutureWeight = 0;
    upcoming.forEach((fg, idx) => {
      const proximityWeight = idx <= 1 ? 1.35 : (idx <= 3 ? 1.15 : 0.9);
      const levelWeight = fg.level >= 4 ? 1.15 : 1.0;
      const w = proximityWeight * levelWeight;
      totalFutureWeight += w;

      const relFuture = getElementRelation(card.element, fg.element);
      if (relFuture === 'ADVANTAGE') {
        weightedFutureSum += 16 * w;
        advCountAcrossVisible += 1;
      } else if (relFuture === 'DISADVANTAGE') {
        weightedFutureSum -= 7 * w;
        disadvCountAcrossVisible += 1;
      } else if (card.element === 'neutro' && fg.element !== 'neutro') {
        weightedFutureSum += 3.5 * w;
      }
    });

    if (totalFutureWeight > 0) {
      elementalFutureUtility = weightedFutureSum / totalFutureWeight;
    }
    score += Math.round(elementalFutureUtility);

    if (advCountAcrossVisible >= 2) {
      score += Math.min(8, 2 + (advCountAcrossVisible - 1) * 2);
    }

    const allOwnedInSlot = [...slotArr, ...arsenalArr];
    const nearTargets = [
      ...currentEls.map(el => ({ level: schedule.curRound, element: el })),
      ...upcoming.slice(0, 2)
    ];
    const coversNearUncountered = nearTargets.some(g => {
      if (getElementRelation(card.element, g.element) !== 'ADVANTAGE') return false;
      const alreadyHasCounter = allOwnedInSlot.some(
        owned => getElementRelation(owned.element, g.element) === 'ADVANTAGE'
      );
      return !alreadyHasCounter;
    });
    if (coversNearUncountered) {
      score += 3;
    }
  }

  const stats = getDragonStats(player);
  const oppIds = getPlayerOpponentsForRound(player.id);
  const maxOppInit = oppIds.length > 0
    ? Math.max(...oppIds.map(idx => getDragonStats(state.players[idx]).initiative))
    : 0;
  const initLead = stats.initiative - maxOppInit;

  // Gran prioridad si tiene copias iguales inestables para lograr Afianzar (3 iguales, o combinando con Neutras en Cabeza/Cola)
  {
    let afianzarMultiplier = (card.slot === 'cabeza' || card.slot === 'cola')
      ? (advCountAcrossVisible >= 2 ? 1.25 : (advCountAcrossVisible === 0 && disadvCountAcrossVisible >= 2 ? 0.75 : 1.0))
      : 1.0;

    // Si es Alas y ya supera ampliamente la iniciativa de todos sus rivales, no tiene sentido obsesionarse con afianzar más Alas
    if (card.slot === 'alas') {
      if (initLead >= 2) afianzarMultiplier = 0.05;
      else if (initLead === 1) afianzarMultiplier = 0.35;
    }

    let effectiveCopies = sameCopies;
    if (card.slot === 'cabeza' || card.slot === 'cola') {
      const neutralKey = `${card.slot}_neutro`;
      const allUnstableInSlot = [...slotArr, ...arsenalArr].filter(c => !c.locked);
      const neutralCount = allUnstableInSlot.filter(c => c.key === neutralKey).length;
      if (card.element !== 'neutro') {
        effectiveCopies = sameCopies + neutralCount;
      } else {
        // Si la carta es neutra, comprobar cuántas copias del mejor elemento tiene ya para afianzarlo
        let maxElemCopies = 0;
        ['fuego', 'hielo', 'rayo', 'viento'].forEach(el => {
          const cnt = allUnstableInSlot.filter(c => c.key === `${card.slot}_${el}`).length;
          if (cnt > maxElemCopies) maxElemCopies = cnt;
        });
        effectiveCopies = Math.max(sameCopies, maxElemCopies + neutralCount);
      }
    }

    if (effectiveCopies >= 2) {
      score += Math.round(45 * afianzarMultiplier);
    } else if (effectiveCopies === 1) {
      score += Math.round(18 * afianzarMultiplier);
    }
  }

  // En duelos a primera sangre, atacar primero (Alas) importa solo hasta superar en +1 (o asegurar +2) al rival con más iniciativa;
  // acumular más Alas por encima de eso no aporta ningún dado de ataque ni defensa y es un desperdicio
  if (card.slot === 'alas') {
    if (initLead < 0) {
      score += 22; // Va por detrás en iniciativa: alta prioridad para igualar/superar
    } else if (initLead === 0) {
      score += 18; // Empatado en iniciativa: romper el empate para atacar primero
    } else if (initLead === 1) {
      score += 4;  // Ya ataca primero (+1 de margen): interés muy bajo salvo que no haya nada útil
    } else {
      score -= 35; // Ya lleva +2 o más de ventaja en Alas: inútil seguir cogiendo Alas
    }
  }

  if (card.slot === 'garras') score += 14;
  if (card.slot === 'piel') {
    score += 16;
    // Como caer a 0 PV elimina directamente de la partida en cualquier ronda, un Bot con poca vida prioriza blindarse con Piel
    if (player.hp <= 4) score += 18;
    else if (player.hp <= 7) score += 9;
  }
  if (card.slot === 'cola' && player.hp <= 5) {
    score += 10;
  }

  if (slotArr.length >= limit && sameCopies < 2) {
    const canRotateUsefully = (card.slot === 'cabeza' || card.slot === 'cola') && advCountAcrossVisible >= 1;
    score -= canRotateUsefully ? 9 : 25;
  }

  return score;
}

function scoreTorsoElementForAI(player, candidateTorsoEl) {
  const oppIds = new Set(getPlayerOpponentsForRound(player.id));
  let total = 0;

  state.players.forEach(opp => {
    if (!opp || opp.id === player.id || opp.eliminated) return;
    const weight = oppIds.has(opp.id) ? 1.5 : 0.85;

    const oppHeads = [
      ...(opp.slots.cabeza || []),
      ...(opp.arsenal || []).filter(c => c.slot === 'cabeza')
    ];
    oppHeads.forEach(c => {
      const mult = c.locked ? 3 : 1;
      const rel = getElementRelation(c.element, candidateTorsoEl);
      if (rel === 'ADVANTAGE') {
        total -= 18 * mult * weight;
      } else if (rel === 'DISADVANTAGE') {
        total += 14 * mult * weight;
      }
    });

    const oppTails = [
      ...(opp.slots.cola || []),
      ...(opp.arsenal || []).filter(c => c.slot === 'cola')
    ];
    oppTails.forEach(c => {
      const mult = c.locked ? 3 : 1;
      const rel = getElementRelation(c.element, candidateTorsoEl);
      if (rel === 'ADVANTAGE') {
        total -= 14 * mult * weight;
      } else if (rel === 'DISADVANTAGE') {
        total += 11 * mult * weight;
      }
    });
  });

  return total;
}

function getAIChangeTorsoDecision(player) {
  if (!player || !player.isAI || player.eliminated || state.phase !== 'DRAFT' || player.gems < 4) {
    return null;
  }

  const currentTorsoEl = getPlayerTorsoElement(player);
  const currentScore = scoreTorsoElementForAI(player, currentTorsoEl);
  const adjacentEls = getAdjacentTorsoElements(currentTorsoEl);

  let bestEl = currentTorsoEl;
  let bestScore = currentScore;

  adjacentEls.forEach(elKey => {
    const s = scoreTorsoElementForAI(player, elKey);
    if (s > bestScore) {
      bestScore = s;
      bestEl = elKey;
    }
  });

  // Cambiar de torso si el torso actual sufre contra el equipamiento rival y el nuevo torso supone una mejora clara
  const minGainRequired = player.hp <= 4 ? 12 : (player.gems >= 6 ? 18 : 24);
  if (bestEl !== currentTorsoEl && (bestScore - currentScore) >= minGainRequired) {
    return { oldTorsoKey: currentTorsoEl, newTorsoKey: bestEl };
  }
  return null;
}

function getAIDraftChoice(player) {
  const rawPile = state.draft.piles[state.draft.currentPile];
  const pile = rawPile ? rawPile.filter(c => c.purchasedBy === undefined) : [];
  if (pile.length === 0) return null;

  let bestCard = pile[0];
  let bestScore = -999;
  pile.forEach(c => {
    const s = scoreCardForAI(player, c, state.chimera);
    if (s > bestScore) {
      bestScore = s;
      bestCard = c;
    }
  });

  if (!Array.isArray(state.draft.refreshedByInPile)) state.draft.refreshedByInPile = [];
  const alreadyRefreshed = state.draft.refreshedByInPile.includes(player.id);

  // Si su Torso actual está muy contrarrestado por los rivales y le faltan 1-2 Gemas para llegar a 4 Gemas y cambiar de Torso, prioriza Pasar (+2 Gemas) si el montón es flojo
  const curTorsoEl = getPlayerTorsoElement(player);
  const curTorsoScore = scoreTorsoElementForAI(player, curTorsoEl);
  const adjTorsoEls = getAdjacentTorsoElements(curTorsoEl);
  const bestAltTorsoScore = adjTorsoEls.length > 0
    ? Math.max(...adjTorsoEls.map(el => scoreTorsoElementForAI(player, el)))
    : curTorsoScore;
  const wantsGemsForTorsoSwap =
    player.gems >= 2 &&
    player.gems < 4 &&
    (bestAltTorsoScore - curTorsoScore) >= 28 &&
    bestScore < 20;

  if (wantsGemsForTorsoSwap) {
    return { card: bestCard, action: 'PASS_GEMS', takeWildcard: false };
  }

  // Si ninguna carta del montón le sirve bien (bestScore < 10):
  if (bestScore < 10) {
    // Uso de Gema #2 (Renovar Mercado): si tiene al menos 2 Gemas y aún no ha renovado este montón, paga 1 Gema para renovar
    if (player.gems >= 2 && !alreadyRefreshed && pile.length >= 2) {
      return { card: bestCard, action: 'REFRESH', takeWildcard: false };
    }
    // En otro caso, pasa para ganar +2 Gemas
    return { card: bestCard, action: 'PASS_GEMS', takeWildcard: false };
  }

  return { card: bestCard, action: 'EQUIP', takeWildcard: false };
}

function getBestPileCardForPlayerAI(player, pile) {
  let maxScore = -999;
  let bestCard = pile[0] || null;
  pile.forEach(c => {
    const s = scoreCardForAI(player, c, state.chimera);
    if (s > maxScore) {
      maxScore = s;
      bestCard = c;
    }
  });
  return { card: bestCard, score: maxScore };
}

function checkAndTriggerAIDraftTurn() {
  if (state.phase !== 'DRAFT') return;
  if (state.draft.dispute) return;
  if (!Array.isArray(state.draft.pickQueue)) {
    state.draft.pickQueue = buildPilePickQueue(state.draft.firstPickerIndex).slice(state.draft.turnOffset);
  }
  if (!Array.isArray(state.draft.stolenByInPile)) {
    state.draft.stolenByInPile = [];
  }

  state.draft.aiPendingSteal = null;

  const activeIdx = getCurrentDraftPlayerIndex();
  const player = state.players[activeIdx];
  if (!player || !player.isAI) {
    state.draft.aiPendingChoice = null;
    return;
  }
  const aiSwap = getAIChangeTorsoDecision(player);
  if (aiSwap) {
    state.draft.aiPendingChoice = {
      action: 'CHANGE_TORSO',
      newTorsoKey: aiSwap.newTorsoKey,
      oldTorsoKey: aiSwap.oldTorsoKey,
      card: null,
      takeWildcard: false
    };
  } else {
    state.draft.aiPendingChoice = getAIDraftChoice(player);
  }
  renderAll();
}

function syncActiveDragonEquipmentForAI(specificPlayer = null, specificOpponent = null) {
  const playersToSync = specificPlayer ? [specificPlayer] : state.players;

  playersToSync.forEach(player => {
    if (!player || !player.isAI || player.eliminated) return;

    const oppIds = getPlayerOpponentsForRound(player.id);
    const defaultOpp = oppIds.length > 0 ? state.players[oppIds[0]] : null;
    const targetOpp = specificOpponent || defaultOpp;
    const curEl = targetOpp ? getPlayerTorsoElement(targetOpp, state.round) : 'neutro';

    ['cabeza', 'cola', 'garras', 'piel', 'alas'].forEach(slotName => {
      const limit = SLOT_LIMITS[slotName];
      const combined = [
        ...player.slots[slotName],
        ...player.arsenal.filter(c => c.slot === slotName)
      ];
      if (combined.length === 0) return;

      player.arsenal = player.arsenal.filter(c => c.slot !== slotName);
      player.slots[slotName] = combined;
      while (checkAndApplyAfianzar(player, slotName)) {
        // Sigue fusionando si hubiera más de un trío idéntico
      }

      // En Cabeza y Cola, comprobar si el Bot puede y le conviene afianzar opcionalmente usando piezas Neutras
      if (slotName === 'cabeza' || slotName === 'cola') {
        let neutralRecipes = getOptionalNeutralAfianzarRecipes(player, slotName);
        while (neutralRecipes.length > 0) {
          // Escoger la receta cuyo elemento sea más fuerte frente al Torso del rival actual
          neutralRecipes.sort((a, b) => {
            const itemA = CARD_CATALOG.find(i => i.key === a.targetKey);
            const itemB = CARD_CATALOG.find(i => i.key === b.targetKey);
            const relA = itemA ? getElementRelation(itemA.element, curEl) : 'NEUTRAL';
            const relB = itemB ? getElementRelation(itemB.element, curEl) : 'NEUTRAL';
            const scoreRel = r => (r === 'ADVANTAGE' ? 2 : (r === 'NEUTRAL' ? 1 : 0));
            return scoreRel(relB) - scoreRel(relA) || b.elemUsed - a.elemUsed;
          });
          const bestRecipe = neutralRecipes[0];
          const bestItem = CARD_CATALOG.find(i => i.key === bestRecipe.targetKey);
          const rel = bestItem ? getElementRelation(bestItem.element, curEl) : 'NEUTRAL';
          // Solo fusiona si no queda en desventaja contra el rival actual (o si ya tiene exceso de cartas)
          if (rel === 'DISADVANTAGE' && player.slots[slotName].length <= limit) {
            break;
          }
          executeNeutralAfianzarRecipe(player, bestRecipe);
          neutralRecipes = getOptionalNeutralAfianzarRecipes(player, slotName);
        }
      }

      const afterFusion = player.slots[slotName].slice();
      afterFusion.sort((a, b) =>
        scoreCardForCurrentCombatAI(player, b, curEl, afterFusion) -
        scoreCardForCurrentCombatAI(player, a, curEl, afterFusion)
      );

      player.slots[slotName] = afterFusion.slice(0, limit);
      const overflow = afterFusion.slice(limit);
      if (overflow.length > 0) {
        player.arsenal.push(...overflow);
      }
    });
  });
}

// ============================================================================
// FASE DE COMBATE PVP A PRIMERA SANGRE (J1 vs J2, J2 vs J3, J3 vs J4, J4 vs J1)
// ============================================================================
function getNextValidMatchupIndex(fromMatchupIdx) {
  if (!Array.isArray(state.roundMatchups)) {
    state.roundMatchups = buildRoundMatchups();
  }
  for (let i = fromMatchupIdx; i < state.roundMatchups.length; i++) {
    const m = state.roundMatchups[i];
    const pA = state.players[m.a];
    const pB = state.players[m.b];
    if (pA && pB && !pA.eliminated && !pB.eliminated && pA.id !== pB.id) {
      return i;
    }
  }
  return state.roundMatchups.length;
}

function startCombatPhase() {
  state.phase = 'COMBAT';
  state.roundMatchups = buildRoundMatchups();
  syncActiveDragonEquipmentForAI();
  startPlayerCombat(0);
}

// ============================================================================
// APUESTAS OCULTAS DE COMBATE (¿Quién gana el duelo y en cuántos asaltos?)
// ============================================================================
const BET_OPTIONS = {
  LOSE: {
    label: 'Sin primera sangre',
    shortLabel: 'Sin ganador',
    desc: 'Empate sin daño.',
    suffix: '0'
  },
  ONE: {
    label: '1 Asalto',
    shortLabel: '1 asalto',
    desc: 'Logra la primera sangre en el 1.er asalto.',
    suffix: '1'
  },
  TWO: {
    label: '2 Asaltos',
    shortLabel: '2 asaltos',
    desc: 'Logra la primera sangre en el 2.º asalto.',
    suffix: '2'
  },
  THREE_PLUS: {
    label: '3+ Asaltos',
    shortLabel: '3+ asaltos',
    desc: 'Logra la primera sangre en el 3.er asalto o posterior.',
    suffix: '3'
  }
};

function getBetVoteImage(playerIdx, optionKey) {
  const theme = getPlayerTheme(playerIdx);
  const prefix = theme.betPrefix || 'boto_rojo';
  const suffix = BET_OPTIONS[optionKey]?.suffix ?? '1';
  return `${prefix}_${suffix}.png`;
}

function getPlayerBlankTokenImg(playerIdx) {
  const theme = getPlayerTheme(playerIdx);
  const prefix = theme.betPrefix || 'boto_rojo';
  return `${prefix}_x.png`;
}

function renderPlayerTokenOverlay(playerIdx, innerHtml, titleText = '') {
  const bgSrc = getPlayerBlankTokenImg(playerIdx);
  const safeTitle = titleText.replace(/"/g, '&quot;');
  return `<span class="visual-boto-token" title="${safeTitle}"><img src="${bgSrc}" class="visual-boto-bg" alt="" /><span class="visual-boto-content">${innerHtml}</span></span>`;
}

function renderGuardianTokenOverlay(innerHtml, titleText = '') {
  const safeTitle = titleText.replace(/"/g, '&quot;');
  return `<span class="visual-boto-token" title="${safeTitle}"><img src="boto_guardian_x.png" class="visual-boto-bg" alt="" /><span class="visual-boto-content">${innerHtml}</span></span>`;
}

function renderVisualImgToken(src, titleText = '', extraCls = '') {
  const safeTitle = titleText.replace(/"/g, '&quot;');
  return `<img src="${src}" class="visual-standalone-token ${extraCls}" title="${safeTitle}" alt="${safeTitle}" />`;
}

function getBetBucketFromRolls(rollCount) {
  if (rollCount <= 1) return 'ONE';
  if (rollCount === 2) return 'TWO';
  return 'THREE_PLUS';
}

function simulateQuickRollHits(pool, explodeCap, targetElement, difficulty = 'NORMAL') {
  const mult = difficulty === 'HARD' ? 2 : 1;
  let hits = 0;
  let explosions = 0;
  const queue = [];
  for (let i = 0; i < pool.length; i++) {
    for (let m = 0; m < mult; m++) {
      queue.push(pool[i].element);
    }
  }
  while (queue.length > 0) {
    const el = queue.shift();
    const val = rollD6();
    const rel = getElementRelation(el, targetElement);
    hits += evaluateDieValue(val, rel, difficulty);
    if (val === 6 && explosions < explodeCap) {
      explosions++;
      // Los dados extra al explotar un 6 siempre son dados neutros
      queue.push('neutro');
    }
  }
  return hits;
}

function chooseAIAttackDifficulty(attacker, defender, currentAssault = 1, sims = 140) {
  if (!attacker || !defender) return 'NORMAL';
  const atkStats = getEffectiveAttackerCombatStats(attacker);
  const defStats = getDragonStats(defender);
  if (atkStats.attackDicePool.length === 0) return 'NORMAL';

  const defTorsoEl = getPlayerTorsoElement(defender, state.round);
  const atkTorsoEl = getPlayerTorsoElement(attacker, state.round);
  const firstBloodBonusWeight = currentAssault === 1 ? 26 : (currentAssault === 2 ? 18 : 12);

  // En ataque simultáneo (2ª mitad del asalto), el bot sabe cuánto daño neto logró ya su rival y busca superarlo
  const oppSimultaneousDmg =
    state.combat?.isSimultaneous && state.combat?.turnInAssault === 2
      ? (state.combat.assaultNetDamage?.[defender.id] || 0)
      : 0;
  const minNetToWin = oppSimultaneousDmg + 1;

  let bestDiff = 'NORMAL';
  let bestScore = -Infinity;

  ['NORMAL', 'HARD'].forEach(diff => {
    let wins = 0;
    let ties = 0;
    let totalNetDmg = 0;
    let zeroes = 0;

    for (let i = 0; i < sims; i++) {
      const h = simulateQuickRollHits(atkStats.attackDicePool, atkStats.clawExplodeCap, defTorsoEl, diff);
      if (h === 0) zeroes++;
      let defBlocks = defStats.skinBlock;
      if (h > defBlocks && defStats.defenseDicePool.length > 0) {
        defBlocks += simulateQuickRollHits(defStats.defenseDicePool, defStats.tailExplodeCap, atkTorsoEl, 'NORMAL');
      }
      const net = Math.max(0, h - defBlocks);
      if (net >= minNetToWin) wins++;
      else if (oppSimultaneousDmg > 0 && net === oppSimultaneousDmg) ties++;
      totalNetDmg += net;
    }

    const winRate = wins / sims;
    const tieRate = ties / sims;
    const avgNet = totalNetDmg / sims;
    const zeroRate = zeroes / sims;

    // Si el rival está con poca vida (<= 4 PV), causar mucho daño neto puede eliminarlo definitivamente de la partida
    const killBonusWeight = defender.hp <= 4 ? 6.5 : 2.5;
    const score = (winRate * firstBloodBonusWeight) + (tieRate * 14) + (avgNet * killBonusWeight) - (zeroRate * 1.2);
    if (score > bestScore) {
      bestScore = score;
      bestDiff = diff;
    }
  });

  return bestDiff;
}

function chooseAIDefenseDifficulty(defender, attacker, incomingHits, sims = 140) {
  if (!defender || !attacker) return 'NORMAL';
  const defStats = getDragonStats(defender);
  if (defStats.defenseDicePool.length === 0) return 'NORMAL';

  const rawHits = typeof incomingHits === 'number' ? incomingHits : (state.combat?.incomingAttackHits || 1);
  const neededBlocks = Math.max(0, rawHits - defStats.skinBlock);
  if (neededBlocks <= 0) return 'NORMAL';

  const atkTorsoEl = getPlayerTorsoElement(attacker, state.round);
  const hp = defender.hp;
  let bestDiff = 'NORMAL';
  let bestScore = -Infinity;

  ['NORMAL', 'HARD'].forEach(diff => {
    let fullBlocks = 0;
    let survivals = 0;
    let totalEffectiveBlocks = 0;

    for (let i = 0; i < sims; i++) {
      const b = simulateQuickRollHits(defStats.defenseDicePool, defStats.tailExplodeCap, atkTorsoEl, diff);
      const effB = Math.min(neededBlocks, b);
      const remDmg = neededBlocks - effB;
      if (remDmg <= 0) fullBlocks++;
      if (remDmg < hp) survivals++;
      totalEffectiveBlocks += effB;
    }

    const fullBlockRate = fullBlocks / sims;
    const surviveRate = survivals / sims;
    const avgEffBlocks = totalEffectiveBlocks / sims;

    // En combate a primera sangre, bloquear el 100% del daño evita perder el duelo, y sobrevivir (> 0 PV) evita quedar eliminado definitivamente en cualquier ronda
    const survivalWeight = hp <= 4 ? 95 : 55;
    const score = (fullBlockRate * 48) + (surviveRate * survivalWeight) + (avgEffBlocks * 2.8);
    if (score > bestScore) {
      bestScore = score;
      bestDiff = diff;
    }
  });

  return bestDiff;
}

function simulateDuelBetDistribution(playerA, playerB, sims = 120) {
  const statsA = getDragonStats(playerA);
  const statsB = getDragonStats(playerB);
  const elA = getPlayerTorsoElement(playerA, state.round);
  const elB = getPlayerTorsoElement(playerB, state.round);
  const isSimul = statsA.initiative === statsB.initiative;
  const aFirst = statsA.initiative >= statsB.initiative;

  const counts = {};
  ['ONE', 'TWO', 'THREE_PLUS'].forEach(b => {
    counts[`${playerA.id}_${b}`] = 0;
    counts[`${playerB.id}_${b}`] = 0;
  });

  const applySimWear = (hitsCount, defPool, isDefA) => {
    let wear = hitsCount;
    while (wear > 0 && defPool.length > 0) {
      defPool.pop();
      wear--;
    }
    if (wear > 0) {
      return wear;
    }
    return 0;
  };

  for (let s = 0; s < sims; s++) {
    let resolved = false;
    let simSkinA = statsA.skinBlock;
    let simSkinB = statsB.skinBlock;
    const simDefPoolA = statsA.defenseDicePool.slice();
    const simDefPoolB = statsB.defenseDicePool.slice();

    for (let assault = 1; assault <= 5 && !resolved; assault++) {
      if (isSimul) {
        const hitsA = simulateQuickRollHits(statsA.attackDicePool, statsA.clawExplodeCap, elB, 'NORMAL');
        let blocksB = simSkinB;
        if (hitsA > blocksB && simDefPoolB.length > 0) {
          blocksB += simulateQuickRollHits(simDefPoolB, simDefPoolB.length, elA, 'NORMAL');
        }
        const netDmgA = Math.max(0, hitsA - blocksB);

        const hitsB = simulateQuickRollHits(statsB.attackDicePool, statsB.clawExplodeCap, elA, 'NORMAL');
        let blocksA = simSkinA;
        if (hitsB > blocksA && simDefPoolA.length > 0) {
          blocksA += simulateQuickRollHits(simDefPoolA, simDefPoolA.length, elB, 'NORMAL');
        }
        const netDmgB = Math.max(0, hitsB - blocksA);

        if (netDmgA > netDmgB) {
          const bucket = getBetBucketFromRolls(assault);
          counts[`${playerA.id}_${bucket}`] = (counts[`${playerA.id}_${bucket}`] || 0) + 1;
          resolved = true;
        } else if (netDmgB > netDmgA) {
          const bucket = getBetBucketFromRolls(assault);
          counts[`${playerB.id}_${bucket}`] = (counts[`${playerB.id}_${bucket}`] || 0) + 1;
          resolved = true;
        } else {
          if (netDmgA === 0 && hitsA > 0) {
            simSkinB = Math.max(0, simSkinB - hitsA);
          }
          if (netDmgB === 0 && hitsB > 0) {
            simSkinA = Math.max(0, simSkinA - hitsB);
          }
        }
      } else {
        const order = aFirst ? [playerA, playerB] : [playerB, playerA];
        for (let t = 0; t < 2 && !resolved; t++) {
          const atkP = order[t];
          const defP = order[1 - t];
          const atkS = atkP.id === playerA.id ? statsA : statsB;
          const atkEl = atkP.id === playerA.id ? elA : elB;
          const defEl = defP.id === playerA.id ? elA : elB;
          const isDefA = defP.id === playerA.id;
          const curSkin = isDefA ? simSkinA : simSkinB;
          const curDefPool = isDefA ? simDefPoolA : simDefPoolB;

          const hits = simulateQuickRollHits(atkS.attackDicePool, atkS.clawExplodeCap, defEl, 'NORMAL');
          let blocks = curSkin;
          if (hits > blocks && curDefPool.length > 0) {
            blocks += simulateQuickRollHits(curDefPool, curDefPool.length, atkEl, 'NORMAL');
          }
          if (hits - blocks >= 1) {
            const bucket = getBetBucketFromRolls(assault);
            counts[`${atkP.id}_${bucket}`] = (counts[`${atkP.id}_${bucket}`] || 0) + 1;
            resolved = true;
          } else if (hits > 0) {
            if (isDefA) simSkinA = Math.max(0, simSkinA - hits);
            else simSkinB = Math.max(0, simSkinB - hits);
          }
        }
      }
    }
    if (!resolved) {
      const favId = aFirst ? playerA.id : playerB.id;
      counts[`${favId}_THREE_PLUS`] = (counts[`${favId}_THREE_PLUS`] || 0) + 1;
    }
  }
  return counts;
}

function chooseAIBetOption(playerA, playerB) {
  const counts = simulateDuelBetDistribution(playerA, playerB, 120);
  let bestWinnerIdx = playerA.id;
  let bestBucket = 'ONE';
  let bestCount = -1;

  [playerA.id, playerB.id].forEach(wIdx => {
    ['ONE', 'TWO', 'THREE_PLUS'].forEach(bucket => {
      const c = counts[`${wIdx}_${bucket}`] || 0;
      if (c > bestCount) {
        bestCount = c;
        bestWinnerIdx = wIdx;
        bestBucket = bucket;
      }
    });
  });

  return { winnerIdx: bestWinnerIdx, bucket: bestBucket };
}

function normalizeBetObject(rawBet, fallbackWinnerIdx = 0) {
  if (!rawBet) return { winnerIdx: fallbackWinnerIdx, bucket: 'ONE' };
  if (typeof rawBet === 'object' && rawBet.winnerIdx !== undefined) {
    return {
      winnerIdx: Number(rawBet.winnerIdx),
      bucket: rawBet.bucket || 'ONE'
    };
  }
  if (typeof rawBet === 'string' && rawBet.includes('_')) {
    const sepIdx = rawBet.indexOf('_');
    const wStr = rawBet.slice(0, sepIdx);
    const bKey = rawBet.slice(sepIdx + 1);
    return { winnerIdx: Number(wStr), bucket: bKey || 'ONE' };
  }
  return { winnerIdx: fallbackWinnerIdx, bucket: String(rawBet) };
}

function formatBetChoiceBadgeHtml(betObj, bettorIdx = null) {
  const norm = normalizeBetObject(betObj, state.combat?.playerAIndex ?? 0);
  const wPlayer = state.players[norm.winnerIdx];
  const wTheme = getPlayerTheme(norm.winnerIdx);
  const bInfo = BET_OPTIONS[norm.bucket] || BET_OPTIONS.ONE;
  const voteImgHtml = `<img src="${getBetVoteImage(norm.winnerIdx, norm.bucket)}" class="bet-vote-inline" alt="${bInfo.label}" /> `;
  return `${voteImgHtml}<span class="player-tag-pill ${wTheme.cls}">${wTheme.dot} ${wPlayer ? wPlayer.name : wTheme.label}</span> (${bInfo.shortLabel})`;
}

function startPlayerCombat(matchupIdx = 0) {
  const nextMatchIdx = getNextValidMatchupIndex(matchupIdx);
  if (nextMatchIdx >= state.roundMatchups.length) {
    finishRound();
    return;
  }

  const matchup = state.roundMatchups[nextMatchIdx];
  const playerA = state.players[matchup.a];
  const playerB = state.players[matchup.b];

  syncActiveDragonEquipmentForAI(playerA, playerB);
  syncActiveDragonEquipmentForAI(playerB, playerA);

  const statsA = getDragonStats(playerA);
  const statsB = getDragonStats(playerB);
  const isSimultaneous = statsA.initiative === statsB.initiative;
  const aGoesFirst = statsA.initiative >= statsB.initiative;
  const firstAttackerIndex = aGoesFirst ? playerA.id : playerB.id;
  const firstDefenderIndex = aGoesFirst ? playerB.id : playerA.id;

  state.inspectedPlayerIndex = firstAttackerIndex;
  state.peekedCombatQuadrants = {};

  // Apuestan todos los jugadores con vida que NO participan en este duelo
  const bettorsQueue = state.players
    .map((p, idx) => idx)
    .filter(idx => idx !== playerA.id && idx !== playerB.id && !state.players[idx].eliminated);

  state.combat = {
    matchupIndex: nextMatchIdx,
    playerAIndex: playerA.id,
    playerBIndex: playerB.id,
    isSimultaneous,
    simultaneousAttackSnap: {
      [playerA.id]: { attackDicePool: [...statsA.attackDicePool], clawExplodeCap: statsA.clawExplodeCap },
      [playerB.id]: { attackDicePool: [...statsB.attackDicePool], clawExplodeCap: statsB.clawExplodeCap }
    },
    assaultNetDamage: {},
    assaultHpLoss: {},
    firstAttackerIndex,
    attackerIndex: firstAttackerIndex,
    defenderIndex: firstDefenderIndex,
    playerIndex: firstAttackerIndex, // Actor activo en el paso actual
    turnInAssault: 1, // 1 = primer atacante del asalto, 2 = segundo atacante del asalto
    incomingAttackHits: 0,
    winnerIndex: null,
    initialStep: 'CHOOSE_ATK_DIFF',
    step: bettorsQueue.length > 0 ? 'BETTING' : 'CHOOSE_ATK_DIFF',
    selectedDiff: 'NORMAL',
    currentRoll: null,
    pendingDamage: 0,
    markedSacrificeIds: [],
    exhaustedDefenseUses: {
      [playerA.id]: {},
      [playerB.id]: {}
    },
    pendingDefenseWear: 0,
    markedDefenseWearUnits: [],
    rollCount: 1,
    betting: {
      queue: bettorsQueue,
      privacyRevealed: false
    },
    hiddenBets: {},
    betsResolved: false,
    combatLogNotes: isSimultaneous
      ? [
          renderVisualImgToken(
            'moneda_cara.png',
            `Empate en Iniciativa (${statsA.initiative} vs ${statsB.initiative}): ${playerA.name} y ${playerB.name} atacan simultáneamente`,
            `coin-token coin-tie-pair tinted-player-coin-${playerA.id % 4}`
          ),
          renderVisualImgToken(
            'moneda_cara.png',
            `Empate en Iniciativa (${statsA.initiative} vs ${statsB.initiative}): ${playerA.name} y ${playerB.name} atacan simultáneamente`,
            `coin-token tinted-player-coin-${playerB.id % 4}`
          )
        ]
      : [
          renderVisualImgToken(
            'moneda_cara.png',
            `Iniciativa del duelo: ${state.players[firstAttackerIndex].name} (${aGoesFirst ? statsA.initiative : statsB.initiative}) ataca primero a ${state.players[firstDefenderIndex].name} (${aGoesFirst ? statsB.initiative : statsA.initiative})`,
            `coin-token tinted-player-coin-${firstAttackerIndex % 4}`
          )
        ]
  };

  if (state.combat.step === 'BETTING') {
    processBettingQueue();
  } else {
    renderAll();
    const activeActor = state.players[state.combat.playerIndex];
    if (activeActor && activeActor.isAI) runAICombatStep();
  }
}

function placeHiddenBet(bettorIdx, betOption) {
  const bettor = state.players[bettorIdx];
  if (!bettor || bettor.eliminated) return;
  if (state.combat.hiddenBets[bettorIdx]) return;
  const norm = normalizeBetObject(betOption, state.combat.playerAIndex);
  if (!BET_OPTIONS[norm.bucket]) return;

  state.combat.hiddenBets[bettorIdx] = norm;
  const stakeTxt = bettor.gems > 0
    ? `1 <img src="gema.png" class="gem-icon" alt="Gema" /> en juego`
    : `sin gemas: arriesga ❤️ 1 PV`;
  addLog(`🎭 <strong>${bettor.name}</strong> ha realizado su apuesta oculta (${stakeTxt}).`);
}

function processBettingQueue() {
  const betting = state.combat.betting;
  const playerA = state.players[state.combat.playerAIndex];
  const playerB = state.players[state.combat.playerBIndex];

  while (betting.queue.length > 0 && state.players[betting.queue[0]].isAI) {
    const aiIdx = betting.queue.shift();
    placeHiddenBet(aiIdx, chooseAIBetOption(playerA, playerB));
  }

  if (betting.queue.length === 0) {
    state.combat.step = 'BETS_CLOSED';
    state.combat.betsRevealed = true;
    const bets = state.combat.hiddenBets || {};
    const bettorIds = Object.keys(bets).map(Number);
    if (bettorIds.length > 0) {
      const revealedSummary = bettorIds.map(bIdx => {
        const bPlayer = state.players[bIdx];
        return `<strong>${bPlayer?.name || ''}</strong>: ${formatBetChoiceBadgeHtml(bets[bIdx], bIdx)}`;
      }).join(' • ');
      addLog(`🔓 <strong>Apuestas reveladas (${playerA.name} vs ${playerB.name}):</strong> ${revealedSummary}`);
    }
  }
  betting.privacyRevealed = false;
  renderAll();
}

function revealBetOptionsForCurrentBettor() {
  if (state.combat.step !== 'BETTING') return;
  state.combat.betting.privacyRevealed = true;
  renderAll();
}

function humanChooseHiddenBet(optionStr) {
  if (state.combat.step !== 'BETTING') return;
  const bettorIdx = state.combat.betting.queue.shift();
  placeHiddenBet(bettorIdx, normalizeBetObject(optionStr, state.combat.playerAIndex));
  processBettingQueue();
}

function startCombatAfterBets() {
  if (state.combat.step !== 'BETS_CLOSED') return;
  state.combat.playerIndex = state.combat.attackerIndex;
  state.inspectedPlayerIndex = state.combat.attackerIndex;
  state.combat.selectedDiff = 'NORMAL';
  state.combat.step = 'CHOOSE_ATK_DIFF';
  renderAll();
  const attacker = state.players[state.combat.attackerIndex];
  if (attacker && attacker.isAI) runAICombatStep();
}

function resolveCombatBets(winnerIdx) {
  if (!state.combat || state.combat.betsResolved) return;
  state.combat.betsResolved = true;
  state.combat.betGemWinners = [];
  const bets = state.combat.hiddenBets || {};
  const bettorIds = Object.keys(bets).map(Number);
  if (bettorIds.length === 0) return;

  const gemIcon = '<img src="gema.png" class="gem-icon" alt="Gema" />';
  const hasWinner = winnerIdx !== null && winnerIdx !== undefined && state.players[winnerIdx];
  const winnerPlayer = hasWinner ? state.players[winnerIdx] : null;
  const actualBucket = getBetBucketFromRolls(state.combat.rollCount);
  const actualLabel = hasWinner
    ? `ganó <strong>${winnerPlayer.name}</strong> en <strong>${state.combat.rollCount} asalto(s)</strong> (${BET_OPTIONS[actualBucket].label})`
    : `terminó en <strong>empate sin primera sangre</strong>`;

  addLog(`🎭🏆 <strong>Resolución de apuestas:</strong> En el duelo ${actualLabel}.`);
  state.combat.combatLogNotes.push(`<span class="visual-token-divider" title="Separador: Recompensas | Apuestas"></span>`);

  bettorIds.forEach(bIdx => {
    const bettor = state.players[bIdx];
    if (!bettor) return;
    const bet = normalizeBetObject(bets[bIdx], state.combat.playerAIndex);
    const optLabel = formatBetChoiceBadgeHtml(bet, bIdx);
    let line;

    if (hasWinner && bet.winnerIdx === winnerIdx) {
      const hitAssault = bet.bucket === actualBucket;
      const gemsWon = hitAssault ? 2 : 1;
      bettor.gems += gemsWon;
      state.combat.betGemWinners.push({ playerIdx: bIdx, gems: gemsWon });
      state.combat.combatLogNotes.push(
        renderPlayerTokenOverlay(
          bIdx,
          `<span class="vb-row">+${gemsWon} <img src="gema.png" class="v-gem" alt="Gema" /></span>`,
          `${bettor.name} acertó ${hitAssault ? 'ganador y asaltos (+2 Gemas)' : 'ganador (+1 Gema)'}`
        )
      );
      line = hitAssault
        ? `✅🎯 <strong>${bettor.name}</strong> apostó «${optLabel}» y <strong>acertó ganador y asaltos</strong>: gana <strong>+2 ${gemIcon}</strong> (Total: ${bettor.gems} ${gemIcon}).`
        : `✅ <strong>${bettor.name}</strong> apostó «${optLabel}» y <strong>acertó el ganador</strong>: gana <strong>+1 ${gemIcon}</strong> (Total: ${bettor.gems} ${gemIcon}).`;
    } else {
      if (bettor.gems > 0) {
        consumePlayerGems(bettor, 1);
        state.combat.combatLogNotes.push(
          renderPlayerTokenOverlay(
            bIdx,
            `<span class="vb-row"><span class="vb-sign">-</span><img src="gema.png" class="v-gem" alt="Gema" /></span>`,
            `${bettor.name} falló el ganador en su apuesta: -1 Gema`
          )
        );
        line = `❌ <strong>${bettor.name}</strong> apostó «${optLabel}» y <strong>falló el ganador</strong>: pierde 1 ${gemIcon} (Total: ${bettor.gems} ${gemIcon}).`;
      } else {
        bettor.hp = Math.max(0, bettor.hp - 1);
        state.combat.combatLogNotes.push(
          renderPlayerTokenOverlay(
            bIdx,
            `<span class="vb-row">❤️ -1</span>`,
            `${bettor.name} falló su apuesta sin gemas: -1 PV (Vida: ${bettor.hp}/${bettor.maxHp} PV)`
          )
        );
        line = `❌💔 <strong>${bettor.name}</strong> apostó «${optLabel}» sin gemas y <strong>falló el ganador</strong>: pierde <strong>1 PV</strong> (Vida: ❤️ ${bettor.hp}/${bettor.maxHp} PV).`;

        if (bettor.hp <= 0) {
          bettor.hp = 0;
          bettor.eliminated = true;
          line += ` 💀 <strong>¡${bettor.name} cae a 0 PV y queda ELIMINADO de la partida!</strong>`;
        }
      }
    }
    addLog(line);
  });
}

function buildDiceRoll(basePool, explodeCap, difficulty, targetElement) {
  const mult = difficulty === 'HARD' ? 2 : 1;
  const dice = [];

  basePool.forEach(item => {
    for (let m = 0; m < mult; m++) {
      const val = rollD6();
      const rel = getElementRelation(item.element, targetElement);
      const hits = evaluateDieValue(val, rel, difficulty);
      dice.push({
        id: nextUid(),
        source: item.source,
        element: item.element,
        value: val,
        relation: rel,
        hits,
        isBonus: false,
        exploded: false
      });
    }
  });

  applySixExplosions(dice, explodeCap, difficulty, targetElement);

  return {
    difficulty,
    explodeCap,
    targetElement,
    dice
  };
}

function applySixExplosions(dice, explodeCap, difficulty, targetElement) {
  let explodedCount = dice.filter(d => d.exploded).length;
  for (let i = 0; i < dice.length; i++) {
    if (explodedCount >= explodeCap) break;
    const d = dice[i];
    if (d.value === 6 && !d.exploded) {
      d.exploded = true;
      explodedCount++;
      const bonusVal = rollD6();
      const bonusRel = getElementRelation('neutro', targetElement);
      const hits = evaluateDieValue(bonusVal, bonusRel, difficulty);
      dice.push({
        id: nextUid(),
        source: `${d.source} (💥6 Neutro)`,
        element: 'neutro',
        value: bonusVal,
        relation: bonusRel,
        hits,
        isBonus: true,
        exploded: false,
        parentDieId: d.id,
        explosionOrder: explodedCount
      });
    }
  }
}

function getTotalRollHits(rollObj) {
  if (!rollObj) return 0;
  return rollObj.dice.reduce((sum, d) => sum + d.hits, 0);
}

// Uso Oficial de Gema #3: Relanzar Dados en Combate pagando 2 Gemas (del actor activo en este paso)
function rerollSingleDie(dieId) {
  const player = state.players[state.combat.playerIndex];
  const rollObj = state.combat.currentRoll;
  if (!player || !rollObj) return;

  const die = rollObj.dice.find(d => d.id === dieId);
  if (!die || die.hits > 0 || player.gems < 2) return;

  consumePlayerGems(player, 2);

  const oldVal = die.value;
  die.prevValue = oldVal;
  die.wasRerolled = true;
  die.value = rollD6();
  die.hits = evaluateDieValue(die.value, die.relation, rollObj.difficulty);
  state.combat.justRolledAnim = false;
  state.combat.lastRerolledDieId = die.id;

  const prevLen = rollObj.dice.length;
  applySixExplosions(rollObj.dice, rollObj.explodeCap, rollObj.difficulty, rollObj.targetElement);
  if (rollObj.dice.length > prevLen) {
    state.combat.lastBonusDieIds = rollObj.dice.slice(prevLen).map(d => d.id);
  } else {
    state.combat.lastBonusDieIds = [];
  }

  const gemMsg = `<img src="gema.png" class="gem-icon" alt="Gema" />🎲 <strong>${player.name}</strong> pagó <strong>2 Gemas</strong> para relanzar un dado fallado (${oldVal} ➔ ${die.value}). Quedan ${player.gems} <img src="gema.png" class="gem-icon" alt="Gema" />.`;
  state.combat.combatLogNotes.push(
    renderPlayerTokenOverlay(
      player.id,
      `<span class="vb-top">🎲</span><span class="vb-bot">-2 <img src="gema.png" class="v-gem" alt="Gema" /></span>`,
      `${player.name} relanzó dado con 2 Gemas (${oldVal} ➔ ${die.value})`
    )
  );
  addLog(gemMsg);
  if (player.isAI && state.combat) {
    state.combat.aiRerollsInCurrentStep = (state.combat.aiRerollsInCurrentStep || 0) + 1;
    state.combat.aiPendingRerollDieId = evaluateNextAIGemReroll();
  }
  renderAll();
  triggerQuadrantActionFx(player.id, 'forge', '🎲 -2 Gemas (Relanzar)');
}

// Uso Oficial de Gema #4: Consumir 1 Gema durante el combate para recuperar +2 PV
function healCombatantWithGem(skipRender = false, explicitPlayerIdx = null) {
  if (state.phase !== 'COMBAT' || !state.combat) return false;
  const step = state.combat.step;
  if (step === 'BETTING' || step === 'BETS_CLOSED' || step === 'SUMMARY') return false;

  const targetIdx = explicitPlayerIdx !== null ? explicitPlayerIdx : state.combat.playerIndex;
  const player = state.players[targetIdx];
  if (!player || player.gems < 1 || player.hp >= player.maxHp) return false;

  consumePlayerGems(player, 1);
  const oldHp = player.hp;
  player.hp = Math.min(player.maxHp, player.hp + 2);
  const healed = player.hp - oldHp;

  const healMsg = `<img src="gema.png" class="gem-icon" alt="Gema" />💚 <strong>${player.name}</strong> consumió <strong>1 Gema</strong> para recuperar <strong>+${healed} PV</strong> (Vida: ${player.hp}/${player.maxHp} PV | Quedan ${player.gems} <img src="gema.png" class="gem-icon" alt="Gema" />).`;
  state.combat.combatLogNotes.push(
    renderPlayerTokenOverlay(
      player.id,
      `<span class="vb-top">+2 ❤️</span><span class="vb-bot">-1 <img src="gema.png" class="v-gem" alt="Gema" /></span>`,
      `${player.name} recuperó +${healed} PV (-1 Gema)`
    )
  );
  addLog(healMsg);

  if (!skipRender) {
    renderAll();
  }
  triggerQuadrantActionFx(player.id, 'heal', `💚 +${healed} PV`);
  return true;
}

function getEffectiveAttackerCombatStats(attacker) {
  const base = getDragonStats(attacker);
  if (state.combat?.isSimultaneous && state.combat?.simultaneousAttackSnap?.[attacker.id]) {
    const snap = state.combat.simultaneousAttackSnap[attacker.id];
    return {
      ...base,
      attackDicePool: snap.attackDicePool,
      clawExplodeCap: snap.clawExplodeCap
    };
  }
  return base;
}

function executeDragonAttackRoll(difficulty) {
  const attacker = state.players[state.combat.attackerIndex];
  const defender = state.players[state.combat.defenderIndex];
  const stats = getEffectiveAttackerCombatStats(attacker);
  const defTorsoEl = getPlayerTorsoElement(defender, state.round);

  state.combat.playerIndex = attacker.id;
  state.combat.selectedDiff = difficulty;
  state.combat.justRolledAnim = true;
  state.combat.lastRerolledDieId = null;
  state.combat.lastBonusDieIds = [];
  state.combat.currentRoll = buildDiceRoll(
    stats.attackDicePool,
    stats.clawExplodeCap,
    difficulty,
    defTorsoEl
  );
  state.combat.step = 'ATK_ROLLED';
  if (attacker.isAI) {
    runAICombatStep();
  } else {
    renderAll();
  }
}

function confirmDragonAttackResult() {
  const attacker = state.players[state.combat.attackerIndex];
  const defender = state.players[state.combat.defenderIndex];
  const totalHits = getTotalRollHits(state.combat.currentRoll);
  state.combat.incomingAttackHits = totalHits;

  const defStats = getDragonStats(defender);
  const atkLogMsg = `⚔️ <strong>Asalto ${state.combat.rollCount} (Ataque de ${attacker.name}):</strong> <strong>${attacker.name}</strong> lanzó <strong>${totalHits} Impacto(s)</strong> contra <strong>${defender.name}</strong> (Piel pasiva: ${defStats.skinBlock}).`;
  state.combat.combatLogNotes.push(
    renderPlayerTokenOverlay(
      attacker.id,
      `<span class="vb-row">⚔️ ${totalHits}</span>`,
      `Asalto ${state.combat.rollCount}: ${attacker.name} logró ${totalHits} impacto(s)`
    )
  );
  addLog(atkLogMsg);

  proceedToDefenseFromChimeraStrike();
}

function proceedToDefenseFromChimeraStrike() {
  const attacker = state.players[state.combat.attackerIndex];
  const defender = state.players[state.combat.defenderIndex];
  const defStats = getDragonStats(defender);
  const atkTorsoEl = getPlayerTorsoElement(attacker, state.round);
  const incomingHits = state.combat.incomingAttackHits || 0;

  state.combat.playerIndex = defender.id;
  state.inspectedPlayerIndex = defender.id;

  // Solo se salta la tirada de defensa si el ataque logró 0 impactos o si no hubiera ningún dado de defensa
  if (incomingHits <= 0 || defStats.defenseDicePool.length === 0) {
    state.combat.currentRoll = { difficulty: 'NORMAL', explodeCap: 0, targetElement: atkTorsoEl, dice: [] };
    resolveDefenseResult(incomingHits > defStats.skinBlock);
  } else {
    state.combat.selectedDiff = 'NORMAL';
    state.combat.currentRoll = null;
    state.combat.step = 'CHOOSE_DEF_DIFF';
    renderAll();
    if (defender.isAI) runAICombatStep();
  }
}

function executeDragonDefenseRoll(difficulty) {
  const attacker = state.players[state.combat.attackerIndex];
  const defender = state.players[state.combat.defenderIndex];
  const defStats = getDragonStats(defender);
  const atkTorsoEl = getPlayerTorsoElement(attacker, state.round);

  state.combat.playerIndex = defender.id;
  state.combat.selectedDiff = difficulty;
  state.combat.justRolledAnim = true;
  state.combat.lastRerolledDieId = null;
  state.combat.lastBonusDieIds = [];
  state.combat.currentRoll = buildDiceRoll(
    defStats.defenseDicePool,
    defStats.tailExplodeCap,
    difficulty,
    atkTorsoEl
  );
  state.combat.step = 'DEF_ROLLED';
  if (defender.isAI) {
    runAICombatStep();
  } else {
    renderAll();
  }
}

function getAvailableDefenseWearUnits(player) {
  if (!player) return [];
  const units = [];
  (player.slots.piel || []).forEach(c => {
    const baseMult = getCardEffectMultiplier(c);
    const activeMult = getCardActiveCombatMultiplier(player, c);
    for (let u = 0; u < activeMult; u++) {
      units.push({
        unitKey: `${c.uid}_${u}`,
        uid: c.uid,
        card: c,
        slot: 'piel',
        unitIndex: u + 1,
        activeMult,
        baseMult
      });
    }
  });
  return units;
}

function chooseSmartDefenseWearUnits(defender, attacker, availableUnits, wearCount) {
  const atkTorsoEl = attacker ? getPlayerTorsoElement(attacker, state.round) : 'neutro';
  const scored = availableUnits.map(u => {
    let keepValue = 30;
    if (u.slot === 'piel') {
      keepValue = 35; // Bloqueo fijo seguro cada turno
    } else if (u.slot === 'cola') {
      const rel = getElementRelation(u.card.element, atkTorsoEl);
      if (rel === 'DISADVANTAGE') keepValue = 10;
      else if (rel === 'NEUTRAL') keepValue = 25;
      else if (rel === 'ADVANTAGE') keepValue = 45;
    }
    return { unitKey: u.unitKey, keepValue };
  });
  scored.sort((a, b) => a.keepValue - b.keepValue);
  return scored.slice(0, wearCount).map(s => s.unitKey);
}

function toggleDefenseWearUnit(unitKey) {
  if (!state.combat || state.combat.step !== 'WEAR_DEFENSE') return;
  const needed = state.combat.pendingDefenseWear || 0;
  const marked = state.combat.markedDefenseWearUnits || [];
  const idx = marked.indexOf(unitKey);
  if (idx !== -1) {
    marked.splice(idx, 1);
  } else {
    if (needed === 1) {
      state.combat.markedDefenseWearUnits = [unitKey];
    } else if (marked.length < needed) {
      marked.push(unitKey);
    } else {
      marked.shift();
      marked.push(unitKey);
    }
  }
  renderAll();
}

function applyDefenseWearAndContinue() {
  if (!state.combat) return;
  const attacker = state.players[state.combat.attackerIndex];
  const defender = state.players[state.combat.defenderIndex];
  const availableUnits = getAvailableDefenseWearUnits(defender);
  const wearCount = Math.min(state.combat.pendingDefenseWear || 0, availableUnits.length);

  if (wearCount > 0) {
    let selectedKeys = (state.combat.markedDefenseWearUnits || []).filter(k =>
      availableUnits.some(u => u.unitKey === k)
    );
    if (selectedKeys.length < wearCount) {
      const fallback = chooseSmartDefenseWearUnits(defender, attacker, availableUnits, availableUnits.length);
      for (const fk of fallback) {
        if (selectedKeys.length >= wearCount) break;
        if (!selectedKeys.includes(fk)) selectedKeys.push(fk);
      }
    }
    selectedKeys = selectedKeys.slice(0, wearCount);

    if (!state.combat.exhaustedDefenseUses) {
      state.combat.exhaustedDefenseUses = {};
    }
    if (!state.combat.exhaustedDefenseUses[defender.id]) {
      state.combat.exhaustedDefenseUses[defender.id] = {};
    }

    const wornNames = [];
    selectedKeys.forEach(k => {
      const unit = availableUnits.find(u => u.unitKey === k);
      if (unit) {
        state.combat.exhaustedDefenseUses[defender.id][unit.uid] =
          (state.combat.exhaustedDefenseUses[defender.id][unit.uid] || 0) + 1;
        wornNames.push(unit.card.name);
      }
    });

    const newDefStats = getDragonStats(defender);
    const wearMsg = `🔧🛡️ <strong>Desgaste de Piel en el duelo (${defender.name}):</strong> Los ${wearCount} impacto(s) bloqueado(s) debilitan <strong>${wornNames.join(', ')}</strong> durante el resto de este combate (Piel restante de ${defender.name}: ${newDefStats.skinBlock}).`;
    addLog(wearMsg);
  }

  state.combat.pendingDefenseWear = 0;
  state.combat.markedDefenseWearUnits = [];
  advanceDuelToNextTurnOrAssault();
}

function resolveDefenseResult(fromNoTail = false) {
  const attacker = state.players[state.combat.attackerIndex];
  const defender = state.players[state.combat.defenderIndex];
  const defStats = getDragonStats(defender);
  const activeBlocks = getTotalRollHits(state.combat.currentRoll);
  const passiveBlocks = defStats.skinBlock;
  const rawDmg = state.combat.incomingAttackHits || 0;
  const netDmg = Math.max(0, rawDmg - passiveBlocks - activeBlocks);

  state.combat.pendingDamage = netDmg;
  state.combat.markedSacrificeIds = [];
  if (!state.combat.assaultNetDamage) state.combat.assaultNetDamage = {};
  state.combat.assaultNetDamage[attacker.id] = netDmg;

  const totalDefenseBlocks = passiveBlocks + activeBlocks;
  const defLogMsg = `🛡️ <strong>Asalto ${state.combat.rollCount} (Defensa de ${defender.name}):</strong> Ataque de ${attacker.name} (${rawDmg}) - Piel (${passiveBlocks}) - Cola (${activeBlocks}) = <strong>${netDmg} Daño neto</strong>.`;
  addLog(defLogMsg);

  if (netDmg >= 1) {
    state.combat.combatLogNotes.push(
      renderPlayerTokenOverlay(
        defender.id,
        `<span class="vb-row">🛡️ ${totalDefenseBlocks}</span>`,
        `Asalto ${state.combat.rollCount}: ${defender.name} logró ${totalDefenseBlocks} bloqueo(s) (${passiveBlocks} Piel + ${activeBlocks} dados)`
      )
    );
    if (!state.combat.isSimultaneous) {
      state.combat.winnerIndex = attacker.id;
    }
    applyPendingDamageAndContinue();
    return;
  }

  // Bloqueo total (0 daño neto): los dados de Defensa (Torso + Cola) bloquean primero sin desgastarse;
  // solo los impactos restantes que tenga que absorber la Piel desgastan 1 Piel cada uno durante el resto de este combate
  const skinHitsAbsorbed = Math.max(0, rawDmg - activeBlocks);
  const availableUnits = getAvailableDefenseWearUnits(defender);
  const wearCount = Math.min(skinHitsAbsorbed, availableUnits.length);

  state.combat.combatLogNotes.push(
    renderPlayerTokenOverlay(
      defender.id,
      `<span class="vb-row">🛡️ ${totalDefenseBlocks}</span>`,
      `Asalto ${state.combat.rollCount}: ${defender.name} bloqueó el ataque con ${totalDefenseBlocks} bloqueo(s) (${passiveBlocks} Piel + ${activeBlocks} dados)`
    )
  );
  triggerQuadrantActionFx(
    defender.id,
    'shield',
    wearCount > 0 ? `🛡️ ¡Bloqueado! (-${wearCount} Piel)` : '🛡️ ¡Bloqueado!'
  );

  if (wearCount > 0) {
    state.combat.pendingDefenseWear = wearCount;
    state.combat.markedDefenseWearUnits = chooseSmartDefenseWearUnits(
      defender,
      attacker,
      availableUnits,
      wearCount
    );
    const uniqueCardKeys = new Set(availableUnits.map(u => u.card.key)).size;
    const hasHumanChoice = !defender.isAI && wearCount < availableUnits.length && uniqueCardKeys > 1;

    if (hasHumanChoice) {
      state.combat.playerIndex = defender.id;
      state.inspectedPlayerIndex = defender.id;
      state.combat.step = 'WEAR_DEFENSE';
      renderAll();
      return;
    }
    applyDefenseWearAndContinue();
    return;
  }

  advanceDuelToNextTurnOrAssault();
}

function awardDuelVictory(winner, loser, winningNetDmg, loserHpLoss, isSimultaneousResolution = false, loserNetDmg = 0) {
  state.combat.winnerIndex = winner.id;
  const reward = getGuardianReward(state.round, state.combat.rollCount);
  winner.pb += reward.pb;
  winner.gems += reward.gems;
  const rewardHtml = formatRewardHtml(reward);
  const winMsg = isSimultaneousResolution
    ? `⚡🩸🏆 <strong>¡Victoria en ataque simultáneo! ${winner.name}</strong> causó más daño que <strong>${loser.name}</strong> (<strong>${winningNetDmg}</strong> vs <strong>${loserNetDmg}</strong> de daño neto) en el <strong>Asalto ${state.combat.rollCount}</strong> y ganó <strong>+${rewardHtml}</strong> (Total: ${winner.pb} PB | ${winner.gems} <img src="gema.png" class="gem-icon" alt="Gema" />).`
    : `🩸🏆 <strong>¡Primera Sangre! ${winner.name}</strong> venció a <strong>${loser.name}</strong> en el <strong>Asalto ${state.combat.rollCount}</strong> (infligió ${winningNetDmg} herida(s) / -${loserHpLoss} PV a ${loser.name}) y ganó <strong>+${rewardHtml}</strong> (Total: ${winner.pb} PB | ${winner.gems} <img src="gema.png" class="gem-icon" alt="Gema" />).`;

  const winBucket = getBetBucketFromRolls(state.combat.rollCount);
  state.combat.combatLogNotes.push(
    `<div class="initiative-log-break"></div>`,
    renderVisualImgToken(
      getBetVoteImage(winner.id, winBucket),
      `${winner.name} ganó el duelo en el Asalto ${state.combat.rollCount}`
    ),
    `<span class="visual-token-colon">:</span>`
  );
  if (reward.pb > 0) {
    state.combat.combatLogNotes.push(
      renderPlayerTokenOverlay(
        winner.id,
        `<span class="vb-row">+${reward.pb} <img src="botin.png" class="v-gem" alt="Botín" /></span>`,
        `${winner.name} gana +${reward.pb} PB`
      )
    );
  }
  if (reward.gems > 0) {
    state.combat.combatLogNotes.push(
      renderPlayerTokenOverlay(
        winner.id,
        `<span class="vb-row">+${reward.gems} <img src="gema.png" class="v-gem" alt="Gema" /></span>`,
        `${winner.name} gana +${reward.gems} Gema(s)`
      )
    );
  }

  addLog(winMsg);
  resolveCombatBets(winner.id);
  finalizePlayerCombatSurvival();
  const winFxLabel = `${reward.pb > 0 ? `+${reward.pb} <img src="botin.png" class="gem-icon" alt="Botín" /> ` : ''}${reward.gems > 0 ? `+${reward.gems} <img src="gema.png" class="gem-icon" alt="Gema" />` : ''}`.trim();
  triggerQuadrantActionFx(winner.id, 'victory', winFxLabel);
  animateVictoryLootToWinnerTorso(winner.id, reward, state.combat?.betGemWinners || []);
}

function animateVictoryLootToWinnerTorso(winnerIdx, reward, betGemWinners = []) {
  const hasWinnerLoot = reward && ((reward.pb || 0) > 0 || (reward.gems || 0) > 0);
  const hasBetLoot = Array.isArray(betGemWinners) && betGemWinners.some(bw => (bw.gems || 0) > 0);
  if (!hasWinnerLoot && !hasBetLoot) return;

  const existing = document.querySelectorAll('.victory-loot-flight-overlay');
  existing.forEach(el => el.remove());

  const betGroupsHtml = [];
  if (hasBetLoot) {
    betGemWinners.forEach(bw => {
      const bIdx = bw.playerIdx;
      const bPlayer = state.players[bIdx];
      const bTheme = getPlayerTheme(bIdx);
      const count = bw.gems || 0;
      if (count <= 0) return;
      const gemsForBettor = [];
      for (let i = 0; i < count; i++) {
        gemsForBettor.push(`
          <div class="victory-loot-token loot-bet-gem ${bTheme.cls}" data-target-player="${bIdx}" title="+1 Gema por apuesta (${bPlayer ? bPlayer.name : bTheme.label})">
            <img src="gema.png" class="tinted-player-gem-${bIdx % 4}" alt="Gema ${bTheme.colorName}" />
          </div>
        `);
      }
      betGroupsHtml.push(`
        <div class="victory-bet-player-group ${bTheme.cls}">
          <div class="victory-bet-player-tag">${getPlayerBadgeHtml(bIdx)} <span>${bPlayer ? bPlayer.name : bTheme.label}</span></div>
          <div class="victory-bet-player-gems">${gemsForBettor.join('')}</div>
        </div>
      `);
    });
  }

  const winnerTokensHtml = [];
  if (hasWinnerLoot) {
    for (let i = 0; i < (reward.pb || 0); i++) {
      winnerTokensHtml.push(`<div class="victory-loot-token loot-trophy" data-target-player="${winnerIdx}" title="+1 Punto de Botín (PB)"><img src="botin.png" alt="Botín" /></div>`);
    }
    for (let i = 0; i < (reward.gems || 0); i++) {
      winnerTokensHtml.push(`<div class="victory-loot-token loot-gem" data-target-player="${winnerIdx}" title="+1 Gema"><img src="gema.png" alt="Gema" /></div>`);
    }
  }
  if (betGroupsHtml.length === 0 && winnerTokensHtml.length === 0) return;

  const svgFiltersHtml = `
    <svg width="0" height="0" style="position:absolute;pointer-events:none;opacity:0;">
      <defs>
        <filter id="playerGemTint_0" color-interpolation-filters="sRGB">
          <feColorMatrix type="matrix" values="
            0.42 0.88 0.22 0 0.06
            0.07 0.16 0.04 0 0
            0.07 0.16 0.04 0 0
            0    0    0    1 0" />
        </filter>
        <filter id="playerGemTint_1" color-interpolation-filters="sRGB">
          <feColorMatrix type="matrix" values="
            0.07 0.15 0.04 0 0
            0.18 0.42 0.10 0 0.02
            0.42 0.92 0.24 0 0.08
            0    0    0    1 0" />
        </filter>
        <filter id="playerGemTint_2" color-interpolation-filters="sRGB">
          <feColorMatrix type="matrix" values="
            0.06 0.14 0.03 0 0
            0.38 0.86 0.22 0 0.05
            0.16 0.36 0.09 0 0.02
            0    0    0    1 0" />
        </filter>
        <filter id="playerGemTint_3" color-interpolation-filters="sRGB">
          <feColorMatrix type="matrix" values="
            0.30 0.66 0.16 0 0.05
            0.09 0.22 0.05 0 0
            0.42 0.94 0.24 0 0.08
            0    0    0    1 0" />
        </filter>
      </defs>
    </svg>
  `;

  const overlay = document.createElement('div');
  overlay.className = 'victory-loot-flight-overlay';
  const theme = getPlayerTheme(winnerIdx);
  const winnerPlayer = state.players[winnerIdx];
  overlay.innerHTML = `
    ${svgFiltersHtml}
    <div class="victory-loot-center-cluster ${theme.cls}">
      ${betGroupsHtml.length > 0 ? `
        <div class="victory-loot-panel bet-rewards-panel">
          <div class="victory-panel-label">🎭 Apuestas Acertadas</div>
          <div class="victory-loot-row victory-bet-gems-row">${betGroupsHtml.join('')}</div>
        </div>
      ` : ''}
      ${winnerTokensHtml.length > 0 ? `
        <div class="victory-loot-panel winner-rewards-panel ${theme.cls}">
          <div class="victory-panel-label">👑 Botín del Vencedor (${getPlayerBadgeHtml(winnerIdx)} ${winnerPlayer ? winnerPlayer.name : theme.label})</div>
          <div class="victory-loot-row victory-main-loot-row">${winnerTokensHtml.join('')}</div>
        </div>
      ` : ''}
    </div>
  `;
  document.body.appendChild(overlay);

  const stageEl = document.getElementById('combatStage');
  const clusterEl = overlay.querySelector('.victory-loot-center-cluster');
  if (stageEl && clusterEl) {
    const sRect = stageEl.getBoundingClientRect();
    if (sRect.width > 0) {
      clusterEl.style.left = `${sRect.left + sRect.width / 2}px`;
    }
  }

  let flightTriggered = false;
  let holdTimer = null;

  const onEarlyPointerDown = () => {
    launchFlightToTorso();
  };

  const onEarlyKeyDown = e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      launchFlightToTorso();
    }
  };

  function getPlayerTorsoCenter(pIdx) {
    const quadEl = document.getElementById(`playerQuadrant_${pIdx}`);
    const torsoEl = quadEl
      ? (quadEl.querySelector('.quadrant-torso-frame') || quadEl.querySelector('.quadrant-body') || quadEl)
      : null;
    if (!torsoEl) return null;
    const endRect = torsoEl.getBoundingClientRect();
    if (!endRect || (endRect.width === 0 && endRect.height === 0)) return null;
    return {
      torsoEl,
      x: endRect.left + endRect.width / 2,
      y: endRect.top + endRect.height / 2
    };
  }

  function launchFlightToTorso() {
    if (flightTriggered) return;
    flightTriggered = true;
    if (holdTimer) clearTimeout(holdTimer);
    window.removeEventListener('pointerdown', onEarlyPointerDown, true);
    window.removeEventListener('keydown', onEarlyKeyDown, true);

    if (!overlay.parentNode) return;
    const tokenEls = Array.from(overlay.querySelectorAll('.victory-loot-token'));
    if (tokenEls.length === 0) {
      overlay.remove();
      return;
    }

    if (clusterEl) {
      clusterEl.classList.add('is-dispersing');
    }

    const touchedTorsos = new Set();

    tokenEls.forEach((tokenEl, idx) => {
      const targetPlayerIdx = Number(tokenEl.dataset.targetPlayer ?? winnerIdx);
      const targetInfo = getPlayerTorsoCenter(targetPlayerIdx);
      if (!targetInfo) return;

      touchedTorsos.add(targetInfo.torsoEl);
      const r = tokenEl.getBoundingClientRect();
      const startX = r.left + r.width / 2;
      const startY = r.top + r.height / 2;
      const dx = targetInfo.x - startX;
      const dy = targetInfo.y - startY;
      const delayMs = idx * 80;

      tokenEl.style.transitionDelay = `${delayMs}ms`;
      tokenEl.classList.add('flying-to-torso');
      tokenEl.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(0.42)`;
      tokenEl.style.opacity = '0.2';

      setTimeout(() => {
        if (targetInfo.torsoEl && targetInfo.torsoEl.classList) {
          targetInfo.torsoEl.classList.remove('slot-landing-pulse');
          void targetInfo.torsoEl.offsetWidth;
          targetInfo.torsoEl.classList.add('slot-landing-pulse');
        }
      }, 580 + delayMs);
    });

    const totalDuration = 720 + tokenEls.length * 80;
    setTimeout(() => {
      touchedTorsos.forEach(tEl => {
        if (tEl && tEl.classList) {
          tEl.classList.remove('slot-landing-pulse');
        }
      });
      if (overlay.parentNode) overlay.remove();
    }, totalDuration);
  }

  // Mantener los iconos en el centro durante 4 segundos o hasta que se pulse el ratón o Enter
  holdTimer = setTimeout(launchFlightToTorso, 4000);
  setTimeout(() => {
    if (!flightTriggered) {
      window.addEventListener('pointerdown', onEarlyPointerDown, true);
      window.addEventListener('keydown', onEarlyKeyDown, true);
    }
  }, 60);
}

function advanceDuelToNextTurnOrAssault() {
  const prevAttacker = state.combat.attackerIndex;
  const prevDefender = state.combat.defenderIndex;

  if (state.combat.turnInAssault === 1) {
    // Ahora ataca/contraataca el otro jugador dentro del mismo Asalto
    state.combat.turnInAssault = 2;
    state.combat.attackerIndex = prevDefender;
    state.combat.defenderIndex = prevAttacker;
  } else {
    // Terminaron ambos ataques del asalto: si el combate es simultáneo (empate de iniciativa), comparar quién causó más daño
    if (state.combat.isSimultaneous) {
      const pA = state.players[state.combat.playerAIndex];
      const pB = state.players[state.combat.playerBIndex];
      const dmgA = state.combat.assaultNetDamage?.[pA.id] || 0;
      const dmgB = state.combat.assaultNetDamage?.[pB.id] || 0;
      if (dmgA > dmgB) {
        awardDuelVictory(pA, pB, dmgA, state.combat.assaultHpLoss?.[pB.id] || 0, true, dmgB);
        return;
      }
      if (dmgB > dmgA) {
        awardDuelVictory(pB, pA, dmgB, state.combat.assaultHpLoss?.[pA.id] || 0, true, dmgA);
        return;
      }
      if (dmgA > 0) {
        const tieMsg = `⚖️💥 <strong>¡Ataques simultáneos empatados en el Asalto ${state.combat.rollCount}!</strong> Tanto <strong>${pA.name}</strong> como <strong>${pB.name}</strong> causaron <strong>${dmgA}</strong> punto(s) de daño neto. ¡El duelo continúa al siguiente Asalto!`;
        state.combat.combatLogNotes.push(tieMsg);
        addLog(tieMsg);
      }
    }

    // Avanza al siguiente Asalto
    const nextStatsA = getDragonStats(state.players[state.combat.playerAIndex]);
    const nextStatsB = getDragonStats(state.players[state.combat.playerBIndex]);
    state.combat.isSimultaneous = nextStatsA.initiative === nextStatsB.initiative;
    state.combat.simultaneousAttackSnap = {
      [state.combat.playerAIndex]: { attackDicePool: [...nextStatsA.attackDicePool], clawExplodeCap: nextStatsA.clawExplodeCap },
      [state.combat.playerBIndex]: { attackDicePool: [...nextStatsB.attackDicePool], clawExplodeCap: nextStatsB.clawExplodeCap }
    };
    state.combat.combatLogNotes.push(`<span class="visual-token-divider" title="Fin del Asalto ${state.combat.rollCount}"></span>`);
    state.combat.rollCount = (state.combat.rollCount || 1) + 1;
    state.combat.turnInAssault = 1;
    state.combat.assaultNetDamage = {};
    state.combat.assaultHpLoss = {};
    state.combat.attackerIndex = state.combat.firstAttackerIndex;
    state.combat.defenderIndex = state.combat.firstAttackerIndex === state.combat.playerAIndex
      ? state.combat.playerBIndex
      : state.combat.playerAIndex;
  }

  // Si tras 5 asaltos (5 ataques por cada dragón) ninguno ha ganado, el combate queda en tablas
  if (state.combat.rollCount > 5) {
    state.combat.rollCount = 5;
    state.combat.winnerIndex = null;
    const pA = state.players[state.combat.playerAIndex];
    const pB = state.players[state.combat.playerBIndex];
    const staleMsg = `⚖️ <strong>¡Combate en Tablas!</strong> Tras 5 asaltos (5 ataques por parte de cada dragón) entre <strong>${pA.name}</strong> y <strong>${pB.name}</strong>, ninguno logró imponerse y nadie gana recompensa.`;
    state.combat.combatLogNotes.push(staleMsg);
    addLog(staleMsg);
    resolveCombatBets(null);
    finalizePlayerCombatSurvival();
    triggerQuadrantActionFx(pA.id, 'shield', '⚖️ ¡TABLAS!');
    triggerQuadrantActionFx(pB.id, 'shield', '⚖️ ¡TABLAS!');
    return;
  }

  state.combat.playerIndex = state.combat.attackerIndex;
  state.inspectedPlayerIndex = state.combat.attackerIndex;
  state.combat.incomingAttackHits = 0;
  state.combat.currentRoll = null;
  state.combat.selectedDiff = 'NORMAL';
  state.combat.step = 'CHOOSE_ATK_DIFF';
  renderAll();
  const nextAttacker = state.players[state.combat.attackerIndex];
  if (nextAttacker && nextAttacker.isAI) runAICombatStep();
}

function getAllUnstableCards(player) {
  const list = [];
  for (const slotName of Object.keys(player.slots)) {
    player.slots[slotName].forEach(c => {
      if (!c.locked) list.push(c);
    });
  }
  return list;
}

function toggleSacrificeCard(cardUid) {
  const arr = state.combat.markedSacrificeIds;
  const idx = arr.indexOf(cardUid);
  if (idx !== -1) {
    arr.splice(idx, 1);
  } else {
    if (arr.length < state.combat.pendingDamage) {
      arr.push(cardUid);
    }
  }
  renderAll();
}

function applyPendingDamageAndContinue() {
  const attacker = state.players[state.combat.attackerIndex];
  const defender = state.players[state.combat.defenderIndex];
  const finalHpLoss = Math.max(0, state.combat.pendingDamage);

  defender.hp = Math.max(0, defender.hp - finalHpLoss);

  state.combat.combatLogNotes.push(
    renderPlayerTokenOverlay(
      defender.id,
      `<span class="vb-row">❤️ -${finalHpLoss}</span>`,
      `${defender.name} pierde ${finalHpLoss} PV (Vida: ${defender.hp}/${defender.maxHp} PV)`
    )
  );

  // Verificar si el defensor cayó a 0 PV
  if (defender.hp <= 0) {
    defender.hp = 0;
    defender.eliminated = true;
    const deathMsg = `💀 <strong>${defender.name}</strong> cayó a 0 PV en la Ronda ${state.round} y queda <strong>ELIMINADO</strong> de la partida (conserva sus ${defender.pb} PB).`;
    addLog(deathMsg);
    triggerQuadrantActionFx(defender.id, 'ko', '💀 ¡ELIMINADO!');
  } else if (finalHpLoss > 0) {
    triggerQuadrantActionFx(defender.id, 'damage', `💥 -${finalHpLoss} ❤️ PV`);
  } else if (sacrificedIds.length > 0) {
    triggerQuadrantActionFx(defender.id, 'damage', `🔥 -${sacrificedIds.length} Pieza(s)`);
  }

  if (!state.combat.assaultHpLoss) state.combat.assaultHpLoss = {};
  state.combat.assaultHpLoss[defender.id] = finalHpLoss;

  if (state.combat.isSimultaneous) {
    if (state.combat.turnInAssault === 1) {
      const simNote = `⚡ <strong>Ataque simultáneo (1/2):</strong> <strong>${attacker.name}</strong> causó <strong>${state.combat.pendingDamage}</strong> de daño neto. Ahora se resuelve el ataque simultáneo de <strong>${defender.name}</strong>.`;
      addLog(simNote);
    }
    advanceDuelToNextTurnOrAssault();
    return;
  }

  awardDuelVictory(attacker, defender, state.combat.pendingDamage, finalHpLoss, false, 0);
}

function finalizePlayerCombatSurvival() {
  state.combat.step = 'SUMMARY';
  renderAll();
}

function getBestFailedDieToRerollForAI(rollObj) {
  if (!rollObj || !Array.isArray(rollObj.dice)) return null;
  const rankRel = { ADVANTAGE: 3, NEUTRAL: 2, DISADVANTAGE: 1 };
  const candidates = rollObj.dice.filter(d => {
    if (d.hits > 0) return false;
    const minVal = getDieSuccessThreshold(d.relation, rollObj.difficulty);
    return minVal <= 6;
  });
  if (candidates.length === 0) return null;
  candidates.sort((a, b) => (rankRel[b.relation] || 0) - (rankRel[a.relation] || 0));
  return candidates[0];
}

function evaluateNextAIGemReroll() {
  if (state.phase !== 'COMBAT' || !state.combat) return null;
  const step = state.combat.step;
  const attacker = state.players[state.combat.attackerIndex];
  const defender = state.players[state.combat.defenderIndex];
  const actor = state.players[state.combat.playerIndex];
  if (!actor || !actor.isAI || !state.combat.currentRoll) return null;

  if (step === 'ATK_ROLLED') {
    const defStats = getDragonStats(defender);
    const targetHitsToWin = defStats.skinBlock + Math.ceil(defStats.defenseDicePool.length * 0.75) + 1;
    const currentHits = getTotalRollHits(state.combat.currentRoll);
    const missingHits = targetHitsToWin - currentHits;
    const isAssaultOne = (state.combat.rollCount || 1) === 1;
    const maxRerollsAllowed = (isAssaultOne && attacker.gems >= 5) ? 2 : 1;
    const rerollsSoFar = state.combat.aiRerollsInCurrentStep || 0;

    if (
      rerollsSoFar < maxRerollsAllowed &&
      attacker.gems >= 2 &&
      missingHits > 0 &&
      ((currentHits === defStats.skinBlock && attacker.gems >= 3) || (missingHits === 1 && attacker.gems >= 3) || (isAssaultOne && missingHits === 1 && attacker.gems >= 2))
    ) {
      const bestMiss = getBestFailedDieToRerollForAI(state.combat.currentRoll);
      if (bestMiss) return bestMiss.id;
    }
  } else if (step === 'DEF_ROLLED') {
    const defStats = getDragonStats(defender);
    const rawHits = state.combat.incomingAttackHits || 0;
    const currentBlocks = getTotalRollHits(state.combat.currentRoll);
    const remDmg = Math.max(0, rawHits - defStats.skinBlock - currentBlocks);
    const isLethalHit = remDmg >= defender.hp;
    const leavesCriticalHp = (defender.hp - remDmg) <= 2;
    const isLastRound = state.round >= 5;

    // Como caer a 0 PV elimina en cualquier ronda, si el golpe es letal el Bot gasta todas las gemas que pueda (2 por relanzamiento) para intentar sobrevivir
    const affordableRerolls = Math.floor(defender.gems / 2);
    const maxRerollsAllowed = isLethalHit
      ? affordableRerolls
      : ((leavesCriticalHp || isLastRound) ? Math.min(2, affordableRerolls) : Math.min(1, Math.floor(Math.max(0, defender.gems - 1) / 2)));
    const rerollsSoFar = state.combat.aiRerollsInCurrentStep || 0;

    if (
      rerollsSoFar < maxRerollsAllowed &&
      remDmg > 0 &&
      defender.gems >= 2 &&
      (isLethalHit || leavesCriticalHp || remDmg === 1 || (remDmg <= 2 && defender.gems >= 4) || isLastRound)
    ) {
      const bestMiss = getBestFailedDieToRerollForAI(state.combat.currentRoll);
      if (bestMiss) return bestMiss.id;
    }
  }
  return null;
}

function runAICombatStep() {
  if (state.phase !== 'COMBAT' || !state.combat) return;
  const step = state.combat.step;
  const attacker = state.players[state.combat.attackerIndex];
  const defender = state.players[state.combat.defenderIndex];
  const actor = state.players[state.combat.playerIndex];
  if (!actor || !actor.isAI) return;

  if (step === 'CHOOSE_ATK_DIFF') {
    state.combat.selectedDiff = chooseAIAttackDifficulty(
      attacker,
      defender,
      state.combat.rollCount || 1
    );
  } else if (step === 'ATK_ROLLED' || step === 'DEF_ROLLED') {
    state.combat.aiRerollsInCurrentStep = 0;
    state.combat.aiPendingRerollDieId = evaluateNextAIGemReroll();
  } else if (step === 'CHOOSE_DEF_DIFF') {
    state.combat.selectedDiff = chooseAIDefenseDifficulty(
      defender,
      attacker,
      state.combat.incomingAttackHits
    );
  } else if (step === 'SACRIFICE') {
    const dmg = state.combat.pendingDamage;
    if (dmg >= defender.hp && defender.gems > 0 && defender.hp < defender.maxHp) {
      const maxPossibleHp = Math.min(defender.maxHp, defender.hp + defender.gems * 2);
      const unstables = getAllUnstableCards(defender);
      if (maxPossibleHp + unstables.length > dmg) {
        while (defender.hp <= dmg && defender.gems > 0 && defender.hp < defender.maxHp) {
          healCombatantWithGem(true, defender.id);
        }
      }
    }

    if (dmg >= defender.hp) {
      const needed = dmg - defender.hp + 1;
      const unstables = getAllUnstableCards(defender);
      if (unstables.length > needed) {
        state.combat.markedSacrificeIds = unstables.slice(0, needed).map(c => c.uid);
      }
    }
  }

  renderAll();
}

function shouldEndGameAtRoundEnd() {
  if (state.round >= 5) return true;

  const alivePlayers = state.players.filter(p => !p.eliminated);
  if (alivePlayers.length === 0) return true;

  if (alivePlayers.length === 1) {
    const deadPlayers = state.players.filter(p => p.eliminated);
    const maxDeadPb = deadPlayers.length > 0 ? Math.max(...deadPlayers.map(p => p.pb)) : -1;
    if (alivePlayers[0].pb > maxDeadPb) {
      return true;
    }
  }

  return false;
}

function finishRound() {
  recordStatsSnapshot(`Nv.${state.round}`);
  if (!shouldEndGameAtRoundEnd()) {
    startRound(state.round + 1);
  } else {
    evaluateEndOfGame();
  }
}

// ============================================================================
// FINAL DE LA PARTIDA Y DESEMPATE (COMBATE A MUERTE ENTRE DRAGONES)
// ============================================================================
function evaluateEndOfGame() {
  recordStatsSnapshot(`Nv.${state.round}`);
  const maxPb = Math.max(...state.players.map(p => p.pb));
  const tiedWinners = state.players.filter(p => p.pb === maxPb);

  if (tiedWinners.length === 1) {
    state.phase = 'GAMEOVER';
    state.winner = tiedWinners[0];
    state.tiebreakerLog = [];
    addLog(`👑 <strong>¡Fin de la partida!</strong> Ganador: <strong>${state.winner.name}</strong> con ${state.winner.pb} Puntos de Botín.`);
  } else {
    state.phase = 'GAMEOVER';
    state.tiebreakerLog = [];
    runPvPTiebreaker(tiedWinners);
  }
  renderAll();
}

function runPvPTiebreaker(tiedPlayers) {
  // Regla Sección 9: "En caso de empate de algún jugador, se combate a muerte entre los dragones de los jugadores empatados para determinar el ganador de la partida."
  state.tiebreakerLog.push(
    `⚔️🔥 <strong>¡EMPATE A ${tiedPlayers[0].pb} PB ENTRE ${tiedPlayers.map(p => p.name).join(' y ')}!</strong> Se inicia el <strong>Combate a Muerte entre Dragones</strong>.`
  );

  // Clonar luchadores con su vida actual
  const fighters = tiedPlayers.map(p => ({
    player: p,
    hp: p.hp,
    maxHp: p.maxHp,
    stats: getDragonStats(p)
  }));

  let boutRound = 1;
  while (fighters.filter(f => f.hp > 0).length > 1 && boutRound <= 30) {
    const alive = fighters.filter(f => f.hp > 0);
    // Ordenar por iniciativa (Alas) de mayor a menor
    alive.sort((a, b) => b.stats.initiative - a.stats.initiative || (Math.random() - 0.5));

    state.tiebreakerLog.push(`<strong>--- Asalto a Muerte ${boutRound} ---</strong>`);

    for (const attacker of alive) {
      if (attacker.hp <= 0) continue;
      const targets = fighters.filter(f => f.hp > 0 && f.player.id !== attacker.player.id);
      if (targets.length === 0) break;
      const defender = targets[0];

      // El Torso del dragón es neutro
      const atkRoll = buildDiceRoll(attacker.stats.attackDicePool, attacker.stats.clawExplodeCap, 'NORMAL', 'neutro');
      const atkHits = getTotalRollHits(atkRoll);

      const defRoll = buildDiceRoll(defender.stats.defenseDicePool, defender.stats.tailExplodeCap, 'NORMAL', 'neutro');
      const defBlocks = getTotalRollHits(defRoll) + defender.stats.skinBlock;

      const netDmg = Math.max(0, atkHits - defBlocks);
      // Para garantizar que un empate ultra-defensivo no sea infinito a partir del asalto 8 se suma fatiga
      const fatigue = boutRound > 8 ? (boutRound - 8) : 0;
      const totalDmg = netDmg + fatigue;
      defender.hp = Math.max(0, defender.hp - totalDmg);

      state.tiebreakerLog.push(
        `🐉 <strong>${attacker.player.name}</strong> (${atkHits} impactos) ataca a <strong>${defender.player.name}</strong> (bloquea ${defBlocks}) ➔ <strong>${totalDmg} daño</strong> (Vida de ${defender.player.name}: ${defender.hp} PV).`
      );
    }
    boutRound++;
  }

  const survivors = fighters.filter(f => f.hp > 0);
  const champion = survivors.length > 0
    ? survivors.sort((a, b) => b.hp - a.hp)[0].player
    : tiedPlayers[0];

  state.winner = champion;
  state.tiebreakerLog.push(`👑🏆 <strong>¡${champion.name} sobrevive al Combate a Muerte y gana la partida!</strong>`);
  addLog(`👑 <strong>¡${champion.name} gana el Combate a Muerte de desempate y se corona campeón!</strong>`);
}

// ============================================================================
// RENDERIZADO DE LA INTERFAZ (UI)
// ============================================================================
function renderSetupScreen() {
  const listEl = document.getElementById('playersSetupList');
  listEl.innerHTML = '';

  for (let i = 0; i < state.setupCount; i++) {
    const cfg = state.setupPlayers[i];
    const t = getPlayerTheme(i);
    const row = document.createElement('div');
    row.className = `player-setup-row ${t.cls} ${!cfg.isAI ? 'is-human-setup-row' : ''}`;
    row.style.borderLeft = '6px solid var(--p-color)';
    row.innerHTML = `
      <div class="player-setup-num">${getPlayerBadgeHtml(i)}</div>
      <input type="text" value="${cfg.name}" data-idx="${i}" class="setup-name-input" placeholder="Nombre del jugador" />
      <select data-idx="${i}" class="setup-type-select">
        <option value="human" ${!cfg.isAI ? 'selected' : ''}>👤 Humano</option>
        <option value="ai" ${cfg.isAI ? 'selected' : ''}>🧠 Bot</option>
      </select>
    `;
    listEl.appendChild(row);
  }

  listEl.querySelectorAll('.setup-name-input').forEach(inp => {
    inp.addEventListener('input', e => {
      const idx = Number(e.target.dataset.idx);
      state.setupPlayers[idx].name = e.target.value;
    });
  });

  listEl.querySelectorAll('.setup-type-select').forEach(sel => {
    sel.addEventListener('change', e => {
      const idx = Number(e.target.dataset.idx);
      const isAI = e.target.value === 'ai';
      state.setupPlayers[idx].isAI = isAI;
      if (isAI && state.setupPlayers[idx].name.startsWith('Jugador')) {
        state.setupPlayers[idx].name = DEFAULT_BOT_NAMES[idx] || `Bot Dragón ${idx + 1}`;
      } else if (!isAI && state.setupPlayers[idx].name.startsWith('Bot')) {
        state.setupPlayers[idx].name = `Jugador ${idx + 1}`;
      }
      renderSetupScreen();
    });
  });

  const deckSummaryEl = document.getElementById('setupDeckSummary');
  if (deckSummaryEl) {
    const k = state.setupCount + 2; // 4, 5 o 6
    const bulk = k * 5;             // 20, 25 o 30
    const totalDragonCards = bulk * 5; // 100, 125 o 150
    deckSummaryEl.innerHTML = `
      <h4>Mazo Físico para ${state.setupCount} Jugadores (${totalDragonCards} cartas de Dragón + 4 Torsos Elementales)</h4>
      <div style="color:var(--text-muted);line-height:1.5;">
        • <strong>Cabezas (${bulk}):</strong> ${k} de cada elemento (Fuego, Hielo, Rayo, Viento, Neutro)<br/>
        • <strong>Colas (${bulk}):</strong> ${k} de cada elemento (Fuego, Hielo, Rayo, Viento, Neutro)<br/>
        • <strong>Garras:</strong> ${bulk} cartas | <strong>Piel:</strong> ${bulk} cartas | <strong>Alas:</strong> ${bulk} cartas<br/>
        • <strong>Torsos Elementales (Fuego, Hielo, Rayo, Viento):</strong> 1 Torso inicial asignado a cada jugador (en el Mercado se puede cambiar pagando 4 Gemas)
      </div>
    `;
  }
}

function renderAll() {
  if (state.phase === 'SETUP') return;

  // Header
  const roundEl = document.getElementById('roundIndicator');
  if (state.round <= 5) {
    roundEl.innerHTML = `<span class="round-banner-label">RONDA</span><span class="round-banner-num">${state.round}<small>/5</small></span>`;
  } else {
    roundEl.innerHTML = `<span class="round-banner-label">SUPERVIVENCIA</span><span class="round-banner-num">${state.round}</span>`;
  }
  const phaseConfig = {
    GUARDIAN_REVEAL: { icon: '🔮', label: 'PREPARACIÓN' },
    DRAFT:           { icon: '🛒', label: 'FASE DE MERCADO' },
    COMBAT:          { icon: '⚔️', label: 'FASE DE DUELOS' },
    GAMEOVER:        { icon: '👑', label: 'FINAL DE PARTIDA' }
  };
  const pInfo = phaseConfig[state.phase] || { icon: '🐉', label: state.phase };
  const phaseEl = document.getElementById('phaseIndicator');
  phaseEl.dataset.phase = state.phase;
  phaseEl.innerHTML = `<span class="phase-banner-icon">${pInfo.icon}</span><span class="phase-banner-text">${pInfo.label}</span>`;

  renderChimeraPanel();
  renderScoreboard();
  renderInspectedDragon();

  // Mostrar vista central según la fase
  const guardianRevealView = document.getElementById('guardianRevealView');
  const draftView = document.getElementById('draftView');
  const combatView = document.getElementById('combatView');
  const gameoverView = document.getElementById('gameoverView');

  if (guardianRevealView) guardianRevealView.classList.toggle('hidden', state.phase !== 'GUARDIAN_REVEAL');
  draftView.classList.toggle('hidden', state.phase !== 'DRAFT');
  combatView.classList.toggle('hidden', state.phase !== 'COMBAT');
  gameoverView.classList.toggle('hidden', state.phase !== 'GAMEOVER');

  if (state.phase === 'DRAFT') {
    renderDraftView();
  } else if (state.phase === 'COMBAT') {
    renderCombatView();
  } else if (state.phase === 'GAMEOVER') {
    renderGameOverView();
  }

  autoSaveCurrentGame();
}

function renderChimeraPanel() {
  ensureAllPlayersHaveTorsos();
  const lvlBadge = document.getElementById('chimeraLevelBadge');
  if (lvlBadge) lvlBadge.textContent = state.round;

  const chimeraPanelEl = document.getElementById('chimeraPanel');
  if (chimeraPanelEl) {
    chimeraPanelEl.classList.toggle('hidden', state.phase !== 'COMBAT');
  }
  if (state.phase !== 'COMBAT') return;

  const container = document.getElementById('roundTorsosPanelContent');
  if (!container) return;

  if (!Array.isArray(state.roundMatchups) || state.roundMatchups.length === 0) {
    state.roundMatchups = buildRoundMatchups();
  }

  container.innerHTML = `
    <div class="round-loot-banner">
      <span><img src="botin.png" class="gem-icon" alt="Botín" /> <strong>Botín Ronda ${state.round}:</strong></span>
      <span>${getLevelRewardsSummaryHtml(state.round)}</span>
    </div>
  `;
}

function renderScoreboard() {
  renderPlayerQuadrants();
}

function renderInspectedDragon() {
  // Integrado directamente en los 4 cuadrantes de jugador (renderPlayerQuadrants)
}

function triggerQuadrantActionFx(playerIdx, fxType, labelText = '') {
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      const quadEl = document.getElementById(`playerQuadrant_${playerIdx}`);
      if (!quadEl) return;

      const fxCls = `quad-fx-${fxType}`;
      quadEl.classList.remove('quad-fx-damage', 'quad-fx-ko', 'quad-fx-victory', 'quad-fx-shield', 'quad-fx-heal', 'quad-fx-forge');
      // Forzar reflow para reiniciar la animación si se repite
      void quadEl.offsetWidth;
      quadEl.classList.add(fxCls);

      if (labelText) {
        const oldBadge = quadEl.querySelector('.quad-action-floating-badge');
        if (oldBadge) oldBadge.remove();

        const badge = document.createElement('div');
        badge.className = `quad-action-floating-badge fx-${fxType}`;
        badge.innerHTML = labelText;
        const bodyEl = quadEl.querySelector('.quadrant-body') || quadEl;
        bodyEl.appendChild(badge);

        setTimeout(() => {
          if (badge.parentNode) badge.remove();
        }, 2100);
      }

      setTimeout(() => {
        quadEl.classList.remove(fxCls);
      }, 1500);
    });
  });
}

let equippedCardHoverZoomEl = null;
let currentHoveredEquippedCard = null;

function hideEquippedCardHoverZoom() {
  currentHoveredEquippedCard = null;
  if (equippedCardHoverZoomEl && equippedCardHoverZoomEl.parentNode) {
    equippedCardHoverZoomEl.remove();
  }
  equippedCardHoverZoomEl = null;
}

function showEquippedCardHoverZoom(cardEl) {
  if (!cardEl || cardEl.classList.contains('afianzar-spin-placeholder')) {
    hideEquippedCardHoverZoom();
    return;
  }
  const imgEl = cardEl.querySelector('img');
  if (!imgEl || !imgEl.getAttribute('src')) return;

  const rect = cardEl.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;

  hideEquippedCardHoverZoom();
  currentHoveredEquippedCard = cardEl;

  const zoomSize = 156;
  const pad = 10;
  let left = rect.left + (rect.width - zoomSize) / 2;
  let top = rect.top + (rect.height - zoomSize) / 2;
  left = Math.max(pad, Math.min(window.innerWidth - zoomSize - pad, left));
  top = Math.max(pad, Math.min(window.innerHeight - zoomSize - pad, top));

  const isLocked = cardEl.classList.contains('locked');
  const isWornOut = cardEl.classList.contains('combat-worn-out');
  const wornBadgeEl = cardEl.querySelector('.worn-badge');

  const zoomEl = document.createElement('div');
  zoomEl.className = `equipped-card-hover-zoom ${isLocked ? 'locked' : ''} ${isWornOut ? 'combat-worn-out' : ''}`;
  zoomEl.style.left = `${left.toFixed(1)}px`;
  zoomEl.style.top = `${top.toFixed(1)}px`;
  zoomEl.style.width = `${zoomSize}px`;
  zoomEl.style.height = `${zoomSize}px`;
  zoomEl.innerHTML = `
    ${isLocked ? '<span class="locked-badge">★x3</span>' : ''}
    ${wornBadgeEl ? `<span class="worn-badge">${wornBadgeEl.textContent}</span>` : ''}
    <img src="${imgEl.getAttribute('src')}" alt="${imgEl.getAttribute('alt') || ''}" />
  `;

  document.body.appendChild(zoomEl);
  equippedCardHoverZoomEl = zoomEl;

  requestAnimationFrame(() => {
    if (equippedCardHoverZoomEl === zoomEl) {
      zoomEl.classList.add('visible');
    }
  });
}

function initEquippedCardHoverZoom() {
  document.addEventListener('mouseover', e => {
    const cardEl = e.target && e.target.closest ? e.target.closest('.equipped-card') : null;
    if (!cardEl) {
      if (currentHoveredEquippedCard) hideEquippedCardHoverZoom();
      return;
    }
    if (cardEl !== currentHoveredEquippedCard) {
      showEquippedCardHoverZoom(cardEl);
    }
  });

  document.addEventListener('mouseout', e => {
    if (!currentHoveredEquippedCard) return;
    const nextTarget = e.relatedTarget;
    if (!nextTarget || !currentHoveredEquippedCard.contains(nextTarget)) {
      const nextCard = nextTarget && nextTarget.closest ? nextTarget.closest('.equipped-card') : null;
      if (!nextCard) {
        hideEquippedCardHoverZoom();
      }
    }
  });

  document.addEventListener('mousedown', () => hideEquippedCardHoverZoom(), true);
  window.addEventListener('scroll', () => hideEquippedCardHoverZoom(), true);
  window.addEventListener('blur', () => hideEquippedCardHoverZoom());
}

// ============================================================================
// EFECTOS ELEMENTALES DE INICIO DE PARTIDA (FUEGO, RAYO, HIELO, VIENTO)
// ============================================================================
let activeElementIntroCleanups = [];

function clearActiveElementIntroFx() {
  activeElementIntroCleanups.forEach(fn => {
    try { fn(); } catch (_) {}
  });
  activeElementIntroCleanups = [];
  document.querySelectorAll('.element-intro-fx-canvas, .element-intro-dragon-head-wrap').forEach(el => el.remove());
  document.querySelectorAll('.player-quadrant.bot-intro-waiting').forEach(el => el.classList.remove('bot-intro-waiting'));
  document.querySelectorAll('.player-quadrant.intro-torso-badge-hidden').forEach(el => el.classList.remove('intro-torso-badge-hidden'));
  document.querySelectorAll('.quadrant-body.intro-torso-hidden').forEach(el => el.classList.remove('intro-torso-hidden'));
}

function buildLightningBoltPath(x1, y1, x2, y2, depth, displace) {
  if (depth <= 0) return [{ x: x1, y: y1 }, { x: x2, y: y2 }];
  const midX = (x1 + x2) * 0.5 + (Math.random() - 0.5) * displace;
  const midY = (y1 + y2) * 0.5 + (Math.random() - 0.5) * displace;
  const left = buildLightningBoltPath(x1, y1, midX, midY, depth - 1, displace * 0.55);
  const right = buildLightningBoltPath(midX, midY, x2, y2, depth - 1, displace * 0.55);
  return left.slice(0, -1).concat(right);
}

function createElementIntroState(elementKey, w, h) {
  const cx = w * 0.5;
  const cy = h * 0.52;

  if (elementKey === 'fuego') {
    // Columna vertical de foc (sense bolet/explosió ampla a la part superior)
    const columnPuffs = Array.from({ length: 48 }, (_, i) => {
      const frac = i / 47;
      const sideBias = (Math.random() - 0.5) * 2;
      return {
        frac,
        ox: sideBias * w * (0.04 + (1 - frac * 0.35) * 0.06),
        outVx: sideBias * (4 + Math.random() * 10),
        riseExtra: 18 + Math.random() * 52,
        baseRadius: 20 + (1 - frac * 0.35) * 16 + Math.random() * 12,
        heat: 0.55 + Math.random() * 0.45,
        delay: frac * 0.22 + Math.random() * 0.04,
        turbulence: Math.random() * Math.PI * 2
      };
    });
    const burst = Array.from({ length: 64 }, () => {
      // Abanico de abajo hacia arriba y del centro hacia el exterior (-PI .. 0)
      const ang = -Math.PI + 0.10 + Math.random() * (Math.PI - 0.20);
      return {
        ang,
        dist: 90 + Math.random() * Math.max(w, h) * 0.78,
        size: 1.8 + Math.random() * 3.4,
        speed: 0.95 + Math.random() * 0.75
      };
    });
    const embers = Array.from({ length: 34 }, () => ({
      angle: Math.random() * Math.PI * 2,
      radius: 26 + Math.random() * Math.min(w, h) * 0.36,
      startY: cy + h * (0.08 + Math.random() * 0.38),
      vy: -(90 + Math.random() * 140),
      size: 1.6 + Math.random() * 2.8,
      speed: 2.6 + Math.random() * 2.4,
      phase: Math.random() * Math.PI * 2
    }));
    return { columnPuffs, burst, embers };
  }

  if (elementKey === 'rayo') {
    const sparks = Array.from({ length: 34 }, () => {
      const ang = Math.random() * Math.PI * 2;
      return {
        ang,
        dist: 30 + Math.random() * Math.min(w, h) * 0.45,
        speed: 0.9 + Math.random() * 0.85,
        size: 1.6 + Math.random() * 2.4,
        phase: Math.random() * Math.PI * 2
      };
    });
    return { mainBolt: [], groundBolts: [], lastRegenMs: -999, sparks };
  }

  if (elementKey === 'hielo') {
    const shards = Array.from({ length: 16 }, (_, i) => {
      const baseAng = (i / 16) * Math.PI * 2 + (Math.random() - 0.5) * 0.16;
      return {
        ang: baseAng,
        maxLen: 55 + Math.random() * Math.min(w, h) * 0.34,
        width: 8 + Math.random() * 11,
        delay: Math.random() * 0.14,
        drift: (Math.random() - 0.5) * 0.22
      };
    });
    const glints = Array.from({ length: 46 }, () => {
      const ang = Math.random() * Math.PI * 2;
      return {
        ang,
        radius: 18 + Math.random() * Math.max(w, h) * 0.44,
        size: 3 + Math.random() * 5.5,
        phase: Math.random() * Math.PI * 2,
        twinkle: 6 + Math.random() * 10
      };
    });
    return { shards, glints };
  }

  // Viento (Tornado Embudo 3D)
  const rings = Array.from({ length: 20 }, (_, i) => ({
    frac: i / 19,
    phase: i * 0.55,
    speed: 7.5 + (1 - i / 19) * 5.5,
    span: 1.55 + Math.random() * 2.25,
    lw: 2.0 + (i / 19) * 3.2
  }));
  const debris = Array.from({ length: 44 }, () => ({
    frac: Math.random(),
    ang: Math.random() * Math.PI * 2,
    spd: 6 + Math.random() * 6,
    sz: 1.6 + Math.random() * 2.6
  }));
  return { rings, debris };
}

function drawFireIntroFrame(ctx, w, h, p, elapsedMs, fxState) {
  const cx = w * 0.5;
  const originY = h * 0.96;
  const build = Math.min(1, p / 0.10);
  const fade = p < 0.52 ? 1 : Math.max(0, 1 - (p - 0.52) / 0.48);
  const env = build * fade;
  if (env <= 0.005) return;

  const tSec = elapsedMs / 1000;
  // Expansión explosiva vertical muy rápida desde la base
  const blastRise = 1 - Math.pow(1 - Math.min(1, p / 0.26), 3);
  const detFlash = Math.exp(-Math.pow((p - 0.10) / 0.08, 2));

  // 1) Resplandor inicial de ignición en la base central
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const baseGlowR = Math.max(w, h) * (0.42 + 0.42 * blastRise);
  const baseGlow = ctx.createRadialGradient(cx, originY - blastRise * h * 0.25, 10, cx, originY - blastRise * h * 0.25, baseGlowR);
  baseGlow.addColorStop(0, `rgba(255, 253, 232, ${Math.min(1, 0.78 * env + detFlash * 0.45).toFixed(3)})`);
  baseGlow.addColorStop(0.32, `rgba(251, 146, 60, ${(0.54 * env + detFlash * 0.3).toFixed(3)})`);
  baseGlow.addColorStop(0.68, `rgba(220, 38, 38, ${(0.30 * env).toFixed(3)})`);
  baseGlow.addColorStop(1, 'rgba(127, 29, 29, 0)');
  ctx.fillStyle = baseGlow;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();

  // 2) Cuerpo volumétrico oscuro/carmesí de la columna vertical de fuego (sin corona/hongo superior)
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  fxState.columnPuffs.forEach(c => {
    const lp = Math.max(0, Math.min(1, (p - c.delay) / 0.68));
    if (lp <= 0) return;
    const grow = 1 - Math.pow(1 - Math.min(1, lp / 0.38), 2.5);
    const dissipate = lp < 0.54 ? 1 : Math.max(0, 1 - (lp - 0.54) / 0.46);
    const alpha = Math.min(1, grow) * dissipate * env;
    if (alpha <= 0.02) return;

    const riseY = originY - c.frac * h * 0.90 * blastRise - lp * c.riseExtra;
    const x = cx + c.ox + c.outVx * lp + Math.sin(tSec * 12 + c.turbulence) * 4;
    const r = Math.max(6, c.baseRadius * (0.58 + 0.55 * grow));

    const smokeGrad = ctx.createRadialGradient(x, riseY, r * 0.12, x, riseY, r);
    smokeGrad.addColorStop(0, `rgba(185, 38, 12, ${(0.56 * alpha).toFixed(3)})`);
    smokeGrad.addColorStop(0.6, `rgba(110, 20, 8, ${(0.40 * alpha).toFixed(3)})`);
    smokeGrad.addColorStop(1, 'rgba(35, 8, 4, 0)');
    ctx.fillStyle = smokeGrad;
    ctx.beginPath();
    ctx.arc(x, riseY, r, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();

  // 3) Columna vertical incandescente + onda expansiva + chispas + 3 lenguas en espiral
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // Onda expansiva semicircular desde la base que se vuelve transparente antes del radio máximo
  const exp = 1 - Math.pow(1 - Math.min(1, p / 0.46), 3);
  const ringAlpha = Math.max(0, 1 - exp / 0.86) * env;
  if (ringAlpha > 0.01) {
    const maxDomeR = Math.max(w * 0.58, h * 0.92);
    const ringR = maxDomeR * (0.06 + 0.94 * exp);
    ctx.strokeStyle = `rgba(251, 146, 60, ${(0.88 * ringAlpha).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.2, 14 * ringAlpha);
    ctx.beginPath();
    ctx.arc(cx, originY, ringR, Math.PI, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = `rgba(254, 249, 195, ${(0.98 * ringAlpha).toFixed(3)})`;
    ctx.lineWidth = Math.max(0.8, 3.6 * ringAlpha);
    ctx.beginPath();
    ctx.arc(cx, originY, ringR, Math.PI, Math.PI * 2);
    ctx.stroke();
  }

  // Núcleo ardiente subiendo recto en columna vertical (sin expandirse arriba)
  fxState.columnPuffs.forEach(c => {
    const lp = Math.max(0, Math.min(1, (p - c.delay) / 0.62));
    if (lp <= 0) return;
    const grow = 1 - Math.pow(1 - Math.min(1, lp / 0.34), 2.8);
    const cool = lp < 0.46 ? 1 : Math.max(0, 1 - (lp - 0.46) / 0.54);
    const alpha = Math.min(1, grow) * cool * env * c.heat;
    if (alpha <= 0.02) return;

    const riseY = originY - c.frac * h * 0.90 * blastRise - lp * c.riseExtra;
    const x = cx + c.ox + c.outVx * lp * 0.7;
    const r = Math.max(5, c.baseRadius * (0.50 + 0.48 * grow));

    const fireGrad = ctx.createRadialGradient(x, riseY, 0, x, riseY, r);
    fireGrad.addColorStop(0, `rgba(255, 253, 235, ${Math.min(1, 0.92 * alpha).toFixed(3)})`);
    fireGrad.addColorStop(0.34, `rgba(253, 224, 71, ${(0.82 * alpha).toFixed(3)})`);
    fireGrad.addColorStop(0.68, `rgba(249, 115, 22, ${(0.56 * alpha).toFixed(3)})`);
    fireGrad.addColorStop(1, 'rgba(185, 28, 28, 0)');
    ctx.fillStyle = fireGrad;
    ctx.beginPath();
    ctx.arc(x, riseY, r, 0, Math.PI * 2);
    ctx.fill();
  });

  // Columna de presión blanca-dorada recta en el eje central
  const coreBlastAlpha = env * Math.max(0, 1 - p / 0.48);
  if (coreBlastAlpha > 0.02) {
    const colTop = originY - h * 0.92 * blastRise;
    const colGrad = ctx.createLinearGradient(0, originY, 0, colTop);
    colGrad.addColorStop(0, `rgba(255, 254, 240, ${(0.95 * coreBlastAlpha).toFixed(3)})`);
    colGrad.addColorStop(0.5, `rgba(253, 224, 71, ${(0.72 * coreBlastAlpha).toFixed(3)})`);
    colGrad.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = colGrad;
    const colW = w * 0.16;
    ctx.beginPath();
    ctx.ellipse(cx, (originY + colTop) * 0.5, colW * 0.5, Math.max(8, (originY - colTop) * 0.52), 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Estallido de chispas incandescentes de abajo hacia arriba y hacia afuera
  ctx.lineCap = 'round';
  fxState.burst.forEach(b => {
    const bp = Math.min(1, p * b.speed * 1.45);
    const dist = b.dist * (1 - Math.pow(1 - bp, 2.2));
    const x = cx + Math.cos(b.ang) * dist * 1.12;
    const y = originY + Math.sin(b.ang) * dist;
    const x0 = cx + Math.cos(b.ang) * Math.max(0, dist - 22) * 1.12;
    const y0 = originY + Math.sin(b.ang) * Math.max(0, dist - 22);
    const sparkAlpha = env * Math.max(0, 1 - bp * 0.72);
    if (sparkAlpha <= 0.01) return;
    ctx.strokeStyle = `rgba(254, 240, 138, ${sparkAlpha.toFixed(3)})`;
    ctx.lineWidth = b.size * 0.85;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x, y);
    ctx.stroke();
  });

  // 4) Triple hélice de 3 lenguas continuas de fuego envolviendo la explosión desde la base (a 120°)
  const rBase = Math.min(w, h) * 0.41;
  const riseProgress = 1 - Math.pow(1 - Math.min(1, p / 0.30), 3);
  const tailLift = p < 0.50 ? 0 : Math.min(1, (p - 0.50) / 0.50);
  const strandCount = 3;
  const totalSteps = 34;

  const drawFlameRibbon = (pts, widths, fillStyle, tipExtend = 16) => {
    if (pts.length < 2) return;
    const leftPts = [];
    const rightPts = [];
    for (let i = 0; i < pts.length; i++) {
      const prev = pts[Math.max(0, i - 1)];
      const next = pts[Math.min(pts.length - 1, i + 1)];
      const dx = next.x - prev.x;
      const dy = next.y - prev.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const hw = widths[i];
      leftPts.push({ x: pts[i].x + nx * hw, y: pts[i].y + ny * hw });
      rightPts.push({ x: pts[i].x - nx * hw, y: pts[i].y - ny * hw });
    }

    ctx.beginPath();
    ctx.moveTo(leftPts[0].x, leftPts[0].y);
    for (let i = 1; i < leftPts.length; i++) {
      ctx.lineTo(leftPts[i].x, leftPts[i].y);
    }
    const head = pts[pts.length - 1];
    const beforeHead = pts[pts.length - 2];
    const hdx = head.x - beforeHead.x;
    const hdy = head.y - beforeHead.y;
    const hlen = Math.hypot(hdx, hdy) || 1;
    ctx.lineTo(head.x + (hdx / hlen) * tipExtend, head.y + (hdy / hlen) * tipExtend);

    for (let i = rightPts.length - 1; i >= 0; i--) {
      ctx.lineTo(rightPts[i].x, rightPts[i].y);
    }
    ctx.closePath();
    ctx.fillStyle = fillStyle;
    ctx.fill();
  };

  for (let strand = 0; strand < strandCount; strand++) {
    const offset = (strand / strandCount) * Math.PI * 2;
    const pts = [];
    const outerW = [];
    const midW = [];
    const coreW = [];

    for (let i = 0; i < totalSteps; i++) {
      const frac = i / (totalSteps - 1);
      if (frac > riseProgress || frac < tailLift) continue;

      const span = Math.max(0.05, riseProgress - tailLift);
      const localPos = (frac - tailLift) / span;
      const y = h * 0.99 - frac * h * 0.93;
      const ang = frac * 6.2 - tSec * 11.2 + offset;
      const smoothWave = Math.sin(tSec * 16 - frac * 10 + strand * 2.1) * (6 + frac * 8);
      const x = cx + Math.cos(ang) * (rBase * (1.02 - frac * 0.44)) + smoothWave;
      const depthScale = 0.85 + 0.25 * Math.sin(ang);

      const profile = Math.sin(Math.pow(localPos, 0.72) * Math.PI);
      const flicker = 0.86 + 0.24 * Math.sin(tSec * 24 - frac * 14 + strand);
      const baseThickness = (15 + (1 - frac) * 10) * depthScale * profile * flicker * env;

      pts.push({ x, y });
      outerW.push(baseThickness * 1.15);
      midW.push(baseThickness * 0.68);
      coreW.push(baseThickness * 0.30);
    }

    if (pts.length >= 2) {
      const ribbonGrad = ctx.createLinearGradient(0, h, 0, h * 0.05);
      ribbonGrad.addColorStop(0, `rgba(220, 38, 38, ${(0.72 * env).toFixed(3)})`);
      ribbonGrad.addColorStop(0.45, `rgba(249, 115, 22, ${(0.82 * env).toFixed(3)})`);
      ribbonGrad.addColorStop(1, `rgba(251, 146, 60, ${(0.65 * env).toFixed(3)})`);
      drawFlameRibbon(pts, outerW, ribbonGrad);
      drawFlameRibbon(pts, midW, `rgba(253, 224, 71, ${(0.86 * env).toFixed(3)})`);
      drawFlameRibbon(pts, coreW, `rgba(255, 253, 240, ${(0.96 * env).toFixed(3)})`);

      for (let j = 3; j < pts.length - 1; j += 4) {
        const pt = pts[j];
        const side = ((j + strand) % 2 === 0 ? 1 : -1);
        const lickLen = (14 + 10 * Math.sin(tSec * 22 + j + strand)) * env;
        const lickSpread = side * (10 + 7 * Math.cos(tSec * 19 + j));
        ctx.beginPath();
        ctx.moveTo(pt.x - side * 3, pt.y + 4);
        ctx.quadraticCurveTo(pt.x + lickSpread * 0.9, pt.y - lickLen * 0.45, pt.x + lickSpread * 0.65, pt.y - lickLen);
        ctx.quadraticCurveTo(pt.x + lickSpread * 0.2, pt.y - lickLen * 0.35, pt.x + side * 4, pt.y + 2);
        ctx.closePath();
        ctx.fillStyle = `rgba(251, 146, 60, ${(0.75 * env).toFixed(3)})`;
        ctx.fill();
      }
    }
  }

  // Brasas violentas orbitando y subiendo con estela
  fxState.embers.forEach(e => {
    const a = e.angle + tSec * e.speed * 2.4;
    const radJitter = e.radius * (1 + 0.25 * Math.sin(tSec * 18 + e.phase));
    const x = cx + Math.cos(a) * radJitter;
    const y = e.startY + e.vy * tSec * 2.15;
    if (y < -20) return;
    const prevA = a - 0.16;
    const px = cx + Math.cos(prevA) * radJitter;
    const py = y + 16;
    const alpha = env * (0.65 + 0.35 * Math.sin(tSec * 26 + e.phase));
    ctx.strokeStyle = `rgba(254, 240, 138, ${alpha.toFixed(3)})`;
    ctx.lineWidth = e.size * 0.95;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(x, y);
    ctx.stroke();
  });

  ctx.restore();
}

function drawLightningIntroFrame(ctx, w, h, p, elapsedMs, fxState) {
  const cx = w * 0.5;
  const impactY = h * 0.90;
  const build = Math.min(1, p / 0.16);
  const fade = p < 0.56 ? 1 : Math.max(0, 1 - (p - 0.56) / 0.44);
  const env = build * fade;
  if (env <= 0.005) return;

  const strikeP = Math.min(1, p / 0.2);
  const afterImpact = Math.max(0, (p - 0.16) / 0.84);

  // Regenerar columna orbital y arcos al suelo cada ~48ms
  if (elapsedMs - fxState.lastRegenMs >= 48) {
    fxState.lastRegenMs = elapsedMs;
    const endY = strikeP < 1 ? impactY * strikeP : impactY;
    fxState.mainBolt = buildLightningBoltPath(cx + (Math.random() - 0.5) * 26, 0, cx, endY, 4, 40);
    fxState.groundBolts = Array.from({ length: 6 }, (_, i) => {
      // Arcos expandiéndose en abanico por la base y hacia arriba desde el punto de impacto
      const a = -Math.PI + (i / 5) * Math.PI + (Math.random() - 0.5) * 0.35;
      const d = 54 + Math.random() * Math.min(w, h) * 0.46;
      const ty = Math.min(h - 6, impactY + Math.sin(a) * d * 0.52 + (Math.random() - 0.3) * 18);
      return buildLightningBoltPath(
        cx,
        impactY,
        cx + Math.cos(a) * d * 1.25,
        ty,
        3,
        24
      );
    });
  }

  const strokePath = pts => {
    if (!pts || pts.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.stroke();
  };

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // Destello breve al impactar el rayo
  const impactFlash = Math.exp(-Math.pow((p - 0.22) / 0.08, 2));
  if (impactFlash > 0.02) {
    ctx.fillStyle = `rgba(254, 249, 195, ${(impactFlash * 0.45).toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
  }

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Columna vertical principal cayendo desde arriba hasta la parte baja
  const colAlpha = env * (p < 0.5 ? 1 : Math.max(0, 1 - (p - 0.5) / 0.35));
  if (colAlpha > 0.01) {
    ctx.strokeStyle = `rgba(56, 189, 248, ${(0.55 * colAlpha).toFixed(3)})`;
    ctx.lineWidth = 18;
    strokePath(fxState.mainBolt);

    ctx.strokeStyle = `rgba(250, 204, 21, ${(0.78 * colAlpha).toFixed(3)})`;
    ctx.lineWidth = 8;
    strokePath(fxState.mainBolt);

    ctx.strokeStyle = `rgba(255, 255, 255, ${colAlpha.toFixed(3)})`;
    ctx.lineWidth = 3;
    strokePath(fxState.mainBolt);
  }

  // Onda de choque elíptica, esfera de plasma y arcos al suelo tras el impacto
  if (afterImpact > 0) {
    const shockEase = 1 - Math.pow(1 - Math.min(1, afterImpact * 1.4), 3);
    const rx = w * 0.48 * shockEase;
    const ry = h * 0.10 * shockEase;

    ctx.save();
    ctx.translate(cx, impactY);
    ctx.scale(1, Math.max(0.1, ry / Math.max(1, rx)));
    ctx.strokeStyle = `rgba(250, 204, 21, ${(0.85 * env * (1 - shockEase * 0.6)).toFixed(3)})`;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = `rgba(255, 255, 255, ${(0.8 * env * (1 - shockEase * 0.65)).toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    const plasmaGrad = ctx.createRadialGradient(cx, impactY - 4, 3, cx, impactY - 4, Math.min(w, h) * 0.42);
    plasmaGrad.addColorStop(0, `rgba(255, 255, 255, ${(0.92 * env).toFixed(3)})`);
    plasmaGrad.addColorStop(0.38, `rgba(250, 204, 21, ${(0.56 * env).toFixed(3)})`);
    plasmaGrad.addColorStop(0.75, `rgba(56, 189, 248, ${(0.25 * env).toFixed(3)})`);
    plasmaGrad.addColorStop(1, 'rgba(30, 58, 138, 0)');
    ctx.fillStyle = plasmaGrad;
    ctx.fillRect(0, 0, w, h);

    fxState.groundBolts.forEach(gb => {
      ctx.strokeStyle = `rgba(56, 189, 248, ${(0.62 * env).toFixed(3)})`;
      ctx.lineWidth = 5.5;
      strokePath(gb);

      ctx.strokeStyle = `rgba(255, 255, 240, ${(0.94 * env).toFixed(3)})`;
      ctx.lineWidth = 1.8;
      strokePath(gb);
    });

    // Chispas eléctricas saliendo desde el punto de impacto inferior
    fxState.sparks.forEach(s => {
      const prog = Math.min(1, afterImpact * s.speed * 1.35);
      const r = s.dist * Math.pow(prog, 0.72);
      const x = cx + Math.cos(s.ang) * r * 1.18;
      const y = impactY - Math.abs(Math.sin(s.ang)) * r * 0.85 + prog * 10;
      const a = env * (1 - prog * 0.6) * (0.6 + 0.4 * Math.sin(elapsedMs * 0.045 + s.phase));
      if (a <= 0.02) return;
      ctx.fillStyle = `rgba(254, 249, 195, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, s.size, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  ctx.restore();
}

function drawIceIntroFrame(ctx, w, h, p, elapsedMs, fxState) {
  const cx = w * 0.5;
  const cy = h * 0.5;
  const build = Math.min(1, p / 0.25);
  const fade = p < 0.55 ? 1 : Math.max(0, 1 - (p - 0.55) / 0.45);
  const env = build * fade;
  if (env <= 0.005) return;

  const easeOut = 1 - Math.pow(1 - Math.min(1, p / 0.52), 3);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // Neblina glacial en expansión
  const mistRadius = Math.max(w, h) * (0.28 + 0.42 * easeOut);
  const mistGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, mistRadius);
  mistGrad.addColorStop(0, `rgba(240, 249, 255, ${(0.82 * env).toFixed(3)})`);
  mistGrad.addColorStop(0.38, `rgba(125, 211, 252, ${(0.56 * env).toFixed(3)})`);
  mistGrad.addColorStop(0.74, `rgba(14, 165, 233, ${(0.28 * env).toFixed(3)})`);
  mistGrad.addColorStop(1, 'rgba(3, 105, 161, 0)');
  ctx.fillStyle = mistGrad;
  ctx.fillRect(0, 0, w, h);

  // Anillo de escarcha expandiéndose
  const ringR = Math.min(w, h) * (0.14 + 0.52 * easeOut);
  ctx.strokeStyle = `rgba(224, 242, 254, ${(0.62 * env * (1 - p * 0.5)).toFixed(3)})`;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
  ctx.stroke();

  // Puntas/cristales de hielo radiales
  fxState.shards.forEach(s => {
    const localP = Math.max(0, Math.min(1, (p - s.delay) / 0.42));
    if (localP <= 0) return;
    const grow = 1 - Math.pow(1 - localP, 3);
    const len = s.maxLen * grow;
    const spreadOut = p > 0.45 ? (p - 0.45) * 65 : 0;
    const ang = s.ang + s.drift * p;

    ctx.save();
    ctx.translate(cx + Math.cos(ang) * (10 + spreadOut), cy + Math.sin(ang) * (10 + spreadOut));
    ctx.rotate(ang);

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(len * 0.38, -s.width * 0.5);
    ctx.lineTo(len, 0);
    ctx.lineTo(len * 0.38, s.width * 0.5);
    ctx.closePath();

    const shardGrad = ctx.createLinearGradient(0, 0, len, 0);
    shardGrad.addColorStop(0, `rgba(240, 249, 255, ${(0.88 * env).toFixed(3)})`);
    shardGrad.addColorStop(0.55, `rgba(56, 189, 248, ${(0.68 * env).toFixed(3)})`);
    shardGrad.addColorStop(1, `rgba(224, 242, 254, ${(0.92 * env).toFixed(3)})`);
    ctx.fillStyle = shardGrad;
    ctx.fill();

    ctx.strokeStyle = `rgba(255, 255, 255, ${(0.85 * env).toFixed(3)})`;
    ctx.lineWidth = 1.25;
    ctx.stroke();

    // Arista interior brillante
    ctx.beginPath();
    ctx.moveTo(4, 0);
    ctx.lineTo(len * 0.9, 0);
    ctx.strokeStyle = `rgba(255, 255, 255, ${(0.65 * env).toFixed(3)})`;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  });

  // Destellos de escarcha en estrella de 4 puntas
  fxState.glints.forEach(g => {
    const dist = g.radius * (0.4 + 0.72 * easeOut);
    const x = cx + Math.cos(g.ang + p * 0.35) * dist * 1.15;
    const y = cy + Math.sin(g.ang + p * 0.35) * dist * 0.88;
    const tw = 0.45 + 0.55 * Math.sin(elapsedMs * 0.001 * g.twinkle + g.phase);
    const a = env * tw;
    if (a <= 0.03) return;
    const sz = g.size * (0.7 + 0.4 * tw);
    ctx.strokeStyle = `rgba(240, 249, 255, ${a.toFixed(3)})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x - sz, y);
    ctx.lineTo(x + sz, y);
    ctx.moveTo(x, y - sz);
    ctx.lineTo(x, y + sz);
    ctx.stroke();
  });

  ctx.restore();
}

function drawWindIntroFrame(ctx, w, h, p, elapsedMs, fxState) {
  const cx = w * 0.5;
  const cy = h * 0.52;
  const build = Math.min(1, p / 0.12);
  const fade = p < 0.56 ? 1 : Math.max(0, 1 - (p - 0.56) / 0.44);
  const env = build * fade;
  if (env <= 0.005) return;

  const tSec = elapsedMs / 1000;
  // Descenso violento desde arriba (frac = 1) hasta golpear la base (frac = 0)
  const dropProgress = 1 - Math.pow(1 - Math.min(1, p / 0.30), 3);
  const minFrac = 1 - dropProgress;
  const expandOut = p < 0.44 ? 1 : 1 + ((p - 0.44) / 0.56) * 1.45;
  const touchdownP = Math.max(0, (p - 0.26) / 0.74);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // Halo esmeralda tempestuoso descendiendo a toda velocidad
  const glowY = h * 0.08 + dropProgress * (cy - h * 0.08);
  const coreGrad = ctx.createRadialGradient(cx, glowY, 8, cx, glowY, Math.max(w, h) * (0.34 + 0.28 * dropProgress));
  coreGrad.addColorStop(0, `rgba(236, 253, 245, ${(0.68 * env).toFixed(3)})`);
  coreGrad.addColorStop(0.42, `rgba(52, 211, 153, ${(0.46 * env).toFixed(3)})`);
  coreGrad.addColorStop(1, 'rgba(6, 78, 59, 0)');
  ctx.fillStyle = coreGrad;
  ctx.fillRect(0, 0, w, h);

  // Onda de choque de viento al golpear el tornado la base
  if (touchdownP > 0) {
    const shockE = 1 - Math.pow(1 - Math.min(1, touchdownP * 1.5), 3);
    const sRx = w * 0.5 * shockE;
    const sRy = h * 0.12 * shockE;
    const sAlpha = env * (1 - shockE * 0.65);
    if (sAlpha > 0.02) {
      ctx.save();
      ctx.translate(cx, h * 0.90);
      ctx.scale(1, Math.max(0.12, sRy / Math.max(1, sRx)));
      ctx.strokeStyle = `rgba(74, 222, 128, ${(0.78 * sAlpha).toFixed(3)})`;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(0, 0, sRx, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = `rgba(240, 253, 244, ${(0.9 * sAlpha).toFixed(3)})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, sRx, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Anillos elípticos del embudo 3D girando con furia y sacudiéndose lateralmente
  ctx.lineCap = 'round';
  fxState.rings.forEach(r => {
    if (r.frac < minFrac) return;
    const tipFade = dropProgress < 0.99 ? Math.min(1, (r.frac - minFrac) / 0.14) : 1;
    const ringAlpha = env * (0.4 + 0.6 * tipFade);
    const y = h * 0.93 - r.frac * h * 0.87;
    // Latigazo violento multi-frecuencia del embudo
    const swayX =
      Math.sin(tSec * 15.5 + r.phase) * (16 + r.frac * 32) +
      Math.cos(tSec * 23.0 + r.phase * 1.7) * (7 + (1 - r.frac) * 10);
    const taperScale = dropProgress < 0.99 ? (0.42 + 0.58 * tipFade) : 1;
    const rx = (18 + Math.pow(r.frac, 1.32) * w * 0.38) * taperScale * expandOut;
    const ry = rx * 0.27;
    const a0 = tSec * r.speed * 2.05 + r.phase;
    const a1 = a0 + r.span * 1.18;

    ctx.save();
    ctx.translate(cx + swayX, y);
    ctx.scale(1, Math.max(0.18, ry / Math.max(1, rx)));

    ctx.strokeStyle = `rgba(34, 197, 94, ${(0.52 * ringAlpha).toFixed(3)})`;
    ctx.lineWidth = r.lw * 3.2;
    ctx.beginPath();
    ctx.arc(0, 0, rx, a0, a1);
    ctx.stroke();

    ctx.strokeStyle = `rgba(236, 253, 245, ${(0.96 * ringAlpha).toFixed(3)})`;
    ctx.lineWidth = r.lw * 1.15;
    ctx.beginPath();
    ctx.arc(0, 0, rx, a0, a1);
    ctx.stroke();
    ctx.restore();
  });

  // Estelas de viento y escombros girando a gran velocidad dentro del ciclón
  fxState.debris.forEach(d => {
    const f = ((d.frac - tSec * 1.15) % 1 + 1) % 1;
    if (f < minFrac) return;
    const y = h * 0.93 - f * h * 0.87;
    const rx = (20 + Math.pow(f, 1.3) * w * 0.40) * expandOut;
    const ang = d.ang + tSec * d.spd * 2.2;
    const sway = Math.sin(tSec * 15.5 + f * 10) * (14 + f * 26);
    const x1 = cx + sway + Math.cos(ang) * rx;
    const y1 = y + Math.sin(ang) * rx * 0.24;
    const x0 = cx + sway + Math.cos(ang - 0.34) * rx;
    const y0 = y + Math.sin(ang - 0.34) * rx * 0.24;
    ctx.strokeStyle = `rgba(220, 252, 231, ${(0.9 * env).toFixed(3)})`;
    ctx.lineWidth = d.sz;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  });

  ctx.restore();
}

function launchElementTorsoIntroFx(quadEl, elementKey, delayMs, isBotWaiting) {
  if (!quadEl) return;
  const bodyEl = quadEl.querySelector('.quadrant-body');
  if (!bodyEl) return;

  let cancelled = false;
  let rafId = null;
  let startTimer = null;
  let revealTimer = null;
  let canvas = null;
  let dragonHeadEl = null;

  const cleanup = () => {
    cancelled = true;
    if (startTimer) clearTimeout(startTimer);
    if (revealTimer) clearTimeout(revealTimer);
    if (rafId) cancelAnimationFrame(rafId);
    if (canvas && canvas.parentNode) canvas.remove();
    if (dragonHeadEl && dragonHeadEl.parentNode) dragonHeadEl.remove();
    quadEl.classList.remove('bot-intro-waiting', 'intro-torso-badge-hidden');
    bodyEl.classList.remove('intro-torso-hidden');
  };
  activeElementIntroCleanups.push(cleanup);

  const runEffect = () => {
    if (cancelled || !quadEl.isConnected || !bodyEl.isConnected) return;

    if (isBotWaiting) {
      quadEl.classList.remove('bot-intro-waiting');
    }

    const w = bodyEl.offsetWidth || 444;
    const h = bodyEl.offsetHeight || 326;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Cabeza de dragón rugiendo (3/4 PNG transparente) por delante del efecto elemental
    const filterKey = ['fuego', 'hielo', 'rayo', 'viento'].includes(elementKey) ? elementKey : 'fuego';
    const glowByElement = {
      fuego: 'rgba(249, 115, 22, 0.95)',
      hielo: 'rgba(56, 189, 248, 0.95)',
      rayo: 'rgba(250, 204, 21, 0.95)',
      viento: 'rgba(34, 197, 94, 0.95)'
    };
    const isRightColumn = quadEl.id === 'playerQuadrant_1' || quadEl.id === 'playerQuadrant_2';
    dragonHeadEl = document.createElement('div');
    dragonHeadEl.className = 'element-intro-dragon-head-wrap';
    dragonHeadEl.style.top = `${bodyEl.offsetTop}px`;
    dragonHeadEl.style.width = `${w}px`;
    dragonHeadEl.style.height = `${h}px`;
    dragonHeadEl.style.setProperty('--dh-flip', isRightColumn ? '-1' : '1');
    dragonHeadEl.style.setProperty('--dh-glow', glowByElement[filterKey]);
    dragonHeadEl.innerHTML = `<img src="intro_dragon_${filterKey}.png" alt="" class="element-intro-dragon-head-img" />`;
    quadEl.appendChild(dragonHeadEl);

    canvas = document.createElement('canvas');
    canvas.className = 'element-intro-fx-canvas';
    canvas.style.top = `${bodyEl.offsetTop}px`;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    quadEl.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      cleanup();
      return;
    }

    const fxState = createElementIntroState(elementKey, w, h);
    const durationMs = 1280;
    const revealAtMs = 500;
    const startTs = performance.now();

    revealTimer = setTimeout(() => {
      if (cancelled) return;
      bodyEl.classList.remove('intro-torso-hidden');
      quadEl.classList.remove('intro-torso-badge-hidden');
    }, revealAtMs);

    const tick = now => {
      if (cancelled) return;
      const elapsed = now - startTs;
      const p = Math.min(1, elapsed / durationMs);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      if (elementKey === 'fuego') {
        drawFireIntroFrame(ctx, w, h, p, elapsed, fxState);
      } else if (elementKey === 'rayo') {
        drawLightningIntroFrame(ctx, w, h, p, elapsed, fxState);
      } else if (elementKey === 'hielo') {
        drawIceIntroFrame(ctx, w, h, p, elapsed, fxState);
      } else {
        drawWindIntroFrame(ctx, w, h, p, elapsed, fxState);
      }

      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        if (canvas && canvas.parentNode) canvas.remove();
        if (dragonHeadEl && dragonHeadEl.parentNode) dragonHeadEl.remove();
        bodyEl.classList.remove('intro-torso-hidden');
        quadEl.classList.remove('bot-intro-waiting', 'intro-torso-badge-hidden');
      }
    };

    rafId = requestAnimationFrame(tick);
  };

  if (delayMs > 0) {
    startTimer = setTimeout(runEffect, delayMs);
  } else {
    requestAnimationFrame(runEffect);
  }
}

function renderPlayerQuadrants() {
  hideEquippedCardHoverZoom();
  clearActiveElementIntroFx();
  ensureAllPlayersHaveTorsos();

  const activePlayerIdx = state.phase === 'DRAFT'
    ? getCurrentDraftPlayerIndex()
    : (state.phase === 'COMBAT' ? state.combat.playerIndex : -1);

  const isCombat = state.phase === 'COMBAT';
  const duelAIdx = isCombat ? (state.combat.playerAIndex ?? state.combat.attackerIndex) : -1;
  const duelBIdx = isCombat ? (state.combat.playerBIndex ?? state.combat.defenderIndex) : -1;
  const showActiveDuelRoles = isCombat && state.combat.step !== 'BETTING' && state.combat.step !== 'BETS_CLOSED' && state.combat.step !== 'SUMMARY';
  const atkIdx = isCombat ? state.combat.attackerIndex : -1;
  const defIdx = isCombat ? state.combat.defenderIndex : -1;

  const refPlayerIdx = state.phase === 'DRAFT' ? activePlayerIdx : state.inspectedPlayerIndex;
  const rivalIds = new Set(getPlayerOpponentsForRound(refPlayerIdx));

  const bottomRow = document.getElementById('bottomQuadrantsRow');
  if (bottomRow) {
    bottomRow.classList.toggle('hidden', state.players.length <= 2);
  }

  const animateBotIntro = Boolean(state.pendingBotQuadrantsIntroAnim);
  state.pendingBotQuadrantsIntroAnim = false;
  const hasHumanPlayer = state.players.some(p => p && !p.isAI);
  const pendingIntroLaunches = [];
  let botIntroOrder = 0;

  for (let qIdx = 0; qIdx < 4; qIdx++) {
    const quadEl = document.getElementById(`playerQuadrant_${qIdx}`);
    if (!quadEl) continue;

    const player = state.players[qIdx];
    if (!player) {
      quadEl.classList.add('hidden');
      quadEl.innerHTML = '';
      continue;
    }
    quadEl.classList.remove('hidden');

    const stats = getDragonStats(player);
    const t = getPlayerTheme(qIdx);
    const activeTorsoKey = getPlayerTorsoElement(player, state.round);
    const activeTorsoInfo = ELEMENTS[activeTorsoKey] || ELEMENTS.fuego;
    const isRival = state.phase === 'DRAFT' && rivalIds.has(qIdx) && !player.eliminated;

    quadEl.className = `panel player-quadrant ${t.cls}`;
    applyPlayerTheme(quadEl, qIdx);

    if (animateBotIntro) {
      const isBot = Boolean(player.isAI);
      const delayMs = isBot
        ? (hasHumanPlayer ? 820 : 0) + botIntroOrder * 550
        : 0;
      const isBotWaiting = isBot && delayMs > 0;
      if (isBot) botIntroOrder++;
      quadEl.classList.add('intro-torso-badge-hidden');
      if (isBotWaiting) {
        quadEl.classList.add('bot-intro-waiting');
      }
      pendingIntroLaunches.push({
        quadEl,
        elementKey: activeTorsoKey,
        delayMs,
        isBotWaiting
      });
    }

    const isInActiveCombatDuel = isCombat && (qIdx === duelAIdx || qIdx === duelBIdx);
    if (!state.peekedCombatQuadrants) state.peekedCombatQuadrants = {};
    const isPeekedInCombat = isCombat && !isInActiveCombatDuel && !!state.peekedCombatQuadrants[qIdx];

    if (qIdx === activePlayerIdx && !player.eliminated && (!isCombat || isInActiveCombatDuel)) {
      quadEl.classList.add('active-turn-quadrant');
    }
    if (isCombat && !isInActiveCombatDuel) {
      quadEl.classList.add('clickable-combat-quadrant');
      if (!isPeekedInCombat) {
        quadEl.classList.add('inactive-combat-quadrant');
      }
      quadEl.title = isPeekedInCombat
        ? 'Clic para volver a atenuar esta ficha'
        : 'Clic para iluminar y ver la ficha de este dragón';
      quadEl.onclick = () => {
        state.peekedCombatQuadrants[qIdx] = !state.peekedCombatQuadrants[qIdx];
        renderPlayerQuadrants();
      };
    } else {
      quadEl.title = '';
      quadEl.onclick = null;
    }
    const isDuelWinnerSummary = isCombat && state.combat.step === 'SUMMARY' && state.combat.winnerIndex === qIdx;
    if (showActiveDuelRoles && qIdx === atkIdx) {
      quadEl.classList.add('duel-attacker-quadrant');
    } else if (showActiveDuelRoles && qIdx === defIdx) {
      quadEl.classList.add('duel-defender-quadrant');
    } else if (isDuelWinnerSummary) {
      quadEl.classList.add('duel-winner-quadrant');
    }
    if (player.eliminated) {
      quadEl.classList.add('eliminated-quadrant');
    }

    let statusPillHtml = '';
    if (player.eliminated) {
      statusPillHtml = `<span style="color:var(--danger);font-size:0.65rem;font-weight:800;">💀 ELIMINADO</span>`;
    } else if (isDuelWinnerSummary) {
      statusPillHtml = `<span class="combat-role-pill winner">🏆 VENCEDOR</span>`;
    } else if (showActiveDuelRoles && qIdx === atkIdx) {
      statusPillHtml = `<span class="combat-role-pill attacker">⚔️ ATACANTE</span>`;
    } else if (showActiveDuelRoles && qIdx === defIdx) {
      statusPillHtml = `<span class="combat-role-pill defender">🛡️ DEFENSOR</span>`;
    }

    const hpPercent = Math.max(0, Math.min(100, (player.hp / player.maxHp) * 100));

    const headDiceCount = player.slots.cabeza.reduce((a, c) => a + getCardEffectMultiplier(c), 0);
    const tailDiceCount = player.slots.cola.reduce((a, c) => a + getCardActiveCombatMultiplier(player, c), 0);
    const clawDiceCount = player.slots.garras.reduce((a, c) => a + getCardEffectMultiplier(c), 0);

    const canRedeemWildcard = !player.isAI && player.wildcards >= 3 && state.phase !== 'COMBAT' && state.phase !== 'GAMEOVER';
    const canChangeTorso = !player.isAI && state.phase === 'DRAFT' && player.gems >= 4 && !player.eliminated;
    if (!state.openArsenalQuadrants) state.openArsenalQuadrants = {};
    const isArsenalOpen = !!state.openArsenalQuadrants[qIdx];

    // Si este jugador es espectador en combate y ha realizado una apuesta, construir la tarjeta superpuesta de su apuesta (se oculta al hacer clic para inspeccionar su dragón)
    let spectatorBetOverlayHtml = '';
    if (isCombat && !isInActiveCombatDuel && !isPeekedInCombat && state.combat?.hiddenBets) {
      const rawChoice = state.combat.hiddenBets[qIdx];
      if (rawChoice !== undefined) {
        const areBetsRevealed = state.combat.step !== 'BETTING';
        if (areBetsRevealed) {
          const norm = normalizeBetObject(rawChoice, duelAIdx >= 0 ? duelAIdx : 0);
          const wPlayer = state.players[norm.winnerIdx];
          const wTheme = getPlayerTheme(norm.winnerIdx);
          const bInfo = BET_OPTIONS[norm.bucket] || BET_OPTIONS.ONE;
          const voteImgSrc = getBetVoteImage(norm.winnerIdx, norm.bucket);
          spectatorBetOverlayHtml = `
            <div class="quadrant-bet-overlay ${wTheme.cls}" title="Clic para ocultar la apuesta y ver la ficha del dragón de ${player.name}">
              <div class="quadrant-bet-card ${wTheme.cls}">
                <div class="quadrant-bet-card-title">🎭 Apuesta de ${player.name}</div>
                <img src="${voteImgSrc}" class="quadrant-bet-card-img" alt="${bInfo.label}" />
                <div class="quadrant-bet-card-choice">
                  Gana ${getPlayerBadgeHtml(norm.winnerIdx)} <strong>${wPlayer ? wPlayer.name : wTheme.label}</strong>
                </div>
                <div class="quadrant-bet-card-bucket">${bInfo.label}</div>
                <div class="quadrant-bet-card-hint">🔍 Clic para ver ficha del dragón</div>
              </div>
            </div>
          `;
        } else {
          spectatorBetOverlayHtml = `
            <div class="quadrant-bet-overlay ${t.cls}" title="Clic para ocultar la apuesta y ver la ficha del dragón de ${player.name}">
              <div class="quadrant-bet-card hidden-bet">
                <div class="quadrant-bet-card-title">🎭 Apuesta de ${player.name}</div>
                <div class="quadrant-bet-secret-icon">🂠</div>
                <div class="quadrant-bet-card-choice"><strong>Apuesta Secreta Realizada</strong></div>
                <div class="quadrant-bet-card-bucket">Se revelará al cerrar apuestas</div>
                <div class="quadrant-bet-card-hint">🔍 Clic para ver ficha del dragón</div>
              </div>
            </div>
          `;
        }
      }
    }

    quadEl.innerHTML = `
      <div class="quadrant-header">
        <div class="quadrant-header-left">
          <div class="quadrant-title-group">
            <h3>
              ${getPlayerBadgeHtml(qIdx)}
              <span>${player.isAI ? '🧠' : '👤'}</span>
              <span>${player.name}</span>
            </h3>
            ${statusPillHtml}
            <span class="badge-pill btn-quad-torso ${canChangeTorso ? 'clickable-wild-pill' : ''}" role="${canChangeTorso ? 'button' : 'status'}" title="${canChangeTorso ? '¡Clic para pagar 4 Gemas y cambiar tu Torso elemental!' : `Torso de ${activeTorsoInfo.name} (en el Mercado puedes cambiarlo por 4 Gemas)`}">${activeTorsoInfo.icon} ${activeTorsoInfo.name}${canChangeTorso ? ' 🔄' : ''}</span>
          </div>
          <div class="quadrant-badges-group">
            <div class="quadrant-badges-left-rows">
              <div class="quadrant-badges-row">
                <span class="badge-pill pb" title="Puntos de Botín">
                  <img src="botin.png" class="quad-res-bg-icon" alt="Botín" />
                  <span class="quad-res-val-circle">${player.pb}</span>
                </span>
                <span class="badge-pill gem" title="Gemas disponibles">
                  <img src="gema.png" class="quad-res-bg-icon" alt="Gema" />
                  <span class="quad-res-val-circle">${player.gems}</span>
                </span>
              </div>
            </div>
            <span class="badge-pill quad-stats-tall-pill" title="Iniciativa (Alas)">
              <span class="quad-tall-icon">${DRAGON_WINGS_SVG}</span>
              <span class="quad-tall-val"><strong>${stats.initiative}</strong></span>
            </span>
            <span class="badge-pill quad-stats-tall-pill" title="Dados de Ataque (Explosiones de Garras)">
              <span class="quad-tall-icon">⚔️</span>
              <span class="quad-tall-val"><strong>${stats.attackDicePool.length}d</strong> (💥${stats.clawExplodeCap})</span>
            </span>
            <span class="badge-pill quad-stats-tall-pill" title="Bloqueo fijo de Piel + Dados de Cola">
              <span class="quad-tall-icon">🛡️</span>
              <span class="quad-tall-val"><strong>${stats.skinBlock} + ${stats.defenseDicePool.length}d</strong></span>
            </span>
          </div>
        </div>
      </div>

      <div class="quadrant-body cross-anatomy-body torso-${activeTorsoInfo.id}${animateBotIntro ? ' intro-torso-hidden' : ''}" style="background-image: url('${activeTorsoInfo.chimeraImg}');">
        <!-- ARSENAL DESPLEGABLE EN ZONA SUPERIOR DERECHA -->
        <div class="quadrant-arsenal-box ${isArsenalOpen ? 'open' : 'collapsed'}" id="quadArsenalBox_${qIdx}">
          <button type="button" class="quadrant-arsenal-toggle" id="btnToggleArsenal_${qIdx}" title="Clic para desplegar u ocultar el Arsenal (${player.arsenal.length} cartas)">
            <span>🏛️ Arsenal (${player.arsenal.length})</span>
            <span class="arsenal-caret">${isArsenalOpen ? '▲' : '▼'}</span>
          </button>
          <div class="arsenal-dropdown-body ${isArsenalOpen ? '' : 'hidden'}">
            <div class="arsenal-cards" id="quadArsenal_${qIdx}"></div>
          </div>
        </div>

        <!-- BLOQUE SUPERIOR EN ARCO: CABEZA (IZQ.) — [ALAS ARRIBA + TORSO CENTRO] — COLA (DER.) -->
        <div class="quadrant-cross-middle">
          <!-- IZQUIERDA: CABEZA (0/3) -->
          <div class="quadrant-slot-box slot-cabeza-cross" title="🐲 Cabeza (${player.slots.cabeza.length}/${SLOT_LIMITS.cabeza})">
            <div class="slot-stat-hint">+${headDiceCount}d Ataque</div>
            <div class="slot-cards" id="quadSlot_${qIdx}_cabeza"></div>
          </div>

          <!-- COLUMNA CENTRAL: ALAS ARRIBA + VENTANA DEL TORSO DEBAJO -->
          <div class="quadrant-cross-center-col">
            <div class="quadrant-slot-box slot-alas-cross" title="☄️ Alas (${player.slots.alas.length}/${SLOT_LIMITS.alas})">
              <div class="slot-stat-hint">Iniciativa: ${stats.initiative}</div>
              <div class="slot-cards" id="quadSlot_${qIdx}_alas"></div>
            </div>

            <div class="quadrant-torso-frame" title="Torso Activo (Ronda ${Math.min(5, state.round)}): ${activeTorsoInfo.icon} ${activeTorsoInfo.name}">
              ${isDuelWinnerSummary ? `<div class="torso-winner-ribbon">🏆 ¡VICTORIA!</div>` : ''}
              <div class="torso-hp-overlay">
                <div class="hp-bar-outer">
                  <div class="hp-bar-inner" style="width: ${hpPercent}%;"></div>
                </div>
                <div class="hp-text">❤️ ${player.hp} / ${player.maxHp} PV</div>
              </div>
            </div>
          </div>

          <!-- DERECHA: COLA (0/3) -->
          <div class="quadrant-slot-box slot-cola-cross" title="🦎 Cola (${player.slots.cola.length}/${SLOT_LIMITS.cola})">
            <div class="slot-stat-hint">+${tailDiceCount}d Def. | 💥${stats.tailExplodeCap}</div>
            <div class="slot-cards" id="quadSlot_${qIdx}_cola"></div>
          </div>
        </div>

        <!-- ABAJO: GARRAS (IZQ.) Y PIEL (DER.) OCUPANDO TODO EL ANCHO -->
        <div class="quadrant-cross-bottom">
          <div class="quadrant-slot-box slot-garras-cross" title="🐾 Garras (${player.slots.garras.length}/${SLOT_LIMITS.garras})">
            <div class="slot-stat-hint">+${clawDiceCount}d Atq | 💥${stats.clawExplodeCap}</div>
            <div class="slot-cards" id="quadSlot_${qIdx}_garras"></div>
          </div>

          <div class="quadrant-slot-box slot-piel-cross" title="🛡️ Piel (${player.slots.piel.length}/${SLOT_LIMITS.piel})">
            <div class="slot-stat-hint">Bloqueo fijo: ${stats.skinBlock}</div>
            <div class="slot-cards" id="quadSlot_${qIdx}_piel"></div>
          </div>
        </div>
      </div>
      ${spectatorBetOverlayHtml}
    `;

    const wildBtn = quadEl.querySelector('.btn-quad-wildcard');
    if (wildBtn && canRedeemWildcard) {
      wildBtn.onclick = e => {
        e.stopPropagation();
        openWildcardModal(qIdx);
      };
    }

    const torsoBtn = quadEl.querySelector('.btn-quad-torso');
    if (torsoBtn && canChangeTorso) {
      torsoBtn.onclick = e => {
        e.stopPropagation();
        openChangeTorsoModal(qIdx);
      };
    }

    const arsenalToggleBtn = quadEl.querySelector(`#btnToggleArsenal_${qIdx}`);
    if (arsenalToggleBtn) {
      arsenalToggleBtn.onclick = e => {
        e.stopPropagation();
        state.openArsenalQuadrants[qIdx] = !state.openArsenalQuadrants[qIdx];
        renderPlayerQuadrants();
      };
    }

    // Poblar las 5 zonas de anatomía de este cuadrante
    ['alas', 'piel', 'cabeza', 'garras', 'cola'].forEach(slotKey => {
      const slotContainer = quadEl.querySelector(`#quadSlot_${qIdx}_${slotKey}`);
      if (!slotContainer) return;
      const cards = player.slots[slotKey] || [];
      if (cards.length === 0) {
        slotContainer.innerHTML = '';
        return;
      }
      cards.forEach(c => {
        const elInfo = ELEMENTS[c.element];
        const baseMult = getCardEffectMultiplier(c);
        const activeMult = getCardActiveCombatMultiplier(player, c);
        const isWornInDuel = activeMult < baseMult;
        const isFullyWorn = activeMult <= 0;
        const cardUidStr = String(c.uid);
        const isAfianzarSpinning = activeAfianzarSpinUids.has(cardUidStr) ||
          pendingAfianzarSpinQueue.some(item => item.cardUid === cardUidStr);
        const div = document.createElement('div');
        div.dataset.cardUid = cardUidStr;
        div.className = `equipped-card ${c.locked ? 'locked' : ''} ${isFullyWorn ? 'combat-worn-out' : ''} ${!player.isAI && state.phase !== 'COMBAT' ? 'clickable' : ''} ${isAfianzarSpinning ? 'afianzar-spin-placeholder' : ''}`;
        const wearNote = isWornInDuel
          ? ` [Desgastada en este duelo: ${activeMult}/${baseMult} activa]`
          : '';
        const actionHint = !player.isAI && state.phase !== 'COMBAT'
          ? ' Clic para mover al Arsenal.'
          : '';
        div.title = (c.locked
          ? `${c.name} (${c.desc}) — Afianzada x3.`
          : `${c.name} (${c.desc}).`) + wearNote + actionHint;
        div.innerHTML = `
          ${c.locked ? '<span class="locked-badge">★x3</span>' : ''}
          ${isWornInDuel ? `<span class="worn-badge">${activeMult}/${baseMult}</span>` : ''}
          <img src="${c.img}" alt="${c.name}" />
        `;
        if (!player.isAI && state.phase !== 'COMBAT') {
          div.onclick = e => {
            e.stopPropagation();
            openPlayerCardActionModal(player, c.uid, false);
          };
        }
        slotContainer.appendChild(div);
      });
    });

    // Poblar el Arsenal de este cuadrante
    const arsenalContainer = quadEl.querySelector(`#quadArsenal_${qIdx}`);
    if (arsenalContainer) {
      if (player.arsenal.length === 0) {
        arsenalContainer.innerHTML = `<span class="empty-hint" style="font-size:0.62rem;">Vacío</span>`;
      } else {
        player.arsenal.forEach(c => {
          const elInfo = ELEMENTS[c.element];
          const cardUidStr = String(c.uid);
          const isAfianzarSpinning = activeAfianzarSpinUids.has(cardUidStr) ||
            pendingAfianzarSpinQueue.some(item => item.cardUid === cardUidStr);
          const div = document.createElement('div');
          div.dataset.cardUid = cardUidStr;
          div.className = `equipped-card ${c.locked ? 'locked' : ''} ${!player.isAI && state.phase !== 'COMBAT' ? 'clickable' : ''} ${isAfianzarSpinning ? 'afianzar-spin-placeholder' : ''}`;
          div.title = `${c.name} (${c.desc}) — En Arsenal.${!player.isAI && state.phase !== 'COMBAT' ? ' Clic para equipar en el Dragón.' : ''}`;
          div.innerHTML = `
            ${c.locked ? '<span class="locked-badge">★x3</span>' : ''}
            <img src="${c.img}" alt="${c.name}" />
          `;
          if (!player.isAI && state.phase !== 'COMBAT') {
            div.onclick = e => {
              e.stopPropagation();
              openPlayerCardActionModal(player, c.uid, true);
            };
          }
          arsenalContainer.appendChild(div);
        });
      }
    }
  }

  if (pendingIntroLaunches.length > 0) {
    let maxIntroDelay = 0;
    pendingIntroLaunches.forEach(item => {
      if (item.delayMs > maxIntroDelay) maxIntroDelay = item.delayMs;
      launchElementTorsoIntroFx(item.quadEl, item.elementKey, item.delayMs, item.isBotWaiting);
    });
    state.draft.pendingMarketRevealDelayMs = maxIntroDelay + 920;
  }

  if (pendingAfianzarSpinQueue.length > 0) {
    schedulePendingAfianzarSpinFx();
  }
}

function renderDraftView() {
  const activeIdx = getCurrentDraftPlayerIndex();
  const activePlayer = state.players[activeIdx];
  const activeTheme = getPlayerTheme(activeIdx);
  const aiChoice = activePlayer.isAI ? (state.draft.aiPendingChoice || getAIDraftChoice(activePlayer)) : null;
  const disp = state.draft.dispute || null;
  const humanPending = (!activePlayer.isAI && !disp) ? (state.draft.humanPendingPick || null) : null;

  const turnBanner = document.getElementById('turnBanner');
  turnBanner.classList.add('themed-banner');
  const bannerFocusIdx = disp && disp.currentTurnIdx !== null ? disp.currentTurnIdx : activeIdx;
  applyPlayerTheme(turnBanner, bannerFocusIdx);

  if (disp) {
    const curBidder = state.players[disp.currentTurnIdx];
    const highestBidder = state.players[disp.highestBidderIdx];
    const owner = state.players[disp.ownerIdx];
    document.getElementById('turnPlayerBadge').innerHTML = `${getPlayerBadgeHtml(bannerFocusIdx)} ⚔️ ¡Disputa en el Montón ${state.draft.currentPile + 1}! (Puja: ${disp.highestBid} <img src="gema.png" class="gem-icon" alt="Gema" /> de ${highestBidder?.name || ''})`;
    document.getElementById('turnInstruction').innerHTML = curBidder
      ? `Turno de puja de <strong>${curBidder.name}</strong> (${curBidder.gems} <img src="gema.png" class="gem-icon" alt="Gema" /> disp.) • Carta elegida por <strong>${owner?.name || ''}</strong>.`
      : `Resolviendo disputa...`;
  } else {
    document.getElementById('turnPlayerBadge').innerHTML = `${getPlayerBadgeHtml(activeIdx)} 🛒 Turno de ${activePlayer.name} (Montón ${state.draft.currentPile + 1} de 3)`;
  }

  const bannerActionsEl = document.getElementById('turnBannerActions');
  bannerActionsEl.innerHTML = '';

  if (!Array.isArray(state.draft.pickQueue)) {
    state.draft.pickQueue = buildPilePickQueue(state.draft.firstPickerIndex).slice(state.draft.turnOffset);
  }

  // Jugadores humanos que aún no han elegido carta en este montón y tienen al menos 1 Gema para gritar "¡La disputo!"
  const eligibleHumanDisputers = state.draft.pickQueue
    .slice(1)
    .map(idx => state.players[idx])
    .filter(p => p && !p.isAI && p.gems >= 1);

  if (!disp) {
    if (activePlayer.isAI && aiChoice) {
      let choiceDesc = '';
      if (aiChoice.action === 'CHANGE_TORSO') {
        const newElInfo = ELEMENTS[aiChoice.newTorsoKey] || ELEMENTS.fuego;
        choiceDesc = `decide <strong>Cambiar su Torso</strong> a <strong>${newElInfo.icon} ${newElInfo.name}</strong> (-4 <img src="gema.png" class="gem-icon" alt="Gema" />).`;
      } else if (aiChoice.action === 'REFRESH') {
        choiceDesc = `decide <strong>Renovar el Mercado</strong> (-1 <img src="gema.png" class="gem-icon" alt="Gema" />).`;
      } else if (aiChoice.action === 'PASS_GEMS') {
        choiceDesc = `decide <strong>Pasar sin comprar</strong> (+2 <img src="gema.png" class="gem-icon" alt="Gema" />).`;
      } else if (aiChoice.card) {
        choiceDesc = `elige <strong>${aiChoice.card.name}</strong>.`;
      }
      document.getElementById('turnInstruction').innerHTML =
        `🧠 <strong>${activePlayer.name}</strong> ${choiceDesc}`;
    } else {
      document.getElementById('turnInstruction').innerHTML =
        `Escoge 1 carta del Montón ${state.draft.currentPile + 1}, o usa tus opciones de <strong><img src="gema.png" class="gem-icon" alt="Gema" /> Gemas (${activePlayer.gems})</strong>:`;

      const passBtn = document.createElement('button');
      passBtn.className = 'btn btn-secondary btn-sm turn-banner-2row-btn';
      passBtn.innerHTML = `<span class="banner-btn-action">Pasar sin comprar</span><span class="banner-btn-cost">+2 <img src="gema.png" class="gem-icon" alt="Gema" /></span>`;
      passBtn.title = 'No coges ninguna carta de este montón y ganas +2 Gemas';
      passBtn.onclick = passDraftTurnForGems;
      bannerActionsEl.appendChild(passBtn);

      const refreshBtn = document.createElement('button');
      refreshBtn.className = 'btn btn-accent btn-sm turn-banner-2row-btn';
      refreshBtn.disabled = activePlayer.gems < 1;
      refreshBtn.innerHTML = `<span class="banner-btn-action">Renovar Mercado</span><span class="banner-btn-cost">-1 <img src="gema.png" class="gem-icon" alt="Gema" /></span>`;
      refreshBtn.title = 'Paga 1 Gema para descartar este montón y sacar nuevas cartas (pueden salir las mismas)';
      refreshBtn.onclick = refreshDraftPileWithGem;
      bannerActionsEl.appendChild(refreshBtn);

      const changeTorsoBtn = document.createElement('button');
      changeTorsoBtn.className = 'btn btn-accent btn-sm turn-banner-2row-btn';
      changeTorsoBtn.disabled = activePlayer.gems < 4;
      changeTorsoBtn.innerHTML = `<span class="banner-btn-action">Cambiar Torso</span><span class="banner-btn-cost">-4 <img src="gema.png" class="gem-icon" alt="Gema" /></span>`;
      changeTorsoBtn.title = 'Paga 4 Gemas para escoger un nuevo Torso elemental (Fuego, Hielo, Rayo o Viento)';
      changeTorsoBtn.onclick = () => openChangeTorsoModal(activeIdx);
      bannerActionsEl.appendChild(changeTorsoBtn);
    }
  }

  const pilesContainer = document.getElementById('pilesContainer');
  pilesContainer.innerHTML = '';

  const animateFullMarketReveal = Boolean(state.draft.pendingMarketRevealAnim);
  const marketRevealBaseDelayMs = animateFullMarketReveal
    ? (Number(state.draft.pendingMarketRevealDelayMs) || 0)
    : 0;
  const animateRefreshPileIdx = state.draft.pendingRefreshPileIndex;
  const refreshOldImgs = Array.isArray(state.draft.pendingRefreshOldImgs) ? state.draft.pendingRefreshOldImgs : [];
  state.draft.pendingMarketRevealAnim = false;
  state.draft.pendingMarketRevealDelayMs = 0;
  state.draft.pendingRefreshPileIndex = null;
  state.draft.pendingRefreshOldImgs = null;
  let globalRevealCardCounter = 0;

  state.draft.piles.forEach((pile, pIdx) => {
    const isCurrent = pIdx === state.draft.currentPile;
    const isCompleted = pIdx < state.draft.currentPile;

    // Calcular quién empieza este montón para mostrarlo en la cabecera (saltando eliminados)
    const n = state.players.length;
    const rawStarterIdx = (state.draft.firstPickerIndex + (pIdx - state.draft.currentPile) + n * 10) % n;
    const pileQueue = buildPilePickQueue(rawStarterIdx);
    const pileStarterIdx = pileQueue.length > 0 ? pileQueue[0] : rawStarterIdx;
    const starterName = state.players[pileStarterIdx]?.name || '';

    const box = document.createElement('div');
    box.className = `pile-box ${isCurrent ? 'active-pile' : ''} ${isCompleted ? 'completed-pile' : ''}`;
    box.innerHTML = `
      <div class="pile-header">
        <div class="pile-title">
          <span>📦 Montón ${pIdx + 1}</span>
          ${isCompleted ? '<span class="hint-text">(Completado)</span>' : ''}
        </div>
        ${isCurrent && !disp && activePlayer.isAI && aiChoice ? `
          <button type="button" class="btn btn-primary btn-sm btn-ai-confirm pile-header-ai-turn-btn ${activeTheme.cls}">
            ${activeTheme.dot} ${activePlayer.name}: Confirmar turno
          </button>
        ` : (isCurrent && !disp && humanPending && humanPending.pileIndex === pIdx ? `
          <button type="button" class="btn btn-primary btn-sm btn-ai-confirm pile-header-ai-turn-btn ${activeTheme.cls}">
            ${activeTheme.dot} ${activePlayer.name}: Confirmar elección
          </button>
        ` : '')}
        <div class="pile-order-hint">
          ${isCompleted ? 'Sobrantes descartadas' : `Empieza: ${getPlayerBadgeHtml(pileStarterIdx)} <strong>${starterName}</strong>`}
        </div>
      </div>
      <div class="dispute-slot-container" id="disputeSlot_${pIdx}"></div>
      <div class="pile-cards-grid" id="pileGrid_${pIdx}"></div>
    `;
    pilesContainer.appendChild(box);

    // Si hay una disputa activa en este montón, renderizar el panel interactivo de subasta
    if (isCurrent && disp && disp.pileIndex === pIdx) {
      const disputeSlot = box.querySelector(`#disputeSlot_${pIdx}`);
      const disputedCard = pile.find(c => c.uid === disp.cardUid);
      const owner = state.players[disp.ownerIdx];
      const highestBidder = state.players[disp.highestBidderIdx];
      const curTurnPlayer = disp.currentTurnIdx !== null ? state.players[disp.currentTurnIdx] : null;
      const curTurnTheme = disp.currentTurnIdx !== null ? getPlayerTheme(disp.currentTurnIdx) : activeTheme;

      const disputeBar = document.createElement('div');
      disputeBar.className = `steal-intent-alert dispute-auction-bar ${curTurnTheme.cls}`;
      const isOwnerTurn = disp.currentTurnIdx === disp.ownerIdx;
      const minNextBid = disp.highestBid + 1;

      disputeBar.innerHTML = `
        <div class="steal-intent-text">
          <div>
            ⚔️ <strong>¡Disputa por «${disputedCard ? disputedCard.name : 'Carta'}»!</strong>
            (Elegida por ${getPlayerBadgeHtml(disp.ownerIdx)} <strong>${owner?.name || ''}</strong>)
          </div>
          <div style="margin-top:0.2rem; font-size:0.82rem;">
            Puja más alta: ${getPlayerBadgeHtml(disp.highestBidderIdx)} <strong>${highestBidder?.name || ''}</strong> con
            <strong>${disp.highestBid} <img src="gema.png" class="gem-icon" alt="Gema" /></strong>
            <span class="hint-text">• Si gana otro jugador, entrega las gemas a ${owner?.name || ''}; si ${owner?.name || ''} sobrepuja, van a la banca.</span>
          </div>
        </div>
        <div class="dispute-auction-actions" id="disputeActions_${pIdx}"></div>
      `;
      disputeSlot.appendChild(disputeBar);

      const actionsWrap = disputeBar.querySelector(`#disputeActions_${pIdx}`);
      if (curTurnPlayer) {
        if (curTurnPlayer.isAI) {
          const botBidAmt = disp.aiPendingBid || minNextBid;
          const aiBtn = document.createElement('button');
          aiBtn.type = 'button';
          aiBtn.className = `btn btn-primary btn-sm btn-ai-confirm ${curTurnTheme.cls}`;
          aiBtn.innerHTML = `🔼 ${curTurnTheme.dot} ${curTurnPlayer.name}: Subir puja a ${botBidAmt} <img src="gema.png" class="gem-icon" alt="Gema" /> (Confirmar)`;
          aiBtn.onclick = () => disputeRaiseBid(disp.currentTurnIdx, botBidAmt);
          actionsWrap.appendChild(aiBtn);
        } else {
          // Turno de puja de un jugador humano
          const passBtn = document.createElement('button');
          passBtn.type = 'button';
          passBtn.className = 'btn btn-secondary btn-sm btn-dispute-pass';
          passBtn.innerHTML = isOwnerTurn
            ? `💸 Ceder carta y cobrar +${disp.highestBid} <img src="gema.png" class="gem-icon" alt="Gema" />`
            : `🏳️ Pasar`;
          passBtn.onclick = () => disputePass(disp.currentTurnIdx);
          actionsWrap.appendChild(passBtn);

          const maxShowBid = Math.min(curTurnPlayer.gems, disp.highestBid + 3);
          for (let bidAmt = minNextBid; bidAmt <= maxShowBid; bidAmt++) {
            const bidBtn = document.createElement('button');
            bidBtn.type = 'button';
            bidBtn.className = 'btn btn-accent btn-sm';
            bidBtn.innerHTML = isOwnerTurn
              ? `🛡️ Defender por ${bidAmt} <img src="gema.png" class="gem-icon" alt="Gema" />`
              : `⚔️ Pujar ${bidAmt} <img src="gema.png" class="gem-icon" alt="Gema" />`;
            bidBtn.onclick = () => disputeRaiseBid(disp.currentTurnIdx, bidAmt);
            actionsWrap.appendChild(bidBtn);
          }
        }
      }
    }

    const headerAiTurnBtn = box.querySelector('.pile-header-ai-turn-btn');
    if (headerAiTurnBtn && !disp) {
      if (activePlayer.isAI && aiChoice) {
        headerAiTurnBtn.onclick = () => {
          if (aiChoice.action === 'CHANGE_TORSO') {
            const oldKey = aiChoice.oldTorsoKey || getPlayerTorsoElement(activePlayer);
            const newKey = aiChoice.newTorsoKey;
            executePlayerTorsoSwap(activePlayer, newKey, true);
            state.draft.aiPendingChoice = getAIDraftChoice(activePlayer);
            renderAll();
            triggerTorsoSwapVisualFx(activePlayer.id, oldKey, newKey);
          } else if (aiChoice.action === 'REFRESH') {
            refreshDraftPileWithGem();
          } else if (aiChoice.action === 'PASS_GEMS') {
            passDraftTurnForGems();
          } else if (aiChoice.card) {
            // El jugador humano ha pulsado Confirmar turno sin disputar por 1 Gema;
            // comprobamos si otro Bot en la cola quiere disputarla (si lo hace y el humano tiene <2 gemas, pasa automáticamente).
            const humanPassedOneGem = eligibleHumanDisputers.filter(h => h.gems < 2).map(h => h.id);
            for (let q = 1; q < state.draft.pickQueue.length; q++) {
              const candIdx = state.draft.pickQueue[q];
              const cand = state.players[candIdx];
              if (!cand || !cand.isAI || cand.gems < 1) continue;
              const maxWilling = getAIMaxWillingDisputeBid(cand, aiChoice.card, false, 1);
              if (maxWilling >= 1) {
                startCardDispute(pIdx, aiChoice.card.uid, activeIdx, aiChoice.takeWildcard, candIdx, 1, humanPassedOneGem);
                return;
              }
            }
            acquireDraftCardForPlayer(pIdx, aiChoice.card.uid, activeIdx, aiChoice.takeWildcard, false);
          }
        };
      } else if (humanPending && humanPending.pileIndex === pIdx) {
        headerAiTurnBtn.onclick = () => {
          const humanPassedOneGem = eligibleHumanDisputers.filter(h => h.gems < 2).map(h => h.id);
          confirmPendingDraftCardPick(pIdx, humanPending.cardUid, humanPending.asWildcard, humanPassedOneGem);
        };
      }
    }

    const grid = box.querySelector(`#pileGrid_${pIdx}`);
    if (pile.length === 0) {
      grid.innerHTML = `<span class="empty-hint">Montón agotado / descartado</span>`;
      return;
    }

    const activeOpponents = getPlayerOpponentsForRound(activeIdx).map(idx => state.players[idx]).filter(Boolean);
    const aiPickedCardUid = (isCurrent && !disp && activePlayer.isAI && aiChoice && aiChoice.card && aiChoice.action !== 'REFRESH' && aiChoice.action !== 'PASS_GEMS')
      ? aiChoice.card.uid
      : null;
    const humanPickedCardUid = (isCurrent && !disp && humanPending && humanPending.pileIndex === pIdx)
      ? humanPending.cardUid
      : null;
    const disputedCardUid = (isCurrent && disp && disp.pileIndex === pIdx) ? disp.cardUid : null;

    let refreshCardCounter = 0;

    pile.forEach((card, cIdx) => {
      let relTag = '';
      if (card.slot === 'cabeza' || card.slot === 'cola') {
        const advOpps = [];
        const disOpps = [];
        activeOpponents.forEach(opp => {
          const oppEl = getPlayerTorsoElement(opp, state.round);
          const rel = getElementRelation(card.element, oppEl);
          if (rel === 'ADVANTAGE') advOpps.push(opp.name);
          if (rel === 'DISADVANTAGE') disOpps.push(opp.name);
        });
        const tags = [];
        if (advOpps.length > 0) {
          tags.push(`<span style="color:#4ade80;">✨ Ventaja (x2 vs ${advOpps.join(', ')})</span>`);
        }
        if (disOpps.length > 0) {
          tags.push(`<span style="color:#f87171;">⚠️ Desv. (5+ vs ${disOpps.join(', ')})</span>`);
        }
        if (tags.length > 0) {
          relTag = `<div class="part-card-rel-tag">${tags.join(' • ')}</div>`;
        }
      }

      const isPurchased = card.purchasedBy !== undefined;
      const isUnpurchasedLeftover = isCompleted && !isPurchased;
      const buyerTheme = isPurchased ? getPlayerTheme(card.purchasedBy) : null;
      const buyerName = isPurchased ? (state.players[card.purchasedBy]?.name || buyerTheme.label) : '';

      const isAiChosenCard = !isPurchased && aiPickedCardUid === card.uid;
      const isHumanChosenCard = !isPurchased && humanPickedCardUid === card.uid;
      const isAnnouncedCard = isAiChosenCard || isHumanChosenCard;
      const isDisputedCard = !isPurchased && disputedCardUid === card.uid;
      const canInteract = isCurrent && !activePlayer.isAI && !isPurchased && !disp && !isHumanChosenCard;

      const isRefreshFlip = animateRefreshPileIdx === pIdx && !isPurchased;
      const shouldFlipReveal = animateFullMarketReveal || isRefreshFlip;
      const refreshIdx = isRefreshFlip ? refreshCardCounter++ : 0;
      const oldImgForRefresh = (isRefreshFlip && refreshOldImgs[refreshIdx]) ? refreshOldImgs[refreshIdx] : card.img;
      const flipDelayMs = shouldFlipReveal
        ? (animateFullMarketReveal ? (marketRevealBaseDelayMs + cIdx * 55 + pIdx * 70) : (refreshIdx * 65))
        : 0;
      const flipAnimClass = isRefreshFlip
        ? 'market-refresh-spin-anim'
        : (animateFullMarketReveal ? 'market-flip-anim' : '');
      const waitMetaReveal = animateFullMarketReveal && marketRevealBaseDelayMs > 0;

      const cardDiv = document.createElement('div');
      cardDiv.className = `part-card ${canInteract ? 'interactive' : ''} ${isAnnouncedCard || isDisputedCard ? 'ai-picked-card' : ''} ${isPurchased ? `purchased-card ${buyerTheme.cls}` : ''} ${isUnpurchasedLeftover ? 'discarded-leftover-card' : ''} ${waitMetaReveal ? 'market-card-waiting-reveal' : ''}`;
      if (waitMetaReveal) {
        const metaTimer = setTimeout(() => {
          cardDiv.classList.remove('market-card-waiting-reveal');
        }, flipDelayMs + 240);
        activeElementIntroCleanups.push(() => {
          clearTimeout(metaTimer);
          cardDiv.classList.remove('market-card-waiting-reveal');
        });
      }
      cardDiv.dataset.cardUid = card.uid;
      cardDiv.innerHTML = `
        <div class="market-card-flip-scene">
          <div class="market-card-flip-inner ${flipAnimClass}" ${shouldFlipReveal ? `style="animation-delay: ${flipDelayMs}ms;"` : ''}>
            <div class="market-card-face market-card-front">
              <img src="${isRefreshFlip ? oldImgForRefresh : card.img}" alt="${card.name}" class="part-card-img market-front-img" />
            </div>
            <div class="market-card-face market-card-back">
              <img src="back2.png" alt="Reverso" class="part-card-img" />
            </div>
          </div>
        </div>
        <div class="part-card-effect">${card.desc}</div>
        ${relTag}
        ${isPurchased ? `
          <div class="purchased-card-badge" title="${buyerName}"></div>
        ` : ''}
        ${isUnpurchasedLeftover ? `
          <div class="discarded-card-x-overlay" title="Carta descartada (nadie la compró)">
            <img src="x.png" alt="Descartada" class="discarded-card-x-img" />
          </div>
        ` : ''}
        ${isAnnouncedCard ? `
          <div class="ai-picked-badge clickable-picked-badge ${activeTheme.cls}" role="button" title="Clic para confirmar la elección de ${activePlayer.name}">${activeTheme.dot} Elegida</div>
          ${eligibleHumanDisputers.length > 0 ? `
            <div class="part-card-actions ai-card-dispute-actions">
              ${eligibleHumanDisputers.map(h => {
                const hTheme = getPlayerTheme(h.id);
                return `
                  <button type="button" class="btn btn-accent btn-sm btn-dispute-card ${hTheme.cls}" data-disputer-idx="${h.id}">
                    <span>⚔️ ¡La disputo! (-1 <img src="gema.png" class="gem-icon" alt="Gema" />)</span>
                  </button>
                `;
              }).join('')}
            </div>
          ` : ''}
        ` : ''}
        ${isDisputedCard ? `
          <div class="ai-picked-badge ${getPlayerTheme(disp.highestBidderIdx).cls}">⚔️ En disputa (${disp.highestBid} <img src="gema.png" class="gem-icon" alt="Gema" />)</div>
        ` : ''}
        ${canInteract ? `
          <div class="part-card-actions">
            <button class="btn btn-primary btn-equip">Equipar</button>
          </div>
        ` : ''}
      `;

      if (canInteract) {
        cardDiv.querySelector('.btn-equip').onclick = () => handleDraftPickCard(pIdx, card.uid, false);
      }
      if (isAnnouncedCard) {
        const pickedBadgeEl = cardDiv.querySelector('.ai-picked-badge.clickable-picked-badge');
        if (pickedBadgeEl && headerAiTurnBtn) {
          pickedBadgeEl.onclick = (e) => {
            e.stopPropagation();
            headerAiTurnBtn.click();
          };
        }
        cardDiv.querySelectorAll('.btn-dispute-card').forEach(btn => {
          btn.onclick = (e) => {
            e.stopPropagation();
            const dIdx = Number(btn.dataset.disputerIdx);
            const takeWild = isAiChosenCard ? aiChoice.takeWildcard : Boolean(humanPending?.asWildcard);
            startCardDispute(pIdx, card.uid, activeIdx, takeWild, dIdx, 1, []);
          };
        });
      }
      if (isRefreshFlip) {
        const frontImgEl = cardDiv.querySelector('.market-front-img');
        if (frontImgEl) {
          setTimeout(() => {
            frontImgEl.src = card.img;
          }, flipDelayMs + 340);
        }
      }
      grid.appendChild(cardDiv);
    });
  });
}

const DIE_PALETTES = {
  fuego:  { bg1: '#f87171', bg2: '#b91c1c', stroke: '#fecaca', pip: '#ffffff' },
  hielo:  { bg1: '#38bdf8', bg2: '#0369a1', stroke: '#bae6fd', pip: '#ffffff' },
  rayo:   { bg1: '#fde047', bg2: '#ca8a04', stroke: '#fef9c3', pip: '#1c1917' },
  viento: { bg1: '#4ade80', bg2: '#15803d', stroke: '#bbf7d0', pip: '#ffffff' },
  neutro: { bg1: '#fafaf9', bg2: '#d6d3d1', stroke: '#a8a29e', pip: '#1c1917' }
};

function renderColoredDieSvg(element, faceValue = 6, size = 40) {
  const pal = DIE_PALETTES[element] || DIE_PALETTES.neutro;
  const pipCoords = {
    1: [[20, 20]],
    2: [[11, 11], [29, 29]],
    3: [[11, 11], [20, 20], [29, 29]],
    4: [[11, 11], [29, 11], [11, 29], [29, 29]],
    5: [[11, 11], [29, 11], [20, 20], [11, 29], [29, 29]],
    6: [[11, 10], [29, 10], [11, 20], [29, 20], [11, 30], [29, 30]]
  };
  const coords = pipCoords[faceValue] || pipCoords[6];
  const gradId = `dg_${element}_${faceValue}_${size}`;

  const pipsSvg = coords
    .map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="3.4" fill="${pal.pip}" />`)
    .join('');

  return `
    <svg width="${size}" height="${size}" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg" style="display:block;">
      <defs>
        <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${pal.bg1}" />
          <stop offset="100%" stop-color="${pal.bg2}" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="36" height="36" rx="8" ry="8" fill="url(#${gradId})" stroke="${pal.stroke}" stroke-width="2" />
      ${pipsSvg}
    </svg>
  `;
}

function renderVisualPoolSummary(dicePool, explodeCap, targetElement = 'neutro', difficulty = 'NORMAL') {
  const mult = difficulty === 'HARD' ? 2 : 1;
  const expandedPool = [];
  dicePool.forEach(d => {
    for (let m = 0; m < mult; m++) {
      expandedPool.push(d);
    }
  });

  const diceHtml = expandedPool.map(d => {
    const elInfo = ELEMENTS[d.element];
    const rel = getElementRelation(d.element, targetElement);
    const minVal = getDieSuccessThreshold(rel, difficulty);
    const minLabel = minVal > 6 ? '✕' : `${minVal}+`;
    let relClass = '';
    let badgeHtml = `<span class="die-rel-badge neu">${minLabel}</span>`;
    let relTooltip = `Neutro (Éxito con ${minLabel}, vale 1)`;

    if (rel === 'ADVANTAGE') {
      relClass = 'rel-adv';
      badgeHtml = `<span class="die-rel-badge adv">▲ x2 (${minLabel})</span>`;
      relTooltip = `¡VENTAJA! Cada éxito (${minLabel}) vale DOBLE (x2)`;
    } else if (rel === 'DISADVANTAGE') {
      relClass = 'rel-dis';
      badgeHtml = `<span class="die-rel-badge dis">▼ ${minLabel}</span>`;
      relTooltip = 'DESVENTAJA: requiere 5 o 6 en Normal (falla siempre en Difícil)';
    }

    return `
      <div class="visual-die-token ${relClass}" title="${d.source} (${elInfo.name}) — ${relTooltip}">
        ${renderColoredDieSvg(d.element, 6, 42)}
        ${badgeHtml}
      </div>
    `;
  }).join('');

  const explodeHtml = explodeCap > 0
    ? Array.from({ length: explodeCap }, (_, i) => `
        <div class="visual-explode-token" title="Explosión de 6 disponible (#${i + 1})">
          <span style="font-size:1.45rem;line-height:1;">💥</span>6
        </div>
      `).join('')
    : `<span style="font-size:1.1rem;color:var(--text-muted);display:inline-flex;align-items:center;gap:0.2rem;"><span style="font-size:1.45rem;line-height:1;">💥</span> 0</span>`;

  return `
    <div class="visual-pool-bar" id="unifiedDiceBar">
      <div class="visual-pool-corner-explosions" title="Explosiones de 6s disponibles">
        ${explodeHtml}
      </div>
      <div class="visual-pool-group" id="unifiedDiceGroup" title="Dados a lanzar">
        ${diceHtml}
      </div>
    </div>
  `;
}

let preRollDiceRaf1 = null;
let preRollDiceRaf2 = null;
let preRollDiceTimers = [];

function clearPendingPreRollDiceAnim() {
  if (preRollDiceRaf1) {
    cancelAnimationFrame(preRollDiceRaf1);
    preRollDiceRaf1 = null;
  }
  if (preRollDiceRaf2) {
    cancelAnimationFrame(preRollDiceRaf2);
    preRollDiceRaf2 = null;
  }
  preRollDiceTimers.forEach(t => clearTimeout(t));
  preRollDiceTimers = [];
  document.querySelectorAll('.flying-preroll-die-clone').forEach(el => el.remove());
}

function animatePreRollDiceFromPlayerTorso(playerIdx, stageEl, presentationKey) {
  if (!state.combat || !stageEl) return;
  if (state.combat.lastAnimatedDicePresentationKey === presentationKey && !preRollDiceRaf1) return;

  clearPendingPreRollDiceAnim();

  const diceTokens = Array.from(stageEl.querySelectorAll('#unifiedDiceGroup .visual-die-token'));
  if (diceTokens.length === 0) return;

  const quadEl = document.getElementById(`playerQuadrant_${playerIdx}`);
  const torsoEl = quadEl
    ? (quadEl.querySelector('.quadrant-torso-frame') || quadEl.querySelector('.quadrant-body') || quadEl)
    : null;
  if (!torsoEl) return;

  diceTokens.forEach(tokenEl => {
    tokenEl.style.opacity = '0';
  });

  preRollDiceRaf1 = requestAnimationFrame(() => {
    preRollDiceRaf1 = null;
    if (!state.combat) return;
    state.combat.lastAnimatedDicePresentationKey = presentationKey;

    const torsoRect = torsoEl.getBoundingClientRect();
    if (!torsoRect || (torsoRect.width === 0 && torsoRect.height === 0)) {
      diceTokens.forEach(tokenEl => {
        tokenEl.style.opacity = '1';
      });
      return;
    }

    const clones = diceTokens.map(tokenEl => {
      const endRect = tokenEl.getBoundingClientRect();
      const startX = torsoRect.left + (torsoRect.width - endRect.width) / 2;
      const startY = torsoRect.top + (torsoRect.height - endRect.height) / 2;

      const clone = tokenEl.cloneNode(true);
      clone.classList.add('flying-preroll-die-clone');
      clone.style.position = 'fixed';
      clone.style.left = `${startX}px`;
      clone.style.top = `${startY}px`;
      clone.style.width = `${endRect.width}px`;
      clone.style.height = `${endRect.height}px`;
      clone.style.margin = '0';
      clone.style.zIndex = '9999';
      clone.style.pointerEvents = 'none';
      clone.style.opacity = '1';
      clone.style.transform = 'translate3d(0, 0, 0) scale(0.55)';
      document.body.appendChild(clone);

      return {
        clone,
        tokenEl,
        dx: endRect.left - startX,
        dy: endRect.top - startY
      };
    });

    preRollDiceRaf2 = requestAnimationFrame(() => {
      preRollDiceRaf2 = null;
      clones.forEach((item, idx) => {
        const delayMs = idx * 55;
        item.clone.style.transition = `transform 0.46s cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms`;
        item.clone.style.transform = `translate3d(${item.dx}px, ${item.dy}px, 0) scale(1)`;

        const tid = setTimeout(() => {
          if (item.tokenEl) {
            item.tokenEl.style.opacity = '1';
          }
          if (item.clone && item.clone.parentNode) {
            item.clone.remove();
          }
        }, 465 + delayMs);
        preRollDiceTimers.push(tid);
      });
    });
  });
}

let activeDiceRollIntervals = [];
let activeDiceRollTimeouts = [];

function clearActiveDiceRollEffects() {
  activeDiceRollIntervals.forEach(id => clearInterval(id));
  activeDiceRollIntervals = [];
  activeDiceRollTimeouts.forEach(id => clearTimeout(id));
  activeDiceRollTimeouts = [];
}

function renderRolledPoolBarIntoContainer(containerEl, rollObj, explodeCap, canFreeReroll, canGemReroll, skinBlockCount = 0) {
  if (!containerEl || !rollObj) return;
  clearPendingPreRollDiceAnim();
  clearActiveDiceRollEffects();

  const hitDice = rollObj.dice
    .filter(d => d.hits > 0)
    .sort((a, b) => b.hits - a.hits || b.value - a.value);

  const missDice = rollObj.dice
    .filter(d => d.hits === 0)
    .sort((a, b) => b.value - a.value);

  const explodeHtml = explodeCap > 0
    ? Array.from({ length: explodeCap }, (_, i) => `
        <div class="visual-explode-token" title="Explosión de 6 disponible (#${i + 1})">
          <span style="font-size:1.45rem;line-height:1;">💥</span>6
        </div>
      `).join('')
    : `<span style="font-size:1.1rem;color:var(--text-muted);display:inline-flex;align-items:center;gap:0.2rem;"><span style="font-size:1.45rem;line-height:1;">💥</span> 0</span>`;

  containerEl.innerHTML = `
    <div class="visual-pool-bar" id="unifiedDiceBar">
      <div class="visual-pool-corner-explosions" title="Explosiones de 6s disponibles">
        ${explodeHtml}
      </div>
      <div class="visual-pool-group" id="unifiedDiceGroup"></div>
      <div class="visual-skin-blocks-wrap hidden" id="unifiedSkinBlocksWrap"></div>
    </div>
  `;

  const groupEl = containerEl.querySelector('#unifiedDiceGroup');
  const skinWrapEl = containerEl.querySelector('#unifiedSkinBlocksWrap');
  const animateAll = !!state.combat?.justRolledAnim;
  const rerolledId = state.combat?.lastRerolledDieId;
  const bonusIds = state.combat?.lastBonusDieIds || [];

  if (state.combat) {
    state.combat.justRolledAnim = false;
    state.combat.lastRerolledDieId = null;
    state.combat.lastBonusDieIds = [];
  }

  const getFinalRelClass = d => {
    let cls = d.hits > 0 ? 'rolled-hit' : 'rolled-miss';
    if (d.relation === 'ADVANTAGE' && d.hits > 0) cls += ' rel-adv';
    else if (d.relation === 'DISADVANTAGE') cls += ' rel-dis';
    return cls;
  };

  const getPreRelClass = d => {
    if (d.relation === 'ADVANTAGE') return 'rel-adv';
    if (d.relation === 'DISADVANTAGE') return 'rel-dis';
    return '';
  };

  const isDefenseRoll = state.combat?.step === 'DEF_ROLLED' || state.combat?.step === 'CHOOSE_DEF_DIFF' || state.combat?.step === 'DEFENSE';
  const hitIcon = isDefenseRoll ? '🛡️' : '⚔️';

  const getFinalBadgeHtml = d => {
    if (d.hits > 0) {
      return `<span class="die-rel-badge adv hit-score-badge">${hitIcon.repeat(d.hits)}</span>`;
    }
    if (canGemReroll) {
      return `<span class="die-rel-badge dis">🔄 2<img src="gema.png" class="gem-icon" alt="Gema" /></span>`;
    }
    return `<span class="die-rel-badge neu">Fallo</span>`;
  };

  const getRollingBadgeHtml = d => {
    const minVal = getDieSuccessThreshold(d.relation, rollObj.difficulty);
    const minLabel = minVal > 6 ? '✕' : `${minVal}+`;
    if (d.relation === 'ADVANTAGE') return `<span class="die-rel-badge adv">▲ x2 (${minLabel})</span>`;
    if (d.relation === 'DISADVANTAGE') return `<span class="die-rel-badge dis">▼ ${minLabel}</span>`;
    return `<span class="die-rel-badge neu">${minLabel}</span>`;
  };

  const tokenMap = new Map();

  const createTokenElement = (d, isRollingNow, initialFace) => {
    const elInfo = ELEMENTS[d.element];
    const canRerollThisDie = !isRollingNow && (canFreeReroll || (canGemReroll && d.hits === 0));
    const token = document.createElement('div');
    token.dataset.dieId = d.id;
    token.className = `visual-die-token ${isRollingNow ? `${getPreRelClass(d)} die-flip-anim` : getFinalRelClass(d)} ${canRerollThisDie ? 'clickable-reroll-die' : ''}`;
    token.title = canRerollThisDie
      ? `${d.source} (${elInfo.name}: sacó ${d.value}) — Clic para pagar 2 Gemas y relanzar`
      : `${d.source} (${elInfo.name}: sacó ${d.value})`;
    token.innerHTML = `
      ${d.isBonus ? '<span class="die-exploded-tag">💥Extra</span>' : ''}
      ${d.wasRerolled ? `<span class="die-rerolled-tag" title="Relanzado con 2 Gemas (había sacado ${d.prevValue})">🔄Reroll</span>` : ''}
      <div class="die-svg-slot">${renderColoredDieSvg(d.element, initialFace, 42)}</div>
      <div class="die-badge-slot">${isRollingNow ? getRollingBadgeHtml(d) : getFinalBadgeHtml(d)}</div>
    `;
    if (canRerollThisDie) {
      token.onclick = () => rerollSingleDie(d.id);
    }
    tokenMap.set(d.id, token);
    return token;
  };

  const applyFinalStateToToken = d => {
    const token = tokenMap.get(d.id);
    if (!token) return;
    const elInfo = ELEMENTS[d.element];
    const canRerollThisDie = canFreeReroll || (canGemReroll && d.hits === 0);
    token.className = `visual-die-token ${getFinalRelClass(d)} ${canRerollThisDie ? 'clickable-reroll-die' : ''}`;
    token.style.animationDelay = '';
    token.title = canRerollThisDie
      ? `${d.source} (${elInfo.name}: sacó ${d.value}) — Clic para pagar 2 Gemas y relanzar`
      : `${d.source} (${elInfo.name}: sacó ${d.value})`;
    const svgSlot = token.querySelector('.die-svg-slot');
    if (svgSlot) svgSlot.innerHTML = renderColoredDieSvg(d.element, d.value, 42);
    const badgeSlot = token.querySelector('.die-badge-slot');
    if (badgeSlot) badgeSlot.innerHTML = getFinalBadgeHtml(d);
    token.onclick = canRerollThisDie ? () => rerollSingleDie(d.id) : null;
  };

  const startFaceCycling = (d, token, startFace, durationMs) => {
    let currentFace = startFace;
    const svgSlot = token.querySelector('.die-svg-slot');
    const intervalId = setInterval(() => {
      if (!svgSlot || !token.isConnected) return;
      let nextFace = Math.floor(Math.random() * 6) + 1;
      if (nextFace === currentFace) {
        nextFace = (nextFace % 6) + 1;
      }
      currentFace = nextFace;
      svgSlot.innerHTML = renderColoredDieSvg(d.element, currentFace, 42);
    }, 65);
    activeDiceRollIntervals.push(intervalId);

    const stopId = setTimeout(() => {
      clearInterval(intervalId);
      if (svgSlot && token.isConnected) {
        svgSlot.innerHTML = renderColoredDieSvg(d.element, d.value, 42);
      }
    }, durationMs);
    activeDiceRollTimeouts.push(stopId);
  };

  const getSkinBlocksUsedForHits = diceHits => {
    if (!isDefenseRoll || skinBlockCount <= 0) return 0;
    const incoming = state.combat?.incomingAttackHits || 0;
    return Math.min(skinBlockCount, Math.max(0, incoming - diceHits));
  };

  const renderSkinBlocksWrap = (diceHits, withPopAnim = false) => {
    if (!skinWrapEl) return;
    const skinUsed = getSkinBlocksUsedForHits(diceHits);
    if (skinUsed <= 0) {
      skinWrapEl.innerHTML = '';
      skinWrapEl.classList.add('hidden');
      return;
    }
    skinWrapEl.classList.remove('hidden');
    let html = `<div class="visual-pool-divider skin-pool-divider" title="Bloqueos absorbidos por Piel"></div>`;
    for (let i = 0; i < skinUsed; i++) {
      const delayStyle = withPopAnim ? `style="animation-delay: ${i * 90}ms;"` : '';
      html += `
        <div class="visual-die-token rolled-hit visual-skin-block-token ${withPopAnim ? 'skin-block-pop-in' : ''}" ${delayStyle} title="Piel fija #${i + 1}: absorbe 1 impacto del ataque (se desgasta en este combate)">
          <div class="die-svg-slot"><img src="piel.png" alt="Piel" class="visual-skin-die-img" /></div>
          <div class="die-badge-slot"><span class="die-rel-badge adv hit-score-badge">🛡️</span></div>
        </div>
      `;
    }
    skinWrapEl.innerHTML = html;
  };

  const updateConfirmButtonRunningTotal = (visibleList, isRollingNow = false) => {
    const runningHits = visibleList.reduce((sum, d) => sum + d.hits, 0);
    const atkBtn = document.getElementById('btnConfirmAtk');
    if (atkBtn) {
      const attacker = state.players[state.combat?.attackerIndex];
      atkBtn.innerHTML = `⚔️ Confirmar ${runningHits} Impacto(s) ${attacker?.isAI ? `de ${attacker.name}` : ''}`;
    }
    const defBtn = document.getElementById('btnConfirmDef');
    if (defBtn) {
      const defender = state.players[state.combat?.defenderIndex];
      const skinUsed = isRollingNow ? 0 : getSkinBlocksUsedForHits(runningHits);
      const totalBlocks = runningHits + skinUsed;
      const breakdown = skinUsed > 0 ? ` — ${runningHits} dados + ${skinUsed} Piel` : '';
      defBtn.innerHTML = `✅ Confirmar Defensa (${totalBlocks} Bloqueo${totalBlocks === 1 ? '' : 's'}${breakdown}) ${defender?.isAI ? `de ${defender.name}` : ''}`;
    }
  };

  const reorderAndFlipSort = visibleList => {
    if (!groupEl.isConnected) return;
    const firstRects = new Map();
    visibleList.forEach(d => {
      const t = tokenMap.get(d.id);
      if (t && t.isConnected) {
        firstRects.set(d.id, t.getBoundingClientRect());
      }
      applyFinalStateToToken(d);
    });

    const visHits = visibleList
      .filter(d => d.hits > 0)
      .sort((a, b) => b.hits - a.hits || b.value - a.value);
    const visMisses = visibleList
      .filter(d => d.hits === 0)
      .sort((a, b) => b.value - a.value);

    groupEl.innerHTML = '';
    visHits.forEach(d => {
      const t = tokenMap.get(d.id);
      if (t) groupEl.appendChild(t);
    });
    if (visHits.length > 0 && visMisses.length > 0) {
      const sp = document.createElement('div');
      sp.className = 'visual-pool-divider';
      groupEl.appendChild(sp);
    }
    visMisses.forEach(d => {
      const t = tokenMap.get(d.id);
      if (t) groupEl.appendChild(t);
    });

    updateConfirmButtonRunningTotal(visibleList, false);
    const runningHitsNow = visibleList.reduce((sum, d) => sum + d.hits, 0);
    renderSkinBlocksWrap(runningHitsNow, true);

    visibleList.forEach(d => {
      const t = tokenMap.get(d.id);
      const first = firstRects.get(d.id);
      if (!t || !first) return;
      const last = t.getBoundingClientRect();
      const dx = first.left - last.left;
      const dy = first.top - last.top;
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
        t.style.transition = 'none';
        t.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            t.style.transition = 'transform 0.34s cubic-bezier(0.22, 1, 0.36, 1)';
            t.style.transform = 'translate3d(0, 0, 0)';
          });
        });
      }
    });
  };

  const runSequentialBonusExplosions = (visibleList, pendingBonusList, idx = 0) => {
    if (idx >= pendingBonusList.length || !groupEl.isConnected) return;
    const bonusDie = pendingBonusList[idx];

    const waitBeforeSpawnId = setTimeout(() => {
      if (!groupEl.isConnected) return;
      const parentToken = bonusDie.parentDieId ? tokenMap.get(bonusDie.parentDieId) : null;
      if (parentToken && parentToken.classList) {
        parentToken.classList.remove('slot-landing-pulse');
        void parentToken.offsetWidth;
        parentToken.classList.add('slot-landing-pulse');
      }

      const bonusToken = createTokenElement(bonusDie, true, 6);
      if (parentToken && parentToken.parentNode === groupEl && parentToken.nextSibling) {
        groupEl.insertBefore(bonusToken, parentToken.nextSibling);
      } else {
        groupEl.appendChild(bonusToken);
      }
      startFaceCycling(bonusDie, bonusToken, 6, 480);

      const landBonusId = setTimeout(() => {
        if (!groupEl.isConnected) return;
        visibleList.push(bonusDie);
        reorderAndFlipSort(visibleList);
        if (idx + 1 < pendingBonusList.length) {
          runSequentialBonusExplosions(visibleList, pendingBonusList, idx + 1);
        } else {
          schedulePendingAIGemReroll();
        }
      }, 520);
      activeDiceRollTimeouts.push(landBonusId);
    }, 420);
    activeDiceRollTimeouts.push(waitBeforeSpawnId);
  };

  const schedulePendingAIGemReroll = () => {
    const pendingDieId = state.combat?.aiPendingRerollDieId;
    if (!pendingDieId) return;
    state.combat.aiPendingRerollDieId = null;

    const targetToken = tokenMap.get(pendingDieId);
    if (targetToken && targetToken.classList) {
      targetToken.classList.add('slot-landing-pulse');
    }

    const aiRerollTimerId = setTimeout(() => {
      if (!state.combat || (state.combat.step !== 'ATK_ROLLED' && state.combat.step !== 'DEF_ROLLED')) return;
      rerollSingleDie(pendingDieId);
    }, 750);
    activeDiceRollTimeouts.push(aiRerollTimerId);
  };

  if (animateAll) {
    const baseDice = rollObj.dice.filter(d => !d.isBonus);
    const bonusDice = rollObj.dice.filter(d => d.isBonus);
    const visibleList = [...baseDice];

    updateConfirmButtonRunningTotal([], true);
    if (skinWrapEl) {
      skinWrapEl.innerHTML = '';
      skinWrapEl.classList.add('hidden');
    }

    // 1) Lanzar únicamente los dados iniciales
    baseDice.forEach((d, idx) => {
      const token = createTokenElement(d, true, 6);
      const delayMs = idx * 35;
      if (delayMs > 0) token.style.animationDelay = `${delayMs}ms`;
      groupEl.appendChild(token);
      startFaceCycling(d, token, 6, 480 + delayMs);
    });

    // 2) Al terminar los dados iniciales, ordenarlos y, si hubo explosiones, lanzarlas una tras otra
    const totalBaseRollMs = 520 + Math.max(0, baseDice.length - 1) * 35;
    const sortTimeoutId = setTimeout(() => {
      if (!groupEl.isConnected) return;
      reorderAndFlipSort(visibleList);
      if (bonusDice.length > 0) {
        runSequentialBonusExplosions(visibleList, bonusDice, 0);
      } else {
        schedulePendingAIGemReroll();
      }
    }, totalBaseRollMs);
    activeDiceRollTimeouts.push(sortTimeoutId);
    return;
  }

  // Caso relanzamiento de 1 dado con Gema
  if (rerolledId) {
    const pendingBonusList = rollObj.dice.filter(d => bonusIds.includes(d.id));
    const initialVisibleList = rollObj.dice.filter(d => !bonusIds.includes(d.id));

    const prevHits = initialVisibleList
      .filter(d => d.id !== rerolledId && d.hits > 0)
      .sort((a, b) => b.hits - a.hits || b.value - a.value);
    const prevMisses = initialVisibleList
      .filter(d => d.id === rerolledId || d.hits === 0)
      .sort((a, b) => {
        const valA = a.id === rerolledId ? (a.prevValue || 0) : a.value;
        const valB = b.id === rerolledId ? (b.prevValue || 0) : b.value;
        return valB - valA;
      });

    prevHits.forEach(d => {
      groupEl.appendChild(createTokenElement(d, false, d.value));
    });
    if (prevHits.length > 0 && prevMisses.length > 0) {
      const sp = document.createElement('div');
      sp.className = 'visual-pool-divider';
      groupEl.appendChild(sp);
    }
    prevMisses.forEach(d => {
      const isRerolled = d.id === rerolledId;
      const startFace = isRerolled ? (d.prevValue || 6) : d.value;
      const token = createTokenElement(d, isRerolled, startFace);
      groupEl.appendChild(token);
      if (isRerolled) {
        startFaceCycling(d, token, startFace, 480);
      }
    });
    renderSkinBlocksWrap(prevHits.reduce((sum, d) => sum + d.hits, 0), false);

    const landRerollId = setTimeout(() => {
      if (!groupEl.isConnected) return;
      reorderAndFlipSort(initialVisibleList);
      if (pendingBonusList.length > 0) {
        runSequentialBonusExplosions(initialVisibleList, pendingBonusList, 0);
      } else {
        schedulePendingAIGemReroll();
      }
    }, 520);
    activeDiceRollTimeouts.push(landRerollId);
    return;
  }

  // Vista estática sin animación pendiente
  hitDice.forEach(d => {
    groupEl.appendChild(createTokenElement(d, false, d.value));
  });
  if (hitDice.length > 0 && missDice.length > 0) {
    const sp = document.createElement('div');
    sp.className = 'visual-pool-divider';
    groupEl.appendChild(sp);
  }
  missDice.forEach(d => {
    groupEl.appendChild(createTokenElement(d, false, d.value));
  });
  const staticHits = rollObj.dice.reduce((sum, d) => sum + d.hits, 0);
  renderSkinBlocksWrap(staticHits, false);
  updateConfirmButtonRunningTotal(rollObj.dice, false);
}

function renderCombatView() {
  const matchIdx = state.combat.matchupIndex || 0;
  const totalMatchups = Array.isArray(state.roundMatchups) ? state.roundMatchups.length : state.players.length;
  const pAIdx = state.combat.playerAIndex;
  const pBIdx = state.combat.playerBIndex;
  const playerA = state.players[pAIdx] || state.players[0];
  const playerB = state.players[pBIdx] || state.players[1] || state.players[0];

  const atkIdx = state.combat.attackerIndex ?? pAIdx;
  const defIdx = state.combat.defenderIndex ?? pBIdx;
  const attacker = state.players[atkIdx] || playerA;
  const defender = state.players[defIdx] || playerB;

  const pIdx = state.combat.playerIndex ?? atkIdx;
  const player = state.players[pIdx] || attacker;
  const stats = getDragonStats(player);

  const statsA = getDragonStats(playerA);
  const statsB = getDragonStats(playerB);
  const elAInfo = ELEMENTS[getPlayerTorsoElement(playerA, state.round)];
  const elBInfo = ELEMENTS[getPlayerTorsoElement(playerB, state.round)];

  const turnBanner = document.getElementById('turnBanner');
  turnBanner.classList.add('themed-banner');
  applyPlayerTheme(turnBanner, pIdx);

  const combatView = document.getElementById('combatView');
  combatView.classList.add('themed-combat');
  applyPlayerTheme(combatView, pIdx);

  const step = state.combat.step;
  const currentAssault = Math.max(1, state.combat.rollCount || 1);
  const showActiveAssault = step !== 'BETTING' && step !== 'BETS_CLOSED' && step !== 'SUMMARY';

  document.getElementById('turnPlayerBadge').innerHTML =
    `⚔️ Duelo ${matchIdx + 1} de ${totalMatchups}: ${getPlayerBadgeHtml(pAIdx)} ${playerA.name} (${elAInfo.icon}) vs ${getPlayerBadgeHtml(pBIdx)} ${playerB.name} (${elBInfo.icon})` +
    `${showActiveAssault ? ` • <span style="color:var(--accent-gold);">Asalto ${currentAssault}</span>` : ''}`;
  document.getElementById('turnInstruction').textContent = player.isAI
    ? `🧠 Turno de ${player.name} en el duelo a Primera Sangre. Revisa cada paso y pulsa confirmar para avanzar.`
    : `Duelo a Primera Sangre: el primer dragón que inflija al menos 1 punto de daño neto gana el combate.`;
  const bannerActionsEl = document.getElementById('turnBannerActions');
  bannerActionsEl.innerHTML = '';

  const hiddenBets = state.combat.hiddenBets || {};
  const betEntries = Object.keys(hiddenBets);

  const initBannerEl = document.getElementById('initiativeBanner');
  const notesHtml = state.combat.combatLogNotes.map(n => {
    const isVisualToken = n.startsWith('<img ') || n.startsWith('<span class="visual-boto-token"') || n.startsWith('<span class="visual-token-colon"') || n.startsWith('<span class="visual-token-divider"') || n.startsWith('<div class="initiative-log-break"');
    return isVisualToken ? n : `<div class="initiative-log-line">${n}</div>`;
  }).join('');
  initBannerEl.innerHTML = `<div class="initiative-log-flow">${notesHtml}</div>`;
  initBannerEl.classList.toggle('hidden', state.combat.combatLogNotes.length === 0);

  const stage = document.getElementById('combatStage');
  stage.innerHTML = '';

  const isAttackStage = step === 'CHOOSE_ATK_DIFF' || step === 'ATK_ROLLED';
  const isDefenseStage = step === 'CHIMERA_STRIKE' || step === 'CHOOSE_DEF_DIFF' || step === 'DEF_ROLLED' || step === 'WEAR_DEFENSE' || step === 'SACRIFICE';
  stage.classList.toggle('stage-attack', isAttackStage);
  stage.classList.toggle('stage-defense', isDefenseStage);
  const diffNames = { NORMAL: 'Normal', HARD: 'Difícil' };
  const canUseFreeReroll = false;
  const canUseGemReroll = !player.isAI && player.gems >= 2;

  if (step === 'BETTING') {
    const queue = state.combat.betting?.queue || [];
    const bettorIdx = queue[0];
    const bettor = state.players[bettorIdx];
    if (!bettor) {
      startCombatAfterBets();
      return;
    }

    const optionKeys = ['ONE', 'TWO', 'THREE_PLUS'];
    const stakeTagHtml = bettor.gems > 0
      ? `Apostar 1 <img src="gema.png" class="gem-icon" alt="Gema" />`
      : `Sin gemas: arriesga ❤️ 1 PV`;
    const stakeHeaderHtml = bettor.gems > 0
      ? `Coste si falla ganador: 1 <img src="gema.png" class="gem-icon" alt="Gema" /> Gema`
      : `Sin gemas — Si falla ganador pierde ❤️ 1 PV`;

    const isLeftColumnPlayer = p => p && (p.id === 0 || p.id === 3);
    const aIsLeft = isLeftColumnPlayer(playerA);
    const bIsLeft = isLeftColumnPlayer(playerB);
    let candidates = [playerA, playerB];
    if (aIsLeft !== bIsLeft) {
      candidates = aIsLeft ? [playerA, playerB] : [playerB, playerA];
    } else {
      candidates = playerA.id <= playerB.id ? [playerA, playerB] : [playerB, playerA];
    }
    const colsHtml = candidates.map(cand => {
      const candEl = ELEMENTS[getPlayerTorsoElement(cand, state.round)];
      const candTheme = getPlayerTheme(cand.id);
      const candStats = getDragonStats(cand);
      const rowCards = optionKeys.map(optKey => {
        const optInfo = BET_OPTIONS[optKey];
        const imgSrc = getBetVoteImage(cand.id, optKey);
        return `
          <div class="diff-card bet-option-card ${candTheme.cls}" data-bet-opt="${cand.id}_${optKey}">
            <img src="${imgSrc}" class="bet-option-img" alt="${optInfo.label}" />
            <h4>${optInfo.shortLabel}</h4>
            <p style="font-size:0.7rem;">Gana ${cand.name}</p>
            <div class="bet-cost-tag">${stakeTagHtml}</div>
          </div>
        `;
      }).join('');

      return `
        <div class="pvp-bet-fighter-col ${candTheme.cls}">
          <div class="pvp-bet-fighter-header">
            <div style="font-size:0.86rem;font-weight:800;">
              🏆 Apostar a que gana ${getPlayerBadgeHtml(cand.id)} <strong style="color:${candTheme.hex};">${cand.name}</strong> (${candEl.icon} ${candEl.name})
            </div>
            <span style="font-size:0.72rem;color:var(--text-muted);">${DRAGON_WINGS_SVG} ${candStats.initiative} • ⚔️ ${candStats.attackDicePool.length}d • 🛡️ ${candStats.skinBlock}+${candStats.defenseDicePool.length}d</span>
          </div>
          <div class="pvp-bet-cards-row">
            ${rowCards}
          </div>
        </div>
      `;
    }).join('');

    stage.innerHTML = `
      <h3 style="text-align:center;color:var(--accent-gold);">
        🎭 Apuesta Secreta de ${getPlayerBadgeHtml(bettorIdx)} ${bettor.name} (${stakeHeaderHtml})
      </h3>
      <p style="text-align:center;font-size:0.84rem;color:var(--text-muted);margin-bottom:0.45rem;">
        Elige en la columna de tu favorito <strong>quién ganará el duelo</strong> (${candidates[0].name} a la izquierda o ${candidates[1].name} a la derecha) y <strong>en cuántos asaltos</strong>:
      </p>
      <div class="pvp-betting-columns">
        ${colsHtml}
      </div>
    `;
    stage.querySelectorAll('.bet-option-card').forEach(cardEl => {
      cardEl.onclick = () => humanChooseHiddenBet(cardEl.dataset.betOpt);
    });
  } else if (step === 'BETS_CLOSED') {
    const revealedCardsHtml = betEntries.map(idxStr => {
      const bIdx = Number(idxStr);
      return formatBetChoiceBadgeHtml(hiddenBets[idxStr], bIdx);
    }).join(' ');

    stage.innerHTML = `
      <div style="text-align:center;padding:0.8rem 0.6rem;">
        <h3 style="color:var(--accent-gold);margin-bottom:0.35rem;">🔓 Apuestas Reveladas: ${playerA.name} vs ${playerB.name}</h3>
        <p style="font-size:0.86rem;color:var(--text-muted);margin-bottom:0.8rem;">
          Todos los espectadores han realizado su pronóstico de ganador y asaltos:
        </p>
        <div class="bet-revealed-grid" style="display:flex;justify-content:center;gap:0.6rem;flex-wrap:wrap;">
          ${revealedCardsHtml || '<span style="color:var(--text-muted);">Sin espectadores en este duelo.</span>'}
        </div>
        <button class="btn btn-primary btn-lg" id="btnStartCombatAfterBets" style="margin-top:0.9rem;">
          ⚔️ Comenzar Duelo: ${playerA.name} vs ${playerB.name} [Enter]
        </button>
      </div>
    `;
    stage.querySelector('#btnStartCombatAfterBets').onclick = () => startCombatAfterBets();
  } else if (step === 'CHOOSE_ATK_DIFF' || step === 'ATK_ROLLED') {
    const isRolled = step === 'ATK_ROLLED';
    const selectedDiff = (isRolled ? state.combat.currentRoll?.difficulty : state.combat.selectedDiff) || 'NORMAL';
    const atkStats = getEffectiveAttackerCombatStats(attacker);
    const defTorsoKey = getPlayerTorsoElement(defender, state.round);
    const totalHits = isRolled ? getTotalRollHits(state.combat.currentRoll) : 0;
    const simCompareBanner = state.combat.isSimultaneous
      ? (state.combat.turnInAssault === 1
        ? `<div style="text-align:center;font-size:0.8rem;color:var(--accent-gold);font-weight:700;">⚖️⚡ Ataque Simultáneo (1/2): Ambos dragones atacan en este asalto; gana quien cause más daño neto.</div>`
        : `<div style="text-align:center;font-size:0.8rem;color:var(--accent-gold);font-weight:700;">⚖️⚡ Ataque Simultáneo (2/2): ${defender.name} causó <strong>${state.combat.assaultNetDamage?.[defender.id] || 0}</strong> de daño neto. ¡Necesitas causar <strong>${(state.combat.assaultNetDamage?.[defender.id] || 0) + 1}+</strong> de daño neto para ganar el duelo!</div>`)
      : '';

    stage.innerHTML = `
      <div class="combat-stage-impacts-slot">
        ${simCompareBanner}
      </div>
      <div id="unifiedPoolSlot">
        ${!isRolled ? renderVisualPoolSummary(atkStats.attackDicePool, atkStats.clawExplodeCap, defTorsoKey, selectedDiff) : ''}
      </div>
      <div class="difficulty-grid ${attacker.isAI ? 'ai-choosing-diff' : ''} ${isRolled ? 'combat-difficulty-placeholder' : ''}" ${isRolled ? 'aria-hidden="true"' : ''}>
        <div class="diff-card ${selectedDiff === 'NORMAL' ? 'selected' : ''}" data-diff="NORMAL">
          <h4>Normal (x1 Dados) ${attacker.isAI && selectedDiff === 'NORMAL' ? '🧠' : ''}</h4>
          <p>Lanza <strong>${atkStats.attackDicePool.length} dados</strong>.</p>
          <p>Éxito con <strong>4, 5 o 6</strong> (5 o 6 en desventaja).</p>
        </div>
        <div class="diff-card ${selectedDiff === 'HARD' ? 'selected' : ''}" data-diff="HARD">
          <h4>Difícil (x2 Dados) ${attacker.isAI && selectedDiff === 'HARD' ? '🧠' : ''}</h4>
          <p>Lanza <strong>${atkStats.attackDicePool.length * 2} dados</strong> (+1 por dado).</p>
          <p>Éxito solo con <strong>6</strong> (desventaja falla siempre).</p>
        </div>
      </div>
      <div style="display:flex;justify-content:center;margin-top:0.4rem;">
        ${!isRolled ? `
          <button class="btn btn-primary btn-lg" id="btnAiRollAtk">
            🎲 Lanzar Dados ${attacker.isAI ? `de ${attacker.name} (${diffNames[selectedDiff]})` : `(${diffNames[selectedDiff]})`}
          </button>
        ` : `
          <button class="btn btn-primary btn-lg" id="btnConfirmAtk">
            ⚔️ Confirmar ${totalHits} Impacto(s) ${attacker.isAI ? `de ${attacker.name}` : ''}
          </button>
        `}
      </div>
    `;

    if (isRolled) {
      renderRolledPoolBarIntoContainer(
        stage.querySelector('#unifiedPoolSlot'),
        state.combat.currentRoll,
        atkStats.clawExplodeCap,
        canUseFreeReroll,
        canUseGemReroll
      );
      stage.querySelector('#btnConfirmAtk').onclick = confirmDragonAttackResult;
    } else {
      if (!attacker.isAI) {
        stage.querySelectorAll('.diff-card').forEach(cardEl => {
          cardEl.onclick = () => {
            state.combat.selectedDiff = cardEl.dataset.diff;
            renderCombatView();
          };
        });
      }
      stage.querySelector('#btnAiRollAtk').onclick = () => executeDragonAttackRoll(selectedDiff);
    }
  } else if (step === 'CHOOSE_DEF_DIFF' || step === 'DEF_ROLLED') {
    const isRolled = step === 'DEF_ROLLED';
    const selectedDiff = (isRolled ? state.combat.currentRoll?.difficulty : state.combat.selectedDiff) || 'NORMAL';
    const incomingHits = state.combat.incomingAttackHits || 0;
    const atkTorsoKey = getPlayerTorsoElement(attacker, state.round);
    const hitsIconsHtml = incomingHits > 0 ? '💥'.repeat(incomingHits) : '0';
    const diceBlocks = isRolled ? getTotalRollHits(state.combat.currentRoll) : 0;
    const skinBlocksUsed = isRolled ? Math.min(stats.skinBlock, Math.max(0, incomingHits - diceBlocks)) : 0;
    const totalBlocks = diceBlocks + skinBlocksUsed;
    const blocksBreakdown = skinBlocksUsed > 0 ? ` — ${diceBlocks} dados + ${skinBlocksUsed} Piel` : '';

    stage.innerHTML = `
      <div class="combat-stage-impacts-slot" title="${incomingHits} Impacto(s) de ${attacker.name}">
        <div class="combat-stage-impacts-icons">${hitsIconsHtml}</div>
      </div>
      <div id="unifiedPoolSlot">
        ${!isRolled ? renderVisualPoolSummary(stats.defenseDicePool, stats.tailExplodeCap, atkTorsoKey, selectedDiff) : ''}
      </div>
      <div class="difficulty-grid ${defender.isAI ? 'ai-choosing-diff' : ''} ${isRolled ? 'combat-difficulty-placeholder' : ''}" ${isRolled ? 'aria-hidden="true"' : ''}>
        <div class="diff-card ${selectedDiff === 'NORMAL' ? 'selected' : ''}" data-diff="NORMAL">
          <h4>Normal (x1 Dados) ${defender.isAI && selectedDiff === 'NORMAL' ? '🧠' : ''}</h4>
          <p>Lanza <strong>${stats.defenseDicePool.length} dados</strong>.</p>
          <p>Bloquea con <strong>4, 5 o 6</strong> (5 o 6 en desventaja).</p>
        </div>
        <div class="diff-card ${selectedDiff === 'HARD' ? 'selected' : ''}" data-diff="HARD">
          <h4>Difícil (x2 Dados) ${defender.isAI && selectedDiff === 'HARD' ? '🧠' : ''}</h4>
          <p>Lanza <strong>${stats.defenseDicePool.length * 2} dados</strong>.</p>
          <p>Bloquea solo con <strong>6</strong> (desventaja falla siempre).</p>
        </div>
      </div>
      <div style="display:flex;justify-content:center;margin-top:0.4rem;">
        ${!isRolled ? `
          <button class="btn btn-primary btn-lg" id="btnAiRollDef">
            🎲 Lanzar Dados ${defender.isAI ? `de ${defender.name} (${diffNames[selectedDiff]})` : `(${diffNames[selectedDiff]})`}
          </button>
        ` : `
          <button class="btn btn-primary btn-lg" id="btnConfirmDef">
            ✅ Confirmar Defensa (${totalBlocks} Bloqueo${totalBlocks === 1 ? '' : 's'}${blocksBreakdown}) ${defender.isAI ? `de ${defender.name}` : ''}
          </button>
        `}
      </div>
    `;

    if (isRolled) {
      renderRolledPoolBarIntoContainer(
        stage.querySelector('#unifiedPoolSlot'),
        state.combat.currentRoll,
        stats.tailExplodeCap,
        canUseFreeReroll,
        canUseGemReroll,
        stats.skinBlock
      );
      stage.querySelector('#btnConfirmDef').onclick = () => resolveDefenseResult(false);
    } else {
      if (!defender.isAI) {
        stage.querySelectorAll('.diff-card').forEach(cardEl => {
          cardEl.onclick = () => {
            state.combat.selectedDiff = cardEl.dataset.diff;
            renderCombatView();
          };
        });
      }
      stage.querySelector('#btnAiRollDef').onclick = () => executeDragonDefenseRoll(selectedDiff);
    }
  } else if (step === 'WEAR_DEFENSE') {
    const availableUnits = getAvailableDefenseWearUnits(defender);
    const needed = Math.min(state.combat.pendingDefenseWear || 1, availableUnits.length);
    const marked = state.combat.markedDefenseWearUnits || [];

    stage.innerHTML = `
      <h3 style="text-align:center;color:var(--accent-gold);">
        🔧🛡️ Desgaste de Defensa en este Duelo (${defender.name})
      </h3>
      <p style="text-align:center;font-size:0.84rem;color:var(--text-muted);">
        Has bloqueado los <strong>${state.combat.incomingAttackHits || needed} impacto(s)</strong> de <strong>${attacker.name}</strong>.
        Cada acierto bloqueado desgasta <strong>1 defensa</strong> (<strong>Piel</strong> o <strong>Cola</strong>) solo durante este combate.
        <br/>Elige <strong>${needed} defensa(s)</strong> a desgastar para el resto del duelo:
      </p>
      <div class="sacrifice-grid" id="defenseWearGrid"></div>
      <div style="display:flex;justify-content:center;align-items:center;gap:0.65rem;flex-wrap:wrap;">
        <button class="btn btn-primary btn-lg" id="btnConfirmDefenseWear" ${marked.length !== needed ? 'disabled' : ''}>
          ✅ Confirmar Desgaste (${marked.length}/${needed} seleccionada${needed === 1 ? '' : 's'})
        </button>
      </div>
    `;

    const grid = stage.querySelector('#defenseWearGrid');
    availableUnits.forEach(u => {
      const isMarked = marked.includes(u.unitKey);
      const item = document.createElement('div');
      item.className = `sacrifice-card-item ${isMarked ? 'marked' : ''}`;
      const slotEffectTxt = u.slot === 'piel' ? '🛡️ 1 Bloqueo Piel' : '🦎 1d Cola + 💥';
      const unitCounterTxt = u.baseMult > 1 ? ` (Carga ${u.unitIndex}/${u.activeMult})` : '';
      item.innerHTML = `
        <img src="${u.card.img}" alt="${u.card.name}" />
        <div style="font-size:0.72rem;font-weight:700;text-align:center;">${u.card.name}${unitCounterTxt}</div>
        <div style="font-size:0.64rem;color:var(--accent-gold);">${slotEffectTxt}</div>
        <div style="font-size:0.65rem;color:${isMarked ? '#fca5a5' : 'var(--text-muted)'};">${isMarked ? '🔧 Desgastar en este duelo' : 'Clic para elegir'}</div>
      `;
      item.onclick = () => toggleDefenseWearUnit(u.unitKey);
      grid.appendChild(item);
    });

    stage.querySelector('#btnConfirmDefenseWear').onclick = applyDefenseWearAndContinue;
  } else if (step === 'SACRIFICE') {
    const unstables = getAllUnstableCards(defender);
    const marked = state.combat.markedSacrificeIds;
    const finalLoss = Math.max(0, state.combat.pendingDamage - marked.length);
    const canHealNow = !defender.isAI && defender.gems >= 1 && defender.hp < defender.maxHp;

    stage.innerHTML = `
      <h3 style="text-align:center;color:var(--danger);">
        🩸 ¡Primera Sangre de ${attacker.name}! — ${defender.name} recibe ${state.combat.pendingDamage} Herida(s)
      </h3>
      <p style="text-align:center;font-size:0.84rem;color:var(--text-muted);">
        ${defender.isAI
          ? `🧠 ${defender.name} ha elegido sacrificar <strong>${marked.length} carta(s)</strong> inestable(s).`
          : (unstables.length > 0
            ? 'Puedes arrancar y descartar permanentemente cartas <strong>inestables</strong> para anular 1 punto de daño al Torso por carta.'
            : `No tienes cartas inestables para sacrificar.`)}
        <br/>Daño al Torso tras sacrificios: <strong>${finalLoss} PV</strong> (Vida de ${defender.name} pasará a ${Math.max(0, defender.hp - finalLoss)}/${defender.maxHp} PV).
      </p>
      <div class="sacrifice-grid" id="sacrificeGrid"></div>
      <div style="display:flex;justify-content:center;align-items:center;gap:0.65rem;flex-wrap:wrap;">
        ${!defender.isAI ? `
          <button class="btn btn-accent btn-lg" id="btnStageHealWithGem" ${!canHealNow ? 'disabled' : ''} title="Consume 1 Gema para recuperar +2 PV (hasta tu vida máxima)">
            💚 Curar +2 PV (-1 <img src="gema.png" class="gem-icon" alt="Gema" />)
          </button>
        ` : ''}
        <button class="btn btn-primary btn-lg" id="btnConfirmSacrifice">
          ✅ Confirmar (${unstables.length > 0 ? `${marked.length} sacrificadas, ` : ''}${finalLoss} daño a PV)
        </button>
      </div>
    `;
    const grid = stage.querySelector('#sacrificeGrid');
    unstables.forEach(c => {
      const isMarked = marked.includes(c.uid);
      const item = document.createElement('div');
      item.className = `sacrifice-card-item ${isMarked ? 'marked' : ''}`;
      item.innerHTML = `
        <img src="${c.img}" alt="${c.name}" />
        <div style="font-size:0.72rem;font-weight:700;text-align:center;">${c.name}</div>
        <div style="font-size:0.65rem;color:${isMarked ? '#fca5a5' : 'var(--text-muted)'};">${isMarked ? '🔥 Sacrificar (-1 daño)' : (defender.isAI ? 'Conservar' : 'Clic para sacrificar')}</div>
      `;
      if (!defender.isAI) {
        item.onclick = () => toggleSacrificeCard(c.uid);
      }
      grid.appendChild(item);
    });
    stage.querySelector('#btnConfirmSacrifice').onclick = applyPendingDamageAndContinue;
    const stageHealBtn = stage.querySelector('#btnStageHealWithGem');
    if (stageHealBtn) stageHealBtn.onclick = () => healCombatantWithGem(false, defIdx);
  } else if (step === 'SUMMARY') {
    const nextMatchIdx = getNextValidMatchupIndex(matchIdx + 1);
    const isLastMatchup = nextMatchIdx >= (state.roundMatchups?.length || 0);
    const gameEndsNow = isLastMatchup && shouldEndGameAtRoundEnd();
    const nextMatch = !isLastMatchup ? state.roundMatchups[nextMatchIdx] : null;
    const nextLabel = nextMatch
      ? `${state.players[nextMatch.a]?.name || ''} vs ${state.players[nextMatch.b]?.name || ''}`
      : '';

    stage.innerHTML = `
      <h3 style="text-align:center;color:var(--accent-gold);">✅ Fin del Duelo: ${playerA.name} vs ${playerB.name}</h3>
      <div style="display:flex;justify-content:center;">
        <button class="btn btn-primary btn-lg" id="btnNextCombat">
          ${isLastMatchup
            ? (!gameEndsNow ? `➡️ Confirmar y Pasar a la Ronda ${state.round + 1}` : '👑 Ver Resultados Finales')
            : `➡️ Confirmar y Pasar al Siguiente Duelo (${nextLabel})`}
        </button>
      </div>
    `;
    stage.querySelector('#btnNextCombat').onclick = () => startPlayerCombat(nextMatchIdx);
  }

  if (showActiveAssault) {
    const atkTorsoInfo = ELEMENTS[getPlayerTorsoElement(attacker, state.round)] || ELEMENTS.fuego;
    const defTorsoInfo = ELEMENTS[getPlayerTorsoElement(defender, state.round)] || ELEMENTS.fuego;
    const defStatsForHeader = getDragonStats(defender);
    const assaultBanner = document.createElement('div');
    assaultBanner.className = 'assault-stage-banner';
    assaultBanner.innerHTML = `
      <div class="assault-duel-matchup-row">
        <div class="assault-duel-fighter attacker-side">
          <img src="${atkTorsoInfo.chimeraImg}" class="stage-duel-torso-img" alt="Torso ${atkTorsoInfo.name}" title="Atacante: ${attacker.name} (${atkTorsoInfo.icon} ${atkTorsoInfo.name})" />
        </div>
        <div class="assault-duel-center-col">
          <span class="assault-stage-pill">⚔️ ASALTO ${currentAssault}</span>
          <div class="assault-duel-badges-pill">
            ${getPlayerBadgeHtml(atkIdx)} <span>➔</span> ${getPlayerBadgeHtml(defIdx)}
          </div>
        </div>
        <div class="assault-duel-defender-wrap">
          <div class="assault-duel-fighter defender-side">
            <img src="${defTorsoInfo.chimeraImg}" class="stage-duel-torso-img" alt="Torso ${defTorsoInfo.name}" title="Defensor: ${defender.name} (${defTorsoInfo.icon} ${defTorsoInfo.name})" />
          </div>
          <div class="assault-defender-stats-side">
            <div>🛡️ Piel fija <strong>${defStatsForHeader.skinBlock}</strong></div>
            <div><strong>${defStatsForHeader.defenseDicePool.length}d de Cola</strong> (💥${defStatsForHeader.tailExplodeCap}).</div>
          </div>
        </div>
      </div>
    `;
    stage.prepend(assaultBanner);
  }

  // Flecha en la esquina del combatStage apuntando en diagonal hacia el torso del jugador que lanza los dados
  const isDiceRollingStep =
    step === 'CHOOSE_ATK_DIFF' ||
    step === 'ATK_ROLLED' ||
    step === 'CHOOSE_DEF_DIFF' ||
    step === 'DEF_ROLLED';
  if (isDiceRollingStep) {
    const rollingActorIdx = (step === 'CHOOSE_ATK_DIFF' || step === 'ATK_ROLLED') ? atkIdx : defIdx;
    const cornerByPlayerIdx = [
      'corner-top-left',     // J1 (arriba izquierda)
      'corner-top-right',    // J2 (arriba derecha)
      'corner-bottom-right', // J3 (abajo derecha)
      'corner-bottom-left'   // J4 (abajo izquierda)
    ];
    const cornerCls = cornerByPlayerIdx[rollingActorIdx];
    if (cornerCls) {
      const actorTheme = getPlayerTheme(rollingActorIdx);
      const actorName = state.players[rollingActorIdx]?.name || actorTheme.label;
      const arrowEl = document.createElement('div');
      arrowEl.className = `combat-stage-turn-arrow ${cornerCls}`;
      arrowEl.style.setProperty('--arrow-color', actorTheme.hex);
      arrowEl.title = `Tirada de dados de ${actorName}`;
      arrowEl.innerHTML = `
        <svg viewBox="0 0 48 48" class="combat-stage-turn-arrow-svg" aria-hidden="true">
          <path d="M6 19 H26 V10 L44 24 L26 38 V29 H6 Z"
                fill="${actorTheme.hex}"
                stroke="#fff7ed"
                stroke-width="2.5"
                stroke-linejoin="round" />
        </svg>
      `;
      stage.appendChild(arrowEl);
    }
  }

  if (step === 'CHOOSE_ATK_DIFF' || step === 'CHOOSE_DEF_DIFF') {
    const actorForDiceIdx = step === 'CHOOSE_ATK_DIFF' ? atkIdx : defIdx;
    const activeDiff = state.combat.selectedDiff || 'NORMAL';
    const presKey = `${state.combat.matchupIndex}_${state.combat.rollCount}_${state.combat.turnInAssault}_${step}_${actorForDiceIdx}_${activeDiff}`;
    animatePreRollDiceFromPlayerTorso(actorForDiceIdx, stage, presKey);
  }
}

function renderDiceIntoTray(trayEl, rollObj, canFreeReroll, canGemReroll) {
  trayEl.innerHTML = '';

  const hitDice = rollObj.dice
    .filter(d => d.hits > 0)
    .sort((a, b) => b.hits - a.hits || b.value - a.value);

  const missDice = rollObj.dice
    .filter(d => d.hits === 0)
    .sort((a, b) => b.value - a.value);

  const createDieElement = d => {
    const elInfo = ELEMENTS[d.element];
    const minVal = getDieSuccessThreshold(d.relation, rollObj.difficulty);
    let relBadge = '';
    if (d.relation === 'ADVANTAGE') {
      relBadge = `<span class="die-rel-badge adv" title="Ventaja elemental: cada éxito vale x2">▲ x2 (${minVal}+)</span>`;
    } else if (d.relation === 'DISADVANTAGE') {
      relBadge = `<span class="die-rel-badge dis" title="Desventaja elemental: umbral penalizado">▼ ${minVal > 6 ? 'Imposible' : `${minVal}+`}</span>`;
    } else {
      relBadge = `<span class="die-rel-badge neu">Necesita ${minVal}+</span>`;
    }

    const canRerollThisDie = canFreeReroll || (canGemReroll && d.hits === 0);
    let dieTitle = d.source;
    if (canFreeReroll) {
      dieTitle = 'Clic para gastar 1 Relanzamiento gratuito en este dado';
    } else if (canGemReroll && d.hits === 0) {
      dieTitle = 'Clic para pagar 2 Gemas y relanzar este dado fallado';
    }

    const div = document.createElement('div');
    div.className = `die-item ${elInfo.css} ${d.hits > 0 ? 'hit' : 'miss'}`;
    div.title = dieTitle;
    div.innerHTML = `
      ${d.isBonus ? '<span class="die-exploded-tag">💥Extra</span>' : ''}
      ${relBadge}
      ${renderColoredDieSvg(d.element, d.value, 44)}
      <div class="die-meta">
        ${d.hits > 0
          ? `<strong style="color:#4ade80;">+${d.hits} Éxito</strong>`
          : (canGemReroll ? 'Fallo (🔄2<img src="gema.png" class="gem-icon" alt="Gema" />)' : 'Fallo')}
      </div>
    `;
    if (canRerollThisDie) {
      div.onclick = () => rerollSingleDie(d.id);
    }
    return div;
  };

  if (hitDice.length > 0) {
    const hitGroup = document.createElement('div');
    hitGroup.className = 'dice-group';
    hitDice.forEach(d => hitGroup.appendChild(createDieElement(d)));
    trayEl.appendChild(hitGroup);
  }

  if (hitDice.length > 0 && missDice.length > 0) {
    const spacer = document.createElement('div');
    spacer.className = 'dice-group-spacer';
    trayEl.appendChild(spacer);
  }

  if (missDice.length > 0) {
    const missGroup = document.createElement('div');
    missGroup.className = 'dice-group';
    missDice.forEach(d => missGroup.appendChild(createDieElement(d)));
    trayEl.appendChild(missGroup);
  }
}

function getEffectiveStatsHistoryForCharts() {
  const hist = Array.isArray(state.statsHistory) && state.statsHistory.length > 0
    ? state.statsHistory.slice()
    : [
        {
          label: 'Inicio',
          players: state.players.map(p => ({
            id: p.id,
            pb: 0,
            gems: 3,
            gemsSpent: 0,
            hp: 10,
            maxHp: 10,
            discardedParts: 0,
            wildcards: 0,
            eliminated: false
          }))
        }
      ];

  const finalLabel = `Nv.${state.round}`;
  const last = hist[hist.length - 1];
  if (!last || last.label !== finalLabel) {
    hist.push({
      label: finalLabel,
      players: state.players.map(p => ({
        id: p.id,
        pb: p.pb,
        gems: p.gems,
        gemsSpent: p.gemsSpent || 0,
        hp: p.hp,
        maxHp: p.maxHp,
        discardedParts: p.discardedParts || 0,
        wildcards: p.wildcards || 0,
        eliminated: !!p.eliminated
      }))
    });
  }
  return hist;
}

function renderSingleProgressionChartHtml(titleHtml, metricKey, unitLabel, history) {
  const width = 680;
  const height = 220;
  const padLeft = 48;
  const padRight = 36;
  const padTop = 24;
  const padBottom = 36;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  // Calcular rango Y
  let maxVal = metricKey === 'hp' ? 10 : 5;
  history.forEach(snap => {
    snap.players.forEach(sp => {
      const v = Number(sp[metricKey]) || 0;
      if (v > maxVal) maxVal = v;
    });
  });
  // Redondear techo para rejilla limpia
  const ySteps = 4;
  const stepVal = Math.max(1, Math.ceil(maxVal / ySteps));
  const yMax = stepVal * ySteps;

  const nPoints = history.length;
  const getX = idx => nPoints <= 1
    ? padLeft + plotW / 2
    : padLeft + (idx / (nPoints - 1)) * plotW;
  const getY = val => padTop + plotH - (Math.max(0, val) / yMax) * plotH;

  // Líneas horizontales de la cuadrícula
  const gridLines = [];
  for (let s = 0; s <= ySteps; s++) {
    const val = s * stepVal;
    const y = getY(val).toFixed(1);
    gridLines.push(`
      <line x1="${padLeft}" y1="${y}" x2="${width - padRight}" y2="${y}" class="chart-grid-line" />
      <text x="${padLeft - 8}" y="${Number(y) + 4}" text-anchor="end" class="chart-axis-label">${val}</text>
    `);
  }

  // Etiquetas del eje X (Inicio, Nv.1, Nv.2...)
  const xLabels = history.map((snap, idx) => {
    const x = getX(idx).toFixed(1);
    return `
      <line x1="${x}" y1="${padTop}" x2="${x}" y2="${padTop + plotH}" class="chart-vgrid-line" />
      <text x="${x}" y="${height - 10}" text-anchor="middle" class="chart-axis-label chart-x-label">${snap.label}</text>
    `;
  }).join('');

  // Series por jugador (con ligero desplazamiento vertical si coinciden exactamente varios puntos para que todas las líneas se vean)
  const filteredId = state.chartFilteredPlayerId !== undefined ? state.chartFilteredPlayerId : null;
  const visiblePlayers = filteredId !== null
    ? state.players.filter(p => p.id === filteredId)
    : state.players;

  const playerSeries = visiblePlayers.map(p => {
    const pIdx = state.players.findIndex(item => item.id === p.id);
    const theme = getPlayerTheme(pIdx >= 0 ? pIdx : 0);
    const color = theme.hex || '#e5b85c';
    const offsetPx = visiblePlayers.length > 1
      ? (pIdx - (state.players.length - 1) / 2) * 1.6
      : 0;

    const coords = history.map((snap, sIdx) => {
      const sp = snap.players.find(item => item.id === p.id) || p;
      const val = Number(sp[metricKey]) || 0;
      const x = getX(sIdx);
      const y = getY(val) + offsetPx;
      return { x, y, val, label: snap.label };
    });

    const pointsAttr = coords.map(c => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
    const circlesHtml = coords.map(c => `
      <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="4.5" fill="${color}" stroke="#120e0b" stroke-width="1.8">
        <title>${p.name} (${c.label}): ${c.val} ${unitLabel}</title>
      </circle>
    `).join('');

    const lastPt = coords[coords.length - 1];
    const endLabelHtml = lastPt ? `
      <text x="${(lastPt.x + 8).toFixed(1)}" y="${(lastPt.y + 3.5).toFixed(1)}" fill="${color}" class="chart-end-val">${lastPt.val}</text>
    ` : '';

    return `
      <g class="chart-player-series">
        <polyline fill="none" stroke="${color}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" points="${pointsAttr}" />
        ${circlesHtml}
        ${endLabelHtml}
      </g>
    `;
  }).join('');

  return `
    <div class="gameover-chart-card">
      <div class="gameover-chart-title">${titleHtml}</div>
      <div class="gameover-chart-svg-wrap">
        <svg viewBox="0 0 ${width} ${height}" class="gameover-chart-svg" role="img">
          ${gridLines.join('')}
          ${xLabels}
          ${playerSeries}
        </svg>
      </div>
    </div>
  `;
}

function renderEliminatedPartsTimelineChartHtml(history) {
  const roundLabels = history
    .map(snap => snap.label)
    .filter(lbl => lbl !== 'Inicio');
  if (roundLabels.length === 0) {
    for (let r = 1; r <= (state.round || 1); r++) {
      roundLabels.push(`Nv.${r}`);
    }
  }

  const filteredId = state.chartFilteredPlayerId !== undefined ? state.chartFilteredPlayerId : null;
  const visiblePlayers = filteredId !== null
    ? state.players.filter(p => p.id === filteredId)
    : state.players;

  const headerColsHtml = roundLabels.map(lbl => `<th>${lbl}</th>`).join('');

  const rowsHtml = visiblePlayers.map(p => {
    const pIdx = state.players.findIndex(item => item.id === p.id);
    const theme = getPlayerTheme(pIdx >= 0 ? pIdx : 0);
    const logs = Array.isArray(p.eliminatedPartsLog) ? p.eliminatedPartsLog : [];

    const cellsHtml = roundLabels.map(lbl => {
      const inRound = logs.filter(entry => entry.label === lbl);
      if (inRound.length === 0) {
        return `<td class="elim-timeline-cell empty"><span class="elim-empty-dash">—</span></td>`;
      }
      const cardsHtml = inRound.map(entry => {
        const elInfo = ELEMENTS[entry.element] || ELEMENTS.neutro;
        const safeTitle = `${entry.name} (${elInfo.name}) — ${entry.reason} en ${entry.label}`;
        return `
          <div class="elim-part-chip" title="${safeTitle}">
            <img src="${entry.img}" class="elim-part-img" alt="${entry.name}" />
            <div class="elim-part-meta">
              <span class="elim-part-name">${elInfo.icon} ${entry.name}</span>
              <span class="elim-part-reason">${entry.reason}</span>
            </div>
          </div>
        `;
      }).join('');
      return `<td class="elim-timeline-cell"><div class="elim-cell-items">${cardsHtml}</div></td>`;
    }).join('');

    return `
      <tr>
        <td class="elim-player-col">
          <strong style="color:${theme.hex};">${theme.dot} ${p.name}</strong>
          <div class="elim-player-total">${logs.length} eliminada(s)</div>
        </td>
        ${cellsHtml}
      </tr>
    `;
  }).join('');

  return `
    <div class="gameover-chart-card">
      <div class="gameover-chart-title">💀 Detalle de Partes Eliminadas por Jugador y Cuándo se Eliminan</div>
      <div class="elim-timeline-wrap">
        <table class="elim-timeline-table">
          <thead>
            <tr>
              <th>Jugador</th>
              ${headerColsHtml}
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderProgressionChartsSectionHtml() {
  const history = getEffectiveStatsHistoryForCharts();
  const filteredId = state.chartFilteredPlayerId !== undefined ? state.chartFilteredPlayerId : null;
  const legendHtml = state.players.map((p, idx) => {
    const theme = getPlayerTheme(idx);
    const isActive = filteredId === p.id;
    const isDimmed = filteredId !== null && filteredId !== p.id;
    const stateCls = isActive ? 'active' : (isDimmed ? 'dimmed' : '');
    const titleHint = isActive
      ? `Clic para volver a mostrar a todos los jugadores`
      : `Clic para mostrar solo las gráficas de ${p.name}`;
    return `
      <span class="gameover-chart-legend-item ${stateCls}" data-player-id="${p.id}" title="${titleHint}">
        <span class="gameover-chart-legend-swatch" style="background:${theme.hex};"></span>
        <span>${theme.dot} <strong>${p.name}</strong></span>
      </span>
    `;
  }).join('');

  return `
    <div class="gameover-charts-section">
      <div class="gameover-charts-header">
        <h3>📈 Evolución de la Partida por Ronda</h3>
        <div class="gameover-chart-legend">${legendHtml}</div>
      </div>
      ${renderSingleProgressionChartHtml('<img src="botin.png" class="gem-icon" alt="Botín" /> Progreso de Puntos de Botín (PB)', 'pb', 'PB', history)}
      ${renderSingleProgressionChartHtml('<img src="gema.png" class="gem-icon" alt="Gema" /> Progreso de Gemas', 'gems', 'Gemas', history)}
      ${renderSingleProgressionChartHtml('<img src="gema.png" class="gem-icon" alt="Gema" /> Consumo de Gemas', 'gemsSpent', 'Gemas consumidas', history)}
      ${renderSingleProgressionChartHtml('❤️ Progreso de Puntos de Vida (PV)', 'hp', 'PV', history)}
    </div>
  `;
}

function renderGameOverView() {
  const view = document.getElementById('gameoverView');
  const sorted = [...state.players].sort((a, b) => b.pb - a.pb || b.hp - a.hp);

  document.getElementById('turnPlayerBadge').textContent = `👑 Partida Finalizada`;
  document.getElementById('turnInstruction').textContent = `Campeón: ${state.winner?.name || sorted[0].name}`;

  view.innerHTML = `
    <h2>👑 ¡${state.winner?.name || sorted[0].name} gana Dragones de Forja!</h2>
    <p style="color:var(--text-muted);">Clasificación final tras completar la Ronda ${state.round}:</p>
    <table class="standings-table">
      <thead>
        <tr>
          <th>Puesto</th>
          <th>Jugador</th>
          <th>Puntos de Botín (PB)</th>
          <th>Vida Final</th>
          <th>Piezas Afianzadas</th>
        </tr>
      </thead>
      <tbody>
        ${sorted.map((p, i) => {
          const lockedCount = Object.values(p.slots).flat().filter(c => c.locked).length + p.arsenal.length;
          const pTheme = getPlayerTheme(p.id);
          return `
            <tr>
              <td><strong>#${i + 1}</strong></td>
              <td>${p.isAI ? '🧠' : '👤'} <strong style="color:${pTheme.hex};">${p.name}</strong> ${state.winner?.id === p.id ? '👑' : ''}</td>
              <td><span class="loot-badge"><img src="botin.png" class="gem-icon" alt="Botín" /> ${p.pb} PB</span></td>
              <td>❤️ ${p.hp}/${p.maxHp} PV</td>
              <td>🔒 ${lockedCount}</td>
            </tr>
          `;
        }).join('')}
      </tbody>
    </table>

    ${state.tiebreakerLog && state.tiebreakerLog.length > 0 ? `
      <div style="text-align:left;background:var(--bg-panel-alt);border:1px solid var(--border-gold);border-radius:10px;padding:1rem;max-height:260px;overflow-y:auto;font-size:0.82rem;line-height:1.5;">
        <h4 style="color:var(--accent-gold);margin-bottom:0.5rem;">⚔️ Crónica del Combate a Muerte de Desempate</h4>
        ${state.tiebreakerLog.map(line => `<div style="margin-bottom:0.25rem;">${line}</div>`).join('')}
      </div>
    ` : ''}

    <div style="display:flex;justify-content:center;gap:1rem;margin-top:0.5rem;">
      <button class="btn btn-primary btn-lg" id="btnPlayAgain">🔄 Jugar Otra Partida</button>
    </div>

    ${renderProgressionChartsSectionHtml()}
  `;

  view.querySelector('#btnPlayAgain').onclick = () => {
    state.chartFilteredPlayerId = null;
    state.phase = 'SETUP';
    state.setupPlayers = buildRandomizedSetupPlayers(state.setupCount);
    document.getElementById('gameContainer').classList.add('hidden');
    document.getElementById('setupScreen').classList.remove('hidden');
    renderSetupScreen();
  };

  view.querySelectorAll('.gameover-chart-legend-item').forEach(itemEl => {
    itemEl.onclick = () => {
      const clickedId = Number(itemEl.dataset.playerId);
      state.chartFilteredPlayerId = state.chartFilteredPlayerId === clickedId ? null : clickedId;
      renderGameOverView();
    };
  });
}

// ============================================================================
// MODAL DE CANJEO DE 3 COMODINES
// ============================================================================
function openWildcardModal(playerIdx = state.inspectedPlayerIndex) {
  const player = state.players[playerIdx];
  if (!player || player.isAI || player.wildcards < 3) return;

  const modal = document.getElementById('wildcardModal');
  const grid = document.getElementById('wildcardPickerGrid');
  grid.innerHTML = '';

  CARD_CATALOG.forEach(item => {
    const avail = getAvailableCopiesForCatalogItem(item, true);
    const maxC = getCardMaxCopies(item, state.players.length);
    const div = document.createElement('div');
    div.className = `part-card ${avail > 0 ? 'interactive' : ''}`;
    div.innerHTML = `
      <img src="${item.img}" alt="${item.name}" class="part-card-img" />
      <div class="part-card-effect">${item.desc}</div>
      <div style="font-size:0.68rem;color:var(--text-muted);">En mazo: <strong>${avail} / ${maxC}</strong></div>
      <button class="btn btn-accent btn-sm" style="width:100%;margin-top:0.25rem;" ${avail <= 0 ? 'disabled' : ''}>
        ${avail > 0 ? '✨ Forjar' : 'Agotada'}
      </button>
    `;
    if (avail > 0) {
      div.querySelector('button').onclick = () => {
        player.wildcards -= 3;
        const forged = createCardFromCatalogKey(item.key);
        modal.classList.add('hidden');
        equipCardToPlayer(
          player,
          forged,
          () => {
            addLog(`✨🃏 <strong>${player.name}</strong> canjeó 3 Comodines y forjó <strong>${forged.name}</strong>.`);
            renderAll();
          },
          () => {
            // Si cancela la ventana de zona llena con la X, se le devuelven los 3 comodines
            player.wildcards += 3;
          }
        );
      };
    }
    grid.appendChild(div);
  });

  modal.classList.remove('hidden');
}

// ============================================================================
// SISTEMA DE GUARDADO Y CARGA DE PARTIDA (LOCALSTORAGE + ARCHIVO .JSON)
// ============================================================================
const SAVE_SLOTS = [
  { key: 'dragonForja_save_auto', label: '⚡ Autoguardado Automático', isAuto: true },
  { key: 'dragonForja_save_slot1', label: '💾 Ranura 1', isAuto: false },
  { key: 'dragonForja_save_slot2', label: '💾 Ranura 2', isAuto: false },
  { key: 'dragonForja_save_slot3', label: '💾 Ranura 3', isAuto: false }
];

function buildSavePayload() {
  const cleanState = JSON.parse(JSON.stringify({
    setupCount: state.setupCount,
    setupPlayers: state.setupPlayers,
    round: state.round,
    maxRounds: state.maxRounds,
    phase: state.phase,
    players: state.players,
    inspectedPlayerIndex: state.inspectedPlayerIndex,
    roundMatchups: state.roundMatchups || [],
    statsHistory: state.statsHistory || [],
    draft: state.draft,
    combat: state.combat,
    winner: state.winner || null,
    tiebreakerLog: state.tiebreakerLog || []
  }));

  const phaseLabels = {
    DRAFT: 'Fase de Mercado (Draft)',
    COMBAT: 'Duelos a Primera Sangre',
    GAMEOVER: 'Final de Partida'
  };

  const logEl = document.getElementById('gameLog');
  return {
    version: 2,
    savedAt: new Date().toISOString(),
    uidCounter,
    summary: {
      round: state.round,
      maxRounds: state.maxRounds,
      phaseLabel: phaseLabels[state.phase] || state.phase,
      playersSummary: state.players.map(p => `${p.name} (${p.pb} PB, ${p.hp}/${p.maxHp} PV)`).join(' • ')
    },
    logHtml: logEl ? logEl.innerHTML : '',
    state: cleanState
  };
}

function autoSaveCurrentGame() {
  if (state.phase === 'SETUP' || !state.players || state.players.length === 0) return;
  try {
    const payload = buildSavePayload();
    localStorage.setItem('dragonForja_save_auto', JSON.stringify(payload));
  } catch (err) {
    console.warn('No se pudo autoguardar en localStorage:', err);
  }
}

function applySavePayload(payload) {
  if (!payload || !payload.state || !Array.isArray(payload.state.players)) {
    alert('El archivo o partida guardada no es válido.');
    return false;
  }

  uidCounter = Math.max(uidCounter, Number(payload.uidCounter) || 100);
  const s = payload.state;

  state.setupCount = s.setupCount || s.players.length;
  state.setupPlayers = s.setupPlayers || state.setupPlayers;
  state.round = s.round || 1;
  state.maxRounds = s.maxRounds || 5;
  state.phase = s.phase === 'GUARDIAN_REVEAL' ? 'DRAFT' : (s.phase || 'DRAFT');
  state.players = s.players.map(p => ({
    ...p,
    gems: typeof p.gems === 'number' ? p.gems : 3,
    gemsSpent: typeof p.gemsSpent === 'number' ? p.gemsSpent : 0,
    torsos: Array.isArray(p.torsos) ? [...p.torsos] : []
  }));
  ensureAllPlayersHaveTorsos();
  state.inspectedPlayerIndex = s.inspectedPlayerIndex || 0;
  state.roundMatchups = Array.isArray(s.roundMatchups) && s.roundMatchups.length > 0
    ? s.roundMatchups
    : buildRoundMatchups();
  state.statsHistory = Array.isArray(s.statsHistory) ? s.statsHistory : [];
  state.draft = s.draft;
  state.combat = s.combat;
  state.winner = s.winner || null;
  state.tiebreakerLog = s.tiebreakerLog || [];

  document.getElementById('setupScreen').classList.add('hidden');
  document.getElementById('gameContainer').classList.remove('hidden');

  const logEl = document.getElementById('gameLog');
  if (logEl) {
    logEl.innerHTML = payload.logHtml || '';
  }
  addLog(`📂 <strong>Partida cargada</strong> (Ronda ${state.round}/${state.maxRounds}).`);

  renderAll();
  return true;
}

function showSaveFeedback(msg) {
  const fb = document.getElementById('saveLoadFeedback');
  if (!fb) return;
  fb.textContent = msg;
  fb.classList.remove('hidden');
  setTimeout(() => {
    fb.classList.add('hidden');
  }, 3200);
}

function renderSaveSlotsList() {
  const listEl = document.getElementById('saveSlotsList');
  if (!listEl) return;
  listEl.innerHTML = '';

  const canSaveNow = state.phase !== 'SETUP' && state.players && state.players.length > 0;

  SAVE_SLOTS.forEach(slot => {
    let savedData = null;
    try {
      const raw = localStorage.getItem(slot.key);
      if (raw) savedData = JSON.parse(raw);
    } catch (e) {
      savedData = null;
    }

    const row = document.createElement('div');
    row.className = `save-slot-row ${savedData ? 'has-data' : ''}`;

    let infoHtml = '';
    if (savedData && savedData.summary) {
      const dateStr = new Date(savedData.savedAt).toLocaleString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
      infoHtml = `
        <div class="save-slot-title">${slot.label}</div>
        <div class="save-slot-meta">Ronda ${savedData.summary.round}/${savedData.summary.maxRounds} — <strong>${savedData.summary.phaseLabel}</strong></div>
        <div class="save-slot-sub">${savedData.summary.playersSummary}</div>
        <div class="save-slot-sub">🕒 Guardado: ${dateStr}</div>
      `;
    } else {
      infoHtml = `
        <div class="save-slot-title">${slot.label}</div>
        <div class="save-slot-sub">Vacía — Sin partida guardada</div>
      `;
    }

    row.innerHTML = `
      <div class="save-slot-info">${infoHtml}</div>
      <div class="save-slot-actions">
        ${!slot.isAuto ? `
          <button class="btn btn-primary btn-sm btn-slot-save" ${!canSaveNow ? 'disabled title="Inicia una partida primero para poder guardar"' : ''}>
            💾 Guardar aquí
          </button>
        ` : ''}
        <button class="btn btn-secondary btn-sm btn-slot-load" ${!savedData ? 'disabled' : ''}>
          📂 Cargar
        </button>
        <button class="btn btn-danger btn-sm btn-slot-delete" ${!savedData ? 'disabled' : ''} title="Borrar esta ranura">
          🗑️
        </button>
      </div>
    `;

    const saveBtn = row.querySelector('.btn-slot-save');
    if (saveBtn && canSaveNow) {
      saveBtn.onclick = () => {
        const payload = buildSavePayload();
        localStorage.setItem(slot.key, JSON.stringify(payload));
        showSaveFeedback(`✅ Partida guardada correctamente en ${slot.label}.`);
        renderSaveSlotsList();
      };
    }

    const loadBtn = row.querySelector('.btn-slot-load');
    if (loadBtn && savedData) {
      loadBtn.onclick = () => {
        if (applySavePayload(savedData)) {
          document.getElementById('saveLoadModal').classList.add('hidden');
        }
      };
    }

    const delBtn = row.querySelector('.btn-slot-delete');
    if (delBtn && savedData) {
      delBtn.onclick = () => {
        localStorage.removeItem(slot.key);
        showSaveFeedback(`🗑️ Se ha vaciado ${slot.label}.`);
        renderSaveSlotsList();
      };
    }

    listEl.appendChild(row);
  });

  const exportBtn = document.getElementById('btnExportSaveFile');
  if (exportBtn) {
    exportBtn.disabled = !canSaveNow;
  }
}

function openSaveLoadModal() {
  renderSaveSlotsList();
  document.getElementById('saveLoadModal').classList.remove('hidden');
}

function exportSaveToFile() {
  if (state.phase === 'SETUP' || !state.players || state.players.length === 0) return;
  const payload = buildSavePayload();
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `dragones-de-forja-ronda-${state.round}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showSaveFeedback(`⬇️ Archivo dragones-de-forja-ronda-${state.round}.json descargado.`);
}

function importSaveFromFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const payload = JSON.parse(e.target.result);
      if (applySavePayload(payload)) {
        document.getElementById('saveLoadModal').classList.add('hidden');
      }
    } catch (err) {
      alert('No se pudo leer el archivo .json de partida guardada.');
    }
  };
  reader.readAsText(file);
}

// ============================================================================
// INICIALIZACIÓN Y EVENTOS DOM
// ============================================================================
window.addEventListener('DOMContentLoaded', () => {
  // Botones de cantidad de jugadores en configuración
  document.querySelectorAll('.count-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.count-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.setupCount = Number(btn.dataset.count);
      state.setupPlayers = buildRandomizedSetupPlayers(state.setupCount);
      renderSetupScreen();
    });
  });

  document.getElementById('btnStartGame').addEventListener('click', startNewGame);

  const btnToggleSetupDeckSummary = document.getElementById('btnToggleSetupDeckSummary');
  const setupDeckSummaryEl = document.getElementById('setupDeckSummary');
  if (btnToggleSetupDeckSummary && setupDeckSummaryEl) {
    btnToggleSetupDeckSummary.addEventListener('click', () => {
      const isHidden = setupDeckSummaryEl.classList.toggle('hidden');
      btnToggleSetupDeckSummary.innerHTML = isHidden
        ? '📦 Ver composición del mazo ▼'
        : '📦 Ocultar composición del mazo ▲';
    });
  }

  document.getElementById('btnNewGame').addEventListener('click', () => {
    state.phase = 'SETUP';
    state.setupPlayers = buildRandomizedSetupPlayers(state.setupCount);
    document.getElementById('gameContainer').classList.add('hidden');
    document.getElementById('setupScreen').classList.remove('hidden');
    renderSetupScreen();
  });

  // Modal de Guardar / Cargar Partida
  const saveLoadModal = document.getElementById('saveLoadModal');
  document.getElementById('btnSaveLoad').addEventListener('click', openSaveLoadModal);
  document.getElementById('btnSetupLoadGame').addEventListener('click', openSaveLoadModal);
  document.getElementById('btnCloseSaveLoadModal').addEventListener('click', () => {
    saveLoadModal.classList.add('hidden');
  });
  document.getElementById('btnExportSaveFile').addEventListener('click', exportSaveToFile);
  const saveFileInput = document.getElementById('saveFileInput');
  document.getElementById('btnImportSaveFile').addEventListener('click', () => {
    saveFileInput.value = '';
    saveFileInput.click();
  });
  saveFileInput.addEventListener('change', e => {
    if (e.target.files && e.target.files[0]) {
      importSaveFromFile(e.target.files[0]);
    }
  });

  // Modal de Rueda Elemental y Reglas
  const rulesModal = document.getElementById('rulesModal');
  document.getElementById('btnElementWheel').addEventListener('click', () => {
    rulesModal.classList.remove('hidden');
  });
  document.getElementById('btnCloseRulesModal').addEventListener('click', () => {
    rulesModal.classList.add('hidden');
  });

  // Botón Leyenda: Mostrar / Ocultar textos de efecto (part-card-effect)
  const btnToggleCardLegend = document.getElementById('btnToggleCardLegend');
  if (btnToggleCardLegend) {
    btnToggleCardLegend.addEventListener('click', () => {
      const showing = document.body.classList.toggle('show-card-effects');
      btnToggleCardLegend.classList.toggle('btn-accent', showing);
      btnToggleCardLegend.classList.toggle('btn-secondary', !showing);
    });
  }

  // Modal de Comodines
  const redeemWildBtn = document.getElementById('btnRedeemWildcard');
  if (redeemWildBtn) {
    redeemWildBtn.addEventListener('click', () => openWildcardModal(state.inspectedPlayerIndex));
  }
  document.getElementById('btnCloseWildcardModal').addEventListener('click', () => {
    document.getElementById('wildcardModal').classList.add('hidden');
  });

  // Cerrar modal de zona llena
  document.getElementById('btnCloseSlotFullModal').addEventListener('click', () => {
    if (typeof currentSlotFullCancelHandler === 'function') {
      currentSlotFullCancelHandler();
    } else {
      document.getElementById('slotFullModal').classList.add('hidden');
    }
  });

  // Minimizar / Expandir panel de Registro
  const logPanelEl = document.getElementById('logPanel');
  const logHeaderToggleEl = document.getElementById('logHeaderToggle');
  const btnToggleLogEl = document.getElementById('btnToggleLog');
  if (logPanelEl && logHeaderToggleEl) {
    logHeaderToggleEl.addEventListener('click', () => {
      const isMin = logPanelEl.classList.toggle('minimized');
      if (btnToggleLogEl) {
        btnToggleLogEl.innerHTML = isMin ? '➕ Mostrar' : '➖ Minimizar';
      }
    });
  }

  // Atajo de teclado: pulsar Enter acciona el botón de Confirmar activo en pantalla
  window.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    const anyModalOpen = ['wildcardModal', 'rulesModal', 'slotFullModal', 'saveLoadModal'].some(id => {
      const el = document.getElementById(id);
      return el && !el.classList.contains('hidden');
    });
    if (anyModalOpen) return;

    if (state.phase === 'SETUP') {
      const startBtn = document.getElementById('btnStartGame');
      if (startBtn) {
        e.preventDefault();
        startBtn.click();
      }
      return;
    }

    // Ignorar si está escribiendo en un input o select fuera de SETUP
    if (document.activeElement && ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
      return;
    }

    if (state.phase === 'GUARDIAN_REVEAL') {
      const revBtn = document.getElementById('btnGuardianRevealAction');
      if (revBtn) {
        e.preventDefault();
        revBtn.click();
      }
    } else if (state.phase === 'DRAFT') {
      const aiBtn = document.querySelector('.btn-ai-confirm');
      if (aiBtn) {
        e.preventDefault();
        aiBtn.click();
        return;
      }
      const disputePassBtn = document.querySelector('.btn-dispute-pass');
      if (disputePassBtn) {
        e.preventDefault();
        disputePassBtn.click();
      }
    } else if (state.phase === 'COMBAT') {
      const confirmSelectors = [
        '#btnRevealBetOptions',
        '#btnStartCombatAfterBets',
        '#btnAiRollAtk',
        '#btnConfirmAtk',
        '#btnProceedDef',
        '#btnAiRollDef',
        '#btnConfirmDef',
        '#btnConfirmDefenseWear',
        '#btnConfirmSacrifice',
        '#btnNextCombat'
      ];
      for (const sel of confirmSelectors) {
        const btn = document.querySelector(sel);
        if (btn) {
          e.preventDefault();
          btn.click();
          break;
        }
      }
    }
  });

  ['fuego', 'hielo', 'rayo', 'viento'].forEach(k => {
    const img = new Image();
    img.src = `intro_dragon_${k}.png`;
  });
  initEquippedCardHoverZoom();
  renderSetupScreen();
});
