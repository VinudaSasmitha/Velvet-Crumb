import { shapeFor } from '../config/shapes';
import { borders, builds, characters, fillings, find, finishes, frostings, hands, occasions, sizes, sponges, toppings, type Design } from '../config/options';
import { shop } from '../config/shop';
import { colourName } from './colour';
import { isOwn } from './ownShape';
import { isOwnColour, money, priceLines } from './price';

export interface OrderDetails {
  name: string;
  phone: string;
  /** yyyy-mm-dd */
  date: string;
  time: string;
  delivery: boolean;
  area: string;
  eggFree: boolean;
  allergies: string;
  notes: string;
  /** The customer has a picture to copy and will send it in the chat. */
  photo: boolean;
}

/** The inside from the top down, the way you would cut it. The same flavour all through is said once. */
function insideOf(design: Design): string[] {
  const sponge = (i: number) => find(sponges, design.layers[i]!.sponge).name + (design.layers[i]!.colour && ` coloured ${colourName(design.layers[i]!.colour)} (${design.layers[i]!.colour})`);
  const filling = (i: number) => find(fillings, design.fillings[i]!).name;
  const count = design.layers.length;
  const plain = new Set(design.layers.map((l) => l.sponge + l.colour)).size === 1 && new Set(design.fillings).size === 1;
  if (plain) return [`Sponge: ${sponge(0)}, ${count} layers`, `Filling: ${filling(0)}`];
  return ['Layers, top to bottom:', ...Array.from({ length: count * 2 - 1 }, (_, k) => {
    const i = count - 1 - Math.ceil(k / 2);
    return k % 2 ? `   ~ ${filling(i)}` : `${k / 2 + 1}. ${sponge(count - 1 - k / 2)}`;
  })];
}

const oneLine = (text: string) => text.replace(/\s+/g, ' ').trim();

export function orderMessage(design: Design, order: OrderDetails, link: string): string {
  const tops = toppings.filter((t) => design.toppings.includes(t.id)).map((t) => t.name);
  const size = find(sizes, design.size);
  const bill = priceLines(design, order.eggFree);
  const lines = [
    `Hello ${shop.name}! I'd like to order a custom cake.`,
    '',
    `Name: ${oneLine(order.name)}`,
    `Phone: ${oneLine(order.phone)}`,
    `Date: ${order.date}${order.time && `, ${order.time}`}`,
    order.delivery ? `Delivery: ${oneLine(order.area)}` : 'Pickup',
    '',
    design.occasion !== 'none' && `Occasion: ${find(occasions, design.occasion).name}`,
    `Shape: ${shapeFor(design.shape).name}${isOwn(design.shape) ? ' (open the link below to see it)' : ''}`,
    `Build: ${find(builds, design.build).name}`,
    `Size: ${size.name} (${size.serves} people)`,
    `Frosting: ${find(frostings, design.frosting).name}`,
    `Icing colour: ${isOwnColour(design) ? `${colourName(design.colour)} (${design.colour})` : 'as the frosting'}`,
    `Finish: ${find(finishes, design.finish).name}`,
    `Border: ${find(borders, design.border).name}`,
    `Trim colour: ${colourName(design.trim)} (${design.trim})`,
    ...insideOf(design),
    `Toppings: ${tops.join(', ') || 'None'}`,
    design.character !== 'none' && `Character: ${find(characters, design.character).name}`,
    design.age !== '' && `Number on top: ${design.age}`,
    oneLine(design.writing) && `Writing: "${oneLine(design.writing)}" in ${find(hands, design.hand).name} letters${design.ink && `, ${colourName(design.ink)} (${design.ink})`}`,
    `Egg-free: ${order.eggFree ? 'Yes' : 'No'}`,
    oneLine(order.allergies) && `Allergies: ${oneLine(order.allergies)}`,
    oneLine(order.notes) && `Notes: ${oneLine(order.notes)}`,
    order.photo && 'I have a sample photo. I will send it in this chat.',
    '',
    'Price:',
    ...bill.map((l) => `- ${l.label}: ${money(l.amount)}`),
    `Estimated total: ${money(bill.reduce((sum, l) => sum + l.amount, 0))} (delivery not included)`,
    `See my cake: ${link}`,
  ];
  return lines.filter((line) => line !== false).join('\n').replace(/\n{3,}/g, '\n\n');
}

export const whatsappLink = (message: string) => `https://wa.me/${shop.whatsapp}?text=${encodeURIComponent(message)}`;

/** The first day the shop can have a cake ready, as yyyy-mm-dd in the customer's own time. */
export function earliestDate(noticeDays: number, today = new Date()): string {
  const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + noticeDays);
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
}

export type OrderErrors = Partial<Record<'name' | 'phone' | 'date' | 'area', string>>;

export function checkOrder(o: OrderDetails, earliest: string): OrderErrors {
  const errors: OrderErrors = {};
  if (!o.name.trim()) errors.name = 'Please tell us your name.';
  if (o.phone.replace(/\D/g, '').length < 9) errors.phone = 'Please enter a phone number we can call, like 071 234 5678.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(o.date)) errors.date = 'Please choose the day you need the cake.';
  else if (o.date < earliest) errors.date = `We need a little time to bake. Please choose ${earliest} or later.`;
  if (o.delivery && !o.area.trim()) errors.area = 'Please tell us the town or area for delivery.';
  return errors;
}
