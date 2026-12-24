import { FIELD, WORLD, PALETTE, FONT } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawPanel(ctx, x, y, w, h, r = 10, fill = PALETTE.PARCHMENT, stroke = PALETTE.INK) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, r);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let curY = y;
  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    const metrics = ctx.measureText(testLine);
    const testWidth = metrics.width;
    if (testWidth > maxWidth && n > 0) {
      ctx.fillText(line, x, curY);
      line = words[n] + ' ';
      curY += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line, x, curY);
}

function formatTime(dayT) {
  const totalMinutes = Math.floor(dayT * 1440);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const hh = String(hours).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function drawHud(ctx, state) {
  if (!state._hits) {
    state._hits = [];
  } else {
    state._hits.length = 0;
  }

  const screen = state.screen || 'game';

  if (screen === 'title') {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, 1280, 720);

    drawPanel(ctx, 240, 60, 800, 600, 16, PALETTE.PARCHMENT, PALETTE.INK);

    ctx.fillStyle = PALETTE.INK;
    ctx.font = `bold 48px ${FONT.family}`;
    ctx.textAlign = 'center';
    ctx.fillText('SALTROAD ATLAS', 640, 130);

    ctx.font = `22px ${FONT.family}`;
    ctx.fillText('A chart-courier crossing of Brinemere', 640, 170);

    ctx.font = `18px ${FONT.family}`;
    ctx.textAlign = 'left';
    ctx.fillText('1. Talk to Chartkeeper Mara in Port Saffron', 300, 230);
    ctx.fillText('2. Gather chart fragments and deliver sealed charts', 300, 265);
    ctx.fillText('3. Light the Gullwatch Lighthouse lamp to complete the atlas', 300, 300);

    ctx.font = `bold 20px ${FONT.family}`;
    ctx.fillText('CONTROLS:', 300, 350);
    ctx.font = `16px ${FONT.family}`;
    ctx.fillText('WASD / Arrows: Move  |  E: Interact / Mount Cart  |  Space: Swing  |  M: Map', 300, 380);

    const btnX = 500, btnY = 480, btnW = 280, btnH = 65;
    drawPanel(ctx, btnX, btnY, btnW, btnH, 10, PALETTE.GOLD, PALETTE.INK);
    ctx.fillStyle = PALETTE.INK;
    ctx.font = `bold 24px ${FONT.family}`;
    ctx.textAlign = 'center';
    ctx.fillText('START THE CROSSING', btnX + btnW / 2, btnY + 41);

    state._hits.push({ x: btnX, y: btnY, w: btnW, h: btnH, id: 'start' });

    ctx.restore();
    drawMinimap(ctx, state, 1020, 20, 240, 180);
    return;
  }

  if (screen === 'pause') {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, 1280, 720);

    drawPanel(ctx, 440, 240, 400, 240, 12, PALETTE.PARCHMENT, PALETTE.INK);
    ctx.fillStyle = PALETTE.INK;
    ctx.font = `bold 36px ${FONT.family}`;
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', 640, 300);
    ctx.font = `18px ${FONT.family}`;
    ctx.fillText('Press ESC or P to Resume', 640, 360);
    ctx.fillText('Press M to view Atlas', 640, 400);
    ctx.restore();
    return;
  }

  if (screen === 'won') {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, 1280, 720);

    drawPanel(ctx, 360, 120, 560, 500, 16, PALETTE.PARCHMENT, PALETTE.INK);
    ctx.fillStyle = PALETTE.INK;
    ctx.font = `bold 40px ${FONT.family}`;
    ctx.textAlign = 'center';
    ctx.fillText('THE LAMP IS LIT', 640, 190);

    const res = state.result || { grade: 'A', time: 300, score: 1500 };
    const mins = Math.floor(res.time / 60);
    const secs = res.time % 60;

    ctx.font = `24px ${FONT.family}`;
    ctx.fillText(`Final Grade: ${res.grade}`, 640, 250);
    ctx.fillText(`Time: ${mins}m ${secs}s`, 640, 290);
    ctx.fillText(`Score: ${res.score}`, 640, 330);
    ctx.fillText(`Fragments: ${state.fragments || 0} / ${state.fragmentsNeeded || 5}`, 640, 370);

    const btnX = 500, btnY = 470, btnW = 280, btnH = 65;
    drawPanel(ctx, btnX, btnY, btnW, btnH, 10, PALETTE.GOLD, PALETTE.INK);
    ctx.fillStyle = PALETTE.INK;
    ctx.font = `bold 24px ${FONT.family}`;
    ctx.fillText('RIDE AGAIN', btnX + btnW / 2, btnY + 41);

    state._hits.push({ x: btnX, y: btnY, w: btnW, h: btnH, id: 'again' });

    ctx.restore();
    return;
  }

  if (state.mapOpen) {
    drawFullAtlas(ctx, state);
    return;
  }

  // Top-Left Quest Panel
  drawPanel(ctx, 20, 20, 380, 180, 10, PALETTE.PARCHMENT, PALETTE.INK);
  ctx.fillStyle = PALETTE.INK;
  ctx.font = `bold 16px ${FONT.family}`;
  ctx.textAlign = 'left';
  ctx.fillText('CURRENT TASK', 35, 48);

  ctx.font = `14px ${FONT.family}`;
  let taskText = '';
  const stage = state.stage || 0;
  const fNeeded = state.fragmentsNeeded || 5;
  const fCount = state.fragments || 0;
  const deliveries = state.deliveries || {};
  let delivCount = 0;
  Object.keys(deliveries).forEach(k => { if (deliveries[k]) delivCount++; });

  if (stage === 0) taskText = 'Talk to Chartkeeper Mara in Port Saffron';
  else if (stage === 1) taskText = `Gather chart fragments (${fCount}/${fNeeded})`;
  else if (stage === 2) taskText = `Deliver sealed charts (${delivCount}/3)`;
  else if (stage === 3) taskText = 'Light the Gullwatch Lighthouse lamp';
  else taskText = 'The atlas is complete!';

  ctx.fillText(taskText, 35, 78);

  if (state. objective) {
    const pX = state.player ? state.player.x : 0;
    const pY = state.player ? state.player.y : 0;
    const oX = state.objective.x;
    const oY = state.objective.y;
    const distM = Math.round(Math.hypot(oX - pX, oY - pY) / 10);
    const label = state.objective.label || 'Objective';
    ctx.fillText(`${label}: ${distM}m`, 35, 115);

    const angle = Math.atan2(oY - pY, oX - pX);
    ctx.save();
    ctx.translate(85, 155);
    ctx.rotate(angle);
    ctx.fillStyle = PALETTE.GOLD;
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(-8, -8);
    ctx.lineTo(-4, 0);
    ctx.lineTo(-8, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Top-Centre Compass Strip
  drawPanel(ctx, 510, 15, 260, 40, 8, PALETTE.PARCHMENT, PALETTE.INK);
  ctx.fillStyle = PALETTE.INK;
  ctx.font = `bold 14px ${FONT.family}`;
  ctx.textAlign = 'center';
  ctx.fillText('N     E     S     W', 640, 40);
  ctx.fillStyle = PALETTE.GOLD;
  ctx.beginPath();
  ctx.moveTo(640, 15);
  ctx.lineTo(635, 23);
  ctx.lineTo(645, 23);
  ctx.closePath();
  ctx.fill();

  // Top-Right Minimap
  drawMinimap(ctx, state, 1030, 20, 230, 180);

  // Bottom-Left Hearts & Stamina
  drawPanel(ctx, 20, 630, 240, 70, 10, PALETTE.PARCHMENT, PALETTE.INK);
  const hp = state.hp !== undefined ? state.hp : 5;
  const maxHp = state.maxHp || 5;
  for (let i = 0; i < maxHp; i++) {
    ctx.fillStyle = i < hp ? PALETTE.DANGER : '#888';
    ctx.beginPath();
    const hx = 38 + i * 26;
    const hy = 648;
    ctx.arc(hx, hy, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  const stamina = state.stamina !== undefined ? state.stamina : 100;
  ctx.fillStyle = '#ddd';
  ctx.fillRect(35, 668, 210, 12);
  ctx.fillStyle = PALETTE.GOLD;
  ctx.fillRect(35, 668, 210 * (stamina / 100), 12);
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(35, 668, 210, 12);

  // Bottom-Right Panel
  drawPanel(ctx, 960, 610, 300, 90, 10, PALETTE.PARCHMENT, PALETTE.INK);
  ctx.fillStyle = PALETTE.INK;
  ctx.font = `15px ${FONT.family}`;
  ctx.textAlign = 'left';
  ctx.fillText(`Coins: ${state.coins || 0}`, 980, 638);
  ctx.fillText(`Fragments: ${fCount}/${fNeeded}`, 1120, 638);
  ctx.fillText(`Time: ${formatTime(state.dayT || 0)}`, 980, 665);
  const modeStr = (state.player && state.player.mode === 'cart') ? 'Sail-cart' : 'On foot';
  ctx.fillText(`Mode: ${modeStr}`, 1120, 665);
  ctx.fillText(`Score: ${state.score || 0}`, 980, 690);

  // Bottom-Centre Controls Hint Line
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  roundRect(ctx, 420, 675, 440, 30, 6);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = `14px ${FONT.family}`;
  ctx.textAlign = 'center';
  ctx.fillText('WASD: Move | E: Interact/Cart | Space: Swing | M: Map', 640, 695);
  ctx.restore();

  // Centre Interact / Prompt
  let promptText = '';
  if (state.player) {
    const pX = state.player.x;
    const pY = state.player.y;
    let nearNpc = null;
    if (state.npcs) {
      for (const npc of state.npcs) {
        if (Math.hypot(npc.x - pX, npc.y - pY) < 90) {
          nearNpc = npc;
          break;
        }
      }
    }
    if (nearNpc) {
      promptText = `E: Talk to ${nearNpc.name}`;
    } else if (state.cart && state.player.mode === 'foot') {
      if (Math.hypot(state.cart.x - pX, state.cart.y - pY) < 90) {
        promptText = 'E: Mount sail-cart';
      }
    } else if (state.player.mode === 'cart') {
      promptText = 'E: Dismount';
    }
  }

  if (promptText) {
    ctx.save();
    ctx.fillStyle = PALETTE.PARCHMENT;
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 2;
    const pWidth = ctx.measureText(promptText).width + 30;
    roundRect(ctx, 640 - pWidth / 2, 530, pWidth, 36, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.INK;
    ctx.font = `bold 16px ${FONT.family}`;
    ctx.textAlign = 'center';
    ctx.fillText(promptText, 640, 553);
    ctx.restore();
  }

  // Dialogue Box Bottom Centre
  if (state.dialogue) {
    drawPanel(ctx, 290, 480, 700, 130, 12, PALETTE.PARCHMENT, PALETTE.INK);
    ctx.fillStyle = PALETTE.INK;
    ctx.font = `bold 16px ${FONT.family}`;
    ctx.textAlign = 'left';
    ctx.fillText(state.dialogue.name || 'Speaker', 320, 510);

    ctx.font = `15px ${FONT.family}`;
    wrapText(ctx, state.dialogue.text || '', 320, 538, 640, 22);
  }

  // Message Banner Top Centre
  if (state.messageT > 0 && state.message) {
    ctx.save();
    const mWidth = 500;
    const mX = 640 - mWidth / 2;
    drawPanel(ctx, mX, 70, mWidth, 45, 8, PALETTE.GOLD, PALETTE.INK);
    ctx.fillStyle = PALETTE.INK;
    ctx.font = `bold 16px ${FONT.family}`;
    ctx.textAlign = 'center';
    ctx.fillText(state.message, 640, 98);
    ctx.restore();
  }
}

function drawMinimap(ctx, state, x, y, w, h) {
  ctx.save();
  drawPanel(ctx, x, y, w, h, 8, PALETTE.SEA, PALETTE.INK);

  ctx.save();
  ctx.beginPath();
  roundRect(ctx, x, y, w, h, 8);
  ctx.clip();

  // Transform world to minimap
  const sX = w / WORLD.width;
  const sY = h / WORLD.height;

  // Land shape approximation
  ctx.fillStyle = PALETTE.LAND;
  ctx.beginPath();
  ctx.ellipse(x + w * 0.5, y + h * 0.5, w * 0.45, h * 0.4, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Salt pans
  ctx.fillStyle = PALETTE.PARCHMENT;
  ctx.fillRect(x + w * 0.6, y + h * 0.35, 20, 15);

  // Road polyline
  if (state.road && state.road.length > 1) {
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 2]);
    ctx.beginPath();
    state.road.forEach((pt, idx) => {
      const mx = x + pt.x * sX;
      const my = y + pt.y * sY;
      if (idx === 0) ctx.moveTo(mx, my);
      else ctx.lineTo(mx, my);
    });
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Landmarks
  if (state.landmarks) {
    state.landmarks.forEach(lm => {
      const lx = x + lm.x * sX;
      const ly = y + lm.y * sY;
      ctx.fillStyle = PALETTE.DANGER;
      ctx.beginPath();
      ctx.arc(lx, ly, 3, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // Objective star
  if (state.objective) {
    const ox = x + state.objective.x * sX;
    const oy = y + state.objective.y * sY;
    ctx.fillStyle = PALETTE.GOLD;
    ctx.beginPath();
    ctx.arc(ox, oy, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Player arrow
  if (state.player) {
    const px = x + state.player.x * sX;
    const py = y + state.player.y * sY;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(px, py, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // Label
  ctx.fillStyle = PALETTE.INK;
  ctx.font = `bold 11px ${FONT.family}`;
  ctx.textAlign = 'center';
  ctx.fillText('ATLAS - Press M', x + w / 2, y + h - 6);

  ctx.restore();
}

function drawFullAtlas(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
  ctx.fillRect(0, 0, 1280, 720);

  const pW = 1120, pH = 640;
  const pX = (1280 - pW) / 2;
  const pY = (720 - pH) / 2;

  drawPanel(ctx, pX, pY, pW, pH, 16, PALETTE.PARCHMENT, PALETTE.INK);

  ctx.fillStyle = PALETTE.INK;
  ctx.font = `bold 28px ${FONT.family}`;
  ctx.textAlign = 'center';
  ctx.fillText('THE SALTROAD ATLAS - KINGDOM OF BRINEMERE', pX + pW / 2, pY + 40);

  // Map container
  const mX = pX + 50;
  const mY = pY + 70;
  const mW = pW - 100;
  const mH = pH - 160;

  ctx.save();
  ctx.fillStyle = PALETTE.SEA;
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 2;
  roundRect(ctx, mX, mY, mW, mH, 10);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  roundRect(ctx, mX, mY, mW, mH, 10);
  ctx.clip();

  const sX = mW / WORLD.width;
  const sY = mH / WORLD.height;

  // Land shape
  ctx.fillStyle = PALETTE.LAND;
  ctx.beginPath();
  ctx.ellipse(mX + mW * 0.5, mY + mH * 0.5, mW * 0.46, mH * 0.42, 0.15, 0, Math.PI * 2);
  ctx.fill();

  // Pine forest patch
  ctx.fillStyle = '#2d4a2d';
  ctx.beginPath();
  ctx.ellipse(mX + mW * 0.42, mY + mH * 0.45, 80, 50, 0.3, 0, Math.PI * 2);
  ctx.fill();

  // Salt pans
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(mX + mW * 0.65, mY + mH * 0.4, 60, 30, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Mount Vesper triangle with snow
  ctx.fillStyle = '#655';
  ctx.beginPath();
  const vX = mX + 3800 * sX;
  const vY = mY + 2200 * sY;
  ctx.moveTo(vX, vY - 30);
  ctx.lineTo(vX - 25, vY + 20);
  ctx.lineTo(vX + 25, vY + 20);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.moveTo(vX, vY - 30);
  ctx.lineTo(vX - 10, vY - 10);
  ctx.lineTo(vX + 10, vY - 10);
  ctx.closePath();
  ctx.fill();

  // River
  if (state.river && state.river.length > 1) {
    ctx.strokeStyle = PALETTE.SEA;
    ctx.lineWidth = 3;
    ctx.beginPath();
    state.river.forEach((pt, idx) => {
      const rx = mX + pt.x * sX;
      const ry = mY + pt.y * sY;
      if (idx === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    });
    ctx.stroke();
  }

  // Road route
  if (state.road && state.road.length > 1) {
    ctx.strokeStyle = PALETTE.GOLD;
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    state.road.forEach((pt, idx) => {
      const rx = mX + pt.x * sX;
      const ry = mY + pt.y * sY;
      if (idx === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    });
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Landmarks & labels
  if (state.landmarks) {
    state.landmarks.forEach(lm => {
      const lx = mX + lm.x * sX;
      const ly = mY + lm.y * sY;
      ctx.fillStyle = PALETTE.DANGER;
      ctx.beginPath();
      ctx.arc(lx, ly, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = PALETTE.INK;
      ctx.font = `17px ${FONT.family}`;
      ctx.textAlign = 'left';
      ctx.fillText(lm.name, lx + 8, ly + 5);
    });
  }

  // Objective star
  if (state.objective) {
    const ox = mX + state.objective.x * sX;
    const oy = mY + state.objective.y * sY;
    ctx.fillStyle = PALETTE.GOLD;
    ctx.beginPath();
    ctx.arc(ox, oy, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Player arrow
  if (state.player) {
    const px = mX + state.player.x * sX;
    const py = mY + state.player.y * sY;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();

  // Legend and footer
  ctx.fillStyle = PALETTE.INK;
  ctx.font = `16px ${FONT.family}`;
  ctx.textAlign = 'left';
  ctx.fillText('Legend: --- Saltroad Route    ★ Objective    ● You / Landmark', pX + 50, pY + pH - 30);

  ctx.textAlign = 'right';
  ctx.fillText('Press M to close', pX + pW - 50, pY + pH - 30);

  ctx.restore();
}
