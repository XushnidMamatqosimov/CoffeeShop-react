import axios from "axios";
import MemberService from "./service/MemberService";
import ProductService from "./service/ProductService";
import OrderService from "./service/OrderService";
import { OrderStatus, OrderType } from "../lib/enums/orderEnum";
import { ProductCollection } from "../lib/enums/productEnum";

jest.mock("axios");
const http = axios as jest.Mocked<typeof axios>;
const request = axios as jest.MockedFunction<typeof axios>;
const base = "http://localhost:5001";
const safeMember = { _id: "member-1", memberNick: "User", memberPhone: "123" };
const unsafeMember = { ...safeMember, memberPassword: "secret", accessToken: "nested-token" };
const product = { _id: "product-1", productViews: 10, productLikes: 3, isLiked: true };
const order = { _id: "order-1" };

beforeEach(() => {
  localStorage.clear();
  jest.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => jest.restoreAllMocks());

test("public member methods return direct backend data without credentials", async () => {
  const service = new MemberService();
  http.get.mockResolvedValueOnce({ data: [safeMember] }).mockResolvedValueOnce({ data: safeMember });
  await expect(service.getTopUsers()).resolves.toEqual([safeMember]);
  await expect(service.getCoffeeShop()).resolves.toEqual(safeMember);
  expect(http.get).toHaveBeenNthCalledWith(1, `${base}/member/top-users`);
  expect(http.get).toHaveBeenNthCalledWith(2, `${base}/member/coffeeshop`);
});

test("signup and login use cookies and keep passwords and tokens out of memberData", async () => {
  const service = new MemberService();
  const signup = { memberNick: "User", memberPhone: "123", memberPassword: "secret" };
  const login = { memberNick: "User", memberPassword: "secret" };
  http.post.mockResolvedValue({ data: { member: unsafeMember, accessToken: "response-token" } });
  await expect(service.signup(signup)).resolves.toEqual(safeMember);
  expect(http.post).toHaveBeenNthCalledWith(1, `${base}/member/signup`, signup, { withCredentials: true });
  expect(JSON.parse(localStorage.getItem("memberData") || "null")).toEqual(safeMember);
  await expect(service.login(login)).resolves.toEqual(safeMember);
  expect(http.post).toHaveBeenNthCalledWith(2, `${base}/member/login`, login, { withCredentials: true });
  expect(localStorage.getItem("memberData")).not.toMatch(/secret|token/);
});

test("logout clears only memberData after successful credentialed request", async () => {
  localStorage.setItem("memberData", "member");
  localStorage.setItem("cardData", "basket");
  http.post.mockResolvedValueOnce({ data: { logout: true } });
  await expect(new MemberService().logout()).resolves.toBe(true);
  expect(http.post).toHaveBeenCalledWith(`${base}/member/logout`, {}, { withCredentials: true });
  expect(localStorage.getItem("memberData")).toBeNull();
  expect(localStorage.getItem("cardData")).toBe("basket");
});

test("member update sends FormData with the existing fields and file without a manual content type", async () => {
  const image = new File(["image"], "coffee.png", { type: "image/png" });
  request.mockResolvedValueOnce({ data: unsafeMember });
  await expect(new MemberService().updateMember({ memberNick: "User", memberImage: image })).resolves.toEqual(safeMember);
  expect(request).toHaveBeenCalledTimes(1);
  const [url, config] = request.mock.calls[0];
  expect(url).toBe(`${base}/member/update`);
  expect(config).toEqual(expect.objectContaining({ method: "POST", withCredentials: true }));
  expect(config?.headers).toBeUndefined();
  const form = config?.data as FormData;
  expect(form.get("memberNick")).toBe("User");
  expect(form.get("memberPhone")).toBe("");
  expect(form.get("memberAddress")).toBe("");
  expect(form.get("memberDesc")).toBe("");
  expect(form.get("memberImage")).toBe(image);
  expect(JSON.parse(localStorage.getItem("memberData") || "null")).toEqual(safeMember);
});

test("member update rejects invalid responses without overwriting localStorage", async () => {
  localStorage.setItem("memberData", "previous");
  request.mockResolvedValueOnce({ data: {} });
  await expect(new MemberService().updateMember({ memberImage: "uploads/existing.png" })).rejects.toThrow("The server did not return valid member data.");
  const form = request.mock.calls[0][1]?.data as FormData;
  expect(form.get("memberImage")).toBe("uploads/existing.png");
  expect(localStorage.getItem("memberData")).toBe("previous");
});

test("product requests preserve queries, credentials and engagement fields", async () => {
  const service = new ProductService();
  http.get.mockResolvedValueOnce({ data: { products: [product] } }).mockResolvedValueOnce({ data: { result: product } });
  await expect(service.getProducts({ order: "createdAt", page: 2, limit: 4, productCollection: ProductCollection.DRINK, search: "tea & #1" })).resolves.toEqual([product]);
  expect(http.get).toHaveBeenNthCalledWith(1, `${base}/product/all?order=createdAt&page=2&limit=4&productCollection=DRINK&search=tea%20%26%20%231`, { withCredentials: true });
  await expect(service.getProduct("product-1")).resolves.toEqual(product);
  expect(http.get).toHaveBeenNthCalledWith(2, `${base}/product/product-1`, { withCredentials: true });
});

test("product list omits absent optional query parameters", async () => {
  http.get.mockResolvedValueOnce({ data: { products: [] } });
  await expect(new ProductService().getProducts({ order: "createdAt", page: 1, limit: 4 })).resolves.toEqual([]);
  expect(http.get).toHaveBeenCalledWith(`${base}/product/all?order=createdAt&page=1&limit=4`, { withCredentials: true });
});

test("order methods transform basket items and extract each response wrapper", async () => {
  const service = new OrderService();
  http.post.mockResolvedValueOnce({ data: { order } }).mockResolvedValueOnce({ data: { updatedOrder: order } });
  http.get.mockResolvedValueOnce({ data: { ordersList: [order] } });
  const basket = [{ _id: "product-1", quantity: 2, price: 7, name: "Coffee", image: "x" }];
  await expect(service.createOrder(basket, OrderType.DINE_IN, 'checkout_test')).resolves.toEqual(order);
  expect(http.post).toHaveBeenNthCalledWith(1, `${base}/order/create`, { orderType: OrderType.DINE_IN, idempotencyKey: 'checkout_test', items: [{ productId: "product-1", itemQuantity: 2 }] }, { withCredentials: true });
  await expect(service.getMyOrders({ page: 2, limit: 5, orderStatus: OrderStatus.PAUSE })).resolves.toEqual([order]);
  expect(http.get).toHaveBeenCalledWith(`${base}/order/getAll?page=2&limit=5&orderStatus=PAUSE`, { withCredentials: true });
  const update = { orderId: "order-1", orderStatus: OrderStatus.PROCESS };
  await expect(service.updateOrder(update)).resolves.toEqual(order);
  expect(http.post).toHaveBeenNthCalledWith(2, `${base}/order/update`, update, { withCredentials: true });
});

const failures: Array<[string, "get" | "post" | "request", () => Promise<unknown>]> = [
  ["getTopUsers", "get", () => new MemberService().getTopUsers()],
  ["getCoffeeShop", "get", () => new MemberService().getCoffeeShop()],
  ["signup", "post", () => new MemberService().signup({ memberNick: "x", memberPhone: "x", memberPassword: "secret" })],
  ["login", "post", () => new MemberService().login({ memberNick: "x", memberPassword: "secret" })],
  ["logout", "post", () => new MemberService().logout()],
  ["updateMember", "request", () => new MemberService().updateMember({})],
  ["getProducts", "get", () => new ProductService().getProducts({ order: "createdAt", page: 1, limit: 4 })],
  ["getProduct", "get", () => new ProductService().getProduct("product-1")],
  ["createOrder", "post", () => new OrderService().createOrder([], OrderType.TAKEAWAY, 'checkout_test')],
  ["getMyOrders", "get", () => new OrderService().getMyOrders({ page: 1, limit: 4, orderStatus: OrderStatus.PAUSE })],
  ["updateOrder", "post", () => new OrderService().updateOrder({ orderId: "order-1", orderStatus: OrderStatus.PROCESS })],
];

test.each(failures)("%s propagates errors without logging credentials", async (name, transport, invoke) => {
  const error = { response: { status: 401 }, config: { data: "secret-password", headers: { Cookie: "secret-token" } } };
  http.isAxiosError.mockReturnValue(true);
  if (transport === "get") http.get.mockRejectedValueOnce(error);
  else if (transport === "post") http.post.mockRejectedValueOnce(error);
  else request.mockRejectedValueOnce(error);
  localStorage.setItem("memberData", "unchanged");
  await expect(invoke()).rejects.toBe(error);
  expect(console.error).toHaveBeenCalledWith(`${name} failed`, 401);
  expect(JSON.stringify((console.error as jest.Mock).mock.calls)).not.toMatch(/secret/);
  expect(localStorage.getItem("memberData")).toBe("unchanged");
});


test('takeaway sends raw enum and variant without client price', async () => {
  http.post.mockResolvedValueOnce({ data: { order } });
  const basket = [{ _id: 'product-1', variantId: 'variant-1', quantity: 2, price: 999, name: 'Coffee', image: 'x' }];
  await expect(new OrderService().createOrder(basket, OrderType.TAKEAWAY, 'checkout_test')).resolves.toEqual(order);
  expect(http.post).toHaveBeenCalledWith(`${base}/order/create`, { orderType: 'TAKEAWAY', idempotencyKey: 'checkout_test', items: [{ productId: 'product-1', variantId: 'variant-1', itemQuantity: 2 }] }, { withCredentials: true });
});
