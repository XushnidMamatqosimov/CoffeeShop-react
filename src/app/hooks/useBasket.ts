import { useRef, useState } from 'react';
import { CardItem } from '../../lib/types/search';

export interface PurchasedLine { productId: string; variantId: string | null; quantity: number; lineId: string; }
interface BasketData { items: CardItem[]; lineIds: Record<string, string>; completedOrders: string[]; }
const key = (item: Pick<CardItem, '_id' | 'variantId'>) => `${item._id}:${item.variantId || ''}`;
let sequence = 0;
const newLineId = () => window.crypto?.getRandomValues ? Array.from(window.crypto.getRandomValues(new Uint8Array(16)), value => value.toString(16).padStart(2, '0')).join('') : `${Date.now().toString(36)}-${(sequence++).toString(36)}-${Math.random().toString(36).slice(2)}`;
const readBasket = (): BasketData => {
  try {
    const value: unknown = JSON.parse(localStorage.getItem('cardData') || '[]');
    const data = value && typeof value === 'object' && !Array.isArray(value) ? value as Partial<BasketData> : undefined;
    const input = Array.isArray(value) ? value : Array.isArray(data?.items) ? data!.items! : [];
    const items = input.filter((item): item is CardItem => !!item && typeof item._id === 'string' && typeof item.name === 'string' && typeof item.image === 'string' && Number.isFinite(item.price) && Number.isSafeInteger(item.quantity) && item.quantity > 0);
    const lineIds: Record<string, string> = {};
    for (const item of items) lineIds[key(item)] = data?.lineIds?.[key(item)] || newLineId();
    return { items, lineIds, completedOrders: Array.isArray(data?.completedOrders) ? data!.completedOrders!.filter(id => typeof id === 'string') : [] };
  } catch { return { items: [], lineIds: {}, completedOrders: [] }; }
};
export const basketSnapshot = (): PurchasedLine[] => {
  const data = readBasket();
  localStorage.setItem('cardData', JSON.stringify(data));
  return data.items.map(item => ({ productId: item._id, variantId: item.variantId || null, quantity: item.quantity, lineId: data.lineIds[key(item)] }));
};
const useBasket = () => {
  const [initial] = useState(() => { const data = readBasket(); localStorage.setItem('cardData', JSON.stringify(data)); return data; });
  const [cardItems, setCardItems] = useState<CardItem[]>(initial.items);
  const dataRef = useRef(initial);
  const update = (fn: (data: BasketData) => BasketData): boolean => {
    const next = fn(dataRef.current);
    if (next === dataRef.current) return false;
    localStorage.setItem('cardData', JSON.stringify(next));
    dataRef.current = next; setCardItems(next.items); return true;
  };
  const onAdd = (input: CardItem) => update(data => {
    const used = data.items.filter(item => input.stockKey && item.stockKey === input.stockKey).reduce((sum, item) => sum + item.quantity, 0);
    if (input.stockLimit !== undefined && used >= input.stockLimit) return data;
    const exists = data.items.some(item => key(item) === key(input));
    return { ...data, lineIds: exists ? data.lineIds : { ...data.lineIds, [key(input)]: newLineId() }, items: exists ? data.items.map(item => key(item) === key(input) ? { ...item, quantity: item.quantity + 1 } : item) : [...data.items, { ...input }] };
  });
  const onRemove = (input: CardItem) => update(data => ({ ...data, lineIds: { ...data.lineIds, [key(input)]: newLineId() }, items: data.items.flatMap(item => key(item) !== key(input) ? [item] : item.quantity > 1 ? [{ ...item, quantity: item.quantity - 1 }] : []) }));
  const onDelete = (input: CardItem) => update(data => ({ ...data, lineIds: { ...data.lineIds, [key(input)]: newLineId() }, items: data.items.filter(item => key(item) !== key(input)) }));
  const onDeleteAll = () => update(data => ({ ...data, items: [], lineIds: {} }));
  const onPurchased = (orderId: string, lines: PurchasedLine[]) => {
    dataRef.current = readBasket();
    return update(data => {
    if (data.completedOrders.includes(orderId)) return data;
    const items = data.items.flatMap(item => {
      const line = lines.find(entry => entry.productId === item._id && (entry.variantId || '') === (item.variantId || '') && data.lineIds[key(item)] === entry.lineId);
      if (!line) return [item];
      const quantity = item.quantity - line.quantity;
      return quantity > 0 ? [{ ...item, quantity }] : [];
    });
    return { ...data, items, completedOrders: [...data.completedOrders, orderId] };
    });
  };
  return { cardItems, onAdd, onRemove, onDelete, onDeleteAll, onPurchased };
};
export default useBasket;
