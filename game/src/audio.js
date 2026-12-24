export function createAudio() {
  let ctx = null;
  let muted = false;
  let masterGain = null;

  function getCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        ctx = new AudioCtx();
        masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(0.3, ctx.currentTime);
        masterGain.connect(ctx.destination);
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume();
    }
    return ctx;
  }

  function playTone(freqs, type, durations, delays, gains) {
    if (muted) return;
    const c = getCtx();
    if (!c) return;

    const now = c.currentTime;
    for (let i = 0; i < freqs.length; i++) {
      const start = now + (delays ? delays[i] : i * (durations[i] || 0.1));
      const dur = durations[i] || 0.1;
      const freq = freqs[i];
      const gainVal = gains ? gains[i] : 0.2;

      const osc = c.createOscillator();
      const gain = c.createGain();

      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(gainVal, start);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      osc.connect(gain);
      gain.connect(masterGain);

      osc.start(start);
      osc.stop(start + dur);
    }
  }

  function playNoise(duration, gainVal, filterFreq) {
    if (muted) return;
    const c = getCtx();
    if (!c) return;

    const now = c.currentTime;
    const bufferSize = c.sampleRate * duration;
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = c.createBufferSource();
    noise.buffer = buffer;

    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq || 800, now);

    const gain = c.createGain();
    gain.gain.setValueAtTime(gainVal || 0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);

    noise.start(now);
  }

  return {
    get muted() {
      return muted;
    },
    set muted(val) {
      muted = !!val;
    },
    toggle() {
      muted = !muted;
      return muted;
    },
    play(name) {
      if (muted) return;
      switch (name) {
        case 'pickup':
          playTone([440, 660, 880], 'triangle', [0.08, 0.08, 0.12], [0, 0.06, 0.12], [0.2, 0.2, 0.25]);
          break;
        case 'fragment':
          playTone([523.25, 659.25, 783.99, 1046.5], 'sine', [0.1, 0.1, 0.1, 0.25], [0, 0.08, 0.16, 0.24], [0.2, 0.25, 0.3, 0.35]);
          break;
        case 'coin':
          playTone([987.77, 1318.51], 'sine', [0.08, 0.2], [0, 0.06], [0.2, 0.3]);
          break;
        case 'talk':
          playTone([300, 350], 'square', [0.05, 0.05], [0, 0.05], [0.1, 0.1]);
          break;
        case 'deliver':
          playTone([392, 523.25, 659.25, 783.99], 'triangle', [0.1, 0.1, 0.1, 0.3], [0, 0.08, 0.16, 0.24], [0.25, 0.25, 0.25, 0.3]);
          break;
        case 'swing':
          playNoise(0.12, 0.3, 400);
          break;
        case 'hit':
          playTone([150, 100], 'sawtooth', [0.08, 0.12], [0, 0.05], [0.3, 0.2]);
          break;
        case 'hurt':
          playTone([220, 140, 90], 'sawtooth', [0.1, 0.1, 0.15], [0, 0.08, 0.16], [0.3, 0.3, 0.3]);
          break;
        case 'mount':
          playTone([200, 280, 380], 'triangle', [0.08, 0.08, 0.12], [0, 0.06, 0.12], [0.2, 0.2, 0.25]);
          break;
        case 'win':
          playTone([523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5], 'sine', [0.15, 0.15, 0.15, 0.15, 0.15, 0.15, 0.15, 0.4], [0, 0.12, 0.24, 0.36, 0.48, 0.6, 0.72, 0.84], [0.2, 0.2, 0.2, 0.2, 0.25, 0.25, 0.3, 0.35]);
          break;
        case 'click':
          playTone([600], 'sine', [0.03], [0], [0.15]);
          break;
        case 'gull':
          playTone([1200, 1400, 1000], 'sawtooth', [0.1, 0.15, 0.2], [0, 0.08, 0.2], [0.1, 0.12, 0.08]);
          break;
        default:
          break;
      }
    }
  };
}
