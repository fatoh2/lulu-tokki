// The store's categories, keyed by the Arabic name the products carry.
export const CATEGORIES = [
  { key: 'رامن', icon: 'ramen', tKey: 'catRamen' },
  { key: 'رقائق', icon: 'chips', tKey: 'catChips' },
  { key: 'حلوى', icon: 'candy', tKey: 'catCandy' },
  { key: 'مشروبات', icon: 'drinks', tKey: 'catDrinks' },
  { key: 'بسكويت', icon: 'biscuits', tKey: 'catBiscuits' },
  { key: 'كاندي', icon: 'kandy', tKey: 'catKandy' },
  { key: 'مجّات', icon: 'mugs', tKey: 'catMugs' },
];

export function categoryLabel(key, t) {
  const c = CATEGORIES.find(c => c.key === key);
  return c ? t(c.tKey) : key;
}

export function formatPrice(n) {
  return Number(n || 0).toFixed(2).replace(/\.00$/, '');
}
