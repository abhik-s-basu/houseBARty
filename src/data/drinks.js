// Every drink lives in the catalog: src/data/catalog/drinks.json
// (see src/data/catalog/README.md for the fields and how to add one).
// This file just loads it, plus the flavour axes and crew sizes the UI uses.
import catalog from './catalog/drinks.json' with { type: 'json' }

export const DRINKS = catalog.drinks

// Shelves on the home page, in order: [category, title, blurb]
export const SHELVES = [
  ['desi', 'Desi house-party hits', 'Built from things you can buy at a kirana, a quick-commerce app and a liquor shop.'],
  ['classic', 'Classics, India edition', 'The ones everyone knows, with swaps for the bottles you can’t find here.'],
  ['mule', 'The mule club', 'Any spirit, lime and a good ginger beer. The easiest crowd-pleaser there is.'],
  ['winter', 'Winter warmers', 'Hot toddies, mulled wine and spiked hot chocolate for a December night.'],
  ['zero', 'Zero-proof, full flavour', 'For the friend who isn’t drinking tonight. Nobody gets a sad nimbu soda.'],
  ['call', 'Quick pours', 'One spirit, one mixer, lots of ice. What most house parties actually run on.'],
]

export const FLAVOR_AXES = [
  { key: 'sweet', label: 'Sweet', vibe: 'Meetha', color: '#FF7AB6' },
  { key: 'sour', label: 'Sour', vibe: 'Khatta', color: '#C7E23C' },
  { key: 'spicy', label: 'Masala', vibe: 'Teekha', color: '#FF5A36' },
  { key: 'fruity', label: 'Fruity', vibe: 'Fruity', color: '#FFB627' },
  { key: 'fizzy', label: 'Fizzy', vibe: 'Bubbly', color: '#47C6FF' },
  { key: 'strong', label: 'Spirit-forward', vibe: 'Strong', color: '#8E5BFF' },
]

export const CREW = [
  { id: 'duo', label: '1–2', serves: 2, note: 'Date night or a quiet one' },
  { id: 'squad', label: '3–4', serves: 4, note: 'The core group' },
  { id: 'gang', label: '5–6', serves: 6, note: 'A proper get-together' },
  { id: 'party', label: '8–10', serves: 10, note: 'Full house' },
]
