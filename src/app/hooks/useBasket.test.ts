import { act, renderHook } from "@testing-library/react";
import { CardItem } from "../../lib/types/search";
import useBasket from "./useBasket";

const coffee: CardItem = { _id: "one", name: "Fixture", quantity: 1, price: 10, image: "image" };
const tea: CardItem = { _id: "two", name: "Fixture 2", quantity: 3, price: 5, image: "image" };

beforeEach(() => localStorage.clear());

test("add, increment, decrement, remove, delete and clear preserve the reference behavior", () => {
  localStorage.setItem("memberData", "member fixture");
  localStorage.setItem("unrelated", "untouched");
  const { result } = renderHook(() => useBasket());
  expect(result.current.cardItems).toEqual([]);
  act(() => result.current.onAdd(coffee));
  expect(result.current.cardItems).toEqual([coffee]);
  expect(JSON.parse(localStorage.getItem("cardData") || "null")).toEqual([coffee]);
  act(() => result.current.onAdd(coffee));
  expect(result.current.cardItems).toEqual([{ ...coffee, quantity: 2 }]);
  act(() => result.current.onAdd(tea));
  expect(result.current.cardItems).toEqual([{ ...coffee, quantity: 2 }, tea]);
  act(() => result.current.onRemove(coffee));
  expect(result.current.cardItems).toEqual([coffee, tea]);
  act(() => result.current.onRemove(coffee));
  expect(result.current.cardItems).toEqual([tea]);
  act(() => result.current.onDelete(tea));
  expect(result.current.cardItems).toEqual([]);
  expect(localStorage.getItem("cardData")).toBe("[]");
  act(() => result.current.onAdd(coffee));
  act(() => result.current.onDeleteAll());
  expect(result.current.cardItems).toEqual([]);
  expect(localStorage.getItem("cardData")).toBeNull();
  expect(localStorage.getItem("memberData")).toBe("member fixture");
  expect(localStorage.getItem("unrelated")).toBe("untouched");
});

test("a persisted basket is restored on a fresh hook instance", () => {
  localStorage.setItem("cardData", JSON.stringify([coffee, tea]));
  const { result } = renderHook(() => useBasket());
  expect(result.current.cardItems).toEqual([coffee, tea]);
});

test("removing a product that is not present throws the inherited error", () => {
  const { result } = renderHook(() => useBasket());
  expect(() => act(() => result.current.onRemove(coffee))).toThrow(TypeError);
});

test("malformed basket JSON throws during initialization", () => {
  localStorage.setItem("cardData", "{");
  const errorLog = jest.spyOn(console, "error").mockImplementation(() => {});
  expect(() => renderHook(() => useBasket())).toThrow(SyntaxError);
  errorLog.mockRestore();
});

test("consecutive updates before a rerender use stale state and the last one wins", () => {
  const { result } = renderHook(() => useBasket());
  act(() => { result.current.onAdd(coffee); result.current.onAdd(tea); });
  expect(result.current.cardItems).toEqual([tea]);
  expect(JSON.parse(localStorage.getItem("cardData") || "null")).toEqual([tea]);
});
