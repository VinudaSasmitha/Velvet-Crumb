import { useStore } from '@nanostores/preact';
import type { ComponentChildren } from 'preact';
import { borders, characters, colours, fillings, find, finishes, sizes, sponges, toppings, type Design } from '../../config/options';
import { shapeFor, shapes } from '../../config/shapes';
import { colourName } from '../../lib/colour';
import { cleanWriting } from '../../lib/designLink';
import { money } from '../../lib/price';
import { $design, change } from '../../lib/studio';
import type { Touched } from '../../three/cake/touch';
import { lookFor, MiniCake } from './MiniCake';
import styles from './PartMenu.module.css';

/** What each part is called, and which studio step has all its choices. */
export const parts: Record<Touched['part'], { name: string; step: string }> = {
  side: { name: 'Icing', step: 'icing' }, top: { name: 'Top of the cake', step: 'toppings' }, toppings: { name: 'Toppings', step: 'toppings' },
  drip: { name: 'Drip', step: 'icing' }, border: { name: 'Border', step: 'icing' }, figure: { name: 'Character', step: 'character' },
  writing: { name: 'Words', step: 'writing' }, stand: { name: 'Shape and size', step: 'shape' },
  layer: { name: 'Layer', step: 'inside' }, filling: { name: 'Filling', step: 'inside' },
};

interface Pick { id: string; name: string; colour?: string | undefined; price?: number }
function Chips({ list, on, onPick }: { list: readonly Pick[]; on: (id: string) => boolean; onPick: (id: string) => void }) {
  return (
    <div class={styles.chips}>
      {list.map((o) => (
        <button key={o.id} type="button" aria-pressed={on(o.id)} onClick={() => onPick(o.id)}>
          {o.colour && <i style={{ background: o.colour }} />}{o.name}{o.price ? <small>+{money(o.price)}</small> : null}
        </button>
      ))}
    </div>
  );
}
function Swatches({ value, onPick }: { value: string; onPick: (c: string) => void }) {
  return (
    <div class={styles.chips}>
      <label class={styles.mix} aria-label="Any colour"><input type="color" value={value} onChange={(e) => onPick(e.currentTarget.value.toUpperCase())} /></label>
      {colours.map((c) => <button key={c} type="button" class={styles.swatch} aria-pressed={c === value} aria-label={colourName(c)} style={{ background: c }} onClick={() => onPick(c)} />)}
    </div>
  );
}

/** The shapes people ask for most. All the others are one tap away. */
const quickShapes = ['round', 'heart', 'square', 'flower6', 'star5', 'bear', 'cloud', 'gem', 'butterfly', 'crown'].map((id) => shapes.find((s) => s.id === id)).filter((s) => s !== undefined);

function choices(d: Design, touched: Touched): ComponentChildren {
  switch (touched.part) {
    case 'side': return <>
      <Swatches value={d.colour} onPick={(colour) => change({ colour })} />
      <Chips list={finishes} on={(id) => id === d.finish} onPick={(id) => change({ finish: find(finishes, id).id })} />
    </>;
    case 'drip': return <Swatches value={d.trim} onPick={(trim) => change({ trim })} />;
    case 'border': return <Chips list={borders} on={(id) => id === d.border} onPick={(id) => change({ border: find(borders, id).id })} />;
    case 'figure': return <Chips list={characters} on={(id) => id === d.character} onPick={(id) => change({ character: find(characters, id).id })} />;
    case 'stand': return <>
      <div class={styles.chips}>
        {quickShapes.map((s) => <button key={s.id} type="button" class={styles.shape} aria-pressed={s.id === d.shape} aria-label={s.name} onClick={() => change({ shape: s.id })}><MiniCake shape={s.id} look={lookFor(s.group, 1, s.id)} /></button>)}
      </div>
      <Chips list={sizes.filter((s) => s.kg >= shapeFor(d.shape).minKg)} on={(id) => id === d.size} onPick={(id) => change({ size: find(sizes, id).id })} />
    </>;
    case 'writing': return <input class={styles.words} aria-label="Words on the cake" value={d.writing} onInput={(e) => change({ writing: cleanWriting(e.currentTarget.value) })} />;
    case 'layer': return <Chips list={sponges.map(({ id, name, colour }) => ({ id, name, colour }))} on={(id) => id === d.layers[touched.i]?.sponge}
      onPick={(id) => change({ layers: d.layers.map((l, k) => (k === touched.i ? { ...l, sponge: find(sponges, id).id } : l)) })} />;
    case 'filling': return <Chips list={fillings.map(({ id, name, colour }) => ({ id, name, colour }))} on={(id) => id === d.fillings[touched.i]}
      onPick={(id) => change({ fillings: d.fillings.map((f, k) => (k === touched.i ? find(fillings, id).id : f)) })} />;
    default: {
      // What is already on the cake comes first, so it is easy to take off again.
      const mine = [...toppings].sort((a, b) => Number(d.toppings.includes(b.id)) - Number(d.toppings.includes(a.id)));
      return <Chips list={mine} on={(id) => d.toppings.some((t) => t === id)}
        onPick={(id) => change({ toppings: toppings.map((t) => t.id).filter((t) => (t === id) !== d.toppings.includes(t)) })} />;
    }
  }
}

/** The quick choices that open when somebody taps a part of the cake. */
export function PartMenu({ touched, onMore, onClose }: { touched: Touched; onMore: () => void; onClose: () => void }) {
  const d = useStore($design);
  const { name } = parts[touched.part];
  return (
    <div class={styles.menu} role="group" aria-label={`Change: ${name}`} key={touched.part}>
      <div class={styles.head}>
        <b>{name}{'i' in touched ? ` ${touched.i + 1}` : ''}</b>
        <button type="button" onClick={onMore}>All choices</button>
        <button type="button" class={styles.close} aria-label="Close" onClick={onClose}><svg viewBox="0 0 16 16" width="16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg></button>
      </div>
      {choices(d, touched)}
    </div>
  );
}
