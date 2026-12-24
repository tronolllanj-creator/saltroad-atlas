import { interact, swingOar } from './world.js';

export function attachInput(canvas, state, audio, hooks) {
  const KEYS = {
    ArrowUp: 'up',
    KeyW: 'up',
    ArrowDown: 'down',
    KeyS: 'down',
    ArrowLeft: 'left',
    KeyA: 'left',
    ArrowRight: 'right',
    KeyD: 'right',
    ShiftLeft: 'sprint',
    ShiftRight: 'sprint'
  };

  const isGameKey = (code) => {
    return (
      KEYS[code] ||
      code === 'KeyE' ||
      code === 'Space' ||
      code === 'KeyM' ||
      code === 'KeyP' ||
      code === 'KeyR' ||
      code === 'KeyN' ||
      code === 'Enter'
    );
  };

  const handleKeyDown = (e) => {
    const mapped = KEYS[e.code];
    if (mapped) {
      state.input[mapped] = true;
    }

    if (isGameKey(e.code)) {
      e.preventDefault();
    }

    if (e.repeat) return;

    if (e.code === 'Enter') {
      if (state.screen === 'title') {
        state.screen = 'play';
        hooks.announce('Game started');
      } else if (state.screen === 'won') {
        state.screen = 'play';
        hooks.announce('Game restarted');
      }
    } else if (e.code === 'KeyE') {
      if (state.screen === 'play' && !state.mapOpen) {
        interact();
      }
    } else if (e.code === 'Space') {
      if (state.screen === 'play' && !state.mapOpen) {
        swingOar();
      }
    } else if (e.code === 'KeyM') {
      if (state.screen === 'play') {
        state.mapOpen = !state.mapOpen;
        hooks.announce(state.mapOpen ? 'Map opened' : 'Map closed');
      }
    } else if (e.code === 'KeyP') {
      if (state.screen === 'play') {
        state.screen = 'pause';
        hooks.announce('Game paused');
      } else if (state.screen === 'pause') {
        state.screen = 'play';
        hooks.announce('Game resumed');
      }
    } else if (e.code === 'KeyR') {
      if (state.screen === 'won') {
        state.screen = 'play';
        hooks.announce('Game restarted');
      }
    } else if (e.code === 'KeyN') {
      audio.toggle();
      hooks.announce('Audio toggled');
    }
  };

  const handleKeyUp = (e) => {
    const mapped = KEYS[e.code];
    if (mapped) {
      state.input[mapped] = false;
    }
    if (isGameKey(e.code)) {
      e.preventDefault();
    }
  };

  const handlePointerDown = (e) => {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.clientX - rect.left;
    const clientY = e.clientY - rect.top;
    const logical = hooks.toLogical(clientX, clientY);

    if (state._hits && state._hits.length > 0) {
      for (let i = 0; i < state._hits.length; i++) {
        const hit = state._hits[i];
        if (
          logical.x >= hit.x &&
          logical.x <= hit.x + hit.w &&
          logical.y >= hit.y &&
          logical.y <= hit.y + hit.h
        ) {
          audio.play('click');
          if (hit.id === 'start' || hit.id === 'again') {
            state.screen = 'play';
            hooks.announce('Game started');
          } else if (hit.id === 'map') {
            state.mapOpen = !state.mapOpen;
            hooks.announce(state.mapOpen ? 'Map opened' : 'Map closed');
          }
          return;
        }
      }
    }

    if (state.screen === 'play' && !state.mapOpen) {
      swingOar();
    }
  };

  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);
  canvas.addEventListener('pointerdown', handlePointerDown);

  return {
    destroy() {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      canvas.removeEventListener('pointerdown', handlePointerDown);
    }
  };
}
