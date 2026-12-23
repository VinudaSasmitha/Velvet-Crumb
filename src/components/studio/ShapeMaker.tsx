import { useEffect, useRef, useState } from 'preact/hooks';
import { outlineFor, ownShape } from '../../config/shapes';
import { angleOf, clampReach, fromId, isOwn, mirrored, nearest, POINTS, smoothed, through, toId, trace } from '../../lib/ownShape';
import { shapePath } from '../../lib/outlines';
import { money } from '../../lib/price';
import { change } from '../../lib/studio';
import styles from './ShapeMaker.module.css';
import studio from './Studio.module.css';

const SIZE = 34; // one cake radius in the 100 by 100 drawing
const starts = [['round', 'Round'], ['heart', 'Heart'], ['softsquare', 'Square'], ['star5', 'Star'], ['cloud', 'Cloud']] as const;
const sample = (id: string): number[] => (isOwn(id) ? fromId(id) : Array.from({ length: POINTS }, (_, i) => clampReach(outlineFor(id, 1)(angleOf(i)))));

/** Draw your own cake: drag the edge in or out, or run a finger round to trace any shape. */
export function ShapeMaker({ shape }: { shape: string }) {
  const [reach, setReach] = useState(() => sample(shape));
  const [twin, setTwin] = useState(true);
  const [near, setNear] = useState(0);
  const board = useRef<SVGSVGElement>(null);
  const last = useRef<{ i: number; r: number } | null>(null);
  const [held, setHeld] = useState(false);
  const mine = toId(reach);

  useEffect(() => { if (!held && isOwn(shape) && shape !== toId(reach)) setReach(fromId(shape)); }, [shape]);
  const keep = (next: number[]) => { setReach(next); change({ shape: toId(next) }); };

  const spot = (e: PointerEvent) => {
    const box = board.current!.getBoundingClientRect();
    const [x, y] = [((e.clientX - box.left) / box.width) * 100 - 50, ((e.clientY - box.top) / box.height) * 100 - 50];
    return { i: nearest(Math.atan2(y, x)), r: clampReach(Math.hypot(x, y) / SIZE) };
  };
  const draw = (e: PointerEvent) => {
    const to = spot(e);
    setNear(to.i);
    setReach((now) => trace(now, last.current, to, twin));
    last.current = to;
  };
  const down = (e: PointerEvent) => {
    board.current!.setPointerCapture(e.pointerId);
    last.current = null;
    setHeld(true);
    draw(e);
  };
  const up = () => {
    if (!held) return;
    last.current = null;
    setHeld(false);
    keep(reach);
  };
  // The same with a keyboard: left and right choose a point, up and down move it.
  const key = (e: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    const push = { ArrowUp: 0.05, ArrowDown: -0.05 }[e.key];
    if (!step && !push) return;
    e.preventDefault();
    if (step) { setNear((near + step + POINTS) % POINTS); return; }
    keep(trace(reach, null, { i: near, r: reach[near]! + push! }, twin));
  };

  return (
    <div class={styles.maker} data-draw>
      <svg ref={board} class={styles.board} viewBox="0 0 100 100" tabIndex={0} role="slider" aria-label="The edge of your cake. Left and right choose a point, up and down move it."
        aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(reach[near]! * 70)} aria-valuetext={`Point ${near + 1} of ${POINTS}`}
        onPointerDown={down} onPointerMove={(e) => held && draw(e)} onPointerUp={up} onPointerCancel={up} onKeyDown={key}>
        <ellipse cx="50" cy="50" rx="48" ry="48" class={styles.plate} />
        <path d={shapePath(through(reach))} class={styles.shape} />
        {twin && <path d="M50 4V96" class={styles.fold} />}
        {reach.map((r, i) => (
          <circle key={i} cx={50 + Math.cos(angleOf(i)) * r * SIZE} cy={50 + Math.sin(angleOf(i)) * r * SIZE} r={held && (i === near || (twin && i === mirrored(near))) ? 3 : 1.7} class={styles.point} />
        ))}
      </svg>
      <div class={styles.side}>
        <p><b>Draw your own shape</b></p>
        <p class={studio.help}>Drag the dots, or run your finger round to draw. {money(ownShape.price)}, from {ownShape.minKg} kg.</p>
        <p class={studio.help}>Start from:</p>
        <div class={styles.row}>{starts.map(([id, name]) => <button key={id} type="button" onClick={() => keep(sample(id))}>{name}</button>)}</div>
        <div class={styles.row}>
          <button type="button" onClick={() => keep(smoothed(reach))}>Make it smoother</button>
          <button type="button" aria-pressed={twin} onClick={() => setTwin(!twin)}>Both sides the same</button>
        </div>
        {shape !== mine && <button type="button" class="button button--main" onClick={() => keep(reach)}>Use this shape</button>}
      </div>
    </div>
  );
}
