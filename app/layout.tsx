import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";

const inter = Inter({ 
  subsets: ["latin"],
  variable: "--font-inter",
});

const playfair = Playfair_Display({ 
  subsets: ["latin"],
  variable: "--font-playfair",
});

export const metadata: Metadata = {
  title: "Legal AI Platform — Proof of Concept",
  description:
    "AI-powered legal document analysis and research assistant.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${playfair.variable} antialiased`} style={{ fontFamily: 'var(--font-inter, "Inter", system-ui, sans-serif)', backgroundColor: '#f8fafc' }}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
