import { useStore } from '@nanostores/preact';
import {
  AGE_PRICE, characters, hands, occasions, toppingGroups, toppings, WRITING_MAX, type Design, type Topping,
} from '../../config/options';
import { isDark } from '../../lib/colour';
import { cleanAge, cleanWriting } from '../../lib/designLink';
import { $design, change } from '../../lib/studio';
import { Colours, IcingStep } from './IcingStep';
import { LayersStep } from './LayersStep';
import { DayCake } from './MiniCake';
import { Choice, cost, Group } from './pieces';
import { ShapeStep } from './ShapeStep';
import styles from './Studio.module.css';

function OccasionStep({ d }: { d: Design }) {
  return (
    <Group title="What are we celebrating?">
      {occasions.map((o) => (
        <Choice key={o.id} name="occasion" value={o.id} chosen={d.occasion === o.id} onPick={() => change({ occasion: o.id })}><DayCake day={o.id} /><b>{o.name}</b></Choice>
      ))}
    </Group>
  );
}

function ToppingsStep({ d }: { d: Design }) {
  const flip = (id: Topping) => change({ toppings: toppings.map((t) => t.id).filter((t) => (t === id ? !d.toppings.includes(t) : d.toppings.includes(t))) });
  return (
    <>
      <p class={styles.help}>Pick as many as you like. Each one drops onto your cake.</p>
      {toppingGroups.map((group) => (
        <Group key={group} title={group} small>
          {toppings.filter((t) => t.group === group).map((t) => (
            <Choice key={t.id} many name="toppings" value={t.id} chosen={d.toppings.includes(t.id)} onPick={() => flip(t.id)}>
              <b>{t.name}</b><small>{cost(t.price)}</small>
            </Choice>
          ))}
        </Group>
      ))}
    </>
  );
}

function CharacterStep({ d }: { d: Design }) {
  return (
    <>
      <Group title="A little friend on top">
        {characters.map((c) => (
          <Choice key={c.id} name="character" value={c.id} chosen={d.character === c.id} onPick={() => change({ character: c.id })}>
            <b>{c.name}</b><small>{c.price ? cost(c.price) : 'Keep the top clear'}</small>
          </Choice>
        ))}
      </Group>
      <div class={styles.group}>
        <label for="age">Age or number on top ({cost(AGE_PRICE)})</label>
        <input id="age" class={styles.short} inputMode="numeric" value={d.age} autocomplete="off" placeholder="21"
          onInput={(e) => { const box = e.currentTarget; box.value = cleanAge(box.value); change({ age: box.value }); }} />
        <p class={styles.help}>Want a character from a film or cartoon? Tick "I have a sample photo" in the order form and send us the picture on WhatsApp.</p>
      </div>
    </>
  );
}

function WritingStep({ d }: { d: Design }) {
  const idea = occasions.find((o) => o.id === d.occasion)!.writing;
  const under = d.toppings.includes('drip') ? d.trim : d.colour;
  return (
    <>
    <div class={styles.group}>
      <label for="writing">Words on the cake (free)</label>
      <input id="writing" value={d.writing} autocomplete="off" aria-describedby="writing-help"
        onInput={(e) => { const box = e.currentTarget; box.value = cleanWriting(box.value); change({ writing: box.value }); }} />
      <p id="writing-help" class={styles.help}>{WRITING_MAX - [...d.writing].length} letters left. Sinhala, Tamil and English all work.</p>
      {idea && d.writing !== idea && <button type="button" class="button" onClick={() => change({ writing: idea })}>Use "{idea}"</button>}
    </div>
    <Group title="Letters">
      {hands.map((h) => (
        <Choice key={h.id} name="hand" value={h.id} chosen={d.hand === h.id} onPick={() => change({ hand: h.id })}>
          <b style={{ fontFamily: `'${h.font}'`, fontSize: '1.4rem' }}>{h.name}</b>
        </Choice>
      ))}
    </Group>
    <Colours title="Colour of the words" value={d.ink || (isDark(under) ? '#FFF6E8' : '#9E1F2B')} onPick={(ink) => change({ ink })} note="Free. Choose one that shows up well on your icing." />
    </>
  );
}

export const steps = [
  { id: 'occasion', name: 'Occasion', View: OccasionStep },
  { id: 'shape', name: 'Shape', View: ShapeStep },
  { id: 'icing', name: 'Icing', View: IcingStep },
  { id: 'inside', name: 'Layers', View: LayersStep },
  { id: 'toppings', name: 'Toppings', View: ToppingsStep },
  { id: 'character', name: 'Character', View: CharacterStep },
  { id: 'writing', name: 'Writing', View: WritingStep },
] as const;

export function StepView({ index }: { index: number }) {
  const design = useStore($design);
  const { View } = steps[index]!;
  return <View d={design} />;
}
