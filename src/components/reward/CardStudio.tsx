import { useStore } from '@nanostores/preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { lookOf, templatesFor } from '../../config/cards';
import { occasions, type Occasion } from '../../config/options';
import { $look, dress } from '../../lib/card/look';
import { CARD, drawFrame, type CardData } from '../../lib/cardRenderer';
import type { Tier } from '../../lib/deviceTier';
import { MESSAGE_MAX, NAME_MAX } from '../../lib/giftLink';
import { pictureOfCard, recordCard } from '../../lib/recorder';
import { $design } from '../../lib/studio';
import { drawnCake, filmCake } from '../../lib/card/cakeSet';
import type { CakeSet } from '../../lib/card/pieces';
import { LookPicker } from './LookPicker';
import styles from './Reward.module.css';

export default function CardStudio({ qr, address, tier }: { qr: string[]; address: string; tier: Tier }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const cancel = useRef<AbortController | null>(null);
  const look = useStore($look);
  const [occasion, setOccasion] = useState<Occasion>($design.get().occasion);
  const wish = (o: Occasion) => occasions.find((x) => x.id === o)?.writing || 'A little sweetness';
  const [title, setTitle] = useState(wish(occasion));
  const [name, setName] = useState('');
  const [greeting, setGreeting] = useState('Wishing you a day as sweet as this cake.');
  const [cake, setCake] = useState<CakeSet | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [said, setSaid] = useState('');
  const [video, setVideo] = useState<string | null>(null);

  useEffect(() => {
    $look.set(lookOf(templatesFor(occasion)[0]!));
    void Promise.all(['90px Parisienne', '40px "Berkshire Swash"'].map((f) => document.fonts.load(f))).catch(() => undefined);
    filmCake($design.get(), $design.get().occasion === 'birthday').catch(drawnCake).then(setCake).catch(() => setSaid('The card could not be made on this phone.'));
    return () => cancel.current?.abort();
  }, []);

  const data = (): CardData => ({ name: name.trim(), greeting: greeting.trim(), cake: cake!, qr, address,
    title: title.trim(),
    candles: occasion === 'birthday' && cake!.ratio === 0.8,
  });

  // A looping preview that rests while a video is being made or the card is off screen.
  useEffect(() => {
    const g = canvas.current?.getContext('2d');
    if (!g || !cake || progress !== null) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const began = performance.now();
    let frame = 0;
    let visible = true;
    const step = () => {
      const t = still ? 8 : ((performance.now() - began) / 1000) % (CARD.seconds + 1.5);
      if (visible) drawFrame(g, dress(look), data(), t);
      if (!still) frame = requestAnimationFrame(step);
    };
    step();
    const watcher = new IntersectionObserver(([e]) => { visible = e?.isIntersecting ?? true; });
    watcher.observe(canvas.current!);
    return () => { cancelAnimationFrame(frame); watcher.disconnect(); };
  }, [cake, look, name, title, occasion, greeting, progress === null]);

  const make = async () => {
    cancel.current = new AbortController();
    setFile(null);
    setSaid('');
    setProgress(0);
    try {
      const made = await recordCard(dress(look), data(), tier, setProgress, cancel.current.signal);
      setFile(made);
      if (made) setSaid(made.type.startsWith('image') ? 'This browser cannot make videos, so here is a picture.' : 'Your card is ready.');
    } catch {
      setFile(await pictureOfCard(dress(look), data()));
      setSaid('The video did not work on this phone, so here is a picture.');
    }
    setProgress(null);
  };
  const download = () => {
    if (!file) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 20_000);
  };
  useEffect(() => {
    if (!file?.type.startsWith('video')) { setVideo(null); return; }
    const url = URL.createObjectURL(file);
    setVideo(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const canShare = file !== null && !!navigator.canShare?.({ files: [file] });

  return (
    <section class={styles.maker} aria-labelledby="card-title">
      <canvas ref={canvas} width={CARD.width} height={CARD.height} role="img" aria-label="Preview of your card" />
      <div class={styles.controls}>
        <h3 id="card-title">Your video card</h3>
        <p>Nine seconds with music, the right shape for WhatsApp Status and Stories.</p>
        <LookPicker occasion={occasion} onOccasion={(o) => { setOccasion(o); setTitle(wish(o)); setFile(null); }} onChange={() => setFile(null)} />
        <label>Who is it for?<input value={name} maxLength={NAME_MAX} onInput={(e) => { setName(e.currentTarget.value); setFile(null); }} /></label>
        <label>Top line<input value={title} maxLength={30} onInput={(e) => { setTitle(e.currentTarget.value); setFile(null); }} /></label>
        <label>Your message<textarea rows={2} value={greeting} maxLength={MESSAGE_MAX} onInput={(e) => { setGreeting(e.currentTarget.value); setFile(null); }} /></label>
        {progress === null
          ? <button type="button" class="button button--main" disabled={!cake} onClick={() => void make()}>Make my card</button>
          : <div class={styles.progress}><progress value={progress} aria-label="Making your card" /><button type="button" class="button" onClick={() => cancel.current?.abort()}>Cancel</button></div>}
        <p role="status">{said}</p>
        {file && video && <video class={styles.result} src={video} controls playsInline aria-label="Your finished card" />}
        {file && (
          <div class={styles.row}>
            <button type="button" class="button" onClick={download}>Download</button>
            {canShare && <button type="button" class="button" onClick={() => void navigator.share({ files: [file] }).catch(() => undefined)}>Share</button>}
          </div>
        )}
      </div>
    </section>
  );
}
