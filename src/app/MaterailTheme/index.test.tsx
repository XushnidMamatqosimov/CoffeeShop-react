import React from "react";
import { render, screen } from "@testing-library/react";
import { CssBaseline } from "@mui/material";
import { ThemeProvider, THEME_ID, useTheme as useMaterialTheme } from "@mui/material/styles";
import { CssVarsProvider, useTheme as useJoyTheme } from "@mui/joy/styles";
import theme from "./index";
import { RippleBadge } from "./styled";

// jsdom does not implement the media-query API used by Joy's color-scheme provider.
beforeEach(() => {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: jest.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    })),
  });
});

function ThemeProbe() {
  const material = useMaterialTheme();
  const joy = useJoyTheme();

  return (
    <>
      <span>{`${material.spacing(2)} ${material.breakpoints.up("lg")} ${material.palette.primary.main}`}</span>
      <span>{joy.colorSchemes.light.palette.mode}</span>
      <RippleBadge badgeContent={1}><span>Badge</span></RippleBadge>
    </>
  );
}

test("keeps Material and Joy themes usable when scoped together", () => {
  render(
    <ThemeProvider theme={{ [THEME_ID]: theme }}>
      <CssVarsProvider>
        <CssBaseline />
        <ThemeProbe />
      </CssVarsProvider>
    </ThemeProvider>
  );

  expect(screen.getByText(/16px.*1200px.*#38271F/i)).toBeInTheDocument();
  expect(screen.getByText("light")).toBeInTheDocument();
  expect(screen.getByText("Badge")).toBeInTheDocument();
  expect(theme.palette.background.default).toBe("#F7F3ED");
  expect(document.body).toHaveStyle({ backgroundColor: "#F7F3ED", color: "#38271F" });
  expect(theme.shadows).toHaveLength(25);
  expect(theme.shadows[0]).toBe("none");
});
