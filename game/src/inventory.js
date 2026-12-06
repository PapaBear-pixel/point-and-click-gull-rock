// inventory.js — one job: the inventory strip and its items.
// Items are plain objects: { id, name, kind }. Kinds that change state
// (kettle, oil can) are swapped for a new item instead of mutated, so the
// strip always shows exactly what Tunde carries.

export const ITEMS = {
  'matches': { id: 'matches', name: 'Matches', blurb: 'A box of matches. Dry, thank goodness.' },
  'oil-empty': { id: 'oil-empty', name: 'Oil can (empty)', blurb: 'An empty oil can. It rattles when I shake it.' },
  'oil-full': { id: 'oil-full', name: 'Oil can (full)', blurb: 'Heavy with lamp oil now.' },
  'rag': { id: 'rag', name: 'Rag', blurb: 'A clean rag. Good for the lens.' },
  'kettle-empty': { id: 'kettle-empty', name: 'Kettle (empty)', blurb: 'An empty kettle. Baba Sule wants tea.' },
  'kettle-full': { id: 'kettle-full', name: 'Kettle (full)', blurb: 'Full of cold pump water.' },
  'tea': { id: 'tea', name: 'Cup of tea', blurb: 'Hot, strong, just how Baba Sule likes it.' },
  'key': { id: 'key', name: 'Brass key', blurb: 'The key to the lighthouse door.' },
};

// Tunde starts his first solo watch with these four.
export function startingInventory() {
  return ['matches', 'oil-empty', 'rag', 'kettle-empty'];
}

export function hasItem(inv, id) {
  return inv.includes(id);
}

export function addItem(inv, id) {
  if (!inv.includes(id)) inv.push(id);
  return inv;
}

export function removeItem(inv, id) {
  const i = inv.indexOf(id);
  if (i >= 0) inv.splice(i, 1);
  return inv;
}

// Swap one item for another (empty kettle becomes full, and so on).
export function swapItem(inv, fromId, toId) {
  removeItem(inv, fromId);
  addItem(inv, toId);
  return inv;
}

// The inventory strip is drawn left to right in this order, starting with
// the items Tunde always carries, so the first two slots are never empty.
export function orderedInventory(inv) {
  const order = ['matches', 'oil-empty', 'oil-full', 'rag', 'kettle-empty', 'kettle-full', 'tea', 'key'];
  return [...inv].sort((a, b) => order.indexOf(a) - order.indexOf(b));
}
