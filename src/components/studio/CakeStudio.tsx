import { useStore } from '@nanostores/preact';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { shapeFor } from '../../config/shapes';
import { find, occasions, sizes } from '../../config/options';
import { money, priceLines, totalPrice } from '../../lib/price';
import { play } from '../../lib/sound';
import { $canUndo, $chefOnStage, $design, $notice, $ordering, $picked, openSaved, shareLink, startAgain, undo } from '../../lib/studio';
import { dragHandlers, use3d } from '../../lib/use3d';
import type { Touched } from '../../three/cake/touch';
import { CakeDrawing } from './CakeDrawing';
import OrderForm from './OrderForm';
import { PartMenu, parts } from './PartMenu';
import menu from './PartMenu.module.css';
import { steps, StepView } from './steps';
import styles from './Studio.module.css';

function ShareDesign() {
  const [said, setSaid] = useState('');
  const share = async () => {
    const url = shareLink($design.get());
    try {
      if (navigator.share) await navigator.share({ title: 'Look at the cake I designed', url });
      else {
        await navigator.clipboard.writeText(url);
        setSaid('Link copied. Paste it anywhere.');
      }
    } catch (error) {
      if ((error as Error).name !== 'AbortError') setSaid(`Copy this link: ${url}`);
    }
  };
  return (
    <>
      <button type="button" class="button" onClick={() => void share()}>Share this design</button>
      <p role="status" class={styles.help}>{said}</p>
    </>
  );
}

/** Reads which part of the flat drawing was tapped, like "layer-2". */
function drawnPart(target: EventTarget | null): Touched | null {
  const [part, i] = (target as Element | null)?.closest<SVGElement>('[data-part]')?.dataset.part?.split('-') ?? [];
  if (!part || !(part in parts)) return null;
  return part === 'layer' || part === 'filling' ? { part, i: Number(i) } : { part: part as Exclude<Touched['part'], 'layer' | 'filling'> };
}

export default function CakeStudio() {
  const design = useStore($design);
  const canUndo = useStore($canUndo);
  const notice = useStore($notice);
  const [step, setStep] = useState(0);
  const [inside, setInside] = useState(false);
  const ordering = useStore($ordering);
  const { holder, state, viewer, start } = use3d();
  const orderBox = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [touched, setTouched] = useState<{ what: Touched; x: number; y: number } | null>(null);
  const [tip, setTip] = useState<{ name: string; x: number; y: number } | null>(null);
  const [used, setUsed] = useState(false);
  const looked = useRef(0);
  const toOrder = () => requestAnimationFrame(() => orderBox.current?.scrollIntoView({ block: 'start' }));

  /** Every part of the cake is a button: it opens its own choices, here and in the steps. */
  const pick = (what: Touched | null, clientX: number, clientY: number) => {
    const box = holder.current!.getBoundingClientRect();
    setTip(null);
    if (!what) { setTouched(null); return; }
    navigator.vibrate?.(12);
    play('pop');
    setUsed(true);
    setTouched({ what, x: clientX - box.left, y: clientY - box.top });
    if (what.part === 'layer' || what.part === 'filling') $picked.set({ kind: what.part, i: what.i });
    setStep(steps.findIndex((s) => s.id === parts[what.part].step));
  };
  const drag = useMemo(() => dragHandlers(viewer, (x, y) => pick(viewer?.at(x, y) ?? null, x, y)), [viewer]);
  /** With a mouse, the name of the part shows before you click. */
  const peek = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || e.buttons || performance.now() - looked.current < 90) return;
    looked.current = performance.now();
    const box = holder.current!.getBoundingClientRect();
    const what = viewer?.at(e.clientX, e.clientY);
    setTip(what ? { name: parts[what.part].name, x: e.clientX - box.left, y: e.clientY - box.top } : null);
  };

  useEffect(() => {
    // A cake that was picked somewhere else is ready to be changed, so its shape comes first.
    const open = () => { if (openSaved() === 'link') { setTouched(null); setStep(1); } };
    open();
    if ($ordering.get()) toOrder();
    addEventListener('velvet:order', toOrder);
    const onHash = () => { if (location.hash.startsWith('#cake=')) open(); };
    addEventListener('hashchange', onHash);
    return () => { removeEventListener('hashchange', onHash); removeEventListener('velvet:order', toOrder); };
  }, []);

  // Take the shared 3D canvas whenever the studio is on screen, then show the newest cake.
  useEffect(() => {
    const box = holder.current;
    if (!viewer || !box) return;
    const show = async () => {
      const { specFromDesign } = await import('../../three/cake/spec');
      if ($chefOnStage.get()) return;
      viewer.attach(box);
      await viewer.show(specFromDesign($design.get()));
      viewer.cut(inside);
    };
    const wait = setTimeout(() => void show(), 16);
    const back = () => void show();
    addEventListener('velvet:viewer-free', back);
    return () => { clearTimeout(wait); removeEventListener('velvet:viewer-free', back); };
  }, [viewer, design]);

  // The layers can only be seen in a cut cake, and the words only on a whole one.
  useEffect(() => { if ((steps[step]!.id === 'inside') !== inside) see(); }, [step]);

  const see = () => {
    setInside(!inside);
    viewer?.cut(!inside);
    if (!inside) play('slice');
  };
  const last = step === steps.length - 1;

  return (
    <div class={styles.studio}>
      <div class={styles.view}>
        <div class={styles.plate}>
          <p><b>{shapeFor(design.shape).name}</b>{design.occasion !== 'none' && `, ${find(occasions, design.occasion).name}`}, {find(sizes, design.size).name}</p>
          <strong>{money(totalPrice(design))}</strong>
        </div>
        <div class={styles.frame} onPointerLeave={() => setTip(null)}>
          <div ref={holder} class={styles.cake} data-over={tip ? '' : undefined} {...drag} onPointerMove={(e) => { drag.onPointerMove(e); peek(e); }}
            onClick={(e) => state !== 'ready' && pick(drawnPart(e.target), e.clientX, e.clientY)} role="img" aria-label="Your cake so far. Tap any part of it to change it.">
            {state === 'none' && <CakeDrawing design={design} inside={inside} />}
            {(state === 'waiting' || state === 'loading') && <p class={styles.wait}>Baking your cake…</p>}
            {state === 'asking' && (
              <div class={styles.wait}>
                <CakeDrawing design={design} inside={inside} />
                <button type="button" class="button" onClick={(e) => { e.stopPropagation(); start(); }}>Load 3D view (about 160 KB)</button>
              </div>
            )}
          </div>
          {tip && !touched && <span class={menu.tip} style={{ left: `${tip.x}px`, top: `${tip.y}px` }}>{tip.name}</span>}
          {touched && <span class={menu.dot} style={{ left: `${touched.x}px`, top: `${touched.y}px` }} />}
          {state === 'ready' && !used && !touched && <span class={menu.hint}>Tap any part of the cake to change it</span>}
          {touched && <PartMenu touched={touched.what} onClose={() => setTouched(null)}
            onMore={() => { setTouched(null); panel.current?.scrollIntoView({ block: 'start' }); }} />}
        </div>
        <div class={styles.tools}>
          <button type="button" class="button" aria-pressed={inside} onClick={() => { setTouched(null); see(); }}>{inside ? 'Close cake' : 'See inside'}</button>
          <button type="button" class="button" disabled={!canUndo} onClick={undo}>Undo</button>
          <button type="button" class="button" onClick={() => { startAgain(); setStep(0); }}>Start again</button>
        </div>
      </div>

      <div ref={panel} class={styles.panel}>
        <nav class={styles.steps} aria-label="Cake steps">
          {steps.map((s, i) => (
            <button key={s.id} type="button" aria-current={i === step ? 'step' : undefined} onClick={() => { setTouched(null); setStep(i); }}>{s.name}</button>
          ))}
        </nav>
        <p role="status" class={styles.notice}>{notice}</p>
        <StepView index={step} />
        <div class={styles.move}>
          <button type="button" class="button" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
          {!last && <button type="button" class="button button--main" onClick={() => { play('pipe'); setStep(step + 1); }}>Next: {steps[step + 1]!.name}</button>}
        </div>

        <div class={styles.bill}>
          <details>
            <summary><span>Estimated total</span><strong data-total>{money(totalPrice(design))}</strong></summary>
            <ul>{priceLines(design).map((l) => <li key={l.label}><span>{l.label}</span><span>{money(l.amount)}</span></li>)}</ul>
            <p class={styles.help}>Delivery is not included. We confirm it on WhatsApp.</p>
          </details>
          <button type="button" class="button button--main" aria-expanded={ordering}
            onClick={() => { $ordering.set(true); toOrder(); }}>
            Order this cake
          </button>
          <ShareDesign />
        </div>
      </div>
      <div ref={orderBox} class={styles.order}>{ordering && <OrderForm />}</div>
    </div>
  );
}
