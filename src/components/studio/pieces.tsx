import type { ComponentChildren } from 'preact';
import { money } from '../../lib/price';
import styles from './Studio.module.css';

interface ChoiceProps {
  name: string;
  chosen: boolean;
  many?: boolean;
  onPick: () => void;
  value: string;
  children: ComponentChildren;
}

/** One big, easy-to-tap choice. Underneath it is a normal radio button or checkbox. */
export function Choice({ name, chosen, many, onPick, value, children }: ChoiceProps) {
  return (
    <label class={styles.choice}>
      <input type={many ? 'checkbox' : 'radio'} name={name} value={value} checked={chosen} onChange={onPick} />
      {children}
    </label>
  );
}

export const cost = (price: number, unit = '') => (price ? `+ ${money(price)}${unit}` : 'Included');
export const Dot = ({ colour }: { colour: string }) => <span class={styles.dot} style={{ background: colour }} />;

export function Group({ title, small, children }: { title: string; small?: boolean; children: ComponentChildren }) {
  return (
    <fieldset class={styles.group}>
      <legend class={small ? styles.sub : undefined}>{title}</legend>
      <div class={styles.choices}>{children}</div>
    </fieldset>
  );
}
