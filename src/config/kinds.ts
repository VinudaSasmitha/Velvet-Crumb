/** The buttons above the cakes. A cake can belong to more than one. */
export const kinds = [
  { id: 'birthday', name: 'Birthday' }, { id: 'kids', name: 'Kids' }, { id: 'love', name: 'Love' }, { id: 'wedding', name: 'Wedding' },
  { id: 'chocolate', name: 'Chocolate' }, { id: 'fruit', name: 'Fruit' }, { id: 'classic', name: 'Classics' }, { id: 'festive', name: 'Festive' },
] as const;
export type Kind = (typeof kinds)[number]['id'];

/** The price buttons, in rupees. `to` is not included. */
export const budgets = [
  { id: 'any', name: 'Any price', from: 0, to: Infinity },
  { id: 'low', name: 'Under Rs. 3,500', from: 0, to: 3500 },
  { id: 'mid', name: 'Rs. 3,500 to 5,000', from: 3500, to: 5000 },
  { id: 'high', name: 'Rs. 5,000 and up', from: 5000, to: Infinity },
] as const;

/** Other words people type for the same thing, in English, Singlish and Sinhala. */
export const sameWords: Record<string, string> = {
  birthday: 'upandina upandinaya bday උපන්දින උපන්දිනය party', kids: 'lamai podi baby child children ළමයි ළමා cartoon', love: 'adare valentine anniversary romantic ආදරය ආදරේ', wedding: 'wedin magul mangala මංගල විවාහ engagement',
  chocolate: 'choco choclate choc චොකලට්', fruit: 'palathuru පලතුරු fresh', classic: 'simple plain traditional everyday සරල', festive: 'avurudu christmas nattal vesak new year අවුරුදු නත්තල් වෙසක්',
};
