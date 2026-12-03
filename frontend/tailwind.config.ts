import type { Config } from "tailwindcss";
const config: Config = { content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"], theme: { extend: { colors: { brand: { 50:"#effaf4",100:"#d9f3e3",500:"#2eaa68",600:"#238a53",700:"#1c7044" } } } }, plugins: [] };
export default config;
