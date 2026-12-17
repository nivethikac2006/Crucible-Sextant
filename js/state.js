import { CONFIG } from "./config.js";
import { LEVELS } from "./levels.js";

export function createGameState() {
  return {
    screen: "start", // start | playing | win | lose | victory
    levelIndex: 0,
    score: 0,
    loseReason: "",
    waterTimer: CONFIG.WATER_CYCLE_SECONDS,
    waterLevel: 0, // 0 = dry, 1 = high tide
    crustTimer: 0,
    player: {
      x: 70,
      y: CONFIG.HEIGHT / 2,
      r: CONFIG.PLAYER_RADIUS,
      angle: 0,
    },
    mirrors: [],
    shoals: [],
    crusts: [],
    levers: [],
    particles: [],
    exit: { x: 890, y: 290, r: 26 },
  };
}

export function loadLevel(state, index) {
  const lvl = LEVELS[index];
  state.levelIndex = index;
  state.waterTimer = CONFIG.WATER_CYCLE_SECONDS;
  state.waterLevel = 0;
  state.crustTimer = 1.5;
  state.player.x = 70;
  state.player.y = CONFIG.HEIGHT / 2;
  state.player.angle = 0;
  state.particles = [];
  state.crusts = [];
  state.exit = { ...lvl.exit };

  state.mirrors = lvl.mirrors.map((m, i) => ({
    id: i,
    x: m.x,
    y: m.y,
    r: 22,
    angle: m.targetAngle + (i % 2 === 0 ? 1.1 : -1.1),
    targetAngle: m.targetAngle,
    aligned: false,
  }));

  state.levers = lvl.levers.map((lv, i) => ({
    id: i,
    x: lv.x,
    y: lv.y,
    r: 18,
    pulled: false,
  }));

  state.shoals = [];
  for (let i = 0; i < lvl.shoalCount; i++) {
    const laneX = 180 + ((i + 0.5) * (CONFIG.WIDTH - 280)) / lvl.shoalCount;
    const dir = i % 2 === 0 ? 1 : -1;
    state.shoals.push({
      x: laneX,
      y: dir > 0 ? 90 + (i * 45) % 200 : CONFIG.HEIGHT - 90 - ((i * 45) % 200),
      w: 36,
      h: 72,
      vy: dir * lvl.shoalSpeed,
    });
  }
}
