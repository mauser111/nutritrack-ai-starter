import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/components/Sidebar";
export const metadata: Metadata = { title: "NutriTrack AI", description: "Your personal AI nutrition companion" };
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="en"><body><div className="min-h-screen md:flex"><Sidebar/><main className="min-w-0 flex-1 px-4 py-6 md:px-9 md:py-9"><div className="mx-auto max-w-6xl">{children}</div></main></div></body></html>;
}
