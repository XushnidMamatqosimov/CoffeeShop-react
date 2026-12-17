import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { GlobalContext } from '../../hooks/useGlobal';
import homeReducer, { setNewDishes, setPopularDishes } from './slice';
import productsReducer from '../productsPage/slice';
import ordersReducer from '../ordersPage/slice';
import ProductCard from './ProductCard';
import ProductService from '../../service/ProductService';
import { Product, ProductVariant } from '../../../lib/types/product';
import { Member } from '../../../lib/types/member';
import { ProductCollection, ProductStatus } from '../../../lib/enums/productEnum';
const variant: ProductVariant = { _id: 'small', variantName: 'Small / Hot', variantSize: 'SMALL', variantType: 'HOT', variantPrice: 4.5, variantAvailable: true };
const product: Product = { _id: 'coffee', productName: 'Latte', productCollection: ProductCollection.COFFEE, productStatus: ProductStatus.PROSSESS, productSize: 'SMALL', productCount: 3, productPrice: 4, productImages: [], productViews: 7, productLikes: 2, productInventoryMode: 'SHARED', productVariants: [variant], createdAt: new Date(), updatedAt: new Date() };
const member = { _id: 'member' } as Member;
function setup(item: Product, signedIn = true) {
  const store = configureStore({ reducer: { homePage: homeReducer, productsPage: productsReducer, ordersPage: ordersReducer } });
  store.dispatch(setPopularDishes([item])); store.dispatch(setNewDishes([item]));
  const onAdd = jest.fn();
  const Location = () => <span data-testid="location">{useLocation().pathname}</span>;
  render(<Provider store={store}><GlobalContext.Provider value={{ authMember: signedIn ? member : null, setAuthMember: jest.fn(), orderBuilder: new Date(), setOrderBuilder: jest.fn() }}><MemoryRouter><ProductCard product={item} onAdd={onAdd} /><Location /></MemoryRouter></GlobalContext.Provider></Provider>);
  return { store, onAdd };
}
test('adds the sole backend option with its ID and price', () => {
  const { onAdd } = setup(product);
  fireEvent.click(screen.getByRole('button', { name: 'Add to Basket' }));
  expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({ _id: 'coffee', variantId: 'small', price: 4.5 }));
});
test('multiple options navigate to product details', () => {
  const { onAdd } = setup({ ...product, productVariants: [variant, { ...variant, _id: 'large', variantSize: 'LARGE' }] });
  fireEvent.click(screen.getByRole('button', { name: 'Choose Options' }));
  expect(screen.getByTestId('location')).toHaveTextContent('/products/coffee'); expect(onAdd).not.toHaveBeenCalled();
});
test('backend-confirmed like updates both home collections', async () => {
  const request = jest.spyOn(ProductService.prototype, 'setLike').mockResolvedValue({ productId: 'coffee', productLikes: 3, isLiked: true });
  const { store } = setup(product);
  fireEvent.click(screen.getByRole('button', { name: 'Like Latte' }));
  await waitFor(() => expect(store.getState().homePage.newDishes[0].productLikes).toBe(3));
  expect(store.getState().homePage.popularDishes[0].isLiked).toBe(true);
  request.mockRestore();
});
