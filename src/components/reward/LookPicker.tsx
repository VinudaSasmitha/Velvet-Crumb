import { useStore } from '@nanostores/preact';
import { useRef, useState } from 'preact/hooks';
import { frameNames, frames, lookOf, parties, partyNames, templatesFor, tunes, type CardLook } from '../../config/cards';
import { occasions, type Occasion } from '../../config/options';
import { $look } from '../../lib/card/look';
import { listen } from '../../lib/card/music';
import styles from './Reward.module.css';

/** Template first, then every part of it can be changed. */
export function LookPicker({ occasion, onOccasion, onChange }: { occasion: Occasion; onOccasion: (o: Occasion) => void; onChange: () => void }) {
  const look = useStore($look);
  const [all, setAll] = useState(false);
  const quiet = useRef<() => void>(() => {});
  const set = (patch: Partial<CardLook>) => { $look.set({ ...look, ...patch }); onChange(); };
  const list = templatesFor(occasion);
  const fits = list.filter((x) => x.for.includes(occasion)).length;
  const colour = (label: string, key: 'back' | 'ink' | 'spark') => (
    <label class={styles.colour}><input type="color" value={look[key]} onInput={(e) => set({ [key]: e.currentTarget.value })} />{label}</label>
  );
  const pick = <T extends string>(label: string, value: T, options: readonly { id: T; name: string }[], onPick: (v: T) => void) => (
    <label>{label}<select value={value} onChange={(e) => onPick(e.currentTarget.value as T)}>{options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select></label>
  );
  const hear = () => { quiet.current(); quiet.current = listen(look.tune); };

  return (
    <>
      {pick('What is it for?', occasion, occasions, (id) => {
        onOccasion(id);
        $look.set(lookOf(templatesFor(id)[0]!));
      })}
      <div class={styles.looks} role="group" aria-label="Card style">
        {(all ? list : list.slice(0, Math.max(4, fits))).map((x) => (
          <button key={x.id} type="button" aria-pressed={x.id === look.template} onClick={() => set(lookOf(x))}
            style={{ background: `radial-gradient(circle at 50% 60%, ${x.from}, ${x.to})`, color: x.ink, borderColor: x.spark }}>{x.name}</button>
        ))}
      </div>
      {!all && <button type="button" class="button" onClick={() => setAll(true)}>Show all {list.length} styles</button>}
      <div class={styles.colours}>
        {colour('Background', 'back')}
        {colour('Words', 'ink')}
        {colour('Border', 'spark')}
      </div>
      <div class={styles.pair}>
        {pick('Border style', look.frame, frames.map((id) => ({ id, name: frameNames[id] })), (frame) => set({ frame }))}
        {pick('Party burst', look.party, parties.map((id) => ({ id, name: partyNames[id] })), (party) => set({ party }))}
      </div>
      <div class={styles.tune}>
        {pick<string>('Music', look.tune, tunes, (tune) => set({ tune }))}
        <button type="button" class="button" disabled={look.tune === 'none'} onClick={hear}>Listen</button>
      </div>
    </>
  );
}
