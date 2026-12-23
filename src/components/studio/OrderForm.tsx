import { useStore } from '@nanostores/preact';
import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import { EGG_FREE_PER_KG, MIN_NOTICE_DAYS, pickupTimes } from '../../config/options';
import { shop } from '../../config/shop';
import { money, totalPrice } from '../../lib/price';
import { play } from '../../lib/sound';
import { $design, markOrdered, shareLink } from '../../lib/studio';
import { checkOrder, earliestDate, orderMessage, whatsappLink, type OrderDetails, type OrderErrors } from '../../lib/whatsapp';
import styles from './Studio.module.css';

const empty: OrderDetails = { name: '', phone: '', date: '', time: '', delivery: false, area: '', eggFree: false, allergies: '', notes: '', photo: false };

function Field({ id, label, error, children }: { id: string; label: string; error?: string | undefined; children: ComponentChildren }) {
  return (
    <div class={styles.field}>
      <label for={id}>{label}</label>
      {children}
      {error && <p id={`${id}-error`} class={styles.error}>{error}</p>}
    </div>
  );
}

export default function OrderForm() {
  const design = useStore($design);
  const [order, setOrder] = useState(empty);
  const [errors, setErrors] = useState<OrderErrors>({});
  const [done, setDone] = useState('');
  const earliest = earliestDate(MIN_NOTICE_DAYS);
  const set = (patch: Partial<OrderDetails>) => setOrder({ ...order, ...patch });
  const message = () => orderMessage(design, order, shareLink(design));

  const valid = () => {
    const found = checkOrder(order, earliest);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) document.getElementById(`order-${first}`)?.focus();
    return !first;
  };
  // WhatsApp must open straight from the tap, or phones block it.
  const send = (e: Event) => {
    e.preventDefault();
    if (!valid()) return;
    window.open(whatsappLink(message()), '_blank', 'noopener');
    play('chime');
    markOrdered();
    setDone('Your order is ready in WhatsApp. Press send there to confirm it.');
  };
  const copy = async () => {
    if (!valid()) return;
    try {
      await navigator.clipboard.writeText(message());
      setDone(`Order copied. Send it to +${shop.whatsapp} on WhatsApp.`);
    } catch {
      setDone(`Copying is blocked on this phone. Please message us at +${shop.whatsapp}.`);
    }
  };
  const box = (name: 'name' | 'phone' | 'date' | 'area') => ({
    id: `order-${name}`, value: order[name], 'aria-invalid': !!errors[name], 'aria-describedby': errors[name] ? `order-${name}-error` : undefined,
    onInput: (e: { currentTarget: HTMLInputElement }) => set({ [name]: e.currentTarget.value }),
  });

  return (
    <form class={styles.form} onSubmit={send} noValidate aria-labelledby="order-title">
      <h3 id="order-title">Your order</h3>
      <Field id="order-name" label="Your name" error={errors.name}><input {...box('name')} autocomplete="name" maxLength={60} /></Field>
      <Field id="order-phone" label="Phone number" error={errors.phone}><input {...box('phone')} type="tel" autocomplete="tel" maxLength={20} /></Field>
      <Field id="order-date" label="Day you need it" error={errors.date}><input {...box('date')} type="date" min={earliest} /></Field>
      <Field id="order-time" label="What time?">
        <select id="order-time" value={order.time} onChange={(e) => set({ time: e.currentTarget.value })}>
          <option value="">Any time that day</option>
          {pickupTimes.map((t) => <option key={t}>{t}</option>)}
        </select>
      </Field>
      <fieldset class={styles.how}>
        <legend>How will you get it?</legend>
        <label><input type="radio" name="how" checked={!order.delivery} onChange={() => set({ delivery: false })} /> I will pick it up</label>
        <label><input type="radio" name="how" checked={order.delivery} onChange={() => set({ delivery: true })} /> Please deliver it</label>
      </fieldset>
      {order.delivery && <Field id="order-area" label="Town or area" error={errors.area}><input {...box('area')} maxLength={80} /></Field>}
      <label class={styles.tick}><input type="checkbox" checked={order.eggFree} onChange={(e) => set({ eggFree: e.currentTarget.checked })} /> Egg-free (+ {money(EGG_FREE_PER_KG)} per kg)</label>
      <Field id="order-allergies" label="Allergies, if any"><input id="order-allergies" value={order.allergies} maxLength={120} onInput={(e) => set({ allergies: e.currentTarget.value })} /></Field>
      <label class={styles.tick}><input type="checkbox" checked={order.photo} onChange={(e) => set({ photo: e.currentTarget.checked })} /> I have a sample photo to send in the chat</label>
      <Field id="order-notes" label="Anything else?"><textarea id="order-notes" rows={3} maxLength={300} value={order.notes} onInput={(e) => set({ notes: e.currentTarget.value })} /></Field>
      <p class={styles.help}>We will talk to you about allergies and the delivery cost before you pay anything.</p>
      <p class={styles.total}>Estimated total <strong>{money(totalPrice(design, order.eggFree))}</strong></p>
      <div class={styles.move}>
        <button class="button button--main">Send on WhatsApp</button>
        <button type="button" class="button" onClick={() => void copy()}>Copy order</button>
      </div>
      <p role="status" class={styles.done}>{done}</p>
    </form>
  );
}
