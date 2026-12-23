import { atom } from 'nanostores';
import { frames, lookOf, parties, templates, tunes, type CardLook, type Template } from '../../config/cards';

const colour = (v: unknown): v is string => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);

/** Anything from a link or from storage becomes a look we can trust, or null. */
export function readLook(raw: unknown): CardLook | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const r = raw as Record<string, unknown>;
  const template = templates.find((x) => x.id === r.template);
  const frame = frames.find((f) => f === r.frame);
  const party = parties.find((p) => p === r.party);
  const tune = tunes.find((x) => x.id === r.tune);
  if (!template || !frame || !party || !tune || !colour(r.back) || !colour(r.ink) || !colour(r.spark)) return null;
  return { template: template.id, back: r.back, ink: r.ink, spark: r.spark, frame, party, tune: tune.id };
}

export const lookToText = (l: CardLook): string => [l.template, l.back.slice(1), l.ink.slice(1), l.spark.slice(1), l.frame, l.party, l.tune].join('.');
export function lookFromText(text: string): CardLook | null {
  const [template, back, ink, spark, frame, party, tune] = text.split('.');
  return readLook({ template, back: `#${back}`, ink: `#${ink}`, spark: `#${spark}`, frame, party, tune });
}

function darker(hex: string, k: number): string {
  return `#${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')}`;
}

/** The template with the customer's own choices laid over it. */
export function dress(look: CardLook): Template {
  const base = templates.find((x) => x.id === look.template) ?? templates[0];
  const own = look.back.toLowerCase() !== base.from.toLowerCase();
  return { ...base, from: look.back, to: own ? darker(look.back, 0.45) : base.to, ink: look.ink, spark: look.spark, frame: look.frame, party: look.party, tune: look.tune };
}

/** The look being chosen. The video card and the candle surprise share it. */
export const $look = atom<CardLook>(lookOf(templates[0]));
