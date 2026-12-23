import { useState } from 'preact/hooks';
import { giftToHash, MESSAGE_MAX, NAME_MAX } from '../../lib/giftLink';
import { $look, lookToText } from '../../lib/card/look';
import { designToHash } from '../../lib/designLink';
import { $design } from '../../lib/studio';
import styles from '../reward/Reward.module.css';

/** Makes the link to the candle page. */
export default function GiftBuilder({ page }: { page: string }) {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [said, setSaid] = useState('');
  const hash = () => giftToHash({ name, message, cake: designToHash($design.get()), look: lookToText($look.get()) });
  const link = () => new URL(page + hash(), location.href).href;
  const send = async () => {
    try {
      if (navigator.share) await navigator.share({ title: 'A surprise for you', url: link() });
      else {
        await navigator.clipboard.writeText(link());
        setSaid('Link copied. Paste it into a message.');
      }
    } catch (error) {
      if ((error as Error).name !== 'AbortError') setSaid(link());
    }
  };
  return (
    <section class={styles.controls} aria-labelledby="gift-title">
      <h3 id="gift-title">Send a candle surprise</h3>
      <p>They open a box, their own cake rises out of it, they blow out the candles and find your message. It uses the look and the tune you chose above.</p>
      <label>Their name<input value={name} maxLength={NAME_MAX} onInput={(e) => setName(e.currentTarget.value)} /></label>
      <label>Your message<textarea rows={2} value={message} maxLength={MESSAGE_MAX} onInput={(e) => setMessage(e.currentTarget.value)} /></label>
      <p>The name, message and cake design travel inside the link. Anyone who has the link can read them.</p>
      <div class={styles.row}>
        <button type="button" class="button button--main" disabled={!name.trim()} onClick={() => void send()}>Send the surprise</button>
        {name.trim() && <a class="button" href={page + hash()} target="_blank" rel="noopener">Try it first</a>}
      </div>
      <p role="status">{said}</p>
    </section>
  );
}
