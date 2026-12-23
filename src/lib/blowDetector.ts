/** Blowing is a loud, low rumble. `levels` are 0 to 255, from low sounds to high. */
export function soundsLikeBlowing(levels: Uint8Array): boolean {
  const mean = (from: number, to: number) => levels.slice(from, to).reduce((a, b) => a + b, 0) / (to - from);
  const low = mean(1, 9);
  return low > 150 && low > mean(40, 90) * 1.25;
}

/** Listens until someone blows. Sound never leaves the phone and nothing is recorded. */
export async function listenForBlow(onBlow: () => void): Promise<() => void> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  const ctx = new AudioContext();
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 512;
  ctx.createMediaStreamSource(stream).connect(analyser);
  const levels = new Uint8Array(analyser.frequencyBinCount);
  let hits = 0;
  const timer = setInterval(() => {
    analyser.getByteFrequencyData(levels);
    hits = soundsLikeBlowing(levels) ? hits + 1 : Math.max(0, hits - 1);
    if (hits >= 4) { stop(); onBlow(); }
  }, 60);
  const stop = () => {
    clearInterval(timer);
    stream.getTracks().forEach((track) => track.stop());
    if (ctx.state !== 'closed') void ctx.close();
  };
  return stop;
}
