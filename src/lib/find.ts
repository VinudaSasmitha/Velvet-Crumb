/** Lower case, no accents or marks, single spaces: so "Café  Cake" and "cafe cake" are the same. */
export const plain = (text: string): string => text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f'’]/g, '').replace(/[^\p{L}\p{M}\p{N}\u200d]+/gu, ' ').trim();

/** True when two words differ by at most one letter (added, missing, changed or two swapped). */
function almost(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const [x, y] = [a.slice(i), b.slice(i)];
  return x.slice(1) === y || x === y.slice(1) || x.slice(1) === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}

/** Every typed word has to be somewhere in the text. Longer words may have one slip of the finger. */
export function matches(typed: string, words: string): boolean {
  const asked = plain(typed).split(' ').filter(Boolean);
  if (asked.every((q) => words.includes(q))) return true;
  const list = words.split(' ');
  return asked.every((q) => words.includes(q) || (q.length > 3 && list.some((w) => almost(q, w))));
}
