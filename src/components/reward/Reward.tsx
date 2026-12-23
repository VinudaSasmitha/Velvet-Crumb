import { useStore } from '@nanostores/preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { play } from '../../lib/sound';
import { $chefOnStage, $design, $ordered } from '../../lib/studio';
import { load, save } from '../../lib/storage';
import { loadViewer } from '../../lib/use3d';
import { chooseTier, readSignals } from '../../lib/deviceTier';
import GiftBuilder from '../gift/GiftBuilder';
import CardStudio from './CardStudio';
import styles from './Reward.module.css';

function GiftBox() {
  return (
    <svg class={styles.box} viewBox="0 0 160 150" aria-hidden="true">
      <rect x="20" y="58" width="120" height="86" rx="8" fill="#a81f2b" />
      <rect x="12" y="42" width="136" height="28" rx="7" fill="#c92a36" />
      <path d="M70 42h20v102H70z" fill="#f3be55" />
      <path d="M80 42C52 44 38 30 46 17s28-2 34 25c6-27 26-38 34-25S108 44 80 42z" fill="none" stroke="#f3be55" stroke-width="9" />
      <circle cx="80" cy="96" r="15" fill="#2c140b" /><path d="M80 90v11" stroke="#f3be55" stroke-width="5" stroke-linecap="round" />
    </svg>
  );
}

/** After an order: the chef shows the customer's own cake for five seconds. */
function ChefMakesYourCake({ onDone }: { onDone: () => void }) {
  const holder = useRef<HTMLDivElement>(null);
  const stop = useRef<() => void>(() => onDone());
  useEffect(() => {
    let gone = false;
    if (!readSignals().webgl) { onDone(); return; }
    $chefOnStage.set(true);
    void (async () => {
      const [viewer, { specFromDesign }] = await Promise.all([loadViewer(), import('../../three/cake/spec')]);
      if (gone || !holder.current) return;
      viewer.attach(holder.current);
      await viewer.show(specFromDesign($design.get()));
      const show = viewer.present(5);
      stop.current = show.stop;
      play('chime');
      await show.done;
      if (!gone) onDone();
    })();
    return () => { gone = true; stop.current(); $chefOnStage.set(false); };
  }, []);
  return (
    <div class={styles.show}>
      <div ref={holder} class={styles.stage} role="img" aria-label="Our chef proudly showing your cake" />
      <p>Look, she made yours.</p>
      <button type="button" class="button" onClick={() => stop.current()}>Skip</button>
    </div>
  );
}

export default function Reward({ qr, address, giftPage }: { qr: string[]; address: string; giftPage: string }) {
  const ordered = useStore($ordered);
  const [watched, setWatched] = useState(true);
  useEffect(() => setWatched(load('watched') === true), [ordered]);
  const finish = () => {
    save('watched', true);
    setWatched(true);
    $chefOnStage.set(false);
    dispatchEvent(new Event('velvet:viewer-free'));
  };

  if (!ordered) {
    return (
      <div class={styles.locked}>
        <GiftBox />
        <div>
          <h3>A little box, still locked</h3>
          <p>Send us an order and it opens: a video card with your cake on it, and a secret page with candles to blow out.</p>
        </div>
      </div>
    );
  }
  if (!watched) return <ChefMakesYourCake onDone={finish} />;
  return (
    <div class={styles.open}>
      <CardStudio qr={qr} address={address} tier={chooseTier(readSignals())} />
      <GiftBuilder page={giftPage} />
    </div>
  );
}
