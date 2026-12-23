import { borders, colours, finishes, frostings, OWN_COLOUR_PRICE, type Design } from '../../config/options';
import { colourName } from '../../lib/colour';
import { isOwnColour, money } from '../../lib/price';
import { change } from '../../lib/studio';
import { Choice, cost, Dot, Group } from './pieces';
import styles from './Studio.module.css';

/** Ready colours, plus the phone's own colour box for every other colour there is. */
export function Colours({ title, value, onPick, note }: { title: string; value: string; onPick: (colour: string) => void; note: string }) {
  return (
    <fieldset class={styles.group}>
      <legend>{title}: {colourName(value)}</legend>
      <div class={styles.colours}>
        {colours.map((c) => <button key={c} type="button" aria-pressed={c === value} aria-label={`${title}: ${colourName(c)} ${c}`} style={{ background: c }} onClick={() => onPick(c)} />)}
      </div>
      <label class={styles.any}><input type="color" value={value} onInput={(e) => onPick(e.currentTarget.value.toUpperCase())} /> Any colour you like</label>
      <p class={styles.help}>{note}</p>
    </fieldset>
  );
}

export function IcingStep({ d }: { d: Design }) {
  return (
    <>
      <Group title="Frosting">
        {frostings.map((f) => (
          <Choice key={f.id} name="frosting" value={f.id} chosen={d.frosting === f.id} onPick={() => change({ frosting: f.id })}>
            <Dot colour={f.colour} /><b>{f.name}</b><small>{cost(f.price)}</small>
          </Choice>
        ))}
      </Group>
      <Colours title="Icing colour" value={d.colour} onPick={(colour) => change({ colour })}
        note={isOwnColour(d) ? `Your own colour, mixed for you: + ${money(OWN_COLOUR_PRICE)}.` : 'This is the frosting\'s own colour. Another colour is mixed for you.'} />
      <Group title="Finish">
        {finishes.map((f) => (
          <Choice key={f.id} name="finish" value={f.id} chosen={d.finish === f.id} onPick={() => change({ finish: f.id })}><b>{f.name}</b><small>{cost(f.price)}</small></Choice>
        ))}
      </Group>
      <Group title="Border">
        {borders.map((b) => (
          <Choice key={b.id} name="border" value={b.id} chosen={d.border === b.id} onPick={() => change({ border: b.id })}><b>{b.name}</b><small>{cost(b.price)}</small></Choice>
        ))}
      </Group>
      <Colours title="Second colour" value={d.trim} onPick={(trim) => change({ trim })} note="For the drip, the pattern, pearls and rosettes. No extra charge." />
    </>
  );
}
