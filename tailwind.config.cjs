/** @type {import('tailwindcss').Config} */

const defaultTheme = require("tailwindcss/defaultTheme");

// Settings
const settingsScreens = require("./tailwind.settings.screens");
const settingsFontSizes = require("./tailwind.settings.fontSizes");

module.exports = {
  content: [
    "./public/**/*.html",
    "./src/**/*.{astro,js,jsx,svelte,ts,tsx,vue}",
  ],
  theme: {
    fontFamily: {
      mono: ['"Source Code Pro"', "ui-monospace", "monospace"],
      sans: ['"Source Sans Pro"', "ui-sans-serif", "sans-serif"],
      merri: ["Merriweather", "'Merriweather Fallback'", "Georgia", "serif"],
      nunito: ["Nunito", "sans-serif"],
    },
    fontSize: settingsFontSizes,
    maxWidth: {
      ...defaultTheme.maxWidth,
      prose: "80ch",
      screen: "100vw",
    },
    screens: settingsScreens,
    extend: {
      colors: {
        lightblue: "#90C8E8",
        medblue: "#02557f",
        brightblue: "#41b7fb",
        darkblue: "#023451",
        offwhite: "#EEF8FF",
        linkblue: "#02557f",
        // The one warm accent. Use it only for the main call-to-action buttons.
        // White text on this red has about 7.5:1 contrast, which passes WCAG AAA.
        accent: "#a81818",
        accenthover: "#8f1717",
        lightgray: "#BEC8CF",
        medgray: "#606569",
      },
      flex: {
        "flex-half": "50%",
      },
      gridTemplateColumns: {
        "shurls-sm": "repeat(auto-fit, minmax(25%, 1fr))",
        "shurls-lg": "repeat(auto-fit, minmax(64px, 1fr))",
        "post-list": "repeat(auto-fit, minmax(40ch, 1fr))",
        "two-across": "auto auto",
        "three-across": "auto auto auto",
        "four-across": "auto auto auto auto",
        "five-across": "auto auto auto auto auto",
      },
    },
  },
};
