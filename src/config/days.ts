// The days in "What are we celebrating?": which cake stands there, and the colours of the room.
import type { Occasion } from './options';

export interface Day {
  id: Occasion;
  /** A cake from readyCakes.ts. */
  cake: string;
  line: string;
  /** Background, words, and the colours of the confetti. */
  room: string;
  ink: string;
  bits: readonly [string, string, string];
  /** Month and day, for days that fall on the same date every year. */
  date?: readonly [month: number, day: number];
}

export const days: Day[] = [
  { id: 'birthday', cake: 'rainbow-party', line: 'Candles, colour, and a slice for everyone.', room: '#f7a9bb', ink: '#4a0f22', bits: ['#ffffff', '#d7263d', '#ffd45e'] },
  { id: 'wedding', cake: 'garden-wedding', line: 'Tall, white and worth the wait.', room: '#ecdcc3', ink: '#47301f', bits: ['#ffffff', '#d9a441', '#c99b86'] },
  { id: 'anniversary', cake: 'berry-kiss', line: 'Another year of sharing the last piece.', room: '#f2bf9e', ink: '#4a200f', bits: ['#ffffff', '#b3222d', '#e0905e'] },
  { id: 'christmas', cake: 'christmas-morning', line: 'Fruit cake, cherries and too many cousins.', room: '#1c5a3b', ink: '#fff0df', bits: ['#ffffff', '#e0394a', '#ffd45e'], date: [12, 25] },
  { id: 'newyear', cake: 'midnight-countdown', line: 'Cut it at midnight.', room: '#1a1840', ink: '#ffe1a1', bits: ['#ffd45e', '#ffffff', '#7fa8f0'], date: [1, 1] },
  { id: 'baby', cake: 'first-birthday', line: 'Tiny feet, big sugar rush.', room: '#b9dfd6', ink: '#12382f', bits: ['#ffffff', '#f7a9bb', '#5c9fd6'] },
  { id: 'valentine', cake: 'be-mine', line: 'Say it with icing.', room: '#b5162f', ink: '#fff0ea', bits: ['#ff9db0', '#ffffff', '#ffcf7a'], date: [2, 14] },
  { id: 'engagement', cake: 'golden-hour', line: 'They said yes. So should the cake.', room: '#d9a94e', ink: '#3d2204', bits: ['#ffffff', '#fff0c9', '#8f2734'] },
  { id: 'graduation', cake: 'cap-and-gown', line: 'You did it. Now eat it.', room: '#8fb3ea', ink: '#0f1d47', bits: ['#ffffff', '#ffd45e', '#1f2c5c'] },
  { id: 'mother', cake: 'amma', line: 'For the one who taught you to lick the spoon.', room: '#f3c3cf', ink: '#4d1830', bits: ['#ffffff', '#d7567d', '#a9cc8e'] },
  { id: 'avurudu', cake: 'avurudu-morning', line: 'The first sweet thing of the new year.', room: '#f29a2e', ink: '#3d1500', bits: ['#ffffff', '#b3222d', '#ffe08a'], date: [4, 14] },
  { id: 'vesak', cake: 'vesak-lotus', line: 'Quiet lights and white petals.', room: '#5b3fa3', ink: '#fff4da', bits: ['#ffe08a', '#ffffff', '#c9a2e0'] },
];
