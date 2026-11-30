import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./extras.css";

// Self-hosted (SIL Open Font License 1.1) so the build never depends on the
// network. VT323 is the display / terminal face; Courier Prime is the
// typewriter body face used on the studio pages.
const vt323 = localFont({
  src: "./fonts/VT323-Regular.woff2",
  weight: "400",
  style: "normal",
  variable: "--font-vt323",
  display: "swap",
});

const courierPrime = localFont({
  src: [
    { path: "./fonts/CourierPrime-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/CourierPrime-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-courier",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Morrow Studio",
    template: "%s | Morrow Studio",
  },
  description:
    "Morrow Studio is an independent creative studio for identity, editorial design and digital experiments.",
};

export const viewport: Viewport = {
  themeColor: "#1a1a16",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${vt323.variable} ${courierPrime.variable}`}>
      <body>{children}</body>
    </html>
  );
}
