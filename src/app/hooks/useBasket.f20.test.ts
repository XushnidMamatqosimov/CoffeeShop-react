import { act, renderHook } from '@testing-library/react';
import useBasket from './useBasket';
import { CardItem } from '../../lib/types/search';
const small: CardItem = { _id: 'coffee', variantId: 'small-hot', name: 'Coffee', image: '', price: 3, quantity: 1, size: 'SMALL', type: 'HOT', selectionVerified: true };
const large: CardItem = { ...small, variantId: 'large-ice', size: 'LARGE', type: 'ICE', price: 5 };
beforeEach(() => localStorage.clear());
test('different options remain separate and simultaneous adds are retained', () => {
  const { result, unmount } = renderHook(() => useBasket());
  act(() => { result.current.onAdd(small); result.current.onAdd(large); result.current.onAdd(small); });
  expect(result.current.cardItems).toEqual([{ ...small, quantity: 2 }, large]);
  act(() => result.current.onRemove(small));
  expect(result.current.cardItems).toEqual([small, large]);
  unmount();
  const restored = renderHook(() => useBasket());
  expect(restored.result.current.cardItems).toEqual([small, large]);
  act(() => restored.result.current.onDelete(small));
  expect(restored.result.current.cardItems).toEqual([large]);
});
test('malformed stored basket does not crash', () => {
  localStorage.setItem('cardData', '{');
  expect(renderHook(() => useBasket()).result.current.cardItems).toEqual([]);
});
test('shared stock limits the combined quantity across options', () => {
  const first = { ...small, stockKey: 'coffee', stockLimit: 2 };
  const second = { ...large, stockKey: 'coffee', stockLimit: 2 };
  const { result } = renderHook(() => useBasket());
  let outcomes: boolean[] = [];
  act(() => { outcomes = [result.current.onAdd(first), result.current.onAdd(second), result.current.onAdd(first)]; });
  expect(outcomes).toEqual([true, true, false]);
  expect(result.current.cardItems).toEqual([first, second]);
});

test('confirmed orders remove only matching purchased lines once, including after refresh', () => {
  const { result, unmount } = renderHook(() => useBasket());
  act(() => { result.current.onAdd(small); });
  const before = JSON.parse(localStorage.getItem('cardData') || '{}');
  const purchased = [{ productId: small._id, variantId: small.variantId || null, quantity: 1, lineId: before.lineIds['coffee:small-hot'] }];
  act(() => { result.current.onAdd(small); result.current.onAdd(large); });
  act(() => result.current.onPurchased('order-1', purchased));
  expect(result.current.cardItems).toEqual([small, large]);
  unmount();
  const restored = renderHook(() => useBasket());
  act(() => restored.result.current.onPurchased('order-1', purchased));
  expect(restored.result.current.cardItems).toEqual([small, large]);
});

test('removing and readding the same product preserves the new line after payment', () => {
  const { result } = renderHook(() => useBasket());
  act(() => { result.current.onAdd(small); });
  const before = JSON.parse(localStorage.getItem('cardData') || '{}');
  const purchased = [{ productId: small._id, variantId: small.variantId || null, quantity: 1, lineId: before.lineIds['coffee:small-hot'] }];
  act(() => { result.current.onDelete(small); result.current.onAdd(small); result.current.onPurchased('order-2', purchased); });
  expect(result.current.cardItems).toEqual([small]);
});
