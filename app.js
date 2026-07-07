const board = document.getElementById("board");
const turnText = document.getElementById("turnText");
const actionsText = document.getElementById("actionsText");
const selectedText = document.getElementById("selectedText");
const messageText = document.getElementById("messageText");
const playerStatsBox = document.getElementById("playerStatsBox");

const rulesBtn = document.getElementById("rulesBtn");
const rulesBox = document.getElementById("rulesBox");

const pvpBtn = document.getElementById("pvpBtn");
const cpuBtn = document.getElementById("cpuBtn");
const modeText = document.getElementById("modeText");

const coinBtn = document.getElementById("coinBtn");
const takeBallBtn = document.getElementById("takeBallBtn");
const stealBtn = document.getElementById("stealBtn");
const passBtn = document.getElementById("passBtn");
const shootBtn = document.getElementById("shootBtn");
const endTurnBtn = document.getElementById("endTurnBtn");

const coinDecisionBox = document.getElementById("coinDecisionBox");
const coinDecisionText = document.getElementById("coinDecisionText");
const startMeBtn = document.getElementById("startMeBtn");
const startRivalBtn = document.getElementById("startRivalBtn");

const redScoreText = document.getElementById("redScore");
const blueScoreText = document.getElementById("blueScore");

const diceOverlay = document.getElementById("diceOverlay");
const diceTitle = document.getElementById("diceTitle");
const diceSubtitle = document.getElementById("diceSubtitle");
const diceNameA = document.getElementById("diceNameA");
const diceA = document.getElementById("diceA");
const diceStatA = document.getElementById("diceStatA");
const diceTotalA = document.getElementById("diceTotalA");
const diceSideB = document.getElementById("diceSideB");
const diceNameB = document.getElementById("diceNameB");
const diceB = document.getElementById("diceB");
const diceStatB = document.getElementById("diceStatB");
const diceTotalB = document.getElementById("diceTotalB");
const diceRollBtn = document.getElementById("diceRollBtn");
const diceAcceptBtn = document.getElementById("diceAcceptBtn");
const diceFinalText = document.getElementById("diceFinalText");

const cinematicOverlay = document.getElementById("cinematicOverlay");
const cinematicTitle = document.getElementById("cinematicTitle");
const cinematicSubtitle = document.getElementById("cinematicSubtitle");
const cinematicScene = document.getElementById("cinematicScene");
const cinematicContinueBtn = document.getElementById("cinematicContinueBtn");

const rows = ["A", "B", "C", "D", "E"];
const cols = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

let currentTurn = null;
let selectedPlayerId = null;
let actionsLeft = 2;
let coinWinner = null;
let isPassing = false;
let passFromPlayerId = null;

let gameMode = "pvp";
let humanTeam = "red";
let computerTeam = "blue";
let isComputerThinking = false;
let diceIsOpen = false;
let cinematicIsOpen = false;

const CPU_THINK_DELAY = 250;
const CPU_AUTO_DICE_DELAY = 250;
const DICE_ANIMATION_TIME = 650;
const CINEMATIC_AUTO_CLOSE_DELAY = 900;

let score = {
  red: 0,
  blue: 0
};

let ballPosition = {
  row: "C",
  col: 6
};

let ballOwnerId = null;
let movedThisTurn = [];
let conductionUsedThisTurn = [];

const initialPlayers = [
  {
    id: "rp",
    name: "Portero Rojo",
    label: "RP",
    team: "red",
    role: "portero",
    row: "C",
    col: 1,
    vel: 2,
    ctrl: 2,
    pat: 2,
    def: 3,
    special: "manos_firmes"
  },
  {
    id: "rm",
    name: "Medio Rojo",
    label: "RM",
    team: "red",
    role: "medio",
    row: "B",
    col: 4,
    vel: 3,
    ctrl: 4,
    pat: 3,
    def: 3,
    special: "pase_fino"
  },
  {
    id: "rd",
    name: "Delantero Rojo",
    label: "RD",
    team: "red",
    role: "delantero",
    row: "D",
    col: 4,
    vel: 3,
    ctrl: 3,
    pat: 5,
    def: 1,
    special: "conduccion"
  },
  {
    id: "ap",
    name: "Portero Azul",
    label: "AP",
    team: "blue",
    role: "portero",
    row: "C",
    col: 11,
    vel: 2,
    ctrl: 2,
    pat: 2,
    def: 3,
    special: "manos_firmes"
  },
  {
    id: "am",
    name: "Medio Azul",
    label: "AM",
    team: "blue",
    role: "medio",
    row: "B",
    col: 8,
    vel: 3,
    ctrl: 4,
    pat: 3,
    def: 3,
    special: "pase_fino"
  },
  {
    id: "ad",
    name: "Delantero Azul",
    label: "AD",
    team: "blue",
    role: "delantero",
    row: "D",
    col: 8,
    vel: 3,
    ctrl: 3,
    pat: 5,
    def: 1,
    special: "conduccion"
  }
];

let players = clonePlayers(initialPlayers);

function clonePlayers(list) {
  return list.map((player) => ({ ...player }));
}

function createBoard() {
  board.innerHTML = "";

  rows.forEach((row) => {
    cols.forEach((col) => {
      const cell = document.createElement("div");

      cell.classList.add("cell");
      cell.dataset.row = row;
      cell.dataset.col = col;
      cell.dataset.coord = `${row}${col}`;

      if (col === 1 || col === 2 || col === 10 || col === 11) {
        cell.classList.add("shooting-zone");
      }

      if (col === 2 || col === 10) {
        cell.classList.add("shooting-line-start");
      }

      if (col === 1 || col === 11) {
        cell.classList.add("shooting-line-end");
      }

      cell.addEventListener("click", () => handleCellClick(row, col));

      board.appendChild(cell);
    });
  });

  addCourtOverlay();
}

function addCourtOverlay() {
  const overlay = document.createElement("div");
  overlay.classList.add("court-overlay");

  overlay.innerHTML = `
    <div class="center-line"></div>
    <div class="center-circle"></div>
    <div class="center-spot"></div>

    <div class="penalty-left"></div>
    <div class="penalty-right"></div>

    <div class="goal-box-left"></div>
    <div class="goal-box-right"></div>

    <div class="penalty-spot-left"></div>
    <div class="penalty-spot-right"></div>

    <div class="visual-goal-left"></div>
    <div class="visual-goal-right"></div>
  `;

  board.appendChild(overlay);
}

function renderGame() {
  createBoard();

  players.forEach((player) => {
    const cell = getCell(player.row, player.col);

    const playerEl = document.createElement("div");
    playerEl.classList.add("player", player.team);
    playerEl.textContent = player.label;

    if (player.id === selectedPlayerId) {
      playerEl.classList.add("selected");
    }

    if (movedThisTurn.includes(player.id)) {
      playerEl.classList.add("moved");
    }

    if (conductionUsedThisTurn.includes(player.id)) {
      playerEl.classList.add("special-used");
    }

    if (player.id === ballOwnerId) {
      playerEl.classList.add("ball-owner");
    }

    playerEl.addEventListener("click", (event) => {
      event.stopPropagation();
      selectPlayer(player.id);
    });

    cell.appendChild(playerEl);
  });

  renderBall();

  turnText.textContent = currentTurn
    ? `Turno: ${currentTurn === "red" ? "Rojo" : "Azul"}`
    : "Turno: pendiente de volado";

  actionsText.textContent = currentTurn
    ? `Acciones restantes: ${actionsLeft}`
    : "Acciones restantes: 2";

  redScoreText.textContent = score.red;
  blueScoreText.textContent = score.blue;

  const selectedPlayer = getSelectedPlayer();

  selectedText.textContent = selectedPlayer
    ? `Jugador seleccionado: ${selectedPlayer.name}`
    : "Jugador seleccionado: ninguno";

  renderPlayerStats(selectedPlayer);
  updateModeUI();
  updateButtons();
  checkComputerTurn();
}

function renderBall() {
  let ballCell;

  if (ballOwnerId) {
    const owner = players.find((player) => player.id === ballOwnerId);
    ballCell = getCell(owner.row, owner.col);
  } else {
    ballCell = getCell(ballPosition.row, ballPosition.col);
  }

  const ballEl = document.createElement("div");
  ballEl.classList.add("ball");
  ballCell.appendChild(ballEl);
}

function renderPlayerStats(player) {
  if (!player) {
    playerStatsBox.innerHTML = `<p>Selecciona una pieza para ver sus stats.</p>`;
    return;
  }

  const teamName = player.team === "red" ? "Rojo" : "Azul";
  const hasBall = player.id === ballOwnerId ? "Sí" : "No";
  const moved = movedThisTurn.includes(player.id) ? "Sí" : "No";
  const specialName = getSpecialName(player.special);

  playerStatsBox.innerHTML = `
    <p class="name">${player.name}</p>
    <p>Equipo: ${teamName} | Rol: ${capitalize(player.role)}</p>
    <p>Trae balón: ${hasBall} | Ya se movió: ${moved}</p>
    <p class="special">Habilidad: ${specialName}</p>

    <div class="stat-line">
      <div class="stat-pill"><strong>VEL</strong> ${player.vel}</div>
      <div class="stat-pill"><strong>CTRL</strong> ${player.ctrl}</div>
      <div class="stat-pill"><strong>PAT</strong> ${player.pat}</div>
      <div class="stat-pill"><strong>DEF</strong> ${player.def}</div>
    </div>
  `;
}

function getSpecialName(special) {
  if (special === "manos_firmes") {
    return "Manos firmes: si empata en atajada, ataja.";
  }

  if (special === "pase_fino") {
    return "Pase fino: +1 al hacer pases.";
  }

  if (special === "conduccion") {
    return "Conducción: puede moverse 2 veces si trae balón.";
  }

  return "Sin habilidad.";
}

function updateModeUI() {
  modeText.textContent = gameMode === "cpu"
    ? "Modo actual: 1 vs COM. Tú eres Rojo, la COM es Azul."
    : "Modo actual: 1 vs 1";

  pvpBtn.classList.toggle("mode-active", gameMode === "pvp");
  cpuBtn.classList.toggle("mode-active", gameMode === "cpu");

  const modeLocked = currentTurn !== null || coinWinner !== null;
  pvpBtn.disabled = modeLocked;
  cpuBtn.disabled = modeLocked;
}

function updateButtons() {
  const selectedPlayer = getSelectedPlayer();

  const gameStarted = currentTurn !== null;
  const canCoinToss = !currentTurn && !coinWinner;
  const cpuIsPlaying = isComputerTurn();

  const canUseSelectedPlayer =
    selectedPlayer &&
    selectedPlayer.team === currentTurn &&
    actionsLeft > 0 &&
    !cpuIsPlaying;

  const selectedHasBall =
    selectedPlayer &&
    selectedPlayer.id === ballOwnerId;

  const canTakeLoose =
    canUseSelectedPlayer &&
    ballOwnerId === null &&
    isPlayerNearLooseBall(selectedPlayer);

  const canSteal =
    canUseSelectedPlayer &&
    getAdjacentEnemyWithBall(selectedPlayer) !== null;

  coinBtn.disabled = !canCoinToss;
  takeBallBtn.disabled = !gameStarted || !canTakeLoose;
  stealBtn.disabled = !gameStarted || !canSteal;
  passBtn.disabled = !gameStarted || !canUseSelectedPlayer || !selectedHasBall;
  shootBtn.disabled = !gameStarted || !canUseSelectedPlayer || !selectedHasBall || !isInShootingZone(selectedPlayer);
  endTurnBtn.disabled = !gameStarted || cpuIsPlaying;

  startMeBtn.disabled = !coinWinner || currentTurn !== null;
  startRivalBtn.disabled = !coinWinner || currentTurn !== null;

  if (isPassing) {
    passBtn.classList.add("secondary-active");
  } else {
    passBtn.classList.remove("secondary-active");
  }
}


function shouldAutoRollDice() {
  return isComputerThinking || isComputerTurn();
}

function requestDiceRoll(config) {
  return new Promise((resolve) => {
    diceIsOpen = true;

    const left = config.left;
    const right = config.right || null;
    const autoRoll = config.autoRoll ?? shouldAutoRollDice();

    diceTitle.textContent = config.title || "Dados";
    diceSubtitle.textContent = config.subtitle || "Dale click para lanzar.";

    diceNameA.textContent = left.name;
    diceStatA.textContent = `${left.label} ${left.value}`;
    diceA.textContent = "🎲";
    diceA.classList.remove("rolling");
    diceTotalA.textContent = "Total: -";

    if (right) {
      diceSideB.classList.remove("hidden");
      diceNameB.textContent = right.name;
      diceStatB.textContent = `${right.label} ${right.value}`;
      diceB.textContent = "🎲";
      diceB.classList.remove("rolling");
      diceTotalB.textContent = "Total: -";
    } else {
      diceSideB.classList.add("hidden");
    }

    diceRollBtn.classList.remove("hidden");
    diceRollBtn.disabled = false;
    diceRollBtn.textContent = autoRoll ? "🎲 La COM lanza..." : "🎲 Lanzar dados";

    diceAcceptBtn.classList.add("hidden");
    diceAcceptBtn.disabled = true;
    diceAcceptBtn.onclick = null;

    diceFinalText.textContent = autoRoll
      ? "La COM va a lanzar los dados."
      : "Dale click al dado para resolver la jugada.";

    diceOverlay.classList.remove("hidden");

    const closeDice = (result) => {
      diceOverlay.classList.add("hidden");
      diceIsOpen = false;
      diceRollBtn.onclick = null;
      diceAcceptBtn.onclick = null;
      resolve(result);
    };

    const finishRoll = () => {
      diceRollBtn.disabled = true;
      diceRollBtn.onclick = null;
      diceAcceptBtn.classList.add("hidden");
      diceFinalText.textContent = "Rodando...";
      diceA.classList.add("rolling");
      if (right) diceB.classList.add("rolling");

      const interval = setInterval(() => {
        diceA.textContent = rollDice();
        if (right) diceB.textContent = rollDice();
      }, 70);

      setTimeout(() => {
        clearInterval(interval);

        const leftRoll = rollDice();
        const rightRoll = right ? rollDice() : null;
        const leftTotal = left.value + leftRoll;
        const rightTotal = right ? right.value + rightRoll : null;

        diceA.classList.remove("rolling");
        diceA.textContent = leftRoll;
        diceTotalA.textContent = `Total: ${left.value} + ${leftRoll} = ${leftTotal}`;

        if (right) {
          diceB.classList.remove("rolling");
          diceB.textContent = rightRoll;
          diceTotalB.textContent = `Total: ${right.value} + ${rightRoll} = ${rightTotal}`;
        }

        if (right) {
          if (leftTotal > rightTotal) diceFinalText.textContent = `${left.name} gana la tirada.`;
          else if (rightTotal > leftTotal) diceFinalText.textContent = `${right.name} gana la tirada.`;
          else diceFinalText.textContent = "Empate en la tirada.";
        } else {
          diceFinalText.textContent = `${left.name}: total ${leftTotal}.`;
        }

        const result = {
          leftRoll,
          rightRoll,
          leftTotal,
          rightTotal
        };

        if (autoRoll) {
          setTimeout(() => closeDice(result), 350);
        } else {
          diceRollBtn.classList.add("hidden");
          diceAcceptBtn.classList.remove("hidden");
          diceAcceptBtn.disabled = false;
          diceAcceptBtn.textContent = "Aceptar";
          diceFinalText.textContent += " Revisa la tirada y pulsa Aceptar.";
          diceAcceptBtn.onclick = () => closeDice(result);
        }
      }, DICE_ANIMATION_TIME);
    };

    diceRollBtn.onclick = finishRoll;

    if (autoRoll) {
      setTimeout(finishRoll, CPU_AUTO_DICE_DELAY);
    }
  });
}


function showCinematic(type, details = {}) {
  return new Promise((resolve) => {
    if (!cinematicOverlay || !cinematicScene) {
      resolve();
      return;
    }

    cinematicIsOpen = true;

    const autoClose = details.autoClose ?? shouldAutoRollDice();
    const data = getCinematicData(type, details);

    cinematicTitle.textContent = data.title;
    cinematicSubtitle.textContent = data.subtitle;
    cinematicScene.className = `cinematic-scene ${data.sceneClass}`;
    cinematicScene.innerHTML = buildCinematicScene(data);

    cinematicContinueBtn.classList.toggle("hidden", autoClose);
    cinematicContinueBtn.disabled = false;
    cinematicContinueBtn.textContent = "Continuar";
    cinematicOverlay.classList.remove("hidden");

    const closeCinematic = () => {
      cinematicOverlay.classList.add("hidden");
      cinematicContinueBtn.onclick = null;
      cinematicIsOpen = false;
      resolve();
    };

    cinematicContinueBtn.onclick = closeCinematic;

    if (autoClose) {
      setTimeout(closeCinematic, CINEMATIC_AUTO_CLOSE_DELAY);
    }
  });
}

function getCinematicData(type, details) {
  const actorName = details.actorName || "Jugador";
  const targetName = details.targetName || "Rival";

  const catalog = {
    pass_success: {
      title: "Pase completo",
      subtitle: `${actorName} conectó la jugada con ${targetName}.`,
      tag: "PASE",
      sceneClass: "pass_success",
      impact: "TOCÓ",
      actorIcon: "👟",
      targetIcon: "🤝"
    },
    pass_failed: {
      title: "Pase fallido",
      subtitle: `${actorName} mandó el balón dividido.`,
      tag: "BALÓN SUELTO",
      sceneClass: "pass_failed",
      impact: "UFF",
      actorIcon: "👟",
      targetIcon: "?"
    },
    pass_intercepted: {
      title: "Intercepción",
      subtitle: `${targetName} leyó la línea y cortó el pase.`,
      tag: "CORTE",
      sceneClass: "pass_intercepted",
      impact: "CLACK",
      actorIcon: "👟",
      targetIcon: "🦵"
    },
    loose_ball: {
      title: "Balón suelto",
      subtitle: details.subtitle || "La pelota quedó viva en la cancha.",
      tag: "REBOTE",
      sceneClass: "loose_ball",
      impact: "REBOTE",
      actorIcon: "⚽",
      targetIcon: "!"
    },
    loose_claimed: {
      title: "Balón ganado",
      subtitle: `${actorName} llegó primero al balón dividido.`,
      tag: "POSESIÓN",
      sceneClass: "loose_claimed",
      impact: "MÍA",
      actorIcon: "🏃",
      targetIcon: "⚽"
    },
    steal_success: {
      title: "Robo limpio",
      subtitle: `${actorName} le quitó el balón a ${targetName}.`,
      tag: "ROBO",
      sceneClass: "steal_success",
      impact: "TAK",
      actorIcon: "🦵",
      targetIcon: "⚽"
    },
    steal_evaded: {
      title: "Se la escondió",
      subtitle: `${targetName} aguantó la presión de ${actorName}.`,
      tag: "CONTROL",
      sceneClass: "steal_evaded",
      impact: "NOPE",
      actorIcon: "🦵",
      targetIcon: "😮‍💨"
    },
    shot_goal: {
      title: "¡Golazo!",
      subtitle: `${actorName} la mandó a guardar.`,
      tag: "GOL",
      sceneClass: "shot_goal",
      impact: "GOL",
      actorIcon: "🔥",
      targetIcon: "🧤"
    },
    empty_goal: {
      title: "Portería vacía",
      subtitle: `${actorName} aprovechó que no había portero cubriendo.`,
      tag: "GOL DIRECTO",
      sceneClass: "empty_goal",
      impact: "GOL",
      actorIcon: "🔥",
      targetIcon: " "
    },
    shot_saved: {
      title: "Atajadón",
      subtitle: `${targetName} voló y apagó el grito de gol.`,
      tag: "ATAJADA",
      sceneClass: "shot_saved",
      impact: "PUF",
      actorIcon: "🔥",
      targetIcon: "🧤"
    },
    shot_blocked: {
      title: "Tiro bloqueado",
      subtitle: `${targetName} metió el cuerpo y desvió el disparo.`,
      tag: "BLOQUEO",
      sceneClass: "shot_blocked",
      impact: "BAM",
      actorIcon: "🔥",
      targetIcon: "🛡️"
    }
  };

  const data = catalog[type] || catalog.loose_ball;

  return {
    ...data,
    title: details.title || data.title,
    subtitle: details.subtitle || data.subtitle,
    actorTeam: details.actorTeam || "red",
    targetTeam: details.targetTeam || "blue",
    showTarget: details.showTarget !== false,
    showGoal: details.showGoal !== false
  };
}

function buildCinematicScene(data) {
  const targetClass = data.showTarget ? "" : "cinematic-hidden";
  const goalClass = data.showGoal ? "" : "cinematic-hidden";

  return `
    <div class="cinematic-field">
      <div class="cinematic-lines"></div>
      <div class="cinematic-goal ${goalClass}"></div>
      <div class="cinematic-player cinematic-actor ${data.actorTeam}"><span>${data.actorIcon}</span></div>
      <div class="cinematic-player cinematic-target ${data.targetTeam} ${targetClass}"><span>${data.targetIcon}</span></div>
      <div class="cinematic-ball-mini"></div>
      <div class="cinematic-impact">${data.impact}</div>
      <div class="cinematic-tag">${data.tag}</div>
    </div>
  `;
}

function setGameMode(mode) {
  if (currentTurn || coinWinner) {
    messageText.textContent = "El modo solo se puede cambiar antes del volado.";
    return;
  }

  gameMode = mode;

  messageText.textContent = mode === "cpu"
    ? "Modo 1 vs COM activado. Tú controlas Rojo y la COM controla Azul."
    : "Modo 1 vs 1 activado. Ambos equipos se juegan manual.";

  renderGame();
}

function isComputerTurn() {
  return gameMode === "cpu" && currentTurn === computerTeam;
}

function checkComputerTurn() {
  if (!isComputerTurn() || isComputerThinking || !currentTurn || diceIsOpen || cinematicIsOpen) {
    return;
  }

  isComputerThinking = true;

  setTimeout(async () => {
    try {
      await playComputerAction();
    } finally {
      isComputerThinking = false;
      if (isComputerTurn() && currentTurn) {
        checkComputerTurn();
      }
    }
  }, CPU_THINK_DELAY);
}

async function playComputerAction() {
  if (!isComputerTurn()) {
    renderGame();
    return;
  }

  if (actionsLeft <= 0) {
    endTurn();
    return;
  }

  messageText.textContent = "La COM está pensando...";

  const ballOwner = ballOwnerId ? players.find((player) => player.id === ballOwnerId) : null;

  if (ballOwner && ballOwner.team === computerTeam) {
    if (isInShootingZone(ballOwner)) {
      selectedPlayerId = ballOwner.id;
      await shootGoal();
      return;
    }

    const passTarget = findComputerPassTarget(ballOwner);

    if (passTarget) {
      selectedPlayerId = ballOwner.id;
      isPassing = true;
      passFromPlayerId = ballOwner.id;
      await tryPassTo(passTarget);
      return;
    }

    if (await computerMovePlayerToward(ballOwner, getTargetGoalForTeam(computerTeam))) {
      return;
    }

    endTurn();
    return;
  }

  const stealer = players.find((player) => {
    return player.team === computerTeam && getAdjacentEnemyWithBall(player);
  });

  if (stealer) {
    selectedPlayerId = stealer.id;
    await startStealBall();
    return;
  }

  if (!ballOwnerId) {
    const taker = players.find((player) => {
      return player.team === computerTeam && isPlayerNearLooseBall(player);
    });

    if (taker) {
      selectedPlayerId = taker.id;
      await startTakeBall();
      return;
    }
  }

  const target = ballOwner || ballPosition;
  const chaser = getClosestComputerPlayerTo(target);

  if (chaser && await computerMovePlayerToward(chaser, target)) {
    return;
  }

  endTurn();
}

function findComputerPassTarget(passer) {
  const teammates = players.filter((player) => {
    return player.team === passer.team && player.id !== passer.id;
  });

  const candidates = teammates.filter((receiver) => {
    const lineCells = getLineCellsBetween(passer.row, passer.col, receiver.row, receiver.col);

    if (!lineCells) {
      return false;
    }

    const blocker = getFirstBlockerOnLine(lineCells);

    if (blocker && blocker.team === passer.team) {
      return false;
    }

    const interceptor = getPassInterceptor(passer, receiver, lineCells);

    if (interceptor) {
      return false;
    }

    return isCloserToGoal(receiver, passer.team, passer);
  });

  candidates.sort((a, b) => {
    const distanceA = getDistanceToGoal(a, passer.team);
    const distanceB = getDistanceToGoal(b, passer.team);

    return distanceA - distanceB;
  });

  return candidates[0] || null;
}

function isCloserToGoal(receiver, team, passer) {
  return getDistanceToGoal(receiver, team) < getDistanceToGoal(passer, team);
}

function getDistanceToGoal(player, team) {
  const goal = getTargetGoalForTeam(team);

  return getDistance(player.row, player.col, goal.row, goal.col);
}

function getClosestComputerPlayerTo(target) {
  const targetRow = target.row;
  const targetCol = target.col;

  const computerPlayers = players.filter((player) => player.team === computerTeam);

  computerPlayers.sort((a, b) => {
    const distanceA = getDistance(a.row, a.col, targetRow, targetCol);
    const distanceB = getDistance(b.row, b.col, targetRow, targetCol);

    return distanceA - distanceB;
  });

  return computerPlayers[0] || null;
}

async function computerMovePlayerToward(player, target) {
  const alreadyMoved = movedThisTurn.includes(player.id);
  const canUseConduction = canPlayerUseConduction(player);

  if (alreadyMoved && !canUseConduction) {
    return false;
  }

  const possibleCells = getReachableCells(player);

  if (possibleCells.length === 0) {
    return false;
  }

  possibleCells.sort((a, b) => {
    const distanceA = getDistance(a.row, a.col, target.row, target.col);
    const distanceB = getDistance(b.row, b.col, target.row, target.col);

    if (distanceA !== distanceB) {
      return distanceA - distanceB;
    }

    return Math.random() - 0.5;
  });

  const bestCell = possibleCells[0];

  selectedPlayerId = player.id;
  await handleCellClick(bestCell.row, bestCell.col);

  return true;
}

function getReachableCells(player) {
  const cells = [];

  rows.forEach((row) => {
    cols.forEach((col) => {
      if (player.row === row && player.col === col) {
        return;
      }

      if (isOccupied(row, col)) {
        return;
      }

      const distance = getDistance(player.row, player.col, row, col);

      if (distance <= player.vel) {
        cells.push({ row, col });
      }
    });
  });

  return cells;
}

function getCell(row, col) {
  return document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
}

function coinToss() {
  if (currentTurn) {
    messageText.textContent = "El volado ya se hizo. Ya está corriendo la reta.";
    return;
  }

  if (coinWinner) {
    messageText.textContent = "El volado ya salió. Elige quién empieza.";
    return;
  }

  coinBtn.disabled = true;
  messageText.innerHTML = `<span class="coin-spin">🪙</span> La moneda va en el aire...`;

  setTimeout(() => {
    const result = Math.random() < 0.5 ? "red" : "blue";

    coinWinner = result;
    selectedPlayerId = null;
    actionsLeft = 2;
    movedThisTurn = [];
    conductionUsedThisTurn = [];

    coinDecisionBox.classList.remove("hidden");

    coinDecisionText.textContent =
      result === "red"
        ? "Ganó Rojo el volado. ¿Quién empieza?"
        : "Ganó Azul el volado. ¿Quién empieza?";

    messageText.textContent =
      result === "red"
        ? "Volado: ganó el equipo rojo."
        : "Volado: ganó el equipo azul.";

    renderGame();
  }, 1200);
}

function chooseCoinDecision(winnerStarts) {
  if (!coinWinner) {
    messageText.textContent = "Primero haz el volado.";
    return;
  }

  currentTurn = winnerStarts ? coinWinner : getOpponentTeam(coinWinner);

  coinDecisionBox.classList.add("hidden");
  coinBtn.disabled = true;
  actionsLeft = 2;
  selectedPlayerId = null;
  movedThisTurn = [];
  conductionUsedThisTurn = [];

  messageText.textContent =
    currentTurn === "red"
      ? "Empieza el equipo rojo."
      : gameMode === "cpu"
        ? "Empieza Azul. La COM toma el control."
        : "Empieza el equipo azul.";

  renderGame();
}

async function selectPlayer(playerId) {
  const player = players.find((item) => item.id === playerId);

  if (!player) {
    return;
  }

  if (isPassing) {
    await tryPassTo(player);
    return;
  }

  selectedPlayerId = playerId;

  if (!currentTurn) {
    messageText.textContent = "Puedes ver stats, pero primero haz el volado para jugar.";
    renderGame();
    return;
  }

  if (isComputerTurn()) {
    messageText.textContent = `${player.name}: stats visibles. Ahorita está jugando la COM.`;
    renderGame();
    return;
  }

  if (player.team !== currentTurn) {
    messageText.textContent = `${player.name}: stats visibles. No es tu turno para moverlo.`;
    renderGame();
    return;
  }

  if (player.id === ballOwnerId) {
    if (isInShootingZone(player)) {
      messageText.textContent = `${player.name} trae el balón y está en zona azul. Puede pasar, tirar o moverse.`;
    } else {
      messageText.textContent = `${player.name} trae el balón. Puede moverse o pasar. Para tirar debe entrar a la zona azul.`;
    }
  } else {
    const enemyWithBall = getAdjacentEnemyWithBall(player);

    if (enemyWithBall) {
      messageText.textContent = `${player.name} está pegado a ${enemyWithBall.name}. Puede intentar robar balón.`;
    } else {
      messageText.textContent = `Seleccionaste a ${player.name}.`;
    }
  }

  renderGame();
}

async function handleCellClick(row, col) {
  if (!currentTurn) {
    messageText.textContent = "Primero haz el volado.";
    return;
  }

  if (isComputerTurn() && !isComputerThinking) {
    messageText.textContent = "Es turno de la COM.";
    return;
  }

  if (isPassing) {
    messageText.textContent = "Estás en modo pase. Selecciona un compañero para recibir.";
    return;
  }

  if (actionsLeft <= 0) {
    messageText.textContent = "Ya no tienes acciones. Termina el turno.";
    return;
  }

  const selectedPlayer = getSelectedPlayer();

  if (!selectedPlayer) {
    messageText.textContent = "Primero selecciona un jugador.";
    return;
  }

  if (selectedPlayer.team !== currentTurn) {
    messageText.textContent = "Ese jugador no es de tu equipo en este turno.";
    return;
  }

  const alreadyMoved = movedThisTurn.includes(selectedPlayer.id);
  const canUseConduction = canPlayerUseConduction(selectedPlayer);

  if (alreadyMoved && !canUseConduction) {
    messageText.textContent = `${selectedPlayer.name} ya se movió este turno. Usa otra pieza o termina turno.`;
    return;
  }

  if (isOccupied(row, col)) {
    messageText.textContent = "Esa casilla está ocupada.";
    return;
  }

  const distance = getDistance(selectedPlayer.row, selectedPlayer.col, row, col);

  if (distance > selectedPlayer.vel) {
    messageText.textContent = `Muy lejos. ${selectedPlayer.name} solo mueve ${selectedPlayer.vel} casillas.`;
    return;
  }

  selectedPlayer.row = row;
  selectedPlayer.col = col;
  actionsLeft--;

  if (!alreadyMoved) {
    movedThisTurn.push(selectedPlayer.id);
  } else if (canUseConduction) {
    conductionUsedThisTurn.push(selectedPlayer.id);
  }

  if (selectedPlayer.id === ballOwnerId) {
    ballPosition.row = row;
    ballPosition.col = col;

    if (alreadyMoved && canUseConduction) {
      messageText.textContent = `${selectedPlayer.name} usó Conducción y avanzó otra vez con el balón a ${row}${col}.`;
    } else {
      messageText.textContent = `${selectedPlayer.name} avanzó con el balón a ${row}${col}.`;
    }
  } else {
    messageText.textContent = `${selectedPlayer.name} se movió a ${row}${col}.`;
  }

  if (
    ballOwnerId === null &&
    selectedPlayer.row === ballPosition.row &&
    selectedPlayer.col === ballPosition.col
  ) {
    ballOwnerId = selectedPlayer.id;
    messageText.textContent = `${selectedPlayer.name} tomó el balón.`;
  }

  const enemyWithBall = getAdjacentEnemyWithBall(selectedPlayer);

  if (enemyWithBall && actionsLeft > 0) {
    messageText.textContent += ` ${selectedPlayer.name} quedó junto a ${enemyWithBall.name}. Usa Robar balón si quieres disputar.`;
  }

  if (actionsLeft === 0) {
    messageText.textContent += " Ya no tienes acciones.";
  }

  renderGame();
}

function canPlayerUseConduction(player) {
  return (
    player.special === "conduccion" &&
    player.id === ballOwnerId &&
    movedThisTurn.includes(player.id) &&
    !conductionUsedThisTurn.includes(player.id)
  );
}

async function startTakeBall() {
  if (!currentTurn) {
    messageText.textContent = "Primero haz el volado.";
    return;
  }

  if (isComputerTurn() && !isComputerThinking) {
    messageText.textContent = "Es turno de la COM.";
    return;
  }

  if (actionsLeft <= 0) {
    messageText.textContent = "Ya no tienes acciones. Termina el turno.";
    return;
  }

  const selectedPlayer = getSelectedPlayer();

  if (!selectedPlayer) {
    messageText.textContent = "Primero selecciona un jugador.";
    return;
  }

  if (selectedPlayer.team !== currentTurn) {
    messageText.textContent = "Ese jugador no es de tu equipo.";
    return;
  }

  if (ballOwnerId !== null) {
    messageText.textContent = "El balón no está suelto.";
    return;
  }

  if (!isPlayerNearLooseBall(selectedPlayer)) {
    messageText.textContent = `${selectedPlayer.name} no está junto al balón suelto.`;
    return;
  }

  actionsLeft--;

  const rivalsNearBall = players.filter((player) => {
    return (
      player.team !== selectedPlayer.team &&
      isPlayerNearLooseBall(player)
    );
  });

  if (rivalsNearBall.length === 0) {
    ballOwnerId = selectedPlayer.id;
    ballPosition.row = selectedPlayer.row;
    ballPosition.col = selectedPlayer.col;

    messageText.textContent = `${selectedPlayer.name} tomó el balón suelto.`;
  } else {
    await resolveLooseBallDuel(selectedPlayer, rivalsNearBall[0]);
  }

  if (actionsLeft === 0) {
    messageText.textContent += " Ya no tienes acciones.";
  }

  renderGame();
}

async function startStealBall() {
  if (!currentTurn) {
    messageText.textContent = "Primero haz el volado.";
    return;
  }

  if (isComputerTurn() && !isComputerThinking) {
    messageText.textContent = "Es turno de la COM.";
    return;
  }

  if (actionsLeft <= 0) {
    messageText.textContent = "Ya no tienes acciones. Termina el turno.";
    return;
  }

  const selectedPlayer = getSelectedPlayer();

  if (!selectedPlayer) {
    messageText.textContent = "Primero selecciona un jugador.";
    return;
  }

  if (selectedPlayer.team !== currentTurn) {
    messageText.textContent = "Ese jugador no es de tu equipo.";
    return;
  }

  const enemyWithBall = getAdjacentEnemyWithBall(selectedPlayer);

  if (!enemyWithBall) {
    messageText.textContent = `${selectedPlayer.name} no está pegado a un rival con balón.`;
    return;
  }

  actionsLeft--;

  await resolveBallDuel(selectedPlayer, enemyWithBall);

  if (actionsLeft === 0) {
    messageText.textContent += " Ya no tienes acciones.";
  }

  renderGame();
}

async function resolveLooseBallDuel(playerA, playerB) {
  const dice = await requestDiceRoll({
    title: "Balón suelto",
    subtitle: `${playerA.name} disputa el balón contra ${playerB.name}.`,
    left: {
      name: playerA.name,
      label: "CTRL",
      value: playerA.ctrl
    },
    right: {
      name: playerB.name,
      label: "CTRL",
      value: playerB.ctrl
    }
  });

  const rollA = dice.leftRoll;
  const rollB = dice.rightRoll;
  const totalA = dice.leftTotal;
  const totalB = dice.rightTotal;

  if (totalA > totalB) {
    ballOwnerId = playerA.id;
    ballPosition.row = playerA.row;
    ballPosition.col = playerA.col;

    messageText.textContent =
      `${playerA.name} ganó el duelo por balón suelto. ` +
      `CTRL ${playerA.ctrl}+${rollA}=${totalA} vs ` +
      `CTRL ${playerB.ctrl}+${rollB}=${totalB}.`;

    await showCinematic("loose_claimed", {
      actorName: playerA.name,
      targetName: playerB.name,
      actorTeam: playerA.team,
      targetTeam: playerB.team,
      subtitle: `${playerA.name} llegó primero y se quedó la pelota.`
    });
  } else if (totalB > totalA) {
    ballOwnerId = playerB.id;
    ballPosition.row = playerB.row;
    ballPosition.col = playerB.col;

    messageText.textContent =
      `${playerB.name} ganó el duelo por balón suelto. ` +
      `CTRL ${playerB.ctrl}+${rollB}=${totalB} vs ` +
      `CTRL ${playerA.ctrl}+${rollA}=${totalA}.`;

    await showCinematic("loose_claimed", {
      actorName: playerB.name,
      targetName: playerA.name,
      actorTeam: playerB.team,
      targetTeam: playerA.team,
      subtitle: `${playerB.name} llegó primero y se quedó la pelota.`
    });
  } else {
    messageText.textContent =
      `Duelo por balón suelto empatado. El balón sigue libre. ` +
      `CTRL ${playerA.ctrl}+${rollA}=${totalA} vs ` +
      `CTRL ${playerB.ctrl}+${rollB}=${totalB}.`;

    await showCinematic("loose_ball", {
      actorName: playerA.name,
      targetName: playerB.name,
      actorTeam: playerA.team,
      targetTeam: playerB.team,
      subtitle: "Nadie pudo controlar el rebote. El balón sigue suelto."
    });
  }
}

function isPlayerNearLooseBall(player) {
  if (!player || ballOwnerId !== null) {
    return false;
  }

  const rowDistance = Math.abs(rows.indexOf(player.row) - rows.indexOf(ballPosition.row));
  const colDistance = Math.abs(player.col - ballPosition.col);

  return rowDistance + colDistance <= 1;
}

function startPass() {
  if (isPassing) {
    isPassing = false;
    passFromPlayerId = null;
    messageText.textContent = "Cancelaste el pase.";
    renderGame();
    return;
  }

  if (!currentTurn) {
    messageText.textContent = "Primero haz el volado.";
    return;
  }

  if (isComputerTurn() && !isComputerThinking) {
    messageText.textContent = "Es turno de la COM.";
    return;
  }

  if (actionsLeft <= 0) {
    messageText.textContent = "Ya no tienes acciones. Termina el turno.";
    return;
  }

  const selectedPlayer = getSelectedPlayer();

  if (!selectedPlayer) {
    messageText.textContent = "Primero selecciona al jugador que trae el balón.";
    return;
  }

  if (selectedPlayer.team !== currentTurn) {
    messageText.textContent = "Ese jugador no es de tu equipo.";
    return;
  }

  if (selectedPlayer.id !== ballOwnerId) {
    messageText.textContent = "Ese jugador no trae el balón.";
    return;
  }

  isPassing = true;
  passFromPlayerId = selectedPlayer.id;

  messageText.textContent = `Modo pase: ${selectedPlayer.name} va a pasar. Ahora selecciona un compañero en línea recta.`;

  renderGame();
}

async function tryPassTo(receiver) {
  const passer = players.find((player) => player.id === passFromPlayerId);

  if (!passer || passer.id !== ballOwnerId) {
    isPassing = false;
    passFromPlayerId = null;
    messageText.textContent = "No hay pasador válido.";
    renderGame();
    return;
  }

  if (receiver.team !== passer.team) {
    messageText.textContent = "No puedes pasarle al rival. Selecciona un compañero.";
    renderGame();
    return;
  }

  if (receiver.id === passer.id) {
    messageText.textContent = "No puedes pasarte el balón a ti mismo, genio jajaja.";
    renderGame();
    return;
  }

  if (actionsLeft <= 0) {
    isPassing = false;
    passFromPlayerId = null;
    messageText.textContent = "Ya no tienes acciones. Termina el turno.";
    renderGame();
    return;
  }

  const lineCells = getLineCellsBetween(passer.row, passer.col, receiver.row, receiver.col);

  if (!lineCells) {
    messageText.textContent = "No hay línea de pase válida.";
    renderGame();
    return;
  }

  const blocker = getFirstBlockerOnLine(lineCells);

  if (blocker && blocker.team === passer.team) {
    messageText.textContent = `${blocker.name} estorba la línea de pase. Busca otra línea.`;
    renderGame();
    return;
  }

  const interceptor = getPassInterceptor(passer, receiver, lineCells);
  const lineDistance = getLineDistance(passer.row, passer.col, receiver.row, receiver.col);
  const difficulty = getPassDifficulty(lineDistance);
  const passBonus = passer.special === "pase_fino" ? 1 : 0;
  const passBase = passer.pat + receiver.ctrl + passBonus;
  const bonusText = passBonus > 0 ? ` + Pase fino ${passBonus}` : "";

  let dice;

  if (interceptor) {
    dice = await requestDiceRoll({
      title: "Pase / Intercepción",
      subtitle: `${passer.name} intenta pasar a ${receiver.name}. ${interceptor.name} puede cortar la línea.`,
      left: {
        name: passer.name,
        label: `PAT ${passer.pat} + CTRL receptor ${receiver.ctrl}${bonusText}`,
        value: passBase
      },
      right: {
        name: interceptor.name,
        label: `DEF ${interceptor.def} + CTRL ${interceptor.ctrl}`,
        value: interceptor.def + interceptor.ctrl
      }
    });
  } else {
    dice = await requestDiceRoll({
      title: "Pase",
      subtitle: `${passer.name} intenta pasar a ${receiver.name}. Dificultad ${difficulty}.`,
      left: {
        name: passer.name,
        label: `PAT ${passer.pat} + CTRL receptor ${receiver.ctrl}${bonusText}`,
        value: passBase
      }
    });
  }

  const roll = dice.leftRoll;
  const passTotal = dice.leftTotal;

  actionsLeft--;
  isPassing = false;
  passFromPlayerId = null;
  selectedPlayerId = receiver.id;

  if (interceptor) {
    const interceptRoll = dice.rightRoll;
    const interceptTotal = dice.rightTotal;

    if (interceptTotal > passTotal) {
      ballOwnerId = interceptor.id;
      ballPosition.row = interceptor.row;
      ballPosition.col = interceptor.col;
      selectedPlayerId = interceptor.id;

      messageText.textContent =
        `${passer.name} intentó pasar a ${receiver.name}, pero ${interceptor.name} interceptó. ` +
        `Pase ${passTotal} vs Intercepción ${interceptTotal}.`;

      await showCinematic("pass_intercepted", {
        actorName: passer.name,
        targetName: interceptor.name,
        actorTeam: passer.team,
        targetTeam: interceptor.team,
        subtitle: `${interceptor.name} cortó la línea de pase.`
      });
    } else if (interceptTotal === passTotal) {
      ballOwnerId = null;
      const looseSpot = getLooseBallSpot(interceptor.row, interceptor.col);
      ballPosition.row = looseSpot.row;
      ballPosition.col = looseSpot.col;

      messageText.textContent =
        `${interceptor.name} alcanzó a rozar el pase y el balón quedó suelto en ${ballPosition.row}${ballPosition.col}. ` +
        `Pase ${passTotal} vs Intercepción ${interceptTotal}.`;

      await showCinematic("loose_ball", {
        actorName: passer.name,
        targetName: interceptor.name,
        actorTeam: passer.team,
        targetTeam: interceptor.team,
        subtitle: `${interceptor.name} rozó la pelota. Rebote peligroso.`
      });
    } else if (passTotal >= difficulty) {
      ballOwnerId = receiver.id;
      ballPosition.row = receiver.row;
      ballPosition.col = receiver.col;

      messageText.textContent =
        `${passer.name} filtró el pase pese a la marca de ${interceptor.name}. ` +
        `Total ${passTotal}. Intercepción ${interceptTotal}. Dificultad ${difficulty}. Pase completo.`;

      await showCinematic("pass_success", {
        actorName: passer.name,
        targetName: receiver.name,
        actorTeam: passer.team,
        targetTeam: receiver.team,
        subtitle: `${passer.name} metió el pase y ${receiver.name} controló.`
      });
    } else {
      ballOwnerId = null;
      const looseSpot = getLooseBallSpot(receiver.row, receiver.col);
      ballPosition.row = looseSpot.row;
      ballPosition.col = looseSpot.col;

      messageText.textContent =
        `${passer.name} evitó la intercepción, pero el pase salió malo. ` +
        `Total ${passTotal}, dificultad ${difficulty}. Balón suelto en ${ballPosition.row}${ballPosition.col}.`;

      await showCinematic("pass_failed", {
        actorName: passer.name,
        targetName: receiver.name,
        actorTeam: passer.team,
        targetTeam: receiver.team,
        subtitle: "La pelota salió larga y quedó dividida."
      });
    }
  } else if (passTotal >= difficulty) {
    ballOwnerId = receiver.id;
    ballPosition.row = receiver.row;
    ballPosition.col = receiver.col;

    messageText.textContent =
      `${passer.name} pasó a ${receiver.name}. ` +
      `Total ${passTotal}. Dificultad ${difficulty}. Pase completo.`;

    await showCinematic("pass_success", {
      actorName: passer.name,
      targetName: receiver.name,
      actorTeam: passer.team,
      targetTeam: receiver.team,
      subtitle: `${receiver.name} recibió limpio.`
    });
  } else {
    ballOwnerId = null;
    const looseSpot = getLooseBallSpot(receiver.row, receiver.col);
    ballPosition.row = looseSpot.row;
    ballPosition.col = looseSpot.col;

    messageText.textContent =
      `${passer.name} intentó pasar a ${receiver.name}, pero se le fue. ` +
      `Total ${passTotal}. Dificultad ${difficulty}. Balón suelto en ${ballPosition.row}${ballPosition.col}.`;

    await showCinematic("pass_failed", {
      actorName: passer.name,
      targetName: receiver.name,
      actorTeam: passer.team,
      targetTeam: receiver.team,
      subtitle: "El pase no llegó y la pelota quedó viva."
    });
  }

  if (actionsLeft === 0) {
    messageText.textContent += " Ya no tienes acciones.";
  }

  renderGame();
}

function getPassDifficulty(distance) {
  if (distance <= 2) {
    return 7;
  }

  if (distance <= 4) {
    return 9;
  }

  return 11;
}

async function checkBallDuelAfterMove(movedPlayer) {
  if (!ballOwnerId) {
    return;
  }

  const ballOwner = players.find((player) => player.id === ballOwnerId);

  if (!ballOwner) {
    return;
  }

  if (movedPlayer.id === ballOwner.id) {
    const adjacentEnemies = players.filter((player) => {
      return player.team !== ballOwner.team && areAdjacent(player, ballOwner);
    });

    if (adjacentEnemies.length > 0) {
      await resolveBallDuel(adjacentEnemies[0], ballOwner);
    }

    return;
  }

  if (movedPlayer.team !== ballOwner.team && areAdjacent(movedPlayer, ballOwner)) {
    await resolveBallDuel(movedPlayer, ballOwner);
  }
}

async function resolveBallDuel(challenger, owner) {
  const dice = await requestDiceRoll({
    title: "Robo de balón",
    subtitle: `${challenger.name} intenta robarle el balón a ${owner.name}.`,
    left: {
      name: challenger.name,
      label: "DEF",
      value: challenger.def
    },
    right: {
      name: owner.name,
      label: "CTRL",
      value: owner.ctrl
    }
  });

  const challengerRoll = dice.leftRoll;
  const ownerRoll = dice.rightRoll;
  const challengerTotal = dice.leftTotal;
  const ownerTotal = dice.rightTotal;

  if (challengerTotal > ownerTotal) {
    ballOwnerId = challenger.id;
    ballPosition.row = challenger.row;
    ballPosition.col = challenger.col;

    messageText.textContent =
      `Duelo por balón: ${challenger.name} roba. ` +
      `DEF ${challenger.def}+${challengerRoll}=${challengerTotal} vs ` +
      `CTRL ${owner.ctrl}+${ownerRoll}=${ownerTotal}.`;

    await showCinematic("steal_success", {
      actorName: challenger.name,
      targetName: owner.name,
      actorTeam: challenger.team,
      targetTeam: owner.team,
      subtitle: `${challenger.name} metió la pierna y se llevó la pelota.`
    });
  } else if (challengerTotal < ownerTotal) {
    messageText.textContent =
      `Duelo por balón: ${owner.name} aguanta la presión. ` +
      `CTRL ${owner.ctrl}+${ownerRoll}=${ownerTotal} vs ` +
      `DEF ${challenger.def}+${challengerRoll}=${challengerTotal}.`;

    await showCinematic("steal_evaded", {
      actorName: challenger.name,
      targetName: owner.name,
      actorTeam: challenger.team,
      targetTeam: owner.team,
      subtitle: `${owner.name} protegió la pelota y se zafó.`
    });
  } else {
    ballOwnerId = null;
    const looseSpot = getLooseBallSpot(owner.row, owner.col);

    ballPosition.row = looseSpot.row;
    ballPosition.col = looseSpot.col;

    messageText.textContent =
      `Duelo por balón: empate. El balón queda suelto en ${ballPosition.row}${ballPosition.col}. ` +
      `CTRL ${owner.ctrl}+${ownerRoll}=${ownerTotal} vs ` +
      `DEF ${challenger.def}+${challengerRoll}=${challengerTotal}.`;

    await showCinematic("loose_ball", {
      actorName: challenger.name,
      targetName: owner.name,
      actorTeam: challenger.team,
      targetTeam: owner.team,
      subtitle: "El choque dejó la pelota suelta."
    });
  }
}

function areAdjacent(playerA, playerB) {
  const rowDistance = Math.abs(rows.indexOf(playerA.row) - rows.indexOf(playerB.row));
  const colDistance = Math.abs(playerA.col - playerB.col);

  return rowDistance + colDistance === 1;
}

function getAdjacentEnemyWithBall(player) {
  if (!player || !ballOwnerId) {
    return null;
  }

  const owner = players.find((item) => item.id === ballOwnerId);

  if (!owner || owner.team === player.team) {
    return null;
  }

  return areAdjacent(player, owner) ? owner : null;
}

async function shootGoal() {
  if (!currentTurn) {
    messageText.textContent = "Primero haz el volado.";
    return;
  }

  if (isComputerTurn() && !isComputerThinking) {
    messageText.textContent = "Es turno de la COM.";
    return;
  }

  if (isPassing) {
    isPassing = false;
    passFromPlayerId = null;
    messageText.textContent = "Cancelaste el pase.";
    renderGame();
    return;
  }

  if (actionsLeft <= 0) {
    messageText.textContent = "Ya no tienes acciones. Termina el turno.";
    return;
  }

  const selectedPlayer = getSelectedPlayer();

  if (!selectedPlayer) {
    messageText.textContent = "Primero selecciona un jugador.";
    return;
  }

  if (selectedPlayer.team !== currentTurn) {
    messageText.textContent = "Ese jugador no es de tu equipo.";
    return;
  }

  if (selectedPlayer.id !== ballOwnerId) {
    messageText.textContent = "Ese jugador no trae el balón.";
    return;
  }

  if (!isInShootingZone(selectedPlayer)) {
    messageText.textContent = "No puedes tirar desde ahí. Entra a la zona azul de tiro.";
    return;
  }

  const targetGoal = getTargetGoalForTeam(selectedPlayer.team);
  const lineCells = getLineCellsBetween(selectedPlayer.row, selectedPlayer.col, targetGoal.row, targetGoal.col);

  if (!lineCells) {
    messageText.textContent = "No tienes línea de tiro limpia a portería.";
    return;
  }

  const goalkeeper = getOpponentGoalkeeper(selectedPlayer.team);
  const rawBlocker = getFirstBlockerOnLine(lineCells);
  const blocker = rawBlocker && goalkeeper && rawBlocker.id === goalkeeper.id && isGoalkeeperCoveringGoal(goalkeeper)
    ? null
    : rawBlocker;

  if (blocker && blocker.team === selectedPlayer.team) {
    messageText.textContent = `${blocker.name} estorba tu línea de tiro.`;
    return;
  }

  actionsLeft--;

  if (blocker && blocker.team !== selectedPlayer.team) {
    await resolveShotBlock(selectedPlayer, blocker, goalkeeper);
  } else {
    await resolveShotAfterDefense(selectedPlayer, goalkeeper, "");
  }

  renderGame();
}

async function resolveShotBlock(shooter, blocker, goalkeeper) {
  const dice = await requestDiceRoll({
    title: "Bloqueo de tiro",
    subtitle: `${shooter.name} dispara y ${blocker.name} intenta bloquear.`,
    left: {
      name: shooter.name,
      label: "PAT",
      value: shooter.pat
    },
    right: {
      name: blocker.name,
      label: "DEF",
      value: blocker.def
    }
  });

  const shooterRoll = dice.leftRoll;
  const blockerRoll = dice.rightRoll;
  const shooterTotal = dice.leftTotal;
  const blockerTotal = dice.rightTotal;

  if (shooterTotal > blockerTotal) {
    const prefix =
      `${shooter.name} superó el bloqueo de ${blocker.name}. ` +
      `Tiro ${shooter.pat}+${shooterRoll}=${shooterTotal} vs ` +
      `Bloqueo DEF ${blocker.def}+${blockerRoll}=${blockerTotal}. `;

    await resolveShotAfterDefense(shooter, goalkeeper, prefix);
  } else {
    ballOwnerId = null;
    const looseSpot = getLooseBallSpot(blocker.row, blocker.col);

    ballPosition.row = looseSpot.row;
    ballPosition.col = looseSpot.col;

    messageText.textContent =
      `${blocker.name} bloqueó el tiro de ${shooter.name}. ` +
      `Tiro ${shooter.pat}+${shooterRoll}=${shooterTotal} vs ` +
      `Bloqueo DEF ${blocker.def}+${blockerRoll}=${blockerTotal}. ` +
      `Balón suelto en ${ballPosition.row}${ballPosition.col}.`;

    await showCinematic("shot_blocked", {
      actorName: shooter.name,
      targetName: blocker.name,
      actorTeam: shooter.team,
      targetTeam: blocker.team,
      subtitle: `${blocker.name} se cruzó y tapó el disparo.`
    });

    if (actionsLeft === 0) {
      messageText.textContent += " Ya no tienes acciones.";
    }
  }
}


function resolveGoal(shooter, text) {
  score[shooter.team]++;
  messageText.textContent = text;

  if (score.red >= 3 || score.blue >= 3) {
    alert(shooter.team === "red" ? "¡Ganó el equipo rojo!" : "¡Ganó el equipo azul!");
    resetMatch();
  } else {
    resetAfterGoal();
  }
}

async function resolveShotAfterDefense(shooter, goalkeeper, prefixText) {
  if (goalkeeper && isGoalkeeperCoveringGoal(goalkeeper)) {
    await resolveShotAgainstGoalkeeper(shooter, goalkeeper, prefixText);
    return;
  }

  const emptyGoalText = goalkeeper
    ? `${goalkeeper.name} no estaba cubriendo su portería.`
    : "No había portero cubriendo la portería.";

  await showCinematic("empty_goal", {
    actorName: shooter.name,
    actorTeam: shooter.team,
    targetTeam: getOpponentTeam(shooter.team),
    showTarget: false,
    subtitle: `${shooter.name} encontró el arco sin cobertura.`
  });

  resolveGoal(
    shooter,
    prefixText +
      `¡GOOOOL de ${shooter.name}! Portería vacía. ` +
      `${emptyGoalText}`
  );
}

async function resolveShotAgainstGoalkeeper(shooter, goalkeeper, prefixText) {
  const dice = await requestDiceRoll({
    title: "Tiro a gol",
    subtitle: `${shooter.name} dispara contra ${goalkeeper.name}.`,
    left: {
      name: shooter.name,
      label: "PAT",
      value: shooter.pat
    },
    right: {
      name: goalkeeper.name,
      label: "DEF",
      value: goalkeeper.def
    }
  });

  const shooterRoll = dice.leftRoll;
  const goalkeeperRoll = dice.rightRoll;
  const shooterTotal = dice.leftTotal;
  const goalkeeperTotal = dice.rightTotal;

  const goalkeeperWinsTie = goalkeeper.special === "manos_firmes";

  if (shooterTotal > goalkeeperTotal || (shooterTotal === goalkeeperTotal && !goalkeeperWinsTie)) {
    await showCinematic("shot_goal", {
      actorName: shooter.name,
      targetName: goalkeeper.name,
      actorTeam: shooter.team,
      targetTeam: goalkeeper.team,
      subtitle: `${shooter.name} venció al portero y la mandó al fondo.`
    });

    resolveGoal(
      shooter,
      prefixText +
        `¡GOOOOL de ${shooter.name}! ` +
        `Tiro: ${shooter.pat}+${shooterRoll}=${shooterTotal}. ` +
        `Portero: ${goalkeeper.def}+${goalkeeperRoll}=${goalkeeperTotal}.`
    );
  } else {
    let tieText = "";

    if (shooterTotal === goalkeeperTotal && goalkeeperWinsTie) {
      tieText = " Manos firmes: en empate el portero ataja.";
    }

    ballOwnerId = goalkeeper.id;
    ballPosition.row = goalkeeper.row;
    ballPosition.col = goalkeeper.col;
    selectedPlayerId = goalkeeper.id;

    currentTurn = goalkeeper.team;
    actionsLeft = 2;
    movedThisTurn = [];
    conductionUsedThisTurn = [];
    isPassing = false;
    passFromPlayerId = null;

    messageText.textContent =
      prefixText +
      `${goalkeeper.name} atajó el tiro. ` +
      `Tiro: ${shooter.pat}+${shooterRoll}=${shooterTotal}. ` +
      `Portero: ${goalkeeper.def}+${goalkeeperRoll}=${goalkeeperTotal}.` +
      tieText +
      ` ${goalkeeper.name} se queda con el balón. Turno para ${goalkeeper.team === "red" ? "Rojo" : "Azul"}.`;

    await showCinematic("shot_saved", {
      actorName: shooter.name,
      targetName: goalkeeper.name,
      actorTeam: shooter.team,
      targetTeam: goalkeeper.team,
      subtitle: `${goalkeeper.name} voló y se quedó la pelota.`
    });
  }
}

function isInShootingZone(player) {
  if (!player) {
    return false;
  }

  if (player.team === "red") {
    return player.col >= 10;
  }

  return player.col <= 2;
}

function getTargetGoalForTeam(team) {
  if (team === "red") {
    return {
      row: "C",
      col: 11
    };
  }

  return {
    row: "C",
    col: 1
  };
}

function getLineCellsBetween(rowA, colA, rowB, colB) {
  if (!isValidCell(rowA, colA) || !isValidCell(rowB, colB)) {
    return null;
  }

  const startRowIndex = rows.indexOf(rowA);
  const endRowIndex = rows.indexOf(rowB);

  const start = {
    x: colA - 0.5,
    y: startRowIndex + 0.5
  };

  const end = {
    x: colB - 0.5,
    y: endRowIndex + 0.5
  };

  const startKey = `${rowA}${colA}`;
  const endKey = `${rowB}${colB}`;

  const touchedCells = [];

  rows.forEach((row) => {
    cols.forEach((col) => {
      const key = `${row}${col}`;

      if (key === startKey || key === endKey) {
        return;
      }

      const rowIndex = rows.indexOf(row);

      const rect = {
        left: col - 1,
        right: col,
        top: rowIndex,
        bottom: rowIndex + 1
      };

      if (segmentIntersectsRect(start, end, rect)) {
        touchedCells.push({
          row,
          col,
          distanceFromStart: getContinuousDistance(start, {
            x: col - 0.5,
            y: rowIndex + 0.5
          })
        });
      }
    });
  });

  touchedCells.sort((a, b) => {
    return a.distanceFromStart - b.distanceFromStart;
  });

  return touchedCells.map((cell) => {
    return {
      row: cell.row,
      col: cell.col
    };
  });
}

function segmentIntersectsRect(start, end, rect) {
  if (pointInsideRect(start, rect) || pointInsideRect(end, rect)) {
    return true;
  }

  const topLeft = { x: rect.left, y: rect.top };
  const topRight = { x: rect.right, y: rect.top };
  const bottomLeft = { x: rect.left, y: rect.bottom };
  const bottomRight = { x: rect.right, y: rect.bottom };

  return (
    segmentsIntersect(start, end, topLeft, topRight) ||
    segmentsIntersect(start, end, topRight, bottomRight) ||
    segmentsIntersect(start, end, bottomRight, bottomLeft) ||
    segmentsIntersect(start, end, bottomLeft, topLeft)
  );
}

function pointInsideRect(point, rect) {
  return (
    point.x >= rect.left &&
    point.x <= rect.right &&
    point.y >= rect.top &&
    point.y <= rect.bottom
  );
}

function segmentsIntersect(a, b, c, d) {
  const direction1 = getDirection(c, d, a);
  const direction2 = getDirection(c, d, b);
  const direction3 = getDirection(a, b, c);
  const direction4 = getDirection(a, b, d);

  if (direction1 * direction2 < 0 && direction3 * direction4 < 0) {
    return true;
  }

  if (direction1 === 0 && pointOnSegment(c, d, a)) return true;
  if (direction2 === 0 && pointOnSegment(c, d, b)) return true;
  if (direction3 === 0 && pointOnSegment(a, b, c)) return true;
  if (direction4 === 0 && pointOnSegment(a, b, d)) return true;

  return false;
}

function getDirection(a, b, c) {
  const value =
    (c.x - a.x) * (b.y - a.y) -
    (c.y - a.y) * (b.x - a.x);

  if (Math.abs(value) < 0.00001) {
    return 0;
  }

  return value > 0 ? 1 : -1;
}

function pointOnSegment(a, b, c) {
  return (
    c.x >= Math.min(a.x, b.x) &&
    c.x <= Math.max(a.x, b.x) &&
    c.y >= Math.min(a.y, b.y) &&
    c.y <= Math.max(a.y, b.y)
  );
}

function getContinuousDistance(pointA, pointB) {
  const xDistance = pointA.x - pointB.x;
  const yDistance = pointA.y - pointB.y;

  return Math.sqrt(xDistance * xDistance + yDistance * yDistance);
}

function getFirstBlockerOnLine(lineCells) {
  for (const cell of lineCells) {
    const player = getPlayerAt(cell.row, cell.col);

    if (player) {
      return player;
    }
  }

  return null;
}

function getPassInterceptor(passer, receiver, lineCells) {
  for (const cell of lineCells) {
    const player = getPlayerAt(cell.row, cell.col);

    if (player && player.team !== passer.team) {
      return player;
    }
  }

  return null;
}

function isNearCell(player, cell) {
  const rowDistance = Math.abs(rows.indexOf(player.row) - rows.indexOf(cell.row));
  const colDistance = Math.abs(player.col - cell.col);

  return rowDistance <= 1 && colDistance <= 1;
}

function getPlayerAt(row, col) {
  return players.find((player) => {
    return player.row === row && player.col === col;
  });
}

function getLineDistance(rowA, colA, rowB, colB) {
  const rowIndexA = rows.indexOf(rowA);
  const rowIndexB = rows.indexOf(rowB);

  const rowDistance = Math.abs(rowIndexA - rowIndexB);
  const colDistance = Math.abs(colA - colB);

  return Math.max(rowDistance, colDistance);
}

function getLooseBallSpot(row, col) {
  const candidates = [
    { row, col: col - 1 },
    { row, col: col + 1 },
    { row: getRowByOffset(row, -1), col },
    { row: getRowByOffset(row, 1), col },
    { row: getRowByOffset(row, -1), col: col - 1 },
    { row: getRowByOffset(row, -1), col: col + 1 },
    { row: getRowByOffset(row, 1), col: col - 1 },
    { row: getRowByOffset(row, 1), col: col + 1 }
  ];

  const freeSpot = candidates.find((spot) => {
    return isValidCell(spot.row, spot.col) && !isOccupied(spot.row, spot.col);
  });

  if (freeSpot) {
    return freeSpot;
  }

  return { row, col };
}

function getRowByOffset(row, offset) {
  const index = rows.indexOf(row);
  const newIndex = index + offset;

  if (newIndex < 0 || newIndex >= rows.length) {
    return null;
  }

  return rows[newIndex];
}

function isValidCell(row, col) {
  return rows.includes(row) && cols.includes(col);
}

function isOccupied(row, col) {
  return players.some((player) => {
    return player.row === row && player.col === col;
  });
}


function isGoalkeeperCoveringGoal(goalkeeper) {
  if (!goalkeeper) {
    return false;
  }

  const coverageRows = ["B", "C", "D"];

  if (goalkeeper.team === "red") {
    return goalkeeper.col === 1 && coverageRows.includes(goalkeeper.row);
  }

  return goalkeeper.col === 11 && coverageRows.includes(goalkeeper.row);
}

function getOpponentGoalkeeper(team) {
  const opponentTeam = getOpponentTeam(team);

  return players.find((player) => {
    return player.team === opponentTeam && player.role === "portero";
  });
}

function getOpponentTeam(team) {
  return team === "red" ? "blue" : "red";
}

function resetAfterGoal() {
  players = clonePlayers(initialPlayers);
  ballPosition = {
    row: "C",
    col: 6
  };

  ballOwnerId = null;
  selectedPlayerId = null;
  isPassing = false;
  passFromPlayerId = null;
  currentTurn = currentTurn === "red" ? "blue" : "red";
  actionsLeft = 2;
  movedThisTurn = [];
  conductionUsedThisTurn = [];
}

function resetMatch() {
  score = {
    red: 0,
    blue: 0
  };

  players = clonePlayers(initialPlayers);
  ballPosition = {
    row: "C",
    col: 6
  };

  ballOwnerId = null;
  selectedPlayerId = null;
  currentTurn = null;
  coinWinner = null;
  isPassing = false;
  passFromPlayerId = null;
  isComputerThinking = false;
  actionsLeft = 2;
  movedThisTurn = [];
  conductionUsedThisTurn = [];

  coinBtn.disabled = false;
  coinDecisionBox.classList.add("hidden");

  messageText.textContent = "Nueva reta. Elige modo y haz el volado para saber quién empieza.";

  renderGame();
}

function rollDice() {
  return Math.floor(Math.random() * 6) + 1;
}

function getDistance(rowA, colA, rowB, colB) {
  const rowIndexA = rows.indexOf(rowA);
  const rowIndexB = rows.indexOf(rowB);

  const rowDistance = Math.abs(rowIndexA - rowIndexB);
  const colDistance = Math.abs(colA - colB);

  return rowDistance + colDistance;
}

function getSelectedPlayer() {
  return players.find((player) => player.id === selectedPlayerId);
}

function endTurn() {
  if (!currentTurn) {
    messageText.textContent = "Primero haz el volado.";
    return;
  }

  selectedPlayerId = null;
  isPassing = false;
  passFromPlayerId = null;
  currentTurn = currentTurn === "red" ? "blue" : "red";
  actionsLeft = 2;
  movedThisTurn = [];
  conductionUsedThisTurn = [];

  messageText.textContent =
    currentTurn === "red"
      ? "Turno rojo. Selecciona un jugador rojo."
      : gameMode === "cpu"
        ? "Turno azul. La COM está pensando."
        : "Turno azul. Selecciona un jugador azul.";

  renderGame();
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

rulesBtn.addEventListener("click", () => {
  rulesBox.classList.toggle("hidden");
});

pvpBtn.addEventListener("click", () => setGameMode("pvp"));
cpuBtn.addEventListener("click", () => setGameMode("cpu"));

coinBtn.addEventListener("click", coinToss);
takeBallBtn.addEventListener("click", startTakeBall);
stealBtn.addEventListener("click", startStealBall);
passBtn.addEventListener("click", startPass);
shootBtn.addEventListener("click", shootGoal);
endTurnBtn.addEventListener("click", endTurn);

startMeBtn.addEventListener("click", () => chooseCoinDecision(true));
startRivalBtn.addEventListener("click", () => chooseCoinDecision(false));

renderGame();
