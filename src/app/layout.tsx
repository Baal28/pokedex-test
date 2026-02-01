import type { Metadata } from "next";
import { Luckiest_Guy, Outfit } from "next/font/google";
import "./globals.css";
import BackToTop from "@/components/BackToTop";

const luckiestGuy = Luckiest_Guy({
  weight: "400",
  variable: "--font-pokemon-title",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-pokemon-body",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "POKÉDEX PREMIUM",
  description: "Una experiencia definitiva para entrenadores Pokémon",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body
        className={`${luckiestGuy.variable} ${outfit.variable} antialiased font-body font-medium`}
      >
        {children}
        <BackToTop />
      </body>
    </html>
  );
}
