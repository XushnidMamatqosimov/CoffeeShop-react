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
  act(() => { result.current.onAdd(first); result.current.onAdd(second); result.current.onAdd(first); });
  expect(result.current.cardItems).toEqual([first, second]);
});
