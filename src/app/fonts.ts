import localFont from "next/font/local";

export const montserrat = localFont({ src: "./fonts/montserrat-latin-wght-normal.woff2", variable: "--font-montserrat", weight: "100 900", display: "swap" });
export const source = localFont({ src: "./fonts/source-sans-3-latin-wght-normal.woff2", variable: "--font-source", weight: "200 900", display: "swap" });
export const fontVars = `${montserrat.variable} ${source.variable}`;
