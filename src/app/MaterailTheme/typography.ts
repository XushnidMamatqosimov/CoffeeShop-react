import type { TypographyOptions } from "@mui/material/styles/createTypography";

const headingFont = '"Playfair Display", Georgia, serif';
const bodyFont = 'Inter, Arial, sans-serif';

const typography: TypographyOptions = {
  fontFamily: bodyFont,
  h1: { fontFamily: headingFont, fontSize: "3.5rem", lineHeight: 1.15, fontWeight: 600 },
  h2: { fontFamily: headingFont, fontSize: "2.5rem", lineHeight: 1.2, fontWeight: 600 },
  h3: { fontFamily: headingFont, fontSize: "2rem", lineHeight: 1.25, fontWeight: 600 },
  h4: { fontFamily: headingFont, fontSize: "1.5rem", lineHeight: 1.3, fontWeight: 600 },
  h5: { fontFamily: headingFont, fontSize: "1.25rem", lineHeight: 1.4, fontWeight: 600 },
  h6: { fontFamily: headingFont, fontSize: "1rem", lineHeight: 1.5, fontWeight: 600 },
  body1: { fontSize: "1rem", lineHeight: 1.65, fontWeight: 400 },
  body2: { fontSize: "0.875rem", lineHeight: 1.6, fontWeight: 400 },
  button: { fontSize: "0.875rem", fontWeight: 600, textTransform: "none" },
  caption: { fontSize: "0.75rem", fontWeight: 400 },
  overline: { fontSize: "0.6875rem", fontWeight: 600 },
};

export default typography;
