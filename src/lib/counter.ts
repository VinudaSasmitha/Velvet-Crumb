import { budgets } from '../config/kinds';
import { matches } from './find';

const FIRST = 12;

/** Search, filters and sorting for the cakes. The cards are already on the page; this only hides, shows and reorders them. */
export function startCounter(section: HTMLElement): void {
  const $ = <T extends HTMLElement>(name: string) => section.querySelector<T>(`[data-${name}]`)!;
  const list = $<HTMLUListElement>('shelves'), box = $<HTMLInputElement>('search'), sort = $<HTMLSelectElement>('sort'), budget = $<HTMLSelectElement>('budget');
  const said = $('said'), more = $<HTMLButtonElement>('more'), none = $('none'), clear = $<HTMLButtonElement>('clear');
  const kinds = [...section.querySelectorAll<HTMLButtonElement>('[data-kind]')];
  const cards = [...list.children] as HTMLLIElement[];
  let kind = 'all', all = false;

  const show = () => {
    const money = budgets.find((b) => b.id === budget.value)!;
    const typed = box.value;
    const price = (c: HTMLElement) => Number(c.dataset.price);
    const found = cards.filter((c) => (kind === 'all' || c.dataset.kinds!.split(' ').includes(kind)) && price(c) >= money.from && price(c) < money.to && matches(typed, c.dataset.words!));
    if (sort.value !== 'ours') found.sort((a, b) => (price(a) - price(b)) * (sort.value === 'low' ? 1 : -1));
    const shown = new Set(all ? found : found.slice(0, FIRST));
    for (const c of cards) c.hidden = !shown.has(c);
    list.append(...found, ...cards.filter((c) => !found.includes(c)));
    list.removeAttribute('data-short');
    const asked = kind !== 'all' || typed.trim() !== '' || budget.value !== 'any';
    said.textContent = found.length === 1 ? '1 cake' : `${found.length} cakes`;
    clear.hidden = !asked;
    none.hidden = found.length > 0;
    more.hidden = found.length <= shown.size;
    more.textContent = `Show ${found.length - shown.size} more`;
    for (const k of kinds) k.setAttribute('aria-pressed', String(k.dataset.kind === kind));
  };
  const again = () => { all = false; show(); };
  const pick = (id: string) => {
    kind = id;
    again();
    const button = kinds.find((k) => k.dataset.kind === id)!;
    button.parentElement!.scrollTo({ left: button.offsetLeft - button.parentElement!.clientWidth / 2 + button.offsetWidth / 2 });
  };
  const reset = () => { box.value = ''; budget.value = 'any'; pick('all'); };

  box.addEventListener('input', again);
  box.form!.addEventListener('submit', (e) => { e.preventDefault(); box.blur(); });
  sort.addEventListener('change', again);
  budget.addEventListener('change', again);
  for (const k of kinds) k.addEventListener('click', () => pick(k.dataset.kind!));
  more.addEventListener('click', () => {
    const next = cards.length && [...list.children].find((c) => (c as HTMLElement).hidden);
    all = true;
    show();
    (next as HTMLElement | undefined)?.querySelector('button')?.focus({ preventScroll: true });
  });
  for (const b of section.querySelectorAll('[data-clear]')) b.addEventListener('click', () => { reset(); box.focus({ preventScroll: true }); });
  // Other parts of the page can open one kind of cake, like the links in the footer.
  document.addEventListener('click', (e) => {
    const id = (e.target as Element).closest<HTMLElement>('[data-show-kind]')?.dataset.showKind;
    if (id) { box.value = ''; budget.value = 'any'; pick(id); }
  });
  // The browser may bring back what was typed before a reload.
  show();
}
