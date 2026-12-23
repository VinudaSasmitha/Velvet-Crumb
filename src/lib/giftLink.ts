export const NAME_MAX = 20;
export const MESSAGE_MAX = 90;

export interface Gift {
  name: string;
  message: string;
  /** The cake itself, as the studio writes it in a link. */
  cake?: string;
  /** Colours, border and tune, as look.ts writes them. */
  look?: string;
}

const clean = (text: string, max: number) => [...text.replace(/[\p{Cc}]/gu, ' ')].slice(0, max).join('').trim();

export function giftToHash(gift: Gift): string {
  const cake = gift.cake ? `&design=${encodeURIComponent(gift.cake)}` : '';
  const look = gift.look ? `&look=${encodeURIComponent(gift.look)}` : '';
  return `#to=${encodeURIComponent(clean(gift.name, NAME_MAX))}&msg=${encodeURIComponent(clean(gift.message, MESSAGE_MAX))}${cake}${look}`;
}

export function giftFromHash(hash: string): Gift {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  return { name: clean(params.get('to') ?? '', NAME_MAX), message: clean(params.get('msg') ?? '', MESSAGE_MAX), ...(params.get('design') && { cake: params.get('design')! }), ...(params.get('look') && { look: params.get('look')! }) };
}
