import { atom } from 'nanostores';
import shopTune from '../assets/music/shop.mp3?url';
import { load, save } from './storage';
import { chooseTier } from './deviceTier';
import { signals } from './use3d';

export type Sound = 'slice' | 'pipe' | 'chime' | 'pop';

/** True while the music is really playing. */
export const $sound = atom(false);
/** The music wants to play, and the browser is waiting for the first tap. */
export const $waiting = atom(false);
let audio: AudioContext | null = null;
let room: { gain: GainNode; stop: () => void } | null = null;

function noise(ctx: AudioContext, seconds: number): AudioBufferSourceNode {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) data[i] = last = last * 0.92 + (Math.random() * 2 - 1) * 0.08;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  return source;
}

function tone(ctx: AudioContext, hz: number, at: number, length: number, loud: number): void {
  const [osc, gain] = [ctx.createOscillator(), ctx.createGain()];
  osc.frequency.value = hz;
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(loud, at + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(at);
  osc.stop(at + length);
}

function brush(ctx: AudioContext, from: number, to: number, length: number, loud: number): void {
  const [source, filter, gain] = [noise(ctx, length), ctx.createBiquadFilter(), ctx.createGain()];
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(from, ctx.currentTime);
  filter.frequency.exponentialRampToValueAtTime(to, ctx.currentTime + length);
  gain.gain.setValueAtTime(loud, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + length);
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start();
}

/** A short sound, made on the phone itself: nothing is downloaded. */
export function play(sound: Sound): void {
  if (!$sound.get() || !audio) return;
  const now = audio.currentTime;
  if (sound === 'slice') brush(audio, 2600, 500, 0.45, 0.9);
  if (sound === 'pipe') brush(audio, 500, 1100, 0.3, 0.6);
  if (sound === 'pop') tone(audio, 520, now, 0.14, 0.12);
  if (sound === 'chime') [659, 784, 1047, 1319].forEach((hz, i) => tone(audio!, hz, now + i * 0.09, 1.1, 0.09));
}

/** Turns the shop's music down while a card tune or a film plays, so two songs never play at once. */
function hush(quiet: boolean): void {
  if (audio && room) room.gain.gain.setTargetAtTime(quiet ? 0 : LOUD, audio.currentTime, 0.15);
}

const LOUD = 0.34;
/** One round of the shop's music. The file is a little longer, so it can loop without a gap. */
const ROUND = 35.5556;

/** The shop's own guitar and vibraphone tune, played from its first note. */
async function openRoom(ctx: AudioContext): Promise<void> {
  const [source, gain] = [ctx.createBufferSource(), ctx.createGain()];
  const mine = { gain, stop: () => source.stop(ctx.currentTime + 0.6) };
  room = mine;
  try {
    source.buffer = await ctx.decodeAudioData(await (await fetch(shopTune)).arrayBuffer());
  } catch {
    return; // No internet: the small sounds still work.
  }
  if (room !== mine) return;
  source.loop = true;
  source.loopStart = 0.12;
  source.loopEnd = 0.12 + ROUND;
  gain.gain.setValueAtTime(0, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(LOUD, ctx.currentTime + 1.2);
  source.connect(gain).connect(ctx.destination);
  source.start(0, 0.12);
}

export function setSound(on: boolean, quiet = false): void {
  $waiting.set(false);
  $sound.set(on);
  save('sound', on);
  if (on) {
    audio ??= new AudioContext();
    void audio.resume();
    void openRoom(audio);
    if (!quiet) play('chime');
  } else if (audio && room) {
    room.gain.gain.linearRampToValueAtTime(0, audio.currentTime + 0.5);
    try { room.stop(); } catch { /* The music had not started yet. */ }
    room = null;
  }
}

/**
 * The music is on from the start. Where the browser allows it, it plays right away. Most browsers keep every website silent until
 * the first tap or key, so there it starts with that one. Somebody who turned it off keeps it off, and weak phones and data
 * savers are not made to download it.
 */
export function startMusic(): void {
  addEventListener('velvet:tune', (e) => hush((e as CustomEvent<boolean>).detail));
  for (const kind of ['play', 'pause', 'ended'] as const) document.addEventListener(kind, (e) => e.target instanceof HTMLVideoElement && !e.target.muted && hush(kind === 'play'), true);
  document.addEventListener('visibilitychange', () => void (document.hidden ? audio?.suspend() : $sound.get() && audio?.resume()));
  const saved = load('sound');
  if (saved === false || (saved !== true && chooseTier(signals()) === 'lite') || typeof AudioContext === 'undefined') return;
  $waiting.set(true);
  const ctx = (audio ??= new AudioContext());
  const taps = ['pointerdown', 'pointerup', 'touchend', 'keydown'] as const;
  const done = () => {
    for (const kind of taps) removeEventListener(kind, wake, true);
    ctx.removeEventListener('statechange', ready);
  };
  const ready = () => {
    if (ctx.state !== 'running') return;
    done();
    if ($waiting.get()) setSound(true, true);
  };
  const wake = (e: Event) => {
    if (!$waiting.get()) return done();
    // The music button decides for itself.
    if (!(e.target as Element | null)?.closest?.('[data-music]')) void ctx.resume();
  };
  ctx.addEventListener('statechange', ready);
  for (const kind of taps) addEventListener(kind, wake, { capture: true, passive: true });
  ready();
  // Fetched quietly beforehand, so the first tap is answered at once.
  const fetchTune = () => setTimeout(() => void fetch(shopTune).catch(() => undefined), 2500);
  if (document.readyState === 'complete') fetchTune();
  else addEventListener('load', fetchTune, { once: true });
}
