import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, Dancing_Script, Lora } from "next/font/google";
import "./globals.css";

const sans = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
});

const script = Dancing_Script({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "700"],
  variable: "--font-script",
  display: "swap",
});

const serif = Lora({
  subsets: ["latin", "vietnamese"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Thiệp Giáng sinh",
  description: "Một tấm thiệp Giáng sinh nhỏ, có tuyết, có đèn và có lời chúc.",
};

export const viewport: Viewport = {
  themeColor: "#220a2e",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // suppressHydrationWarning: browser extensions (dark mode, translate…) often add classes to <html>
    // before React hydrates. It only ignores <html>'s own attributes, not anything inside it.
    <html lang="vi" className={`${sans.variable} ${script.variable} ${serif.variable}`} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
