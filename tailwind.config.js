/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "#E5EAF0",
        input: "#E5EAF0",
        ring: "#101D32",
        background: "#F5F7FA",
        foreground: "#172337",
        primary: {
          DEFAULT: "#101D32",
          foreground: "#FFFFFF",
        },
        secondary: {
          DEFAULT: "#172944",
          foreground: "#FFFFFF",
        },
        destructive: {
          DEFAULT: "#DC6262",
          foreground: "#FFFFFF",
        },
        muted: {
          DEFAULT: "#F1F5F9",
          foreground: "#64748B",
        },
        accent: {
          DEFAULT: "#C6F36B",
          foreground: "#101D32",
        },
        card: {
          DEFAULT: "#FFFFFF",
          foreground: "#172337",
        },
        ops: {
          navy: "#101D32",
          navyLight: "#172944",
          navyDeep: "#0B1424",
          lime: "#C6F36B",
          limeHover: "#B4E65B",
          bg: "#F5F7FA",
          card: "#FFFFFF",
          text: "#172337",
          textSecondary: "#64748B",
          textMuted: "#94A3B8",
          border: "#E5EAF0",
          success: "#269B69",
          warning: "#E6A23C",
          error: "#DC6262",
        },
      },
      borderRadius: {
        lg: "12px",
        md: "10px",
        sm: "8px",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
      },
    },
  },
  plugins: [],
}
