export type BellTone = 'chime' | 'bell' | 'soft';

export function playBellChime(kind: 'start' | 'end', tone: BellTone = 'chime') {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();

    const notes =
      tone === 'bell'
        ? kind === 'start'
          ? [880, 1108.73]
          : [1108.73, 880]
        : tone === 'soft'
          ? kind === 'start'
            ? [440, 554.37, 659.25]
            : [659.25, 554.37, 440]
          : kind === 'start'
            ? [523.25, 659.25, 783.99]
            : [783.99, 659.25, 523.25];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = tone === 'bell' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.14);
      gain.gain.setValueAtTime(0.001, ctx.currentTime + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(
        tone === 'soft' ? 0.15 : 0.24,
        ctx.currentTime + idx * 0.14 + 0.03
      );
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.14 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.14);
      osc.stop(ctx.currentTime + idx * 0.14 + 0.48);
    });
  } catch {
    // ignore audio errors
  }
}
