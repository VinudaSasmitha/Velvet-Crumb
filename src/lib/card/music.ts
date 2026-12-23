// Tunes for cards and gifts, played on recorded instruments (made by music/make_tunes.py).
const files = import.meta.glob<string>('../../assets/music/*.mp3', { eager: true, query: '?url', import: 'default' });
const kept = new Map<string, Promise<ArrayBuffer>>();

/** Fetches a tune once. Safe to call early, so that the music is ready before the tap. */
export function fetchTune(id: string): Promise<ArrayBuffer | null> {
  const url = files[`../../assets/music/${id}.mp3`];
  if (!url) return Promise.resolve(null);
  let file = kept.get(id);
  if (!file) {
    file = fetch(url).then((r) => { if (!r.ok) throw new Error('No tune'); return r.arrayBuffer(); });
    kept.set(id, file);
    file.catch(() => kept.delete(id));
  }
  return file;
}

/** Gets a tune ready. The result starts it; a phone without internet simply stays quiet. */
export async function readyTune(ctx: BaseAudioContext, out: AudioNode, id: string): Promise<() => void> {
  try {
    const file = await fetchTune(id);
    if (!file) return () => undefined;
    const buffer = await ctx.decodeAudioData(file.slice(0));
    return () => {
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(out);
      source.start();
    };
  } catch {
    return () => undefined;
  }
}

let ear: AudioContext | null = null;
/** Plays a tune out loud. Must be called from a tap. Returns a way to stop it. */
export function listen(id: string): () => void {
  if (ear) void ear.close();
  const ctx = new AudioContext();
  ear = ctx;
  const shop = (quiet: boolean) => dispatchEvent(new CustomEvent('velvet:tune', { detail: quiet }));
  shop(true);
  const stop = () => { if (ear === ctx) { ear = null; shop(false); } if (ctx.state !== 'closed') void ctx.close(); };
  void readyTune(ctx, ctx.destination, id).then((start) => { if (ear === ctx) start(); });
  setTimeout(stop, 14_000);
  return stop;
}
