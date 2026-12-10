import { createTheme } from "@mui/material/styles";
import shadow from "./shadow";
import typography from "./typography";

let theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#38271F", contrastText: "#FFFDFA" },
    secondary: { main: "#B77945", contrastText: "#21150E" },
    background: { default: "#F7F3ED", paper: "#FFFDFA" },
    text: { primary: "#38271F", secondary: "#795E4C" },
    success: { main: "#456B55", contrastText: "#FFFDFA" },
    warning: { main: "#94601F", contrastText: "#FFFDFA" },
    error: { main: "#A94442", contrastText: "#FFFDFA" },
    info: { main: "#375C80", contrastText: "#FFFDFA" },
    divider: "#E8DDD0",
  },
  typography,
  shadows: shadow,
  shape: { borderRadius: 10 },
  spacing: 8,
  components: {
    MuiContainer: {
      styleOverrides: { root: { height: "100%" } },
    },
    MuiCssBaseline: {
      styleOverrides: {
        html: { minHeight: "100%", boxSizing: "border-box" },
        "*, *::before, *::after": { boxSizing: "inherit" },
        body: {
          margin: 0,
          minHeight: "100%",
          backgroundColor: "#F7F3ED",
          color: "#38271F",
          fontFamily: 'Inter, Arial, sans-serif',
          WebkitFontSmoothing: "antialiased",
          MozOsxFontSmoothing: "grayscale",
        },
        "#root": { minHeight: "100vh" },
        "::selection": { backgroundColor: "#E8DDD0", color: "#38271F" },
      },
    },
    MuiButtonBase: {
      styleOverrides: {
        root: {
          "&.Mui-focusVisible": { outline: "3px solid #375C80", outlineOffset: 2 },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          fontWeight: 600,
          textTransform: "none",
          padding: "10px 20px",
          transition: "background-color var(--motion-fast) ease, color var(--motion-fast) ease, box-shadow var(--motion-fast) ease",
          "&.Mui-disabled": { color: "#795E4C", opacity: 0.6 },
        },
        contained: { boxShadow: "none", "&:hover": { boxShadow: "none" } },
        containedSecondary: {
          color: "#21150E",
          "&:hover": { backgroundColor: "#CB986C", color: "#21150E" },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          backgroundColor: "#FFFDFA",
          "& .MuiOutlinedInput-notchedOutline": { borderColor: "#C9B8A8" },
          "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#795E4C" },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#38271F", borderWidth: 2 },
          "&.Mui-error .MuiOutlinedInput-notchedOutline": { borderColor: "#A94442" },
          "&.Mui-disabled": { backgroundColor: "#F1EBE3" },
        },
      },
    },
    MuiTextField: { defaultProps: { variant: "outlined" } },
    MuiPaper: {
      styleOverrides: { root: { backgroundImage: "none" }, rounded: { borderRadius: 10 } },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundColor: "#FFFDFA",
          borderRadius: 16,
          border: "1px solid #E8DDD0",
          boxShadow: shadow[2],
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: 20, backgroundColor: "#FFFDFA", margin: 16, maxWidth: "calc(100% - 32px)" },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          color: "#38271F",
          minWidth: 44,
          minHeight: 44,
          "&:hover": { backgroundColor: "rgba(56, 39, 31, 0.08)" },
        },
      },
    },
    MuiChip: {
      styleOverrides: { root: { borderRadius: 999, fontWeight: 600, fontSize: "0.8125rem" } },
    },
    MuiTabs: {
      styleOverrides: { indicator: { height: 3, borderRadius: 3, backgroundColor: "#38271F" } },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          minHeight: 48,
          color: "#795E4C",
          fontWeight: 600,
          textTransform: "none",
          "&.Mui-selected": { color: "#38271F" },
        },
      },
    },
    MuiPaginationItem: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          minWidth: 40,
          height: 40,
          "&.Mui-selected": {
            backgroundColor: "#38271F",
            color: "#FFFDFA",
            "&:hover": { backgroundColor: "#21150E" },
          },
        },
      },
    },
    MuiBadge: { styleOverrides: { badge: { fontWeight: 600, fontVariantNumeric: "tabular-nums" } } },
  },
});

theme = createTheme(theme, {
  typography: {
    h1: { [theme.breakpoints.down("sm")]: { fontSize: "2.25rem" } },
    h2: { [theme.breakpoints.down("sm")]: { fontSize: "1.875rem" } },
    h3: { [theme.breakpoints.down("sm")]: { fontSize: "1.625rem" } },
  },
  components: {
    MuiContainer: {
      styleOverrides: {
        root: { paddingLeft: theme.spacing(2), paddingRight: theme.spacing(2), [theme.breakpoints.up("sm")]: { paddingLeft: theme.spacing(3), paddingRight: theme.spacing(3) } },
        maxWidthLg: { [theme.breakpoints.up("lg")]: { maxWidth: "1300px" } },
      },
    },
  },
});

export default theme;
