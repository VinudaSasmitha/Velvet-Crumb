import { useState } from 'preact/hooks';
import { builds, sizes, type Design } from '../../config/options';
import { shapeFor, shapeGroups, shapes, type ShapeGroup } from '../../config/shapes';
import { money } from '../../lib/price';
import { isOwn } from '../../lib/ownShape';
import { matches, plain } from '../../lib/find';
import { change } from '../../lib/studio';
import { lookFor, MiniCake } from './MiniCake';
import { Choice, cost, Group } from './pieces';
import { ShapeMaker } from './ShapeMaker';
import styles from './Studio.module.css';

export function ShapeStep({ d }: { d: Design }) {
  const now = shapeFor(d.shape);
  const [group, setGroup] = useState<ShapeGroup | 'Draw'>(isOwn(d.shape) ? 'Draw' : now.group);
  const [typed, setTyped] = useState('');
  const looking = typed.trim() !== '';
  const found = shapes.filter((s) => (looking ? matches(typed, plain(`${s.name} ${s.group}`)) : s.group === group));
  const least = Math.max(now.minKg, builds.find((b) => b.id === d.build)!.minKg);
  return (
    <>
      <fieldset class={styles.group}>
        <legend>Shape: {shapes.length} to choose from, or draw your own</legend>
        <input type="search" class={styles.find} value={typed} onInput={(e) => setTyped(e.currentTarget.value)} placeholder="Search shapes: star, cat, rocket…" aria-label="Search shapes" autocomplete="off" enterkeyhint="search" />
        <div class={styles.tabs}>
          <button type="button" aria-pressed={!looking && group === 'Draw'} onClick={() => { setTyped(''); setGroup('Draw'); }}>Draw your own</button>
          {shapeGroups.map((g) => <button key={g} type="button" aria-pressed={!looking && g === group} onClick={() => { setTyped(''); setGroup(g); }}>{g}</button>)}
        </div>
        {looking && <p class={styles.help} role="status">{found.length ? `${found.length} ${found.length === 1 ? 'shape' : 'shapes'} found` : 'No shape with that name yet. You can draw it yourself.'}</p>}
        {!looking && group === 'Draw' ? <ShapeMaker shape={d.shape} /> : <div class={styles.pictures}>
          {found.map((s, i) => (
            <Choice key={s.id} name="shape" value={s.id} chosen={d.shape === s.id} onPick={() => change({ shape: s.id })}>
              <MiniCake shape={s.id} look={lookFor(s.group, i, s.id)} />
              <b>{s.name}</b><small>{s.price ? `+ ${s.price}` : 'Free'}</small>
            </Choice>
          ))}
        </div>}
      </fieldset>
      <Group title="Size">
        {sizes.filter((s) => s.kg >= least).map((s) => (
          <Choice key={s.id} name="size" value={s.id} chosen={d.size === s.id} onPick={() => change({ size: s.id })}>
            <b>{s.name}</b><small>{money(s.price)}, serves {s.serves}</small>
          </Choice>
        ))}
      </Group>
      <Group title="Height">
        {builds.map((b) => (
          <Choice key={b.id} name="build" value={b.id} chosen={d.build === b.id} onPick={() => change({ build: b.id })}>
            <b>{b.name}</b><small>{cost(b.price)}{b.minKg > 1 && `, from ${b.minKg} kg`}</small>
          </Choice>
        ))}
      </Group>
    </>
  );
}
