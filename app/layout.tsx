import type { Metadata } from "next";
import { Hanken_Grotesk } from "next/font/google";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

// V2 display typeface. Exposed as --font-hanken; globals.css points
// --font-sans at it.
const hanken = Hanken_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-hanken",
  display: "swap"
});

export const metadata: Metadata = {
  title: {
    default: "Metron",
    template: "%s · Metron"
  },
  description:
    "Metron — coaching operations. Priority queue, programs, check-ins, and the six pillars."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${hanken.variable} ${GeistMono.variable}`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
