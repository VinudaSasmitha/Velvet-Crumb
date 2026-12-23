// Your shop details. Change the text between the quotes.

export const shop = {
  name: 'Velvet & Crumb',
  // Country code first, digits only (no + or spaces).
  whatsapp: '94740614273',
  currency: { code: 'LKR', symbol: 'Rs.' },
  // SAMPLE wording: change it to suit your shop.
  headline: 'Cakes drawn by hand, baked for your day.',
  intro: 'Choose one of our signature cakes, or design your own and send it to us on WhatsApp.',
  description:
    'Velvet & Crumb is a boutique cake shop. Browse signature cakes or design a custom cake and order on WhatsApp.',
};

/** True once a real number has replaced the placeholder. */
export const hasWhatsapp = /^\d{8,15}$/.test(shop.whatsapp);
