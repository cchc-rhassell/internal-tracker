import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        shell: "#080c14",
        panel: "#101622",
        "panel-soft": "#151d2e",
        line: "#25314b",
        muted: "#7e8dae",
        ink: "#f3f7ff",
        blue: "#4e7cff",
        cyan: "#10d5ec",
        green: "#27e2a1",
        amber: "#f5a524"
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"]
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(78,124,255,0.18), 0 18px 50px rgba(0,0,0,0.24)"
      }
    }
  },
  plugins: []
};

export default config;
