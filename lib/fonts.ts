import { Golos_Text, Roboto_Condensed } from "next/font/google";

// Headings and figures: the club's own condensed face (as on bars-issykkul-fc.kg).
// cyrillic-ext covers the Kyrgyz letters ң, ө, ү.
export const fontDisplay = Roboto_Condensed({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  weight: ["500", "600", "700"],
  variable: "--font-heading",
  display: "swap",
});

// Body: a typeface drawn for Cyrillic first.
export const fontSans = Golos_Text({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
  display: "swap",
});
