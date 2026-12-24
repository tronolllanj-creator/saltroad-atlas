import { FIELD, WORLD } from './config.js';
import { createGame, updateGame, stageShot } from './world.js';
import { drawWorld } from './render.js';
import { drawHud } from './hud.js';
import { createAudio } from './audio.js';
import { attachInput } from './input.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

canvas.width = FIELD.width;
canvas.height = FIELD.height;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seedStr = params.get('seed');
const seed = seedStr ? parseInt(seedStr, 10) : 12345;

const audio = createAudio();
const state = createGame(seed);

const hooks = {
  toLogical: (clientX, clientY) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  },
  announce: (str) => {
    state.message = str;
    state.messageT = 5;
  }
};

attachInput(canvas, state, audio, hooks);

if (shotName) {
  stageShot(state, shotName);
}

function clampCamera() {
  state.camera.x = Math.max(0, Math.min(WORLD.width - FIELD.width, state.player.x - FIELD.width / 2));
  state.camera.y = Math.max(0, Math.min(WORLD.height - FIELD.height, state.player.y - FIELD.height / 2));
}

clampCamera();
updateGame(state, 0.001);
clampCamera();
if (shotName === 'cover') {
  state.screen = 'play';
  state.message = 'SALTROAD ATLAS - Welcome to Brinemere. Talk to Chartkeeper Mara.';
  state.messageT = 99;
} else if (shotName === 'road') {
  state.fragments = 3;
  state.message = 'Riding the Saltroad: the sail-cart flies on the route.';
  state.messageT = 99;
} else if (shotName === 'map') {
  state.message = 'The Saltroad Atlas: every landmark labelled.';
  state.messageT = 99;
} else if (shotName === 'dusk') {
  state.fragments = 6;
  state.message = 'Dusk at Gullwatch: light the lighthouse lamp.';
  state.messageT = 99;
}

let lastTime = performance.now();

function loop(now) {
  let dt = (now - lastTime) / 1000;
  lastTime = now;
  if (dt > 0.05) dt = 0.05;

  if (shotName) {
    state.time += dt;
  } else {
    updateGame(state, dt);
    clampCamera();
  }

  if (state.soundCue) {
    audio.play(state.soundCue);
    state.soundCue = null;
  }

  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  drawWorld(ctx, state);
  drawHud(ctx, state);

  status.textContent = `Stage: ${state.stage} | Pos: ${Math.floor(state.player.x)},${Math.floor(state.player.y)} | Mode: ${state.player.mode}`;

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
