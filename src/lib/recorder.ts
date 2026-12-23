import { CARD, drawFrame, type CardData, type Template } from './cardRenderer';
import { readyTune } from './card/music';
import type { Tier } from './deviceTier';

const sizes: Record<Tier, { scale: number; fps: number }> = { high: { scale: 1, fps: 30 }, medium: { scale: 0.75, fps: 30 }, lite: { scale: 0.75, fps: 24 } };

/** The first video type this browser can really record: MP4 if possible, because every phone plays it. */
export function videoType(): string | null {
  if (typeof MediaRecorder === 'undefined' || !HTMLCanvasElement.prototype.captureStream) return null;
  const types = ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4;codecs=avc1.42E01F,opus', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  return types.find((t) => MediaRecorder.isTypeSupported(t)) ?? null;
}

function surface(scale: number) {
  const canvas = document.createElement('canvas');
  canvas.width = CARD.width * scale;
  canvas.height = CARD.height * scale;
  const g = canvas.getContext('2d')!;
  g.scale(scale, scale);
  return { canvas, g };
}

/** Records the nine-second card in real time. Resolves to null when cancelled. */
export async function recordCard(template: Template, data: CardData, tier: Tier, onProgress: (p: number) => void, signal: AbortSignal): Promise<File | null> {
  const type = videoType();
  if (!type) return pictureOfCard(template, data);
  const { scale, fps } = sizes[tier];
  const { canvas, g } = surface(scale);
  drawFrame(g, template, data, 0);
  const stream = canvas.captureStream(fps);
  // The tune goes straight into the film: the phone stays quiet while it records.
  const audio = new AudioContext();
  const track = audio.createMediaStreamDestination();
  if (template.tune !== 'none') stream.addTrack(track.stream.getAudioTracks()[0]!);
  const startTune = await readyTune(audio, track, template.tune);
  const recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 3_500_000 });
  const pieces: Blob[] = [];
  recorder.ondataavailable = (e) => { if (e.data.size) pieces.push(e.data); };
  return new Promise((resolve, reject) => {
    recorder.onerror = () => { void audio.close(); reject(new Error('Recording stopped')); };
    recorder.onstop = () => {
      void audio.close();
      const plain = type.split(';')[0]!;
      resolve(signal.aborted ? null : new File(pieces, `velvet-crumb-card.${plain.split('/')[1]}`, { type: plain }));
    };
    const began = performance.now();
    const step = () => {
      const t = (performance.now() - began) / 1000;
      if (signal.aborted || t >= CARD.seconds) { recorder.stop(); return; }
      drawFrame(g, template, data, t);
      onProgress(t / CARD.seconds);
      requestAnimationFrame(step);
    };
    startTune();
    recorder.start(500);
    requestAnimationFrame(step);
  });
}

/** For browsers that cannot record video. */
export function pictureOfCard(template: Template, data: CardData): Promise<File> {
  const { canvas, g } = surface(1);
  drawFrame(g, template, data, 8);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(new File([b], 'velvet-crumb-card.png', { type: 'image/png' })) : reject(new Error('No picture'))), 'image/png'));
}
