import { PALETTE, WORLD } from './config.js';

export function drawWorld(ctx, state) {
  const W = 1280;
  const H = 720;
  ctx.save();
  ctx.clearRect(0, 0, W, H);

  // Camera translation
  const camX = state.camera ? state.camera.x : 0;
  const camY = state.camera ? state.camera.y : 0;
  ctx.translate(-camX, -camY);

  const margin = 160;
  const viewLeft = camX - margin;
  const viewRight = camX + W + margin;
  const viewTop = camY - margin;
  const viewBottom = camY + H + margin;

  function inView(x, y, r = 0) {
    return x + r >= viewLeft && x - r <= viewRight && y + r >= viewTop && y - r <= viewBottom;
  }

  function hash(x, y) {
    let n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
    return n - Math.floor(n);
  }

  // 1. Grass base
  ctx.fillStyle = PALETTE.grass || '#8ab060';
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);

  // Grass speckles and meadow patches
  for (let x = 0; x < WORLD.width; x += 120) {
    for (let y = 0; y < WORLD.height; y += 120) {
      if (!inView(x, y, 100)) continue;
      const h1 = hash(x, y);
      const h2 = hash(x + 1, y + 2);
      if (h1 > 0.4) {
        ctx.fillStyle = h2 > 0.5 ? (PALETTE.meadow1 || '#79a04f') : (PALETTE.meadow2 || '#9ac06f');
        ctx.beginPath();
        ctx.arc(x + h1 * 40, y + h2 * 40, 35 + h1 * 25, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // 2. Wheat field rectangles near Windmill Flats
  const flatsX = 1200, flatsY = 2200;
  ctx.fillStyle = PALETTE.wheat || '#d4b15c';
  const wheatFields = [
    {x: flatsX - 250, y: flatsY - 120, w: 180, h: 100},
    {x: flatsX + 80, y: flatsY - 150, w: 220, h: 120},
    {x: flatsX - 100, y: flatsY + 80, w: 200, h: 110}
  ];
  for (const wf of wheatFields) {
    if (!inView(wf.x + wf.w/2, wf.y + wf.h/2, Math.max(wf.w, wf.h))) continue;
    ctx.fillRect(wf.x, wf.y, wf.w, wf.h);
    ctx.strokeStyle = PALETTE.wheatStroke || '#b89945';
    ctx.lineWidth = 2;
    ctx.strokeRect(wf.x, wf.y, wf.w, wf.h);
    ctx.strokeStyle = PALETTE.wheatLines || '#c2a250';
    ctx.lineWidth = 1;
    for (let rx = wf.x + 10; rx < wf.x + wf.w; rx += 14) {
      ctx.beginPath();
      ctx.moveTo(rx, wf.y);
      ctx.lineTo(rx, wf.y + wf.h);
      ctx.stroke();
    }
  }

  // 3. Dark pine forest floor blob around Pinehollow
  const pineX = 2000, pineY = 1600;
  if (inView(pineX, pineY, 600)) {
    ctx.fillStyle = PALETTE.forestFloor || '#4a6b41';
    ctx.beginPath();
    ctx.ellipse(pineX, pineY, 450, 320, 0.2, 0, Math.PI * 2);
    ctx.ellipse(pineX - 300, pineY - 200, 350, 250, -0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4. White salt pan ellipse with crack lines around Saltpan Market
  const saltX = 3000, saltY = 1400;
  if (inView(saltX, saltY, 500)) {
    ctx.fillStyle = PALETTE.saltPan || '#e8f0f2';
    ctx.beginPath();
    ctx.ellipse(saltX, saltY, 380, 260, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.saltPanBorder || '#c0d0d8';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.strokeStyle = PALETTE.saltCrack || '#b8cccf';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 8; i++) {
      const cx = saltX + (hash(i, 1) - 0.5) * 500;
      const cy = saltY + (hash(i, 2) - 0.5) * 300;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + (hash(i, 3) - 0.5) * 120, cy + (hash(i, 4) - 0.5) * 120);
      ctx.lineTo(cx + (hash(i, 5) - 0.5) * 200, cy + (hash(i, 6) - 0.5) * 200);
      ctx.stroke();
    }
  }

  // 5. Rocky slope and big snow-capped Mount Vesper triangles at landmark, snowy north-east highland
  const vesperX = 3800, vesperY = 2200;
  if (inView(vesperX, vesperY, 500)) {
    ctx.fillStyle = PALETTE.rockBase || '#706c74';
    ctx.beginPath();
    ctx.moveTo(vesperX - 350, vesperY + 300);
    ctx.lineTo(vesperX, vesperY - 320);
    ctx.lineTo(vesperX + 380, vesperY + 300);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = PALETTE.mountainStroke || '#4a464e';
    ctx.stroke();

    // Snow cap
    ctx.fillStyle = PALETTE.snow || '#f4f6fc';
    ctx.beginPath();
    ctx.moveTo(vesperX, vesperY - 320);
    ctx.lineTo(vesperX - 110, vesperY - 80);
    ctx.lineTo(vesperX - 50, vesperY - 60);
    ctx.lineTo(vesperX, vesperY - 90);
    ctx.lineTo(vesperX + 60, vesperY - 50);
    ctx.lineTo(vesperX + 120, vesperY - 70);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Snowy north-east highland
  if (inView(4300, 400, 600)) {
    ctx.fillStyle = PALETTE.highlandSnow || '#e2e6f0';
    ctx.beginPath();
    ctx.moveTo(3500, 0);
    ctx.lineTo(4800, 0);
    ctx.lineTo(4800, 1000);
    ctx.lineTo(3800, 800);
    ctx.closePath();
    ctx.fill();
  }

  // 7. River as wide blue ribbon along state.river with pale banks, stone bridge at Brinebridge
  if (state.river && state.river.length > 1) {
    ctx.strokeStyle = PALETTE.riverBank || '#b8d0c8';
    ctx.lineWidth = 42;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(state.river[0].x, state.river[0].y);
    for (let i = 1; i < state.river.length; i++) {
      ctx.lineTo(state.river[i].x, state.river[i].y);
    }
    ctx.stroke();

    ctx.strokeStyle = PALETTE.river || '#4c90b0';
    ctx.lineWidth = 28;
    ctx.beginPath();
    ctx.moveTo(state.river[0].x, state.river[0].y);
    for (let i = 1; i < state.river.length; i++) {
      ctx.lineTo(state.river[i].x, state.river[i].y);
    }
    ctx.stroke();
  }

  // Stone bridge at Brinebridge (2400, 2600)
  const bridgeX = 2400, bridgeY = 2600;
  if (inView(bridgeX, bridgeY, 150)) {
    ctx.fillStyle = PALETTE.bridgeStone || '#8a8275';
    ctx.strokeStyle = PALETTE.bridgeStroke || '#544e45';
    ctx.lineWidth = 3;
    ctx.fillRect(bridgeX - 60, bridgeY - 35, 120, 70);
    ctx.strokeRect(bridgeX - 60, bridgeY - 35, 120, 70);
    // Arches / cutouts
    ctx.fillStyle = PALETTE.river || '#4c90b0';
    ctx.fillRect(bridgeX - 40, bridgeY - 20, 25, 40);
    ctx.fillRect(bridgeX + 15, bridgeY - 20, 25, 40);
    ctx.strokeRect(bridgeX - 40, bridgeY - 20, 25, 40);
    ctx.strokeRect(bridgeX + 15, bridgeY - 20, 25, 40);
  }

  // 8. The Saltroad: thick pale route along state.road with darker edge stroke, wheel ruts, milestones
  if (state.road && state.road.length > 1) {
    ctx.strokeStyle = PALETTE.roadEdge || '#b09c78';
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(state.road[0].x, state.road[0].y);
    for (let i = 1; i < state.road.length; i++) {
      ctx.lineTo(state.road[i].x, state.road[i].y);
    }
    ctx.stroke();

    ctx.strokeStyle = PALETTE.road || '#e2cfab';
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(state.road[0].x, state.road[0].y);
    for (let i = 1; i < state.road.length; i++) {
      ctx.lineTo(state.road[i].x, state.road[i].y);
    }
    ctx.stroke();

    // Wheel ruts
    ctx.strokeStyle = PALETTE.roadRut || '#cca875';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(state.road[0].x - 4, state.road[0].y);
    for (let i = 1; i < state.road.length; i++) {
      ctx.lineTo(state.road[i].x - 4, state.road[i].y);
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(state.road[0].x + 4, state.road[0].y);
    for (let i = 1; i < state.road.length; i++) {
      ctx.lineTo(state.road[i].x + 4, state.road[i].y);
    }
    ctx.stroke();

    // Milestone stones along road
    for (let i = 4; i < state.road.length; i += 18) {
      const rx = state.road[i].x;
      const ry = state.road[i].y;
      if (!inView(rx, ry, 30)) continue;
      ctx.fillStyle = PALETTE.milestone || '#b8b2a8';
      ctx.strokeStyle = PALETTE.milestoneStroke || '#6b645a';
      ctx.lineWidth = 2;
      ctx.fillRect(rx - 6, ry - 10, 12, 16);
      ctx.strokeRect(rx - 6, ry - 10, 12, 16);
    }
  }

  // 6. Sea polygons LAST over land edges (South-West and North-East)
  // South-West sea
  ctx.fillStyle = PALETTE.sea || '#2c688c';
  ctx.strokeStyle = PALETTE.beach || '#e6d0a0';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(0, 3600);
  ctx.lineTo(0, 2500);
  ctx.quadraticCurveTo(400, 2800, 800, 3150);
  ctx.quadraticCurveTo(1300, 3400, 1750, 3600);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // North-East sea
  ctx.beginPath();
  ctx.moveTo(3550, 0);
  ctx.lineTo(4800, 0);
  ctx.lineTo(4800, 950);
  ctx.quadraticCurveTo(4500, 700, 4350, 420);
  ctx.quadraticCurveTo(4000, 200, 3550, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Animated white wave arcs using state.time
  const t = state.time || 0;
  ctx.strokeStyle = PALETTE.wave || '#ffffff';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const wx = 200 + i * 250 + Math.sin(t * 2 + i) * 30;
    const wy = 2800 + i * 120 + Math.cos(t * 1.5 + i) * 20;
    if (inView(wx, wy, 50)) {
      ctx.beginPath();
      ctx.arc(wx, wy, 18, 0, Math.PI);
      ctx.stroke();
    }
  }

  // 9. Harbour docks, posts and three sail boats near Port Saffron & Harbour of Charts
  const docks = [{x: 600, y: 3000}, {x: 1500, y: 3100}];
  for (const d of docks) {
    if (!inView(d.x, d.y, 250)) continue;
    ctx.fillStyle = PALETTE.dockWood || '#825a3c';
    ctx.strokeStyle = PALETTE.dockStroke || '#4a321e';
    ctx.lineWidth = 2;
    ctx.fillRect(d.x - 40, d.y - 15, 140, 30);
    ctx.strokeRect(d.x - 40, d.y - 15, 140, 30);
    // Posts
    for (let px = d.x - 30; px <= d.x + 80; px += 35) {
      ctx.fillRect(px - 3, d.y + 15, 6, 25);
      ctx.strokeRect(px - 3, d.y + 15, 6, 25);
    }
  }

  // Sail boats helper
  function drawBoat(bx, by, bangle) {
    if (!inView(bx, by, 80)) return;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(bangle);
    ctx.fillStyle = PALETTE.boatHull || '#5c3a21';
    ctx.strokeStyle = PALETTE.boatStroke || '#332012';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-30, -10);
    ctx.lineTo(35, -10);
    ctx.lineTo(20, 15);
    ctx.lineTo(-20, 15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Mast & sail
    ctx.fillStyle = PALETTE.boatMast || '#2e1d10';
    ctx.fillRect(-2, -35, 4, 30);
    ctx.fillStyle = PALETTE.boatSail || '#f4f0e8';
    ctx.beginPath();
    ctx.moveTo(2, -32);
    ctx.lineTo(25, -15);
    ctx.lineTo(2, -5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  drawBoat(520, 3150, 0.5);
  drawBoat(680, 3250, -0.2);
  drawBoat(1420, 3200, 1.1);

  // Market stalls with striped awnings at Saltpan Market
  if (inView(saltX, saltY, 200)) {
    ctx.fillStyle = PALETTE.stallWood || '#8a5c36';
    ctx.fillRect(saltX - 80, saltY - 80, 50, 35);
    ctx.fillStyle = PALETTE.awningRed || '#c94a38';
    ctx.beginPath();
    ctx.moveTo(saltX - 90, saltY - 80);
    ctx.lineTo(saltX - 20, saltY - 80);
    ctx.lineTo(saltX - 55, saltY - 110);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = PALETTE.stallWood || '#8a5c36';
    ctx.fillRect(saltX + 30, saltY - 80, 50, 35);
    ctx.fillStyle = PALETTE.awningBlue || '#3878c9';
    ctx.beginPath();
    ctx.moveTo(saltX + 20, saltY - 80);
    ctx.lineTo(saltX + 90, saltY - 80);
    ctx.lineTo(saltX + 55, saltY - 110);
    ctx.closePath();
    ctx.fill();
  }

  // Helper function for houses
  function drawHouse(hx, hy, hw, hh, roofCol, wallCol, windowsLit) {
    if (!inView(hx, hy, Math.max(hw, hh))) return;
    // Walls
    ctx.fillStyle = wallCol || '#d9c5a0';
    ctx.strokeStyle = PALETTE.houseStroke || '#594d38';
    ctx.lineWidth = 2;
    ctx.fillRect(hx - hw/2, hy - hh/2, hw, hh);
    ctx.strokeRect(hx - hw/2, hy - hh/2, hw, hh);

    // Door
    ctx.fillStyle = PALETTE.door || '#5c3a21';
    ctx.fillRect(hx - 8, hy + hh/2 - 20, 16, 20);

    // Windows
    ctx.fillStyle = windowsLit ? (PALETTE.windowLit || '#ffd866') : (PALETTE.window || '#4a607a');
    ctx.fillRect(hx - hw/4 - 6, hy - 5, 12, 12);
    ctx.fillRect(hx + hw/4 - 6, hy - 5, 12, 12);
    ctx.strokeRect(hx - hw/4 - 6, hy - 5, 12, 12);
    ctx.strokeRect(hx + hw/4 - 6, hy - 5, 12, 12);

    // Roof
    ctx.fillStyle = roofCol || '#a84a32';
    ctx.beginPath();
    ctx.moveTo(hx - hw/2 - 8, hy - hh/2);
    ctx.lineTo(hx, hy - hh/2 - 30);
    ctx.lineTo(hx + hw/2 + 8, hy - hh/2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Dusk window light condition based on dayT (dusk around 0.8)
  const dayT = state.dayT !== undefined ? state.dayT : 0.5;
  const windowsLit = dayT > 0.75 || dayT < 0.2;

  // 10. Town houses from state.towns plus extra deterministic decorative houses ringed around center
  if (state.towns) {
    for (const town of state.towns) {
      if (!inView(town.x, town.y, 400)) continue;
      // Main town houses
      if (town.houses) {
        for (let i = 0; i < town.houses.length; i++) {
          const h = town.houses[i];
          drawHouse(h.x, h.y, h.w || 44, h.h || 36, h.roof || '#b04a32', h.wall || '#d9c5a0', windowsLit);
        }
      }
      // Extra ring houses
      for (let i = 0; i < 5; i++) {
        const angle = (i / 5) * Math.PI * 2;
        const dist = 75 + (i % 2) * 25;
        const rx = town.x + Math.cos(angle) * dist;
        const ry = town.y + Math.sin(angle) * dist;
        const roofCol = i % 2 === 0 ? '#9e3b2e' : '#32629e';
        const wallCol = i % 3 === 0 ? '#cbb38f' : '#e6d8c3';
        drawHouse(rx, ry, 40, 32, roofCol, wallCol, windowsLit);
      }

      // Signpost with town name in large readable text above each town
      ctx.fillStyle = PALETTE.signPost || '#6e4f32';
      ctx.fillRect(town.x - 3, town.y - 70, 6, 45);
      ctx.fillStyle = PALETTE.signBoard || '#f0e2c4';
      ctx.strokeStyle = PALETTE.signStroke || '#4a3520';
      ctx.lineWidth = 2;
      ctx.fillRect(town.x - 55, town.y - 100, 110, 32);
      ctx.strokeRect(town.x - 55, town.y - 100, 110, 32);

      ctx.fillStyle = PALETTE.signText || '#2b1d12';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(town.name || 'Town', town.x, town.y - 84);
    }
  }

  // 11. Windmills, Observatory, Lighthouse
  // Windmills
  if (state.windmills) {
    for (const wm of state.windmills) {
      if (!inView(wm.x, wm.y, 150)) continue;
      const phase = wm.phase || (state.time * 2);
      // Tower
      ctx.fillStyle = PALETTE.windmillTower || '#ded5c5';
      ctx.strokeStyle = PALETTE.windmillStroke || '#6b6154';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(wm.x - 18, wm.y + 50);
      ctx.lineTo(wm.x - 10, wm.y - 40);
      ctx.lineTo(wm.x + 10, wm.y - 40);
      ctx.lineTo(wm.x + 18, wm.y + 50);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cap
      ctx.fillStyle = PALETTE.windmillCap || '#544c42';
      ctx.beginPath();
      ctx.moveTo(wm.x - 14, wm.y - 40);
      ctx.lineTo(wm.x, wm.y - 65);
      ctx.lineTo(wm.x + 14, wm.y - 40);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Sails
      ctx.save();
      ctx.translate(wm.x, wm.y - 45);
      ctx.rotate(phase);
      ctx.strokeStyle = PALETTE.windmillStroke || '#6b6154';
      ctx.lineWidth = 3;
      for (let s = 0; s < 4; s++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -50);
        ctx.stroke();
        ctx.fillStyle = PALETTE.windmillSail || 'rgba(240, 235, 220, 0.85)';
        ctx.fillRect(-6, -50, 12, 45);
        ctx.strokeRect(-6, -50, 12, 45);
      }
      ctx.restore();
    }
  }

  // Observatory (3600, 800)
  const obsX = 3600, obsY = 800;
  if (inView(obsX, obsY, 150)) {
    ctx.fillStyle = PALETTE.obsStone || '#6b6b75';
    ctx.strokeStyle = PALETTE.obsStroke || '#3d3d45';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(obsX, obsY, 40, Math.PI, 0, false);
    ctx.lineTo(obsX + 40, obsY + 40);
    ctx.lineTo(obsX - 40, obsY + 40);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Telescope slit
    ctx.fillStyle = PALETTE.obsSlit || '#222228';
    ctx.fillRect(obsX - 6, obsY - 30, 12, 40);
  }

  // Lighthouse (4200, 500) ~190 units tall
  const lhX = 4200, lhY = 500;
  if (inView(lhX, lhY, 200)) {
    // Tower body (red and white stripes)
    ctx.fillStyle = PALETTE.lhWhite || '#f0f0f4';
    ctx.strokeStyle = PALETTE.lhStroke || '#4a4a52';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lhX - 25, lhY + 95);
    ctx.lineTo(lhX - 12, lhY - 70);
    ctx.lineTo(lhX + 12, lhY - 70);
    ctx.lineTo(lhX + 25, lhY + 95);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Red stripes
    ctx.fillStyle = PALETTE.lhRed || '#b83838';
    ctx.beginPath();
    ctx.moveTo(lhX - 21, lhY + 40);
    ctx.lineTo(lhX - 17, lhY);
    ctx.lineTo(lhX + 17, lhY);
    ctx.lineTo(lhX + 21, lhY + 40);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(lhX - 15, lhY - 30);
    ctx.lineTo(lhX - 13, lhY - 55);
    ctx.lineTo(lhX + 13, lhY - 55);
    ctx.lineTo(lhX + 15, lhY - 30);
    ctx.closePath();
    ctx.fill();

    // Gallery & lamp room
    ctx.fillStyle = PALETTE.lhGallery || '#333338';
    ctx.fillRect(lhX - 18, lhY - 78, 36, 10);
    ctx.strokeRect(lhX - 18, lhY - 78, 36, 10);

    ctx.fillStyle = PALETTE.lhLamp || '#ffd740';
    ctx.fillRect(lhX - 12, lhY - 105, 24, 27);
    ctx.strokeRect(lhX - 12, lhY - 105, 24, 27);

    // Rotating light beam cone at dusk
    if (dayT > 0.7 || dayT < 0.25) {
      ctx.save();
      ctx.translate(lhX, lhY - 92);
      ctx.rotate(state.time * 3);
      ctx.fillStyle = PALETTE.lightBeam || 'rgba(255, 240, 150, 0.35)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(250, -60);
      ctx.lineTo(250, 60);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  // 12. Trees, Rocks, Flowers, Lamps
  // Skip items in sea or salt pan
  function isInOutlinedZone(x, y) {
    // Sea SW check rough
    if (x < 1750 && y > 2500) {
      if (x < 800 && y > 2500 + (x/800)*650) return true;
      if (x >= 800 && y > 3150 + ((x-800)/950)*450) return true;
    }
    // Salt pan check
    const dx = x - 3000, dy = y - 1400;
    if ((dx*dx)/(380*380) + (dy*dy)/(260*260) <= 1) return true;
    return false;
  }

  if (state.trees) {
    for (const tr of state.trees) {
      if (!inView(tr.x, tr.y, 60)) continue;
      if (isInOutlinedZone(tr.x, tr.y)) continue;
      const sz = tr.size || 24;
      // Shadow
      ctx.fillStyle = PALETTE.treeShadow || 'rgba(0,0,0,0.18)';
      ctx.beginPath();
      ctx.ellipse(tr.x + 4, tr.y + sz/2, sz * 0.7, sz * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();

      // Trunk
      ctx.fillStyle = PALETTE.treeTrunk || '#5c3a21';
      ctx.fillRect(tr.x - 3, tr.y, 6, sz * 0.6);

      // Canopy
      ctx.fillStyle = tr.type === 'pine' ? (PALETTE.pineGreen || '#2e593d') : (PALETTE.treeCanopy || '#447a51');
      ctx.strokeStyle = PALETTE.treeStroke || '#1d3b27';
      ctx.lineWidth = 2;
      if (tr.type === 'pine') {
        ctx.beginPath();
        ctx.moveTo(tr.x, tr.y - sz);
        ctx.lineTo(tr.x - sz * 0.7, tr.y);
        ctx.lineTo(tr.x + sz * 0.7, tr.y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(tr.x, tr.y - sz * 0.3, sz * 0.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
  }

  if (state.rocks) {
    for (const rk of state.rocks) {
      if (!inView(rk.x, rk.y, 40)) continue;
      if (isInOutlinedZone(rk.x, rk.y)) continue;
      const rsz = rk.size || 16;
      ctx.fillStyle = PALETTE.rock || '#827e8a';
      ctx.strokeStyle = PALETTE.rockStroke || '#4a464f';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(rk.x, rk.y, rsz, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  if (state.flowers) {
    for (const fl of state.flowers) {
      if (!inView(fl.x, fl.y, 20)) continue;
      if (isInOutlinedZone(fl.x, fl.y)) continue;
      ctx.fillStyle = fl.colour || PALETTE.flowerRed || '#d94141';
      ctx.beginPath();
      ctx.arc(fl.x, fl.y, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (state.lamps) {
    for (const lp of state.lamps) {
      if (!inView(lp.x, lp.y, 50)) continue;
      ctx.fillStyle = PALETTE.lampPost || '#3b3328';
      ctx.fillRect(lp.x - 2, lp.y - 25, 4, 30);
      ctx.fillStyle = PALETTE.lampBulb || '#ffd866';
      ctx.beginPath();
      ctx.arc(lp.x, lp.y - 28, 6, 0, Math.PI * 2);
      ctx.fill();

      if (dayT > 0.7 || dayT < 0.25) {
        ctx.fillStyle = PALETTE.lampGlow || 'rgba(255, 216, 102, 0.25)';
        ctx.beginPath();
        ctx.arc(lp.x, lp.y - 28, 30, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // 13. Pickups not taken
  if (state.pickups) {
    for (const pk of state.pickups) {
      if (pk.taken) continue;
      if (!inView(pk.x, pk.y, 30)) continue;
      const bob = Math.sin((state.time || 0) * 4 + (pk.bob || 0)) * 6;
      const py = pk.y + bob;

      if (pk.kind === 'fragment') {
        // Glowing gold scroll with halo ring
        ctx.strokeStyle = PALETTE.fragmentHalo || 'rgba(255, 215, 0, 0.4)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(pk.x, py, 16, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = PALETTE.fragmentScroll || '#f4d06f';
        ctx.strokeStyle = PALETTE.fragmentStroke || '#8a6e22';
        ctx.lineWidth = 2;
        ctx.fillRect(pk.x - 8, py - 11, 16, 22);
        ctx.strokeRect(pk.x - 8, py - 11, 16, 22);
      } else if (pk.kind === 'apple') {
        // Apple red with leaf
        ctx.fillStyle = PALETTE.appleRed || '#d93838';
        ctx.strokeStyle = PALETTE.appleStroke || '#5c1717';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(pk.x, py, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Leaf
        ctx.fillStyle = PALETTE.appleLeaf || '#41ad49';
        ctx.beginPath();
        ctx.ellipse(pk.x + 4, py - 9, 5, 3, 0.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (pk.kind === 'coin') {
        // Coin gold spinning
        const spin = Math.abs(Math.cos((state.time || 0) * 6));
        const cw = Math.max(3, 9 * spin);
        ctx.fillStyle = PALETTE.coinGold || '#f0c438';
        ctx.strokeStyle = PALETTE.coinStroke || '#8a6e12';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(pk.x, py, cw, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
  }

  // 14. Enemies: hound or crab, white flash when hitT > 0
  if (state.enemies) {
    for (const en of state.enemies) {
      if (!inView(en.x, en.y, 50)) continue;
      const isHit = (en.hitT || 0) > 0;
      ctx.save();
      ctx.translate(en.x, en.y);

      if (en.kind === 'hound') {
        ctx.fillStyle = isHit ? '#ffffff' : (PALETTE.houndBody || '#614833');
        ctx.strokeStyle = PALETTE.enemyStroke || '#2e1f14';
        ctx.lineWidth = 2;
        // Body
        ctx.beginPath();
        ctx.ellipse(0, 0, 16, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Head
        ctx.beginPath();
        ctx.arc(12, -6, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Red eyes
        ctx.fillStyle = PALETTE.enemyEye || '#e63232';
        ctx.fillRect(14, -8, 3, 3);
      } else if (en.kind === 'crab') {
        ctx.fillStyle = isHit ? '#ffffff' : (PALETTE.crabBody || '#c94a38');
        ctx.strokeStyle = PALETTE.enemyStroke || '#5c1717';
        ctx.lineWidth = 2;
        // Shell
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Claws
        ctx.beginPath();
        ctx.arc(-16, -8, 7, 0, Math.PI * 2);
        ctx.arc(16, -8, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // 15. NPCs as cloaked figures with head, belt and name label above
  if (state.npcs) {
    for (const npc of state.npcs) {
      if (!inView(npc.x, npc.y, 60)) continue;
      ctx.save();
      ctx.translate(npc.x, npc.y);
      // Cloak triangle
      ctx.fillStyle = PALETTE.npcCloak || '#386150';
      ctx.strokeStyle = PALETTE.npcStroke || '#1d3329';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -22);
      ctx.lineTo(-14, 18);
      ctx.lineTo(14, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Head
      ctx.fillStyle = PALETTE.skin || '#f7d0b4';
      ctx.beginPath();
      ctx.arc(0, -24, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Belt
      ctx.fillStyle = PALETTE.belt || '#2b1d12';
      ctx.fillRect(-10, 4, 20, 4);
      ctx.restore();

      // Name label above
      ctx.fillStyle = PALETTE.npcText || '#ffffff';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(npc.name || 'NPC', npc.x, npc.y - 36);
    }
  }

  // 16. Sail-cart: wooden bed, two big spoked wheels, crates, mast and large cream sail with teal stripe
  const cart = state.cart || { x: (state.player ? state.player.x : 200) + 30, y: state.player ? state.player.y : 200, dir: 0 };
  const cartX = cart.x, cartY = cart.y, cartDir = cart.dir || 0;
  if (inView(cartX, cartY, 120)) {
    ctx.save();
    ctx.translate(cartX, cartY);
    ctx.rotate(cartDir);

    // Wooden bed
    ctx.fillStyle = PALETTE.cartBed || '#7a5230';
    ctx.strokeStyle = PALETTE.cartStroke || '#3d2614';
    ctx.lineWidth = 2;
    ctx.fillRect(-30, -18, 60, 36);
    ctx.strokeRect(-30, -18, 60, 36);

    // Two big spoked wheels
    ctx.fillStyle = PALETTE.cartWheel || '#4a321e';
    ctx.beginPath();
    ctx.arc(-16, -20, 12, 0, Math.PI * 2);
    ctx.arc(-16, 20, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Crates inside
    ctx.fillStyle = PALETTE.cartCrate || '#9c734b';
    ctx.fillRect(-12, -10, 20, 20);
    ctx.strokeRect(-12, -10, 20, 20);

    // Mast & sail
    ctx.fillStyle = PALETTE.cartMast || '#3d2614';
    ctx.fillRect(10, -3, 4, 6);
    ctx.fillStyle = PALETTE.cartSail || '#f0ebe1';
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(45, -25);
    ctx.lineTo(25, 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Teal stripe on sail
    ctx.fillStyle = PALETTE.cartSailStripe || '#2c7a73';
    ctx.beginPath();
    ctx.moveTo(22, -12);
    ctx.lineTo(35, -20);
    ctx.lineTo(30, -5);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  // 17. Player Wren large, ~54 units tall
  const player = state.player || { x: 600, y: 3000, dir: 0, mode: 'foot', swingT: 0, hurtT: 0, walkPhase: 0 };
  const px = player.x, py = player.y;
  if (inView(px, py, 80)) {
    ctx.save();
    ctx.translate(px, py);

    // Soft shadow
    ctx.fillStyle = PALETTE.shadow || 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 24, 14, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    const isHurt = (player.hurtT || 0) > 0;
    const isCartMode = player.mode === 'cart';

    if (isCartMode) {
      // Wren seated on the cart instead of walking
      ctx.translate(cartX - px, cartY - py);
      ctx.rotate(cartDir);
      ctx.fillStyle = isHurt ? '#ffffff' : (PALETTE.cloak || '#2c7a73');
      ctx.strokeStyle = PALETTE.playerStroke || '#133835';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -10, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Head
      ctx.fillStyle = PALETTE.skin || '#f7d0b4';
      ctx.beginPath();
      ctx.arc(0, -22, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      // Walking / foot mode
      ctx.rotate(player.dir || 0);

      // Walking legs from walkPhase
      const legOffset = Math.sin(player.walkPhase || 0) * 8;
      ctx.strokeStyle = PALETTE.playerStroke || '#133835';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-4, 18);
      ctx.lineTo(-4 - legOffset, 27);
      ctx.moveTo(4, 18);
      ctx.lineTo(4 + legOffset, 27);
      ctx.stroke();

      // Teal cloak triangle pointing along player.dir
      ctx.fillStyle = isHurt ? '#ffffff' : (PALETTE.cloak || '#2c7a73');
      ctx.strokeStyle = PALETTE.playerStroke || '#133835';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -27);
      ctx.lineTo(-14, 18);
      ctx.lineTo(14, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Satchel
      ctx.fillStyle = PALETTE.satchel || '#5c3a21';
      ctx.fillRect(-10, -2, 6, 8);

      // Head with hair
      ctx.fillStyle = PALETTE.skin || '#f7d0b4';
      ctx.beginPath();
      ctx.arc(0, -27, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = PALETTE.hair || '#6b4423';
      ctx.beginPath();
      ctx.arc(0, -30, 8, Math.PI, Math.PI * 2);
      ctx.fill();

      // Oar in hand / swing arc
      if ((player.swingT || 0) > 0) {
        ctx.strokeStyle = PALETTE.oar || '#c49a6c';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, 32, -Math.PI/2, Math.PI/2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // 18. Particles & drifting translucent cloud shadows from state.clouds
  if (state.particles) {
    for (const p of state.particles) {
      if (!inView(p.x, p.y, 20)) continue;
      ctx.fillStyle = p.colour || PALETTE.particle || '#ffffff';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size || 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (state.clouds) {
    for (const cl of state.clouds) {
      const cx = cl.x || 0;
      const cy = cl.y || 0;
      const scale = cl.scale || 1;
      if (!inView(cx, cy, 200 * scale)) continue;
      ctx.fillStyle = PALETTE.cloudShadow || 'rgba(0, 0, 0, 0.08)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 120 * scale, 60 * scale, 0.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 19. Restore transform for UI/Screen overlay space (if any drawn via world or day tint)
  ctx.restore();

  // Day-cycle tint overlay over entire screen
  ctx.save();
  let tintColor = 'rgba(0, 0, 0, 0)';
  if (dayT < 0.25) {
    // Warm gold at low dayT (dawn/dusk)
    const alpha = (0.25 - dayT) * 1.2;
    tintColor = `rgba(242, 165, 60, ${Math.min(0.4, alpha)})`;
  } else if (dayT > 0.75) {
    // Violet-blue at dusk
    const alpha = (dayT - 0.75) * 1.5;
    tintColor = `rgba(40, 50, 110, ${Math.min(0.45, alpha)})`;
  }
  ctx.fillStyle = tintColor;
  ctx.fillRect(0, 0, W, H);

  // Soft vignette
  const grad = ctx.createRadialGradient(W/2, H/2, H/3, W/2, H/2, W * 0.75);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(0,0,0,0.4)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  ctx.restore();
}
