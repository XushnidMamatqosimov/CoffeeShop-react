import { configureStore } from '@reduxjs/toolkit';
import { Product } from '../../../lib/types/product';
import homeReducer, { clearHomePersonalizedLikes, setNewDishes, setPopularDishes, updateHomeEngagement, updateHomeViews } from '../homePage/slice';
import productsReducer, { beginEngagementRead, clearPersonalizedLikes, recordFetchedEngagement, setChosenProduct, setProducts, updateProductEngagement, updateProductViews } from './slice';
import ordersReducer from '../ordersPage/slice';
import { mergeConfirmedEngagement } from './engagement';

const product = { _id: 'p1', productViews: 4, productLikes: 1, isLiked: false } as Product;

test('confirmed engagement wins over an older response across every cached representation', () => {
  const store = configureStore({ reducer: { homePage: homeReducer, productsPage: productsReducer, ordersPage: ordersReducer } });
  store.dispatch(setPopularDishes([product])); store.dispatch(setNewDishes([product]));
  store.dispatch(setProducts([product])); store.dispatch(setChosenProduct(product));
  const startedAt = store.getState().productsPage.engagementRevision;
  const like = { productId: 'p1', productLikes: 2, isLiked: true };
  const view = { productId: 'p1', productViews: 5 };
  store.dispatch(updateProductEngagement({ ...like, sessionVersion: 7 }));
  store.dispatch(updateHomeEngagement(like));
  store.dispatch(updateProductViews(view)); store.dispatch(updateHomeViews(view));
  const state = store.getState();
  for (const item of [state.homePage.popularDishes[0], state.homePage.newDishes[0], state.productsPage.products[0], state.productsPage.chosenProduct]) {
    expect(item).toMatchObject({ productViews: 5, productLikes: 2, isLiked: true });
  }
  expect(mergeConfirmedEngagement(product, state, startedAt, 7)).toMatchObject({ productViews: 5, productLikes: 2, isLiked: true });
  expect(mergeConfirmedEngagement(product, state, startedAt, 8)).toMatchObject({ productViews: 5, productLikes: 1, isLiked: false });
  store.dispatch(clearHomePersonalizedLikes()); store.dispatch(clearPersonalizedLikes());
  expect(store.getState().productsPage.chosenProduct).toMatchObject({ productViews: 5, productLikes: 2, isLiked: false });
  expect(store.getState().homePage.popularDishes[0]).toMatchObject({ productViews: 5, productLikes: 2, isLiked: false });
});

test('an older list response cannot replace a newer backend read', () => {
  const store = configureStore({ reducer: { homePage: homeReducer, productsPage: productsReducer, ordersPage: ordersReducer } });
  store.dispatch(beginEngagementRead());
  const older = store.getState().productsPage.engagementRevision;
  store.dispatch(beginEngagementRead());
  const newer = store.getState().productsPage.engagementRevision;
  store.dispatch(recordFetchedEngagement({ products: [{ ...product, productViews: 9, productLikes: 4, isLiked: true }], startedAt: newer, sessionVersion: 3 }));
  const merged = mergeConfirmedEngagement(product, store.getState(), older, 3);
  expect(merged).toMatchObject({ productViews: 9, productLikes: 4, isLiked: true });
  store.dispatch(recordFetchedEngagement({ products: [merged], startedAt: older, sessionVersion: 3 }));
  expect(store.getState().productsPage.confirmedEngagement.p1.like?.revision).toBe(newer);
});
