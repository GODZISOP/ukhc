import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Thornfield Skincare — The skin remembers what the body forgets.",
  description:
    "Botanical body care crafted with wildcrafted extracts, cold-pressed oils, and rich shea butter to restore and calm your skin.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${cormorant.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#DFDFDB] text-[#151513] font-sans selection:bg-[#2F5220]/15 selection:text-[#151513]">
        {children}
      </body>
    </html>
  );
}
