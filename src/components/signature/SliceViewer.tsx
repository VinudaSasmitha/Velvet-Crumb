import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { counterCakes, type CounterCake } from '../../config/counter';
import { money } from '../../lib/price';
import { withBase } from '../../lib/paths';
import { play } from '../../lib/sound';
import { $ordering, change } from '../../lib/studio';
import { dragHandlers, use3d } from '../../lib/use3d';
import styles from './Signature.module.css';

/** The window that opens over the shelves. Only one cake is ever open. */
export default function SliceViewer({ pictures }: { pictures: Record<string, string> }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [cake, setCake] = useState<CounterCake | null>(null);
  const [open, setOpen] = useState(false);
  const { holder, state, viewer, start } = use3d(cake !== null);
  const drag = useMemo(() => dragHandlers(viewer), [viewer]);

  useEffect(() => {
    const pick = (e: MouseEvent) => {
      const id = (e.target as Element).closest<HTMLElement>('[data-cake]')?.dataset.cake;
      const found = counterCakes.find((c) => c.id === id);
      if (found) { setOpen(false); setCake(found); }
    };
    document.addEventListener('click', pick);
    return () => document.removeEventListener('click', pick);
  }, []);

  useEffect(() => {
    if (cake) dialog.current?.showModal();
  }, [cake]);

  useEffect(() => {
    const box = holder.current;
    if (!cake || !viewer || !box) return;
    let gone = false;
    let timer = 0;
    void import('../../three/cake/spec').then(async ({ specFromDesign, specFromSignature }) => {
      viewer.attach(box);
      viewer.cut(false);
      await viewer.show(cake.signature ? specFromSignature(cake.signature) : specFromDesign(cake.design));
      timer = window.setTimeout(() => { if (!gone) toggle(true); }, 650);
    });
    return () => { gone = true; clearTimeout(timer); };
  }, [cake, viewer]);

  const toggle = (next: boolean) => {
    setOpen(next);
    viewer?.cut(next);
    if (next) play('slice');
  };
  const closed = () => {
    setCake(null);
    viewer?.cut(false);
    dispatchEvent(new Event('velvet:viewer-free'));
  };
  /** Puts this cake in the studio, and opens the order form too when it is wanted just as it is. */
  const use = (order: boolean) => {
    if (!cake) return;
    change(cake.design);
    dialog.current?.close();
    document.getElementById('studio')?.scrollIntoView();
    if (order) { $ordering.set(true); dispatchEvent(new Event('velvet:order')); }
  };

  return (
    <dialog ref={dialog} class={styles.dialog} onClose={closed} aria-labelledby="slice-title"
      onClick={(e) => e.target === dialog.current && dialog.current?.close()}>
      {cake && (
        <div class={styles.inside}>
          <div ref={holder} class={styles.stage} {...drag} role="img" aria-label={`${cake.name}, cut open`}>
            {state !== 'ready' && <img src={pictures[cake.id]} alt="" />}
            {state === 'asking' && <button type="button" class={`button ${styles.load}`} onClick={start}>Load 3D view (about 160 KB)</button>}
          </div>
          <div class={styles.about}>
            <h3 id="slice-title">{cake.name}</h3>
            <p class={styles.note}>{cake.note}</p>
            <h4>Layers, top to bottom</h4>
            <ol class={styles.layers}>
              {[...cake.layers].reverse().map((l, i) => (
                <li key={i} style={{ '--layer': l.colour }} data-kind={l.kind}>{l.name}</li>
              ))}
            </ol>
            {cake.photo && (
              <figure class={styles.real}>
                <img src={withBase(`/photos/${cake.photo}`)} loading="lazy" alt={`${cake.name}, photographed`} />
                <figcaption>The real cake</figcaption>
              </figure>
            )}
            <p class={styles.price}>{money(cake.price)} <small>for {cake.size}</small></p>
            <div class={styles.buttons}>
              <button type="button" class="button button--main" onClick={() => use(true)}>Order this cake</button>
              <button type="button" class="button" onClick={() => use(false)}>Make it yours</button>
              {state === 'ready' && <button type="button" class="button" onClick={() => toggle(!open)}>{open ? 'Put it back' : 'Cut a slice'}</button>}
              <button type="button" class="button" onClick={() => dialog.current?.close()}>Close</button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
