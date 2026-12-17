import { CONFIG } from "./config.js";
import { isLeverSubmerged } from "./physics.js";

export function renderGame(ctx, state) {
  const { WIDTH, HEIGHT, COLORS } = CONFIG;

  // Background
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Foundry grid
  ctx.strokeStyle = COLORS.grid;
  ctx.lineWidth = 1;
  for (let x = 0; x < WIDTH; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, HEIGHT);
    ctx.stroke();
  }
  for (let y = 0; y < HEIGHT; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(WIDTH, y);
    ctx.stroke();
  }

  // Exit Gate
  const allAligned = state.mirrors.every((m) => m.aligned);
  const allLevers = state.levers.every((l) => l.pulled);
  const exitOpen = allAligned && allLevers;

  ctx.save();
  ctx.beginPath();
  ctx.arc(state.exit.x, state.exit.y, state.exit.r, 0, Math.PI * 2);
  ctx.fillStyle = exitOpen ? "rgba(72, 199, 116, 0.25)" : "rgba(255, 106, 26, 0.12)";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = exitOpen ? "#48c774" : "#664d3d";
  ctx.stroke();
  ctx.fillStyle = exitOpen ? "#48c774" : "#a89080";
  ctx.font = "bold 12px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(exitOpen ? "EXIT" : "LOCKED", state.exit.x, state.exit.y + 4);
  ctx.restore();

  // Cooling Slag Crusts
  for (const c of state.crusts) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.crust;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = COLORS.crustEdge;
    ctx.stroke();
    ctx.restore();
  }

  // Moving Shoals
  for (const s of state.shoals) {
    ctx.save();
    ctx.fillStyle = COLORS.shoal;
    ctx.strokeStyle = COLORS.shoalBorder;
    ctx.lineWidth = 2;
    ctx.fillRect(s.x - s.w / 2, s.y - s.h / 2, s.w, s.h);
    ctx.strokeRect(s.x - s.w / 2, s.y - s.h / 2, s.w, s.h);
    ctx.restore();
  }

  // Lower Control Levers
  for (const lv of state.levers) {
    const sub = isLeverSubmerged(lv, state.waterLevel);
    ctx.save();
    ctx.beginPath();
    ctx.arc(lv.x, lv.y, lv.r, 0, Math.PI * 2);
    ctx.fillStyle = lv.pulled ? COLORS.leverUp : sub ? COLORS.leverDown : "#d9822b";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#fff";
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.font = "bold 11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(lv.pulled ? "ON" : sub ? "WET" : "LEVER", lv.x, lv.y + 4);
    ctx.restore();
  }

  // Horizon Mirrors (Sextant Nodes)
  for (const m of state.mirrors) {
    ctx.save();
    ctx.translate(m.x, m.y);

    // Target angle guide
    ctx.save();
    ctx.rotate(m.targetAngle);
    ctx.strokeStyle = "rgba(245, 185, 66, 0.35)";
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-28, 0);
    ctx.lineTo(28, 0);
    ctx.stroke();
    ctx.restore();

    // Mirror body
    ctx.rotate(m.angle);
    ctx.fillStyle = m.aligned ? "#48c774" : COLORS.molten;
    ctx.fillRect(-20, -5, 40, 10);
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-20, -5, 40, 10);

    // Sightline beam when aligned
    if (m.aligned) {
      ctx.strokeStyle = COLORS.beam;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(20, 0);
      ctx.lineTo(140, 0);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Rising Water Overlay
  if (state.waterLevel > 0) {
    const waterTopY = HEIGHT - state.waterLevel * 130;
    ctx.fillStyle = COLORS.water;
    ctx.fillRect(0, waterTopY, WIDTH, HEIGHT - waterTopY);
    ctx.strokeStyle = COLORS.waterLine;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, waterTopY);
    ctx.lineTo(WIDTH, waterTopY);
    ctx.stroke();
  }

  // Player
  ctx.save();
  ctx.translate(state.player.x, state.player.y);
  ctx.rotate(state.player.angle);
  ctx.beginPath();
  ctx.arc(0, 0, state.player.r, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.player;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = "#fff";
  ctx.stroke();
  // Direction pointer
  ctx.beginPath();
  ctx.moveTo(state.player.r, 0);
  ctx.lineTo(state.player.r - 6, -5);
  ctx.lineTo(state.player.r - 6, 5);
  ctx.closePath();
  ctx.fillStyle = "#120e0c";
  ctx.fill();
  ctx.restore();
}
