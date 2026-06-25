let audioCtx: AudioContext | null = null;

const getAudioContext = () => {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
};

export const playTickSound = (type: string = 'tick1') => {
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (type === 'tick1') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.05);
      gain.gain.setValueAtTime(0.5, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
    } else if (type === 'tick2') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(400, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.05);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);
    } else if (type === 'tick3') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1200, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1500, ctx.currentTime + 0.03);
      gain.gain.setValueAtTime(0.4, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);
    }

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.1);
  } catch (e) {
    console.error('Audio playback failed', e);
  }
};

export const playWinSound = (type: string = 'win1') => {
  try {
    const ctx = getAudioContext();
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(type === 'win3' ? 0.5 : 0.3, ctx.currentTime);
    gain.connect(ctx.destination);

    const playNote = (freq: number, startDelay: number, duration: number, oscType: OscillatorType = 'square') => {
      const osc = ctx.createOscillator();
      osc.type = oscType;
      osc.frequency.setValueAtTime(freq, ctx.currentTime + startDelay);
      
      const noteGain = ctx.createGain();
      noteGain.gain.setValueAtTime(1, ctx.currentTime + startDelay);
      noteGain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + startDelay + duration);
      
      osc.connect(noteGain);
      noteGain.connect(gain);
      
      osc.start(ctx.currentTime + startDelay);
      osc.stop(ctx.currentTime + startDelay + duration);
    };

    if (type === 'win1') {
      playNote(440, 0, 0.1); // A4
      playNote(554.37, 0.1, 0.1); // C#5
      playNote(659.25, 0.2, 0.1); // E5
      playNote(880, 0.3, 0.4); // A5
    } else if (type === 'win2') {
      playNote(523.25, 0, 0.15, 'sine'); // C5
      playNote(659.25, 0.15, 0.15, 'sine'); // E5
      playNote(783.99, 0.3, 0.15, 'sine'); // G5
      playNote(1046.50, 0.45, 0.4, 'sine'); // C6
    } else if (type === 'win3') {
      playNote(392.00, 0, 0.1, 'sawtooth'); // G4
      playNote(392.00, 0.15, 0.1, 'sawtooth'); // G4
      playNote(392.00, 0.3, 0.1, 'sawtooth'); // G4
      playNote(311.13, 0.45, 0.5, 'sawtooth'); // Eb4
    }
  } catch (e) {
    console.error('Audio playback failed', e);
  }
};
