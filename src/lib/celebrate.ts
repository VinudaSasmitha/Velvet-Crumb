import { chooseTier, readSignals } from './deviceTier';

const DAY = 86_400_000;

/** Whole days from now until the next 25 December, 1 January and so on. */
export function daysUntil(month: number, day: number, now = new Date()): number {
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const next = (year: number) => Date.UTC(year, month - 1, day);
  const at = next(now.getFullYear()) >= today ? next(now.getFullYear()) : next(now.getFullYear() + 1);
  return Math.round((at - today) / DAY);
}

/** Swiping through the days: the room changes colour, and the cake in the middle comes forward. */
export function startCelebrate(section: HTMLElement): void {
  const track = section.querySelector<HTMLElement>('[data-track]')!;
  const rail = section.querySelector<HTMLElement>('[data-days]')!;
  const cards = [...track.children] as HTMLElement[];
  const names = [...rail.children] as HTMLElement[];
  const flat = matchMedia('(prefers-reduced-motion: reduce)').matches || chooseTier(readSignals()) === 'lite';
  // `aim` is the day to stay on when the screen turns or the page is still settling.
  let now = -1, aim = 0, frame = 0, touched = false;

  const middle = (i: number) => cards[i]!.offsetLeft + cards[i]!.offsetWidth / 2 - track.clientWidth / 2;
  const draw = () => {
    frame = 0;
    const wide = cards[0]!.offsetWidth;
    let near = 0;
    cards.forEach((card, i) => {
      const d = (middle(i) - track.scrollLeft) / wide;
      if (!flat && Math.abs(d) < 3) card.style.setProperty('--d', Math.max(-1, Math.min(1, d)).toFixed(3));
      if (Math.abs(d) < Math.abs((middle(near) - track.scrollLeft) / wide)) near = i;
    });
    if (touched) aim = near;
    if (near === now) return;
    now = near;
    const { room, ink, bits } = cards[near]!.dataset;
    const [a, b, c] = bits!.split(' ');
    for (const [name, value] of Object.entries({ room, ink, a, b, c })) section.style.setProperty(`--${name}`, value!);
    names.forEach((n, i) => n.setAttribute('aria-pressed', String(i === near)));
    const name = names[near]!;
    rail.scrollTo({ left: name.offsetLeft - rail.clientWidth / 2 + name.offsetWidth / 2, behavior: flat ? 'instant' : 'smooth' });
  };
  const queue = () => { frame ||= requestAnimationFrame(draw); };
  const go = (i: number, behavior: ScrollBehavior = flat ? 'instant' : 'smooth') => track.scrollTo({ left: middle(i), behavior });

  for (const kind of ['pointerdown', 'wheel', 'keydown'] as const) section.addEventListener(kind, () => { touched = true; }, { passive: true });
  track.addEventListener('scroll', queue, { passive: true });
  const sized = new ResizeObserver(() => { go(aim, 'instant'); queue(); });
  sized.observe(track);
  sized.observe(cards[0]!);
  names.forEach((n, i) => n.addEventListener('click', () => go(i)));
  track.addEventListener('focusin', (e) => {
    const i = cards.findIndex((c) => c.contains(e.target as Node));
    if (i >= 0 && i !== now && (e.target as Element).matches(':focus-visible')) go(i);
  });
  new IntersectionObserver(([e]) => section.toggleAttribute('data-on', e!.isIntersecting)).observe(section);

  // Open at the next day that there is still time to bake for.
  const soon = cards.map((card, i) => ({ i, left: card.dataset.date ? daysUntil(...(card.dataset.date.split(' ').map(Number) as [number, number])) : Infinity }))
    .filter((d) => d.left >= Number(section.dataset.notice) && d.left <= 45).sort((a, b) => a.left - b.left)[0];
  if (soon) {
    const label = section.querySelector<HTMLElement>('[data-soon]')!;
    label.textContent = `${names[soon.i]!.textContent} is in ${soon.left} days`;
    label.hidden = false;
    aim = soon.i;
    go(aim, 'instant');
  }
  draw();
}
