/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#17212b",
        steel: "#4f6475",
        line: "#d9e1e8",
        panel: "#ffffff",
        field: "#f6f8fa",
        signal: "#0f766e",
        caution: "#b7791f",
        press: "#1f5d8f"
      },
      boxShadow: {
        panel: "0 16px 40px rgba(23, 33, 43, 0.08)",
      },
      fontFamily: {
        sans: ["Aptos", "Segoe UI", "system-ui", "sans-serif"],
        mono: ["Cascadia Code", "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
};
