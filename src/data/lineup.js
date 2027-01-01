/**
 * The brand's core range, used by the animated parts of the site.
 *
 * These are presentation details only (colour, cutout, label wording). Prices,
 * stock and product pages always come from the API. Label lines are taken from
 * the printed bottles.
 */
export const LINEUP = [
    { key: 'glass', chip: 'Glass', name: 'Glass Cleaner', img: '/cut/glass.webp', tone: '#7fd6ff', germ: '#1c6fe0', tags: ['Sparkling shine', 'Removes tough stains'], category: 'Glass cleaner', ratio: 359 / 900 },
    { key: 'floor', chip: 'Floor', name: 'Lavender Fresh Floor Cleaner', img: '/cut/floor.webp', tone: '#c9a4ff', germ: '#5a22b8', tags: ['Long lasting fragrance', 'Shine & hygiene'], category: 'Floor cleaner', ratio: 443 / 900 },
    { key: 'dish', chip: 'Dishes', name: 'Lemon Dishwash Liquid', img: '/cut/dish.webp', tone: '#93e26c', germ: '#c26a12', tags: ['Lemon', 'Dishwash liquid'], category: 'dishwash', ratio: 300 / 900 },
    { key: 'hand', chip: 'Hands', name: 'Rose Delight Hand Wash', img: '/cut/hand.webp', tone: '#ffa3bd', germ: '#b3164c', tags: ['Gentle & moisturizing', 'Rose Delight'], category: 'handwash', ratio: 389 / 900 },
    { key: 'toilet', chip: 'Toilet', name: 'Flowerence Toilet Cleaner', img: '/cut/toilet.webp', tone: '#ffd84a', germ: '#3b8a2c', tags: ['Superior cleaning', 'Fresh fragrance'], category: 'Toilet cleaner', ratio: 367 / 900 },
    { key: 'black', chip: 'Tough floors', name: 'Black Floor Cleaner', img: '/cut/black.webp', tone: '#ffb24d', germ: '#7a2d10', tags: ['Black strong formula', 'Deep cleaning'], category: 'Floor cleaner', ratio: 425 / 900 },
    { key: 'sanitizer', chip: 'Sanitizer', name: 'Hand Sanitizer', img: '/cut/sanitizer.webp', tone: '#8ee7d6', germ: '#0f7f8c', tags: ['Hand sanitizer', 'Spray bottle'], category: 'Sanitizer', ratio: 237 / 900 },
];

export const byKey = Object.fromEntries(LINEUP.map((p) => [p.key, p]));

/** Pick a background colour for a catalogue product from its name/category. */
export const toneFor = (name = '', category = '') => {
    const s = `${name} ${category}`.toLowerCase();
    if (/glass|window|mirror/.test(s)) return byKey.glass.tone;
    if (/black/.test(s)) return byKey.black.tone;
    if (/toilet|bathroom/.test(s)) return byKey.toilet.tone;
    if (/dish|utensil/.test(s)) return byKey.dish.tone;
    if (/sanit/.test(s)) return byKey.sanitizer.tone;
    if (/hand/.test(s)) return byKey.hand.tone;
    if (/floor|lavender/.test(s)) return byKey.floor.tone;
    return byKey.glass.tone;
};

/** Photographs fill their frame; cutouts are shown whole on the colour. */
export const isPhoto = (src = '') => /\.jpe?g(\?|$)/i.test(src);
