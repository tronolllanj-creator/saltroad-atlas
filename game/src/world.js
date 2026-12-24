import { FIELD, WORLD, PALETTE } from './config.js';

function makeRng(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return function() {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function createGame(seed = 1337) {
  const rng = makeRng(seed);
  const landmarks = [
    { id: 'saffron', name: 'Port Saffron', x: 600, y: 3000, kind: 'town' },
    { id: 'flats', name: 'Windmill Flats', x: 1200, y: 2200, kind: 'landmark' },
    { id: 'pinehollow', name: 'Pinehollow', x: 2000, y: 1600, kind: 'town' },
    { id: 'saltpan', name: 'Saltpan Market', x: 3000, y: 1400, kind: 'town' },
    { id: 'bridge', name: 'Brinebridge', x: 2400, y: 2600, kind: 'town' },
    { id: 'obs', name: 'Ruined Observatory', x: 3600, y: 800, kind: 'landmark' },
    { id: 'lighthouse', name: 'Gullwatch Lighthouse', x: 4200, y: 500, kind: 'landmark' },
    { id: 'charts', name: 'Harbour of Charts', x: 1500, y: 3100, kind: 'landmark' },
    { id: 'vesper', name: 'Mount Vesper', x: 3800, y: 2200, kind: 'landmark' }
  ];

  const road = [
    { x: 600, y: 3000 },
    { x: 1000, y: 2600 },
    { x: 1200, y: 2200 },
    { x: 1600, y: 1800 },
    { x: 2000, y: 1600 },
    { x: 2500, y: 1500 },
    { x: 3000, y: 1400 },
    { x: 3600, y: 1000 },
    { x: 4200, y: 500 }
  ];

  const river = [
    { x: 2400, y: 3600 },
    { x: 2400, y: 2600 },
    { x: 2300, y: 1800 },
    { x: 2600, y: 1000 },
    { x: 3000, y: 0 }
  ];

  const towns = landmarks.filter(l => l.kind === 'town').map(t => ({
    ...t,
    houses: [
      { x: t.x - 40, y: t.y - 40, w: 50, h: 40, roof: PALETTE.roof, wall: PALETTE.wall },
      { x: t.x + 20, y: t.y - 30, w: 45, h: 35, roof: PALETTE.pine, wall: PALETTE.wall }
    ]
  }));

  const trees = [];
  for (let i = 0; i < 180; i++) {
    trees.push({
      x: rng() * WORLD.width,
      y: rng() * WORLD.height,
      size: 20 + rng() * 30,
      type: rng() > 0.5 ? 'pine' : 'deciduous'
    });
  }

  const rocks = [];
  for (let i = 0; i < 80; i++) {
    rocks.push({
      x: rng() * WORLD.width,
      y: rng() * WORLD.height,
      size: 10 + rng() * 25
    });
  }

  const flowers = [];
  for (let i = 0; i < 150; i++) {
    flowers.push({
      x: rng() * WORLD.width,
      y: rng() * WORLD.height,
      colour: rng() > 0.5 ? PALETTE.gold : PALETTE.danger
    });
  }

  const lamps = landmarks.map(l => ({ x: l.x + 30, y: l.y + 30, lit: false }));
  const windmills = [{ x: 1250, y: 2150, phase: 0 }, { x: 3100, y: 1350, phase: 1.5 }];

  const npcs = [
    { name: 'Chartkeeper Mara', town: 'Port Saffron', x: 650, y: 3020, homeX: 650, homeY: 3020, dir: 0, phase: 0, line: 'Welcome, courier. Gather 6 chart fragments across the realm.', role: 'mara' },
    { name: 'Harbourmaster Dale', town: 'Pinehollow', x: 2040, y: 1620, homeX: 2040, homeY: 1620, dir: 0, phase: 1, line: 'Ah, a sealed chart for Pinehollow. Well delivered!', role: 'pinehollow' },
    { name: 'Market Reeve', town: 'Saltpan Market', x: 3040, y: 1420, homeX: 3040, homeY: 1420, dir: 0, phase: 2, line: 'Trade flows freely with these charts in hand.', role: 'saltpan' },
    { name: 'Bridge Warden', town: 'Brinebridge', x: 2440, y: 2620, homeX: 2440, homeY: 2620, dir: 0, phase: 3, line: 'The river spans wide, courier. Safe passage!', role: 'brinebridge' }
  ];

  const enemies = [];
  for (let i = 0; i < 18; i++) {
    enemies.push({
      kind: rng() > 0.5 ? 'hound' : 'crab',
      x: 800 + rng() * 3200,
      y: 500 + rng() * 2600,
      hp: 2,
      dir: rng() * Math.PI * 2,
      phase: rng() * Math.PI,
      hitT: 0
    });
  }

  const fragmentPositions = [
    { x: 1220, y: 2220 },
    { x: 2020, y: 1620 },
    { x: 3020, y: 1420 },
    { x: 2420, y: 2620 },
    { x: 3620, y: 820 },
    { x: 4180, y: 480 }
  ];

  const pickups = [];
  fragmentPositions.forEach(pos => {
    pickups.push({ kind: 'fragment', x: pos.x, y: pos.y, taken: false, bob: rng() * Math.PI });
  });
  for (let i = 0; i < 25; i++) {
    pickups.push({
      kind: rng() > 0.3 ? 'coin' : 'apple',
      x: 300 + rng() * 4200,
      y: 300 + rng() * 3000,
      taken: false,
      bob: rng() * Math.PI
    });
  }

  const clouds = [];
  for (let i = 0; i < 8; i++) {
    clouds.push({ x: rng() * WORLD.width, y: rng() * WORLD.height, scale: 1 + rng() * 2, speed: 10 + rng() * 15 });
  }

  return {
    screen: 'title',
    time: 0,
    seed,
    dayT: 0.2,
    score: 0,
    coins: 0,
    hp: 5,
    maxHp: 5,
    stamina: 100,
    fragments: 0,
    fragmentsNeeded: 6,
    stage: 0,
    deliveries: { pinehollow: false, saltpan: false, brinebridge: false },
    player: {
      x: 600,
      y: 3050,
      vx: 0,
      vy: 0,
      dir: 0,
      speed: 215,
      mode: 'foot',
      swingT: 0,
      hurtT: 0,
      walkPhase: 0
    },
    cart: {
      x: 550,
      y: 3050,
      dir: 0
    },
    input: { up: false, down: false, left: false, right: false, sprint: false },
    landmarks,
    towns,
    road,
    river,
    trees,
    rocks,
    flowers,
    lamps,
    windmills,
    npcs,
    enemies,
    pickups,
    particles: [],
    clouds,
    dialogue: null,
    message: 'Welcome to Brinemere. Talk to Chartkeeper Mara in Port Saffron.',
    messageT: 5,
    soundCue: null,
    mapOpen: false,
    objective: { x: 650, y: 3020, label: 'Talk to Mara' },
    stats: { startTime: 0, distance: 0, enemiesBeaten: 0, applesEaten: 0 },
    result: null,
    camera: { x: 0, y: 0 }
  };
}

export function updateGame(state, dt) {
  if (state.screen !== 'play') return;

  state.time += dt;
  state.dayT = (state.dayT + dt * 0.01) % 1;
  if (state.messageT > 0) state.messageT -= dt;

  const p = state.player;
  const inp = state.input;

  let moveX = 0;
  let moveY = 0;
  if (inp.left) moveX -= 1;
  if (inp.right) moveX += 1;
  if (inp.up) moveY -= 1;
  if (inp.down) moveY += 1;

  let len = Math.hypot(moveX, moveY);
  if (len > 0) {
    moveX /= len;
    moveY /= len;
    p.dir = Math.atan2(moveY, moveX);
  }

  let currentSpeed = p.mode === 'cart' ? 460 : 215;
  if (p.mode === 'foot' && inp.sprint && state.stamina > 0 && len > 0) {
    currentSpeed *= 1.55;
    state.stamina = Math.max(0, state.stamina - dt * 25);
  } else {
    state.stamina = Math.min(100, state.stamina + dt * 15);
  }

  if (p.mode === 'cart') {
    let minDist = 99999;
    for (let pt of state.road) {
      let d = Math.hypot(p.x - pt.x, p.y - pt.y);
      if (d < minDist) minDist = d;
    }
    if (minDist > 120) currentSpeed = 190;
  }

  p.vx = moveX * currentSpeed;
  p.vy = moveY * currentSpeed;
  p.x += p.vx * dt;
  p.y += p.vy * dt;

  state.stats.distance += Math.hypot(p.vx, p.vy) * dt;

  p.x = Math.max(100, Math.min(WORLD.width - 100, p.x));
  p.y = Math.max(100, Math.min(WORLD.height - 100, p.y));

  if (len > 0) {
    p.walkPhase += dt * currentSpeed * 0.02;
  }

  if (p.mode === 'cart') {
    state.cart.x = p.x;
    state.cart.y = p.y;
    state.cart.dir = p.dir;
  }

  if (p.swingT > 0) p.swingT -= dt;
  if (p.hurtT > 0) p.hurtT -= dt;

  state.camera.x += (p.x - FIELD.width / 2 - state.camera.x) * 5 * dt;
  state.camera.y += (p.y - FIELD.height / 2 - state.camera.y) * 5 * dt;
  state.camera.x = Math.max(0, Math.min(WORLD.width - FIELD.width, state.camera.x));
  state.camera.y = Math.max(0, Math.min(WORLD.height - FIELD.height, state.camera.y));

  state.particles.forEach(pt => {
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.life -= dt;
  });
  state.particles = state.particles.filter(pt => pt.life > 0);

  state.clouds.forEach(c => {
    c.x += c.speed * dt;
    if (c.x > WORLD.width + 200) c.x = -200;
  });

  state.windmills.forEach(w => {
    w.phase += dt;
  });

  state.enemies.forEach(e => {
    let dist = Math.hypot(p.x - e.x, p.y - e.y);
    if (dist < 340) {
      let angle = Math.atan2(p.y - e.y, p.x - e.x);
      e.dir = angle;
      e.x += Math.cos(angle) * 90 * dt;
      e.y += Math.sin(angle) * 90 * dt;
      if (dist < 35 && p.hurtT <= 0) {
        state.hp--;
        p.hurtT = 1;
        state.soundCue = 'hurt';
        state.message = 'Ouch! Bit by a ' + e.kind;
        state.messageT = 3;
        if (state.hp <= 0) {
          state.hp = Math.floor(state.maxHp / 2);
          p.x = 600;
          p.y = 3050;
          state.message = 'Fainted! Returned to Port Saffron.';
          state.messageT = 4;
        }
      }
    }
    if (e.hitT > 0) e.hitT -= dt;
  });

  state.pickups.forEach(pk => {
    if (!pk.taken && Math.hypot(p.x - pk.x, p.y - pk.y) < 30) {
      pk.taken = true;
      if (pk.kind === 'fragment') {
        state.fragments++;
        state.score += 500;
        state.soundCue = 'fragment';
        state.message = 'Found a glowing chart fragment! (' + state.fragments + '/6)';
        state.messageT = 4;
        if (state.fragments >= state.fragmentsNeeded && state.stage === 1) {
          state.stage = 2;
          state.message = 'All fragments gathered! Deliver charts to Pinehollow, Saltpan, Brinebridge.';
          state.messageT = 5;
        }
      } else if (pk.kind === 'coin') {
        state.coins++;
        state.score += 100;
        state.soundCue = 'coin';
      } else if (pk.kind === 'apple') {
        state.hp = Math.min(state.maxHp, state.hp + 1);
        state.score += 200;
        state.stats.applesEaten++;
        state.soundCue = 'pickup';
        state.message = 'A sweet apple restored HP.';
        state.messageT = 3;
      }
    }
  });

  updateObjective(state);
}

function updateObjective(state) {
  if (state.stage === 0) {
    let mara = state.npcs.find(n => n.role === 'mara');
    state.objective = { x: mara.x, y: mara.y, label: 'Talk to Mara' };
  } else if (state.stage === 1) {
    let frag = state.pickups.find(pk => pk.kind === 'fragment' && !pk.taken);
    if (frag) {
      state.objective = { x: frag.x, y: frag.y, label: 'Chart Fragment' };
    }
  } else if (state.stage === 2) {
    if (!state.deliveries.pinehollow) {
      let t = state.towns.find(tw => tw.id === 'pinehollow');
      state.objective = { x: t.x, y: t.y, label: 'Deliver to Pinehollow' };
    } else if (!state.deliveries.saltpan) {
      let t = state.towns.find(tw => tw.id === 'saltpan');
      state.objective = { x: t.x, y: t.y, label: 'Deliver to Saltpan Market' };
    } else if (!state.deliveries.brinebridge) {
      let t = state.towns.find(tw => tw.id === 'brinebridge');
      state.objective = { x: t.x, y: t.y, label: 'Deliver to Brinebridge' };
    } else {
      state.stage = 3;
      let lh = state.landmarks.find(l => l.id === 'lighthouse');
      state.objective = { x: lh.x, y: lh.y, label: 'Climb Gullwatch Lighthouse' };
    }
  } else if (state.stage === 3) {
    let lh = state.landmarks.find(l => l.id === 'lighthouse');
    state.objective = { x: lh.x, y: lh.y, label: 'Light the Lamp' };
  }
}

export function interact(state) {
  const p = state.player;
  if (state.dialogue) {
    state.dialogue = null;
    return;
  }

  let nearNpc = state.npcs.find(n => Math.hypot(p.x - n.x, p.y - n.y) < 90);
  if (nearNpc) {
    state.dialogue = { name: nearNpc.name, text: nearNpc.line, t: 0 };
    state.soundCue = 'talk';
    if (nearNpc.role === 'mara' && state.stage === 0) {
      state.stage = 1;
      state.message = 'Mara assigned the quest: Gather 6 chart fragments!';
      state.messageT = 5;
    } else if (nearNpc.role === 'pinehollow' && state.stage >= 2 && !state.deliveries.pinehollow) {
      state.deliveries.pinehollow = true;
      state.score += 1000;
      state.soundCue = 'deliver';
      state.message = 'Delivered chart to Pinehollow!';
      state.messageT = 4;
    } else if (nearNpc.role === 'saltpan' && state.stage >= 2 && !state.deliveries.saltpan) {
      state.deliveries.saltpan = true;
      state.score += 1000;
      state.soundCue = 'deliver';
      state.message = 'Delivered chart to Saltpan Market!';
      state.messageT = 4;
    } else if (nearNpc.role === 'brinebridge' && state.stage >= 2 && !state.deliveries.brinebridge) {
      state.deliveries.brinebridge = true;
      state.score += 1000;
      state.soundCue = 'deliver';
      state.message = 'Delivered chart to Brinebridge!';
      state.messageT = 4;
    }
    return;
  }

  let cartDist = Math.hypot(p.x - state.cart.x, p.y - state.cart.y);
  if (cartDist < 80) {
    if (p.mode === 'foot') {
      p.mode = 'cart';
      state.soundCue = 'mount';
      state.message = 'Mounted sail-cart.';
    } else {
      p.mode = 'foot';
      state.soundCue = 'mount';
      state.message = 'Dismounted sail-cart.';
    }
    state.messageT = 3;
    return;
  }

  let lh = state.landmarks.find(l => l.id === 'lighthouse');
  if (state.stage === 3 && Math.hypot(p.x - lh.x, p.y - lh.y) < 100) {
    state.stage = 4;
    state.screen = 'won';
    state.soundCue = 'win';
    state.lamps.forEach(l => l.lit = true);
    let grade = state.score > 6000 ? 'S' : state.score > 4000 ? 'A' : 'B';
    state.result = { grade, time: Math.floor(state.time), score: state.score };
    state.message = 'Gullwatch Lighthouse lamp lit! Kingdom charted!';
    state.messageT = 10;
    return;
  }
}

export function swingOar(state) {
  const p = state.player;
  if (p.swingT > 0 || p.mode === 'cart') return;
  p.swingT = 0.3;
  state.soundCue = 'swing';

  let hitAny = false;
  state.enemies.forEach(e => {
    let dist = Math.hypot(p.x - e.x, p.y - e.y);
    if (dist < 95) {
      e.hp--;
      e.hitT = 0.2;
      hitAny = true;
      state.soundCue = 'hit';
      state.score += 150;
      state.stats.enemiesBeaten++;
      e.x += Math.cos(p.dir) * 50;
      e.y += Math.sin(p.dir) * 50;
      for (let i = 0; i < 6; i++) {
        state.particles.push({
          x: e.x,
          y: e.y,
          vx: (Math.random() - 0.5) * 150,
          vy: (Math.random() - 0.5) * 150,
          life: 0.4,
          colour: PALETTE.danger,
          size: 4
        });
      }
    }
  });

  if (hitAny) {
    state.message = 'Struck enemy with the oar!';
    state.messageT = 2;
  }
}

export function stageShot(state, name) {
  state.screen = 'play';
  if (name === 'cover') {
    state.player.x = 600;
    state.player.y = 3050;
    state.player.mode = 'foot';
    state.dayT = 0.1;
  } else if (name === 'road') {
    state.player.x = 1200;
    state.player.y = 2200;
    state.player.mode = 'cart';
    state.fragments = 3;
    state.stage = 1;
    state.dayT = 0.5;
  } else if (name === 'map') {
    state.mapOpen = true;
    state.player.x = 2000;
    state.player.y = 1600;
    state.stage = 2;
    state.deliveries.pinehollow = true;
  } else if (name === 'dusk') {
    state.player.x = 4200;
    state.player.y = 500;
    state.player.mode = 'foot';
    state.stage = 3;
    state.fragments = 6;
    state.dayT = 0.8;
  }
}
