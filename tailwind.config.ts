import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate"
export default {
    darkMode: ["class"],
    content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
  	container: {
  		center: true,
  		padding: '2rem',
  		screens: {
  			'2xl': '1400px'
  		}
  	},
  	extend: {
  		colors: {
			// primary: {
			// 	DEFAULT: "#113B70",
			// 	light1: "#01427C",
			// 	light2: "#2C599D",
			//   },
			//   highlight: {
			// 	DEFAULT: "#F98124",
			// 	light: "#F29B32",
			//   },
			primary: '#0ea5e9', // Sky Blue/Deep Blue feel
            secondary: '#10b981', // Emerald/Mint Green
            accent: '#f97316', // Orange
            dark: '#0f172a', // Slate 900
  		},
		keyframes: {
		"accordion-down": {
			from: { height: "0" },
			to: { height: "var(--radix-accordion-content-height)" },
		},
		"accordion-up": {
			from: { height: "var(--radix-accordion-content-height)" },
			to: { height: "0" },
		},
		},
		animation: {
		"accordion-down": "accordion-down 0.2s ease-out",
		"accordion-up": "accordion-up 0.2s ease-out",
		},
  	}
  },
  plugins: [animate],
} satisfies Config;
