import { CONFIG } from "./config.js";
import { LEVELS } from "./levels.js";
import { createGameState, loadLevel } from "./state.js";
import { createInput } from "./input.js";
import { circleRectCollide, circleCollide, angleDiff, isLeverSubmerged } from "./physics.js";
import { renderGame } from "./renderer.js";
import { sfx } from "./audio.js";

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

const hudLevel = document.getElementById("hud-level");
const hudMirrors = document.getElementById("hud-mirrors");
const hudWater = document.getElementById("hud-water");
const hudScore = document.getElementById("hud-score");
const levelHint = document.getElementById("level-hint");

const overlays = {
  start: document.getElementById("overlay-start"),
  win: document.getElementById("overlay-win"),
  lose: document.getElementById("overlay-lose"),
  victory: document.getElementById("overlay-victory"),
};

const state = createGameState();

function showOverlay(name) {
  Object.values(overlays).forEach((el) => el.classList.remove("active"));
  if (name && overlays[name]) overlays[name].classList.add("active");
}

function startLevel(index) {
  sfx.init();
  loadLevel(state, index);
  state.screen = "playing";
  showOverlay(null);
  levelHint.textContent = LEVELS[index].hint;
}

function handleAction() {
  if (state.screen !== "playing") return;

  // Align nearby mirror
  for (const m of state.mirrors) {
    if (circleCollide(state.player.x, state.player.y, state.player.r + 24, m.x, m.y, m.r)) {
      m.angle += 0.35;
      if (angleDiff(m.angle, m.targetAngle) <= CONFIG.MIRROR_ALIGN_TOLERANCE) {
        m.angle = m.targetAngle;
        if (!m.aligned) {
          m.aligned = true;
          state.score += 150;
          sfx.align();
        }
      }
    }
  }

  // Pull nearby lever if not submerged
  for (const lv of state.levers) {
    if (!lv.pulled && !isLeverSubmerged(lv, state.waterLevel)) {
      if (circleCollide(state.player.x, state.player.y, state.player.r + 18, lv.x, lv.y, lv.r)) {
        lv.pulled = true;
        state.score += 100;
        sfx.lever();
      }
    }
  }
}

function handleRestart() {
  if (state.screen === "playing" || state.screen === "lose") {
    startLevel(state.levelIndex);
  }
}

const input = createInput(canvas, handleAction, handleRestart);

document.getElementById("btn-start").addEventListener("click", () => startLevel(0));
document.getElementById("btn-restart").addEventListener("click", () => startLevel(state.levelIndex));
document.getElementById("btn-retry").addEventListener("click", () => startLevel(state.levelIndex));
document.getElementById("btn-next").addEventListener("click", () => {
  if (state.levelIndex + 1 < LEVELS.length) {
    startLevel(state.levelIndex + 1);
  }
});
document.getElementById("btn-play-again").addEventListener("click", () => {
  state.score = 0;
  startLevel(0);
});
document.getElementById("btn-help").addEventListener("click", () => {
  state.screen = "start";
  showOverlay("start");
});

function update(dt) {
  if (state.screen !== "playing") return;

  const lvl = LEVELS[state.levelIndex];

  // Player movement
  let dx = 0;
  let dy = 0;
  if (input.keys.has("w") || input.keys.has("arrowup")) dy -= 1;
  if (input.keys.has("s") || input.keys.has("arrowdown")) dy += 1;
  if (input.keys.has("a") || input.keys.has("arrowleft")) dx -= 1;
  if (input.keys.has("d") || input.keys.has("arrowright")) dx += 1;

  if (dx !== 0 || dy !== 0) {
    const len = Math.hypot(dx, dy);
    dx /= len;
    dy /= len;
    state.player.x = Math.max(state.player.r, Math.min(CONFIG.WIDTH - state.player.r, state.player.x + dx * CONFIG.PLAYER_SPEED * dt));
    state.player.y = Math.max(state.player.r, Math.min(CONFIG.HEIGHT - state.player.r, state.player.y + dy * CONFIG.PLAYER_SPEED * dt));
    state.player.angle = Math.atan2(dy, dx);
  }

  // Water 10-second cycle
  if (lvl.hasWater) {
    state.waterTimer -= dt;
    if (state.waterTimer <= 0) {
      state.waterTimer = CONFIG.WATER_CYCLE_SECONDS;
    }
    const elapsed = CONFIG.WATER_CYCLE_SECONDS - state.waterTimer;
    if (elapsed < CONFIG.WATER_SUBMERGE_DURATION) {
      state.waterLevel = Math.sin((elapsed / CONFIG.WATER_SUBMERGE_DURATION) * Math.PI);
    } else {
      state.waterLevel = 0;
    }
  }

  // Moving shoals
  for (const s of state.shoals) {
    s.y += s.vy * dt;
    if (s.y - s.h / 2 < 20 || s.y + s.h / 2 > CONFIG.HEIGHT - 20) {
      s.vy *= -1;
    }
    if (circleRectCollide(state.player.x, state.player.y, state.player.r, s.x, s.y, s.w, s.h)) {
      triggerLose("You crashed into a moving shoal!");
      return;
    }
  }

  // Cooling slag crusts
  if (lvl.crustSpawnRate > 0) {
    state.crustTimer -= dt;
    if (state.crustTimer <= 0) {
      state.crustTimer = lvl.crustSpawnRate;
      if (state.crusts.length < 8) {
        state.crusts.push({
          x: 150 + Math.random() * (CONFIG.WIDTH - 300),
          y: 60 + Math.random() * (CONFIG.HEIGHT - 120),
          r: 14 + Math.random() * 10,
        });
      }
    }
  }

  for (const c of state.crusts) {
    if (circleCollide(state.player.x, state.player.y, state.player.r, c.x, c.y, c.r)) {
      triggerLose("You hit a cooling slag crust!");
      return;
    }
  }

  // Check exit
  const allAligned = state.mirrors.every((m) => m.aligned);
  const allLevers = state.levers.every((l) => l.pulled);
  if (allAligned && allLevers && circleCollide(state.player.x, state.player.y, state.player.r, state.exit.x, state.exit.y, state.exit.r)) {
    state.score += 300;
    sfx.win();
    if (state.levelIndex + 1 >= LEVELS.length) {
      state.screen = "victory";
      document.getElementById("final-score").textContent = state.score;
      showOverlay("victory");
    } else {
      state.screen = "win";
      document.getElementById("win-title").textContent = `${lvl.name} Complete!`;
      showOverlay("win");
    }
  }

  // Update HUD
  hudLevel.textContent = `${state.levelIndex + 1} / ${LEVELS.length}`;
  hudMirrors.textContent = `${state.mirrors.filter((m) => m.aligned).length} / ${state.mirrors.length}`;
  hudWater.textContent = lvl.hasWater ? `${state.waterTimer.toFixed(1)}s` : "Calm";
  hudScore.textContent = state.score;
}

function triggerLose(reason) {
  sfx.hit();
  state.screen = "lose";
  document.getElementById("lose-reason").textContent = reason;
  showOverlay("lose");
}

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  update(dt);
  renderGame(ctx, state);
  requestAnimationFrame(loop);
}

loadLevel(state, 0);
requestAnimationFrame(loop);
