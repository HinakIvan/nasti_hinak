import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = { title: { default: "Nasti Hinak Frame Up", template: "%s | Nasti Hinak Frame Up" }, description: "Choreography, movement and online dance education by Nasti Hinak.", applicationName: "Nasti Hinak Frame Up", metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000") };
export const viewport: Viewport = { themeColor: "#17110e", width: "device-width", initialScale: 1 };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
