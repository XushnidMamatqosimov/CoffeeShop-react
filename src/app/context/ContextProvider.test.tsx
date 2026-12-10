import React, { ReactNode } from "react";
import { act, renderHook } from "@testing-library/react";
import Cookies from "universal-cookie";
import { Provider } from "react-redux";
import { CssBaseline } from "@mui/material";
import { ThemeProvider, THEME_ID, useTheme } from "@mui/material/styles";
import { CssVarsProvider } from "@mui/joy/styles";
import { store } from "../store";
import { useAppSelector } from "../hooks";
import theme from "../MaterailTheme";
import { Member } from "../../lib/types/member";
import ContextProvider from "./ContextProvider";
import { GlobalContext, useGlobals } from "../hooks/useGlobal";

jest.mock("universal-cookie", () => jest.fn());
const mockCookies = Cookies as jest.MockedClass<typeof Cookies>;
const mockGet = jest.fn();
const wrapper = ({ children }: { children: ReactNode }) => <ContextProvider>{children}</ContextProvider>;
const fixture = { _id: "fixture-member", memberNick: "Fixture" } as Member;

beforeEach(() => {
  localStorage.clear();
  mockGet.mockReset();
  mockCookies.mockImplementation(() => ({ get: mockGet } as unknown as Cookies));
});

test("context is defined and the hook rejects usage outside its provider", () => {
  expect(GlobalContext).toBeDefined();
  const errorLog = jest.spyOn(console, "error").mockImplementation(() => {});
  expect(() => renderHook(() => useGlobals())).toThrow("useGlobals within Provider");
  errorLog.mockRestore();
});

test("missing cookie clears cached member and initializes null without touching basket", () => {
  localStorage.setItem("memberData", JSON.stringify(fixture));
  localStorage.setItem("cardData", "[]");
  const { result } = renderHook(() => useGlobals(), { wrapper });
  expect(mockGet).toHaveBeenCalledWith("accessToken");
  expect(result.current.authMember).toBeNull();
  expect(result.current.orderBuilder).toBeInstanceOf(Date);
  expect(localStorage.getItem("memberData")).toBeNull();
  expect(localStorage.getItem("cardData")).toBe("[]");
});

test("cookie restores cached member and context setters update consumers", () => {
  mockGet.mockReturnValue("test-cookie");
  localStorage.setItem("memberData", JSON.stringify(fixture));
  const { result } = renderHook(() => useGlobals(), { wrapper });
  expect(result.current.authMember).toEqual(fixture);
  expect(localStorage.getItem("memberData")).not.toMatch(/memberPassword|accessToken/);
  const nextDate = new Date("2024-02-03T00:00:00Z");
  act(() => { result.current.setAuthMember(null); result.current.setOrderBuilder(nextDate); });
  expect(result.current.authMember).toBeNull();
  expect(result.current.orderBuilder).toBe(nextDate);
  act(() => result.current.setAuthMember(fixture));
  expect(result.current.authMember).toEqual(fixture);
});

test("existing auth state remains after a missing-cookie rerender", () => {
  mockGet.mockReturnValue("test-cookie");
  localStorage.setItem("memberData", JSON.stringify(fixture));
  const { result, rerender } = renderHook(() => useGlobals(), { wrapper });
  mockGet.mockReturnValue(undefined);
  rerender();
  expect(localStorage.getItem("memberData")).toBeNull();
  expect(result.current.authMember).toEqual(fixture);
});

test("malformed cached member JSON throws when a cookie exists", () => {
  mockGet.mockReturnValue("test-cookie");
  localStorage.setItem("memberData", "{");
  const errorLog = jest.spyOn(console, "error").mockImplementation(() => {});
  expect(() => renderHook(() => useGlobals(), { wrapper })).toThrow(SyntaxError);
  errorLog.mockRestore();
});


test("context coexists with the existing Redux, Material and Joy providers", () => {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: jest.fn().mockImplementation((query: string) => ({
      matches: false, media: query, onchange: null,
      addListener: jest.fn(), removeListener: jest.fn(),
      addEventListener: jest.fn(), removeEventListener: jest.fn(), dispatchEvent: jest.fn(),
    })),
  });
  const providers = ({ children }: { children: ReactNode }) => (
    <Provider store={store}>
      <ContextProvider>
        <ThemeProvider theme={{ [THEME_ID]: theme }}>
          <CssVarsProvider><CssBaseline />{children}</CssVarsProvider>
        </ThemeProvider>
      </ContextProvider>
    </Provider>
  );
  const { result } = renderHook(() => ({
    authMember: useGlobals().authMember,
    products: useAppSelector((state) => state.productsPage.products),
    background: useTheme().palette.background.default,
  }), { wrapper: providers });
  expect(result.current).toEqual({ authMember: null, products: [], background: "#F7F3ED" });
});
