import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], axes: ["SOFT", "opsz"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Connor & Madeline's Christmas List",
  description: "Our Christmas list for family. Claim a gift so nobody doubles up.",
  openGraph: {
    title: "Connor & Madeline's Christmas List 🎄",
    description: "Claim a gift so nobody doubles up.",
  },
};

export const viewport: Viewport = { themeColor: "#1c3a2a" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${fraunces.variable} ${inter.variable} antialiased`}>{children}</body>
    </html>
  );
}
