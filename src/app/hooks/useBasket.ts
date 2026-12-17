import { useState } from 'react';
import { CardItem } from '../../lib/types/search';

const key = (item: CardItem) => `${item._id}:${item.variantId || ''}`;
const readBasket = (): CardItem[] => {
  try { const data: unknown = JSON.parse(localStorage.getItem('cardData') || '[]'); return Array.isArray(data) ? data.filter((item): item is CardItem => !!item && typeof item._id === 'string' && typeof item.name === 'string' && typeof item.image === 'string' && Number.isFinite(item.price) && Number.isSafeInteger(item.quantity) && item.quantity > 0) : []; }
  catch { return []; }
};
const useBasket = () => {
  const [cardItems, setCardItems] = useState<CardItem[]>(readBasket);
  const update = (fn: (items: CardItem[]) => CardItem[]) => setCardItems(items => { const next = fn(items); localStorage.setItem('cardData', JSON.stringify(next)); return next; });
  const onAdd = (input: CardItem) => update(items => {
    const used = items.filter(item => input.stockKey && item.stockKey === input.stockKey).reduce((sum, item) => sum + item.quantity, 0);
    if (input.stockLimit !== undefined && used >= input.stockLimit) return items;
    return items.some(item => key(item) === key(input)) ? items.map(item => key(item) === key(input) ? { ...item, quantity: item.quantity + 1 } : item) : [...items, { ...input }];
  });
  const onRemove = (input: CardItem) => update(items => items.flatMap(item => key(item) !== key(input) ? [item] : item.quantity > 1 ? [{ ...item, quantity: item.quantity - 1 }] : []));
  const onDelete = (input: CardItem) => update(items => items.filter(item => key(item) !== key(input)));
  const onDeleteAll = () => update(() => []);
  return { cardItems, onAdd, onRemove, onDelete, onDeleteAll };
};
export default useBasket;
