/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        'sans': ['Roboto', 'sans-serif'],
        'roboto': ['Roboto', 'sans-serif'],
      },
      colors: {
        "cooliocns-icon-color": "var(--cooliocns-icon-color)",
      },
    },
  },
  plugins: [],
};

