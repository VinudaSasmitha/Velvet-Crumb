import { useStore } from '@nanostores/preact';
import { useEffect } from 'preact/hooks';
import { $sound, $waiting, setSound, startMusic } from '../../lib/sound';
import styles from './Header.module.css';

export default function SoundToggle() {
  const on = useStore($sound);
  const waiting = useStore($waiting);
  useEffect(startMusic, []);
  return (
    <button type="button" class={styles.sound} data-music={waiting ? 'waiting' : ''} aria-pressed={on} onClick={() => setSound(!on)}>
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M4 10v4h4l5 4V6L8 10z" />{on ? <path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11" /> : <path d="M17 9.5l5 5M22 9.5l-5 5" />}
      </svg>
      <span>{waiting ? 'Tap for music' : `Music ${on ? 'on' : 'off'}`}</span>
    </button>
  );
}
