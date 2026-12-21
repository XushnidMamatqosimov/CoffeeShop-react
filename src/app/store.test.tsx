import { fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemberStatus, MemberType } from "../lib/enums/memberTypeEnum";
import { OrderStatus } from "../lib/enums/orderEnum";
import { ProductCollection, ProductSize, ProductStatus } from "../lib/enums/productEnum";
import { Member } from "../lib/types/member";
import { Order } from "../lib/types/order";
import { Product } from "../lib/types/product";
import { useAppDispatch, useAppSelector } from "./hooks";
import { store } from "./store";
import { setNewDishes, setPopularDishes, setTopUsers } from "./screen/homePage/slice";
import { rethrieveNewDishes, rethrievePopularDishes, rethrieveTopUsers } from "./screen/homePage/selector";
import { setChosenProduct, setCoffeeShop, setProducts } from "./screen/productsPage/slice";
import { retrieveChosenProduct, retrieveCoffeeShop, retrieveProducts } from "./screen/productsPage/selector";
import { setFinishedOrders, setPausedOrders, setProcessOrders } from "./screen/ordersPage/slice";
import { retrieveFinishedOrders, retrievePausedOrders, retrieveProcessOrders } from "./screen/ordersPage/selector";

// Backend timestamps arrive as strings despite the inherited Date type in the frontend interfaces.
const timestamp = "2026-01-01T00:00:00.000Z" as unknown as Date;
const product: Product = {
  _id: "test-product",
  productStatus: ProductStatus.PROSSESS,
  productCollection: ProductCollection.DRINK,
  productName: "Test product",
  productPrice: 10,
  productCount: 3,
  productSize: ProductSize.REGULAR,
  productImages: [],
  productViews: 12,
  productLikes: 4,
  isLiked: true,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};
const member: Member = {
  _id: "test-member", memberNick: "Test", memberPhone: "000", memberType: MemberType.COFFEESHOP,
  memberStatus: MemberStatus.ACTIVE, memberAddress: "", memberPoints: 0, createdAt: timestamp, updatedAt: timestamp,
};
const order: Order = {
  _id: "test-order", orderTotal: 10, orderDelivery: 0, orderStatus: OrderStatus.PAUSE,
  memberId: "test-member", createdAt: timestamp, updatedAt: timestamp, orderItems: [], productData: [product],
};

beforeEach(() => {
  jest.spyOn(console, "group").mockImplementation(() => {});
  jest.spyOn(console, "groupEnd").mockImplementation(() => {});
  jest.spyOn(console, "log").mockImplementation(() => {});
});

afterEach(() => jest.restoreAllMocks());

const initialState = {
  homePage: { popularDishes: [], newDishes: [], topUsers: [] },
  productsPage: { coffeeShop: null, chosenProduct: null, products: [], engagementRevision: 0, engagementDataVersion: 0, confirmedEngagement: {} },
  ordersPage: { pausedOrders: [], processOrders: [], finishedOrders: [] },
};

test("initial state, all actions and selectors preserve independent slice data", () => {
  expect(store.getState()).toEqual(initialState);
  const original = store.getState();
  expect(rethrievePopularDishes(original)).toEqual([]);
  expect(rethrieveNewDishes(original)).toEqual([]);
  expect(rethrieveTopUsers(original)).toEqual([]);
  expect(retrieveCoffeeShop(original)).toBeNull();
  expect(retrieveChosenProduct(original)).toBeNull();
  expect(retrieveProducts(original)).toEqual([]);
  expect(retrievePausedOrders(original)).toEqual([]);
  expect(retrieveProcessOrders(original)).toEqual([]);
  expect(retrieveFinishedOrders(original)).toEqual([]);

  store.dispatch(setPopularDishes([product]));
  store.dispatch(setNewDishes([product]));
  store.dispatch(setTopUsers([member]));
  let state = store.getState();
  expect(state.productsPage).toBe(original.productsPage);
  expect(state.ordersPage).toBe(original.ordersPage);
  expect(rethrievePopularDishes(state)).toBe(state.homePage.popularDishes);
  expect(rethrieveNewDishes(state)).toBe(state.homePage.newDishes);
  expect(rethrieveTopUsers(state)).toBe(state.homePage.topUsers);
  expect(rethrievePopularDishes(state)).toEqual([product]);
  expect(rethrieveNewDishes(state)).toEqual([product]);
  expect(rethrieveTopUsers(state)).toEqual([member]);

  const homeState = state.homePage;
  store.dispatch(setCoffeeShop(member));
  store.dispatch(setChosenProduct(product));
  store.dispatch(setProducts([product]));
  state = store.getState();
  expect(state.homePage).toBe(homeState);
  expect(state.ordersPage).toBe(original.ordersPage);
  expect(retrieveCoffeeShop(state)).toEqual(member);
  expect(retrieveChosenProduct(state)).toEqual(product);
  expect(retrieveProducts(state)).toBe(state.productsPage.products);
  expect(retrieveProducts(state)).toEqual([product]);
  for (const storedProduct of [rethrievePopularDishes(state)[0], rethrieveNewDishes(state)[0], retrieveProducts(state)[0], retrieveChosenProduct(state)]) {
    expect(storedProduct).toMatchObject({ productViews: 12, productLikes: 4, isLiked: true });
  }

  const replacement = { ...product, _id: "test-product-2", productLikes: 1, isLiked: false };
  store.dispatch(setProducts([replacement]));
  state = store.getState();
  expect(retrieveProducts(state)).toEqual([replacement]);
  expect(retrieveChosenProduct(state)).toEqual(product);
  expect(state.homePage).toBe(homeState);

  const productsState = state.productsPage;
  store.dispatch(setPausedOrders([order]));
  store.dispatch(setProcessOrders([order]));
  store.dispatch(setFinishedOrders([order]));
  state = store.getState();
  expect(state.homePage).toBe(homeState);
  expect(state.productsPage).toBe(productsState);
  expect(retrievePausedOrders(state)).toBe(state.ordersPage.pausedOrders);
  expect(retrieveProcessOrders(state)).toBe(state.ordersPage.processOrders);
  expect(retrieveFinishedOrders(state)).toBe(state.ordersPage.finishedOrders);
  expect(retrievePausedOrders(state)).toEqual([order]);
  expect(retrieveProcessOrders(state)).toEqual([order]);
  expect(retrieveFinishedOrders(state)).toEqual([order]);

  store.dispatch(setPopularDishes([]));
  store.dispatch(setNewDishes([]));
  store.dispatch(setTopUsers([]));
  store.dispatch(setCoffeeShop(null));
  store.dispatch(setChosenProduct(null));
  store.dispatch(setProducts([]));
  store.dispatch(setPausedOrders([]));
  store.dispatch(setProcessOrders([]));
  store.dispatch(setFinishedOrders([]));
  expect(store.getState()).toEqual(initialState);
  expect(console.log).toHaveBeenCalled();
});

function HookProbe() {
  const dispatch = useAppDispatch();
  const chosen = useAppSelector(retrieveChosenProduct);
  return <button onClick={() => dispatch(setChosenProduct(product))}>{chosen ? chosen.productName : "No product"}</button>;
}

test("Redux Provider supplies the typed hooks", () => {
  const { unmount } = render(<Provider store={store}><HookProbe /></Provider>);
  fireEvent.click(screen.getByRole("button", { name: "No product" }));
  expect(screen.getByRole("button", { name: "Test product" })).toBeInTheDocument();
  unmount();
  store.dispatch(setChosenProduct(null));
});
