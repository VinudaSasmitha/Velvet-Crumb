import { useStore } from '@nanostores/preact';
import { useRef, useState } from 'preact/hooks';
import { colours, DYED_LAYER_PRICE, fillings, find, LAYERS, sponges, type CakeLayer, type Design } from '../../config/options';
import { colourName, isDark } from '../../lib/colour';
import { addLayer, dropLayer, moveLayer } from '../../lib/layers';
import { extraLayers, money } from '../../lib/price';
import { $picked, change } from '../../lib/studio';
import styles from './Layers.module.css';
import { Choice, cost, Dot, Group } from './pieces';
import studio from './Studio.module.css';

const ROW = 86; // one sponge and one filling on screen

/** The cake from the side. Tap a layer to change it, or drag it up and down. */
function Stack({ d }: { d: Design }) {
  const picked = useStore($picked);
  const [drag, setDrag] = useState<{ i: number; y: number; order: CakeLayer[] } | null>(null);
  const start = useRef({ i: 0, y: 0, moved: false });
  const layers = drag?.order ?? d.layers;

  const down = (e: PointerEvent, i: number) => {
    start.current = { i, y: e.clientY, moved: false };
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    $picked.set({ kind: 'layer', i });
    setDrag({ i, y: 0, order: d.layers });
  };
  const move = (e: PointerEvent) => {
    if (!drag) return;
    const far = e.clientY - start.current.y;
    if (Math.abs(far) > 6) start.current.moved = true;
    const to = Math.min(layers.length - 1, Math.max(0, start.current.i - Math.round(far / ROW)));
    const order = to === drag.i ? drag.order : moveLayer(drag.order, drag.i, to);
    if (to !== drag.i) $picked.set({ kind: 'layer', i: to });
    setDrag({ i: to, y: far + (to - start.current.i) * ROW, order });
  };
  const up = () => {
    if (drag && start.current.moved) change({ layers: drag.order });
    setDrag(null);
  };

  return (
    <div class={styles.stack} role="group" aria-label="Cake layers, top to bottom">
      {layers.map((_, k) => layers.length - 1 - k).map((i) => {
        const layer = layers[i]!;
        const colour = layer.colour || find(sponges, layer.sponge).colour;
        const spread = d.fillings[i - 1];
        const mine = drag?.i === i;
        return [
          <button key={`s${i}`} type="button" class={styles.layer} data-held={mine && start.current.moved ? '' : undefined}
            aria-pressed={picked.kind === 'layer' && picked.i === i}
            style={{ background: colour, color: isDark(colour) ? '#fff6e8' : '#2a1712', transform: mine ? `translateY(${drag.y}px)` : undefined }}
            onPointerDown={(e) => down(e, i)} onPointerMove={move} onPointerUp={up} onPointerCancel={() => setDrag(null)}
            onClick={() => $picked.set({ kind: 'layer', i: picked.kind === 'layer' && drag ? picked.i : i })}>
            <span aria-hidden="true" class={styles.grip} />
            {find(sponges, layer.sponge).name}{layer.colour && <small>{colourName(layer.colour)}</small>}
          </button>,
          spread && (
            <button key={`f${i}`} type="button" class={styles.spread} aria-pressed={picked.kind === 'filling' && picked.i === i - 1}
              style={{ background: find(fillings, spread).colour, color: isDark(find(fillings, spread).colour) ? '#fff6e8' : '#2a1712' }}
              onClick={() => $picked.set({ kind: 'filling', i: i - 1 })}>
              {find(fillings, spread).name}
            </button>
          ),
        ];
      })}
    </div>
  );
}

export function LayersStep({ d }: { d: Design }) {
  const picked = useStore($picked);
  const i = Math.min(picked.i, (picked.kind === 'layer' ? d.layers : d.fillings).length - 1);
  const layer = d.layers[i]!;
  const paint = (patch: Partial<CakeLayer>, all = false) => change({ layers: d.layers.map((l, k) => (all || k === i ? { ...l, ...patch } : l)) });
  const shift = (by: number) => { change({ layers: moveLayer(d.layers, i, i + by) }); $picked.set({ kind: 'layer', i: i + by }); };
  const extra = extraLayers(d);
  return (
    <>
      <div class={studio.group}>
        <h3 class={styles.title}>{d.layers.length} layers</h3>
        <p class={studio.help}>Tap a layer to change it. Drag it up or down to move it.</p>
        <Stack d={d} />
        <div class={styles.tools}>
          <button type="button" class="button" disabled={d.layers.length >= LAYERS.max} onClick={() => { change(addLayer(d)); $picked.set({ kind: 'layer', i: d.layers.length }); }}>Add a layer</button>
          {picked.kind === 'layer' && <>
            <button type="button" class="button" disabled={d.layers.length <= LAYERS.min} onClick={() => change(dropLayer(d, i))}>Remove</button>
            <button type="button" class="button" disabled={i === d.layers.length - 1} onClick={() => shift(1)}>Move up</button>
            <button type="button" class="button" disabled={i === 0} onClick={() => shift(-1)}>Move down</button>
          </>}
        </div>
        <p class={studio.help}>{extra ? `${extra} extra: + ${money(extra * LAYERS.extraPrice)}.` : `Each extra layer is ${money(LAYERS.extraPrice)}.`}</p>
      </div>
      {picked.kind === 'layer' ? (
        <>
          <Group title={`Layer ${i + 1}: flavour`}>
            {sponges.map((s) => (
              <Choice key={s.id} name="sponge" value={s.id} chosen={layer.sponge === s.id} onPick={() => paint({ sponge: s.id })}>
                <Dot colour={s.colour} /><b>{s.name}</b><small>{cost(s.price, ' per kg')}</small>
              </Choice>
            ))}
          </Group>
          <fieldset class={studio.group}>
            <legend>Layer {i + 1}: colour</legend>
            <div class={studio.colours}>
              <button type="button" class={styles.natural} aria-pressed={!layer.colour} aria-label="Its own colour" style={{ background: find(sponges, layer.sponge).colour }} onClick={() => paint({ colour: '' })} />
              {colours.map((c) => <button key={c} type="button" aria-pressed={c === layer.colour} aria-label={`Layer colour: ${colourName(c)} ${c}`} style={{ background: c }} onClick={() => paint({ colour: c })} />)}
            </div>
            <label class={studio.any}><input type="color" value={layer.colour || find(sponges, layer.sponge).colour} onChange={(e) => paint({ colour: e.currentTarget.value.toUpperCase() })} /> Any colour you like</label>
            <p class={studio.help}>{layer.colour ? `Coloured by hand: + ${money(DYED_LAYER_PRICE)} for this layer.` : 'This is the sponge\'s own colour.'}</p>
          </fieldset>
          <button type="button" class="button" onClick={() => paint(layer, true)}>Make every layer like this</button>
        </>
      ) : (
        <>
          <Group title={`Filling ${i + 1}`}>
            {fillings.map((f) => (
              <Choice key={f.id} name="filling" value={f.id} chosen={d.fillings[i] === f.id} onPick={() => change({ fillings: d.fillings.map((x, k) => (k === i ? f.id : x)) })}>
                <Dot colour={f.colour} /><b>{f.name}</b><small>{cost(f.price, ' per kg')}</small>
              </Choice>
            ))}
          </Group>
          <button type="button" class="button" onClick={() => change({ fillings: d.fillings.map(() => d.fillings[i]!) })}>Use this filling everywhere</button>
        </>
      )}
    </>
  );
}
